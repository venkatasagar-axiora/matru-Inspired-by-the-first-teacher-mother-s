import { createApp } from "../app.js";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { env } from "../config/env.js";
import { seedDemoData } from "../services/seed.js";

const baseUrl = `http://127.0.0.1:${env.PORT}/api/v1`;

await connectDatabase();
await seedDemoData();

const server = createApp().listen(env.PORT);

try {
  const login = await post<{ accessToken: string; user: { email: string } }>("/auth/login", {
    email: "admin@school.example",
    password: "password123"
  });
  const headers = { Authorization: `Bearer ${login.accessToken}` };

  const overview = await get<{ enrollmentCount: number; avgAttendance: number }>("/analytics/overview", headers);
  const students = await get<Array<{ _id: string }>>("/students", headers);
  const assignments = await get<Array<{ _id: string; title: string }>>("/assignments", headers);
  const schedules = await get<Array<Record<string, unknown>>>("/schedule", headers);

  const submission = await post<{ score: number; feedback: string }>(
    `/assignments/${assignments[0]._id}/submit`,
    {
      studentId: students[0]._id,
      content: { answers: { "0": "5", "1": "6" } }
    },
    headers
  );
  const report = await get<{ average: number; letterGrade: string }>(`/grades/student/${students[0]._id}/report-card`, headers);
  const conflict = await expectConflict("/schedule", schedules[0], headers);

  console.log(
    JSON.stringify(
      {
        login: login.user.email,
        overview,
        studentCount: students.length,
        assignment: assignments[0].title,
        submission,
        report,
        scheduleConflictStatus: conflict
      },
      null,
      2
    )
  );
} finally {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await disconnectDatabase();
}

async function get<T>(path: string, headers?: Record<string, string>): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { headers });
  if (!response.ok) throw new Error(`${path} failed with ${response.status}`);
  return response.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`${path} failed with ${response.status}`);
  return response.json() as Promise<T>;
}

async function expectConflict(path: string, body: unknown, headers?: Record<string, string>) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
  return response.status;
}
