import type { Request } from "express";
import { AuditLog } from "../models/index.js";

export async function writeAudit(req: Request, action: string, resource: string, resourceId?: string, metadata?: unknown) {
  const user = req.user as { _id?: string; organizationId?: string } | undefined;

  await AuditLog.create({
    organizationId: user?.organizationId,
    actorId: user?._id,
    action,
    resource,
    resourceId,
    metadata,
    ip: req.ip,
    userAgent: typeof req.get === "function" ? req.get("user-agent") : undefined
  }).catch(() => undefined);
}
