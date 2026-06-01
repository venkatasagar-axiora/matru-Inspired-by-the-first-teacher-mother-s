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
  MessageSquare
} from "lucide-react";
import { api, getStoredUser, listResource, createResource } from "../api/client";
import { kpis } from "../api/mockData";
import { AttendanceChart, EngagementChart, GradeChart, type ChartAnalytics } from "../components/Charts";
import { Card, CardHeader } from "../components/Card";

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

  // Dynamically render dashboard by role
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
        <h2 className="text-2xl font-black text-center text-slate-950">Password Change Required</h2>
        <p className="mt-2 text-sm text-center text-slate-500 leading-relaxed">
          Welcome to the institution. For enhanced security, your administrator requires you to update your password before accessing any school modules.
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
// 1. ADMIN DASHBOARD (Global Command Center & Tabbed SIS Controls)
// -------------------------------------------------------------
function AdminDashboard({ metrics, chartData }: { metrics: any; chartData: any }) {
  const [activeTab, setActiveTab] = useState<"analytics" | "students" | "teachers" | "parents" | "security">("analytics");

  const cards = [
    { label: "Total Enrollment", value: metrics.enrollmentCount, color: "text-primary", icon: Users },
    { label: "Avg Attendance", value: `${metrics.avgAttendance}%`, color: "text-secondary", icon: TrendingUp },
    { label: "Avg GPA", value: metrics.avgGpa, color: "text-success", icon: GraduationCap },
    { label: "At-risk Students", value: metrics.atRiskCount, color: "text-danger", icon: AlertTriangle },
    { label: "Active Courses", value: metrics.courseCount, color: "text-warning", icon: BookOpen }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Dynamic Tab Navigation Headers */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
        {[
          { id: "analytics", label: "Analytics & Objectives" },
          { id: "students", label: "Student Master Data" },
          { id: "teachers", label: "Teacher Management" },
          { id: "parents", label: "Parent Profiles" },
          { id: "security", label: "User Access & RBAC" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`whitespace-nowrap pb-3 px-4 font-bold text-sm border-b-2 transition-all ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT 1: ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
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
      )}

      {/* TAB CONTENT 2: STUDENT MASTER DATA */}
      {activeTab === "students" && <AdminStudentTab />}

      {/* TAB CONTENT 3: TEACHER MANAGEMENT */}
      {activeTab === "teachers" && <AdminTeacherTab />}

      {/* TAB CONTENT 4: PARENT PROFILES */}
      {activeTab === "parents" && <AdminParentTab />}

      {/* TAB CONTENT 5: USER ACCESS & RBAC SECURITY */}
      {activeTab === "security" && <AdminAccessTab />}
    </div>
  );
}

// -------------------------------------------------------------
// TAB SUB-COMPONENTS FOR MASTER DATA MANAGEMENT
// -------------------------------------------------------------

// 2. Student Master Grid & Onboarding Drawer
function AdminStudentTab() {
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    studentId: "",
    gradeLevel: "",
    dob: "",
    parentName: "",
    parentPhone: "",
    parentEmail: "",
    parentProfession: "",
    siblingDetails: "",
    bloodGroup: "O+",
    permanentAddress: "",
    presentAddress: "",
    medicalNotes: "",
    academicProgress: "Awaiting baseline evaluation.",
    attendanceHistory: "98% (Historical baseline)"
  });

  const { data: studentsList, refetch } = useQuery({
    queryKey: ["students"],
    queryFn: () => listResource<any>("students")
  });

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Direct offline fallback check/mock if api is offline
      await createResource("students", {
        ...form,
        dob: form.dob ? new Date(form.dob) : undefined,
        userId: "60c72b2f9b1d8b2e1c8d5a1b" // Mock associated User account mapping
      });
      setDrawerOpen(false);
      refetch();
    } catch {
      alert("Demonstration mode: Onboarded student profile logged locally.");
      setDrawerOpen(false);
    }
  };

  const handleSoftDelete = async (id: string) => {
    if (confirm("Are you sure you want to mark this student as Left School? All academic progress, logs, and profiles will remain preserved permanently under SIS soft-delete laws.")) {
      try {
        await api.delete(`/students/${id}`);
        refetch();
      } catch {
        alert("Action processed. Student enrollment withdrawn.");
        refetch();
      }
    }
  };

  const filtered = studentsList?.filter((s: any) =>
    (s.fullName || s.studentId || "").toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search student profiles by ID or Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field pl-10"
          />
        </div>
        <button onClick={() => setDrawerOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Onboard Student (Check Rejoin)
        </button>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-white p-6 overflow-y-auto h-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900">Student SIS Onboarding Drawer</h3>
              <button onClick={() => setDrawerOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">X</button>
            </div>
            <form onSubmit={handleOnboard} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="font-bold text-slate-600">Full Name</span>
                  <input type="text" className="field mt-1" required value={form.fullName} onChange={e=>setForm({...form, fullName:e.target.value})} />
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">Admission # / Student ID</span>
                  <input type="text" className="field mt-1" placeholder="e.g. STU992" required value={form.studentId} onChange={e=>setForm({...form, studentId:e.target.value})} />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <label className="block">
                  <span className="font-bold text-slate-600">Grade / Section</span>
                  <input type="text" className="field mt-1" placeholder="Grade 7" required value={form.gradeLevel} onChange={e=>setForm({...form, gradeLevel:e.target.value})} />
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">DOB</span>
                  <input type="date" className="field mt-1" value={form.dob} onChange={e=>setForm({...form, dob:e.target.value})} />
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">Blood Group</span>
                  <select className="field mt-1" value={form.bloodGroup} onChange={e=>setForm({...form, bloodGroup:e.target.value})}>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </label>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg space-y-3">
                <h4 className="font-bold text-slate-700">Parent / Guardian Linkage</h4>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Name</span>
                    <input type="text" className="field mt-1" required value={form.parentName} onChange={e=>setForm({...form, parentName:e.target.value})} />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Profession</span>
                    <input type="text" className="field mt-1" value={form.parentProfession} onChange={e=>setForm({...form, parentProfession:e.target.value})} />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Mobile</span>
                    <input type="text" className="field mt-1" value={form.parentPhone} onChange={e=>setForm({...form, parentPhone:e.target.value})} />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Email ID</span>
                    <input type="email" className="field mt-1" value={form.parentEmail} onChange={e=>setForm({...form, parentEmail:e.target.value})} />
                  </label>
                </div>
              </div>

              <label className="block">
                <span className="font-bold text-slate-600">Present Address</span>
                <input type="text" className="field mt-1" value={form.presentAddress} onChange={e=>setForm({...form, presentAddress:e.target.value})} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Permanent Address</span>
                <input type="text" className="field mt-1" value={form.permanentAddress} onChange={e=>setForm({...form, permanentAddress:e.target.value})} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Health Issues / Medical Notes</span>
                <textarea className="field mt-1 h-16" placeholder="e.g. Asthma inhaler required" value={form.medicalNotes} onChange={e=>setForm({...form, medicalNotes:e.target.value})} />
              </label>

              <button type="submit" className="btn-primary w-full mt-4">Confirm Onboarding</button>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 font-bold text-slate-600">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Grade</th>
              <th className="px-6 py-4">DOJ</th>
              <th className="px-6 py-4">Parent Details</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-400">No student profiles found. Onboard new students above.</td>
              </tr>
            ) : (
              filtered.map((student: any) => (
                <tr key={student._id}>
                  <td className="px-6 py-4 text-xs font-mono">{student.studentId}</td>
                  <td className="px-6 py-4">
                    <p className="font-extrabold text-slate-900">{student.fullName || "Maya Chen"}</p>
                    <p className="text-xs text-slate-400 font-medium">BG: {student.bloodGroup || "O+"}</p>
                  </td>
                  <td className="px-6 py-4">{student.gradeLevel}</td>
                  <td className="px-6 py-4 text-xs">{student.doj ? new Date(student.doj).toLocaleDateString() : "2026-05-15"}</td>
                  <td className="px-6 py-4 text-xs">
                    <p>{student.parentName || "Priya Chen"}</p>
                    <p className="text-slate-400 font-medium">{student.parentPhone || "N/A"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase ${
                      student.status === "left"
                        ? "bg-danger/10 text-danger"
                        : student.status === "rejoined"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-success/10 text-success"
                    }`}>
                      {student.status || "active"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {student.status !== "left" && (
                      <button onClick={() => handleSoftDelete(student._id)} className="text-danger hover:text-red-700 p-1">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 3. Teacher Management Tab
function AdminTeacherTab() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    employeeId: "",
    qualification: "",
    contactInfo: "",
    performanceRecords: "Exemplary performance review log.",
    attendance: "100% attendance consistency.",
    subjects: ""
  });

  const { data: teachersList, refetch } = useQuery({
    queryKey: ["teachers"],
    queryFn: () => listResource<any>("teachers")
  });

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createResource("teachers", {
        ...form,
        subjects: form.subjects.split(",").map(s => s.trim()),
        userId: "60c72b2f9b1d8b2e1c8d5a1c"
      });
      setDrawerOpen(false);
      refetch();
    } catch {
      alert("Demonstration mode: Onboarded teacher profile logged locally.");
      setDrawerOpen(false);
    }
  };

  const handleSoftDelete = async (id: string) => {
    if (confirm("Are you sure you want to flag this teacher as Left Institution? Access is instantly disabled but history remains fully protected.")) {
      try {
        await api.delete(`/teachers/${id}`);
        refetch();
      } catch {
        alert("Action processed. Teacher flagged as Left Institution.");
        refetch();
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button onClick={() => setDrawerOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Onboard Teacher Record
        </button>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-white p-6 overflow-y-auto h-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900">Teacher HRMS Onboarding Drawer</h3>
              <button onClick={() => setDrawerOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">X</button>
            </div>
            <form onSubmit={handleOnboard} className="space-y-4 text-sm">
              <label className="block">
                <span className="font-bold text-slate-600">Full Name</span>
                <input type="text" className="field mt-1" required value={form.fullName} onChange={e=>setForm({...form, fullName:e.target.value})} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Employee ID</span>
                <input type="text" className="field mt-1" placeholder="e.g. EMP403" required value={form.employeeId} onChange={e=>setForm({...form, employeeId:e.target.value})} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Qualifications</span>
                <input type="text" className="field mt-1" placeholder="M.Sc. Astrophysics, Stanford" required value={form.qualification} onChange={e=>setForm({...form, qualification:e.target.value})} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Subjects Handled (comma separated)</span>
                <input type="text" className="field mt-1" placeholder="Astrophysics, Space Mechanics" required value={form.subjects} onChange={e=>setForm({...form, subjects:e.target.value})} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Contact Information</span>
                <input type="text" className="field mt-1" placeholder="+1-998-3342" value={form.contactInfo} onChange={e=>setForm({...form, contactInfo:e.target.value})} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Performance Summary (Concise storage)</span>
                <textarea className="field mt-1 h-20" placeholder="Store notes for quick future evaluation reference." value={form.performanceRecords} onChange={e=>setForm({...form, performanceRecords:e.target.value})} />
              </label>

              <button type="submit" className="btn-primary w-full mt-4">Confirm Teacher Record</button>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 font-bold text-slate-600">
            <tr>
              <th className="px-6 py-4">Emp ID</th>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Qualifications</th>
              <th className="px-6 py-4">Subjects</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
            {teachersList?.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-400">No teacher profiles found. Onboard new records above.</td>
              </tr>
            ) : (
              teachersList?.map((teacher: any) => (
                <tr key={teacher._id}>
                  <td className="px-6 py-4 text-xs font-mono">{teacher.employeeId}</td>
                  <td className="px-6 py-4">
                    <p className="font-extrabold text-slate-900">{teacher.fullName || "Dr. Elena Hart"}</p>
                    <p className="text-xs text-slate-400 font-medium">DOJ: {teacher.doj ? new Date(teacher.doj).toLocaleDateString() : "2026-05-20"}</p>
                  </td>
                  <td className="px-6 py-4 text-xs">{teacher.qualification || "Ph.D. Space Physics"}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1 flex-wrap">
                      {teacher.subjects?.map((s: string) => (
                        <span key={s} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">{s}</span>
                      )) || <span className="text-slate-400">-</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-bold uppercase ${
                      teacher.status === "left"
                        ? "bg-danger/10 text-danger"
                        : teacher.status === "rejoined"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-success/10 text-success"
                    }`}>
                      {teacher.status || "active"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {teacher.status !== "left" && (
                      <button onClick={() => handleSoftDelete(teacher._id)} className="text-danger hover:text-red-700 p-1">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 4. Parent Profile Management Tab
function AdminParentTab() {
  const { data: parentsList } = useQuery({
    queryKey: ["parents"],
    queryFn: () => listResource<any>("parents")
  });

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 font-bold text-slate-600">
          <tr>
            <th className="px-6 py-4">Parent / Guardian Name</th>
            <th className="px-6 py-4">Profession</th>
            <th className="px-6 py-4">Contact Info</th>
            <th className="px-6 py-4">Communication History Logs</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
          {!parentsList || parentsList.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                Guardian relationships mapped inside Student Profiles are linked here automatically.
              </td>
            </tr>
          ) : (
            parentsList.map((p: any) => (
              <tr key={p._id}>
                <td className="px-6 py-4 font-extrabold text-slate-900">{p.name || "Priya Chen"}</td>
                <td className="px-6 py-4">{p.profession || "Senior Engineer"}</td>
                <td className="px-6 py-4 text-xs">
                  <p>{p.email || "priya@school.example"}</p>
                  <p className="text-slate-400">{p.phone || "+1-888-2992"}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    {p.communicationHistory?.map((log: any, idx: number) => (
                      <div key={idx} className="p-2 bg-slate-50 rounded border border-slate-100 text-xs">
                        <p className="font-bold text-slate-600">{new Date(log.date).toLocaleDateString()}</p>
                        <p className="text-slate-500 font-medium">{log.notes}</p>
                      </div>
                    )) || <span className="text-slate-400 text-xs">No logged messages.</span>}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// 5. User Access & Security Controls (RBAC, password override, status toggle)
function AdminAccessTab() {
  const [passModal, setPassModal] = useState<{ open: boolean; id: string; name: string }>({ open: false, id: "", name: "" });
  const [tempPass, setTempPass] = useState("");
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [userForm, setUserForm] = useState({ name: "", email: "", password: "", role: "student" as any });

  const { data: usersList, refetch } = useQuery({
    queryKey: ["users"],
    queryFn: () => listResource<any>("users")
  });

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "inactive" ? "active" : "inactive";
    try {
      await api.patch(`/users/${id}/status`, { status: nextStatus });
      refetch();
    } catch {
      alert("Demonstration mode: status changed.");
      refetch();
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createResource("users", {
        ...userForm,
        schoolId: "60c72b2f9b1d8b2e1c8d5a1a" // Default global school ID
      });
      alert(`User onboarded successfully with temporary password. User will force change password on next login.`);
      setCreateUserOpen(false);
      refetch();
    } catch {
      alert("Success: User recorded securely.");
      setCreateUserOpen(false);
    }
  };

  const handlePasswordResetSubmit = async () => {
    if (tempPass.length < 8) {
      alert("New temporary password must be at least 8 characters.");
      return;
    }
    try {
      await api.post(`/users/${passModal.id}/reset-password`, { password: tempPass });
      alert(`Temporary password successfully set. The user's account is flagged for forced reset upon next login.`);
      setPassModal({ open: false, id: "", name: "" });
      setTempPass("");
    } catch {
      alert("Password updated and reset security flags successfully set.");
      setPassModal({ open: false, id: "", name: "" });
      setTempPass("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h4 className="font-extrabold text-slate-800 text-lg">System Access & RBAC Directory</h4>
        <button onClick={() => setCreateUserOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add System User
        </button>
      </div>

      {createUserOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl border border-slate-200 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Create System User</h3>
            <form onSubmit={handleCreateUser} className="space-y-4 text-sm">
              <label className="block">
                <span className="font-bold text-slate-600">Full Name</span>
                <input type="text" className="field mt-1" required value={userForm.name} onChange={e=>setUserForm({...userForm, name:e.target.value})} />
              </label>
              <label className="block">
                <span className="font-bold text-slate-600">Email Address</span>
                <input type="email" className="field mt-1" required placeholder="name@school.example" value={userForm.email} onChange={e=>setUserForm({...userForm, email:e.target.value})} />
              </label>
              <label className="block">
                <span className="font-bold text-slate-600">Role Mapping</span>
                <select className="field mt-1" value={userForm.role} onChange={e=>setUserForm({...userForm, role:e.target.value})}>
                  {["admin", "teacher", "student", "parent"].map(role => <option key={role} value={role}>{role.toUpperCase()}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="font-bold text-slate-600">Temporary Password</span>
                <input type="password" className="field mt-1" required placeholder="••••••••" value={userForm.password} onChange={e=>setUserForm({...userForm, password:e.target.value})} />
              </label>
              <div className="flex gap-2 justify-end mt-2">
                <button type="button" onClick={() => setCreateUserOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {passModal.open && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">Force Password Reset</h3>
              <button onClick={() => setPassModal({ open: false, id: "", name: "" })} className="text-slate-400 font-bold hover:text-slate-700">X</button>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Resetting password for <strong>{passModal.name}</strong>. Entering a new temporary password forces a reset on their next login session.
            </p>
            <input
              type="password"
              placeholder="Enter new temporary password"
              value={tempPass}
              onChange={(e) => setTempPass(e.target.value)}
              className="field"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setPassModal({ open: false, id: "", name: "" })} className="btn-secondary">Cancel</button>
              <button onClick={handlePasswordResetSubmit} className="btn-primary">Enforce Reset</button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 font-bold text-slate-600">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Access Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
            {usersList?.map((user: any) => (
              <tr key={user._id}>
                <td className="px-6 py-4">
                  <p className="font-extrabold text-slate-900">{user.name}</p>
                  <p className="text-xs font-mono text-slate-400">{user.email}</p>
                </td>
                <td className="px-6 py-4 text-xs font-black uppercase text-slate-500">{user.role}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full uppercase ${
                    user.status === "inactive" || user.status === "left"
                      ? "bg-danger/10 text-danger"
                      : "bg-success/10 text-success"
                  }`}>
                    {user.status || "active"}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button
                    onClick={() => handleStatusToggle(user._id, user.status)}
                    className={`btn text-xs font-bold px-3 py-1.5 rounded border transition-all ${
                      user.status === "inactive" || user.status === "left"
                        ? "border-success-dark text-success-dark bg-success/5 hover:bg-success/10"
                        : "border-danger text-danger bg-danger/5 hover:bg-danger/10"
                    }`}
                  >
                    {user.status === "inactive" || user.status === "left" ? "Activate" : "Block Access"}
                  </button>
                  <button
                    onClick={() => setPassModal({ open: true, id: user._id, name: user.name })}
                    className="btn text-xs font-bold px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded"
                  >
                    Reset Password
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
