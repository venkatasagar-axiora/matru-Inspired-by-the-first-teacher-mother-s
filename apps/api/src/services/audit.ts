import type { Request } from "express";
import { AuditLog } from "../models/index.js";

export async function writeAudit(req: Request, action: string, resource: string, resourceId?: string, metadata?: unknown) {
  const user = req.user as { _id?: string; schoolId?: string } | undefined;
  if (!user?.schoolId) return;

  await AuditLog.create({
    schoolId: user.schoolId,
    actorId: user._id,
    action,
    resource,
    resourceId,
    metadata,
    ip: req.ip,
    userAgent: typeof req.get === "function" ? req.get("user-agent") : undefined
  }).catch(() => undefined);
}
