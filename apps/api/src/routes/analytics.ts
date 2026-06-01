import { Router, type Request } from "express";
import { authorize } from "../middleware/auth.js";
import { getAtRiskStudents, getChartAnalytics, getOverviewAnalytics, getStudentAnalytics } from "../services/analytics.js";

export const analyticsRouter = Router();
function schoolId(req: Request) {
  return (req.user as { schoolId: string }).schoolId;
}

analyticsRouter.get("/overview", authorize("admin", "teacher"), async (_req, res, next) => {
  try {
    res.json(await getOverviewAnalytics(schoolId(_req)));
  } catch (error) {
    next(error);
  }
});

analyticsRouter.get("/student/:id", async (req, res, next) => {
  try {
    res.json(await getStudentAnalytics(req.params.id, schoolId(req)));
  } catch (error) {
    next(error);
  }
});

analyticsRouter.get("/at-risk", authorize("admin", "teacher"), async (_req, res, next) => {
  try {
    res.json(await getAtRiskStudents(schoolId(_req)));
  } catch (error) {
    next(error);
  }
});

analyticsRouter.get("/charts", authorize("admin", "teacher"), async (_req, res, next) => {
  try {
    res.json(await getChartAnalytics(schoolId(_req)));
  } catch (error) {
    next(error);
  }
});
