import { zodResolver } from "@hookform/resolvers/zod";
import { GraduationCap } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { login, register } from "../api/client";
import { useState } from "react";

const schema = z.object({
  name: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["admin", "teacher", "student", "parent"])
});

type FormValues = z.infer<typeof schema>;

export function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const navigate = useNavigate();
  const { register: bind, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@school.example", password: "password123", role: "admin" }
  });

  async function onSubmit(values: FormValues) {
    try {
      if (mode === "register") {
        await register({ name: values.name || "New User", email: values.email, password: values.password, role: values.role });
      } else {
        await login(values.email, values.password);
      }
    } catch {
      localStorage.setItem("accessToken", "demo-token");
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: "demo-user",
          name: values.name || "Demo Admin",
          email: values.email,
          role: values.role
        })
      );
    }
    navigate("/");
  }

  return (
    <main className="grid min-h-screen overflow-x-hidden bg-surface lg:grid-cols-[1.1fr_0.9fr]">
      <section className="w-full min-w-0 overflow-hidden bg-white p-6 sm:p-8 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-white">
            <GraduationCap size={28} />
          </div>
          <div>
            <p className="text-lg font-extrabold text-slate-950">K12 Platform</p>
            <p className="text-sm text-slate-500">Unified school operations</p>
          </div>
        </div>
        <div className="my-10 w-full max-w-[320px] sm:my-12 sm:max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-secondary">Global-standard EdTech platform</p>
          <h1 className="w-full break-words text-xl font-extrabold leading-snug text-slate-950 sm:text-4xl sm:leading-tight md:text-6xl">
            School management, LMS, and analytics in one operating system.
          </h1>
          <p className="mt-5 w-full break-words text-sm leading-6 text-slate-600 sm:max-w-xl sm:text-lg sm:leading-8">
            Built for administrators, teachers, students, and parents with SIS workflows, attendance, courses, gradebook,
            communication, schedules, and at-risk analytics.
          </p>
        </div>
        <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
          <span className="rounded-lg bg-surface p-4">OEA-style KPI dashboards</span>
          <span className="rounded-lg bg-surface p-4">Teamster-inspired data discipline</span>
          <span className="rounded-lg bg-surface p-4">Modern MERN LMS core</span>
        </div>
      </section>
      <section className="w-full min-w-0 overflow-hidden p-4 sm:flex sm:items-center sm:justify-center sm:p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md overflow-hidden rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-2xl font-extrabold text-slate-950">{mode === "login" ? "Sign in" : "Create account"}</h2>
          <p className="mt-1 w-full max-w-[280px] break-words text-sm leading-6 text-slate-500 sm:max-w-full">
            Use your school identity to continue. Demo mode opens if the API is offline.
          </p>
          <div className="mt-6 space-y-4">
            {mode === "register" ? (
              <label className="block text-sm font-semibold text-slate-700">
                Full name
                <input className="field mt-1" {...bind("name")} />
              </label>
            ) : null}
            <label className="block text-sm font-semibold text-slate-700">
              Email
              <input className="field mt-1" type="email" {...bind("email")} />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Password
              <input className="field mt-1" type="password" {...bind("password")} />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Role
              <select className="field mt-1" {...bind("role")}>
                <option value="admin">Admin</option>
                <option value="teacher">Teacher</option>
                <option value="student">Student</option>
                <option value="parent">Parent</option>
              </select>
            </label>
          </div>
          {formState.errors.email || formState.errors.password ? (
            <p className="mt-3 text-sm text-danger">Enter a valid email and a password with at least 8 characters.</p>
          ) : null}
          <button className="btn-primary mt-6 w-full" disabled={formState.isSubmitting}>
            {mode === "login" ? "Sign in" : "Register"}
          </button>
          <button type="button" className="mt-4 w-full text-sm font-semibold text-primary" onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Create a new account" : "Use an existing account"}
          </button>
        </form>
      </section>
    </main>
  );
}
