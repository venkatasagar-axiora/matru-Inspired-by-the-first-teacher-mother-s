import { Schema, model, type InferSchemaType, type Model } from "mongoose";
import bcrypt from "bcryptjs";

export const roles = ["admin", "teacher", "student", "parent"] as const;
export type Role = (typeof roles)[number];

const baseOptions = { timestamps: true, versionKey: false as const };

export const School = model(
  "School",
  new Schema(
    {
      name: { type: String, required: true },
      slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
      district: String,
      timezone: { type: String, default: "UTC" },
      status: { type: String, enum: ["active", "inactive"], default: "active" }
    },
    baseOptions
  )
);

const userSchema = new Schema(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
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

export const Student = model(
  "Student",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
      studentId: { type: String, required: true, unique: true },
      gradeLevel: { type: String, required: true },
      enrollmentStatus: { type: String, enum: ["enrolled", "withdrawn", "graduated", "pending"], default: "enrolled" },
      parentIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
      
      // Master Demographic & Operations fields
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
      rejoinHistory: [
        {
          joinDate: Date,
          leftDate: Date
        }
      ],
      guardianInfo: [
        {
          name: String,
          relationship: String,
          phone: String,
          email: String,
          emergencyContact: Boolean
        }
      ],
      contactInfo: {
        phone: String,
        address: String,
        city: String,
        state: String,
        postalCode: String
      },
      qrCodeDataUrl: String
    },
    baseOptions
  )
);

export const Teacher = model(
  "Teacher",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
      employeeId: { type: String, required: true, unique: true },
      
      // Master Operations & Performance fields
      fullName: String,
      doj: { type: Date, default: Date.now },
      leftDate: Date,
      qualification: String,
      contactInfo: String,
      performanceRecords: String,
      attendance: String,
      status: { type: String, enum: ["active", "inactive", "left", "rejoined"], default: "active" },
      rejoinHistory: [
        {
          joinDate: Date,
          leftDate: Date
        }
      ],
      subjects: [String],
      classes: [String]
    },
    baseOptions
  )
);

const lessonSchema = new Schema(
  {
    schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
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
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      title: { type: String, required: true },
      description: String,
      gradeLevel: String,
      subject: { type: String, default: "General" },
      skill: { type: String, default: "Core Skills" },
      teacherId: { type: Schema.Types.ObjectId, ref: "Teacher" },
      units: [
        {
          title: String,
          description: String,
          order: Number,
          lessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }]
        }
      ],
      enrolledStudents: [{ type: Schema.Types.ObjectId, ref: "Student" }]
    },
    baseOptions
  )
);

export const Assignment = model(
  "Assignment",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
      lessonId: { type: Schema.Types.ObjectId, ref: "Lesson" },
      title: { type: String, required: true },
      type: { type: String, enum: ["quiz", "assignment", "project"], required: true },
      maxScore: { type: Number, required: true },
      dueDate: Date,
      questions: [
        {
          prompt: String,
          choices: [String],
          correctAnswer: String,
          points: Number
        }
      ],
      rubric: [
        {
          criterion: String,
          points: Number,
          description: String
        }
      ]
    },
    baseOptions
  )
);

export const Submission = model(
  "Submission",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      assignmentId: { type: Schema.Types.ObjectId, ref: "Assignment", required: true },
      studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
      content: Schema.Types.Mixed,
      score: Number,
      feedback: String,
      submittedAt: { type: Date, default: Date.now }
    },
    baseOptions
  )
);

export const Attendance = model(
  "Attendance",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      date: { type: Date, required: true },
      classId: { type: String, required: true },
      records: [
        {
          studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
          status: { type: String, enum: ["present", "absent", "late", "excused"], required: true },
          note: String
        }
      ]
    },
    baseOptions
  )
);

export const Grade = model(
  "Grade",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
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

export const Message = model(
  "Message",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      subject: { type: String, required: true },
      body: { type: String, required: true },
      isRead: { type: Boolean, default: false }
    },
    baseOptions
  )
);

export const Announcement = model(
  "Announcement",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      title: { type: String, required: true },
      body: { type: String, required: true },
      audience: { type: String, enum: ["school", "class", "teachers", "students", "parents"], default: "school" },
      classId: String
    },
    baseOptions
  )
);

export const Schedule = model(
  "Schedule",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      classId: { type: String, required: true },
      teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
      studentIds: [{ type: Schema.Types.ObjectId, ref: "Student" }],
      subject: { type: String, required: true },
      dayOfWeek: { type: String, required: true },
      period: { type: Number, required: true },
      room: { type: String, required: true }
    },
    baseOptions
  )
);

export const Notification = model(
  "Notification",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      type: { type: String, enum: ["attendance", "grade", "message", "announcement", "ticket"], required: true },
      message: { type: String, required: true },
      isRead: { type: Boolean, default: false }
    },
    baseOptions
  )
);

export const Ticket = model(
  "Ticket",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      requesterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      category: { type: String, enum: ["it", "maintenance"], required: true },
      title: { type: String, required: true },
      description: { type: String, required: true },
      priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
      status: { type: String, enum: ["open", "in-progress", "resolved"], default: "open" }
    },
    baseOptions
  )
);

export const Invitation = model(
  "Invitation",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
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

export const AuditLog = model(
  "AuditLog",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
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
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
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

export const ParentProfile = model(
  "ParentProfile",
  new Schema(
    {
      schoolId: { type: Schema.Types.ObjectId, ref: "School", required: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
      name: { type: String, required: true },
      phone: String,
      email: String,
      profession: String,
      linkedStudentIds: [{ type: Schema.Types.ObjectId, ref: "Student" }],
      communicationHistory: [
        {
          date: { type: Date, default: Date.now },
          notes: String
        }
      ]
    },
    baseOptions
  )
);

export const modelsByResource: Record<string, Model<any>> = {
  schools: School,
  users: User,
  students: Student,
  teachers: Teacher,
  parents: ParentProfile,
  courses: Course,
  lessons: Lesson,
  assignments: Assignment,
  submissions: Submission,
  attendance: Attendance,
  grades: Grade,
  messages: Message,
  announcements: Announcement,
  schedule: Schedule,
  notifications: Notification,
  tickets: Ticket,
  invitations: Invitation,
  auditLogs: AuditLog,
  emailOutbox: EmailOutbox
};
