/**
 * Account verification & provider-connection status.
 *
 * GET /status — publish readiness for the signed-in account: email/account
 * verification plus connected providers (Stripe). Powers the publish
 * dialog on the dashboard projects page.
 */
import { Router, Request, Response, NextFunction } from "express";
import { getPool } from "../../lib/db";
import { getPublishReadiness } from "../../lib/publish-readiness";

const router = Router();

function getUserId(req: Request): number | null {
  return (req as any).session?.userId ?? null;
}

// Publish readiness for the current account
router.get("/status", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Not authenticated.", requestId: (req as any).requestId } });

    const readiness = await getPublishReadiness(getPool(), userId);
    res.json({ data: readiness });
  } catch (err) { next(err); }
});

export default router;
