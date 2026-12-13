/**
 * Generation routes - create generation jobs and check their status.
 *
 * The workflow itself lives in modules/generation/workflow.ts (shared with the
 * project-creation route, which starts a job automatically from a prompt). The AI
 * returns a JSON page tree built ONLY from the component library
 * (@cms/component-library); the server validates it, stores it as site.json,
 * scaffolds the project's framework source files, and renders the preview HTML.
 */
import { Router, Request, Response, NextFunction } from "express";
import { getPool } from "../../lib/db";
import { enqueueGenerationJob } from "../modules/generation/workflow";

const router = Router();

function getUserId(req: Request): number | null {
  return (req as any).session?.userId ?? null;
}

// Create a generation job (and start the workflow for it)
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        error: { code: "UNAUTHORIZED", message: "Not authenticated.", requestId: (req as any).requestId },
      });
    }

    const projectSlug = typeof req.body?.projectSlug === "string" ? req.body.projectSlug.trim() : "";
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";

    if (!projectSlug || !prompt) {
      return res.status(400).json({
        error: { code: "VALIDATION_ERROR", message: "projectSlug and prompt are required.", requestId: (req as any).requestId },
      });
    }

    if (prompt.length > 50000) {
      return res.status(400).json({
        error: { code: "VALIDATION_ERROR", message: "Prompt must be 50,000 characters or fewer.", requestId: (req as any).requestId },
      });
    }

    const [projectRows] = await getPool().query(
      `SELECT id
       FROM projects
       WHERE slug = ?
         AND owner_user_id = ?
         AND deleted_at IS NULL
       LIMIT 1`,
      [projectSlug, userId],
    );

    const projects = projectRows as Array<{ id: number | string }>;

    if (projects.length === 0) {
      return res.status(404).json({
        error: { code: "NOT_FOUND", message: "Project not found.", requestId: (req as any).requestId },
      });
    }

    const projectId = Number(projects[0].id);

    const jobId = await enqueueGenerationJob({
      projectId,
      userId,
      prompt,
      request: req,
    });

    res.status(201).json({ data: { jobId, projectId, status: "queued" } });
  } catch (err) {
    console.error("[Generation] Failed to create job:", err);
    next(err);
  }
});

// Get generation job status
router.get("/:jobId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated.", requestId: (req as any).requestId } });

    const jobId = Number(req.params.jobId);
    if (isNaN(jobId)) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid job ID.", requestId: (req as any).requestId } });

    const [rows] = await getPool().query(
      "SELECT id, project_id, status, progress_percent, error_code, error_message, result_version_id, started_at, finished_at, created_at, updated_at FROM generation_jobs WHERE id = ? AND requested_by_user_id = ?",
      [jobId, userId],
    );
    const job = (rows as Array<any>).pop();

    if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Generation job not found.", requestId: (req as any).requestId } });

    res.json({ data: job });
  } catch (err) { next(err); }
});

export default router;
