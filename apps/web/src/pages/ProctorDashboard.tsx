import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Monitor, AlertTriangle, Play, CheckCircle, ShieldAlert, Eye, User, Video, Volume2, Shield } from "lucide-react";
import { api } from "../api/client";
import { Card, CardHeader } from "../components/Card";

// Mock Data
const mockSessions = [
  {
    _id: "session_001",
    studentId: {
      _id: "student_001",
      fullName: "Emma Thompson",
      studentId: "STU-2024-001"
    },
    examId: {
      _id: "exam_001",
      title: "Astrophysics Midterm"
    },
    suspiciousScore: 75,
    violationsCount: 12,
    status: "active",
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
  },
  {
    _id: "session_002",
    studentId: {
      _id: "student_002",
      fullName: "James Rodriguez",
      studentId: "STU-2024-002"
    },
    examId: {
      _id: "exam_002",
      title: "Calculus Final"
    },
    suspiciousScore: 20,
    violationsCount: 2,
    status: "active",
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  },
  {
    _id: "session_003",
    studentId: {
      _id: "student_003",
      fullName: "Sophia Chen",
      studentId: "STU-2024-003"
    },
    examId: {
      _id: "exam_003",
      title: "Computer Science Practical"
    },
    suspiciousScore: 45,
    violationsCount: 6,
    status: "active",
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
  },
  {
    _id: "session_004",
    studentId: {
      _id: "student_004",
      fullName: "Liam O'Brien",
      studentId: "STU-2024-004"
    },
    examId: {
      _id: "exam_004",
      title: "World History Essay"
    },
    suspiciousScore: 10,
    violationsCount: 1,
    status: "active",
    createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString()
  },
  {
    _id: "session_005",
    studentId: {
      _id: "student_005",
      fullName: "Aisha Patel",
      studentId: "STU-2024-005"
    },
    examId: {
      _id: "exam_005",
      title: "Physics Lab Exam"
    },
    suspiciousScore: 85,
    violationsCount: 18,
    status: "active",
    createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString()
  }
];

const mockEvents: Record<string, any[]> = {
  "session_001": [
    {
      _id: "evt_001",
      eventType: "tab_switch",
      details: "Switched to another tab 3 times in 2 minutes",
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_002",
      eventType: "multiple_faces",
      details: "Multiple faces detected in camera frame",
      createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_003",
      eventType: "fullscreen_exit",
      details: "Exited fullscreen mode",
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_004",
      eventType: "tab_switch",
      details: "Switched to another tab",
      createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_005",
      eventType: "audio_alert",
      details: "Unusual audio detected - possible conversation",
      createdAt: new Date(Date.now() - 1 * 60 * 1000).toISOString()
    }
  ],
  "session_002": [
    {
      _id: "evt_006",
      eventType: "face_not_detected",
      details: "Face not detected in frame for 15 seconds",
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_007",
      eventType: "fullscreen_exit",
      details: "Exited fullscreen mode",
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
    }
  ],
  "session_003": [
    {
      _id: "evt_008",
      eventType: "tab_switch",
      details: "Switched to another tab",
      createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_009",
      eventType: "tab_switch",
      details: "Switched to another tab",
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_010",
      eventType: "multiple_faces",
      details: "Multiple faces detected in camera frame",
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_011",
      eventType: "tab_switch",
      details: "Switched to another tab",
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_012",
      eventType: "audio_alert",
      details: "Unusual audio detected - possible conversation",
      createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_013",
      eventType: "fullscreen_exit",
      details: "Exited fullscreen mode",
      createdAt: new Date(Date.now() - 1 * 60 * 1000).toISOString()
    }
  ],
  "session_004": [
    {
      _id: "evt_014",
      eventType: "face_not_detected",
      details: "Face not detected in frame for 30 seconds",
      createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString()
    }
  ],
  "session_005": [
    {
      _id: "evt_015",
      eventType: "tab_switch",
      details: "Switched to another tab",
      createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_016",
      eventType: "fullscreen_exit",
      details: "Exited fullscreen mode",
      createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_017",
      eventType: "tab_switch",
      details: "Switched to another tab",
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_018",
      eventType: "multiple_faces",
      details: "Multiple faces detected in camera frame",
      createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_019",
      eventType: "tab_switch",
      details: "Switched to another tab 4 times in 5 minutes",
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_020",
      eventType: "audio_alert",
      details: "Unusual audio detected - multiple voices",
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_021",
      eventType: "fullscreen_exit",
      details: "Exited fullscreen mode",
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_022",
      eventType: "tab_switch",
      details: "Switched to another tab",
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
    },
    {
      _id: "evt_023",
      eventType: "multiple_faces",
      details: "Multiple faces detected in camera frame",
      createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString()
    }
  ]
};

export function ProctorDashboard() {
  const queryClient = useQueryClient();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const { data: sessions = mockSessions, refetch } = useQuery({
    queryKey: ["proctor", "sessions"],
    queryFn: () => Promise.resolve(mockSessions),
    refetchInterval: 5000 // Poll every 5 seconds for live updates
  });

  const { data: events = [] } = useQuery({
    queryKey: ["proctor", "events", activeSessionId],
    queryFn: () => {
      if (!activeSessionId) return [];
      return Promise.resolve(mockEvents[activeSessionId] || []);
    },
    enabled: !!activeSessionId,
    refetchInterval: 5000
  });

  const terminateMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 500));
    },
    onSuccess: () => {
      alert("Session completed successfully.");
      setActiveSessionId(null);
      queryClient.invalidateQueries({ queryKey: ["proctor", "sessions"] });
    }
  });

  const liveSessions = sessions || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-primary">Secure Assessments</p>
            <h2 className="mt-1 text-2xl font-black text-ink">Online Proctor Hub</h2>
            <p className="mt-1 text-sm text-slate-500">Real-time supervision of active exam candidates, tab switching, and media alerts.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="text-xs font-bold uppercase text-slate-500">Live Feeds Active</span>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Candidates List */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Active Assessments" eyebrow="Candidates taking exams" />
            <div className="divide-y divide-slate-100">
              {liveSessions.map((s) => {
                const isSelected = activeSessionId === s._id;
                const score = s.suspiciousScore || 0;
                let scoreColor = "bg-slate-100 text-slate-700";
                if (score >= 60) scoreColor = "bg-red-100 text-red-700";
                else if (score >= 30) scoreColor = "bg-amber-100 text-amber-700";

                return (
                  <div key={s._id} className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-4 transition first:pt-0 last:pb-0 ${
                    isSelected ? "bg-primary/5/20 px-3 rounded-xl border border-primary/20" : ""
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className="rounded-full bg-slate-50 border border-slate-150 p-2 text-slate-500">
                        <User size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{s.studentId?.fullName || "Maya Chen"}</p>
                        <p className="text-xs text-slate-500">Exam: {s.examId?.title || "Astrophysics Midterm"}</p>
                        <p className="text-[10px] text-slate-400">ID: {s.studentId?.studentId || "S-2026-001"}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-center">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${scoreColor}`}>
                          Suspicious Score: {score}%
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1">{s.violationsCount || 0} violations logged</p>
                      </div>

                      <div className="flex gap-2">
                        <button onClick={() => setActiveSessionId(s._id)} className="btn-secondary flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold">
                          <Eye size={14} /> Monitor
                        </button>
                        <button onClick={() => terminateMutation.mutate(s._id)} className="btn-danger flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold" disabled={terminateMutation.isPending}>
                          Terminate
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {liveSessions.length === 0 && (
                <div className="py-8 text-center text-slate-400 space-y-2">
                  <Shield size={36} className="mx-auto opacity-50" />
                  <p>No secure proctored exams are active right now.</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Live Event logs for selected Monitor session */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Monitor Feed" eyebrow="Selected candidate warnings" />
            {activeSessionId ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-primary/5 border border-primary/20 p-3 rounded-xl">
                  <span className="text-xs font-extrabold text-indigo-700">Live logs feed</span>
                  <button onClick={() => refetch()} className="text-xs font-bold text-primary flex items-center gap-1">
                    Refresh
                  </button>
                </div>
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {(events || []).map((ev: any) => {
                    let Icon = AlertTriangle;
                    let color = "text-amber-500 bg-amber-50 border-amber-100";
                    if (ev.eventType === "tab_switch" || ev.eventType === "fullscreen_exit") {
                      Icon = Monitor;
                      color = "text-red-500 bg-red-50 border-red-150";
                    } else if (ev.eventType === "face_not_detected" || ev.eventType === "multiple_faces") {
                      Icon = Video;
                      color = "text-rose-500 bg-rose-50 border-rose-150";
                    } else if (ev.eventType === "audio_alert") {
                      Icon = Volume2;
                      color = "text-blue-500 bg-blue-50 border-blue-150";
                    }
                    return (
                      <div key={ev._id} className={`p-3 rounded-lg border text-xs leading-relaxed ${color} flex gap-2.5 items-start`}>
                        <Icon size={16} className="shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold capitalize">{ev.eventType.replace("_", " ")}</p>
                          <p className="opacity-95 text-[11px] mt-0.5">{ev.details || "Violation logged by browser supervisor."}</p>
                          <p className="text-[9px] opacity-75 mt-1">{new Date(ev.createdAt).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    );
                  })}
                  {(events || []).length === 0 && (
                    <div className="py-8 text-center text-slate-400">
                      <p className="text-xs">No violations reported. Excellent integrity status.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 space-y-2">
                <ShieldAlert size={36} className="mx-auto opacity-50" />
                <p className="text-xs">Select a candidate to inspect their live activity logs feed.</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}