import { Router } from "express";
import { z } from "zod";
import { authorize } from "../middleware/auth.js";
import { ProctoringSession, ProctoringEvent, Student, Organization } from "../models/index.js";

export const proctoringRouter = Router();

proctoringRouter.use(async (req: any, res: any, next: any) => {
  const user = req.user as any;
  if (!user || user.role === "superadmin") {
    return next();
  }
  try {
    const org = await Organization.findById(user.organizationId).select("enabledModules");
    if (!org || !org.enabledModules?.includes("proctoring")) {
      return res.status(403).json({
        message: "Proctoring module is disabled for your organization. Please upgrade your subscription plan to access this feature."
      });
    }
    next();
  } catch (err) {
    next(err);
  }
});

function currentUser(req: any) {
  return req.user as { _id: string; organizationId: string; role: string };
}

// ─── Log Proctoring Event ────────────────────────────────────────────
proctoringRouter.post("/log-event", authorize("student"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    const body = z.object({
      sessionId: z.string(),
      eventType: z.enum(["tab_switch", "blur", "face_not_detected", "multiple_faces", "audio_alert", "copy_paste", "fullscreen_exit", "other"]),
      details: z.string().optional(),
      screenshotUrl: z.string().optional()
    }).parse(req.body);

    const session = await ProctoringSession.findOne({ _id: body.sessionId, organizationId: user.organizationId });
    if (!session) return res.status(404).json({ message: "Proctoring session not found." });

    const student = await Student.findOne({ userId: user._id, organizationId: user.organizationId });
    if (!student) return res.status(403).json({ message: "Student profile not found." });
    if (session.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({ message: "Unauthorized: You cannot log events for another student's session." });
    }

    const event = await ProctoringEvent.create({ ...body, organizationId: user.organizationId });
    session.violationsCount += 1;
    session.suspiciousScore = Math.min(100, session.suspiciousScore + 10);
    await session.save();
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
});

// ─── Start Proctoring Session ────────────────────────────────────────
proctoringRouter.post("/sessions", authorize("student"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    const body = z.object({
      examId: z.string(),
      studentId: z.string(),
      consentGiven: z.boolean()
    }).parse(req.body);

    if (!body.consentGiven) {
      return res.status(400).json({ message: "Proctoring consent is required to start the exam." });
    }

    const student = await Student.findOne({ userId: user._id, organizationId: user.organizationId });
    if (!student) return res.status(403).json({ message: "Student profile not found." });
    if (body.studentId !== student._id.toString()) {
      return res.status(403).json({ message: "Unauthorized: You cannot start a proctoring session for another student." });
    }

    const session = await ProctoringSession.create({
      organizationId: user.organizationId,
      examId: body.examId,
      studentId: body.studentId,
      consentGivenAt: new Date()
    });
    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
});

// ─── Proctor Dashboard: Live Sessions ────────────────────────────────
proctoringRouter.get("/sessions", authorize("org_admin", "coordinator", "proctor"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    const sessions = await ProctoringSession.find({ organizationId: user.organizationId, status: "active" })
      .populate("examId", "title")
      .populate("studentId", "fullName studentId")
      .sort({ startedAt: -1 })
      .limit(100);
    res.json(sessions);
  } catch (error) {
    next(error);
  }
});

// ─── Get Events for a Session ────────────────────────────────────────
proctoringRouter.get("/sessions/:id/events", authorize("org_admin", "coordinator", "proctor"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    const events = await ProctoringEvent.find({ sessionId: req.params.id, organizationId: user.organizationId })
      .sort({ createdAt: -1 })
      .limit(200);
    res.json(events);
  } catch (error) {
    next(error);
  }
});

// ─── End / Terminate a Session ───────────────────────────────────────
proctoringRouter.patch("/sessions/:id/end", authorize("org_admin", "coordinator", "proctor", "student"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    let filter: any = { _id: req.params.id, organizationId: user.organizationId };

    if (user.role === "student") {
      const student = await Student.findOne({ userId: user._id, organizationId: user.organizationId });
      if (!student) return res.status(403).json({ message: "Student profile not found." });
      filter.studentId = student._id;
    }

    const session = await ProctoringSession.findOneAndUpdate(
      filter,
      { status: "completed", endedAt: new Date() },
      { new: true }
    );
    if (!session) return res.status(404).json({ message: "Session not found." });
    res.json(session);
  } catch (error) {
    next(error);
  }
});
