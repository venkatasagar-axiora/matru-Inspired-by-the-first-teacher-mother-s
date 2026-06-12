import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { analyticsRouter } from "./analytics.js";
import { authRouter } from "./auth.js";
import { superadminRouter } from "./superadmin.js";
import { proctoringRouter } from "./proctoring.js";
import {
  announcementsRouter,
  assignmentsRouter,
  attendanceRouter,
  coursesRouter,
  gradesRouter,
  lessonsRouter,
  messagesRouter,
  notificationsRouter,
  parentsRouter,
  rollCallConfigRouter,
  scheduleRouter,
  studentsRouter,
  submissionsRouter,
  teacherAttendanceRouter,
  teachersRouter,
  ticketsRouter,
  usersRouter,
  orgStructureRouter,
  skillsRouter,
  examsRouter,
  organizationsRouter
} from "./crud.js";

import { SubscriptionPlan } from "../models/index.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => res.json({ status: "ok", service: "lms-saas-api" }));
apiRouter.use("/auth", authRouter);
apiRouter.use(authenticate);

apiRouter.get("/plans", async (_req, res, next) => {
  try {
    const plans = await SubscriptionPlan.find({ isActive: true }).sort({ priceMonthly: 1 });
    res.json(plans);
  } catch (error) {
    next(error);
  }
});

apiRouter.use("/superadmin", superadminRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/students", studentsRouter);
apiRouter.use("/teachers", teachersRouter);
apiRouter.use("/parents", parentsRouter);
apiRouter.use("/courses", coursesRouter);
apiRouter.use("/lessons", lessonsRouter);
apiRouter.use("/assignments", assignmentsRouter);
apiRouter.use("/submissions", submissionsRouter);
apiRouter.use("/attendance", attendanceRouter);
apiRouter.use("/teacher-attendance", teacherAttendanceRouter);
apiRouter.use("/rollcall-config", rollCallConfigRouter);
apiRouter.use("/grades", gradesRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/messages", messagesRouter);
apiRouter.use("/announcements", announcementsRouter);
apiRouter.use("/schedule", scheduleRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/tickets", ticketsRouter);
apiRouter.use("/proctoring", proctoringRouter);
apiRouter.use("/org-structure", orgStructureRouter);
apiRouter.use("/skills", skillsRouter);
apiRouter.use("/exams", examsRouter);
apiRouter.use("/organizations", organizationsRouter);
