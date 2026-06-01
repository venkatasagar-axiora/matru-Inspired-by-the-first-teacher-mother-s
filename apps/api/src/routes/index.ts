import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { analyticsRouter } from "./analytics.js";
import { authRouter } from "./auth.js";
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
  scheduleRouter,
  studentsRouter,
  teachersRouter,
  ticketsRouter,
  usersRouter
} from "./crud.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => res.json({ status: "ok", service: "k12-api" }));
apiRouter.use("/auth", authRouter);
apiRouter.use(authenticate);
apiRouter.use("/users", usersRouter);
apiRouter.use("/students", studentsRouter);
apiRouter.use("/teachers", teachersRouter);
apiRouter.use("/parents", parentsRouter);
apiRouter.use("/courses", coursesRouter);
apiRouter.use("/lessons", lessonsRouter);
apiRouter.use("/assignments", assignmentsRouter);
apiRouter.use("/attendance", attendanceRouter);
apiRouter.use("/grades", gradesRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/messages", messagesRouter);
apiRouter.use("/announcements", announcementsRouter);
apiRouter.use("/schedule", scheduleRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/tickets", ticketsRouter);
