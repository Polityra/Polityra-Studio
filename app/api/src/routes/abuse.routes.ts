/**
 * Abuse / illegal-content report intake (DSA Art. 16 notice-and-action).
 *
 * - POST /         Public, unauthenticated, rate-limited. Creates a report
 *                  case and returns a reference ID for follow-up.
 * - GET /          Admin: list reports (optional ?status= filter).
 * - PATCH /:id     Admin: update status / urgency / resolution.
 *
 * Statuses mirror the case-management states required by the trust & safety
 * plan: received → triage → investigating → (action_taken | no_action),
 * with appealed / closed as follow-up states.
 */
import { Router, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import { getPool } from "../../lib/db";
import { requireRole } from "../middleware/authorize";
import { recordAuditLog } from "../../lib/audit-log";

const router = Router();

const REPORT_REASONS = [
  "illegal_content",
  "ip_infringement",
  "fraud_scam",
  "defamation_hate",
  "privacy_violation",
  "other",
] as const;

const REPORT_STATUSES = [
  "received",
  "triage",
  "investigating",
  "action_taken",
  "no_action",
  "appealed",
  "closed",
] as const;

const REPORT_URGENCIES = ["low", "normal", "high", "urgent"] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Human-readable case reference used in notices-and-actions correspondence. */
function newReferenceId(): string {
  const year = new Date().getUTCFullYear();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `ABU-${year}-${random}`;
}

function httpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// Public submissions: stricter per-IP limit than the global one so the
// intake stays usable while spam stays cheap to reject.
const publicSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

// Submit a report (public, no account needed).
router.post("/", publicSubmitLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const targetUrl = typeof req.body?.targetUrl === "string" ? req.body.targetUrl.trim() : "";
    const reason = typeof req.body?.reason === "string" ? req.body.reason : "";
    const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
    const reporterName = typeof req.body?.reporterName === "string" ? req.body.reporterName.trim() : "";
    const reporterEmail = typeof req.body?.reporterEmail === "string" ? req.body.reporterEmail.trim() : "";

    if (!targetUrl || !httpUrl(targetUrl)) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid http(s) target URL is required.", requestId: (req as any).requestId } });
    }
    if (!REPORT_REASONS.includes(reason as (typeof REPORT_REASONS)[number])) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Please choose one of the listed reasons.", requestId: (req as any).requestId } });
    }
    if (description.length < 10 || description.length > 5000) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Description must be between 10 and 5000 characters.", requestId: (req as any).requestId } });
    }
    if (reporterEmail && !EMAIL_RE.test(reporterEmail)) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "The contact email address is not valid.", requestId: (req as any).requestId } });
    }

    const referenceId = newReferenceId();
    const result = await getPool().query(
      `INSERT INTO abuse_reports
         (reference_id, target_url, reason, description, reporter_name, reporter_email)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        referenceId,
        targetUrl.slice(0, 2048),
        reason,
        description,
        reporterName ? reporterName.slice(0, 120) : null,
        reporterEmail ? reporterEmail.slice(0, 320) : null,
      ],
    );

    await recordAuditLog({
      action: "abuse.report.submitted",
      resourceType: "abuse_report",
      resourceId: (result as any).insertId ?? referenceId,
      request: req,
      metadata: { referenceId, reason },
    });

    res.status(201).json({ data: { referenceId, status: "received" } });
  } catch (err) {
    next(err);
  }
});

// List reports (admin only). Optional ?status= and ?limit= query params.
router.get("/", requireRole("admin"), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : "";
    if (status && !REPORT_STATUSES.includes(status as (typeof REPORT_STATUSES)[number])) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Unknown status filter.", requestId: (req as any).requestId } });
    }
    const limitRaw = Number(req.query.limit ?? 50);
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 200) : 50;

    const params: Array<string | number> = [];
    let sql = `SELECT id, reference_id, target_url, reason, status, urgency, created_at
                 FROM abuse_reports`;
    if (status) {
      sql += " WHERE status = ?";
      params.push(status);
    }
    sql += " ORDER BY created_at DESC LIMIT ?";
    params.push(limit);

    const [rows] = await getPool().query(sql, params);
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
});

// Update a report's triage state (admin only). Every change is audit-logged.
router.patch("/:id", requireRole("admin"), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid report id.", requestId: (req as any).requestId } });
    }

    const [existing] = await getPool().query("SELECT id FROM abuse_reports WHERE id = ?", [id]);
    if (!(existing as unknown[]).length) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Report not found.", requestId: (req as any).requestId } });
    }

    const status = typeof req.body?.status === "string" ? req.body.status : null;
    const urgency = typeof req.body?.urgency === "string" ? req.body.urgency : null;
    const resolution = typeof req.body?.resolution === "string" ? req.body.resolution.trim() : null;

    if (status && !REPORT_STATUSES.includes(status as (typeof REPORT_STATUSES)[number])) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Unknown status.", requestId: (req as any).requestId } });
    }
    if (urgency && !REPORT_URGENCIES.includes(urgency as (typeof REPORT_URGENCIES)[number])) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Unknown urgency.", requestId: (req as any).requestId } });
    }
    if (!status && !urgency && !resolution) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Nothing to update.", requestId: (req as any).requestId } });
    }

    const sets: string[] = [];
    const params: Array<string | number> = [];
    if (status) {
      sets.push("status = ?");
      params.push(status);
    }
    if (urgency) {
      sets.push("urgency = ?");
      params.push(urgency);
    }
    if (resolution !== null) {
      sets.push("resolution = ?");
      params.push(resolution.slice(0, 5000));
    }
    sets.push("handled_by_user_id = ?");
    params.push((req as any).session?.userId ?? null);

    params.push(id);
    await getPool().query(`UPDATE abuse_reports SET ${sets.join(", ")} WHERE id = ?`, params);

    await recordAuditLog({
      actorUserId: (req as any).session?.userId ?? null,
      action: "abuse.report.updated",
      resourceType: "abuse_report",
      resourceId: id,
      request: req,
      metadata: { status, urgency, resolutionChanged: resolution !== null },
    });

    res.json({ data: { id, status, urgency, resolution: resolution ?? null } });
  } catch (err) {
    next(err);
  }
});

export default router;
