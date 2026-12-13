import { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";

export function requestIds(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.headers["x-request-id"];
  const id =
    typeof incoming === "string" && incoming.length > 0 && incoming.length <= 100
      ? incoming
      : randomUUID();
  (req as Request & { requestId: string }).requestId = id;
  res.setHeader("X-Request-ID", id);
  next();
}