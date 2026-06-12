import {
  Announcement, Assignment, Attendance, Course, Grade, Lesson,
  Message, Notification, Schedule, Student, Teacher, Ticket,
  User, ParentProfile, Organization, SubscriptionPlan, OrgStructure, Skill
} from "../models/index.js";

export async function seedDemoData() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  // ─── 1. Subscription Plans ───────────────────────────────────────
  const [freePlan, proPlan] = await SubscriptionPlan.create([
    {
      name: "Free Starter",
      slug: "free-starter",
      priceMonthly: 0,
      features: ["courses", "attendance", "assignments", "gradebook", "messages"],
      limits: { maxUsers: 50, maxCourses: 10, maxStorageBytes: 536870912, maxExams: 10 }
    },
    {
      name: "Pro Institution",
      slug: "pro-institution",
      priceMonthly: 99,
      priceYearly: 999,
      features: ["courses", "attendance", "assignments", "gradebook", "messages", "exams", "proctoring", "skills", "announcements", "schedule"],
      limits: { maxUsers: 500, maxCourses: 200, maxStorageBytes: 10737418240, maxExams: 500 }
    }
  ]);

  // ─── 2. Organizations ────────────────────────────────────────────
  const schoolOrg = await Organization.create({
    name: "Springfield Academy",
    slug: "springfield-academy",
    type: "school",
    district: "Springfield District",
    timezone: "America/New_York",
    status: "active",
    branding: { primaryColor: "#4f46e5", secondaryColor: "#0ea5e9", accentColor: "#10b981" },
    enabledModules: ["courses", "attendance", "assignments", "gradebook", "schedule", "messages", "announcements", "exams", "skills", "proctoring"],
    subscriptionPlanId: proPlan._id,
    subscriptionStatus: "active",
    customTerminology: { student: "Student", teacher: "Teacher", class: "Grade", course: "Course" }
  });

  const corpOrg = await Organization.create({
    name: "Apex Training Group",
    slug: "apex-training",
    type: "corporate",
    timezone: "Asia/Kolkata",
    status: "active",
    branding: { primaryColor: "#0f766e", secondaryColor: "#f59e0b", accentColor: "#ef4444" },
    enabledModules: ["courses", "attendance", "assignments", "schedule", "messages", "skills"],
    subscriptionPlanId: freePlan._id,
    subscriptionStatus: "trial",
    customTerminology: { student: "Learner", teacher: "Trainer", class: "Cohort", course: "Program" }
  });

  // ─── 3. Superadmin (platform-wide) ──────────────────────────────
  await User.create({
    name: "Platform Super Admin",
    email: "superadmin@lms.example",
    password: "password123",
    role: "superadmin",
    organizationId: undefined
  });

  // ─── 4. Springfield Academy Users ────────────────────────────────
  const orgId = schoolOrg._id;

  const [admin, teacherUser, studentUser, parentUser] = await User.create([
    { organizationId: orgId, name: "Demo Admin", email: "admin@school.example", password: "password123", role: "org_admin" },
    { organizationId: orgId, name: "Dr. Elena Hart", email: "teacher@school.example", password: "password123", role: "teacher" },
    { organizationId: orgId, name: "Maya Chen", email: "student@school.example", password: "password123", role: "student" },
    { organizationId: orgId, name: "Priya Chen", email: "parent@school.example", password: "password123", role: "parent" }
  ]);

  // Org structure
  const grade11 = await OrgStructure.create({ organizationId: orgId, name: "Grade 11", type: "grade", order: 11 });
  const sectionA = await OrgStructure.create({ organizationId: orgId, name: "Section A", type: "section", parentId: grade11._id, order: 1 });

  const teacher = await Teacher.create({
    organizationId: orgId, userId: teacherUser._id, employeeId: "T-1001",
    fullName: "Dr. Elena Hart",
    subjects: ["Astrophysics", "Mathematics", "Science"],
    classes: ["11-A"]
  });

  const student = await Student.create({
    organizationId: orgId, userId: studentUser._id, studentId: "S-2026-001",
    gradeLevel: "11", enrollmentStatus: "enrolled", fullName: "Maya Chen",
    structureIds: [grade11._id, sectionA._id],
    parentIds: [parentUser._id],
    guardianInfo: [{ name: parentUser.name, relationship: "Mother", phone: "+1 555 0100", email: parentUser.email, emergencyContact: true }],
    contactInfo: { phone: "+1 555 0101", address: "120 Learning Lane", city: "Springfield", state: "CA", postalCode: "90001" }
  });

  await ParentProfile.create({
    organizationId: orgId, userId: parentUser._id, name: parentUser.name,
    phone: "+1 555 0100", email: parentUser.email, profession: "Software Architect",
    linkedStudentIds: [student._id]
  });

  // Skills
  const [skillMath, skillScience] = await Skill.create([
    { organizationId: orgId, name: "Mathematical Reasoning", code: "MATH-01", category: "Core" },
    { organizationId: orgId, name: "Scientific Inquiry", code: "SCI-01", category: "Core" }
  ]);

  // Courses
  const course1 = await Course.create({
    organizationId: orgId, title: "Advanced Astrophysics", chapterNumber: 1,
    description: "Keplerian orbits, gravitational physics, and planetary motion.",
    gradeLevel: "11", subject: "Science", semester: "1", skill: "Scientific Inquiry",
    teacherId: teacher._id, enrolledStudents: [student._id],
    structureIds: [grade11._id], skillIds: [skillScience._id]
  });

  const course2 = await Course.create({
    organizationId: orgId, title: "Algebraic Foundations", chapterNumber: 1,
    description: "Linear equations, polynomials, and quadratic functions.",
    gradeLevel: "11", subject: "Mathematics", semester: "1", skill: "Mathematical Reasoning",
    teacherId: teacher._id, enrolledStudents: [student._id],
    structureIds: [grade11._id], skillIds: [skillMath._id]
  });

  // Assignments & Grades
  const quiz = await Assignment.create({
    organizationId: orgId, courseId: course1._id, title: "Keplerian Ellipses Quiz",
    type: "quiz", maxScore: 20, gradeLevel: "11", semester: "1", subject: "Science",
    questions: [
      { prompt: "What shape is a Keplerian orbit?", choices: ["Circle", "Ellipse", "Parabola"], correctAnswer: "Ellipse", points: 10 },
      { prompt: "What is at one focus of a planetary orbit?", choices: ["The Sun", "The Moon", "Jupiter"], correctAnswer: "The Sun", points: 10 }
    ]
  });

  await Grade.create({ organizationId: orgId, studentId: student._id, courseId: course1._id, assignmentId: quiz._id, score: 94, letterGrade: "A" });
  await Grade.create({ organizationId: orgId, studentId: student._id, courseId: course2._id, score: 88, letterGrade: "B" });

  // Attendance
  const today = new Date();
  for (let i = 0; i < 5; i++) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    await Attendance.create({
      organizationId: orgId, date: d, classId: "11-A", session: "all",
      records: [{ studentId: student._id, status: i === 3 ? "absent" : "present" }]
    });
  }

  // Schedule
  await Schedule.create([
    { organizationId: orgId, classId: "11-A", teacherId: teacher._id, studentIds: [student._id], subject: "Astrophysics", dayOfWeek: "Monday", period: 1, room: "301" },
    { organizationId: orgId, classId: "11-A", teacherId: teacher._id, studentIds: [student._id], subject: "Mathematics", dayOfWeek: "Tuesday", period: 2, room: "204" }
  ]);

  // Announcements & Messages
  await Announcement.create({ organizationId: orgId, authorId: admin._id, title: "Welcome to the new academic year!", body: "We are excited to launch our new LMS platform.", audience: "organization" });
  await Message.create({ organizationId: orgId, senderId: admin._id, receiverId: teacherUser._id, subject: "Onboarding complete", body: "Your teacher profile is set up. Welcome aboard!" });
  await Notification.create({ organizationId: orgId, userId: studentUser._id, type: "announcement", message: "New announcement: Welcome to the new academic year!" });

  // ─── 5. Apex Training Group (Corporate) Users ────────────────────
  const corpOrgId = corpOrg._id;
  const [corpAdmin, trainerUser, learnerUser] = await User.create([
    { organizationId: corpOrgId, name: "Apex Admin", email: "admin@apex.example", password: "password123", role: "org_admin" },
    { organizationId: corpOrgId, name: "Raj Kapoor", email: "trainer@apex.example", password: "password123", role: "teacher" },
    { organizationId: corpOrgId, name: "Anika Sharma", email: "learner@apex.example", password: "password123", role: "student" }
  ]);

  const cohort = await OrgStructure.create({ organizationId: corpOrgId, name: "Cohort 2026-Q3", type: "cohort", order: 1 });

  await Teacher.create({ organizationId: corpOrgId, userId: trainerUser._id, employeeId: "TR-001", fullName: "Raj Kapoor", subjects: ["Cloud Architecture"], classes: ["Cohort-Q3"] });
  await Student.create({ organizationId: corpOrgId, userId: learnerUser._id, studentId: "L-001", gradeLevel: "Professional", enrollmentStatus: "enrolled", fullName: "Anika Sharma", structureIds: [cohort._id] });

  await Course.create({
    organizationId: corpOrgId, title: "AWS Cloud Practitioner", chapterNumber: 1,
    description: "Foundational cloud computing concepts and AWS services.",
    gradeLevel: "Professional", subject: "Cloud Computing", semester: "1",
    structureIds: [cohort._id]
  });

  console.log("✅ Multi-tenant demo data seeded successfully (Springfield Academy + Apex Training Group).");
}
