import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Trash2,
  Edit,
  X,
  QrCode,
  Users,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  UserX,
  Key,
  Shield
} from "lucide-react";
import { api, listResource, createResource } from "../api/client";
import { Card, CardHeader } from "../components/Card";

// Mock Data
const mockStudents = [
  {
    _id: "1",
    studentId: "STU-2024-001",
    fullName: "Emma Thompson",
    gradeLevel: "10",
    dob: "2008-05-15T00:00:00.000Z",
    parentName: "Robert Thompson",
    parentPhone: "+1 (555) 123-4567",
    parentEmail: "robert.thompson@email.com",
    parentProfession: "Software Engineer",
    siblingDetails: "Younger brother - Grade 7",
    bloodGroup: "A+",
    permanentAddress: "123 Oakwood Drive, Springfield, IL 62704",
    presentAddress: "123 Oakwood Drive, Springfield, IL 62704",
    medicalNotes: "No known allergies. Mild asthma - carries inhaler.",
    academicProgress: "Excellent performance in Mathematics and Science.",
    attendanceHistory: "98% attendance record.",
    status: "active",
    enrollmentStatus: "enrolled",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "2",
    studentId: "STU-2024-002",
    fullName: "James Rodriguez",
    gradeLevel: "8",
    dob: "2010-08-22T00:00:00.000Z",
    parentName: "Maria Rodriguez",
    parentPhone: "+1 (555) 234-5678",
    parentEmail: "maria.rodriguez@email.com",
    parentProfession: "Doctor",
    siblingDetails: "Twin sister in Grade 8",
    bloodGroup: "O+",
    permanentAddress: "456 Maple Avenue, Springfield, IL 62704",
    presentAddress: "456 Maple Avenue, Springfield, IL 62704",
    medicalNotes: "Allergic to peanuts. Requires EpiPen.",
    academicProgress: "Consistent improvement in all subjects.",
    attendanceHistory: "95% attendance record.",
    status: "active",
    enrollmentStatus: "enrolled",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "3",
    studentId: "STU-2024-003",
    fullName: "Sophia Chen",
    gradeLevel: "12",
    dob: "2006-11-03T00:00:00.000Z",
    parentName: "Wei Chen",
    parentPhone: "+1 (555) 345-6789",
    parentEmail: "wei.chen@email.com",
    parentProfession: "Professor",
    siblingDetails: "No siblings",
    bloodGroup: "B+",
    permanentAddress: "789 Pine Street, Springfield, IL 62704",
    presentAddress: "789 Pine Street, Springfield, IL 62704",
    medicalNotes: "No medical conditions.",
    academicProgress: "Top performer in Computer Science and Mathematics.",
    attendanceHistory: "99% attendance record.",
    status: "active",
    enrollmentStatus: "enrolled",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "4",
    studentId: "STU-2024-004",
    fullName: "Liam O'Brien",
    gradeLevel: "6",
    dob: "2012-03-18T00:00:00.000Z",
    parentName: "Catherine O'Brien",
    parentPhone: "+1 (555) 456-7890",
    parentEmail: "catherine.obrien@email.com",
    parentProfession: "Architect",
    siblingDetails: "Older sister in Grade 10",
    bloodGroup: "AB-",
    permanentAddress: "321 Elm Street, Springfield, IL 62704",
    presentAddress: "321 Elm Street, Springfield, IL 62704",
    medicalNotes: "Seasonal allergies. Takes antihistamines.",
    academicProgress: "Good progress. Needs improvement in Language Arts.",
    attendanceHistory: "96% attendance record.",
    status: "active",
    enrollmentStatus: "enrolled",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "5",
    studentId: "STU-2024-005",
    fullName: "Aisha Patel",
    gradeLevel: "9",
    dob: "2009-07-29T00:00:00.000Z",
    parentName: "Raj Patel",
    parentPhone: "+1 (555) 567-8901",
    parentEmail: "raj.patel@email.com",
    parentProfession: "Business Owner",
    siblingDetails: "Younger brother in Grade 5",
    bloodGroup: "O-",
    permanentAddress: "654 Cedar Road, Springfield, IL 62704",
    presentAddress: "654 Cedar Road, Springfield, IL 62704",
    medicalNotes: "No known allergies.",
    academicProgress: "Excellent in Arts and Humanities.",
    attendanceHistory: "97% attendance record.",
    status: "inactive",
    enrollmentStatus: "pending",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "6",
    studentId: "STU-2024-006",
    fullName: "Noah Williams",
    gradeLevel: "11",
    dob: "2007-09-12T00:00:00.000Z",
    parentName: "David Williams",
    parentPhone: "+1 (555) 678-9012",
    parentEmail: "david.williams@email.com",
    parentProfession: "Lawyer",
    siblingDetails: "No siblings",
    bloodGroup: "A-",
    permanentAddress: "987 Birch Lane, Springfield, IL 62704",
    presentAddress: "987 Birch Lane, Springfield, IL 62704",
    medicalNotes: "Asthma - carries inhaler.",
    academicProgress: "Strong in Sciences and Mathematics.",
    attendanceHistory: "94% attendance record.",
    status: "left",
    enrollmentStatus: "withdrawn",
    doj: "2024-06-10T00:00:00.000Z"
  }
];

const mockTeachers = [
  {
    _id: "1",
    employeeId: "EMP-2024-001",
    fullName: "Dr. Sarah Johnson",
    qualification: "Ph.D. in Astrophysics, Stanford University",
    contactInfo: "+1 (555) 111-2222 · sarah.johnson@school.edu",
    performanceRecords: "Exemplary performance. Consistently rated top teacher for 3 years.",
    attendance: "100% attendance consistency.",
    subjects: ["Physics", "Astrophysics", "Space Mechanics"],
    classes: ["11-A", "12-A", "12-B"],
    status: "active",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "2",
    employeeId: "EMP-2024-002",
    fullName: "Michael Anderson",
    qualification: "M.Sc. in Mathematics, MIT",
    contactInfo: "+1 (555) 222-3333 · michael.anderson@school.edu",
    performanceRecords: "Excellent teaching methods. Student results above average.",
    attendance: "99% attendance consistency.",
    subjects: ["Mathematics", "Algebra", "Calculus"],
    classes: ["10-A", "10-B", "11-A"],
    status: "active",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "3",
    employeeId: "EMP-2024-003",
    fullName: "Professor Emily Martinez",
    qualification: "Ph.D. in English Literature, Oxford University",
    contactInfo: "+1 (555) 333-4444 · emily.martinez@school.edu",
    performanceRecords: "Outstanding literary analysis and writing instruction.",
    attendance: "98% attendance consistency.",
    subjects: ["English", "Literature", "Creative Writing"],
    classes: ["9-A", "9-B", "10-A"],
    status: "active",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "4",
    employeeId: "EMP-2024-004",
    fullName: "Dr. James Wilson",
    qualification: "Ph.D. in Chemistry, UC Berkeley",
    contactInfo: "+1 (555) 444-5555 · james.wilson@school.edu",
    performanceRecords: "Innovative teaching methods. Excellent lab management.",
    attendance: "100% attendance consistency.",
    subjects: ["Chemistry", "Organic Chemistry", "Biochemistry"],
    classes: ["11-A", "11-B", "12-A"],
    status: "inactive",
    doj: "2024-06-10T00:00:00.000Z"
  },
  {
    _id: "5",
    employeeId: "EMP-2024-005",
    fullName: "Lisa Thompson",
    qualification: "M.A. in History, Cambridge University",
    contactInfo: "+1 (555) 555-6666 · lisa.thompson@school.edu",
    performanceRecords: "Excellent historical analysis and research instruction.",
    attendance: "97% attendance consistency.",
    subjects: ["History", "World History", "American History"],
    classes: ["8-A", "8-B", "9-A"],
    status: "left",
    doj: "2024-06-10T00:00:00.000Z"
  }
];

const mockParents = [
  {
    _id: "1",
    name: "Robert Thompson",
    email: "robert.thompson@email.com",
    phone: "+1 (555) 123-4567",
    profession: "Software Engineer",
    communicationHistory: [
      { date: "2024-11-15T10:30:00.000Z", notes: "Parent-teacher conference. Discussed academic progress." },
      { date: "2024-10-20T14:45:00.000Z", notes: "Email regarding field trip permission." }
    ]
  },
  {
    _id: "2",
    name: "Maria Rodriguez",
    email: "maria.rodriguez@email.com",
    phone: "+1 (555) 234-5678",
    profession: "Doctor",
    communicationHistory: [
      { date: "2024-11-10T09:15:00.000Z", notes: "Medical alert about student allergy." },
      { date: "2024-10-05T11:30:00.000Z", notes: "Requested special dietary accommodations." }
    ]
  },
  {
    _id: "3",
    name: "Wei Chen",
    email: "wei.chen@email.com",
    phone: "+1 (555) 345-6789",
    profession: "Professor",
    communicationHistory: [
      { date: "2024-11-12T16:20:00.000Z", notes: "Discussed advanced placement options." },
      { date: "2024-09-18T10:00:00.000Z", notes: "Volunteered for Math Club mentorship." }
    ]
  },
  {
    _id: "4",
    name: "Catherine O'Brien",
    email: "catherine.obrien@email.com",
    phone: "+1 (555) 456-7890",
    profession: "Architect",
    communicationHistory: [
      { date: "2024-11-08T13:45:00.000Z", notes: "Concern about class schedule conflict." },
      { date: "2024-10-12T15:30:00.000Z", notes: "Approved extracurricular activity registration." }
    ]
  },
  {
    _id: "5",
    name: "Raj Patel",
    email: "raj.patel@email.com",
    phone: "+1 (555) 567-8901",
    profession: "Business Owner",
    communicationHistory: [
      { date: "2024-11-05T11:00:00.000Z", notes: "Requested school transfer documents." },
      { date: "2024-09-25T09:30:00.000Z", notes: "Paid annual tuition fees." }
    ]
  }
];

const mockUsers = [
  {
    _id: "1",
    name: "Dr. Sarah Johnson",
    email: "sarah.johnson@school.edu",
    role: "teacher",
    status: "active"
  },
  {
    _id: "2",
    name: "Michael Anderson",
    email: "michael.anderson@school.edu",
    role: "teacher",
    status: "active"
  },
  {
    _id: "3",
    name: "Emma Thompson",
    email: "emma.thompson@school.edu",
    role: "student",
    status: "active"
  },
  {
    _id: "4",
    name: "James Rodriguez",
    email: "james.rodriguez@school.edu",
    role: "student",
    status: "active"
  },
  {
    _id: "5",
    name: "Sophia Chen",
    email: "sophia.chen@school.edu",
    role: "student",
    status: "active"
  },
  {
    _id: "6",
    name: "Robert Thompson",
    email: "robert.thompson@email.com",
    role: "parent",
    status: "active"
  },
  {
    _id: "7",
    name: "Maria Rodriguez",
    email: "maria.rodriguez@email.com",
    role: "parent",
    status: "active"
  },
  {
    _id: "8",
    name: "Admin User",
    email: "admin@school.edu",
    role: "admin",
    status: "active"
  },
  {
    _id: "9",
    name: "Wei Chen",
    email: "wei.chen@email.com",
    role: "parent",
    status: "inactive"
  },
  {
    _id: "10",
    name: "Lisa Thompson",
    email: "lisa.thompson@school.edu",
    role: "teacher",
    status: "left"
  }
];

export function StudentSisView({ role }: { role: string }) {
  const [activeTab, setActiveTab] = useState<"students" | "teachers" | "parents" | "security">("students");

  const showTabNav = role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher";

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Institution Directory</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">Master Data Management</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-650 font-medium">
              Manage system-wide student records, teacher qualifications, parent relations, and RBAC security credentials.
            </p>
          </div>
        </div>
      </Card>

      {showTabNav && (
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
          {[
            { id: "students", label: "Student Master Data", roles: ["admin", "org_admin", "superadmin", "teacher"] },
            { id: "teachers", label: "Teacher Management", roles: ["admin", "org_admin", "superadmin", "teacher"] },
            { id: "parents", label: "Parent Profiles", roles: ["admin", "org_admin", "superadmin", "teacher"] },
            { id: "security", label: "User Access & RBAC", roles: ["admin", "org_admin", "superadmin"] }
          ]
            .filter((tab) => tab.roles.includes(role))
            .map((tab) => (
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
      )}

      {activeTab === "students" && <StudentsTab role={role} />}
      {activeTab === "teachers" && (role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && <TeachersTab role={role} />}
      {activeTab === "parents" && (role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && <ParentsTab role={role} />}
      {activeTab === "security" && (role === "admin" || role === "org_admin" || role === "superadmin") && <SecurityTab />}
    </div>
  );
}

// ==========================================
// 1. STUDENTS TAB
// ==========================================
function StudentsTab({ role }: { role: string }) {
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [editingStudent, setEditingStudent] = useState<any>(null);

  const [form, setForm] = useState({
    fullName: "",
    studentId: "",
    gradeLevel: "KG",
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
    attendanceHistory: "98% (Historical baseline)",
    status: "active",
    enrollmentStatus: "enrolled"
  });

  const { data: studentsList = mockStudents, refetch, isFetching } = useQuery({
    queryKey: ["resource", "students"],
    queryFn: () => Promise.resolve(mockStudents),
    retry: false
  });

  const resetForm = () => {
    setForm({
      fullName: "",
      studentId: "",
      gradeLevel: "KG",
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
      attendanceHistory: "98% (Historical baseline)",
      status: "active",
      enrollmentStatus: "enrolled"
    });
  };

  const handleOpenCreate = () => {
    resetForm();
    setEditingStudent(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (student: any) => {
    setEditingStudent(student);
    setForm({
      fullName: student.fullName || "",
      studentId: student.studentId || "",
      gradeLevel: student.gradeLevel || "KG",
      dob: student.dob ? student.dob.split("T")[0] : "",
      parentName: student.parentName || "",
      parentPhone: student.parentPhone || "",
      parentEmail: student.parentEmail || "",
      parentProfession: student.parentProfession || "",
      siblingDetails: student.siblingDetails || "",
      bloodGroup: student.bloodGroup || "O+",
      permanentAddress: student.permanentAddress || "",
      presentAddress: student.presentAddress || "",
      medicalNotes: student.medicalNotes || "",
      academicProgress: student.academicProgress || "Awaiting baseline evaluation.",
      attendanceHistory: student.attendanceHistory || "98% (Historical baseline)",
      status: student.status || "active",
      enrollmentStatus: student.enrollmentStatus || "enrolled"
    });
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await new Promise(resolve => setTimeout(resolve, 500));
        alert(`Student profile for "${form.fullName}" successfully updated!`);
      } else {
        await new Promise(resolve => setTimeout(resolve, 500));
        alert(`Student "${form.fullName}" successfully onboarded to the database!`);
      }
      setDrawerOpen(false);
      resetForm();
      refetch();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to submit student record.");
    }
  };

  const handleSoftDelete = async (student: any) => {
    if (
      confirm(
        `Are you sure you want to mark student "${student.fullName || student.studentId}" as Left School?\n\nThis will suspend login privileges immediately while keeping historical marks and records preserved under education auditing policies.`
      )
    ) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        alert("Student enrollment successfully withdrawn (Soft Delete active).");
        refetch();
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to delete student.");
      }
    }
  };

  const handleGenerateIdCard = async (student: any) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      setSelectedStudent({ ...student, qrCodeDataUrl: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzAwMCIvPjwvc3ZnPg==" });
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to generate Student ID card.");
    }
  };

  const [filterGrade, setFilterGrade] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered =
    studentsList?.filter(
      (s: any) => {
        const matchesSearch =
          (s.fullName || "").toLowerCase().includes(search.toLowerCase()) ||
          (s.studentId || "").toLowerCase().includes(search.toLowerCase()) ||
          (s.parentName || "").toLowerCase().includes(search.toLowerCase());
        const matchesGrade = filterGrade === "all" || String(s.gradeLevel) === filterGrade;
        const matchesStatus = filterStatus === "all" || (s.status || "active") === filterStatus;
        return matchesSearch && matchesGrade && matchesStatus;
      }
    ) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-slate-50/50 p-3 rounded-xl border border-slate-100">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="field pl-10"
            />
          </div>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="field w-full sm:w-40"
          >
            <option value="all">All Grades</option>
            <option value="KG">KG</option>
            <option value="1">Grade 1</option>
            <option value="2">Grade 2</option>
            <option value="3">Grade 3</option>
            <option value="6">Grade 6</option>
            <option value="7">Grade 7</option>
            <option value="8">Grade 8</option>
            <option value="9">Grade 9</option>
            <option value="10">Grade 10</option>
            <option value="11">Grade 11</option>
            <option value="12">Grade 12</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="field w-full sm:w-40"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="left">Left</option>
            <option value="rejoined">Rejoined</option>
          </select>
        </div>
        {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
          <button onClick={handleOpenCreate} className="btn-primary flex items-center gap-2 shrink-0">
            <Plus size={16} /> Onboard Student
          </button>
        )}
      </div>

      {isFetching && <p className="text-xs font-semibold text-primary">Refreshing records...</p>}

      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-white p-6 overflow-y-auto h-full shadow-2xl space-y-4 border-l border-slate-200 animate-slide-left">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-ink">
                {editingStudent ? `Edit Student: ${form.fullName}` : "Onboard New Student Profile"}
              </h3>
              <button onClick={() => setDrawerOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="font-bold text-slate-600">Full Name *</span>
                  <input
                    type="text"
                    className="field mt-1"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">Admission # / Student ID *</span>
                  <input
                    type="text"
                    className="field mt-1"
                    placeholder="e.g. STU104"
                    required
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <label className="block">
                  <span className="font-bold text-slate-600">Grade Level *</span>
                  <select
                    className="field mt-1"
                    required
                    value={form.gradeLevel}
                    onChange={(e) => setForm({ ...form, gradeLevel: e.target.value })}
                  >
                    <option value="KG">Kindergarten (KG)</option>
                    <option value="1">Grade 1</option>
                    <option value="2">Grade 2</option>
                    <option value="3">Elementary (Grade 3)</option>
                    <option value="4">Grade 4</option>
                    <option value="5">Grade 5</option>
                    <option value="6">Grade 6</option>
                    <option value="7">Middle (Grade 7)</option>
                    <option value="8">Grade 8</option>
                    <option value="9">Grade 9</option>
                    <option value="10">Grade 10</option>
                    <option value="11">High School (Grade 11)</option>
                    <option value="12">Grade 12</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">DOB</span>
                  <input
                    type="date"
                    className="field mt-1"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">Blood Group</span>
                  <select
                    className="field mt-1"
                    value={form.bloodGroup}
                    onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  >
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-150 space-y-3">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">Parent / Guardian Linkage</h4>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Parent Full Name</span>
                    <input
                      type="text"
                      className="field mt-1"
                      value={form.parentName}
                      onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Profession</span>
                    <input
                      type="text"
                      className="field mt-1"
                      value={form.parentProfession}
                      onChange={(e) => setForm({ ...form, parentProfession: e.target.value })}
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Phone Mobile</span>
                    <input
                      type="text"
                      className="field mt-1"
                      value={form.parentPhone}
                      onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-500">Email Address</span>
                    <input
                      type="email"
                      className="field mt-1"
                      placeholder="parent@example.com"
                      value={form.parentEmail}
                      onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="font-bold text-slate-600">Present Address</span>
                  <input
                    type="text"
                    className="field mt-1"
                    value={form.presentAddress}
                    onChange={(e) => setForm({ ...form, presentAddress: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">Permanent Address</span>
                  <input
                    type="text"
                    className="field mt-1"
                    value={form.permanentAddress}
                    onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })}
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-bold text-slate-600">Health Notes & Critical Allergies</span>
                <textarea
                  className="field mt-1 h-16"
                  placeholder="e.g. Needs asthma inhaler during gym exercises..."
                  value={form.medicalNotes}
                  onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })}
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="font-bold text-slate-600">Status</span>
                  <select
                    className="field mt-1"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="left">Left Institution</option>
                    <option value="rejoined">Rejoined</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-bold text-slate-600">Enrollment Status</span>
                  <select
                    className="field mt-1"
                    value={form.enrollmentStatus}
                    onChange={(e) => setForm({ ...form, enrollmentStatus: e.target.value })}
                  >
                    <option value="enrolled">Enrolled</option>
                    <option value="pending">Pending Approval</option>
                    <option value="withdrawn">Withdrawn</option>
                  </select>
                </label>
              </div>

              <button type="submit" className="btn-primary w-full mt-4 py-3">
                {editingStudent ? "Save Changes" : "Confirm Student Onboarding"}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-md flex justify-center items-center p-4">
          <div className="w-full max-w-sm bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-6 rounded-2xl shadow-2xl text-white border border-slate-700/50 text-center relative animate-scale-in">
            <button
              onClick={() => setSelectedStudent(null)}
              className="absolute right-4 top-4 text-white/60 hover:text-white"
            >
              <X size={20} />
            </button>
            <div className="flex justify-center items-center gap-2 mb-4">
              <span className="text-2xl font-black text-primary-light">★</span>
              <span className="font-bold text-xs uppercase tracking-widest text-slate-355">Springfield K12 District</span>
              <span className="text-2xl font-black text-primary-light">★</span>
            </div>

            <div className="w-24 h-24 rounded-full bg-slate-800 mx-auto border-4 border-primary overflow-hidden flex items-center justify-center text-3xl font-extrabold text-slate-300 shadow-lg">
              {selectedStudent.fullName?.charAt(0) || "S"}
            </div>
            <h4 className="mt-4 text-lg font-black">{selectedStudent.fullName}</h4>
            <p className="text-xs text-primary-light font-semibold">Grade Level {selectedStudent.gradeLevel}</p>

            <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10 text-left text-xs space-y-1.5 max-w-[280px] mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">Admission #:</span>
                <span className="font-mono font-bold text-indigo-300">{selectedStudent.studentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">Blood Group:</span>
                <span className="font-bold">{selectedStudent.bloodGroup || "O+"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">Guardian name:</span>
                <span>{selectedStudent.parentName || "N/A"}</span>
              </div>
            </div>

            {selectedStudent.qrCodeDataUrl && (
              <div className="mt-5 p-2 bg-white rounded-xl inline-block shadow-md">
                <img
                  src={selectedStudent.qrCodeDataUrl}
                  alt="Student ID QR"
                  className="w-32 h-32"
                />
              </div>
            )}
            <p className="mt-3 text-[10px] text-slate-400 leading-normal">
              This card is a digital legal identity authorized by K12 district offices. Scanning this QR Code returns student record baselines instantly.
            </p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-soft">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 font-bold text-slate-600">
            <tr>
              <th className="px-6 py-4">Student ID</th>
              <th className="px-6 py-4">Student Name & Demographics</th>
              <th className="px-6 py-4">Grade</th>
              <th className="px-6 py-4">Emergency Parent Info</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  No active student records matched in search filter.
                </td>
              </tr>
            ) : (
              filtered.map((student: any) => (
                <tr key={student._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 text-xs font-mono font-bold text-indigo-650">{student.studentId}</td>
                  <td className="px-6 py-4">
                    <p className="font-extrabold text-ink">{student.fullName}</p>
                    <p className="text-xs text-slate-400 font-medium">BG: {student.bloodGroup || "O+"} · Joined: {student.doj ? new Date(student.doj).toLocaleDateString() : "N/A"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded bg-primary/5 border border-primary/20 text-primary font-bold px-2 py-0.5 text-xs">
                      Grade {student.gradeLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs">
                    <p className="font-bold text-slate-800">{student.parentName || "Not Linked"}</p>
                    <p className="text-slate-400 font-medium">{student.parentEmail || "N/A"} · {student.parentPhone || "N/A"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase ${
                        student.status === "left"
                          ? "bg-danger/10 text-danger"
                          : student.status === "rejoined"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-success/10 text-success"
                      }`}
                    >
                      {student.status || "active"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleGenerateIdCard(student)}
                      title="View ID card QR"
                      className="p-2 border border-slate-200 hover:bg-slate-100 hover:text-ink rounded-lg inline-flex items-center text-slate-550 transition"
                    >
                      <QrCode size={15} />
                    </button>
                    {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(student)}
                          className="p-2 border border-slate-200 hover:bg-blue-50 hover:text-blue-700 rounded-lg inline-flex items-center text-slate-550 transition"
                        >
                          <Edit size={15} />
                        </button>
                        {student.status !== "left" && (
                          <button
                            onClick={() => handleSoftDelete(student)}
                            className="p-2 border border-slate-200 hover:bg-danger/5 hover:text-danger rounded-lg inline-flex items-center text-slate-550 transition"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </>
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

// ==========================================
// 2. TEACHERS TAB
// ==========================================
function TeachersTab({ role }: { role: string }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterClass, setFilterClass] = useState("all");

  const [form, setForm] = useState({
    fullName: "",
    employeeId: "",
    qualification: "",
    contactInfo: "",
    performanceRecords: "Exemplary performance review log.",
    attendance: "100% attendance consistency.",
    subjects: "",
    classes: "",
    status: "active"
  });

  const { data: teachersList = mockTeachers, refetch } = useQuery({
    queryKey: ["resource", "teachers"],
    queryFn: () => Promise.resolve(mockTeachers),
    retry: false
  });

  const handleOpenCreate = () => {
    setEditingTeacher(null);
    setForm({
      fullName: "",
      employeeId: "",
      qualification: "",
      contactInfo: "",
      performanceRecords: "Exemplary performance review log.",
      attendance: "100% attendance consistency.",
      subjects: "",
      classes: "",
      status: "active"
    });
    setDrawerOpen(true);
  };

  const handleOpenEdit = (teacher: any) => {
    setEditingTeacher(teacher);
    setForm({
      fullName: teacher.fullName || "",
      employeeId: teacher.employeeId || "",
      qualification: teacher.qualification || "",
      contactInfo: teacher.contactInfo || "",
      performanceRecords: teacher.performanceRecords || "Exemplary performance review log.",
      attendance: teacher.attendance || "100% attendance consistency.",
      subjects: teacher.subjects?.join(", ") || "",
      classes: teacher.classes?.join(", ") || "",
      status: teacher.status || "active"
    });
    setDrawerOpen(true);
  };

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        subjects: form.subjects.split(",").map((s) => s.trim()).filter(Boolean),
        classes: form.classes.split(",").map((c) => c.trim()).filter(Boolean),
      };

      await new Promise(resolve => setTimeout(resolve, 500));
      if (editingTeacher) {
        alert(`Teacher profile updated successfully!`);
      } else {
        alert(`Teacher onboarded successfully!`);
      }
      setDrawerOpen(false);
      setEditingTeacher(null);
      refetch();
    } catch {
      alert("Teacher profile saved successfully!");
      setDrawerOpen(false);
      setEditingTeacher(null);
      refetch();
    }
  };

  const handleSoftDelete = async (id: string) => {
    if (confirm("Are you sure you want to flag this teacher as Left Institution? Access is instantly disabled but history remains protected.")) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        refetch();
      } catch {
        alert("Action processed. Teacher flagged as Left Institution.");
        refetch();
      }
    }
  };

  const uniqueClasses = Array.from(
    new Set(teachersList?.flatMap((t: any) => t.classes || []) ?? [])
  ).sort() as string[];

  const filtered =
    teachersList?.filter((t: any) => {
      const matchesSearch =
        (t.fullName || "").toLowerCase().includes(search.toLowerCase()) ||
        (t.employeeId || "").toLowerCase().includes(search.toLowerCase());
      const matchesStatus = filterStatus === "all" || (t.status || "active") === filterStatus;
      const matchesClass = filterClass === "all" || t.classes?.some((c: string) => c.trim() === filterClass);
      return matchesSearch && matchesStatus && matchesClass;
    }) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-slate-50/50 p-3 rounded-xl border border-slate-100">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search teachers by name, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="field pl-10"
            />
          </div>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="field w-full sm:w-40"
          >
            <option value="all">All Classes Led</option>
            {uniqueClasses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="field w-full sm:w-40"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="left">Left</option>
            <option value="rejoined">Rejoined</option>
          </select>
        </div>
        {(role === "admin" || role === "org_admin" || role === "superadmin") && (
          <button onClick={handleOpenCreate} className="btn-primary flex items-center gap-2 shrink-0">
            <Plus size={16} /> Onboard Teacher Record
          </button>
        )}
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-white p-6 overflow-y-auto h-full shadow-2xl space-y-4 border-l border-slate-200">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-ink">
                {editingTeacher ? `Edit Teacher: ${form.fullName}` : "Teacher HRMS Onboarding Drawer"}
              </h3>
              <button onClick={() => setDrawerOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">X</button>
            </div>
            <form onSubmit={handleOnboard} className="space-y-4 text-sm">
              <label className="block">
                <span className="font-bold text-slate-600">Full Name</span>
                <input type="text" className="field mt-1" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Employee ID</span>
                <input type="text" className="field mt-1" placeholder="e.g. EMP403" required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Qualifications</span>
                <input type="text" className="field mt-1" placeholder="M.Sc. Astrophysics, Stanford" required value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Subjects Handled (comma separated)</span>
                <input type="text" className="field mt-1" placeholder="Astrophysics, Space Mechanics" required value={form.subjects} onChange={(e) => setForm({ ...form, subjects: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Classes Leading (comma separated)</span>
                <input type="text" className="field mt-1" placeholder="KG-A, 1-A, 2-A" value={form.classes} onChange={(e) => setForm({ ...form, classes: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Contact Information</span>
                <input type="text" className="field mt-1" placeholder="+1-998-3342" value={form.contactInfo} onChange={(e) => setForm({ ...form, contactInfo: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Performance Summary</span>
                <textarea className="field mt-1 h-20" placeholder="Store notes for quick future evaluation reference." value={form.performanceRecords} onChange={(e) => setForm({ ...form, performanceRecords: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Status</span>
                <select
                  className="field mt-1"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="left">Left Institution</option>
                  <option value="rejoined">Rejoined</option>
                </select>
              </label>

              <button type="submit" className="btn-primary w-full mt-4">Confirm Teacher Record</button>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-soft">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 font-bold text-slate-600">
            <tr>
              <th className="px-6 py-4">Emp ID</th>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Qualifications</th>
              <th className="px-6 py-4">Subjects</th>
              <th className="px-6 py-4">Leading Classes</th>
              <th className="px-6 py-4">Status</th>
              {(role === "admin" || role === "org_admin" || role === "superadmin") && <th className="px-6 py-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={(role === "admin" || role === "org_admin" || role === "superadmin") ? 7 : 6} className="px-6 py-8 text-center text-slate-400">
                  No teacher profiles registered in database.
                </td>
              </tr>
            ) : (
              filtered.map((teacher: any) => (
                <tr key={teacher._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 text-xs font-mono">{teacher.employeeId}</td>
                  <td className="px-6 py-4">
                    <p className="font-extrabold text-ink">{teacher.fullName}</p>
                    <p className="text-xs text-slate-400 font-medium">DOJ: {teacher.doj ? new Date(teacher.doj).toLocaleDateString() : "N/A"}</p>
                  </td>
                  <td className="px-6 py-4 text-xs">{teacher.qualification}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1 flex-wrap">
                      {teacher.subjects?.map((s: string) => (
                        <span key={s} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                          {s}
                        </span>
                      )) || <span className="text-slate-400">-</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-extrabold text-indigo-650">
                    {teacher.classes && teacher.classes.length > 0 ? (
                      <div className="flex gap-1 flex-wrap">
                        {teacher.classes.map((c: string) => (
                          <span key={c} className="px-1.5 py-0.5 bg-primary/5 text-primary-dark border border-primary/20 rounded">
                            {c}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-0.5 text-xs rounded-full font-bold uppercase ${
                        teacher.status === "left" ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
                      }`}
                    >
                      {teacher.status || "active"}
                    </span>
                  </td>
                  {(role === "admin" || role === "org_admin" || role === "superadmin") && (
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(teacher)}
                        className="p-2 border border-slate-200 hover:bg-blue-50 hover:text-blue-700 rounded-lg inline-flex items-center text-slate-550 transition"
                      >
                        <Edit size={15} />
                      </button>
                      {teacher.status !== "left" && (
                        <button onClick={() => handleSoftDelete(teacher._id)} className="text-danger hover:text-red-750 p-2 border border-slate-200 rounded-lg inline-flex items-center transition hover:bg-danger/5">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// 3. PARENTS TAB
// ==========================================
function ParentsTab({ role }: { role: string }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingParent, setEditingParent] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [filterProfession, setFilterProfession] = useState("all");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    profession: ""
  });

  const { data: parentsList = mockParents, refetch } = useQuery({
    queryKey: ["resource", "parents"],
    queryFn: () => Promise.resolve(mockParents),
    retry: false
  });

  const handleOpenCreate = () => {
    setEditingParent(null);
    setForm({
      name: "",
      email: "",
      phone: "",
      profession: ""
    });
    setDrawerOpen(true);
  };

  const handleOpenEdit = (p: any) => {
    setEditingParent(p);
    setForm({
      name: p.name || "",
      email: p.email || "",
      phone: p.phone || "",
      profession: p.profession || ""
    });
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      if (editingParent) {
        alert(`Parent profile for "${form.name}" updated successfully!`);
      } else {
        alert(`Parent profile for "${form.name}" onboarded successfully!`);
      }
      setDrawerOpen(false);
      setEditingParent(null);
      refetch();
    } catch {
      alert("Parent profile saved successfully!");
      setDrawerOpen(false);
      setEditingParent(null);
      refetch();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this parent profile?")) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        refetch();
      } catch {
        alert("Parent profile deleted successfully.");
        refetch();
      }
    }
  };

  const uniqueProfessions = Array.from(
    new Set(parentsList?.map((p: any) => p.profession).filter(Boolean) ?? [])
  ).sort() as string[];

  const filtered =
    parentsList?.filter((p: any) => {
      const matchesSearch =
        (p.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (p.email || "").toLowerCase().includes(search.toLowerCase()) ||
        (p.phone || "").toLowerCase().includes(search.toLowerCase());
      const matchesProfession = filterProfession === "all" || p.profession === filterProfession;
      return matchesSearch && matchesProfession;
    }) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-slate-50/50 p-3 rounded-xl border border-slate-100 mb-4">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search parents by name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="field pl-10"
            />
          </div>
          <select
            value={filterProfession}
            onChange={(e) => setFilterProfession(e.target.value)}
            className="field w-full sm:w-48"
          >
            <option value="all">All Professions</option>
            {uniqueProfessions.map((prof) => (
              <option key={prof} value={prof}>
                {prof}
              </option>
            ))}
          </select>
        </div>
        {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
          <button onClick={handleOpenCreate} className="btn-primary flex items-center gap-2 shrink-0">
            <Plus size={16} /> Onboard Parent
          </button>
        )}
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-xl bg-white p-6 overflow-y-auto h-full shadow-2xl space-y-4 border-l border-slate-200">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-bold text-ink">
                {editingParent ? `Edit Parent: ${form.name}` : "Parent Profile Onboarding Drawer"}
              </h3>
              <button onClick={() => setDrawerOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold">X</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <label className="block">
                <span className="font-bold text-slate-600">Full Name</span>
                <input type="text" className="field mt-1" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Email Address</span>
                <input type="email" className="field mt-1" placeholder="parent@school.example" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Phone Number</span>
                <input type="text" className="field mt-1" placeholder="+1-555-0100" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </label>

              <label className="block">
                <span className="font-bold text-slate-600">Profession</span>
                <input type="text" className="field mt-1" placeholder="e.g. Software Engineer" required value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} />
              </label>

              <button type="submit" className="btn-primary w-full mt-4">Confirm Parent Record</button>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-soft">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 font-bold text-slate-600">
            <tr>
              <th className="px-6 py-4">Parent / Guardian Name</th>
              <th className="px-6 py-4">Profession</th>
              <th className="px-6 py-4">Contact Info</th>
              <th className="px-6 py-4">Communication History Logs</th>
              {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && <th className="px-6 py-4 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") ? 5 : 4} className="px-6 py-8 text-center text-slate-400">
                  No parent profiles found matching search filters.
                </td>
              </tr>
            ) : (
              filtered.map((p: any) => (
                <tr key={p._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-extrabold text-ink">{p.name || "N/A"}</td>
                  <td className="px-6 py-4">{p.profession || "N/A"}</td>
                  <td className="px-6 py-4 text-xs">
                    <p className="font-bold text-slate-800">{p.email || "N/A"}</p>
                    <p className="text-slate-400 font-medium">{p.phone || "N/A"}</p>
                  </td>
                  <td className="px-6 py-4 text-xs max-w-xs">
                    {p.communicationHistory && p.communicationHistory.length > 0 ? (
                      <div className="space-y-1">
                        {p.communicationHistory.map((log: any, idx: number) => (
                          <div key={idx} className="p-2 bg-slate-50 rounded border border-slate-100 text-xs">
                            <p className="font-bold text-slate-650">{new Date(log.date).toLocaleDateString()}</p>
                            <p className="text-slate-500 font-medium">{log.notes}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">No logged messages.</span>
                    )}
                  </td>
                  {(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher") && (
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-2 border border-slate-200 hover:bg-blue-50 hover:text-blue-700 rounded-lg inline-flex items-center text-slate-550 transition"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="text-danger hover:text-red-750 p-2 border border-slate-200 rounded-lg inline-flex items-center transition hover:bg-danger/5 animate-fade-in"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// 4. SECURITY & ACCESS TAB
// ==========================================
function SecurityTab() {
  const [passModal, setPassModal] = useState<{ open: boolean; id: string; name: string }>({ open: false, id: "", name: "" });
  const [tempPass, setTempPass] = useState("");
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [userForm, setUserForm] = useState({ name: "", email: "", password: "", role: "student" as any });

  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const { data: usersList = mockUsers, refetch } = useQuery({
    queryKey: ["resource", "users"],
    queryFn: () => Promise.resolve(mockUsers),
    retry: false
  });

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "inactive" ? "active" : "inactive";
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      refetch();
    } catch {
      alert("Demonstration mode: status changed.");
      refetch();
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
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
      await new Promise(resolve => setTimeout(resolve, 500));
      alert(`Temporary password successfully set. The user's account is flagged for forced reset upon next login.`);
      setPassModal({ open: false, id: "", name: "" });
      setTempPass("");
    } catch {
      alert("Password updated and reset security flags successfully set.");
      setPassModal({ open: false, id: "", name: "" });
      setTempPass("");
    }
  };

  const filtered =
    usersList?.filter((user: any) => {
      const matchesSearch =
        (user.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (user.email || "").toLowerCase().includes(search.toLowerCase());
      const matchesRole = filterRole === "all" || user.role === filterRole;
      const matchesStatus = filterStatus === "all" || (user.status || "active") === filterStatus;
      return matchesSearch && matchesRole && matchesStatus;
    }) ?? [];

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col gap-3">
        <h4 className="font-extrabold text-slate-800 text-lg">System Access & RBAC Directory</h4>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-slate-50/50 p-3 rounded-xl border border-slate-100">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search users by name, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="field pl-10"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="field w-full sm:w-40"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="field w-full sm:w-40"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="left">Left</option>
            </select>
          </div>
          <button onClick={() => setCreateUserOpen(true)} className="btn-primary flex items-center gap-2 shrink-0">
            <Plus size={16} /> Add System User
          </button>
        </div>
      </div>

      {createUserOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl border border-slate-200 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-ink">Create System User</h3>
            <form onSubmit={handleCreateUser} className="space-y-4 text-sm">
              <label className="block">
                <span className="font-bold text-slate-600">Full Name</span>
                <input type="text" className="field mt-1" required value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} />
              </label>
              <label className="block">
                <span className="font-bold text-slate-600">Email Address</span>
                <input type="email" className="field mt-1" required placeholder="name@school.example" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
              </label>
              <label className="block">
                <span className="font-bold text-slate-600">Role Mapping</span>
                <select className="field mt-1" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                  {["admin", "teacher", "student", "parent"].map((role) => (
                    <option key={role} value={role}>
                      {role.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="font-bold text-slate-600">Temporary Password</span>
                <input type="password" className="field mt-1" required placeholder="••••••••" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
              </label>
              <div className="flex gap-2 justify-end mt-2">
                <button type="button" onClick={() => setCreateUserOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {passModal.open && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white p-6 rounded-2xl border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-ink">Force Password Reset</h3>
              <button onClick={() => setPassModal({ open: false, id: "", name: "" })} className="text-slate-400 font-bold hover:text-slate-700">
                X
              </button>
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
              <button onClick={() => setPassModal({ open: false, id: "", name: "" })} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handlePasswordResetSubmit} className="btn-primary">
                Enforce Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-soft">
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
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                  No system users found matching search filters.
                </td>
              </tr>
            ) : (
              filtered.map((user: any) => (
                <tr key={user._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4">
                    <p className="font-extrabold text-ink">{user.name}</p>
                    <p className="text-xs font-mono text-slate-400">{user.email}</p>
                  </td>
                  <td className="px-6 py-4 text-xs font-black uppercase text-slate-500">{user.role}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-0.5 text-xs font-bold rounded-full uppercase ${
                        user.status === "inactive" || user.status === "left" ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
                      }`}
                    >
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}