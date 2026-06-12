import { useState, useEffect } from "react";
import { Plus, Send, BookOpen, Award, Users, GraduationCap, CheckCircle, Edit, Trash2, ArrowLeft, X, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { listResource, assignCourse, getStoredUser, api, createResource } from "../api/client";
import { Card, CardHeader } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { moduleRows, scheduleRows } from "../api/mockData";

import { StudentSisView } from "./StudentSisView";
import { AttendanceView } from "./AttendanceView";
import { GradebookView } from "./GradebookView";
import { CommunicationHubView } from "./CommunicationHubView";
import { ScheduleTimetableView } from "./ScheduleTimetableView";
import { OperationsTicketsView } from "./OperationsTicketsView";
import { ResultsView } from "./ResultsView";
import { ExamManagement } from "./ExamManagement";
import { SkillsTracker } from "./SkillsTracker";
import { ProctorDashboard } from "./ProctorDashboard";
import { OrgSettings } from "./OrgSettings";
import { BillingPage } from "./BillingPage";

type ModuleKey = "students" | "attendance" | "courses" | "gradebook" | "results" | "messages" | "schedule" | "tickets" | "exams" | "skills" | "proctor" | "settings" | "billing";

const apiResources: Partial<Record<ModuleKey, string>> = {
  students: "students",
  attendance: "attendance",
  courses: "courses",
  gradebook: "assignments",
  messages: "messages",
  schedule: "schedule",
  tickets: "tickets"
};

const content: Record<ModuleKey, { title: string; eyebrow: string; description: string; rows?: Record<string, string | number>[] }> = {
  students: {
    title: "Student Information System",
    eyebrow: "Profiles and enrollment",
    description: "Manage student records, parent linkage, guardian information, enrollment status, and QR student ID cards.",
    rows: moduleRows
  },
  attendance: {
    title: "Attendance Management",
    eyebrow: "Daily class attendance",
    description: "Record present, absent, late, and excused statuses while triggering parent alerts and dashboard KPIs.",
    rows: moduleRows.map((row) => ({ student: row.name, status: row.attendance === "78%" ? "Absent risk" : "Present", attendance: row.attendance }))
  },
  courses: {
    title: "Course and Curriculum",
    eyebrow: "Matru learning workspace",
    description: "Create courses, units, lessons, quizzes, assignments, documents, videos, and track progress per learner.",
    rows: [
      { course: "Algebra I", grade: 8, lessons: 26, progress: "78%" },
      { course: "Biology", grade: 10, lessons: 31, progress: "64%" },
      { course: "English Literature", grade: 9, lessons: 22, progress: "83%" }
    ]
  },
  gradebook: {
    title: "Assessments and Gradebook",
    eyebrow: "Assignments and reports",
    description: "Auto-grade objective quizzes, manually grade rubric work, and generate class or student report cards.",
    rows: [
      { assignment: "Linear equations quiz", course: "Algebra I", average: "82%", status: "Published" },
      { assignment: "Lab report", course: "Biology", average: "76%", status: "Needs grading" },
      { assignment: "Essay draft", course: "ELA", average: "88%", status: "Published" }
    ]
  },
  results: {
    title: "Results and Analytics",
    eyebrow: "Academic Performance Index",
    description: "Track cumulative class GPA average, syllabus completion indices, teacher instructional stats, and print student report cards.",
    rows: moduleRows.map((row) => ({ student: row.name, attendance: row.attendance, risk: row.risk, action: "Intervention plan" }))
  },
  messages: {
    title: "Communication Hub",
    eyebrow: "Messaging and announcements",
    description: "Send school-wide announcements, class updates, parent messages, and email-backed notifications.",
    rows: [
      { subject: "Quarter 2 conferences", audience: "Parents", unread: 18, status: "Sent" },
      { subject: "Biology lab supplies", audience: "Class", unread: 4, status: "Draft" },
      { subject: "Attendance intervention", audience: "Student", unread: 1, status: "Sent" }
    ]
  },
  schedule: {
    title: "Timetable and Schedule",
    eyebrow: "Periods, rooms, conflicts",
    description: "Build class schedules, detect room or teacher conflicts, and view by student, teacher, or class.",
    rows: scheduleRows
  },
  tickets: {
    title: "IT and Maintenance Requests",
    eyebrow: "Operations desk",
    description: "Submit technology or facilities requests and track open, in-progress, and resolved tickets.",
    rows: [
      { title: "Projector not powering on", category: "IT", priority: "High", status: "Open" },
      { title: "AC leak in room 204", category: "Maintenance", priority: "Urgent", status: "In-progress" },
      { title: "Chromebook cart missing chargers", category: "IT", priority: "Medium", status: "Resolved" }
    ]
  },
  exams: {
    title: "Exam & Proctor Configuration",
    eyebrow: "Assessments security panel",
    description: "Create online exams, toggle tab switching or video checks, and review candidate integrity scores.",
    rows: []
  },
  skills: {
    title: "Skills and Competency framework",
    eyebrow: "Student capability standard",
    description: "Define competency lists, check skill maps, and track student mastery level trends.",
    rows: []
  },
  proctor: {
    title: "Proctor Live Monitor Hub",
    eyebrow: "Security supervisor desk",
    description: "Supervise active candidates in real time. Flag or terminate sessions with violations.",
    rows: []
  },
  settings: {
    title: "Organization settings",
    eyebrow: "Identity & theme customization",
    description: "Set branding color palette, select custom terminology template, and manage global system parameters.",
    rows: []
  },
  billing: {
    title: "Billing & Plans quota",
    eyebrow: "Usage tracking and billing statements",
    description: "Monitor user and courses counts limits, upgrade plan tier, and inspect paid invoices.",
    rows: []
  }
};

export function ModulePage({ module }: { module: ModuleKey }) {
  const page = content[module];
  const resource = apiResources[module];
  const currentUser = getStoredUser();
  const role = currentUser?.role || "student";

  const { data, isFetching, refetch } = useQuery({
    queryKey: ["resource", resource],
    queryFn: () => listResource<Record<string, any>>(resource!),
    enabled: Boolean(resource),
    retry: false
  });

  // Fetch student roster for easy course enrollment dropdowns
  const { data: students } = useQuery({
    queryKey: ["resource", "students"],
    queryFn: () => listResource<Record<string, any>>("students"),
    enabled: module === "courses" && (role === "org_admin" || role === "teacher"),
    retry: false
  });

  const [localRows, setLocalRows] = useState<Record<string, string | number>[]>([]);

  useEffect(() => {
    setLocalRows([]);
  }, [module]);

  const liveRows = data?.map((row) => mapApiRow(module, row)).filter(Boolean) as Record<string, string | number>[] | undefined;
  const baseRows = liveRows?.length ? liveRows : page.rows ?? moduleRows;
  const rows = [...baseRows, ...localRows];

  function handleNew() {
    const defaultName = module === "courses" ? "New Course" : module === "students" ? "New Student" : "New Record";
    const nameInput = prompt(`Enter name/title for the new ${module.slice(0, -1)}:`, defaultName);
    if (!nameInput) return;

    let newRow: Record<string, string | number> = {};
    if (module === "students") {
      newRow = {
        name: nameInput,
        status: "Enrolled",
        grade: "9",
        attendance: "95%",
        risk: "Low"
      };
    } else if (module === "attendance") {
      newRow = {
        student: nameInput,
        status: "Present",
        attendance: "100%"
      };
    }

    setLocalRows((prev) => [newRow, ...prev]);
    alert(`Successfully added new record: "${nameInput}"!`);
  }

  // --- MOUNT HIGH-FIDELITY VIEWS ---
  if (module === "students") {
    return <StudentSisView role={role} />;
  }

  if (module === "attendance") {
    return <AttendanceView role={role} />;
  }

  if (module === "gradebook") {
    return <GradebookView role={role} userId={currentUser?._id} />;
  }

  if (module === "messages") {
    return <CommunicationHubView role={role} />;
  }

  if (module === "schedule") {
    return <ScheduleTimetableView role={role} />;
  }

  if (module === "tickets") {
    return <OperationsTicketsView role={role} />;
  }

  if (module === "results") {
    return <ResultsView role={role} userId={currentUser?._id} />;
  }

  if (module === "exams") {
    return <ExamManagement />;
  }

  if (module === "skills") {
    return <SkillsTracker />;
  }

  if (module === "proctor") {
    return <ProctorDashboard />;
  }

  if (module === "settings") {
    return <OrgSettings />;
  }

  if (module === "billing") {
    return <BillingPage />;
  }

  // Specialized Course View logic
  if (module === "courses" && Array.isArray(data)) {
    return (
      <CourseLibraryView
        courses={data}
        students={students || []}
        role={role}
        onRefresh={refetch}
        onNew={handleNew}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary">{page.eyebrow}</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">{page.title}</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">{page.description}</p>
            {isFetching ? <p className="mt-2 text-xs font-semibold text-primary">Refreshing live records...</p> : null}
          </div>
        </div>
      </Card>
      <Card>
        <CardHeader title="Records" eyebrow="Sortable and searchable" />
        <DataTable rows={rows} />
      </Card>
    </div>
  );
}

// Custom course catalog group layout component
function CourseLibraryView({
  courses,
  students,
  role,
  onRefresh,
  onNew
}: {
  courses: Record<string, any>[];
  students: Record<string, any>[];
  role: string;
  onRefresh: () => void;
  onNew: () => void;
}) {
  const [selectedGrade, setSelectedGrade] = useState<string>("1");
  const [selectedSemester, setSelectedSemester] = useState<string>("1");
  const [assigningCourseId, setAssigningCourseId] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState<boolean>(false);

  // Modal forms state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Record<string, any> | null>(null);

  // Form inputs
  const [formTitle, setFormTitle] = useState("");
  const [formGradeLevel, setFormGradeLevel] = useState("1");
  const [formSubject, setFormSubject] = useState("Mathematics");
  const [formSemester, setFormSemester] = useState("1");
  const [formChapterNumber, setFormChapterNumber] = useState<number>(1);
  const [formDescription, setFormDescription] = useState("");
  const [formSkill, setFormSkill] = useState("Core Skills");
  const [formContentHtml, setFormContentHtml] = useState("");

  const openCreate = () => {
    setFormTitle("");
    setFormGradeLevel(selectedGrade);
    setFormSubject("Mathematics");
    setFormSemester(selectedSemester);
    setFormChapterNumber(1);
    setFormDescription("");
    setFormSkill("Core Skills");
    setFormContentHtml("");
    setEditingCourse(null);
    setShowCreateModal(true);
  };

  const openEdit = (course: Record<string, any>) => {
    setFormTitle(course.title || "");
    setFormGradeLevel(course.gradeLevel || "1");
    setFormSubject(course.subject || "Mathematics");
    setFormSemester(course.semester || "1");
    setFormChapterNumber(Number(course.chapterNumber || 1));
    setFormDescription(course.description || "");
    setFormSkill(course.skill || "Core Skills");
    setFormContentHtml(course.contentHtml || "");
    setEditingCourse(course);
    setShowCreateModal(true);
  };

  async function handleCreateCourseSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle || !formGradeLevel || !formSubject || !formChapterNumber) {
      alert("Mandatory fields missing: Please enter Title, Grade, Subject, and Chapter Number.");
      return;
    }
    try {
      await createResource("courses", {
        title: formTitle,
        gradeLevel: formGradeLevel,
        subject: formSubject,
        semester: formSemester,
        chapterNumber: Number(formChapterNumber),
        description: formDescription,
        skill: formSkill,
        contentHtml: formContentHtml,
        enrolledStudents: students.map((s) => s._id) // auto enroll student roster
      });
      alert(`Course "${formTitle}" deployed successfully!`);
      setShowCreateModal(false);
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create course.");
    }
  }

  async function handleUpdateCourseSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCourse) return;
    if (!formTitle || !formGradeLevel || !formSubject || !formChapterNumber) {
      alert("Mandatory fields missing: Please enter Title, Grade, Subject, and Chapter Number.");
      return;
    }
    try {
      await api.patch(`/courses/${editingCourse._id}`, {
        title: formTitle,
        gradeLevel: formGradeLevel,
        subject: formSubject,
        semester: formSemester,
        chapterNumber: Number(formChapterNumber),
        description: formDescription,
        skill: formSkill,
        contentHtml: formContentHtml
      });
      alert(`Course "${formTitle}" updated successfully!`);
      setEditingCourse(null);
      setShowCreateModal(false);
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update course.");
    }
  }

  async function handleArchiveCourse(courseId: string) {
    if (!confirm("Are you sure you want to archive this course chapter?")) return;
    try {
      await api.patch(`/courses/${courseId}`, { archived: true });
      alert("Course archived successfully!");
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to archive course.");
    }
  }

  async function handleAssignStudent(courseId: string) {
    if (!selectedStudentId) {
      alert("Please select a student first.");
      return;
    }
    setIsAssigning(true);
    try {
      const res = await assignCourse(courseId, { studentId: selectedStudentId });
      alert(res.message || "Course successfully assigned!");
      setAssigningCourseId(null);
      setSelectedStudentId("");
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to assign course.");
    } finally {
      setIsAssigning(false);
    }
  }

  async function handleAssignGrade(courseId: string, gradeLevel: string) {
    if (!confirm(`Are you sure you want to assign this course to ALL students in Grade ${gradeLevel}?`)) {
      return;
    }
    setIsAssigning(true);
    try {
      const res = await assignCourse(courseId, { gradeLevel });
      alert(res.message || `Course successfully assigned to Grade ${gradeLevel}!`);
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to assign course to grade.");
    } finally {
      setIsAssigning(false);
    }
  }

  // Filter courses matching Grade and Semester
  const filteredCourses = courses.filter((c) => {
    if (c.archived) return false;
    const matchGrade = String(c.gradeLevel || "1") === selectedGrade;
    const matchSemester = String(c.semester || "1") === selectedSemester;
    return matchGrade && matchSemester;
  });

  // Group by Subject
  const coursesBySubject: Record<string, Record<string, any>[]> = {};
  for (const course of filteredCourses) {
    const sub = course.subject || "Mathematics";
    if (!coursesBySubject[sub]) coursesBySubject[sub] = [];
    coursesBySubject[sub].push(course);
  }

  const subjects = Object.keys(coursesBySubject);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-650">Curriculum OS Workspace</p>
            <h2 className="mt-1 text-2xl font-black text-ink">Course & Chapter Library</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600 font-medium">
              {role === "student"
                ? "Explore your assigned interactive chapters, physical simulation sandboxes, and learning resources."
                : "Manage standard course chapters, edit experiential widgets, and assign syllabus materials grade-wide."}
            </p>
          </div>
          {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
            <button className="btn-primary flex items-center gap-2 self-start lg:self-center shadow-md" onClick={openCreate}>
              <Plus size={16} /> Deploy New Chapter
            </button>
          )}
        </div>
      </Card>

      {/* Grade Level Selector Tabs (1 - 12) */}
      <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100/80 p-1.5 border border-slate-200 shadow-soft overflow-x-auto">
        {Array.from({ length: 12 }).map((_, i) => {
          const num = String(i + 1);
          const isActive = selectedGrade === num;
          return (
            <button
              key={num}
              onClick={() => setSelectedGrade(num)}
              className={`flex-1 min-w-[75px] px-3 py-2.5 text-xs font-extrabold rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-slate-900 text-white shadow-md scale-[1.02]"
                  : "text-slate-650 hover:bg-slate-200 hover:text-ink"
              }`}
            >
              Grade {num}
            </button>
          );
        })}
      </div>

      {/* Semester Selector Bar */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-soft flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Curriculum Semester Scope</span>
        <div className="flex gap-2">
          {[
            { id: "1", label: "🍂 Semester 1" },
            { id: "2", label: "❄️ Semester 2" },
            { id: "3", label: "🌱 Semester 3" },
            { id: "4", label: "☀️ Semester 4" }
          ].map((sem) => (
            <button
              key={sem.id}
              onClick={() => setSelectedSemester(sem.id)}
              className={`px-4 py-2 text-xs font-bold rounded-lg border transition ${
                selectedSemester === sem.id
                  ? "bg-primary/5 border-indigo-250 text-indigo-700 shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {sem.label}
            </button>
          ))}
        </div>
      </div>

      {/* Render Subject Groups */}
      {subjects.length === 0 ? (
        <Card className="border border-dashed border-slate-250">
          <div className="py-16 text-center space-y-4">
            <BookOpen className="mx-auto text-slate-300" size={48} />
            <h4 className="text-sm font-bold text-slate-700">No Course Chapters Deployed</h4>
            <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto leading-normal">
              There are no interactive chapters active for Grade {selectedGrade} during Semester {selectedSemester} yet.
            </p>
            {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
              <button onClick={openCreate} className="btn-secondary text-xs font-black">
                Deploy First Chapter
              </button>
            )}
          </div>
        </Card>
      ) : (
        subjects.map((subject) => (
          <div key={subject} className="space-y-4">
            <h3 className="text-base font-black text-ink border-l-4 border-indigo-650 pl-3 tracking-wide uppercase">
              {subject}
            </h3>
            <div className="grid gap-6 md:grid-cols-2">
              {coursesBySubject[subject].map((course) => {
                const enrolledCount = Array.isArray(course.enrolledStudents) ? course.enrolledStudents.length : 0;
                return (
                  <div
                    key={course._id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition-all duration-300 hover:shadow-medium flex flex-col justify-between"
                  >
                    {/* Cover Header */}
                    <div className="bg-gradient-to-r from-slate-950 to-slate-900 p-6 text-white relative">
                      <div className="flex items-start justify-between">
                        <span className="rounded bg-primary-dark/80 border border-primary px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
                          Grade {course.gradeLevel} · Semester {course.semester}
                        </span>
                        <span className="text-[10px] font-black uppercase bg-white/10 px-2 py-0.5 rounded">
                          {course.skill || "Core Skill"}
                        </span>
                      </div>
                      <h4 className="mt-4 text-lg font-black tracking-tight leading-snug">
                        Chapter {course.chapterNumber}: {course.title}
                      </h4>
                      <p className="mt-2 text-xs text-slate-350 leading-relaxed font-medium">
                        {course.description || "Interactive constructivist lesson blueprint, physical modules, and self-checks."}
                      </p>
                    </div>

                    {/* Footer / Roster Controls */}
                    <div className="p-5 space-y-4">
                      {/* Enrolled Students count */}
                      {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 border-b pb-3 border-slate-100">
                          <span className="flex items-center gap-1.5">
                            <Users size={14} className="text-slate-400" />
                            {enrolledCount} {enrolledCount === 1 ? "student" : "students"} enrolled
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => openEdit(course)}
                              className="text-slate-450 hover:text-slate-700 p-1"
                              title="Edit Chapter Details"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleArchiveCourse(course._id)}
                              className="text-red-400 hover:text-red-650 p-1"
                              title="Archive Chapter"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Course HTML lesson preview badge if active */}
                      {course.contentHtml && (
                        <div className="bg-slate-50 border p-3 rounded-xl flex items-center gap-2">
                          <CheckCircle size={15} className="text-emerald-500" />
                          <span className="text-[10px] font-extrabold text-slate-600">Experiential Lesson Widget Wired</span>
                        </div>
                      )}

                      {/* Individual/Grade Assignment (Staff-only) */}
                      {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
                        <div className="space-y-2 pt-2">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAssignGrade(course._id, course.gradeLevel)}
                              disabled={isAssigning}
                              className="flex-1 py-2 text-[10px] font-extrabold text-indigo-650 border border-indigo-200 rounded-lg hover:bg-primary/5/50 transition"
                            >
                              Assign Grade {course.gradeLevel}
                            </button>
                            <button
                              onClick={() => setAssigningCourseId(assigningCourseId === course._id ? null : course._id)}
                              disabled={isAssigning}
                              className="flex-1 py-2 text-[10px] font-extrabold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition"
                            >
                              Roster Assign
                            </button>
                          </div>

                          {assigningCourseId === course._id && (
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-2">
                              <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Select Student</p>
                              <div className="flex gap-2">
                                <select
                                  value={selectedStudentId}
                                  onChange={(e) => setSelectedStudentId(e.target.value)}
                                  className="flex-1 text-xs border border-slate-350 rounded p-1.5 bg-white text-slate-850"
                                >
                                  <option value="">-- Choose Student --</option>
                                  {students?.map((s) => (
                                    <option key={s._id} value={s._id}>
                                      {s.studentId} - {s.fullName || "Student Roster"}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => handleAssignStudent(course._id)}
                                  disabled={isAssigning}
                                  className="px-3 text-xs font-bold text-white bg-primary-dark rounded-lg hover:bg-primary-dark transition"
                                >
                                  Confirm
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}

      {/* --- CREATE / EDIT COURSE MODAL --- */}
      {(showCreateModal || editingCourse) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-5xl shadow-xl overflow-hidden border border-slate-100 transform scale-98 transition duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-extrabold text-ink">{editingCourse ? "Edit Course Chapter" : "Create New Course Chapter"}</h3>
              <button onClick={() => { setShowCreateModal(false); setEditingCourse(null); }} className="text-slate-400 hover:text-slate-600 transition">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={editingCourse ? handleUpdateCourseSubmit : handleCreateCourseSubmit} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Chapter 1: Alphabet Sounds & Blends"
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Grade Level *</label>
                  <select
                    value={formGradeLevel}
                    onChange={(e) => setFormGradeLevel(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i} value={String(i + 1)}>
                        Grade {i + 1}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Semester *</label>
                  <select
                    value={formSemester}
                    onChange={(e) => setFormSemester(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="3">Semester 3</option>
                    <option value="4">Semester 4</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter Number *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formChapterNumber}
                    onChange={(e) => setFormChapterNumber(parseInt(e.target.value))}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subject *</label>
                <select
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="English Language Arts">English Language Arts</option>
                  <option value="Science">Science</option>
                  <option value="Social Studies">Social Studies</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Skill Focus</label>
                <input
                  type="text"
                  value={formSkill}
                  onChange={(e) => setFormSkill(e.target.value)}
                  placeholder="e.g. Early Numeracy"
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Summarize course content and goals..."
                  rows={2}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter HTML Content</label>
                  <select
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) return;
                      if (val === "math") {
                        setFormContentHtml(`
<div class="space-y-6 text-slate-800">
  <div class="bg-primary-dark p-6 rounded-2xl text-white shadow-sm" style="background: linear-gradient(135deg, #4f46e5, #6366f1)">
    <span class="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded">Math Laboratory</span>
    <h2 class="text-xl font-bold mt-2">Chapter Arithmetic: Constructing Numerical Grids</h2>
  </div>
  <div class="bg-slate-50 border border-slate-200 p-4 rounded-lg">
    <h3 class="text-xs uppercase text-slate-400 font-bold">Constructivist Inquiry Prompt</h3>
    <p class="text-sm font-semibold mt-1">Can you model 4 groups of 5 blocks? Adjust the array sandbox grids below to see how columns multiply!</p>
  </div>
</div>
                        `.trim());
                      } else if (val === "science") {
                        setFormContentHtml(`
<div class="space-y-6 text-slate-800">
  <div class="bg-emerald-650 p-6 rounded-2xl text-white shadow-sm" style="background: linear-gradient(135deg, #10b981, #14b8a6)">
    <span class="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded">Science Observation Sheet</span>
    <h2 class="text-xl font-bold mt-2">Life Cycles: Observing Photosynthesis Seed Phases</h2>
  </div>
  <div class="bg-slate-50 border border-slate-200 p-4 rounded-lg">
    <h3 class="text-xs uppercase text-slate-400 font-bold">Observation Task</h3>
    <p class="text-sm font-semibold mt-1">Examine standard botanical steps. Measure friction slide forces to observe kinetics in active settings.</p>
  </div>
</div>
                        `.trim());
                      } else if (val === "ela") {
                        setFormContentHtml(`
<div class="space-y-6 text-slate-800">
  <div class="bg-amber-650 p-6 rounded-2xl text-white shadow-sm" style="background: linear-gradient(135deg, #f59e0b, #d97706)">
    <span class="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded">Language Arts & Early Literacy</span>
    <h2 class="text-xl font-bold mt-2">Metaphors: Paint Visual Pictures With Simple Words</h2>
  </div>
  <div class="bg-slate-50 border border-slate-200 p-4 rounded-lg">
    <h3 class="text-xs uppercase text-slate-400 font-bold">Word Exploration</h3>
    <p class="text-sm font-semibold mt-1">Type different sentences in the text analyzer sandbox to separate comparative similes from direct metaphors!</p>
  </div>
</div>
                        `.trim());
                      }
                      e.target.value = ""; // reset selector
                    }}
                    className="text-xs border border-slate-300 rounded px-1.5 py-0.5 bg-white text-slate-650 focus:outline-none"
                  >
                    <option value="">-- Apply HTML Preset Template --</option>
                    <option value="math">📐 Mathematics Grid Lab Template</option>
                    <option value="science">🔬 Science Forces Observation Template</option>
                    <option value="ela">📖 ELA Metaphor Explorer Template</option>
                  </select>
                </div>
                <textarea
                  value={formContentHtml}
                  onChange={(e) => setFormContentHtml(e.target.value)}
                  placeholder="Insert custom HTML lesson layout. Tailwind/Vanilla styles supported..."
                  rows={6}
                  className="w-full text-xs font-mono border border-slate-300 rounded-lg p-2.5 bg-slate-50 text-slate-850 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setShowCreateModal(false); setEditingCourse(null); }}
                  className="flex-1 py-2.5 text-xs font-bold text-slate-650 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-primary hover:bg-primary-dark rounded-lg transition shadow-sm"
                >
                  {editingCourse ? "Save Changes" : "Create Chapter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function mapApiRow(module: ModuleKey, row: Record<string, unknown>) {
  const id = String(row._id ?? "").slice(-6);
  if (module === "students") {
    return {
      id,
      studentId: String(row.studentId ?? ""),
      grade: String(row.gradeLevel ?? ""),
      status: String(row.enrollmentStatus ?? "")
    };
  }
  if (module === "attendance") {
    const records = Array.isArray(row.records) ? row.records : [];
    return {
      id,
      date: new Date(String(row.date)).toLocaleDateString(),
      class: String(row.classId ?? ""),
      records: records.length
    };
  }
  if (module === "courses") {
    const enrolled = Array.isArray(row.enrolledStudents) ? row.enrolledStudents.length : 0;
    return {
      id,
      course: String(row.title ?? ""),
      grade: String(row.gradeLevel ?? ""),
      enrolled
    };
  }
  if (module === "gradebook") {
    return {
      id,
      assignment: String(row.title ?? ""),
      type: String(row.type ?? ""),
      maxScore: Number(row.maxScore ?? 0)
    };
  }
  if (module === "messages") {
    return {
      id,
      subject: String(row.subject ?? ""),
      status: row.isRead ? "Read" : "Unread",
      created: row.createdAt ? new Date(String(row.createdAt)).toLocaleDateString() : ""
    };
  }
  if (module === "schedule") {
    return {
      id,
      day: String(row.dayOfWeek ?? ""),
      period: Number(row.period ?? 0),
      subject: String(row.subject ?? ""),
      room: String(row.room ?? "")
    };
  }
  if (module === "tickets") {
    return {
      id,
      title: String(row.title ?? ""),
      priority: String(row.priority ?? ""),
      status: String(row.status ?? "")
    };
  }
  return undefined;
}
