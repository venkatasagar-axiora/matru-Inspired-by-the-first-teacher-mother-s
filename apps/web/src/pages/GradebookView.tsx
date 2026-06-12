import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
  Plus,
  Calendar,
  GraduationCap,
  CheckCircle,
  Clipboard,
  User,
  X,
  FileText,
  BookOpen,
  PieChart,
  Target,
  AlertCircle,
  Edit,
  Trash2
} from "lucide-react";
import { api, listResource, createResource } from "../api/client";
import { Card } from "../components/Card";

export const GRADE_SUBJECTS: Record<string, string[]> = {
  "1": ["Mathematics", "Science", "English Language Arts", "Social Studies"],
  "2": ["Mathematics", "Science", "English Language Arts", "Social Studies"],
  "3": ["Mathematics", "Science", "English Language Arts", "Social Studies", "Computer Science"],
  "4": ["Mathematics", "Science", "English Language Arts", "Social Studies", "Computer Science"],
  "5": ["Mathematics", "Science", "English Language Arts", "Social Studies", "Computer Science"],
  "6": ["Mathematics", "Science", "English Language Arts", "Social Studies", "Computer Science"],
  "7": ["Foundations of Algebraic Geometry", "Applied Environmental Life Sciences", "English Language Arts", "Social Studies"],
  "8": ["Foundations of Algebraic Geometry", "Applied Environmental Life Sciences", "English Language Arts", "Social Studies"],
  "9": ["Foundations of Algebraic Geometry", "Applied Environmental Life Sciences", "English Language Arts", "Social Studies", "Computer Science"],
  "10": ["Foundations of Algebraic Geometry", "Applied Environmental Life Sciences", "English Language Arts", "Social Studies", "Computer Science"],
  "11": ["Foundations of Algebraic Geometry", "Advanced Astrophysics & Planetary Physics", "Quantum Mechanics & Computational Intelligence", "Applied Environmental Life Sciences", "English Language Arts", "Social Studies"],
  "12": ["Foundations of Algebraic Geometry", "Advanced Astrophysics & Planetary Physics", "Quantum Mechanics & Computational Intelligence", "Applied Environmental Life Sciences", "English Language Arts", "Social Studies"],
};

export function GradebookView({ role, userId }: { role: string; userId?: string }) {
  const isStaff = role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher";

  // Filter States
  const [selectedGrade, setSelectedGrade] = useState<string>("1");
  const [selectedSemester, setSelectedSemester] = useState<string>("1");
  const [selectedSubject, setSelectedSubject] = useState<string>("Mathematics");

  // Sync active subjects to avoid mismatch
  useEffect(() => {
    const subjectsForGrade = GRADE_SUBJECTS[selectedGrade] || ["Mathematics", "Science", "English Language Arts", "Social Studies"];
    if (!subjectsForGrade.includes(selectedSubject)) {
      setSelectedSubject(subjectsForGrade[0]);
    }
  }, [selectedGrade]);

  // Selected active assessment for workspace split
  const [activeAssessment, setActiveAssessment] = useState<any>(null);

  // Form modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState<any>(null);
  const [form, setForm] = useState({
    title: "",
    type: "quiz", // quiz, assignment, project
    maxScore: 10,
    dueDate: "",
    gradeLevel: "1",
    semester: "1",
    subject: "Mathematics"
  });

  // Grading Modal/Inline State
  const [gradingSubmission, setGradingSubmission] = useState<any>(null);
  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");

  // Student Solving Quiz State
  const [solvingAnswers, setSolvingAnswers] = useState<Record<string, string>>({});
  const [solvingText, setSolvingText] = useState("");
  const [isSubmittingSolve, setIsSubmittingSolve] = useState(false);

  // Report Card Overlay State
  const [reportCardStudentId, setReportCardStudentId] = useState<string | null>(null);
  const [reportCardData, setReportCardData] = useState<any>(null);

  // --- QUERIES ---

  // Get current student profile if they are a student
  const { data: studentProfile } = useQuery({
    queryKey: ["student-profile", userId],
    queryFn: async () => {
      const { data } = await api.get<any[]>("/students");
      return data.find((s: any) => s.userId === userId || s.userId?._id === userId);
    },
    enabled: !isStaff && !!userId,
    retry: false
  });

  // Get all assignments
  const { data: assignments, refetch: refetchAssignments } = useQuery({
    queryKey: ["resource", "assignments"],
    queryFn: () => listResource<any>("assignments"),
    retry: false
  });

  // Get all submissions
  const { data: submissions, refetch: refetchSubmissions } = useQuery({
    queryKey: ["resource", "submissions"],
    queryFn: () => listResource<any>("submissions"),
    retry: false
  });

  // Get all students (staff only)
  const { data: studentsList } = useQuery({
    queryKey: ["resource", "students"],
    queryFn: () => listResource<any>("students"),
    enabled: isStaff,
    retry: false
  });

  // --- HANDLERS ---

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const doc = await createResource<any>("assignments", {
        title: form.title,
        type: form.type,
        maxScore: Number(form.maxScore),
        dueDate: form.dueDate ? new Date(form.dueDate) : undefined,
        gradeLevel: form.gradeLevel,
        semester: form.semester,
        subject: form.subject,
        // Preset default constructivist questions if it is a quiz
        questions: form.type === "quiz" ? [
          {
            prompt: "Which choice best describes concrete hands-on operations?",
            choices: [
              "Drawing shapes and manipulating block models in sandboxes",
              "Memorizing formula structures from blackboard text definitions",
              "Skipping interactive simulators entirely to speed up resolution"
            ],
            correctAnswer: "a",
            points: 5
          },
          {
            prompt: "How does self-reflective checkpoint cycles help with retention?",
            choices: [
              "By creating long essays with generic templates",
              "By fostering metacognitive connection and building emotional self-regulation",
              "It has no noticeable scientific cognitive effect"
            ],
            correctAnswer: "b",
            points: 5
          }
        ] : []
      });
      alert(`Assessment "${form.title}" deployed successfully!`);
      setShowCreateModal(false);
      setEditingAssessment(null);
      setForm({
        title: "",
        type: "quiz",
        maxScore: 10,
        dueDate: "",
        gradeLevel: selectedGrade,
        semester: selectedSemester,
        subject: selectedSubject
      });
      refetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to deploy assessment.");
    }
  };

  const handleUpdateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAssessment) return;
    try {
      await api.patch(`/assignments/${editingAssessment._id}`, {
        title: form.title,
        type: form.type,
        maxScore: Number(form.maxScore),
        dueDate: form.dueDate ? new Date(form.dueDate) : undefined,
        gradeLevel: form.gradeLevel,
        semester: form.semester,
        subject: form.subject
      });
      alert(`Assessment "${form.title}" updated successfully!`);
      setShowCreateModal(false);
      setEditingAssessment(null);
      setForm({ title: "", type: "quiz", maxScore: 10, dueDate: "", gradeLevel: selectedGrade, semester: selectedSemester, subject: selectedSubject });
      refetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update assessment.");
    }
  };

  const handleDeleteAssignment = async (assignment: any) => {
    if (!confirm(`Are you sure you want to delete "${assignment.title}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/assignments/${assignment._id}`);
      alert(`Assessment "${assignment.title}" deleted successfully.`);
      if (activeAssessment?._id === assignment._id) setActiveAssessment(null);
      refetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete assessment.");
    }
  };

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;
    try {
      await api.patch(`/submissions/${gradingSubmission._id}`, {
        score: Number(gradeScore),
        feedback: gradeFeedback
      });
      alert("Grade authorized successfully!");
      setGradingSubmission(null);
      setGradeScore("");
      setGradeFeedback("");
      refetchSubmissions();
      refetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to record evaluation grade.");
    }
  };

  const handleStudentSubmit = async () => {
    if (!activeAssessment || !studentProfile) {
      alert("Missing active workspace context or student profile.");
      return;
    }
    setIsSubmittingSolve(true);
    try {
      const payload: any = {
        studentId: studentProfile._id,
        content: {
          answers: activeAssessment.type === "quiz" ? solvingAnswers : undefined,
          essayText: activeAssessment.type !== "quiz" ? solvingText : undefined
        },
        textContent: activeAssessment.type !== "quiz" ? solvingText : undefined
      };

      await api.post(`/assignments/${activeAssessment._id}/submit`, payload);
      alert("Assessment task solved and submitted successfully!");
      setSolvingAnswers({});
      setSolvingText("");
      refetchSubmissions();
      refetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to submit assessment response.");
    } finally {
      setIsSubmittingSolve(false);
    }
  };

  const handleOpenReportCard = async (studentId: string) => {
    try {
      const { data } = await api.get(`/grades/student/${studentId}/report-card`);
      setReportCardData(data);
      setReportCardStudentId(studentId);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to fetch student report card.");
    }
  };

  // Filter assignments matching active filters
  const filteredAssignments = assignments?.filter((item: any) => {
    return (
      String(item.gradeLevel || "1") === selectedGrade &&
      String(item.semester || "1") === selectedSemester &&
      String(item.subject || "General").toLowerCase() === selectedSubject.toLowerCase()
    );
  }) || [];

  // Reset active assessment if it doesn't match active filters
  useEffect(() => {
    if (activeAssessment) {
      const stillExists = filteredAssignments.some((a: any) => a._id === activeAssessment._id);
      if (!stillExists) {
        setActiveAssessment(filteredAssignments[0] || null);
      }
    } else if (filteredAssignments.length > 0) {
      setActiveAssessment(filteredAssignments[0]);
    }
  }, [selectedGrade, selectedSemester, selectedSubject, assignments]);

  // Compute stats for active assessment
  const activeSubmissions = submissions?.filter((s: any) => {
    const aid = typeof s.assignmentId === "object" ? s.assignmentId?._id : s.assignmentId;
    return String(aid) === String(activeAssessment?._id);
  }) || [];

  const classSize = isStaff ? (studentsList?.filter((s: any) => String(s.gradeLevel) === selectedGrade).length || 5) : 5;
  const completionRate = Math.min(100, Math.round((activeSubmissions.length / (classSize || 1)) * 100));

  const maxScoreAchieved = activeSubmissions.length
    ? Math.max(...activeSubmissions.map((s: any) => s.score ?? 0))
    : 0;

  const classAverage = activeSubmissions.length
    ? Math.round((activeSubmissions.reduce((sum: number, s: any) => sum + (s.score ?? 0), 0) / activeSubmissions.length) * 10) / 10
    : 0;

  // Student specific submission for the active assessment
  const studentSubmission = !isStaff && studentProfile && activeAssessment
    ? submissions?.find((s: any) => {
        const aid = typeof s.assignmentId === "object" ? s.assignmentId?._id : s.assignmentId;
        const sid = typeof s.studentId === "object" ? s.studentId?._id : s.studentId;
        return String(aid) === String(activeAssessment._id) && String(sid) === String(studentProfile._id);
      })
    : null;

  return (
    <div className="space-y-6 text-ink">
      {/* Top Banner Card */}
      <Card className="bg-white border border-slate-200">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-650">Pedagogical Evaluation OS</p>
            <h2 className="mt-1 text-2xl font-black text-ink">Gradebook & Assessments Orchestrator</h2>
            <p className="mt-2 max-w-4xl text-sm text-slate-600 font-medium">
              Deploy objective cognitive tests, essay rubrics, and final exams. Manage concrete solving tasks, grade rosters in split workspaces, and print official reports.
            </p>
          </div>
          {isStaff && (
            <button
              onClick={() => {
                setForm({
                  title: "",
                  type: "quiz",
                  maxScore: 10,
                  dueDate: "",
                  gradeLevel: selectedGrade,
                  semester: selectedSemester,
                  subject: selectedSubject
                });
                setShowCreateModal(true);
              }}
              className="btn-primary flex items-center gap-2 self-start lg:self-center shadow-lg hover:shadow-indigo-100"
            >
              <Plus size={16} /> Deploy New Assessment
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
              className={`flex-1 min-w-[70px] px-3 py-2.5 text-xs font-extrabold rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-slate-900 text-white shadow-md scale-[1.02]"
                  : "text-slate-600 hover:bg-slate-200 hover:text-ink"
              }`}
            >
              Grade {num}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* LEFT COLUMN: Semester, Subject & Assessment Library (5 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Semester Selector Bar */}
          <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-soft space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Semester</h4>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "1", label: "🍂 Semester 1" },
                { id: "2", label: "❄️ Semester 2" },
                { id: "3", label: "🌱 Semester 3" },
                { id: "4", label: "☀️ Semester 4" }
              ].map((sem) => (
                <button
                  key={sem.id}
                  onClick={() => setSelectedSemester(sem.id)}
                  className={`py-2 text-xs font-bold rounded-lg border transition ${
                    selectedSemester === sem.id
                      ? "bg-primary/5 border-indigo-250 text-indigo-700 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100"
                  }`}
                >
                  {sem.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject Navigation */}
          <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-soft space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Subject</h4>
            <div className="flex flex-col gap-1.5">
              {(GRADE_SUBJECTS[selectedGrade] || ["Mathematics", "Science", "English Language Arts", "Social Studies"]).map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`w-full text-left px-3 py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-between ${
                    selectedSubject === sub
                      ? "bg-slate-900 text-white shadow-md"
                      : "bg-white text-slate-650 hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <span>{sub}</span>
                  {selectedSubject === sub && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Assessment List */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-soft space-y-4">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <h3 className="font-extrabold text-ink text-sm">Assessments ({filteredAssignments.length})</h3>
              <span className="text-[10px] uppercase font-bold text-slate-400">Library Index</span>
            </div>

            {filteredAssignments.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-3">
                <BookOpen size={36} className="mx-auto text-slate-350" />
                <p className="text-xs font-semibold leading-relaxed">
                  No active assessment tasks catalogued under Grade {selectedGrade}, Semester {selectedSemester}, {selectedSubject}.
                </p>
                {isStaff && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="text-xs font-black text-primary hover:text-primary-dark underline"
                  >
                    Deploy First Task
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-[350px] overflow-y-auto pr-1">
                {filteredAssignments.map((item: any) => {
                  const isActive = activeAssessment?._id === item._id;
                  const dateStr = item.dueDate ? new Date(item.dueDate).toLocaleDateString() : "No date";
                  return (
                    <button
                      key={item._id}
                      onClick={() => setActiveAssessment(item)}
                      className={`w-full text-left p-3.5 rounded-xl border transition flex flex-col gap-2 ${
                        isActive
                          ? "bg-primary/5/70 border-indigo-250 shadow-sm"
                          : "bg-white border-slate-200 hover:border-indigo-200"
                      }`}
                    >
                      <div className="flex justify-between items-start w-full gap-2">
                        <span className="font-extrabold text-ink text-xs leading-snug line-clamp-2">
                          {item.title}
                        </span>
                        <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded shrink-0 ${
                          item.type === "quiz" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                        }`}>
                          {item.type}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold w-full border-t border-slate-100/50 pt-2">
                        <span className="flex items-center gap-1">
                          <Calendar size={11} /> {dateStr}
                        </span>
                        <span className="font-mono text-slate-700">{item.maxScore} pts</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Active Assessment Workspace Detail Panel (7 cols) */}
        <div className="lg:col-span-8">
          {!activeAssessment ? (
            <div className="bg-white border border-slate-200 p-16 rounded-3xl shadow-soft text-center space-y-4">
              <Clipboard size={64} className="text-slate-300 mx-auto animate-pulse" />
              <h3 className="text-lg font-black text-ink">Pedagogical Detail Workspace</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed font-semibold">
                Please select or create an assessment from the left catalog panel to launch the high-fidelity resolving, student scoring, and resolution tracking grid.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl shadow-soft overflow-hidden">
              {/* Workspace Header */}
              <div className="p-6 bg-gradient-to-r from-slate-950 to-slate-900 text-white">
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-primary-dark/80 border border-primary text-indigo-200 text-[10px] font-black tracking-wider uppercase px-2.5 py-0.5 rounded-full">
                        Grade {activeAssessment.gradeLevel} · Semester {activeAssessment.semester}
                      </span>
                      <span className="bg-white/10 text-slate-300 text-[10px] font-black uppercase px-2 py-0.5 rounded">
                        {activeAssessment.subject}
                      </span>
                    </div>
                    <h3 className="text-xl font-black mt-2 tracking-tight leading-tight">
                      {activeAssessment.title}
                    </h3>
                  </div>
                  <div className="flex items-start gap-3">
                    {isStaff && (
                      <div className="flex items-center gap-1.5">
                        <button
                          title="Edit Assessment"
                          onClick={() => {
                            setEditingAssessment(activeAssessment);
                            setForm({
                              title: activeAssessment.title,
                              type: activeAssessment.type || "quiz",
                              maxScore: activeAssessment.maxScore || 10,
                              dueDate: activeAssessment.dueDate ? new Date(activeAssessment.dueDate).toISOString().split("T")[0] : "",
                              gradeLevel: activeAssessment.gradeLevel || "1",
                              semester: activeAssessment.semester || "1",
                              subject: activeAssessment.subject || "Mathematics"
                            });
                            setShowCreateModal(true);
                          }}
                          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          title="Delete Assessment"
                          onClick={() => handleDeleteAssignment(activeAssessment)}
                          className="p-2 rounded-lg bg-white/10 hover:bg-red-500/30 text-slate-300 hover:text-red-300 transition"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Valuation</p>
                      <p className="text-2xl font-black text-secondary">{activeAssessment.maxScore} Points</p>
                      {activeAssessment.dueDate && (
                        <p className="text-[10px] text-slate-300 mt-1 font-semibold">
                          Due: {new Date(activeAssessment.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Assessment Stats Bar */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-4 border-b border-slate-150 text-center">
                <div className="border-r border-slate-200 p-2">
                  <span className="flex items-center justify-center gap-1.5 text-[10px] font-black uppercase text-slate-400">
                    <PieChart size={13} className="text-primary" /> Resolution Rate
                  </span>
                  <p className="text-lg font-black text-ink mt-1">{completionRate}%</p>
                </div>
                <div className="border-r border-slate-200 p-2">
                  <span className="flex items-center justify-center gap-1.5 text-[10px] font-black uppercase text-slate-400">
                    <Target size={13} className="text-emerald-500" /> Class Average
                  </span>
                  <p className="text-lg font-black text-ink mt-1">{classAverage} pts</p>
                </div>
                <div className="p-2">
                  <span className="flex items-center justify-center gap-1.5 text-[10px] font-black uppercase text-slate-400">
                    <Award size={13} className="text-amber-500" /> Max Score Achieved
                  </span>
                  <p className="text-lg font-black text-ink mt-1">{maxScoreAchieved} pts</p>
                </div>
              </div>

              <div className="p-6">
                {/* --- STUDENT SOLVING WORKSPACE --- */}
                {!isStaff && (
                  <div className="space-y-6">
                    <div className="border-b pb-3 flex justify-between items-center">
                      <h4 className="font-extrabold text-ink text-sm">Resolved Workspace (Student Mode)</h4>
                      <span className="text-xs text-primary font-extrabold">Active Resolver</span>
                    </div>

                    {studentSubmission ? (
                      <div className="bg-emerald-50/70 border border-emerald-150 p-6 rounded-2xl space-y-4">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="text-emerald-600 shrink-0" size={28} />
                          <div>
                            <h5 className="font-extrabold text-ink text-sm">Assessment Response Submitted!</h5>
                            <p className="text-xs text-slate-500 font-semibold mt-0.5">
                              Catalogued: {new Date(studentSubmission.submittedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="grid gap-3 pt-3 border-t border-emerald-200/50 text-xs">
                          <div className="flex justify-between items-center bg-white p-3 rounded-lg border border-emerald-100 font-bold">
                            <span className="text-slate-500">Evaluation Score Authorized</span>
                            <span className="text-sm font-black text-emerald-600">
                              {studentSubmission.score !== undefined ? `${studentSubmission.score}/${activeAssessment.maxScore} Points` : "Awaiting Teacher Grade"}
                            </span>
                          </div>

                          {studentSubmission.feedback && (
                            <div className="bg-white p-3 rounded-lg border border-emerald-100">
                              <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Pedagogical Feedback</span>
                              <p className="italic text-slate-700 font-semibold font-mono">"{studentSubmission.feedback}"</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {activeAssessment.type === "quiz" ? (
                          <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                            <p className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">Objective Quiz Questions</p>
                            
                            {(activeAssessment.questions && activeAssessment.questions.length > 0 ? activeAssessment.questions : [
                              {
                                prompt: "Which constructivist step best supports self-regulated inquiry?",
                                choices: [
                                  "Virtual Grid / Physics coefficient Sandbox Practice",
                                  "Memorizing raw definitions before playing visual blocks",
                                  "Skipping explanation checks entirely to save time"
                                ],
                                correctAnswer: "a"
                              },
                              {
                                prompt: "Why is tracking daily attendance rates dynamically helpful?",
                                choices: [
                                  "It makes parents type text reviews constantly",
                                  "It flags drop-out risks and schedules parent alerts",
                                  "It does not provide any real data insight"
                                ],
                                correctAnswer: "b"
                              }
                            ]).map((q: any, qIndex: number) => (
                              <div key={qIndex} className="bg-white p-4 rounded-xl border border-slate-150 space-y-3 shadow-soft">
                                <p className="text-xs font-black text-slate-800">
                                  {qIndex + 1}. {q.prompt}
                                </p>
                                <div className="space-y-2">
                                  {(q.choices || []).map((choice: string, cIdx: number) => {
                                    const charCode = String.fromCharCode(97 + cIdx); // a, b, c
                                    const isChosen = solvingAnswers[String(qIndex)] === charCode;
                                    return (
                                      <label
                                        key={cIdx}
                                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                                          isChosen ? "bg-primary/5/50 border-indigo-300" : "bg-white border-slate-200 hover:bg-slate-50"
                                        }`}
                                      >
                                        <input
                                          type="radio"
                                          name={`q-${qIndex}`}
                                          checked={isChosen}
                                          onChange={() => setSolvingAnswers({ ...solvingAnswers, [String(qIndex)]: charCode })}
                                          className="accent-primary shrink-0"
                                        />
                                        <span className="text-xs font-bold text-slate-700">{choice}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-2 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wide">
                              Persuasive Essay / Project Submission Writeup *
                            </label>
                            <p className="text-[11px] text-slate-500 font-semibold mb-2">
                              Provide a complete detailed essay response addressing this assessment prompt. Keep your outline clear and comprehensive.
                            </p>
                            <textarea
                              className="w-full text-xs font-medium border border-slate-350 rounded-xl p-3 h-40 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
                              placeholder="Type your essay assignment proposal and core outline here..."
                              value={solvingText}
                              onChange={(e) => setSolvingText(e.target.value)}
                            />
                          </div>
                        )}

                        <button
                          onClick={handleStudentSubmit}
                          disabled={isSubmittingSolve}
                          className="w-full btn-primary py-3 flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 hover:shadow-indigo-200"
                        >
                          <CheckCircle size={16} /> {isSubmittingSolve ? "Authorizing Submission..." : "Submit Resolved Response"}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* --- TEACHER / ADMIN GRADING WORKSPACE --- */}
                {isStaff && (
                  <div className="space-y-6">
                    <div className="border-b pb-3 flex justify-between items-center">
                      <h4 className="font-extrabold text-ink text-sm">Grading & evaluation Desk</h4>
                      <span className="text-[10px] uppercase font-black bg-primary/5 border border-primary/20 text-indigo-650 px-2 py-0.5 rounded">
                        Roster Grid
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-soft">
                      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-50 font-bold text-slate-500">
                          <tr>
                            <th className="px-5 py-3">Student Name</th>
                            <th className="px-5 py-3">Submitted At</th>
                            <th className="px-5 py-3">Submission Details</th>
                            <th className="px-5 py-3">Grade score</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                          {activeSubmissions.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-5 py-10 text-center text-slate-400 font-medium">
                                No student submissions catalogued for this assessment yet.
                              </td>
                            </tr>
                          ) : (
                            activeSubmissions.map((sub: any) => {
                              const sName = sub.studentId?.fullName || sub.studentId?.studentId || "Student Roster";
                              return (
                                <tr key={sub._id} className="hover:bg-slate-50 transition">
                                  <td className="px-5 py-4">
                                    <span className="flex items-center gap-1.5 text-ink font-extrabold">
                                      <User size={13} className="text-slate-400 shrink-0" />
                                      {sName}
                                    </span>
                                  </td>
                                  <td className="px-5 py-4 text-slate-500 text-[10px] font-bold">
                                    {new Date(sub.submittedAt).toLocaleDateString()}
                                  </td>
                                  <td className="px-5 py-4 text-[11px] font-medium max-w-[200px] truncate">
                                    {sub.textContent ? (
                                      <span className="italic text-slate-600">"{sub.textContent}"</span>
                                    ) : sub.content?.answers ? (
                                      <span className="text-indigo-650 font-bold">Auto-graded Quiz</span>
                                    ) : (
                                      <span className="text-slate-400">Empty response</span>
                                    )}
                                  </td>
                                  <td className="px-5 py-4">
                                    {sub.score !== undefined ? (
                                      <div>
                                        <span className="font-black text-emerald-600">{sub.score}</span>
                                        <span className="text-slate-400 font-bold">/{activeAssessment.maxScore}</span>
                                        {sub.feedback && (
                                          <p className="text-[10px] text-slate-450 italic mt-0.5 leading-snug line-clamp-1">
                                            "{sub.feedback}"
                                          </p>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="inline-block text-[9px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                                        Pending Grade
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-5 py-4 text-right">
                                    <button
                                      onClick={() => {
                                        setGradingSubmission(sub);
                                        setGradeScore(String(sub.score ?? ""));
                                        setGradeFeedback(sub.feedback ?? "");
                                      }}
                                      className="btn-secondary text-[10px] px-2.5 py-1.5 hover:bg-slate-100 font-extrabold"
                                    >
                                      Evaluate / Grade
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- EVALUATION / GRADING DRAWER/MODAL FOR STAFF --- */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-150">
              <h3 className="font-extrabold text-ink text-base">Pedagogical Evaluation</h3>
              <button
                onClick={() => setGradingSubmission(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleGradeSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Student Profile</p>
                <p className="text-sm font-black mt-0.5 text-ink">
                  {gradingSubmission.studentId?.fullName || "Student Roster"}
                </p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Submitted Response Text</p>
                <div className="text-[11px] italic bg-slate-50 border p-3.5 rounded-xl mt-1 text-slate-700 leading-normal font-mono max-h-32 overflow-y-auto">
                  "{gradingSubmission.textContent || "Auto-graded objective quiz response content."}"
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-wide">Assign Numerical Score *</span>
                <input
                  type="number"
                  min="0"
                  max={activeAssessment?.maxScore || 100}
                  required
                  className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder={`Max Score: ${activeAssessment?.maxScore || 10}`}
                  value={gradeScore}
                  onChange={(e) => setGradeScore(e.target.value)}
                />
              </label>

              <label className="block space-y-1">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-wide">Pedagogical Feedback</span>
                <textarea
                  className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2.5 h-20 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Provide pedagogical feedback and trait advice here..."
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                />
              </label>

              <button type="submit" className="w-full btn-primary py-3">
                Authorize Grade Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- CREATE ASSESSMENT DIALOG FOR STAFF --- */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-150">
              <h3 className="font-extrabold text-ink text-base">{editingAssessment ? "Edit Assessment" : "Deploy Curricular Assessment"}</h3>
              <button
                onClick={() => { setShowCreateModal(false); setEditingAssessment(null); }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={editingAssessment ? handleUpdateAssignment : handleCreateAssignment} className="p-6 space-y-4 text-xs font-semibold">
              <label className="block space-y-1">
                <span className="text-slate-500 text-[10px] font-black uppercase tracking-wide">Title / Subject Evaluation Unit *</span>
                <input
                  type="text"
                  required
                  className="w-full text-xs font-semibold border border-slate-350 rounded-lg p-2.5 bg-white text-slate-850"
                  placeholder="e.g. Chapter 2 Quiz: Trait Generations"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-slate-550 text-[10px] font-black uppercase tracking-wide">Assessment Format</span>
                  <select
                    className="w-full text-xs font-semibold border border-slate-350 rounded-lg p-2.5 bg-white text-slate-750"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="quiz">Objective Quiz</option>
                    <option value="assignment">Persuasive Essay Rubric</option>
                    <option value="project">Project Work</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-550 text-[10px] font-black uppercase tracking-wide">Max Points Score</span>
                  <input
                    type="number"
                    min="1"
                    className="w-full text-xs font-semibold border border-slate-355 rounded-lg p-2.5 bg-white text-slate-800"
                    value={form.maxScore}
                    onChange={(e) => setForm({ ...form, maxScore: Number(e.target.value) })}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-slate-550 text-[10px] font-black uppercase tracking-wide">Grade Scope</span>
                  <select
                    className="w-full text-xs font-semibold border border-slate-355 rounded-lg p-2.5 bg-white text-slate-800"
                    value={form.gradeLevel}
                    onChange={(e) => setForm({ ...form, gradeLevel: e.target.value })}
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i} value={String(i + 1)}>
                        Grade {i + 1}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-550 text-[10px] font-black uppercase tracking-wide">Semester</span>
                  <select
                    className="w-full text-xs font-semibold border border-slate-355 rounded-lg p-2.5 bg-white text-slate-800"
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="3">Semester 3</option>
                    <option value="4">Semester 4</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-slate-550 text-[10px] font-black uppercase tracking-wide">Subject</span>
                <select
                  className="w-full text-xs font-semibold border border-slate-355 rounded-lg p-2.5 bg-white text-slate-800"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                >
                  {(GRADE_SUBJECTS[form.gradeLevel] || ["Mathematics", "Science", "English Language Arts", "Social Studies"]).map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-slate-550 text-[10px] font-black uppercase tracking-wide">Submission Deadline *</span>
                <input
                  type="date"
                  className="w-full text-xs font-semibold border border-slate-350 rounded-lg p-2.5 bg-white text-slate-800"
                  required
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </label>

              <button type="submit" className="w-full btn-primary py-3 shadow-lg shadow-indigo-50">
                {editingAssessment ? "Save Changes" : "Deploy to Student Roster"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
