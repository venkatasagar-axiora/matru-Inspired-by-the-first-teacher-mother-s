import { useState, useEffect } from "react";
import { Plus, Send } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { listResource } from "../api/client";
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
  const { data, isFetching } = useQuery({
    queryKey: ["resource", resource],
    queryFn: () => listResource<Record<string, unknown>>(resource!),
    enabled: Boolean(resource),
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
