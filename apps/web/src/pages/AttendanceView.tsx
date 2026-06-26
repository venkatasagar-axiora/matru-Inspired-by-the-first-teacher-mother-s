import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle,
  AlertTriangle,
  Calendar,
  Users,
  ClipboardCheck,
  Clock,
  User,
  Check,
  X,
  Fingerprint,
  Camera,
  Download,
  AlertCircle,
  Settings,
  ShieldCheck
} from "lucide-react";
import { api, listResource, createResource, getStoredUser } from "../api/client";
import { Card } from "../components/Card";

// Mock Data
const mockStudents = [
  {
    _id: "1",
    studentId: "STU-2024-001",
    fullName: "Emma Thompson",
    gradeLevel: "1",
    userId: "user_001"
  },
  {
    _id: "2",
    studentId: "STU-2024-002",
    fullName: "James Rodriguez",
    gradeLevel: "1",
    userId: "user_002"
  },
  {
    _id: "3",
    studentId: "STU-2024-003",
    fullName: "Sophia Chen",
    gradeLevel: "1",
    userId: "user_003"
  },
  {
    _id: "4",
    studentId: "STU-2024-004",
    fullName: "Liam O'Brien",
    gradeLevel: "2",
    userId: "user_004"
  },
  {
    _id: "5",
    studentId: "STU-2024-005",
    fullName: "Aisha Patel",
    gradeLevel: "2",
    userId: "user_005"
  },
  {
    _id: "6",
    studentId: "STU-2024-006",
    fullName: "Noah Williams",
    gradeLevel: "3",
    userId: "user_006"
  }
];

const mockTeachers = [
  {
    _id: "1",
    employeeId: "EMP-2024-001",
    fullName: "Dr. Sarah Johnson",
    subjects: ["Physics", "Astrophysics"]
  },
  {
    _id: "2",
    employeeId: "EMP-2024-002",
    fullName: "Michael Anderson",
    subjects: ["Mathematics", "Algebra"]
  },
  {
    _id: "3",
    employeeId: "EMP-2024-003",
    fullName: "Professor Emily Martinez",
    subjects: ["English", "Literature"]
  }
];

const mockAttendanceLogs = [
  {
    _id: "att_001",
    date: new Date().toISOString().split("T")[0],
    classId: "1",
    session: "1",
    records: [
      {
        studentId: "1",
        status: "present",
        note: "",
        teacherRemark: "",
        verificationMethod: "manual",
        parentApproval: { status: "pending", remark: "" }
      },
      {
        studentId: "2",
        status: "absent",
        note: "Sick",
        teacherRemark: "Unexcused Absence",
        verificationMethod: "manual",
        parentApproval: { status: "pending", remark: "" }
      },
      {
        studentId: "3",
        status: "present",
        note: "",
        teacherRemark: "",
        verificationMethod: "photo",
        parentApproval: { status: "pending", remark: "" }
      }
    ]
  },
  {
    _id: "att_002",
    date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    classId: "1",
    session: "2",
    records: [
      {
        studentId: "1",
        status: "present",
        note: "",
        teacherRemark: "",
        verificationMethod: "thumb",
        parentApproval: { status: "pending", remark: "" }
      },
      {
        studentId: "2",
        status: "present",
        note: "",
        teacherRemark: "",
        verificationMethod: "manual",
        parentApproval: { status: "pending", remark: "" }
      }
    ]
  },
  {
    _id: "att_003",
    date: new Date(Date.now() - 172800000).toISOString().split("T")[0],
    classId: "2",
    session: "1",
    records: [
      {
        studentId: "4",
        status: "absent",
        note: "Doctor appointment",
        teacherRemark: "Excused with note",
        verificationMethod: "manual",
        parentApproval: { status: "approved", remark: "Medical appointment verified" }
      }
    ]
  }
];

const mockTeacherAttendanceLogs = [
  {
    _id: "tatt_001",
    teacherId: "1",
    date: new Date().toISOString().split("T")[0],
    status: "present",
    note: ""
  },
  {
    _id: "tatt_002",
    teacherId: "2",
    date: new Date().toISOString().split("T")[0],
    status: "absent",
    note: "Sick leave"
  },
  {
    _id: "tatt_003",
    teacherId: "3",
    date: new Date().toISOString().split("T")[0],
    status: "late",
    note: "Traffic delay"
  }
];

const mockRollCallConfig = {
  session1Time: "09:00",
  session2Time: "14:00",
  windowMinutes: 30,
  enabled: true
};

export function AttendanceView({ role }: { role: string }) {
  const currentUser = getStoredUser();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<"today" | "calendar" | "rollcall" | "reports" | "approval">("today");
  const [selectedGrade, setSelectedGrade] = useState("1");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [selectedSession, setSelectedSession] = useState<"1" | "2" | "all">("all");

  // Reports tab state
  const [reportType, setReportType] = useState<"student" | "teacher">("student");
  const [reportStartDate, setReportStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  });
  const [reportEndDate, setReportEndDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [reportData, setReportData] = useState<any[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);

  // Take Roll Call / Today states
  const [studentStatuses, setStudentStatuses] = useState<Record<string, "present" | "absent" | "late" | "excused">>({});
  const [studentRemarks, setStudentRemarks] = useState<Record<string, string>>({});
  const [teacherStatuses, setTeacherStatuses] = useState<Record<string, "present" | "absent" | "late" | "leave">>({});
  const [teacherRemarks, setTeacherRemarks] = useState<Record<string, string>>({});
  const [isSubmittingToday, setIsSubmittingToday] = useState(false);

  // Parent approval form state
  const [approvingRecord, setApprovingRecord] = useState<{ attendanceId: string; recordIndex: number; studentName: string; date: string } | null>(null);
  const [parentRemark, setParentRemark] = useState("");
  const [approvalAction, setApprovalAction] = useState<"approved" | "rejected">("approved");

  // Admin config state
  const [configForm, setConfigForm] = useState({
    session1Time: "09:00",
    session2Time: "14:00",
    windowMinutes: 30,
    enabled: true
  });

  // Student Roll Call Verification state
  const [activeBiometricSession, setActiveBiometricSession] = useState<"1" | "2" | null>(null);
  const [showBiometricModal, setShowBiometricModal] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<"photo" | "thumb" | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);

  // Web Camera streaming
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // --- QUERIES WITH MOCK DATA ---
  const { data: studentsList = mockStudents } = useQuery({
    queryKey: ["resource", "students"],
    queryFn: () => Promise.resolve(mockStudents),
    retry: false
  });

  const { data: teachersList = mockTeachers } = useQuery({
    queryKey: ["resource", "teachers"],
    queryFn: () => Promise.resolve(mockTeachers),
    retry: false
  });

  const { data: attendanceLogs = mockAttendanceLogs, refetch: refetchLogs } = useQuery({
    queryKey: ["resource", "attendance"],
    queryFn: () => Promise.resolve(mockAttendanceLogs),
    retry: false
  });

  const { data: teacherAttendanceLogs = mockTeacherAttendanceLogs, refetch: refetchTeacherLogs } = useQuery({
    queryKey: ["resource", "teacher-attendance"],
    queryFn: () => Promise.resolve(mockTeacherAttendanceLogs),
    retry: false
  });

  const { data: rollCallConfig = mockRollCallConfig, refetch: refetchConfig } = useQuery({
    queryKey: ["rollcall-config"],
    queryFn: () => Promise.resolve(mockRollCallConfig),
    retry: false
  });

  useEffect(() => {
    if (rollCallConfig) {
      setConfigForm({
        session1Time: rollCallConfig.session1Time || "09:00",
        session2Time: rollCallConfig.session2Time || "14:00",
        windowMinutes: rollCallConfig.windowMinutes || 30,
        enabled: rollCallConfig.enabled !== false
      });
    }
  }, [rollCallConfig]);

  // Check if current time falls in active roll call window (Student specific)
  useEffect(() => {
    if (role === "student" && rollCallConfig?.enabled) {
      const checkActiveSession = () => {
        const now = new Date();
        const currentTimeString = now.toTimeString().split(" ")[0].slice(0, 5); // "HH:MM"
        const [currH, currM] = currentTimeString.split(":").map(Number);
        const currTotalM = currH * 60 + currM;

        const checkSession = (timeString: string, sessionName: "1" | "2") => {
          if (!timeString) return false;
          const [h, m] = timeString.split(":").map(Number);
          const startTotalM = h * 60 + m;
          const endTotalM = startTotalM + (rollCallConfig.windowMinutes || 30);
          return currTotalM >= startTotalM && currTotalM <= endTotalM;
        };

        if (checkSession(rollCallConfig.session1Time, "1")) {
          setActiveBiometricSession("1");
        } else if (checkSession(rollCallConfig.session2Time, "2")) {
          setActiveBiometricSession("2");
        } else {
          setActiveBiometricSession(null);
        }
      };

      checkActiveSession();
      const interval = setInterval(checkActiveSession, 30000);
      return () => clearInterval(interval);
    }
  }, [role, rollCallConfig]);

  // Setup/Tear down camera stream
  useEffect(() => {
    if (showBiometricModal && verificationMethod === "photo") {
      navigator.mediaDevices
        .getUserMedia({ video: { width: 320, height: 240 } })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.error("Camera access failed:", err);
          alert("Could not access camera. Please fall back to scanning thumb.");
          setVerificationMethod("thumb");
        });
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [showBiometricModal, verificationMethod]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, 320, 240);
        setCapturedImage(canvas.toDataURL("image/jpeg"));
      }
    }
  };

  const handleStartFingerprintScan = () => {
    setIsVerifying(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          submitBiometricVerification("thumb");
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const submitBiometricVerification = async (method: "photo" | "thumb") => {
    setIsVerifying(true);
    try {
      // Find current student profile
      const student = studentsList?.find((s: any) => s.userId === currentUser?._id || s.userId?._id === currentUser?._id);
      if (!student) {
        alert("Student profile not found.");
        return;
      }

      const todayStr = new Date().toISOString().split("T")[0];
      const payload = {
        date: new Date(todayStr),
        classId: student.gradeLevel,
        session: activeBiometricSession || "1",
        records: [
          {
            studentId: student._id,
            status: "present",
            note: `Biometric Verification: ${method === "photo" ? "Face Recognition" : "Thumbprint Match"}`,
            verificationMethod: method
          }
        ]
      };

      await new Promise(resolve => setTimeout(resolve, 800));
      alert(`Attendance verified successfully using ${method === "photo" ? "Face recognition" : "Thumbprint scan"}!`);
      setShowBiometricModal(false);
      setCapturedImage(null);
      refetchLogs();
    } catch (err: any) {
      alert(err.response?.data?.message || "Biometric matching validation failed.");
    } finally {
      setIsVerifying(false);
    }
  };

  // --- SUBMISSIONS ---
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      alert("Biometric Roll Call settings saved successfully!");
      refetchConfig();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update settings.");
    }
  };

  const handleSubmitTodayAttendance = async () => {
    setIsSubmittingToday(true);
    try {
      const todayStr = new Date(selectedDate).toISOString().split("T")[0];

      // Submit Student Attendance Sheet
      const studentRecords = studentsList
        ?.filter((s: any) => s.gradeLevel === selectedGrade)
        .map((student: any) => ({
          studentId: student._id,
          status: studentStatuses[student._id] || "present",
          note: studentRemarks[student._id] || "",
          teacherRemark: studentStatuses[student._id] === "absent" ? studentRemarks[student._id] || "Unexcused Absence" : ""
        }));

      if (studentRecords && studentRecords.length > 0) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Submit Teacher Attendance Sheet (Staff only)
      if ((role === "admin" || role === "org_admin" || role === "superadmin") && teachersList && teachersList.length > 0) {
        const teacherRecords = teachersList.map((teacher: any) => ({
          teacherId: teacher._id,
          date: new Date(todayStr),
          status: teacherStatuses[teacher._id] || "present",
          note: teacherRemarks[teacher._id] || ""
        }));
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      alert("Attendance records published successfully!");
      refetchLogs();
      refetchTeacherLogs();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to submit attendance sheet.");
    } finally {
      setIsSubmittingToday(false);
    }
  };

  const handleParentApprovalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingRecord) return;
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      alert(`Absence record marked as ${approvalAction}.`);
      setApprovingRecord(null);
      setParentRemark("");
      refetchLogs();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to submit response.");
    }
  };

  const fetchReport = async () => {
    setLoadingReport(true);
    try {
      // Generate mock report data
      const mockReportData = studentsList?.map((student: any) => ({
        name: student.fullName,
        studentId: student.studentId,
        present: Math.floor(Math.random() * 20) + 10,
        absent: Math.floor(Math.random() * 5),
        late: Math.floor(Math.random() * 3),
        excused: Math.floor(Math.random() * 2),
        total: 30,
        percent: Math.floor(Math.random() * 20) + 80
      })) || [];
      await new Promise(resolve => setTimeout(resolve, 800));
      setReportData(mockReportData);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to gather report summary.");
    } finally {
      setLoadingReport(false);
    }
  };

  // CSV Report Exporter
  const handleExportCSV = () => {
    if (reportData.length === 0) return;
    const headers = reportType === "teacher" 
      ? ["Name", "Employee ID", "Present Days", "Absent Days", "Late Days", "Leave Days", "Total Days", "Attendance Rate"]
      : ["Name", "Student ID", "Present Days", "Absent Days", "Late Days", "Excused Days", "Total Days", "Attendance Rate"];

    const rows = reportData.map((r) => [
      r.name,
      reportType === "teacher" ? r.employeeId : r.studentId,
      r.present,
      r.absent,
      r.late,
      reportType === "teacher" ? r.leave : r.excused,
      r.total,
      `${r.percent}%`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_report_${reportType}_${reportStartDate}_to_${reportEndDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper stats
  const studentsInGrade = studentsList?.filter((s: any) => s.gradeLevel === selectedGrade) ?? [];
  const selectedLogForDate = attendanceLogs?.find(
    (l: any) => l.date.startsWith(selectedDate) && l.classId === selectedGrade
  );

  return (
    <div className="space-y-6 text-ink">
      {/* Student Biometric Notification Banner */}
      {role === "student" && activeBiometricSession && (
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 py-4 rounded-2xl shadow-lg flex flex-col sm:flex-row justify-between items-center gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl">
              <Clock className="text-white" size={24} />
            </div>
            <div>
              <h4 className="text-base font-black">Active Biometric Roll Call Session {activeBiometricSession}</h4>
              <p className="text-xs text-indigo-100 font-medium">Verify your session check-in using facial recognition or fingerprint scan.</p>
            </div>
          </div>
          <button
            onClick={() => {
              setVerificationMethod("photo");
              setShowBiometricModal(true);
            }}
            className="px-5 py-2.5 bg-white text-indigo-700 font-extrabold text-xs rounded-xl shadow-md hover:bg-slate-50 transition"
          >
            Authenticate Now
          </button>
        </div>
      )}

      {/* Main Card */}
      <Card className="bg-white border border-slate-200">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Smart Attendance Suite</p>
          <h2 className="mt-1 text-2xl font-black text-ink">Attendance & Check-in Console</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600 font-medium">
            Manage student and teacher rosters, query calendars, configure biometric roll calls, and export analytical reports.
          </p>
        </div>
      </Card>

      {/* Modern Console Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {[
          { id: "today", label: "Today's Status", desc: "Daily Roster Sheets", icon: ClipboardCheck },
          { id: "calendar", label: "Calendar View", desc: "Roster Logs & Calendar", icon: Calendar },
          { id: "rollcall", label: "Biometric Roll Call", desc: "Face & Thumbprint Config", icon: Fingerprint },
          { id: "reports", label: "Reports", desc: "Export CSV Ledgers", icon: Download },
          { id: "approval", label: "Absence Approvals", desc: "Parent Excuse Reviews", icon: ShieldCheck }
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center transition-all duration-200 select-none relative overflow-hidden group ${
                active
                  ? "bg-slate-950 border-slate-950 text-white shadow-lg shadow-slate-900/10 scale-[1.01]"
                  : "bg-white border-slate-200 text-slate-700 hover:border-indigo-350 hover:bg-slate-50/50 hover:shadow"
              }`}
            >
              {active && (
                <span className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
              )}
              <div className={`p-2.5 rounded-xl mb-2.5 transition-colors ${
                active ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600 group-hover:text-indigo-650 group-hover:bg-primary/5"
              }`}>
                <tab.icon size={20} />
              </div>
              <span className="text-xs font-black tracking-wide">{tab.label}</span>
              <span className={`text-[10px] mt-1 font-semibold block transition-colors ${
                active ? "text-slate-300" : "text-slate-400 group-hover:text-slate-500"
              }`}>{tab.desc}</span>
            </button>
          );
        })}
      </div>


      {/* TAB 1: TODAY'S STATUS */}
      {activeTab === "today" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-soft">
            <label className="block space-y-1">
              <span className="text-xs font-black uppercase text-slate-400">Target Grade Level</span>
              <select
                className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none"
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i} value={String(i + 1)}>
                    Grade {i + 1}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-black uppercase text-slate-400">Evaluation Date</span>
              <input
                type="date"
                className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-black uppercase text-slate-400">Target Session</span>
              <select
                className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none"
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value as any)}
              >
                <option value="all">Full Day / Daily check</option>
                <option value="1">Session 1 (Morning)</option>
                <option value="2">Session 2 (Afternoon)</option>
              </select>
            </label>

            <div className="flex items-end pb-2">
              <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Users size={16} className="text-primary" />
                {studentsInGrade.length} students enrolled in Grade {selectedGrade}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Student Roster Card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-soft overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-extrabold text-ink text-sm">Student Attendance Roster</h3>
                <span className="text-xs font-bold text-slate-450">Grade {selectedGrade}</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {studentsInGrade.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 font-medium text-xs">
                    No enrolled students found in this grade.
                  </div>
                ) : (
                  studentsInGrade.map((student: any) => {
                    const activeStatus = studentStatuses[student._id] || "present";
                    return (
                      <div key={student._id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 hover:bg-slate-50 transition">
                        <div>
                          <p className="font-extrabold text-xs text-ink">{student.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-bold mt-0.5">ID: {student.studentId}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                            {[
                              { id: "present", label: "Present", color: "bg-emerald-600 text-white" },
                              { id: "absent", label: "Absent", color: "bg-red-600 text-white" },
                              { id: "late", label: "Late", color: "bg-amber-600 text-white" },
                              { id: "excused", label: "Excused", color: "bg-slate-500 text-white" }
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setStudentStatuses((prev) => ({ ...prev, [student._id]: opt.id as any }))}
                                className={`px-2.5 py-1 text-[10px] font-black rounded-md transition ${
                                  activeStatus === opt.id ? opt.color : "text-slate-500 hover:text-ink"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          {activeStatus === "absent" && (
                            <input
                              type="text"
                              placeholder="Reason for absence (required for workflow)"
                              value={studentRemarks[student._id] || ""}
                              onChange={(e) => setStudentRemarks((prev) => ({ ...prev, [student._id]: e.target.value }))}
                              className="text-[10px] font-semibold border border-slate-300 rounded p-1 focus:outline-none w-full max-w-[200px]"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Teacher Roster Card (Only visible to admin) */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-soft overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-extrabold text-ink text-sm">Teacher Attendance Roster</h3>
                <span className="text-xs font-bold text-slate-450">Staff Log</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {!(role === "admin" || role === "org_admin" || role === "superadmin") ? (
                  <div className="py-12 text-center text-slate-400 font-medium text-xs">
                    Teacher attendance tracking is restricted to Admin role.
                  </div>
                ) : !teachersList || teachersList.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 font-medium text-xs">
                    No teachers active in database.
                  </div>
                ) : (
                  teachersList.map((teacher: any) => {
                    const activeStatus = teacherStatuses[teacher._id] || "present";
                    return (
                      <div key={teacher._id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 hover:bg-slate-50 transition">
                        <div>
                          <p className="font-extrabold text-xs text-ink">{teacher.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-bold mt-0.5">Emp ID: {teacher.employeeId}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                            {[
                              { id: "present", label: "Present", color: "bg-emerald-600 text-white" },
                              { id: "absent", label: "Absent", color: "bg-red-600 text-white" },
                              { id: "late", label: "Late", color: "bg-amber-600 text-white" },
                              { id: "leave", label: "Leave", color: "bg-violet-600 text-white" }
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setTeacherStatuses((prev) => ({ ...prev, [teacher._id]: opt.id as any }))}
                                className={`px-2.5 py-1 text-[10px] font-black rounded-md transition ${
                                  activeStatus === opt.id ? opt.color : "text-slate-500 hover:text-ink"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          {activeStatus !== "present" && (
                            <input
                              type="text"
                              placeholder="Observation notes"
                              value={teacherRemarks[teacher._id] || ""}
                              onChange={(e) => setTeacherRemarks((prev) => ({ ...prev, [teacher._id]: e.target.value }))}
                              className="text-[10px] font-semibold border border-slate-300 rounded p-1 focus:outline-none w-full max-w-[200px]"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSubmitTodayAttendance}
              disabled={isSubmittingToday || !(role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher")}
              className="btn-primary px-8 py-3 flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              <ClipboardCheck size={18} />
              {isSubmittingToday ? "Publishing Sheets..." : "Publish Roster Sheets"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: CALENDAR VIEW */}
      {activeTab === "calendar" && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Calendar Month grid */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-soft p-5 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-sm text-ink">Attendance Calendar</h3>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-xs font-semibold border border-slate-300 rounded-lg p-2 bg-white text-slate-700 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-500">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="py-2">{day}</div>
              ))}
              {Array.from({ length: 35 }).map((_, i) => {
                const dayNum = (i + 1) - 3; // Mocking current month starting day offset
                const isCurrent = dayNum === new Date(selectedDate).getDate();
                const hasAbsences = dayNum > 0 && dayNum % 5 === 0; // mock data markers
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (dayNum > 0 && dayNum <= 31) {
                        const newD = new Date(selectedDate);
                        newD.setDate(dayNum);
                        setSelectedDate(newD.toISOString().split("T")[0]);
                      }
                    }}
                    className={`h-14 border rounded-xl flex flex-col justify-between p-1.5 transition ${
                      dayNum <= 0 || dayNum > 31 ? "bg-slate-50 border-slate-100 text-slate-300" : 
                      isCurrent ? "bg-indigo-600 text-white border-indigo-600 font-extrabold" :
                      "hover:bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    <span>{dayNum > 0 && dayNum <= 31 ? dayNum : ""}</span>
                    {dayNum > 0 && dayNum <= 31 && hasAbsences && (
                      <span className={`w-2 h-2 rounded-full mx-auto ${isCurrent ? "bg-white" : "bg-red-500"}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Absence panels */}
          <div className="lg:col-span-4 space-y-6">
            {/* Absent Teachers Panel */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-soft p-5">
              <h3 className="font-extrabold text-sm text-ink border-b pb-3 mb-3 flex items-center justify-between">
                <span>Absent Teachers</span>
                <span className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded text-[10px] font-black">
                  {teacherAttendanceLogs?.filter((l: any) => l.date.startsWith(selectedDate) && l.status === "absent").length ?? 0} Absent
                </span>
              </h3>
              <div className="space-y-2 max-h-[220px] overflow-y-auto">
                {teacherAttendanceLogs?.filter((l: any) => l.date.startsWith(selectedDate) && l.status === "absent").length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-4 font-semibold">No teachers absent on this date.</p>
                ) : (
                  teacherAttendanceLogs
                    ?.filter((l: any) => l.date.startsWith(selectedDate) && l.status === "absent")
                    .map((log: any) => (
                      <div key={log._id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-3">
                        <User size={18} className="text-slate-400 shrink-0" />
                        <div>
                          <p className="text-xs font-extrabold text-ink">{log.teacherId?.fullName || "Staff member"}</p>
                          <p className="text-[9px] text-slate-450 font-bold mt-0.5">{log.note || "No note recorded"}</p>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Absent Students Panel */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-soft p-5">
              <h3 className="font-extrabold text-sm text-ink border-b pb-3 mb-3 flex items-center justify-between">
                <span>Absent Students</span>
                <span className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded text-[10px] font-black">
                  {attendanceLogs?.flatMap((l: any) => l.records).filter((r: any) => r.status === "absent").length ?? 0} Absent
                </span>
              </h3>
              <div className="space-y-2 max-h-[220px] overflow-y-auto">
                {attendanceLogs?.flatMap((l: any) => l.records).filter((r: any) => r.status === "absent").length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-4 font-semibold">No student absences on this date.</p>
                ) : (
                  attendanceLogs
                    ?.flatMap((l: any) => l.records)
                    .filter((r: any) => r.status === "absent")
                    .map((rec: any, idx: number) => {
                      const st = studentsList?.find((s: any) => s._id === rec.studentId);
                      return (
                        <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-3">
                          <User size={18} className="text-slate-400 shrink-0" />
                          <div>
                            <p className="text-xs font-extrabold text-ink">{st?.fullName || "Student Profile"}</p>
                            <p className="text-[9px] text-slate-450 font-bold mt-0.5">Remark: {rec.teacherRemark || "Pending reason"}</p>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BIOMETRIC ROLL CALL (CONFIG & VERIFICATION WIDGET) */}
      {activeTab === "rollcall" && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Admin Roll Call Config */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-soft p-5 space-y-4">
            <h3 className="font-extrabold text-sm text-ink border-b pb-3 flex items-center gap-2">
              <Settings size={18} className="text-slate-400" />
              <span>Biometric Scheduling Config</span>
            </h3>
            <form onSubmit={handleSaveConfig} className="space-y-4 text-xs font-semibold">
              <label className="block space-y-1">
                <span className="text-slate-550 uppercase text-[10px] font-black">Morning Session (1) Roll Call Time</span>
                <input
                  type="time"
                  disabled={!(role === "admin" || role === "org_admin" || role === "superadmin")}
                  className="w-full text-xs font-semibold border border-slate-355 rounded-lg p-2.5 bg-white text-slate-800 disabled:bg-slate-50"
                  value={configForm.session1Time}
                  onChange={(e) => setConfigForm({ ...configForm, session1Time: e.target.value })}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-slate-550 uppercase text-[10px] font-black">Afternoon Session (2) Roll Call Time</span>
                <input
                  type="time"
                  disabled={!(role === "admin" || role === "org_admin" || role === "superadmin")}
                  className="w-full text-xs font-semibold border border-slate-355 rounded-lg p-2.5 bg-white text-slate-800 disabled:bg-slate-50"
                  value={configForm.session2Time}
                  onChange={(e) => setConfigForm({ ...configForm, session2Time: e.target.value })}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-slate-550 uppercase text-[10px] font-black">Verification Window (Minutes)</span>
                <input
                  type="number"
                  disabled={!(role === "admin" || role === "org_admin" || role === "superadmin")}
                  className="w-full text-xs font-semibold border border-slate-355 rounded-lg p-2.5 bg-white text-slate-800 disabled:bg-slate-50"
                  value={configForm.windowMinutes}
                  onChange={(e) => setConfigForm({ ...configForm, windowMinutes: Number(e.target.value) })}
                />
              </label>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  disabled={!(role === "admin" || role === "org_admin" || role === "superadmin")}
                  className="accent-primary h-4 w-4"
                  checked={configForm.enabled}
                  onChange={(e) => setConfigForm({ ...configForm, enabled: e.target.checked })}
                />
                <span className="text-slate-700 font-bold">Enabled Scheduled Biometric Prompts</span>
              </label>

              {(role === "admin" || role === "org_admin" || role === "superadmin") && (
                <button type="submit" className="w-full btn-primary py-3 font-extrabold text-xs shadow-md">
                  Update Scheduling Config
                </button>
              )}
            </form>
          </div>

          {/* Student/Staff Simulation Dashboard */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-soft p-5 space-y-4">
            <h3 className="font-extrabold text-sm text-ink border-b pb-3">Biometric Verification Portal</h3>
            
            {role === "student" ? (
              <div className="space-y-4 text-center py-6">
                {activeBiometricSession ? (
                  <div className="space-y-4">
                    <p className="text-xs font-extrabold text-emerald-600 flex items-center justify-center gap-1">
                      <Clock size={14} /> Active Verification Session {activeBiometricSession}
                    </p>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                      Capture your live webcam photo or scan your thumb print to secure today's attendance log.
                    </p>
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => {
                          setVerificationMethod("photo");
                          setShowBiometricModal(true);
                        }}
                        className="btn-primary flex items-center gap-2 text-xs font-extrabold px-5 py-3 shadow-md"
                      >
                        <Camera size={14} /> Face Recognition Match
                      </button>
                      <button
                        onClick={() => {
                          setVerificationMethod("thumb");
                          setShowBiometricModal(true);
                        }}
                        className="btn-secondary flex items-center gap-2 text-xs font-extrabold px-5 py-3 border border-slate-350"
                      >
                        <Fingerprint size={14} /> Thumbprint Scanner
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <ShieldCheck size={48} className="mx-auto text-slate-350" />
                    <h4 className="text-xs font-bold text-slate-800">No Active Verification Session Window</h4>
                    <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                      Scheduled Verification slots are: Morning Session at {configForm.session1Time} and Afternoon Session at {configForm.session2Time}.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                  Students verify their identity twice a day at scheduled times. Below are logs of biometric check-ins today:
                </p>
                <div className="overflow-x-auto border rounded-xl">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-[11px]">
                    <thead className="bg-slate-50 font-bold text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5">Student Name</th>
                        <th className="px-4 py-2.5">Time Checked</th>
                        <th className="px-4 py-2.5">Method</th>
                        <th className="px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 font-semibold text-slate-650">
                      {attendanceLogs
                        ?.flatMap((l: any) => l.records.map((r: any) => ({ ...r, date: l.date })))
                        .filter((r: any) => r.verificationMethod !== "manual")
                        .map((rec: any, idx: number) => {
                          const s = studentsList?.find((st: any) => st._id === rec.studentId);
                          return (
                            <tr key={idx}>
                              <td className="px-4 py-3 text-ink font-extrabold">{s?.fullName || "Student"}</td>
                              <td className="px-4 py-3">{new Date(rec.date).toLocaleTimeString()}</td>
                              <td className="px-4 py-3 capitalize">{rec.verificationMethod}</td>
                              <td className="px-4 py-3">
                                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[9px] font-black">Verified</span>
                              </td>
                            </tr>
                          );
                        })}
                      {(!attendanceLogs || attendanceLogs.flatMap((l: any) => l.records).filter((r: any) => r.verificationMethod !== "manual").length === 0) && (
                        <tr>
                          <td colSpan={4} className="px-4 py-6 text-center text-slate-400 font-medium">
                            No biometric logins registered yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: REPORTS WITH CSV EXPORT */}
      {activeTab === "reports" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-soft items-end">
            <label className="block space-y-1">
              <span className="text-xs font-black uppercase text-slate-400">Report Focus</span>
              <select
                className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none"
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
              >
                <option value="student">Student Attendance Roster</option>
                <option value="teacher">Teacher / Staff Log</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-black uppercase text-slate-400">Start Date</span>
              <input
                type="date"
                className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none"
                value={reportStartDate}
                onChange={(e) => setReportStartDate(e.target.value)}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-black uppercase text-slate-400">End Date</span>
              <input
                type="date"
                className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 bg-white text-slate-700 focus:outline-none"
                value={reportEndDate}
                onChange={(e) => setReportEndDate(e.target.value)}
              />
            </label>

            <div className="flex gap-2">
              <button
                onClick={fetchReport}
                disabled={loadingReport}
                className="flex-1 btn-primary py-2.5 text-xs font-extrabold shadow-md"
              >
                Generate Report
              </button>
              {reportData.length > 0 && (
                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  title="Export to CSV / Excel"
                >
                  <Download size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 font-bold text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">{reportType === "teacher" ? "Employee ID" : "Student ID"}</th>
                    <th className="px-6 py-4">Days Present</th>
                    <th className="px-6 py-4">Days Absent</th>
                    <th className="px-6 py-4">Days Late</th>
                    <th className="px-6 py-4">{reportType === "teacher" ? "Leave Days" : "Excused Days"}</th>
                    <th className="px-6 py-4">Total Days</th>
                    <th className="px-6 py-4">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  {loadingReport ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-medium animate-pulse">
                        Aggregating ledger data sheets...
                      </td>
                    </tr>
                  ) : reportData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-medium">
                        Specify date range criteria above and generate report sheet.
                      </td>
                    </tr>
                  ) : (
                    reportData.map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4 font-extrabold text-ink">{r.name}</td>
                        <td className="px-6 py-4">{reportType === "teacher" ? r.employeeId : r.studentId}</td>
                        <td className="px-6 py-4 font-bold text-emerald-600">{r.present}</td>
                        <td className="px-6 py-4 font-bold text-red-600">{r.absent}</td>
                        <td className="px-6 py-4">{r.late}</td>
                        <td className="px-6 py-4">{reportType === "teacher" ? r.leave : r.excused}</td>
                        <td className="px-6 py-4 text-slate-500">{r.total}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded font-black text-[10px] ${
                            r.percent >= 90 ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                            r.percent >= 75 ? "bg-amber-50 text-amber-700 border border-amber-100" :
                            "bg-red-50 text-red-700 border border-red-100"
                          }`}>
                            {r.percent}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ABSENCE APPROVALS */}
      {activeTab === "approval" && (
        <div className="space-y-6">
          {role === "parent" ? (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-soft p-5 space-y-4">
              <h3 className="font-extrabold text-sm text-ink border-b pb-3">Children's Absence Approvals</h3>
              <div className="space-y-3">
                {attendanceLogs
                  ?.flatMap((l: any) => l.records.map((r: any) => ({ ...r, date: l.date, attendanceId: l._id })))
                  .filter((r: any) => r.status === "absent" && r.parentApproval?.status === "pending")
                  .map((rec: any, idx: number) => {
                    const st = studentsList?.find((s: any) => s._id === rec.studentId);
                    return (
                      <div key={idx} className="p-4 border rounded-xl bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <span className="text-[10px] bg-amber-50 border border-amber-250 text-amber-700 px-2 py-0.5 rounded font-black">
                            Pending Approval
                          </span>
                          <h4 className="text-xs font-black text-ink mt-2">Absence Entry: {st?.fullName || "Child"}</h4>
                          <p className="text-[10px] text-slate-400 font-bold">Date: {new Date(rec.date).toLocaleDateString()}</p>
                          <p className="text-xs italic text-slate-600 mt-2 font-medium">Teacher reason: "{rec.teacherRemark || "None"}"</p>
                        </div>
                        <button
                          onClick={() => {
                            setApprovingRecord({
                              attendanceId: rec.attendanceId,
                              recordIndex: idx,
                              studentName: st?.fullName || "Child",
                              date: new Date(rec.date).toLocaleDateString()
                            });
                          }}
                          className="btn-primary text-xs font-extrabold py-2 px-4 shadow-sm"
                        >
                          Review & Submit Remark
                        </button>
                      </div>
                    );
                  })}
                {(!attendanceLogs || attendanceLogs.flatMap((l: any) => l.records).filter((r: any) => r.status === "absent" && r.parentApproval?.status === "pending").length === 0) && (
                  <p className="text-xs text-slate-400 text-center py-6 font-semibold">No pending absence entries for your children.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-soft p-5 space-y-4">
              <h3 className="font-extrabold text-sm text-ink border-b pb-3">Audit Logs & Absence Approvals</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                  <thead className="bg-slate-50 font-bold text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Absence Date</th>
                      <th className="px-4 py-3">Teacher Notes</th>
                      <th className="px-4 py-3">Parent Status</th>
                      <th className="px-4 py-3">Parent Feedback Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-semibold text-slate-650">
                    {attendanceLogs
                      ?.flatMap((l: any) => l.records.map((r: any) => ({ ...r, date: l.date })))
                      .filter((r: any) => r.status === "absent")
                      .map((rec: any, idx: number) => {
                        const st = studentsList?.find((s: any) => s._id === rec.studentId);
                        const status = rec.parentApproval?.status || "pending";
                        return (
                          <tr key={idx}>
                            <td className="px-4 py-3 text-ink font-extrabold">{st?.fullName || "Student"}</td>
                            <td className="px-4 py-3">{new Date(rec.date).toLocaleDateString()}</td>
                            <td className="px-4 py-3 italic text-slate-500">"{rec.teacherRemark || "None"}"</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                status === "approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                status === "rejected" ? "bg-red-50 text-red-700 border border-red-100" :
                                "bg-amber-50 text-amber-700 border border-amber-100"
                              }`}>
                                {status}
                              </span>
                            </td>
                            <td className="px-4 py-3 italic">
                              {rec.parentApproval?.remark ? `"${rec.parentApproval.remark}"` : "-"}
                            </td>
                          </tr>
                        );
                      })}
                    {(!attendanceLogs || attendanceLogs.flatMap((l: any) => l.records).filter((r: any) => r.status === "absent").length === 0) && (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-slate-400 font-medium">
                          No student absence entries recorded.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BIOMETRIC MODAL DIALOG */}
      {showBiometricModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-150">
              <h3 className="font-extrabold text-ink text-base">
                Biometric Session {activeBiometricSession} Verification
              </h3>
              <button
                onClick={() => {
                  setShowBiometricModal(false);
                  setCapturedImage(null);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6 text-center">
              <div className="flex justify-center gap-4 border-b pb-4">
                <button
                  type="button"
                  onClick={() => {
                    setVerificationMethod("photo");
                    setCapturedImage(null);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg ${
                    verificationMethod === "photo" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-650 hover:bg-slate-200"
                  }`}
                >
                  <Camera size={14} /> Video Webcam Capture
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVerificationMethod("thumb");
                    setCapturedImage(null);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg ${
                    verificationMethod === "thumb" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-650 hover:bg-slate-200"
                  }`}
                >
                  <Fingerprint size={14} /> Thumb Scanner
                </button>
              </div>

              {verificationMethod === "photo" ? (
                <div className="space-y-4">
                  {capturedImage ? (
                    <div className="relative mx-auto w-80 h-60 bg-black rounded-2xl overflow-hidden border border-slate-300">
                      <img src={capturedImage} alt="captured frame" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-primary/50/10 flex items-center justify-center animate-pulse">
                        <span className="text-xs font-black text-primary-light uppercase tracking-widest bg-white px-2 py-0.5 rounded shadow">
                          Matching Facial Points...
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative mx-auto w-80 h-60 bg-black rounded-2xl overflow-hidden border border-slate-300">
                      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover transform -scale-x-100" />
                      <div className="absolute inset-x-0 bottom-4 flex justify-center">
                        <button
                          onClick={capturePhoto}
                          className="px-4 py-2 bg-primary-dark text-white text-xs font-bold rounded-xl shadow-md hover:bg-primary-dark"
                        >
                          Snap Photo
                        </button>
                      </div>
                    </div>
                  )}

                  {capturedImage ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCapturedImage(null)}
                        className="flex-1 btn-secondary text-xs font-bold py-2.5"
                      >
                        Retake Frame
                      </button>
                      <button
                        onClick={() => submitBiometricVerification("photo")}
                        disabled={isVerifying}
                        className="flex-1 btn-primary text-xs font-bold py-2.5"
                      >
                        Verify Identity Check
                      </button>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-450 font-bold">Position your face inside the capture boundary frame.</p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative w-24 h-24 mx-auto rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center cursor-pointer select-none">
                    <Fingerprint size={48} className={isVerifying ? "text-primary animate-pulse" : "text-slate-400"} />
                    {isVerifying && (
                      <div 
                        className="absolute bottom-0 left-0 right-0 bg-indigo-600/20 transition-all duration-150" 
                        style={{ height: `${scanProgress}%` }}
                      />
                    )}
                  </div>
                  {isVerifying ? (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-800">Reading thumbprint loops ({scanProgress}%)</p>
                      <div className="w-full bg-slate-150 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full transition-all duration-150" style={{ width: `${scanProgress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 font-semibold">Place and hold your index thumb down to register biometric verification.</p>
                      <button
                        onMouseDown={handleStartFingerprintScan}
                        className="w-full btn-primary py-3 font-extrabold text-xs"
                      >
                        Press Down to Scan
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PARENT APPROVAL MODAL */}
      {approvingRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-150">
              <h3 className="font-extrabold text-ink text-base">Absence Verification Response</h3>
              <button onClick={() => setApprovingRecord(null)} className="text-slate-400 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleParentApprovalSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <p className="text-[10px] text-slate-450 uppercase font-black">Child name</p>
                <p className="text-sm font-black text-ink mt-0.5">{approvingRecord.studentName}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-450 uppercase font-black">Absence Date</p>
                <p className="text-sm font-black text-ink mt-0.5">{approvingRecord.date}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setApprovalAction("approved")}
                  className={`py-2.5 font-bold rounded-lg border text-center transition ${
                    approvalAction === "approved" ? "bg-emerald-50 border-emerald-300 text-emerald-700" : "bg-white border-slate-200"
                  }`}
                >
                  Acknowledge / Approve
                </button>
                <button
                  type="button"
                  onClick={() => setApprovalAction("rejected")}
                  className={`py-2.5 font-bold rounded-lg border text-center transition ${
                    approvalAction === "rejected" ? "bg-red-50 border-red-300 text-red-700" : "bg-white border-slate-200"
                  }`}
                >
                  Contest / Reject
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-slate-500 uppercase text-[10px] font-black">Mandatory Remark / Remark *</span>
                <textarea
                  required
                  placeholder="Provide validation comments or medical excuse notes..."
                  value={parentRemark}
                  onChange={(e) => setParentRemark(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-350 rounded-lg p-2.5 h-20 bg-white text-slate-800 focus:outline-none"
                />
              </label>

              <button type="submit" className="w-full btn-primary py-3 shadow-md">
                Publish Approval Log
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}