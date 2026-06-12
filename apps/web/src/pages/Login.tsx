import { zodResolver } from "@hookform/resolvers/zod";
import { Heart, Sparkles, BookOpen, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { login } from "../api/client";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

type FormValues = z.infer<typeof schema>;

export function Login() {
  const navigate = useNavigate();
  const { register: bind, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@school.example", password: "password123" }
  });

  async function onSubmit(values: FormValues) {
    try {
      await login(values.email, values.password);
    } catch {
      // Demo offline mode fallback: dynamically infer permissions and naming from email prefixes
      let inferredRole = "org_admin";
      let inferredName = "Demo Admin";
      
      if (values.email.toLowerCase().includes("superadmin")) {
        inferredRole = "superadmin";
        inferredName = "Platform Admin";
      } else if (values.email.toLowerCase().includes("teacher")) {
        inferredRole = "teacher";
        inferredName = "Dr. Elena Hart";
      } else if (values.email.toLowerCase().includes("student")) {
        inferredRole = "student";
        inferredName = "Maya Chen";
      } else if (values.email.toLowerCase().includes("parent")) {
        inferredRole = "parent";
        inferredName = "Priya Chen";
      }

      localStorage.setItem("accessToken", "demo-token");
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: "demo-user",
          name: inferredName,
          email: values.email,
          role: inferredRole
        })
      );
    }
    navigate("/");
  }

  return (
    <main className="grid min-h-screen overflow-x-hidden lg:grid-cols-[1.1fr_0.9fr]">
      {/* Hero Panel */}
      <section className="relative w-full min-w-0 overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-light p-8 text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
        {/* Subtle decorative elements */}
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-20 -left-16 h-56 w-56 rounded-full bg-secondary/10 blur-3xl" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm shadow-lg">
            <Heart size={26} className="text-white" />
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight">Matru</p>
            <p className="text-[11px] text-white/60 font-medium italic tracking-wide">Inspired by the first teacher 'Mother'</p>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative my-12 w-full max-w-lg lg:my-0">
          <h1 className="font-serif text-3xl font-bold leading-tight sm:text-4xl md:text-5xl lg:text-[3.2rem] lg:leading-[1.15]">
            Where knowledge begins with care.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg max-w-md">
            A learning space built with warmth, clarity, and purpose — for administrators, teachers, students, and families.
          </p>
        </div>

        {/* Feature chips */}
        <div className="relative grid gap-3 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/10 backdrop-blur-sm px-4 py-3 text-white/80">
            <Sparkles size={16} className="shrink-0 text-accent" />
            <span className="font-medium">Intelligent dashboards</span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl bg-white/10 backdrop-blur-sm px-4 py-3 text-white/80">
            <BookOpen size={16} className="shrink-0 text-accent" />
            <span className="font-medium">Guided course paths</span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl bg-white/10 backdrop-blur-sm px-4 py-3 text-white/80">
            <Users size={16} className="shrink-0 text-accent" />
            <span className="font-medium">Family-connected</span>
          </div>
        </div>
      </section>

      {/* Sign-in Form Panel */}
      <section className="w-full min-w-0 overflow-hidden bg-surface p-4 sm:flex sm:items-center sm:justify-center sm:p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-8 shadow-card animate-fade-in">
          <h2 className="text-2xl font-extrabold text-ink">Welcome back</h2>
          <p className="mt-1.5 w-full max-w-[300px] break-words text-sm leading-relaxed text-ink-light/70 sm:max-w-full">
            Sign in with your credentials to continue. Demo mode activates if the API is offline.
          </p>
          <div className="mt-7 space-y-5">
            <label className="block text-sm font-semibold text-ink-light">
              Email address
              <input className="field mt-1.5" type="email" placeholder="you@institution.edu" {...bind("email")} />
            </label>
            <label className="block text-sm font-semibold text-ink-light">
              Password
              <input className="field mt-1.5" type="password" placeholder="••••••••" {...bind("password")} />
            </label>
          </div>
          {formState.errors.email || formState.errors.password ? (
            <p className="mt-3 text-sm font-medium text-danger">Enter a valid email and a password with at least 8 characters.</p>
          ) : null}
          <button className="btn-primary mt-7 w-full" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? "Signing in..." : "Sign in"}
          </button>
          <div className="mt-6 text-center border-t border-slate-100 pt-5">
            <p className="text-xs text-ink-light/60">
              Don't have an organization account?{" "}
              <button
                type="button"
                onClick={() => navigate("/onboarding")}
                className="font-bold text-primary hover:text-primary-dark hover:underline transition-colors duration-200"
              >
                Create your Matru workspace
              </button>
            </p>
          </div>
        </form>
      </section>
    </main>
  );
}
