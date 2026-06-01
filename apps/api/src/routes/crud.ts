import { Router, type RequestHandler } from "express";
import QRCode from "qrcode";
import { z } from "zod";
import { authorize } from "../middleware/auth.js";
import { Assignment, Attendance, Grade, Lesson, Message, modelsByResource, Notification, Schedule, Student, User } from "../models/index.js";
import { queueEmail } from "../services/outbox.js";
import { writeAudit } from "../services/audit.js";

const adminOnly = authorize("admin");
const staffOnly = authorize("admin", "teacher");
const everyone = authorize("admin", "teacher", "student", "parent");

function currentUser(req: Parameters<RequestHandler>[0]) {
  return req.user as { _id: string; schoolId: string; role: "admin" | "teacher" | "student" | "parent" };
}

const tenantResources = new Set([
  "users",
  "students",
  "teachers",
  "courses",
  "lessons",
  "assignments",
  "submissions",
  "attendance",
  "grades",
  "messages",
  "announcements",
  "schedule",
  "notifications",
  "tickets",
  "invitations",
  "auditLogs",
  "emailOutbox"
]);

function crudRouter(
  resource: keyof typeof modelsByResource,
  writeGuard: RequestHandler = staffOnly,
  readGuard: RequestHandler = everyone,
  resolveReadFilter?: (req: Parameters<RequestHandler>[0]) => Promise<Record<string, unknown>> | Record<string, unknown>
) {
  const router = Router();
  const Model = modelsByResource[resource];

  router.get("/", readGuard, async (req, res, next) => {
    try {
      const baseFilter = resolveReadFilter ? await resolveReadFilter(req) : { ...req.query };
      const filter = tenantResources.has(resource) ? { ...baseFilter, schoolId: currentUser(req).schoolId } : baseFilter;
      const docs = await Model.find(filter).sort({ createdAt: -1 }).limit(250);
      res.json(docs);
    } catch (error) {
      next(error);
    }
  });
  router.post("/", writeGuard, async (req, res, next) => {
    try {
      const user = currentUser(req);
      if (resource === "schedule") {
        const conflict = await Schedule.findOne({
          schoolId: user.schoolId,
          dayOfWeek: req.body.dayOfWeek,
          period: req.body.period,
          $or: [{ teacherId: req.body.teacherId }, { room: req.body.room }]
        });
        if (conflict) {
          return res.status(409).json({
            message: "Schedule conflict detected for this teacher or room.",
            conflict
          });
        }
      }

      // Rejoin / Re-enrollment check for students
      if (resource === "students" && req.body.studentId) {
        const existingStudent = await Model.findOne({ studentId: req.body.studentId, schoolId: user.schoolId });
        if (existingStudent && (existingStudent.status === "left" || existingStudent.status === "inactive")) {
          const rejoinEntry = {
            joinDate: existingStudent.doj || existingStudent.createdAt,
            leftDate: existingStudent.leftDate || new Date()
          };
          existingStudent.rejoinHistory.push(rejoinEntry);
          existingStudent.doj = new Date();
          existingStudent.leftDate = undefined;
          existingStudent.status = "rejoined";
          existingStudent.enrollmentStatus = "enrolled";
          
          Object.assign(existingStudent, req.body);
          await existingStudent.save();
          
          if (existingStudent.userId) {
            await modelsByResource.users.updateOne({ _id: existingStudent.userId }, { status: "active" });
          }
          await writeAudit(req, "rejoin", "students", existingStudent._id.toString());
          return res.status(200).json(existingStudent);
        }
      }

      // Rejoin / Re-enrollment check for teachers
      if (resource === "teachers" && req.body.employeeId) {
        const existingTeacher = await Model.findOne({ employeeId: req.body.employeeId, schoolId: user.schoolId });
        if (existingTeacher && (existingTeacher.status === "left" || existingTeacher.status === "inactive")) {
          const rejoinEntry = {
            joinDate: existingTeacher.doj || existingTeacher.createdAt,
            leftDate: existingTeacher.leftDate || new Date()
          };
          existingTeacher.rejoinHistory.push(rejoinEntry);
          existingTeacher.doj = new Date();
          existingTeacher.leftDate = undefined;
          existingTeacher.status = "rejoined";
          
          Object.assign(existingTeacher, req.body);
          await existingTeacher.save();
          
          if (existingTeacher.userId) {
            await modelsByResource.users.updateOne({ _id: existingTeacher.userId }, { status: "active" });
          }
          await writeAudit(req, "rejoin", "teachers", existingTeacher._id.toString());
          return res.status(200).json(existingTeacher);
        }
      }

      let payload = tenantResources.has(resource) ? { ...req.body, schoolId: user.schoolId } : req.body;
      if (resource === "users") {
        payload = { ...payload, needsPasswordChange: true };
      }
      const doc = await Model.create(payload);
      await writeAudit(req, "create", resource, doc._id.toString());
      res.status(201).json(doc);
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", readGuard, async (req, res, next) => {
    try {
      const filter: any = resolveReadFilter ? { _id: req.params.id, ...resolveReadFilter(req) } : { _id: req.params.id };
      if (tenantResources.has(resource)) filter.schoolId = currentUser(req).schoolId;
      const doc = await Model.findOne(filter);
      if (!doc) return res.status(404).json({ message: `${resource} record not found.` });
      res.json(doc);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", writeGuard, async (req, res, next) => {
    try {
      const filter = tenantResources.has(resource) ? { _id: req.params.id, schoolId: currentUser(req).schoolId } : { _id: req.params.id };
      const doc = await Model.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ message: `${resource} record not found.` });
      await writeAudit(req, "update", resource, req.params.id as string);
      res.json(doc);
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", adminOnly, async (req, res, next) => {
    try {
      const user = currentUser(req);
      const filter = tenantResources.has(resource) ? { _id: req.params.id, schoolId: user.schoolId } : { _id: req.params.id };
      const doc = await Model.findOne(filter);
      if (!doc) return res.status(404).json({ message: `${resource} record not found.` });

      if (resource === "students" || resource === "teachers") {
        doc.status = "left";
        doc.leftDate = new Date();
        if (resource === "students" && doc.enrollmentStatus) {
          doc.enrollmentStatus = "withdrawn";
        }
        await doc.save();
        if (doc.userId) {
          await modelsByResource.users.updateOne({ _id: doc.userId }, { status: "left" });
        }
        await writeAudit(req, "delete", resource, doc._id.toString(), { softDelete: true });
        return res.status(204).end();
      } else if (resource === "users") {
        doc.status = "left";
        await doc.save();
        if (doc.role === "student") {
          await modelsByResource.students.updateOne({ userId: doc._id }, { status: "left" });
        } else if (doc.role === "teacher") {
          await modelsByResource.teachers.updateOne({ userId: doc._id }, { status: "left" });
        }
        await writeAudit(req, "delete", resource, doc._id.toString(), { softDelete: true });
        return res.status(204).end();
      } else if (resource === "parents") {
        if (doc.userId) {
          await modelsByResource.users.updateOne({ _id: doc.userId }, { status: "left" });
        }
        await Model.deleteOne({ _id: doc._id });
        await writeAudit(req, "delete", resource, doc._id.toString());
        return res.status(204).end();
      }

      await Model.deleteOne({ _id: doc._id });
      await writeAudit(req, "delete", resource, req.params.id as string);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export const usersRouter = crudRouter("users", adminOnly, adminOnly);

usersRouter.patch("/:id/status", adminOnly, async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(["active", "inactive", "left"]) }).parse(req.body);
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    user.status = status;
    await user.save();
    
    // Propagate status to corresponding student/teacher document
    if (user.role === "student") {
      await modelsByResource.students.updateOne({ userId: user._id }, { status });
    } else if (user.role === "teacher") {
      await modelsByResource.teachers.updateOne({ userId: user._id }, { status });
    }
    
    await writeAudit(req, "update-status", "users", user._id.toString(), { status });
    res.json({ message: `User status successfully updated to ${status}.`, user });
  } catch (error) {
    next(error);
  }
});

usersRouter.post("/:id/reset-password", adminOnly, async (req, res, next) => {
  try {
    const { password } = z.object({ password: z.string().min(8) }).parse(req.body);
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    user.password = password;
    user.needsPasswordChange = true; // Flag to force password change on login
    await user.save();
    await writeAudit(req, "reset-password", "users", user._id.toString());
    res.json({ message: "User password reset successfully. Force password change flagged." });
  } catch (error) {
    next(error);
  }
});

export const studentsRouter = crudRouter("students", staffOnly, staffOnly);
export const teachersRouter = crudRouter("teachers", staffOnly, staffOnly);
export const parentsRouter = crudRouter("parents", staffOnly, staffOnly);
export const coursesRouter = crudRouter("courses", staffOnly, everyone, async (req) => {
  const user = currentUser(req);
  if (user.role === "student") {
    const student = await Student.findOne({ userId: user._id, schoolId: user.schoolId });
    return student ? { enrolledStudents: student._id } : { _id: null };
  } else if (user.role === "parent") {
    const students = await Student.find({ parentIds: user._id, schoolId: user.schoolId });
    return { enrolledStudents: { $in: students.map((s) => s._id) } };
  }
  return { ...req.query };
});
export const lessonsRouter = crudRouter("lessons", staffOnly);
export const assignmentsRouter = crudRouter("assignments", staffOnly);
export const messagesRouter = crudRouter("messages", everyone, everyone, (req) => {
  const user = currentUser(req);
  return user.role === "admin" ? { ...req.query } : { ...req.query, $or: [{ senderId: user._id }, { receiverId: user._id }] };
});
export const announcementsRouter = crudRouter("announcements", staffOnly);
export const notificationsRouter = crudRouter("notifications", staffOnly, everyone, (req) => {
  const user = currentUser(req);
  return user.role === "admin" ? { ...req.query } : { ...req.query, userId: user._id };
});
export const ticketsRouter = crudRouter("tickets", everyone, everyone, (req) => {
  const user = currentUser(req);
  return user.role === "admin" ? { ...req.query } : { ...req.query, requesterId: user._id };
});

messagesRouter.patch("/:id/read", everyone, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const filter = user.role === "admin" ? { _id: req.params.id, schoolId: user.schoolId } : { _id: req.params.id, receiverId: user._id, schoolId: user.schoolId };
    const message = await Message.findOneAndUpdate(filter, { isRead: true }, { new: true });
    if (!message) return res.status(404).json({ message: "Message not found." });
    res.json(message);
  } catch (error) {
    next(error);
  }
});

notificationsRouter.patch("/:id/read", everyone, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const filter = user.role === "admin" ? { _id: req.params.id, schoolId: user.schoolId } : { _id: req.params.id, userId: user._id, schoolId: user.schoolId };
    const notification = await Notification.findOneAndUpdate(filter, { isRead: true }, { new: true });
    if (!notification) return res.status(404).json({ message: "Notification not found." });
    res.json(notification);
  } catch (error) {
    next(error);
  }
});

studentsRouter.post("/:id/id-card", staffOnly, async (req, res, next) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, schoolId: currentUser(req).schoolId });
    if (!student) return res.status(404).json({ message: "Student not found." });
    student.qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify({ studentId: student.studentId, id: student._id }));
    await student.save();
    res.json({ qrCodeDataUrl: student.qrCodeDataUrl });
  } catch (error) {
    next(error);
  }
});

coursesRouter.post("/:id/lessons", staffOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const course = await modelsByResource.courses.findOne({ _id: req.params.id, schoolId: user.schoolId });
    if (!course) return res.status(404).json({ message: "Course not found." });
    const lesson = await Lesson.create({ ...req.body, courseId: req.params.id, schoolId: user.schoolId });
    await writeAudit(req, "create", "lessons", lesson._id.toString());
    res.status(201).json(lesson);
  } catch (error) {
    next(error);
  }
});

coursesRouter.post("/:id/assign", staffOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const course = await modelsByResource.courses.findOne({ _id: req.params.id, schoolId: user.schoolId });
    if (!course) return res.status(404).json({ message: "Course not found." });

    const { studentId, gradeLevel } = req.body;
    let addedCount = 0;

    if (studentId) {
      const student = await Student.findOne({ _id: studentId, schoolId: user.schoolId });
      if (!student) return res.status(404).json({ message: "Student not found." });
      const result = await modelsByResource.courses.updateOne(
        { _id: course._id },
        { $addToSet: { enrolledStudents: student._id } }
      );
      addedCount = result.modifiedCount;
    } else if (gradeLevel) {
      const students = await Student.find({ gradeLevel, schoolId: user.schoolId });
      const studentIds = students.map((s) => s._id);
      const result = await modelsByResource.courses.updateOne(
        { _id: course._id },
        { $addToSet: { enrolledStudents: { $each: studentIds } } }
      );
      addedCount = result.modifiedCount;
    } else {
      return res.status(400).json({ message: "Either studentId or gradeLevel must be provided." });
    }

    await writeAudit(req, "assign", "courses", course._id.toString(), { studentId, gradeLevel });
    res.json({ message: "Course assigned successfully.", modifiedCount: addedCount });
  } catch (error) {
    next(error);
  }
});

assignmentsRouter.post("/:id/submit", authorize("student", "admin"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    const assignment = await Assignment.findOne({ _id: req.params.id, schoolId: user.schoolId });
    if (!assignment) return res.status(404).json({ message: "Assignment not found." });
    if (user.role === "student") {
      const student = await Student.findOne({ userId: user._id, schoolId: user.schoolId });
      if (!student || student._id.toString() !== String(req.body.studentId)) {
        return res.status(403).json({ message: "Students can only submit work for their own student profile." });
      }
    }

    let score = req.body.score;
    let feedback = req.body.feedback;
    const answers = req.body.content?.answers as Record<string, string> | undefined;

    if (assignment.type === "quiz" && answers) {
      score = assignment.questions.reduce((sum, question, index) => {
        const submitted = answers[String(index)]?.trim().toLowerCase();
        const correct = question.correctAnswer?.trim().toLowerCase();
        return submitted && correct && submitted === correct ? sum + (question.points ?? 0) : sum;
      }, 0);
      feedback = `Auto-graded quiz score: ${score}/${assignment.maxScore}`;
    }

    const submission = await modelsByResource.submissions.create({ ...req.body, score, feedback, assignmentId: req.params.id, schoolId: user.schoolId });
    if (typeof score === "number") {
      const percentScore = Math.round((score / assignment.maxScore) * 1000) / 10;
      await Grade.findOneAndUpdate(
        { assignmentId: assignment._id, studentId: submission.studentId },
        {
          studentId: submission.studentId,
          schoolId: user.schoolId,
          courseId: assignment.courseId,
          assignmentId: assignment._id,
          score: percentScore,
          letterGrade: toLetterGrade(percentScore),
          gradedAt: new Date()
        },
        { upsert: true, new: true, runValidators: true }
      );
    }
    await writeAudit(req, "submit", "assignments", req.params.id as string, { submissionId: submission._id });

    res.status(201).json(submission);
  } catch (error) {
    next(error);
  }
});

assignmentsRouter.get("/:id/submissions", staffOnly, async (req, res, next) => {
  try {
    const submissions = await modelsByResource.submissions.find({ assignmentId: req.params.id, schoolId: currentUser(req).schoolId });
    res.json(submissions);
  } catch (error) {
    next(error);
  }
});

export const attendanceRouter = Router();
attendanceRouter.get("/", staffOnly, async (req, res, next) => {
  try {
    res.json(await Attendance.find({ schoolId: currentUser(req).schoolId }).sort({ date: -1 }).limit(250));
  } catch (error) {
    next(error);
  }
});

attendanceRouter.post("/", staffOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const attendance = await Attendance.create({ ...req.body, schoolId: user.schoolId });
    const absentRecords = attendance.records.filter((record) => record.status === "absent");
    const absentStudents = await Student.find({ schoolId: user.schoolId, _id: { $in: absentRecords.map((record) => record.studentId) } }).populate(
      "parentIds",
      "email"
    );
    await Promise.all([
      ...absentRecords.map((record) =>
        Notification.create({
          userId: record.studentId,
          schoolId: user.schoolId,
          type: "attendance",
          message: `Absence recorded for ${attendance.date.toDateString()}`
        })
      ),
      ...absentStudents.flatMap((student) =>
        student.parentIds.map((parent: any) =>
          Notification.create({
            userId: parent._id,
            schoolId: user.schoolId,
            type: "attendance",
            message: `Absence recorded for student ${student.studentId} on ${attendance.date.toDateString()}`
          })
        )
      )
    ]);
    await Promise.allSettled(
      absentStudents.flatMap((student) =>
        student.guardianInfo
          .filter((guardian) => guardian.email)
          .map((guardian) =>
            queueEmail(
              user.schoolId,
              guardian.email!,
              "Student absence alert",
              `An absence was recorded for student ${student.studentId} on ${attendance.date.toDateString()}.`
            )
          )
      )
    );
    await writeAudit(req, "create", "attendance", attendance._id.toString());
    res.status(201).json(attendance);
  } catch (error) {
    next(error);
  }
});

async function verifyStudentAccess(req: any, res: any, studentId: string): Promise<boolean> {
  const user = currentUser(req);
  if (user.role === "student") {
    const student = await Student.findOne({ userId: user._id, schoolId: user.schoolId });
    if (!student || student._id.toString() !== studentId) {
      res.status(403).json({ message: "Forbidden: You can only access your own records." });
      return false;
    }
  } else if (user.role === "parent") {
    const student = await Student.findOne({ _id: studentId, schoolId: user.schoolId, parentIds: user._id });
    if (!student) {
      res.status(403).json({ message: "Forbidden: Parents can only access their children's records." });
      return false;
    }
  }
  return true;
}

attendanceRouter.get("/student/:id", async (req, res, next) => {
  try {
    if (!(await verifyStudentAccess(req, res, req.params.id))) return;
    res.json(await Attendance.find({ schoolId: currentUser(req).schoolId, "records.studentId": req.params.id }).sort({ date: -1 }));
  } catch (error) {
    next(error);
  }
});

export const gradesRouter = Router();
gradesRouter.get("/student/:id", async (req, res, next) => {
  try {
    if (!(await verifyStudentAccess(req, res, req.params.id))) return;
    res.json(await Grade.find({ studentId: req.params.id, schoolId: currentUser(req).schoolId }).populate("courseId assignmentId").sort({ gradedAt: -1 }));
  } catch (error) {
    next(error);
  }
});
gradesRouter.get("/course/:id", staffOnly, async (req, res, next) => {
  try {
    res.json(await Grade.find({ courseId: req.params.id, schoolId: currentUser(req).schoolId }).populate("studentId assignmentId").sort({ gradedAt: -1 }));
  } catch (error) {
    next(error);
  }
});
gradesRouter.get("/student/:id/report-card", async (req, res, next) => {
  try {
    if (!(await verifyStudentAccess(req, res, req.params.id))) return;
    const student = await Student.findOne({ _id: req.params.id, schoolId: currentUser(req).schoolId }).populate("userId", "name email").lean();
    if (!student) return res.status(404).json({ message: "Student not found." });

    const grades = await Grade.find({ studentId: req.params.id, schoolId: currentUser(req).schoolId }).populate("courseId", "title").sort({ gradedAt: -1 }).lean();
    const average = grades.length ? Math.round(grades.reduce((sum, grade) => sum + grade.score, 0) / grades.length) : 0;
    const html = `<!doctype html><html><head><title>Report Card</title></head><body><h1>Report Card</h1><p>Student: ${
      (student.userId as any)?.name ?? student.studentId
    }</p><p>Average: ${average}% (${toLetterGrade(average)})</p><table><thead><tr><th>Course</th><th>Score</th><th>Letter</th></tr></thead><tbody>${grades
      .map((grade) => `<tr><td>${(grade.courseId as any)?.title ?? "Course"}</td><td>${grade.score}</td><td>${grade.letterGrade}</td></tr>`)
      .join("")}</tbody></table></body></html>`;
    res.json({ student, average, letterGrade: toLetterGrade(average), grades, html });
  } catch (error) {
    next(error);
  }
});

export const scheduleRouter = crudRouter("schedule", staffOnly);
scheduleRouter.get("/teacher/:id", async (req, res, next) => {
  try {
    res.json(await Schedule.find({ teacherId: req.params.id, schoolId: currentUser(req).schoolId }).sort({ dayOfWeek: 1, period: 1 }));
  } catch (error) {
    next(error);
  }
});

function toLetterGrade(percent: number) {
  if (percent >= 90) return "A";
  if (percent >= 80) return "B";
  if (percent >= 70) return "C";
  if (percent >= 60) return "D";
  return "F";
}
scheduleRouter.get("/student/:id", async (req, res, next) => {
  try {
    if (!(await verifyStudentAccess(req, res, req.params.id))) return;
    res.json(await Schedule.find({ studentIds: req.params.id, schoolId: currentUser(req).schoolId }).sort({ dayOfWeek: 1, period: 1 }));
  } catch (error) {
    next(error);
  }
});
