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
  ClipboardList,
  Lock,
  Plus,
  Trash2,
  UserCheck,
  UserX,
  Key,
  Shield,
  Search,
  MessageSquare,
  Heart,
  Sun,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Target,
  Award,
  Star,
  Sparkles
} from "lucide-react";
import { api, getStoredUser, listResource, createResource } from "../api/client";
import { kpis } from "../api/mockData";
import { AttendanceChart, EngagementChart, GradeChart, type ChartAnalytics } from "../components/Charts";
import { Card, CardHeader } from "../components/Card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  RadialBarChart,
  RadialBar,
  ComposedChart
} from "recharts";

export function Dashboard() {
  const currentUser = getStoredUser();
  const role = currentUser?.role || "student";

  // Force Password Change state
  const [forcePasswordChange, setForcePasswordChange] = useState(() => {
    return localStorage.getItem("needsPasswordChange") === "true";
  });

  if (forcePasswordChange) {
    return <ForcePasswordChangeScreen onComplete={() => setForcePasswordChange(false)} />;
  }

  // Global Administrative Queries (used primarily by Admin)
  const { data: adminMetrics } = useQuery({
    queryKey: ["analytics", "overview"],
    queryFn: async () => (await api.get<typeof kpis>("/analytics/overview")).data,
    enabled: role === "org_admin",
    retry: false
  });

  const { data: chartData } = useQuery({
    queryKey: ["analytics", "charts"],
    queryFn: async () => (await api.get<ChartAnalytics>("/analytics/charts")).data,
    enabled: role === "org_admin",
    retry: false
  });

  const metrics = adminMetrics ?? kpis;

  // Dynamically render dashboard by role
  if (role === "org_admin") {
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
// FORCE PASSWORD CHANGE SCREEN (Global Security Overlay)
// -------------------------------------------------------------
function ForcePasswordChangeScreen({ onComplete }: { onComplete: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/change-password", { password });
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.removeItem("needsPasswordChange");
      setSuccess("Account secured successfully!");
      setTimeout(() => {
        onComplete();
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl border border-slate-200 shadow-2xl animate-scale-in">
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-primary/10 rounded-full text-primary">
            <Lock size={32} />
          </div>
        </div>
        <h2 className="text-2xl font-black text-center text-ink">Password Change Required</h2>
        <p className="mt-2 text-sm text-center text-ink-light leading-relaxed">
          Welcome to Matru. For enhanced security, your administrator requires you to update your password before accessing the learning platform.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="field mt-1.5"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Confirm Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className="field mt-1.5"
              required
            />
          </div>
          {error && <p className="text-sm font-semibold text-danger">{error}</p>}
          {success && <p className="text-sm font-semibold text-success-dark text-center">{success}</p>}
          <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
            {loading ? "Updating..." : "Secure My Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 1. ADMIN DASHBOARD (Global Command Center)
// -------------------------------------------------------------
function AdminDashboard({ metrics, chartData }: { metrics: any; chartData: any }) {
  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

  // Mock data for additional charts
  const performanceData = [
    { subject: 'Math', avg: 85, target: 90, students: 45 },
    { subject: 'Science', avg: 78, target: 85, students: 38 },
    { subject: 'English', avg: 82, target: 88, students: 42 },
    { subject: 'History', avg: 74, target: 80, students: 35 },
    { subject: 'Computer Science', avg: 90, target: 92, students: 40 },
    { subject: 'Languages', avg: 80, target: 85, students: 37 }
  ];

  const distributionData = [
    { name: 'A+', value: 15 },
    { name: 'A', value: 25 },
    { name: 'B+', value: 20 },
    { name: 'B', value: 18 },
    { name: 'C+', value: 12 },
    { name: 'C', value: 8 },
    { name: 'D', value: 2 }
  ];

  const trendData = [
    { month: 'Jan', attendance: 92, engagement: 85, performance: 78 },
    { month: 'Feb', attendance: 94, engagement: 88, performance: 80 },
    { month: 'Mar', attendance: 91, engagement: 82, performance: 76 },
    { month: 'Apr', attendance: 95, engagement: 90, performance: 84 },
    { month: 'May', attendance: 93, engagement: 87, performance: 82 },
    { month: 'Jun', attendance: 96, engagement: 92, performance: 86 }
  ];

  const riskData = [
    { name: 'Low Risk', value: 65 },
    { name: 'Medium Risk', value: 25 },
    { name: 'High Risk', value: 10 }
  ];

  const cards = [
    { label: "Total Enrollment", value: metrics.enrollmentCount, color: "text-indigo-600", icon: Users, bg: "bg-indigo-50", trend: "+12%" },
    { label: "Avg Attendance", value: `${metrics.avgAttendance}%`, color: "text-emerald-600", icon: TrendingUp, bg: "bg-emerald-50", trend: "+5%" },
    { label: "Avg GPA", value: metrics.avgGpa, color: "text-blue-600", icon: GraduationCap, bg: "bg-blue-50", trend: "+0.3" },
    { label: "At-risk Students", value: metrics.atRiskCount, color: "text-rose-600", icon: AlertTriangle, bg: "bg-rose-50", trend: "-8%" },
    { label: "Active Courses", value: metrics.courseCount, color: "text-amber-600", icon: BookOpen, bg: "bg-amber-50", trend: "+4%" },
    { label: "Graduation Rate", value: "94%", color: "text-purple-600", icon: Award, bg: "bg-purple-50", trend: "+2%" }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles size={20} className="text-yellow-300" />
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">Admin Command Center</p>
        </div>
        <h2 className="font-serif text-3xl font-bold">Welcome back, Administrator</h2>
        <p className="mt-2 text-indigo-100 max-w-2xl">Here's your institution overview — guided with care by Matru.</p>
        <div className="mt-4 flex gap-3">
          <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold">📊 Real-time Analytics</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold">🎯 98% Uptime</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold">🏆 Top Performer</span>
        </div>
      </div>

      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} hoverable className="relative overflow-hidden">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                    <p className="mt-2 text-3xl font-black text-ink">{card.value}</p>
                    <p className="mt-1 text-xs font-bold text-emerald-600">{card.trend}</p>
                  </div>
                  <div className={`rounded-xl ${card.bg} p-3 border-0`}>
                    <Icon className={card.color} size={28} />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20"></div>
              </Card>
            );
          })}
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {/* Attendance Trend */}
          <Card className="col-span-1">
            <CardHeader title="Attendance Trend" eyebrow="Monthly Overview" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="attendance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="performance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Tooltip />
                  <Area type="monotone" dataKey="attendance" stroke="#6366f1" fill="url(#attendance)" />
                  <Area type="monotone" dataKey="performance" stroke="#10b981" fill="url(#performance)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Grade Distribution */}
          <Card className="col-span-1">
            <CardHeader title="Grade Distribution" eyebrow="Student Performance" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Subject Performance */}
          <Card className="col-span-1">
            <CardHeader title="Subject Performance" eyebrow="Average Scores" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData}>
                  <XAxis dataKey="subject" />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" />
                  <Tooltip />
                  <Bar dataKey="avg" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Risk Distribution */}
          <Card className="col-span-1">
            <CardHeader title="Risk Distribution" eyebrow="Student Categories" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={riskData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#f59e0b" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Engagement Metrics */}
          <Card className="col-span-1">
            <CardHeader title="Engagement Metrics" eyebrow="Student Activity" />
            <div className="space-y-4">
              {[
                { label: "Active Students", value: 85, color: "bg-indigo-500" },
                { label: "Task Completion", value: 72, color: "bg-emerald-500" },
                { label: "Participation Rate", value: 68, color: "bg-blue-500" },
                { label: "Assignment Submission", value: 91, color: "bg-purple-500" }
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-600">{item.label}</span>
                    <span className="text-ink">{item.value}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Stats */}
          <Card className="col-span-1">
            <CardHeader title="Quick Stats" eyebrow="At a Glance" />
            <div className="space-y-3">
              {[
                { label: "Total Staff", value: "48", icon: Users, color: "text-indigo-600" },
                { label: "Total Parents", value: "156", icon: Users, color: "text-emerald-600" },
                { label: "Total Classes", value: "24", icon: BookOpen, color: "text-blue-600" },
                { label: "Total Exams", value: "32", icon: ClipboardList, color: "text-amber-600" }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg">
                        <Icon size={18} className={item.color} />
                      </div>
                      <span className="text-sm font-semibold text-slate-600">{item.label}</span>
                    </div>
                    <span className="text-lg font-bold text-ink">{item.value}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 2. TEACHER DASHBOARD (Class & Syllabus Management)
// -------------------------------------------------------------
function TeacherDashboard() {
  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  const classPerformance = [
    { subject: 'Mathematics', avg: 82, max: 95, min: 65 },
    { subject: 'Physics', avg: 78, max: 92, min: 60 },
    { subject: 'Chemistry', avg: 85, max: 98, min: 70 },
    { subject: 'English', avg: 76, max: 90, min: 58 },
    { subject: 'History', avg: 80, max: 93, min: 62 }
  ];

  const attendanceData = [
    { day: 'Mon', present: 42, absent: 3 },
    { day: 'Tue', present: 44, absent: 1 },
    { day: 'Wed', present: 40, absent: 5 },
    { day: 'Thu', present: 43, absent: 2 },
    { day: 'Fri', present: 41, absent: 4 }
  ];

  const gradeDistribution = [
    { name: 'A+', value: 8 },
    { name: 'A', value: 12 },
    { name: 'B+', value: 10 },
    { name: 'B', value: 6 },
    { name: 'C+', value: 4 },
    { name: 'C', value: 3 }
  ];

  const cards = [
    { label: "Assigned Courses", value: "3", color: "text-indigo-600", icon: BookOpen, bg: "bg-indigo-50", trend: "+1" },
    { label: "Class Attendance Avg", value: "94.5%", color: "text-emerald-600", icon: TrendingUp, bg: "bg-emerald-50", trend: "+2%" },
    { label: "Class Avg GPA", value: "3.2", color: "text-blue-600", icon: GraduationCap, bg: "bg-blue-50", trend: "+0.2" },
    { label: "Pending Submissions", value: "7", color: "text-rose-600", icon: ClipboardList, bg: "bg-rose-50", trend: "-3" },
    { label: "Active Lessons Today", value: "4", color: "text-amber-600", icon: Clock, bg: "bg-amber-50", trend: "Today" },
    { label: "Student Satisfaction", value: "92%", color: "text-purple-600", icon: Star, bg: "bg-purple-50", trend: "+5%" }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <Heart size={20} className="text-pink-200" />
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">Educator Dashboard</p>
        </div>
        <h2 className="font-serif text-3xl font-bold">Good to see you, Teacher</h2>
        <p className="mt-2 text-indigo-100 max-w-2xl">Your classes and tasks at a glance — begin learning with care.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} hoverable className="relative overflow-hidden">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-black text-ink">{card.value}</p>
                  <p className="mt-1 text-xs font-bold text-emerald-600">{card.trend}</p>
                </div>
                <div className={`rounded-xl ${card.bg} p-3 border-0`}>
                  <Icon className={card.color} size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {/* Class Performance */}
        <Card className="col-span-1">
          <CardHeader title="Class Performance" eyebrow="Subject Averages" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classPerformance}>
                <XAxis dataKey="subject" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Bar dataKey="avg" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="max" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="min" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Attendance Trend */}
        <Card className="col-span-1">
          <CardHeader title="Weekly Attendance" eyebrow="Daily Overview" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={attendanceData}>
                <XAxis dataKey="day" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Bar dataKey="present" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Grade Distribution */}
        <Card className="col-span-1">
          <CardHeader title="Grade Distribution" eyebrow="Student Performance" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={gradeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {gradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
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
  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  const progressData = [
    { subject: 'Mathematics', progress: 85, color: '#6366f1' },
    { subject: 'Physics', progress: 72, color: '#8b5cf6' },
    { subject: 'Chemistry', progress: 90, color: '#10b981' },
    { subject: 'English', progress: 65, color: '#f59e0b' },
    { subject: 'History', progress: 78, color: '#ec4899' }
  ];

  const recentScores = [
    { quiz: 'Quiz 1', score: 95, max: 100 },
    { quiz: 'Quiz 2', score: 82, max: 100 },
    { quiz: 'Quiz 3', score: 88, max: 100 },
    { quiz: 'Quiz 4', score: 91, max: 100 }
  ];

  const cards = [
    { label: "Enrolled Courses", value: "3", color: "text-indigo-600", icon: BookOpen, bg: "bg-indigo-50", trend: "+1" },
    { label: "Personal Attendance", value: "98.2%", color: "text-emerald-600", icon: TrendingUp, bg: "bg-emerald-50", trend: "+2%" },
    { label: "Cumulative GPA", value: "3.8", color: "text-blue-600", icon: GraduationCap, bg: "bg-blue-50", trend: "+0.3" },
    { label: "Completed Quizzes", value: "5", color: "text-amber-600", icon: CheckCircle, bg: "bg-amber-50", trend: "+2" },
    { label: "Next Assessment", value: "June 15", color: "text-rose-600", icon: Calendar, bg: "bg-rose-50", trend: "Upcoming" },
    { label: "Rank", value: "#12", color: "text-purple-600", icon: Award, bg: "bg-purple-50", trend: "Top 10%" }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen size={20} className="text-indigo-200" />
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">Learning Hub</p>
        </div>
        <h2 className="font-serif text-3xl font-bold">Keep going, Learner</h2>
        <p className="mt-2 text-indigo-100 max-w-2xl">Your courses and progress — a space built with warmth and purpose.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} hoverable className="relative overflow-hidden">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-black text-ink">{card.value}</p>
                  <p className="mt-1 text-xs font-bold text-emerald-600">{card.trend}</p>
                </div>
                <div className={`rounded-xl ${card.bg} p-3 border-0`}>
                  <Icon className={card.color} size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {/* Subject Progress */}
        <Card className="col-span-1">
          <CardHeader title="Subject Progress" eyebrow="Learning Journey" />
          <div className="space-y-4">
            {progressData.map((item) => (
              <div key={item.subject} className="space-y-1">
                <div className="flex justify-between text-sm font-semibold">
                  <span className="text-slate-700">{item.subject}</span>
                  <span className="text-ink">{item.progress}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${item.progress}%`, backgroundColor: item.color }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Scores */}
        <Card className="col-span-1">
          <CardHeader title="Recent Scores" eyebrow="Quiz Performance" />
          <div className="space-y-3">
            {recentScores.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{item.quiz}</p>
                  <p className="text-xs text-slate-500">Max Score: {item.max}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-indigo-600">{item.score}</span>
                  <span className="text-sm text-slate-400">/ {item.max}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Tasks */}
        <Card className="col-span-1">
          <CardHeader title="Upcoming Tasks" eyebrow="To-Do List" />
          <div className="space-y-3">
            {[
              { task: "Complete Physics Quiz", due: "Tomorrow", priority: "High" },
              { task: "Submit Math Assignment", due: "June 10", priority: "Medium" },
              { task: "Read Chapter 5", due: "June 12", priority: "Low" },
              { task: "Prepare for Presentation", due: "June 15", priority: "High" }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{item.task}</p>
                  <p className="text-xs text-slate-500">Due: {item.due}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  item.priority === 'High' ? 'bg-rose-100 text-rose-700' :
                  item.priority === 'Medium' ? 'bg-amber-100 text-amber-700' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {item.priority}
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
  const childPerformance = [
    { subject: 'Mathematics', grade: 'A', score: 92 },
    { subject: 'Physics', grade: 'A-', score: 88 },
    { subject: 'Chemistry', grade: 'B+', score: 85 },
    { subject: 'English', grade: 'B', score: 78 },
    { subject: 'History', grade: 'B+', score: 82 }
  ];

  const attendanceData = [
    { month: 'Jan', present: 22, absent: 2 },
    { month: 'Feb', present: 20, absent: 4 },
    { month: 'Mar', present: 24, absent: 1 },
    { month: 'Apr', present: 23, absent: 2 },
    { month: 'May', present: 25, absent: 0 }
  ];

  const cards = [
    { label: "Children Registered", value: "1 (Maya)", color: "text-indigo-600", icon: Users, bg: "bg-indigo-50", trend: "Active" },
    { label: "Child Attendance", value: "98.2%", color: "text-emerald-600", icon: TrendingUp, bg: "bg-emerald-50", trend: "+2%" },
    { label: "Child GPA", value: "3.8 (A)", color: "text-blue-600", icon: GraduationCap, bg: "bg-blue-50", trend: "+0.2" },
    { label: "Completed Assignments", value: "5", color: "text-amber-600", icon: CheckCircle, bg: "bg-amber-50", trend: "+2" },
    { label: "Next Conference", value: "June 8", color: "text-rose-600", icon: Calendar, bg: "bg-rose-50", trend: "Upcoming" },
    { label: "Teacher Feedback", value: "4.8 ★", color: "text-purple-600", icon: Star, bg: "bg-purple-50", trend: "Excellent" }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <Heart size={20} className="text-pink-200" />
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">Family Dashboard</p>
        </div>
        <h2 className="font-serif text-3xl font-bold">Your child's journey, guided with care</h2>
        <p className="mt-2 text-indigo-100 max-w-2xl">Stay connected to your child's learning progress — Matru keeps you informed.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} hoverable className="relative overflow-hidden">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-black text-ink">{card.value}</p>
                  <p className="mt-1 text-xs font-bold text-emerald-600">{card.trend}</p>
                </div>
                <div className={`rounded-xl ${card.bg} p-3 border-0`}>
                  <Icon className={card.color} size={28} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {/* Child Performance */}
        <Card className="col-span-1">
          <CardHeader title="Child Performance" eyebrow="Subject Grades" />
          <div className="space-y-3">
            {childPerformance.map((item) => (
              <div key={item.subject} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{item.subject}</p>
                  <p className="text-xs text-slate-500">Score: {item.score}%</p>
                </div>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                  item.grade === 'A' || item.grade === 'A-' ? 'bg-emerald-100 text-emerald-700' :
                  item.grade === 'B+' || item.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {item.grade}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Attendance Trend */}
        <Card className="col-span-1">
          <CardHeader title="Attendance Trend" eyebrow="Monthly Overview" />
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={attendanceData}>
                <XAxis dataKey="month" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Bar dataKey="present" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent Updates */}
        <Card className="col-span-1">
          <CardHeader title="Recent Updates" eyebrow="School Announcements" />
          <div className="space-y-3">
            {[
              { title: "Parent-Teacher Conference", date: "June 10", status: "Upcoming" },
              { title: "Mid-Term Results Published", date: "June 5", status: "Completed" },
              { title: "Field Trip Permission", date: "June 12", status: "Pending" },
              { title: "Sports Day Registration", date: "June 20", status: "Open" }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.date}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  item.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                  item.status === 'Upcoming' ? 'bg-blue-100 text-blue-700' :
                  item.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                  'bg-indigo-100 text-indigo-700'
                }`}>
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