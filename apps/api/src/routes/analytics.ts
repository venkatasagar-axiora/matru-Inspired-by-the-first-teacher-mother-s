import { Router, type Request } from "express";
import { authorize } from "../middleware/auth.js";
import { getAtRiskStudents, getChartAnalytics, getOverviewAnalytics, getStudentAnalytics } from "../services/analytics.js";

export const analyticsRouter = Router();
function organizationId(req: Request) {
  return (req.user as { organizationId: string }).organizationId;
}

analyticsRouter.get("/overview", authorize("org_admin", "coordinator", "teacher"), async (_req, res, next) => {
  try {
    res.json(await getOverviewAnalytics(organizationId(_req)));
  } catch (error) {
    next(error);
  }
});

analyticsRouter.get("/student/:id", async (req, res, next) => {
  try {
    res.json(await getStudentAnalytics(req.params.id, organizationId(req)));
  } catch (error) {
    next(error);
  }
});

analyticsRouter.get("/at-risk", authorize("org_admin", "coordinator", "teacher"), async (_req, res, next) => {
  try {
    res.json(await getAtRiskStudents(organizationId(_req)));
  } catch (error) {
    next(error);
  }
});

analyticsRouter.get("/charts", authorize("org_admin", "coordinator", "teacher"), async (_req, res, next) => {
  try {
    res.json(await getChartAnalytics(organizationId(_req)));
  } catch (error) {
    next(error);
  }
});
