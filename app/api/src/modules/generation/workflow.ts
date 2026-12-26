/**
 * The generation workflow.
 *
 * One place that owns the whole prompt -> project pipeline:
 *
 *   1. A generation_jobs row is created (queued) and the client is told the jobId.
 *   2. runGeneration() asks the configured AI provider for a component-library
 *      document (local Ollama by default; Anthropic and other providers are
 *      swappable through config.aiProvider - see lib/env.ts).
 *   3. The document is validated (with repair rounds), saved as a new project
 *      version (site.json), and the project's framework source files
 *      (Next.js / React / static / Node - see modules/projects/framework-scaffold)
 *      are scaffolded from it and stored in project_files on the same version.
 *   4. The project is published and a platform deployment row is registered.
 *
 * Both the /api/generation route and the /api/projects route (which starts the
 * workflow automatically when a project is created from a prompt) use this module.
 */
import { DocumentGenerationError, generateDocument } from "@cms/component-library";
import { getPool } from "../../../lib/db";
import { config } from "../../../lib/env";
import { recordAuditLog } from "../../../lib/audit-log";
import {
  AnthropicProvider,
  GroqProvider,
  OllamaProvider,
  OllamaUnavailableError,
  type AIProvider,
} from "../ai/providers/base";
import {
  loadDocument,
  saveDocumentVersion,
  sha256,
  withTransaction,
} from "../documents/document-store";
import { scaffoldFrameworkFiles } from "../projects/framework-scaffold";
import { getPublicSiteUrl } from "../sites/public-site-config";

/** How many times the model may be asked to fix an invalid document. */
const MAX_ATTEMPTS = Math.max(1, Number(process.env.AI_MAX_ATTEMPTS) || 3);

function createProvider(): AIProvider {
  return config.aiProvider === "anthropic"
    ? new AnthropicProvider(config.anthropicApiKey, config.anthropicModel)
    : new OllamaProvider(config.ollamaBaseUrl, config.ollamaModel);
}

function createGroqFallback(): AIProvider {
  return new GroqProvider(config.groqApiKey, config.groqModel);
}

async function setProgress(jobId: number, percent: number): Promise<void> {
  await getPool().query(`UPDATE generation_jobs SET progress_percent = ? WHERE id = ?`, [percent, jobId]);
}

/**
 * Create a generation job for an existing project and start processing it in the
 * background. Returns the new job id. The caller stays responsible for the HTTP
 * response; this function never throws for provider errors (they land on the job).
 */
export async function enqueueGenerationJob(args: {
  projectId: number;
  userId: number;
  prompt: string;
  request?: { ip?: string; get?(name: string): string | undefined } | null;
}): Promise<number> {
  const { projectId, userId, prompt, request } = args;

  const providerName = config.aiProvider;
  const model = config.aiProvider === "anthropic" ? config.anthropicModel : config.ollamaModel;

  const [insertResult] = await getPool().query(
    `INSERT INTO generation_jobs
       (project_id, requested_by_user_id, provider, model, prompt, status)
     VALUES (?, ?, ?, ?, ?, 'queued')`,
    [projectId, userId, providerName, model, prompt],
  );

  const jobId = Number((insertResult as any).insertId);

  await recordAuditLog({
    actorUserId: userId,
    projectId,
    action: "generation.started",
    resourceType: "generation_job",
    resourceId: jobId,
    request: request as any,
  });

  // Start processing after the caller has responded to the client.
  // For reliable production processing across restarts, use a durable worker/queue.
  void runGeneration(jobId, projectId, userId, prompt).catch((err) => {
    console.error(`[Generation] Job ${jobId} failed unexpectedly:`, err);
  });

  return jobId;
}

export async function runGeneration(
  jobId: number,
  projectId: number,
  userId: number,
  prompt: string,
): Promise<void> {
  let actualProvider: string = config.aiProvider;
  let actualModel =
    config.aiProvider === "anthropic" ? config.anthropicModel : config.ollamaModel;

  try {
    await getPool().query(
      `UPDATE generation_jobs
       SET status = 'running',
           progress_percent = 10,
           started_at = NOW(3),
           error_code = NULL,
           error_message = NULL
       WHERE id = ?`,
      [jobId],
    );

    // An existing document means this is a modification request, not a fresh site.
    const existing = await loadDocument(projectId);
    const provider = createProvider();

    // The framework informs the AI (multi-page business sites become one route
    // per document page), so read it before generating.
    const [frameworkRows] = await getPool().query("SELECT framework FROM projects WHERE id = ?", [projectId]);
    const framework = String((frameworkRows as Array<{ framework: string }>)[0]?.framework ?? "nextjs");

    const result = await generateDocument({
      prompt,
      current: existing?.document ?? null,
      framework,
      maxAttempts: MAX_ATTEMPTS,
      onAttempt: (attempt) => {
        console.info("[Generation] Attempt", { jobId, attempt, modifying: !!existing });
        void setProgress(jobId, Math.min(60, 20 + attempt * 15)).catch(() => undefined);
      },
      complete: async ({ system, prompt: userPrompt, history }) => {
        const input = {
          systemPrompt: system,
          prompt: userPrompt,
          history,
          jsonMode: true,
        } as const;
        let out;
        try {
          out = await provider.generate(input);
        } catch (error) {
          if (
            config.aiProvider !== "ollama" ||
            !(error instanceof OllamaUnavailableError)
          ) {
            throw error;
          }

          if (!config.groqApiKey) {
            throw new Error(
              `${error.message} Configure GROQ_API_KEY to enable Groq fallback.`,
            );
          }

          actualProvider = "groq";
          actualModel = config.groqModel;
          await getPool().query(
            "UPDATE generation_jobs SET provider = ?, model = ? WHERE id = ?",
            [actualProvider, actualModel, jobId],
          );
          console.warn("[AI] Ollama unavailable; using configured Groq fallback.", {
            jobId,
            ollamaStatus: error.status ?? null,
            fallbackModel: actualModel,
          });
          out = await createGroqFallback().generate(input);
        }
        if (typeof out?.text !== "string" || !out.text.trim()) {
          throw new Error("The AI provider returned an empty response.");
        }
        return out.text;
      },
    });

    console.info("[Generation] Document accepted:", {
      jobId,
      attempts: result.attempts,
      pages: result.document.pages.length,
      warnings: result.warnings.length,
    });

    await setProgress(jobId, 80);

    // Saving, scaffolding the framework source files, publishing, and registering
    // the deployment are atomic.
    const saved = await withTransaction(async (conn) => {
      const v = await saveDocumentVersion(conn, {
        projectId,
        userId,
        document: result.document,
        sourcePrompt: prompt,
        rawResponse: result.raw,
      });
      const [projectRows] = await conn.query(
        "SELECT platform_subdomain, name, slug, framework FROM projects WHERE id = ? FOR UPDATE",
        [projectId],
      );
      const project = (projectRows as Array<{
        platform_subdomain: string | null;
        name: string;
        slug: string;
        framework: string;
      }>)[0];
      if (!project?.platform_subdomain) {
        throw new Error("The project does not have a reserved public subdomain.");
      }

      // Scaffold the real source project (Next.js / React / static / Node) from
      // the document and store it with the version. A scaffolding problem must
      // never sink an otherwise successful generation, so failures are logged.
      let scaffoldedFiles = 0;
      try {
        const files = scaffoldFrameworkFiles({
          framework: project.framework,
          document: result.document,
          projectName: project.name,
          projectSlug: project.slug,
        });
        for (const [filePath, content] of Object.entries(files)) {
          await conn.query(
            `INSERT INTO project_files
               (project_version_id, file_path, content, content_sha256, size_bytes)
             VALUES (?, ?, ?, ?, ?)`,
            [
              v.versionId,
              filePath,
              content,
              sha256(content),
              Buffer.byteLength(content, "utf8"),
            ],
          );
          scaffoldedFiles += 1;
        }
        console.info("[Generation] Framework scaffold stored:", {
          jobId,
          versionId: v.versionId,
          framework: project.framework,
          files: scaffoldedFiles,
        });
      } catch (scaffoldError) {
        console.warn("[Generation] Framework scaffolding failed (non-fatal):", scaffoldError);
      }

      const deploymentUrl = getPublicSiteUrl(project.platform_subdomain);
      await conn.query(
        `UPDATE projects
         SET status = 'published', visibility = 'public', updated_at = NOW(3)
         WHERE id = ?`,
        [projectId],
      );
      await conn.query(
        `UPDATE project_versions SET status = 'published' WHERE id = ?`,
        [v.versionId],
      );
      const [deploymentResult] = await conn.query(
        `INSERT INTO deployments
           (project_id, project_version_id, created_by_user_id, target, status,
            deployment_url, build_id, started_at, finished_at)
         VALUES (?, ?, ?, 'platform', 'succeeded', ?, ?, NOW(3), NOW(3))`,
        [projectId, v.versionId, userId, deploymentUrl, `generation-${jobId}`],
      );
      await conn.query(
        `UPDATE generation_jobs
         SET status = 'succeeded',
             progress_percent = 100,
             result_version_id = ?,
             error_code = NULL,
             error_message = NULL,
             finished_at = NOW(3)
         WHERE id = ?`,
        [v.versionId, jobId],
      );
      return {
        ...v,
        deploymentId: Number((deploymentResult as any).insertId),
        deploymentUrl,
        scaffoldedFiles,
      };
    });

    console.info("[Generation] Completed:", {
      jobId,
      projectId,
      versionId: saved.versionId,
      versionNumber: saved.versionNumber,
      scaffoldedFiles: saved.scaffoldedFiles,
    });
    await recordAuditLog({
      actorUserId: userId,
      projectId,
      action: "generation.completed",
      resourceType: "generation_job",
      resourceId: jobId,
      metadata: { versionNumber: saved.versionNumber },
    });
    await recordAuditLog({
      actorUserId: userId,
      projectId,
      action: "deployment.published",
      resourceType: "deployment",
      resourceId: saved.deploymentId,
      metadata: { versionNumber: saved.versionNumber, url: saved.deploymentUrl },
    });
  } catch (err: any) {
    console.error(`[Generation] Job ${jobId} failed:`, err);

    const code = err instanceof DocumentGenerationError ? err.code : "GENERATION_FAILED";
    if (actualProvider === "groq") {
      await getPool().query(
        "UPDATE generation_jobs SET provider = ?, model = ? WHERE id = ?",
        [actualProvider, actualModel, jobId],
      );
    }
    await recordAuditLog({
      actorUserId: userId,
      projectId,
      action: "generation.failed",
      resourceType: "generation_job",
      resourceId: jobId,
      metadata: { errorCode: code },
    });
    await getPool().query(
      `UPDATE generation_jobs
       SET status = 'failed',
           error_code = ?,
           error_message = ?,
           progress_percent = 100,
           finished_at = NOW(3)
       WHERE id = ?`,
      [code, String(err?.message || "Unknown generation error").slice(0, 5000), jobId],
    );
  }
}
