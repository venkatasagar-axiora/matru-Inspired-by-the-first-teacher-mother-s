import { Schema, model, type InferSchemaType, type Model } from "mongoose";
import bcrypt from "bcryptjs";

export const roles = ["superadmin", "org_admin", "coordinator", "teacher", "student", "parent", "proctor"] as const;
export type Role = (typeof roles)[number];

const baseOptions = { timestamps: true, versionKey: false as const };

// ─── Subscription Plan ───────────────────────────────────────────────
export const SubscriptionPlan = model(
  "SubscriptionPlan",
  new Schema(
    {
      name: { type: String, required: true },
      slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
      priceMonthly: { type: Number, default: 0 },
      priceYearly: { type: Number, default: 0 },
      features: [String],
      limits: {
        maxUsers: { type: Number, default: 50 },
        maxCourses: { type: Number, default: 20 },
        maxStorageBytes: { type: Number, default: 1073741824 },
        maxExams: { type: Number, default: 50 }
      },
      isActive: { type: Boolean, default: true }
    },
    baseOptions
  )
);

// ─── Organization (was School) ───────────────────────────────────────
export const Organization = model(
  "Organization",
  new Schema(
    {
      name: { type: String, required: true },
      slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
      type: { type: String, enum: ["school", "college", "university", "training", "corporate", "coaching", "ngo", "other"], default: "school" },
      district: String,
      timezone: { type: String, default: "UTC" },
      status: { type: String, enum: ["active", "inactive", "suspended", "trial"], default: "active" },
      logoUrl: String,
      domain: String,
      branding: {
        primaryColor: { type: String, default: "#4f46e5" },
        secondaryColor: { type: String, default: "#0ea5e9" },
        accentColor: { type: String, default: "#10b981" }
      },
      customTerminology: { type: Schema.Types.Mixed, default: {} },
      enabledModules: { type: [String], default: ["courses", "attendance", "assignments", "gradebook", "schedule", "messages", "announcements"] },
      subscriptionPlanId: { type: Schema.Types.ObjectId, ref: "SubscriptionPlan" },
      subscriptionStatus: { type: String, enum: ["active", "trial", "expired", "cancelled"], default: "trial" },
      subscriptionExpiresAt: Date,
      usageLimits: {
        maxUsers: { type: Number },
        maxCourses: { type: Number },
        maxExams: { type: Number },
        maxStorageBytes: { type: Number }
      }
    },
    baseOptions
  )
);

// ─── User ────────────────────────────────────────────────────────────
const userSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: roles, required: true },
    profilePhoto: String,
    status: { type: String, enum: ["active", "inactive", "left"], default: "active" },
    needsPasswordChange: { type: Boolean, default: false },
    refreshTokenHash: { type: String, select: false },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: Date
  },
  baseOptions
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: string;
  comparePassword(candidate: string): Promise<boolean>;
};

export const User = model<UserDocument>("User", userSchema);

// ─── Organization Structure (flexible hierarchy) ─────────────────────
export const OrgStructure = model(
  "OrgStructure",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      name: { type: String, required: true },
      type: { type: String, required: true }, // grade, class, batch, cohort, department, program, section, semester, level, custom
      parentId: { type: Schema.Types.ObjectId, ref: "OrgStructure" },
      metadata: Schema.Types.Mixed,
      order: { type: Number, default: 0 }
    },
    baseOptions
  )
);

// ─── Student ─────────────────────────────────────────────────────────
export const Student = model(
  "Student",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
      studentId: { type: String, required: true, unique: true },
      gradeLevel: { type: String, required: true },
      structureIds: [{ type: Schema.Types.ObjectId, ref: "OrgStructure" }],
      enrollmentStatus: { type: String, enum: ["enrolled", "withdrawn", "graduated", "pending"], default: "enrolled" },
      parentIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
      fullName: String,
      dob: Date,
      doj: { type: Date, default: Date.now },
      leftDate: Date,
      parentName: String,
      parentPhone: String,
      parentEmail: String,
      parentProfession: String,
      siblingDetails: String,
      bloodGroup: String,
      permanentAddress: String,
      presentAddress: String,
      medicalNotes: String,
      academicProgress: String,
      attendanceHistory: String,
      status: { type: String, enum: ["active", "inactive", "left", "rejoined"], default: "active" },
      rejoinHistory: [{ joinDate: Date, leftDate: Date }],
      guardianInfo: [{ name: String, relationship: String, phone: String, email: String, emergencyContact: Boolean }],
      contactInfo: { phone: String, address: String, city: String, state: String, postalCode: String },
      qrCodeDataUrl: String
    },
    baseOptions
  )
);

// ─── Teacher ─────────────────────────────────────────────────────────
export const Teacher = model(
  "Teacher",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
      employeeId: { type: String, required: true, unique: true },
      fullName: String,
      doj: { type: Date, default: Date.now },
      leftDate: Date,
      qualification: String,
      contactInfo: String,
      performanceRecords: String,
      attendance: String,
      status: { type: String, enum: ["active", "inactive", "left", "rejoined"], default: "active" },
      rejoinHistory: [{ joinDate: Date, leftDate: Date }],
      subjects: [String],
      classes: [String]
    },
    baseOptions
  )
);

// ─── Course ──────────────────────────────────────────────────────────
const lessonSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["video", "document", "quiz", "assignment"], required: true },
    content: String,
    order: { type: Number, default: 0 },
    dueDate: Date
  },
  baseOptions
);

export const Lesson = model("Lesson", lessonSchema);

export const Course = model(
  "Course",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      title: { type: String, required: true },
      chapterNumber: { type: Number, required: true, default: 1 },
      description: String,
      gradeLevel: String,
      subject: { type: String, default: "General" },
      semester: { type: String, default: "1" },
      skill: { type: String, default: "Core Skills" },
      teacherId: { type: Schema.Types.ObjectId, ref: "Teacher" },
      structureIds: [{ type: Schema.Types.ObjectId, ref: "OrgStructure" }],
      units: [{ title: String, description: String, order: Number, lessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }] }],
      enrolledStudents: [{ type: Schema.Types.ObjectId, ref: "Student" }],
      archived: { type: Boolean, required: true, default: false },
      contentHtml: { type: String, default: "" },
      prerequisites: [{ type: Schema.Types.ObjectId, ref: "Course" }],
      completionRules: Schema.Types.Mixed,
      skillIds: [{ type: Schema.Types.ObjectId, ref: "Skill" }]
    },
    baseOptions
  )
);

// ─── Assignment & Submission ─────────────────────────────────────────
export const Assignment = model(
  "Assignment",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      courseId: { type: Schema.Types.ObjectId, ref: "Course" },
      lessonId: { type: Schema.Types.ObjectId, ref: "Lesson" },
      title: { type: String, required: true },
      type: { type: String, enum: ["quiz", "assignment", "project", "homework"], required: true },
      maxScore: { type: Number, required: true },
      dueDate: Date,
      gradeLevel: { type: String, default: "1" },
      semester: { type: String, default: "1" },
      subject: { type: String, default: "General" },
      questions: [{ prompt: String, choices: [String], correctAnswer: String, points: Number }],
      rubric: [{ criterion: String, points: Number, description: String }],
      structureIds: [{ type: Schema.Types.ObjectId, ref: "OrgStructure" }]
    },
    baseOptions
  )
);

export const Submission = model(
  "Submission",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      assignmentId: { type: Schema.Types.ObjectId, ref: "Assignment", required: true },
      studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
      content: Schema.Types.Mixed,
      score: Number,
      feedback: String,
      status: { type: String, enum: ["pending", "submitted", "late", "reviewed"], default: "submitted" },
      submittedAt: { type: Date, default: Date.now }
    },
    baseOptions
  )
);

// ─── Attendance ──────────────────────────────────────────────────────
export const Attendance = model(
  "Attendance",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      date: { type: Date, required: true },
      classId: { type: String, required: true },
      session: { type: String, enum: ["1", "2", "all"], default: "all" },
      records: [
        {
          studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
          status: { type: String, enum: ["present", "absent", "late", "excused"], required: true },
          note: String,
          teacherRemark: String,
          verificationMethod: { type: String, enum: ["manual", "photo", "thumb", "qr"], default: "manual" },
          parentApproval: {
            status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
            remark: String,
            approvedAt: Date,
            approvedBy: { type: Schema.Types.ObjectId, ref: "User" }
          }
        }
      ]
    },
    baseOptions
  )
);

export const TeacherAttendance = model(
  "TeacherAttendance",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
      date: { type: Date, required: true },
      status: { type: String, enum: ["present", "absent", "late", "leave"], required: true },
      note: String
    },
    baseOptions
  )
);

export const RollCallConfig = model(
  "RollCallConfig",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      session1Time: { type: String, required: true, default: "09:00" },
      session2Time: { type: String, required: true, default: "14:00" },
      windowMinutes: { type: Number, default: 30 },
      enabled: { type: Boolean, default: true }
    },
    baseOptions
  )
);

// ─── Grade ────────────────────────────────────────────────────────────
export const Grade = model(
  "Grade",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
      courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
      assignmentId: { type: Schema.Types.ObjectId, ref: "Assignment" },
      score: { type: Number, required: true },
      letterGrade: String,
      gradedAt: { type: Date, default: Date.now }
    },
    baseOptions
  )
);

// ─── Communication ───────────────────────────────────────────────────
export const Message = model(
  "Message",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      subject: { type: String, required: true },
      body: { type: String, required: true },
      isRead: { type: Boolean, default: false }
    },
    baseOptions
  )
);

const announcementSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    audience: { type: String, enum: ["organization", "class", "teachers", "students", "parents"], default: "organization" },
    classId: String,
    structureIds: [{ type: Schema.Types.ObjectId, ref: "OrgStructure" }]
  },
  { ...baseOptions, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

announcementSchema.virtual("content").get(function(this: any) {
  return this.body;
}).set(function(this: any, val: string) {
  this.body = val;
});

announcementSchema.virtual("targetAudience").get(function(this: any) {
  return this.audience;
}).set(function(this: any, val: string) {
  this.audience = val;
});

export const Announcement = model("Announcement", announcementSchema);

// ─── Schedule ────────────────────────────────────────────────────────
export const Schedule = model(
  "Schedule",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      classId: { type: String, required: true },
      teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
      studentIds: [{ type: Schema.Types.ObjectId, ref: "Student" }],
      subject: { type: String, required: true },
      dayOfWeek: { type: String, required: true },
      period: { type: Number, required: true },
      room: { type: String, required: true },
      meetingLink: String,
      isRecurring: { type: Boolean, default: true }
    },
    baseOptions
  )
);

// ─── Notification ────────────────────────────────────────────────────
export const Notification = model(
  "Notification",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      type: { type: String, enum: ["attendance", "grade", "message", "announcement", "ticket", "exam", "task", "system"], required: true },
      message: { type: String, required: true },
      isRead: { type: Boolean, default: false }
    },
    baseOptions
  )
);

const ticketSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    requesterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, enum: ["it", "maintenance", "academic", "other"], required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    status: { type: String, enum: ["open", "in-progress", "resolved"], default: "open" }
  },
  { ...baseOptions, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

ticketSchema.virtual("userId").get(function(this: any) {
  return this.requesterId;
}).set(function(this: any, val: any) {
  this.requesterId = val;
});

export const Ticket = model("Ticket", ticketSchema);

// ─── Invitation ──────────────────────────────────────────────────────
export const Invitation = model(
  "Invitation",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      role: { type: String, enum: roles, required: true },
      tokenHash: { type: String, required: true, select: false },
      invitedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
      acceptedAt: Date,
      expiresAt: { type: Date, required: true }
    },
    baseOptions
  )
);

// ─── Audit & Email ───────────────────────────────────────────────────
export const AuditLog = model(
  "AuditLog",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", index: true },
      actorId: { type: Schema.Types.ObjectId, ref: "User" },
      action: { type: String, required: true },
      resource: { type: String, required: true },
      resourceId: String,
      metadata: Schema.Types.Mixed,
      ip: String,
      userAgent: String
    },
    baseOptions
  )
);

export const EmailOutbox = model(
  "EmailOutbox",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      to: { type: String, required: true },
      subject: { type: String, required: true },
      text: { type: String, required: true },
      status: { type: String, enum: ["queued", "sent", "failed"], default: "queued" },
      attempts: { type: Number, default: 0 },
      lastError: String,
      sentAt: Date
    },
    baseOptions
  )
);

// ─── Parent Profile ──────────────────────────────────────────────────
export const ParentProfile = model(
  "ParentProfile",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
      name: { type: String, required: true },
      phone: String,
      email: String,
      profession: String,
      linkedStudentIds: [{ type: Schema.Types.ObjectId, ref: "Student" }],
      communicationHistory: [{ date: { type: Date, default: Date.now }, notes: String }]
    },
    baseOptions
  )
);

// ─── Skill Framework ─────────────────────────────────────────────────
export const Skill = model(
  "Skill",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      name: { type: String, required: true },
      code: String,
      description: String,
      category: String
    },
    baseOptions
  )
);

export const SkillMapping = model(
  "SkillMapping",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      skillId: { type: Schema.Types.ObjectId, ref: "Skill", required: true },
      targetType: { type: String, enum: ["course", "lesson", "assignment", "exam"], required: true },
      targetId: { type: Schema.Types.ObjectId, required: true },
      requiredLevel: { type: Number, default: 1 }
    },
    baseOptions
  )
);

export const SkillProgress = model(
  "SkillProgress",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
      skillId: { type: Schema.Types.ObjectId, ref: "Skill", required: true },
      currentLevel: { type: Number, default: 0 },
      targetLevel: { type: Number, default: 1 },
      lastAssessedAt: Date
    },
    baseOptions
  )
);

// ─── Exam & Proctoring ──────────────────────────────────────────────
export const Exam = model(
  "Exam",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      courseId: { type: Schema.Types.ObjectId, ref: "Course" },
      title: { type: String, required: true },
      description: String,
      durationMinutes: { type: Number, required: true, default: 60 },
      maxAttempts: { type: Number, default: 1 },
      randomizeQuestions: { type: Boolean, default: false },
      negativeMarking: { type: Boolean, default: false },
      negativeMarkValue: { type: Number, default: 0 },
      scheduledAt: Date,
      endsAt: Date,
      status: { type: String, enum: ["draft", "scheduled", "active", "completed", "cancelled"], default: "draft" },
      structureIds: [{ type: Schema.Types.ObjectId, ref: "OrgStructure" }],
      sections: [{ title: String, questionIds: [{ type: Schema.Types.ObjectId, ref: "Question" }], order: Number }],
      proctoringRules: {
        enabled: { type: Boolean, default: false },
        cameraRequired: { type: Boolean, default: false },
        micRequired: { type: Boolean, default: false },
        blockTabSwitch: { type: Boolean, default: false },
        maxViolationsAllowed: { type: Number, default: 5 },
        captureSnapshots: { type: Boolean, default: false },
        consentRequired: { type: Boolean, default: true }
      }
    },
    baseOptions
  )
);

export const Question = model(
  "Question",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      examId: { type: Schema.Types.ObjectId, ref: "Exam" },
      type: { type: String, enum: ["mcq", "subjective", "coding", "file_upload", "true_false"], required: true },
      prompt: { type: String, required: true },
      choices: [String],
      correctAnswer: String,
      points: { type: Number, default: 1 },
      explanation: String,
      tags: [String]
    },
    baseOptions
  )
);

export const ProctoringSession = model(
  "ProctoringSession",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      examId: { type: Schema.Types.ObjectId, ref: "Exam", required: true },
      studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
      status: { type: String, enum: ["active", "completed", "flagged", "terminated"], default: "active" },
      violationsCount: { type: Number, default: 0 },
      suspiciousScore: { type: Number, default: 0 },
      consentGivenAt: Date,
      startedAt: { type: Date, default: Date.now },
      endedAt: Date
    },
    baseOptions
  )
);

export const ProctoringEvent = model(
  "ProctoringEvent",
  new Schema(
    {
      organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
      sessionId: { type: Schema.Types.ObjectId, ref: "ProctoringSession", required: true },
      eventType: { type: String, enum: ["tab_switch", "blur", "face_not_detected", "multiple_faces", "audio_alert", "copy_paste", "fullscreen_exit", "other"], required: true },
      details: String,
      screenshotUrl: String
    },
    baseOptions
  )
);

// ─── Resource Map ────────────────────────────────────────────────────
export const modelsByResource: Record<string, Model<any>> = {
  organizations: Organization,
  users: User,
  students: Student,
  teachers: Teacher,
  parents: ParentProfile,
  courses: Course,
  lessons: Lesson,
  assignments: Assignment,
  submissions: Submission,
  attendance: Attendance,
  "teacher-attendance": TeacherAttendance,
  "rollcall-config": RollCallConfig,
  grades: Grade,
  messages: Message,
  announcements: Announcement,
  schedule: Schedule,
  notifications: Notification,
  tickets: Ticket,
  invitations: Invitation,
  auditLogs: AuditLog,
  emailOutbox: EmailOutbox,
  "org-structure": OrgStructure,
  skills: Skill,
  "skill-mappings": SkillMapping,
  "skill-progress": SkillProgress,
  exams: Exam,
  questions: Question,
  "proctoring-sessions": ProctoringSession,
  "proctoring-events": ProctoringEvent,
  "subscription-plans": SubscriptionPlan
};
