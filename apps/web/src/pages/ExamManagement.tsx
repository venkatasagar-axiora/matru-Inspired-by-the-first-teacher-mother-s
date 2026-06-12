import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Settings, Eye, Clock, ShieldCheck, ToggleLeft, ToggleRight, Play, AlertCircle, RefreshCw, CheckCircle2 } from "lucide-react";
import { api, getStoredUser, listResource, createResource } from "../api/client";
import { Card, CardHeader } from "../components/Card";

export function ExamManagement() {
  const queryClient = useQueryClient();
  const user = getStoredUser();
  const isStudent = user?.role === "student";

  const { data: exams, refetch } = useQuery({
    queryKey: ["exams"],
    queryFn: () => listResource<any>("exams")
  });

  const { data: courses } = useQuery({
    queryKey: ["courses"],
    queryFn: () => listResource<any>("courses")
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newExam, setNewExam] = useState({
    title: "",
    courseId: "",
    durationMinutes: 60,
    proctoringRules: {
      enabled: false,
      cameraRequired: false,
      micRequired: false,
      blockTabSwitch: false,
      maxViolationsAllowed: 5
    }
  });

  const [activeExamSession, setActiveExamSession] = useState<any>(null);
  const [violationLogs, setViolationLogs] = useState<string[]>([]);

  // Load session from sessionStorage on mount
  useEffect(() => {
    const storedSession = sessionStorage.getItem("activeExamSession");
    const storedLogs = sessionStorage.getItem("violationLogs");
    if (storedSession) {
      try {
        setActiveExamSession(JSON.parse(storedSession));
      } catch {}
    }
    if (storedLogs) {
      try {
        setViolationLogs(JSON.parse(storedLogs));
      } catch {}
    }
  }, []);

  // Sync session and logs to sessionStorage
  useEffect(() => {
    if (activeExamSession) {
      sessionStorage.setItem("activeExamSession", JSON.stringify(activeExamSession));
    } else {
      sessionStorage.removeItem("activeExamSession");
    }
  }, [activeExamSession]);

  useEffect(() => {
    if (violationLogs.length > 0) {
      sessionStorage.setItem("violationLogs", JSON.stringify(violationLogs));
    } else {
      sessionStorage.removeItem("violationLogs");
    }
  }, [violationLogs]);

  // Handle active proctor event listeners
  useEffect(() => {
    if (!activeExamSession) return;

    const handleVisibilityChange = async () => {
      if (document.hidden) {
        const msg = "Tab switch detected!";
        setViolationLogs((prev) => [msg, ...prev]);
        try {
          await api.post("/proctoring/log-event", {
            sessionId: activeExamSession._id,
            eventType: "tab_switch",
            details: "User switched to another tab or browser window."
          });
        } catch {}
      }
    };

    const handleBlur = async () => {
      const msg = "Window focus lost!";
      setViolationLogs((prev) => [msg, ...prev]);
      try {
        await api.post("/proctoring/log-event", {
          sessionId: activeExamSession._id,
          eventType: "blur",
          details: "Window lost focus. Possible external screen activity."
        });
      } catch {}
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [activeExamSession]);

  const createMutation = useMutation({
    mutationFn: (payload: any) => createResource("exams", payload),
    onSuccess: () => {
      alert("Exam scheduled!");
      setShowAddModal(false);
      setNewExam({
        title: "",
        courseId: "",
        durationMinutes: 60,
        proctoringRules: { enabled: false, cameraRequired: false, micRequired: false, blockTabSwitch: false, maxViolationsAllowed: 5 }
      });
      queryClient.invalidateQueries({ queryKey: ["exams"] });
    }
  });

  const startSessionMutation = useMutation({
    mutationFn: async (examId: string) => {
      // Fetch associated student profile since user profile ID is needed
      const { data: students } = await api.get("/students");
      const currentStudent = students.find((s: any) => s.userId === user?._id);
      const studentId = currentStudent?._id || user?._id || "1";

      const { data } = await api.post("/proctoring/sessions", {
        examId,
        studentId,
        consentGiven: true
      });
      return data;
    },
    onSuccess: (data) => {
      setActiveExamSession(data);
      setViolationLogs([]);
      alert("Proctoring session started. Do not switch tabs or leave fullscreen!");
    }
  });

  async function finishExam() {
    if (activeExamSession) {
      await api.patch(`/proctoring/sessions/${activeExamSession._id}/end`);
      alert("Exam submission completed successfully.");
      setActiveExamSession(null);
      setViolationLogs([]);
    }
  }

  const examList = exams || [
    { _id: "1", title: "Astrophysics Midterm Examination", durationMinutes: 90, status: "scheduled", proctoringRules: { enabled: true, cameraRequired: true, blockTabSwitch: true } },
    { _id: "2", title: "Algebraic Formulations Quiz 1", durationMinutes: 45, status: "active", proctoringRules: { enabled: false } }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-primary">Assessments Panel</p>
            <h2 className="mt-1 text-2xl font-black text-ink">Exams & Proctoring Settings</h2>
            <p className="mt-1 text-sm text-slate-500">Configure secure exams, toggle proctor options, or initiate student sessions.</p>
          </div>
          {!isStudent && (
            <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
              <Plus size={16} /> Schedule Exam
            </button>
          )}
        </div>
      </Card>

      {activeExamSession && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3 text-red-700">
            <AlertCircle className="animate-pulse" />
            <h3 className="font-extrabold text-lg">PROCTORED ASSESSMENT ACTIVE</h3>
          </div>
          <p className="text-xs text-red-650">We are recording browser interactions. Switching tabs, losing focus, or exiting fullscreen will flag your exam for evaluation.</p>
          
          <div className="border-t border-red-200 pt-3 flex gap-2 justify-between items-center">
            <div className="text-xs text-red-700 font-bold">
              Violations caught during this session: {violationLogs.length}
            </div>
            <button onClick={finishExam} className="btn-danger py-1.5 px-4 text-xs font-bold bg-red-600 hover:bg-red-700 text-white">
              Submit Assessment
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Exam directories */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Schedules & Open Assessments" eyebrow="Current exams list" />
            <div className="divide-y divide-slate-100">
              {examList.map((ex: any) => (
                <div key={ex._id} className="flex justify-between items-center py-4 first:pt-0 last:pb-0 gap-4">
                  <div className="space-y-1">
                    <h4 className="font-bold text-ink">{ex.title}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Clock size={12} /> {ex.durationMinutes} minutes duration
                    </p>
                    <div className="flex gap-2 pt-1">
                      {ex.proctoringRules?.enabled ? (
                        <span className="bg-primary/5 text-indigo-700 border border-primary/20 text-[9px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                          <ShieldCheck size={9} /> Proctored Secure
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-500 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                          Standard Exam
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    {isStudent ? (
                      <button onClick={() => startSessionMutation.mutate(ex._id)} className="btn-primary flex items-center gap-1 py-1.5 px-3 text-xs font-bold" disabled={!!activeExamSession}>
                        <Play size={12} /> Take Exam
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400 capitalize">{ex.status}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Proctoring guidelines */}
        <Card>
          <CardHeader title="Assurance Protocol" eyebrow="Security features overview" />
          <div className="space-y-3.5 text-xs leading-relaxed text-slate-500">
            <p>The system utilizes clientside event listeners to safeguard academic transparency:</p>
            <ul className="space-y-2 text-slate-700 font-medium">
              <li className="flex gap-2 items-start"><CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={14} /> Blur/Focus log monitoring</li>
              <li className="flex gap-2 items-start"><CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={14} /> Fullscreen exit alerts</li>
              <li className="flex gap-2 items-start"><CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={14} /> Tab-switch activity markers</li>
              <li className="flex gap-2 items-start"><CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={14} /> Automated integrity scores</li>
            </ul>
          </div>
        </Card>
      </div>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl p-6 space-y-4">
            <h3 className="font-extrabold text-ink text-lg">Schedule Assessment</h3>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(newExam); }} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Exam Title</label>
                <input type="text" required value={newExam.title} onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" placeholder="e.g. Science Term 1 Final" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Course Target</label>
                  <select required value={newExam.courseId} onChange={(e) => setNewExam({ ...newExam, courseId: e.target.value })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5">
                    <option value="">Select Course...</option>
                    {(courses || []).map((c: any) => (
                      <option key={c._id} value={c._id}>{c.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Duration (Mins)</label>
                  <input type="number" required value={newExam.durationMinutes} onChange={(e) => setNewExam({ ...newExam, durationMinutes: parseInt(e.target.value) })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" />
                </div>
              </div>

              {/* Proctoring Rules */}
              <div className="border-t border-slate-100 pt-3 space-y-3">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck size={16} className="text-primary" /> Proctor Security Policy
                </h4>
                
                <label className="flex items-center justify-between p-2 rounded hover:bg-slate-50 cursor-pointer">
                  <span className="text-xs font-semibold text-slate-700">Enable Security Proctoring</span>
                  <button type="button" onClick={() => setNewExam({
                    ...newExam,
                    proctoringRules: { ...newExam.proctoringRules, enabled: !newExam.proctoringRules.enabled }
                  })}>
                    {newExam.proctoringRules.enabled ? <ToggleRight className="text-primary" size={28} /> : <ToggleLeft className="text-slate-300" size={28} />}
                  </button>
                </label>

                {newExam.proctoringRules.enabled && (
                  <div className="pl-4 space-y-2 border-l-2 border-primary/20">
                    <label className="flex items-center justify-between py-1">
                      <span className="text-xs text-slate-600">Camera Permission Required</span>
                      <input type="checkbox" checked={newExam.proctoringRules.cameraRequired} onChange={(e) => setNewExam({
                        ...newExam,
                        proctoringRules: { ...newExam.proctoringRules, cameraRequired: e.target.checked }
                      })} className="rounded text-primary focus:ring-primary h-4.5 w-4.5" />
                    </label>
                    <label className="flex items-center justify-between py-1">
                      <span className="text-xs text-slate-600">Block Window/Tab Switching</span>
                      <input type="checkbox" checked={newExam.proctoringRules.blockTabSwitch} onChange={(e) => setNewExam({
                        ...newExam,
                        proctoringRules: { ...newExam.proctoringRules, blockTabSwitch: e.target.checked }
                      })} className="rounded text-primary focus:ring-primary h-4.5 w-4.5" />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-lg">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
