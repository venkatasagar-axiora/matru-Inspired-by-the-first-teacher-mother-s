import { createApp } from "../app.js";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { env } from "../config/env.js";
import { Attendance, Student, User } from "../models/index.js";
import { seedDemoData } from "../services/seed.js";

type Result = {
  area: string;
  check: string;
  expected: string;
  actual: string;
  severity: "pass" | "low" | "medium" | "high" | "critical";
};

const baseUrl = `http://127.0.0.1:${env.PORT}/api/v1`;
const results: Result[] = [];

await connectDatabase();
await seedDemoData();
const server = createApp().listen(env.PORT);

try {
  const admin = await login("admin@school.example", "password123");
  const teacher = await login("teacher@school.example", "password123");
  const studentUser = await login("student@school.example", "password123");
  const parent = await login("parent@school.example", "password123");

  const adminHeaders = auth(admin.accessToken);
  const teacherHeaders = auth(teacher.accessToken);
  const studentHeaders = auth(studentUser.accessToken);
  const parentHeaders = auth(parent.accessToken);

  await record("Auth", "Bad password is rejected", "401", () => rawPost("/auth/login", { email: "admin@school.example", password: "bad" }), "high");
  await record("Auth", "Protected students endpoint requires token", "401", () => rawGet("/students"), "critical");
  await record("Auth", "Self-registration cannot create admin", "403/400", () =>
    rawPost("/auth/register", { name: "Bad Admin", email: "bad-admin@school.example", password: "password123", role: "admin" }),
  "critical");

  await record("RBAC", "Student cannot create course", "403", () =>
    rawPost("/courses", { title: "Unauthorized Course", gradeLevel: "8" }, studentHeaders),
  "critical");
  await record("RBAC", "Parent cannot list all users", "403", () => rawGet("/users", parentHeaders), "critical");
  await record("Privacy", "Student cannot list all SIS records", "403", () => rawGet("/students", studentHeaders), "critical");

  const courses = await get<Array<{ _id: string }>>("/courses", adminHeaders);
  const assignments = await get<Array<{ _id: string; maxScore: number }>>("/assignments", adminHeaders);
  const students = await get<Array<{ _id: string }>>("/students", adminHeaders);
  const schedules = await get<Array<Record<string, unknown>>>("/schedule", adminHeaders);
  const organizationId = (students[0] as any).organizationId;
  const otherStudentUser = await User.create({
    name: "Other Student",
    email: "other-student@school.example",
    password: "password123",
    role: "student",
    organizationId
  });
  const otherStudent = await Student.create({
    organizationId,
    userId: otherStudentUser._id,
    studentId: "S-2026-999",
    gradeLevel: "8",
    enrollmentStatus: "enrolled"
  });

  await record("LMS", "Teacher can create lesson under course", "201", () =>
    rawPost(`/courses/${courses[0]._id}/lessons`, { title: "New Lesson", type: "document", order: 3 }, teacherHeaders),
  "medium");
  await record("LMS", "Student cannot submit for another arbitrary student", "403/400", () =>
    rawPost(`/assignments/${assignments[0]._id}/submit`, { studentId: otherStudent._id, content: { answers: { "0": "5", "1": "6" } } }, studentHeaders),
  "critical");
  await record("Gradebook", "Auto-grading returns raw quiz points", "201", () =>
    rawPost(`/assignments/${assignments[0]._id}/submit`, { studentId: students[0]._id, content: { answers: { "0": "5", "1": "6" } } }, adminHeaders),
  "medium");
  const report = await get<{ average: number; letterGrade: string }>(`/grades/student/${students[0]._id}/report-card`, adminHeaders);
  push("Gradebook", "Report card produces percentage and letter grade", "100/A", `${report.average}/${report.letterGrade}`, report.average === 100 && report.letterGrade === "A" ? "pass" : "high");

  await record("Schedule", "Duplicate teacher/room period is rejected", "409", () => rawPost("/schedule", schedules[0], adminHeaders), "high");

  const attendanceBefore = await Attendance.countDocuments();
  await record("Attendance", "Absence alert does not fail when SMTP is unavailable", "201", () =>
    rawPost("/attendance", { date: new Date().toISOString(), classId: "8A", records: [{ studentId: students[0]._id, status: "absent" }] }, teacherHeaders),
  "critical");
  const attendanceAfter = await Attendance.countDocuments();
  push(
    "Attendance",
    "Attendance write succeeds while alert delivery is best-effort",
    "1 new attendance row",
    `${attendanceAfter - attendanceBefore} new attendance rows`,
    attendanceAfter - attendanceBefore === 1 ? "pass" : "critical"
  );

  await record("Communication", "Parent can mark arbitrary message read only if recipient", "403/404", () =>
    rawPatch("/messages/000000000000000000000000/read", {}, parentHeaders),
  "medium");
  await record("Notifications", "Student cannot mark arbitrary notification read", "403/404", () =>
    rawPatch("/notifications/000000000000000000000000/read", {}, studentHeaders),
  "medium");
} finally {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await disconnectDatabase();
}

console.table(results);
const failed = results.filter((result) => result.severity !== "pass");
console.log(`\n${failed.length} findings from ${results.length} checks.`);

function auth(token: string) {
  return { Authorization: `Bearer ${token}` };
}

async function login(email: string, password: string) {
  const response = await post<{ accessToken: string }>("/auth/login", { email, password });
  return response;
}

async function record(area: string, check: string, expected: string, fn: () => Promise<Response>, severity: Result["severity"]) {
  try {
    const response = await fn();
    const passed = expected.split("/").includes(String(response.status));
    push(area, check, expected, String(response.status), passed ? "pass" : severity);
  } catch (error) {
    push(area, check, expected, error instanceof Error ? error.message : "error", severity);
  }
}

function push(area: string, check: string, expected: string, actual: string, severity: Result["severity"]) {
  results.push({ area, check, expected, actual, severity });
}

async function get<T>(path: string, headers?: Record<string, string>): Promise<T> {
  const response = await rawGet(path, headers);
  if (!response.ok) throw new Error(`${path} failed with ${response.status}`);
  return response.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
  const response = await rawPost(path, body, headers);
  if (!response.ok) throw new Error(`${path} failed with ${response.status}`);
  return response.json() as Promise<T>;
}

async function rawGet(path: string, headers?: Record<string, string>) {
  return fetch(`${baseUrl}${path}`, { headers });
}

async function rawPost(path: string, body: unknown, headers?: Record<string, string>) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
}

async function rawPatch(path: string, body: unknown, headers?: Record<string, string>) {
  return fetch(`${baseUrl}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
}
