import { useState, useEffect } from "react";
import { Plus, Send, BookOpen, Award, Users, GraduationCap, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { listResource, assignCourse, getStoredUser } from "../api/client";
import { Card, CardHeader } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { moduleRows, scheduleRows } from "../api/mockData";

type ModuleKey = "students" | "attendance" | "courses" | "gradebook" | "analytics" | "messages" | "schedule" | "tickets";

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
    eyebrow: "LMS workspace",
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
  analytics: {
    title: "Analytics Dashboard",
    eyebrow: "OEA and teamster patterns",
    description: "Track enrollment, attendance, GPA, engagement, teacher performance, and at-risk flags.",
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
    enabled: module === "courses" && (role === "admin" || role === "teacher"),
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
    } else if (module === "courses") {
      newRow = {
        course: nameInput,
        grade: 10,
        lessons: 1,
        progress: "0%"
      };
    } else if (module === "gradebook") {
      newRow = {
        assignment: nameInput,
        course: "General",
        average: "100%",
        status: "Published"
      };
    } else if (module === "analytics") {
      newRow = {
        student: nameInput,
        attendance: "99%",
        risk: "Low",
        action: "Intervention plan"
      };
    } else if (module === "messages") {
      newRow = {
        subject: nameInput,
        audience: "Class",
        unread: 0,
        status: "Sent"
      };
    } else if (module === "schedule") {
      newRow = {
        period: 1,
        day: "Monday",
        subject: nameInput,
        room: "101",
        teacher: "TBD"
      };
    } else if (module === "tickets") {
      newRow = {
        title: nameInput,
        category: "IT",
        priority: "Medium",
        status: "Open"
      };
    }

    setLocalRows((prev) => [newRow, ...prev]);
    alert(`Successfully added new record: "${nameInput}"!`);
  }

  function handleNotify() {
    alert(`Broadcast notifications sent successfully to all stakeholders for ${page.title}!`);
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
            <h2 className="mt-1 text-2xl font-extrabold text-slate-950">{page.title}</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">{page.description}</p>
            {isFetching ? <p className="mt-2 text-xs font-semibold text-primary">Refreshing live records...</p> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-secondary" onClick={handleNotify}>
              <Send size={16} />
              Notify
            </button>
            <button className="btn-primary" onClick={handleNew}>
              <Plus size={16} />
              New
            </button>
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
  const [selectedGrade, setSelectedGrade] = useState<string>("all");
  const [assigningCourseId, setAssigningCourseId] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState<boolean>(false);

  // Group filter by Grade level for staff
  const filteredCourses =
    role === "student" || role === "parent"
      ? courses
      : selectedGrade === "all"
        ? courses
        : courses.filter((c) => String(c.gradeLevel) === selectedGrade);

  // Group by Subject
  const coursesBySubject: Record<string, Record<string, any>[]> = {};
  for (const course of filteredCourses) {
    const sub = course.subject || "General";
    if (!coursesBySubject[sub]) coursesBySubject[sub] = [];
    coursesBySubject[sub].push(course);
  }

  const subjects = Object.keys(coursesBySubject);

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

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary">LMS Workspace</p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-950">Course & Curriculum Library</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              {role === "student"
                ? "View your assigned subjects, learning progress, dynamic astrophysics metrics, and molecular modules."
                : "Manage syllabus libraries, deploy lessons, and assign courses grade-wise or student-wise."}
            </p>
          </div>
          {(role === "admin" || role === "teacher") && (
            <button className="btn-primary flex items-center gap-2 self-start lg:self-center" onClick={onNew}>
              <Plus size={16} />
              New Course
            </button>
          )}
        </div>
      </Card>

      {/* Grade Level Selector Tabs (Admin/Teacher only) */}
      {(role === "admin" || role === "teacher") && (
        <div className="flex flex-wrap gap-2 rounded-lg bg-slate-100 p-2 border border-slate-200">
          {[
            { id: "all", label: "All Grades" },
            { id: "KG", label: "Kindergarten (KG)" },
            { id: "3", label: "Elementary (Grade 3)" },
            { id: "7", label: "Middle (Grade 7)" },
            { id: "11", label: "High School (Grade 11/12)" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedGrade(tab.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 ${
                selectedGrade === tab.id ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Render Subject Groups */}
      {subjects.length === 0 ? (
        <Card>
          <div className="py-12 text-center">
            <BookOpen className="mx-auto text-slate-300" size={48} />
            <p className="mt-4 text-slate-500 font-medium">No courses are assigned to this grade level.</p>
          </div>
        </Card>
      ) : (
        subjects.map((subject) => (
          <div key={subject} className="space-y-4">
            <h3 className="text-lg font-black text-slate-900 border-l-4 border-primary pl-3 tracking-wide uppercase">
              {subject} Courses
            </h3>
            <div className="grid gap-6 md:grid-cols-2">
              {coursesBySubject[subject].map((course) => {
                const colorScheme =
                  subject.toLowerCase() === "mathematics"
                    ? "from-purple-500 to-indigo-600 border-purple-100"
                    : "from-emerald-500 to-teal-600 border-emerald-100";

                const enrolledCount = Array.isArray(course.enrolledStudents) ? course.enrolledStudents.length : 0;

                return (
                  <div
                    key={course._id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-soft transition-all duration-300 hover:shadow-medium"
                  >
                    {/* Glowing Header Cover */}
                    <div className={`bg-gradient-to-r ${colorScheme} p-6 text-white`}>
                      <div className="flex items-start justify-between">
                        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold tracking-wider uppercase backdrop-blur-md">
                          Grade {course.gradeLevel}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-semibold bg-white/10 px-2.5 py-1 rounded backdrop-blur-sm">
                          <Award size={14} />
                          Skill Focus: {course.skill}
                        </span>
                      </div>
                      <h4 className="mt-4 text-xl font-black tracking-tight">{course.title}</h4>
                      <p className="mt-2 text-xs text-white/90 leading-relaxed max-w-md font-medium">
                        {course.description || "Core curricular material, assignments, and learning resources."}
                      </p>
                    </div>

                    {/* Syllabus Detail Info */}
                    <div className="p-6 space-y-4">
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Chapters & Units</p>
                        {Array.isArray(course.units) && course.units.length > 0 ? (
                          <div className="space-y-2">
                            {course.units.map((unit: any, idx: number) => (
                              <div key={idx} className="rounded bg-slate-50 p-3 text-sm border border-slate-100">
                                <div className="flex justify-between font-semibold text-slate-800">
                                  <span>
                                    {idx + 1}. {unit.title}
                                  </span>
                                  <span className="text-xs text-slate-500 font-medium">
                                    {unit.lessons?.length || 0} modules
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-slate-500">{unit.description}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 font-medium">No chapters published yet.</p>
                        )}
                      </div>

                      {/* Enrollment status */}
                      {(role === "admin" || role === "teacher") && (
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 border-t border-slate-100 pt-3">
                          <span className="flex items-center gap-1.5">
                            <Users size={15} className="text-slate-400" />
                            {enrolledCount} {enrolledCount === 1 ? "student" : "students"} assigned
                          </span>
                        </div>
                      )}

                      {/* Course Deployment Controls (Staff-only) */}
                      {(role === "admin" || role === "teacher") && (
                        <div className="border-t border-slate-100 pt-4 space-y-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAssignGrade(course._id, course.gradeLevel)}
                              disabled={isAssigning}
                              className="flex-1 py-2 text-xs font-bold text-primary border border-primary/20 rounded hover:bg-primary/5 transition duration-200"
                            >
                              Assign to Grade {course.gradeLevel}
                            </button>
                            <button
                              onClick={() => setAssigningCourseId(assigningCourseId === course._id ? null : course._id)}
                              disabled={isAssigning}
                              className="flex-1 py-2 text-xs font-bold text-white bg-slate-900 rounded hover:bg-slate-850 transition duration-250"
                            >
                              Individual Assign
                            </button>
                          </div>

                          {assigningCourseId === course._id && (
                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 space-y-2">
                              <p className="text-xs font-bold text-slate-700">Select Student</p>
                              <div className="flex gap-2">
                                <select
                                  value={selectedStudentId}
                                  onChange={(e) => setSelectedStudentId(e.target.value)}
                                  className="flex-1 text-xs border border-slate-300 rounded p-1.5 bg-white text-slate-700 focus:outline-none"
                                >
                                  <option value="">-- Choose Student --</option>
                                  {students?.map((s) => (
                                    <option key={s._id} value={s._id}>
                                      {s.studentId} - {s.userId?.name || "Student"} (Grade {s.gradeLevel})
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => handleAssignStudent(course._id)}
                                  disabled={isAssigning}
                                  className="px-3 text-xs font-bold text-white bg-primary rounded hover:bg-primary-dark transition duration-200"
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
