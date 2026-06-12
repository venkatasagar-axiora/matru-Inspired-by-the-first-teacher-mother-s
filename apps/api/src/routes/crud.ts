import { Router, type RequestHandler } from "express";
import QRCode from "qrcode";
import { z } from "zod";
import { authorize } from "../middleware/auth.js";
import { Assignment, Attendance, Grade, Lesson, Message, modelsByResource, Notification, Organization, OrgStructure, RollCallConfig, Schedule, Skill, Student, TeacherAttendance, User, Exam } from "../models/index.js";
import { queueEmail } from "../services/outbox.js";
import { writeAudit } from "../services/audit.js";

const adminOnly = authorize("org_admin");
const staffOnly = authorize("org_admin", "coordinator", "teacher");
const everyone = authorize("org_admin", "coordinator", "teacher", "student", "parent");

function currentUser(req: Parameters<RequestHandler>[0]) {
  return req.user as { _id: string; organizationId: string; role: "org_admin" | "coordinator" | "teacher" | "student" | "parent" | "proctor" };
}

const tenantResources = new Set([
  "users",
  "students",
  "teachers",
  "parents",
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
  "emailOutbox",
  "org-structure",
  "skills",
  "exams"
]);

const resourceModules: Record<string, string> = {
  courses: "courses",
  lessons: "courses",
  assignments: "assignments",
  submissions: "assignments",
  attendance: "attendance",
  grades: "gradebook",
  messages: "messages",
  announcements: "announcements",
  schedule: "schedule",
  tickets: "tickets",
  skills: "skills",
  exams: "exams"
};

function crudRouter(
  resource: keyof typeof modelsByResource,
  writeGuard: RequestHandler = staffOnly,
  readGuard: RequestHandler = everyone,
  resolveReadFilter?: (req: Parameters<RequestHandler>[0]) => Promise<Record<string, unknown>> | Record<string, unknown>
) {
  const router = Router();
  const Model = modelsByResource[resource];

  // Enforce feature module access control
  router.use(async (req, res, next) => {
    const user = req.user as any;
    if (!user || user.role === "superadmin") {
      return next();
    }
    const moduleName = resourceModules[resource];
    if (!moduleName) {
      return next();
    }
    try {
      const org = await Organization.findById(user.organizationId).select("enabledModules");
      if (!org || !org.enabledModules?.includes(moduleName)) {
        return res.status(403).json({
          message: `Feature module "${moduleName}" is disabled for your organization. Please upgrade your subscription plan to access this feature.`
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  });

  router.get("/", readGuard, async (req, res, next) => {
    try {
      const baseFilter = resolveReadFilter ? await resolveReadFilter(req) : { ...req.query };
      const filter = tenantResources.has(resource) ? { ...baseFilter, organizationId: currentUser(req).organizationId } : baseFilter;
      let query = Model.find(filter);
      if (resource === "announcements") {
        query = query.populate("authorId", "name email");
      } else if (resource === "tickets") {
        query = query.populate("requesterId", "name email");
      }
      const docs = await query.sort({ createdAt: -1 }).limit(250);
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
          organizationId: user.organizationId,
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
        const existingStudent = await Model.findOne({ studentId: req.body.studentId, organizationId: user.organizationId });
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
        const existingTeacher = await Model.findOne({ employeeId: req.body.employeeId, organizationId: user.organizationId });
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

      let payload = tenantResources.has(resource) ? { ...req.body, organizationId: user.organizationId } : req.body;
      
      // Quota validation checks
      if (tenantResources.has(resource) && user.organizationId) {
        const org = await Organization.findById(user.organizationId).populate("subscriptionPlanId");
        if (org) {
          const plan = org.subscriptionPlanId as any;
          const limits = {
            maxUsers: org.usageLimits?.maxUsers ?? plan?.limits?.maxUsers,
            maxCourses: org.usageLimits?.maxCourses ?? plan?.limits?.maxCourses,
            maxExams: org.usageLimits?.maxExams ?? plan?.limits?.maxExams,
            maxStorageBytes: org.usageLimits?.maxStorageBytes ?? plan?.limits?.maxStorageBytes
          };

          if (resource === "users" || resource === "students" || resource === "teachers") {
            const userCount = await User.countDocuments({ organizationId: user.organizationId });
            if (limits.maxUsers && userCount >= limits.maxUsers) {
              return res.status(403).json({
                message: `User registration quota reached. Maximum allowed: ${limits.maxUsers}`
              });
            }
          }
          if (resource === "courses") {
            const courseCount = await modelsByResource.courses.countDocuments({ organizationId: user.organizationId });
            if (limits.maxCourses && courseCount >= limits.maxCourses) {
              return res.status(403).json({
                message: `Course creation quota reached. Maximum allowed: ${limits.maxCourses}`
              });
            }
          }
          if (resource === "exams") {
            const examCount = await modelsByResource.exams.countDocuments({ organizationId: user.organizationId });
            if (limits.maxExams && examCount >= limits.maxExams) {
              return res.status(403).json({
                message: `Exam creation quota reached. Maximum allowed: ${limits.maxExams}`
              });
            }
          }
        }
      }

      // Dynamic User Account Provisioning
      if ((resource === "students" || resource === "teachers" || resource === "parents") && 
          (!payload.userId || ["60c72b2f9b1d8b2e1c8d5a1b", "60c72b2f9b1d8b2e1c8d5a1c", "60c72b2f9b1d8b2e1c8d5a1d"].includes(payload.userId.toString()))) {
        
        let uniqueEmail = "";
        let role = "";
        let name = "";
        
        if (resource === "students") {
          role = "student";
          name = payload.fullName || "New Student";
          const idClean = (payload.studentId || `stu-${Date.now()}`).toLowerCase().replace(/[^a-z0-9]/g, "");
          uniqueEmail = `student.${idClean}@org.example`;
        } else if (resource === "teachers") {
          role = "teacher";
          name = payload.fullName || "New Teacher";
          const idClean = (payload.employeeId || `tch-${Date.now()}`).toLowerCase().replace(/[^a-z0-9]/g, "");
          uniqueEmail = `teacher.${idClean}@org.example`;
        } else if (resource === "parents") {
          role = "parent";
          name = payload.name || "New Parent";
          uniqueEmail = payload.email || `parent.${Date.now()}@org.example`;
        }
        
        let finalEmail = uniqueEmail;
        let counter = 1;
        while (await User.findOne({ email: finalEmail })) {
          finalEmail = uniqueEmail.replace("@org.example", `${counter}@org.example`);
          counter++;
        }
        
        const newUser = await User.create({
          organizationId: user.organizationId,
          name,
          email: finalEmail,
          password: "password123",
          role,
          status: "active"
        });
        payload.userId = newUser._id;
      }

      if (resource === "users") {
        payload = { ...payload, needsPasswordChange: true };
      } else if (resource === "announcements") {
        payload.authorId = user._id;
        payload.body = req.body.body || req.body.content;
        payload.audience = req.body.audience || req.body.targetAudience;
        if (payload.audience === "all") {
          payload.audience = "organization";
        }
        delete payload.targetAudience;
        delete payload.content;
      } else if (resource === "tickets") {
        payload.requesterId = user._id;
        if (req.body.category) {
          payload.category = req.body.category.toLowerCase();
        }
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
      if (tenantResources.has(resource)) filter.organizationId = currentUser(req).organizationId;
      const doc = await Model.findOne(filter);
      if (!doc) return res.status(404).json({ message: `${resource} record not found.` });
      res.json(doc);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", writeGuard, async (req, res, next) => {
    try {
      const filter = tenantResources.has(resource) ? { _id: req.params.id, organizationId: currentUser(req).organizationId } : { _id: req.params.id };
      const doc = await Model.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ message: `${resource} record not found.` });
      
      // Sync User account status if profile status changed
      if ((resource === "students" || resource === "teachers") && req.body.status) {
        if (doc.userId) {
          await modelsByResource.users.updateOne({ _id: doc.userId }, { status: req.body.status === "rejoined" ? "active" : req.body.status });
        }
      }

      await writeAudit(req, "update", resource, req.params.id as string);
      res.json(doc);
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", adminOnly, async (req, res, next) => {
    try {
      const user = currentUser(req);
      const filter = tenantResources.has(resource) ? { _id: req.params.id, organizationId: user.organizationId } : { _id: req.params.id };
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

export const studentsRouter = crudRouter("students", staffOnly, everyone, async (req) => {
  const user = currentUser(req);
  if (user.role === "student") {
    return { userId: user._id };
  } else if (user.role === "parent") {
    return { parentIds: user._id };
  }
  return { ...req.query };
});
export const teachersRouter = crudRouter("teachers", staffOnly, staffOnly);
export const parentsRouter = crudRouter("parents", staffOnly, staffOnly);
export const coursesRouter = crudRouter("courses", staffOnly, everyone, async (req) => {
  const user = currentUser(req);
  if (user.role === "student") {
    const student = await Student.findOne({ userId: user._id, organizationId: user.organizationId });
    return student ? { enrolledStudents: student._id } : { _id: null };
  } else if (user.role === "parent") {
    const students = await Student.find({ parentIds: user._id, organizationId: user.organizationId });
    return { enrolledStudents: { $in: students.map((s) => s._id) } };
  }
  return { ...req.query };
});
coursesRouter.delete("/:id", staffOnly, (req, res) => {
  return res.status(400).json({ message: "Courses cannot be deleted. Please make them Archive." });
});
export const lessonsRouter = crudRouter("lessons", staffOnly);
export const assignmentsRouter = crudRouter("assignments", staffOnly);
export const submissionsRouter = crudRouter("submissions", staffOnly, everyone, async (req) => {
  const user = currentUser(req);
  if (user.role === "student") {
    const student = await Student.findOne({ userId: user._id, organizationId: user.organizationId });
    return student ? { studentId: student._id } : { _id: null };
  }
  return { ...req.query };
});
export const messagesRouter = crudRouter("messages", everyone, everyone, (req) => {
  const user = currentUser(req);
  return user.role === "org_admin" ? { ...req.query } : { ...req.query, $or: [{ senderId: user._id }, { receiverId: user._id }] };
});
export const announcementsRouter = crudRouter("announcements", staffOnly);
export const notificationsRouter = crudRouter("notifications", staffOnly, everyone, (req) => {
  const user = currentUser(req);
  return user.role === "org_admin" ? { ...req.query } : { ...req.query, userId: user._id };
});
export const ticketsRouter = crudRouter("tickets", everyone, everyone, (req) => {
  const user = currentUser(req);
  return user.role === "org_admin" ? { ...req.query } : { ...req.query, requesterId: user._id };
});

messagesRouter.patch("/:id/read", everyone, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const filter = user.role === "org_admin" ? { _id: req.params.id, organizationId: user.organizationId } : { _id: req.params.id, receiverId: user._id, organizationId: user.organizationId };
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
    const filter = user.role === "org_admin" ? { _id: req.params.id, organizationId: user.organizationId } : { _id: req.params.id, userId: user._id, organizationId: user.organizationId };
    const notification = await Notification.findOneAndUpdate(filter, { isRead: true }, { new: true });
    if (!notification) return res.status(404).json({ message: "Notification not found." });
    res.json(notification);
  } catch (error) {
    next(error);
  }
});

studentsRouter.post("/:id/id-card", staffOnly, async (req, res, next) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, organizationId: currentUser(req).organizationId });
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
    const course = await modelsByResource.courses.findOne({ _id: req.params.id, organizationId: user.organizationId });
    if (!course) return res.status(404).json({ message: "Course not found." });
    const lesson = await Lesson.create({ ...req.body, courseId: req.params.id, organizationId: user.organizationId });
    await writeAudit(req, "create", "lessons", lesson._id.toString());
    res.status(201).json(lesson);
  } catch (error) {
    next(error);
  }
});

coursesRouter.post("/:id/assign", staffOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const course = await modelsByResource.courses.findOne({ _id: req.params.id, organizationId: user.organizationId });
    if (!course) return res.status(404).json({ message: "Course not found." });
    if (course.archived) {
      return res.status(400).json({ message: "Cannot assign an archived course to new students." });
    }

    const { studentId, gradeLevel } = req.body;
    let addedCount = 0;

    if (studentId) {
      const student = await Student.findOne({ _id: studentId, organizationId: user.organizationId });
      if (!student) return res.status(404).json({ message: "Student not found." });
      const result = await modelsByResource.courses.updateOne(
        { _id: course._id },
        { $addToSet: { enrolledStudents: student._id } }
      );
      addedCount = result.modifiedCount;
    } else if (gradeLevel) {
      const students = await Student.find({ gradeLevel, organizationId: user.organizationId });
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

assignmentsRouter.post("/:id/submit", authorize("student", "org_admin"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    const assignment = await Assignment.findOne({ _id: req.params.id, organizationId: user.organizationId });
    if (!assignment) return res.status(404).json({ message: "Assignment not found." });
    if (user.role === "student") {
      const student = await Student.findOne({ userId: user._id, organizationId: user.organizationId });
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

    const submission = await modelsByResource.submissions.create({ ...req.body, score, feedback, assignmentId: req.params.id, organizationId: user.organizationId });
    if (typeof score === "number") {
      const percentScore = Math.round((score / assignment.maxScore) * 1000) / 10;
      await Grade.findOneAndUpdate(
        { assignmentId: assignment._id, studentId: submission.studentId },
        {
          studentId: submission.studentId,
          organizationId: user.organizationId,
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
    const submissions = await modelsByResource.submissions.find({ assignmentId: req.params.id, organizationId: currentUser(req).organizationId });
    res.json(submissions);
  } catch (error) {
    next(error);
  }
});

export const attendanceRouter = Router();
attendanceRouter.get("/", staffOnly, async (req, res, next) => {
  try {
    res.json(await Attendance.find({ organizationId: currentUser(req).organizationId }).sort({ date: -1 }).limit(250));
  } catch (error) {
    next(error);
  }
});

attendanceRouter.post("/", staffOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const attendance = await Attendance.create({ ...req.body, organizationId: user.organizationId });
    const absentRecords = attendance.records.filter((record) => record.status === "absent");
    const absentStudents = await Student.find({ organizationId: user.organizationId, _id: { $in: absentRecords.map((record) => record.studentId) } }).populate(
      "parentIds",
      "email"
    );
    await Promise.all([
      ...absentRecords.map((record) =>
        Notification.create({
          userId: record.studentId,
          organizationId: user.organizationId,
          type: "attendance",
          message: `Absence recorded for ${attendance.date.toDateString()}`
        })
      ),
      ...absentStudents.flatMap((student) =>
        student.parentIds.map((parent: any) =>
          Notification.create({
            userId: parent._id,
            organizationId: user.organizationId,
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
              user.organizationId,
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
    const student = await Student.findOne({ userId: user._id, organizationId: user.organizationId });
    if (!student || student._id.toString() !== studentId) {
      res.status(403).json({ message: "Forbidden: You can only access your own records." });
      return false;
    }
  } else if (user.role === "parent") {
    const student = await Student.findOne({ _id: studentId, organizationId: user.organizationId, parentIds: user._id });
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
    res.json(await Attendance.find({ organizationId: currentUser(req).organizationId, "records.studentId": req.params.id }).sort({ date: -1 }));
  } catch (error) {
    next(error);
  }
});

// Parent approval of absence record
attendanceRouter.patch("/:attendanceId/records/:recordIndex/approve", authorize("parent"), async (req, res, next) => {
  try {
    const user = currentUser(req);
    const { remark, status: approvalStatus } = req.body;
    if (!remark || !approvalStatus) return res.status(400).json({ message: "Remark and status are required." });
    if (!["approved", "rejected"].includes(approvalStatus)) return res.status(400).json({ message: "Status must be approved or rejected." });

    const attendance = await Attendance.findOne({ _id: req.params.attendanceId, organizationId: user.organizationId });
    if (!attendance) return res.status(404).json({ message: "Attendance record not found." });

    const recordIdx = parseInt(String(req.params.recordIndex));
    if (isNaN(recordIdx) || recordIdx < 0 || recordIdx >= attendance.records.length) {
      return res.status(400).json({ message: "Invalid record index." });
    }

    const record = attendance.records[recordIdx];
    // Verify parent is linked to the student
    const student = await Student.findOne({ _id: record.studentId, parentIds: user._id, organizationId: user.organizationId });
    if (!student) return res.status(403).json({ message: "You can only approve absences for your linked children." });

    record.parentApproval = {
      status: approvalStatus,
      remark,
      approvedAt: new Date(),
      approvedBy: user._id as any
    };
    await attendance.save();
    await writeAudit(req, "approve-absence", "attendance", attendance._id.toString(), { recordIndex: recordIdx, approvalStatus });
    res.json({ message: `Absence ${approvalStatus} successfully.`, attendance });
  } catch (error) {
    next(error);
  }
});

// Attendance report aggregation
attendanceRouter.get("/report/summary", staffOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const { startDate, endDate, type } = req.query;
    if (!startDate || !endDate) return res.status(400).json({ message: "startDate and endDate are required." });

    const start = new Date(String(startDate));
    const end = new Date(String(endDate));
    end.setHours(23, 59, 59, 999);

    if (type === "teacher") {
      const records = await TeacherAttendance.find({ organizationId: user.organizationId, date: { $gte: start, $lte: end } }).populate("teacherId", "fullName employeeId");
      const byTeacher: Record<string, { name: string; employeeId: string; present: number; absent: number; late: number; leave: number; total: number }> = {};
      for (const r of records) {
        const tid = String((r as any).teacherId?._id || r.teacherId);
        if (!byTeacher[tid]) {
          byTeacher[tid] = { name: (r as any).teacherId?.fullName || "Teacher", employeeId: (r as any).teacherId?.employeeId || "", present: 0, absent: 0, late: 0, leave: 0, total: 0 };
        }
        byTeacher[tid].total++;
        const s = r.status as string;
        if (s === "present") byTeacher[tid].present++;
        else if (s === "absent") byTeacher[tid].absent++;
        else if (s === "late") byTeacher[tid].late++;
        else if (s === "leave") byTeacher[tid].leave++;
      }
      const report = Object.entries(byTeacher).map(([id, d]) => ({ id, ...d, percent: d.total ? Math.round((d.present / d.total) * 100) : 0 }));
      return res.json(report);
    }

    // Student report
    const attendanceDocs = await Attendance.find({ organizationId: user.organizationId, date: { $gte: start, $lte: end } });
    const byStudent: Record<string, { name: string; studentId: string; present: number; absent: number; late: number; excused: number; total: number }> = {};
    for (const doc of attendanceDocs) {
      for (const rec of doc.records) {
        const sid = String(rec.studentId);
        if (!byStudent[sid]) byStudent[sid] = { name: "", studentId: "", present: 0, absent: 0, late: 0, excused: 0, total: 0 };
        byStudent[sid].total++;
        const s = rec.status;
        if (s === "present") byStudent[sid].present++;
        else if (s === "absent") byStudent[sid].absent++;
        else if (s === "late") byStudent[sid].late++;
        else if (s === "excused") byStudent[sid].excused++;
      }
    }
    // Populate names
    const studentIds = Object.keys(byStudent);
    const studentsData = await Student.find({ _id: { $in: studentIds } });
    for (const s of studentsData) {
      const sid = String(s._id);
      if (byStudent[sid]) {
        byStudent[sid].name = s.fullName || "Student";
        byStudent[sid].studentId = s.studentId;
      }
    }
    const report = Object.entries(byStudent).map(([id, d]) => ({ id, ...d, percent: d.total ? Math.round((d.present / d.total) * 100) : 0 }));
    res.json(report);
  } catch (error) {
    next(error);
  }
});

// Teacher attendance CRUD
export const teacherAttendanceRouter = Router();
teacherAttendanceRouter.get("/", staffOnly, async (req, res, next) => {
  try {
    res.json(await TeacherAttendance.find({ organizationId: currentUser(req).organizationId }).populate("teacherId", "fullName employeeId").sort({ date: -1 }).limit(500));
  } catch (error) {
    next(error);
  }
});
teacherAttendanceRouter.post("/", staffOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    // Support bulk creation
    if (Array.isArray(req.body)) {
      const docs = await TeacherAttendance.insertMany(req.body.map((r: any) => ({ ...r, organizationId: user.organizationId })));
      return res.status(201).json(docs);
    }
    const doc = await TeacherAttendance.create({ ...req.body, organizationId: user.organizationId });
    await writeAudit(req, "create", "teacher-attendance", doc._id.toString());
    res.status(201).json(doc);
  } catch (error) {
    next(error);
  }
});
teacherAttendanceRouter.patch("/:id", staffOnly, async (req, res, next) => {
  try {
    const doc = await TeacherAttendance.findOneAndUpdate({ _id: req.params.id, organizationId: currentUser(req).organizationId }, req.body, { new: true });
    if (!doc) return res.status(404).json({ message: "Teacher attendance record not found." });
    res.json(doc);
  } catch (error) {
    next(error);
  }
});

// Roll call config CRUD
export const rollCallConfigRouter = Router();
rollCallConfigRouter.get("/", everyone, async (req, res, next) => {
  try {
    const config = await RollCallConfig.findOne({ organizationId: currentUser(req).organizationId });
    res.json(config || { session1Time: "09:00", session2Time: "14:00", windowMinutes: 30, enabled: true });
  } catch (error) {
    next(error);
  }
});
rollCallConfigRouter.put("/", adminOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const config = await RollCallConfig.findOneAndUpdate(
      { organizationId: user.organizationId },
      { ...req.body, organizationId: user.organizationId },
      { upsert: true, new: true, runValidators: true }
    );
    await writeAudit(req, "update", "rollcall-config", config._id.toString());
    res.json(config);
  } catch (error) {
    next(error);
  }
});

export const gradesRouter = Router();
gradesRouter.get("/student/:id", async (req, res, next) => {
  try {
    if (!(await verifyStudentAccess(req, res, req.params.id))) return;
    res.json(await Grade.find({ studentId: req.params.id, organizationId: currentUser(req).organizationId }).populate("courseId assignmentId").sort({ gradedAt: -1 }));
  } catch (error) {
    next(error);
  }
});
gradesRouter.get("/course/:id", staffOnly, async (req, res, next) => {
  try {
    res.json(await Grade.find({ courseId: req.params.id, organizationId: currentUser(req).organizationId }).populate("studentId assignmentId").sort({ gradedAt: -1 }));
  } catch (error) {
    next(error);
  }
});
gradesRouter.get("/student/:id/report-card", async (req, res, next) => {
  try {
    if (!(await verifyStudentAccess(req, res, req.params.id))) return;
    const student = await Student.findOne({ _id: req.params.id, organizationId: currentUser(req).organizationId }).populate("userId", "name email").lean();
    if (!student) return res.status(404).json({ message: "Student not found." });

    const grades = await Grade.find({ studentId: req.params.id, organizationId: currentUser(req).organizationId }).populate("courseId", "title semester").sort({ gradedAt: -1 }).lean();
    const average = grades.length ? Math.round(grades.reduce((sum, grade) => sum + grade.score, 0) / grades.length) : 0;
    
    // Group grades by semester
    const sem1Grades = grades.filter((g: any) => String((g.courseId as any)?.semester || "1") === "1");
    const sem2Grades = grades.filter((g: any) => String((g.courseId as any)?.semester || "1") === "2");

    const sem1Avg = sem1Grades.length ? Math.round(sem1Grades.reduce((sum, g) => sum + g.score, 0) / sem1Grades.length) : 0;
    const sem2Avg = sem2Grades.length ? Math.round(sem2Grades.reduce((sum, g) => sum + g.score, 0) / sem2Grades.length) : 0;

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Official Student Report Card</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; padding: 30px; margin: 0; background: #fff; }
    .header { text-align: center; border-bottom: 2px double #cbd5e1; padding-bottom: 20px; margin-bottom: 25px; }
    .school-title { font-size: 24px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 1px; margin: 0; }
    .school-subtitle { font-size: 12px; font-weight: 600; color: #64748b; margin: 5px 0 0 0; }
    .doc-title { font-size: 16px; font-weight: 700; color: #4f46e5; margin: 15px 0 0 0; letter-spacing: 2px; text-transform: uppercase; }
    
    .student-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 25px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; font-size: 12px; }
    .meta-item { margin: 4px 0; }
    .meta-label { font-weight: 750; color: #475569; }
    
    .section-title { font-size: 14px; font-weight: 800; color: #0f172a; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 6px; margin: 25px 0 12px 0; text-transform: uppercase; letter-spacing: 0.5px; }
    
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; }
    th { background: #f1f5f9; font-weight: 750; color: #334155; text-align: left; padding: 10px 12px; border: 1px solid #cbd5e1; text-transform: uppercase; font-size: 10px; }
    td { padding: 10px 12px; border: 1px solid #e2e8f0; color: #334155; }
    tr:nth-child(even) { background: #f8fafc; }
    
    .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 25px; }
    .summary-card { background: #eef2ff; border: 1px solid #e0e7ff; border-radius: 8px; padding: 15px; text-align: center; }
    .summary-val { font-size: 24px; font-weight: 900; color: #4f46e5; margin: 5px 0; }
    .summary-lbl { font-size: 10px; font-weight: 750; color: #6366f1; text-transform: uppercase; }
    
    .footer { margin-top: 50px; font-size: 10px; text-align: center; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="school-title">Learning Management System</div>
    <div class="school-subtitle">Official Student Progress Record & Grade Report</div>
    <div class="doc-title">Official Academic Report Card</div>
  </div>

  <div class="student-meta">
    <div>
      <div class="meta-item"><span class="meta-label">Student Name:</span> ${(student.userId as any)?.name ?? student.fullName}</div>
      <div class="meta-item"><span class="meta-label">Admission ID:</span> ${student.studentId}</div>
    </div>
    <div>
      <div class="meta-item"><span class="meta-label">Grade / Class:</span> Grade ${student.gradeLevel}</div>
      <div class="meta-item"><span class="meta-label">Enrollment Status:</span> <span style="text-transform: capitalize;">${student.enrollmentStatus}</span></div>
    </div>
  </div>

  <div class="section-title">Semester 1 Course Grades</div>
  <table>
    <thead>
      <tr>
        <th style="width: 60%">Course Subject Title</th>
        <th style="width: 20%">Score</th>
        <th style="width: 20%">Letter Grade</th>
      </tr>
    </thead>
    <tbody>
      ${sem1Grades.length ? sem1Grades.map(g => `
        <tr>
          <td style="font-weight: 600;">${(g.courseId as any)?.title ?? "General"}</td>
          <td style="font-weight: 700;">${g.score}%</td>
          <td><span style="font-weight: 800; color: #4f46e5;">${g.letterGrade}</span></td>
        </tr>
      `).join("") : '<tr><td colspan="3" style="text-align: center; color: #94a3b8;">No course grades registered for Semester 1.</td></tr>'}
    </tbody>
  </table>

  <div class="section-title">Semester 2 Course Grades</div>
  <table>
    <thead>
      <tr>
        <th style="width: 60%">Course Subject Title</th>
        <th style="width: 20%">Score</th>
        <th style="width: 20%">Letter Grade</th>
      </tr>
    </thead>
    <tbody>
      ${sem2Grades.length ? sem2Grades.map(g => `
        <tr>
          <td style="font-weight: 600;">${(g.courseId as any)?.title ?? "General"}</td>
          <td style="font-weight: 700;">${g.score}%</td>
          <td><span style="font-weight: 800; color: #4f46e5;">${g.letterGrade}</span></td>
        </tr>
      `).join("") : '<tr><td colspan="3" style="text-align: center; color: #94a3b8;">No course grades registered for Semester 2.</td></tr>'}
    </tbody>
  </table>

  <div class="summary-grid">
    <div class="summary-card">
      <div class="summary-lbl">Semester 1 Cumulative</div>
      <div class="summary-val">${sem1Avg}%</div>
      <div style="font-weight: 700; color: #475569; font-size: 11px;">Grade: ${toLetterGrade(sem1Avg)}</div>
    </div>
    <div class="summary-card" style="background: #f0fdf4; border-color: #dcfce7;">
      <div class="summary-lbl" style="color: #16a34a;">Overall GPA Average</div>
      <div class="summary-val" style="color: #15803d;">${average}%</div>
      <div style="font-weight: 700; color: #166534; font-size: 11px;">Letter: ${toLetterGrade(average)}</div>
    </div>
  </div>

  <div class="footer">
    This document is an official academic grade release compiled and securely generated on ${new Date().toLocaleDateString()}.
  </div>
</body>
</html>`;
    res.json({ student, average, letterGrade: toLetterGrade(average), grades, html });
  } catch (error) {
    next(error);
  }
});

export const scheduleRouter = crudRouter("schedule", staffOnly);
scheduleRouter.get("/teacher/:id", async (req, res, next) => {
  try {
    res.json(await Schedule.find({ teacherId: req.params.id, organizationId: currentUser(req).organizationId }).sort({ dayOfWeek: 1, period: 1 }));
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
    res.json(await Schedule.find({ studentIds: req.params.id, organizationId: currentUser(req).organizationId }).sort({ dayOfWeek: 1, period: 1 }));
  } catch (error) {
    next(error);
  }
});

// ─── Organization Structure CRUD ─────────────────────────────────────
export const orgStructureRouter = crudRouter("org-structure", staffOnly);

// ─── Skills CRUD ─────────────────────────────────────────────────────
export const skillsRouter = crudRouter("skills", staffOnly);

// ─── Exams CRUD ──────────────────────────────────────────────────────
export const examsRouter = crudRouter("exams", staffOnly);

// ─── Organization Self-Management ────────────────────────────────────
export const organizationsRouter = Router();
organizationsRouter.get("/me", everyone, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const org = await Organization.findById(user.organizationId);
    if (!org) return res.status(404).json({ message: "Organization not found." });
    res.json(org);
  } catch (error) {
    next(error);
  }
});

organizationsRouter.patch("/me", adminOnly, async (req, res, next) => {
  try {
    const user = currentUser(req);
    const allowed = ["name", "logoUrl", "branding", "customTerminology", "enabledModules", "timezone"];
    const update: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    const org = await Organization.findByIdAndUpdate(user.organizationId, update, { new: true, runValidators: true });
    if (!org) return res.status(404).json({ message: "Organization not found." });
    await writeAudit(req, "update", "organization", org._id.toString());
    res.json(org);
  } catch (error) {
    next(error);
  }
});

