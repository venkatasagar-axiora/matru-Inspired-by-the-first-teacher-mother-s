import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BookOpen,
  GraduationCap,
  TrendingUp,
  Users,
  CheckCircle,
  Calendar,
  Clock,
  ClipboardList
} from "lucide-react";
import { api, getStoredUser } from "../api/client";
import { kpis } from "../api/mockData";
import { AttendanceChart, EngagementChart, GradeChart, type ChartAnalytics } from "../components/Charts";
import { Card, CardHeader } from "../components/Card";

export function Dashboard() {
  const currentUser = getStoredUser();
  const role = currentUser?.role || "student";

  // Global Administrative Queries (used primarily by Admin)
  const { data: adminMetrics } = useQuery({
    queryKey: ["analytics", "overview"],
    queryFn: async () => (await api.get<typeof kpis>("/analytics/overview")).data,
    enabled: role === "admin",
    retry: false
  });

  const { data: chartData } = useQuery({
    queryKey: ["analytics", "charts"],
    queryFn: async () => (await api.get<ChartAnalytics>("/analytics/charts")).data,
    enabled: role === "admin",
    retry: false
  });

  const metrics = adminMetrics ?? kpis;

  // Dynamically render the dashboard tailored to the user's role
  if (role === "admin") {
    return <AdminDashboard metrics={metrics} chartData={chartData} />;
  }
  if (role === "teacher") {
    return <TeacherDashboard />;
  }
  if (role === "student") {
    return <StudentDashboard />;
  }
  if (role === "parent") {
    return <ParentDashboard />;
  }

  return <StudentDashboard />;
}

// -------------------------------------------------------------
// 1. ADMIN DASHBOARD (Global Command Center)
// -------------------------------------------------------------
function AdminDashboard({ metrics, chartData }: { metrics: any; chartData: any }) {
  const cards = [
    { label: "Total Enrollment", value: metrics.enrollmentCount, color: "text-primary", icon: Users },
    { label: "Avg Attendance", value: `${metrics.avgAttendance}%`, color: "text-secondary", icon: TrendingUp },
    { label: "Avg GPA", value: metrics.avgGpa, color: "text-success", icon: GraduationCap },
    { label: "At-risk Students", value: metrics.atRiskCount, color: "text-danger", icon: AlertTriangle },
    { label: "Active Courses", value: metrics.courseCount, color: "text-warning", icon: BookOpen }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-black text-slate-950">{card.value}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <Icon className={card.color} size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <AttendanceChart data={chartData?.attendanceTrend} />
        <GradeChart data={chartData?.gradeDistribution} />
        <EngagementChart data={chartData?.engagement} />
        <Card>
          <CardHeader title="Global KRA Objectives" eyebrow="Administrative status" />
          <div className="space-y-3">
            {[
              { title: "Improve Student Retention & At-Risk Intervention", status: "Priority 1", desc: "Target GPA monitoring and automated parent alert configurations." },
              { title: "Syllabus Standard Compliance", status: "98% Compliant", desc: "Seed international curriculum across Kindergarten to High School." },
              { title: "School Board Transparency Audit", status: "Completed", desc: "Verify IDOR student record locks and role segregation." }
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-start rounded-lg border border-slate-150 bg-slate-50 p-4 text-sm">
                <div>
                  <h5 className="font-black text-slate-800">{item.title}</h5>
                  <p className="mt-1 text-xs text-slate-500 font-medium">{item.desc}</p>
                </div>
                <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 2. TEACHER DASHBOARD (Class & Syllabus Management)
// -------------------------------------------------------------
function TeacherDashboard() {
  const cards = [
    { label: "Assigned Courses", value: "3", color: "text-primary", icon: BookOpen },
    { label: "Class Attendance Avg", value: "94.5%", color: "text-secondary", icon: TrendingUp },
    { label: "Class Avg GPA", value: "3.2", color: "text-success", icon: GraduationCap },
    { label: "Pending Submissions", value: "7", color: "text-danger", icon: ClipboardList },
    { label: "Active Lessons Today", value: "4", color: "text-warning", icon: Clock }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-black text-slate-950">{card.value}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <Icon className={card.color} size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Teacher Key Result Areas (KRAs)" eyebrow="Weekly work tracker" />
          <div className="space-y-3">
            {[
              { task: "Grade Keplerian Elliptical Astrophysics quiz", due: "Today", pfx: "High Priority" },
              { task: "Prepare Carbon Cycle & Stomata lesson documentation", due: "Tomorrow", pfx: "LMS Syllabus" },
              { task: "Record student attendance profiles", due: "Daily", pfx: "Attendance Operations" }
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-center rounded-lg border border-slate-150 p-3 bg-slate-50">
                <div>
                  <p className="text-sm font-extrabold text-slate-800">{item.task}</p>
                  <p className="text-xs text-slate-500 font-medium">Due: {item.due}</p>
                </div>
                <span className="text-xs font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded">
                  {item.pfx}
                </span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Class Analytics" eyebrow="Syllabus Progress Indicator" />
          <div className="space-y-4">
            {[
              { title: "Algebra Geometry (Grade 7)", pct: "75%", color: "bg-purple-500" },
              { title: "Astrophysics & Space Physics (Grade 11)", pct: "90%", color: "bg-emerald-500" },
              { title: "Environmental Life Sciences (Grade 3)", pct: "60%", color: "bg-blue-500" }
            ].map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>{item.title}</span>
                  <span>{item.pct} Complete</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: item.pct }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 3. STUDENT DASHBOARD (Learning Hub & Progress)
// -------------------------------------------------------------
function StudentDashboard() {
  const cards = [
    { label: "Enrolled Courses", value: "3", color: "text-primary", icon: BookOpen },
    { label: "Personal Attendance", value: "98.2%", color: "text-secondary", icon: TrendingUp },
    { label: "Cumulative GPA", value: "3.8", color: "text-success", icon: GraduationCap },
    { label: "Completed Quizzes", value: "5", color: "text-warning", icon: CheckCircle },
    { label: "Next Assessment Due", value: "June 15th", color: "text-danger", icon: Calendar }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="mt-2 text-2xl font-black text-slate-950">{card.value}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <Icon className={card.color} size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Student Learning Goals" eyebrow="Academic progress indicators" />
          <div className="space-y-3">
            {[
              { title: "Astrophysics Keplerian Audit", grade: "94% (A)", status: "Completed" },
              { title: "Quantum Tunneling Quiz", grade: "90% (A)", status: "Completed" },
              { title: "Atmospheric Carbon Balance Homework", grade: "TBD", status: "Assigned" }
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-center rounded-lg border border-slate-150 p-3 bg-slate-50 text-sm">
                <div>
                  <h5 className="font-extrabold text-slate-800">{item.title}</h5>
                  <p className="text-xs text-slate-500 font-medium">Grade: {item.grade}</p>
                </div>
                <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                  item.status === "Completed" ? "bg-emerald-100 text-emerald-800" : "bg-warning/15 text-warning-dark"
                }`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Personal Learning Checklist" eyebrow="Daily micro-KRAs" />
          <div className="space-y-3">
            {[
              { task: "Review Quantum Barrier tunneling video lesson", done: true },
              { task: "Draft Environmental photosynthesis report card", done: false },
              { task: "Complete Algebra Scale equations exercises", done: false }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2 border-b border-slate-100">
                <input type="checkbox" checked={item.done} readOnly className="h-4 w-4 rounded border-slate-350 text-primary" />
                <span className={`text-sm font-semibold ${item.done ? "line-through text-slate-400" : "text-slate-700"}`}>
                  {item.task}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 4. PARENT DASHBOARD (Linked Child Snapshot)
// -------------------------------------------------------------
function ParentDashboard() {
  const cards = [
    { label: "Children Registered", value: "1 (Maya Chen)", color: "text-primary", icon: Users },
    { label: "Child Attendance Rate", value: "98.2%", color: "text-secondary", icon: TrendingUp },
    { label: "Child Cumulative GPA", value: "3.8 (A)", color: "text-success", icon: GraduationCap },
    { label: "Completed Assignments", value: "5", color: "text-warning", icon: CheckCircle },
    { label: "Next Teacher Conference", value: "June 8th", color: "text-danger", icon: Calendar }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="mt-2 text-2xl font-black text-slate-950">{card.value}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                  <Icon className={card.color} size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Guardian KPI Tracking Card" eyebrow="Child performance metrics" />
          <div className="space-y-3">
            {[
              { course: "Advanced Astrophysics", average: "94%", trend: "Exceptional" },
              { course: "Quantum Mechanics Foundations", average: "90%", trend: "Improving" },
              { course: "Applied Environmental Life Sciences", average: "88%", trend: "Stable" }
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-center rounded-lg border border-slate-150 p-3 bg-slate-50 text-sm">
                <div>
                  <h5 className="font-extrabold text-slate-800">{item.course}</h5>
                  <p className="text-xs text-slate-500 font-medium">Trend: {item.trend}</p>
                </div>
                <span className="text-xs font-black text-white bg-primary px-3 py-1 rounded-full">
                  {item.average}
                </span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Active School Announcements" eyebrow="Guardian messages feed" />
          <div className="space-y-3">
            {[
              { subject: "Astrophysics Keplerian Vectors lab materials ready", date: "June 1st", author: "Dr. Elena Hart" },
              { subject: "Springfield K-12 campus safety audit completed", date: "May 30th", author: "Principal Collins" }
            ].map((ann, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-150 text-sm space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-400">
                  <span>From: {ann.author}</span>
                  <span>{ann.date}</span>
                </div>
                <h6 className="font-extrabold text-slate-800">{ann.subject}</h6>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
