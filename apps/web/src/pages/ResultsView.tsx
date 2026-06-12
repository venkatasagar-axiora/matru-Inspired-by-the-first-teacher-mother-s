import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap, CheckCircle, Award, X, FileText } from "lucide-react";
import { api, listResource } from "../api/client";
import { Card } from "../components/Card";
import { AttendanceChart, EngagementChart, GradeChart } from "../components/Charts";

export function ResultsView({ role, userId }: { role: string; userId?: string }) {
  const isStaff = role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher";
  const [resultsTab, setResultsTab] = useState<"student" | "teacher" | "report-card">("student");
  
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [reportCardData, setReportCardData] = useState<any>(null);
  const [loadingReportCard, setLoadingReportCard] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [detailsTab, setDetailsTab] = useState<"all" | "sem1" | "sem2">("all");
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "detail">("list");

  // Fetch student roster for report cards
  const { data: studentsList } = useQuery({
    queryKey: ["resource", "students"],
    queryFn: () => listResource<any>("students"),
    enabled: isStaff,
    retry: false
  });

  // Set default selected student for staff
  useEffect(() => {
    if (isStaff && studentsList && studentsList.length > 0 && !selectedStudentId) {
      setSelectedStudentId(studentsList[0]._id);
    }
  }, [isStaff, studentsList, selectedStudentId]);

  // Load report card for selected student
  useEffect(() => {
    if (selectedStudentId) {
      setLoadingReportCard(true);
      api.get(`/grades/student/${selectedStudentId}/report-card`)
        .then(({ data }) => {
          setReportCardData(data);
        })
        .catch((err) => {
          console.error("Failed to fetch student report card:", err);
        })
        .finally(() => {
          setLoadingReportCard(false);
        });
    }
  }, [selectedStudentId]);

  // If student or parent, load their report card directly if they go to report card tab
  useEffect(() => {
    if (!isStaff && resultsTab === "report-card" && userId) {
      api.get("/students").then(({ data }) => {
        const matchingStudent = data.find((s: any) => s.userId === userId || s.userId?._id === userId);
        if (matchingStudent) {
          setSelectedStudentId(matchingStudent._id);
        }
      });
    }
  }, [resultsTab, isStaff, userId]);

  const filteredStudents = studentsList?.filter((s: any) =>
    (s.fullName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.studentId || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group grades by semester for display
  const gradesList = reportCardData?.grades || [];
  const sem1Grades = gradesList.filter((g: any) => String(g.courseId?.semester || "1") === "1");
  const sem2Grades = gradesList.filter((g: any) => String(g.courseId?.semester || "1") === "2");

  const sem1Avg = sem1Grades.length ? Math.round(sem1Grades.reduce((sum: number, g: any) => sum + g.score, 0) / sem1Grades.length) : 0;
  const sem2Avg = sem2Grades.length ? Math.round(sem2Grades.reduce((sum: number, g: any) => sum + g.score, 0) / sem2Grades.length) : 0;

  return (
    <div className="space-y-6 text-slate-800">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary font-bold">Academic Performance & Analytics</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">Results and Performance Index</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-650 font-medium">
              Inspect school-wide student achievement matrices, teacher instruction indices, and generate high-fidelity official report cards.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 self-start lg:self-center">
            <button
              onClick={() => setResultsTab("student")}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                resultsTab === "student" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"
              }`}
            >
              📊 Student Stats
            </button>
            <button
              onClick={() => setResultsTab("teacher")}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                resultsTab === "teacher" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"
              }`}
            >
              🎓 Teacher Stats
            </button>
            <button
              onClick={() => setResultsTab("report-card")}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                resultsTab === "report-card" ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"
              }`}
            >
              📜 Official Report Cards
            </button>
          </div>
        </div>
      </Card>

      {/* --- STUDENT STATS TAB --- */}
      {resultsTab === "student" && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-soft flex items-center gap-4">
              <div className="p-3 bg-primary/5 text-indigo-650 rounded-lg">
                <GraduationCap size={24} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">School-wide GPA Average</p>
                <p className="text-2xl font-black text-ink mt-1">3.58</p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-soft flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Attendance Average</p>
                <p className="text-2xl font-black text-ink mt-1">94.2%</p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-soft flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <Award size={24} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Syllabus Completion Index</p>
                <p className="text-2xl font-black text-ink mt-1">87.5%</p>
              </div>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <AttendanceChart />
            <GradeChart />
            <EngagementChart />
          </div>
        </div>
      )}

      {/* --- TEACHER STATS TAB --- */}
      {resultsTab === "teacher" && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-soft">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-extrabold text-ink">Faculty Instructional Performance Stats</h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">Track average GPA grading index, total assignments graded, and course mastery completion.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 font-bold text-slate-655 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Faculty Member</th>
                    <th className="px-6 py-4">Average Class GPA</th>
                    <th className="px-6 py-4">Assignments Graded</th>
                    <th className="px-6 py-4">Syllabus Progress</th>
                    <th className="px-6 py-4">Student Evaluation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  {[
                    { name: "Dr. Elena Hart", gpa: "3.72", graded: 142, progress: "92%", rating: "⭐ 4.9" },
                    { name: "Ms. Sarah Jenkins", gpa: "3.45", graded: 98, progress: "85%", rating: "⭐ 4.7" },
                    { name: "Mr. Marcus Chen", gpa: "3.81", graded: 120, progress: "95%", rating: "⭐ 4.8" },
                    { name: "Dr. Alistair Vance", gpa: "3.38", graded: 76, progress: "81%", rating: "⭐ 4.5" }
                  ].map((teacher, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-extrabold text-ink">{teacher.name}</td>
                      <td className="px-6 py-4">
                        <span className="text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-xs font-black">
                          {teacher.gpa}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">{teacher.graded} evaluations</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-slate-150 h-2 rounded-full overflow-hidden">
                            <div className="bg-primary h-full rounded-full" style={{ width: teacher.progress }} />
                          </div>
                          <span className="text-xs text-slate-650">{teacher.progress}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-slate-800">{teacher.rating} / 5.0</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- REPORT CARDS TAB --- */}
      {resultsTab === "report-card" && (
        <div className="space-y-6">
          {isStaff ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Pane: Student Roster List */}
              <div className={`space-y-4 lg:col-span-5 ${mobileView === "detail" ? "hidden lg:block" : "block"}`}>
                <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-xl shadow-soft">
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 bg-slate-55 focus:outline-none focus:ring-2 focus:ring-primary/20 font-semibold text-slate-800"
                  />
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-2 shadow-soft divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                  <div className="px-3 py-2 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                    Enrolled Students ({filteredStudents?.length || 0})
                  </div>
                  {filteredStudents?.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 font-semibold text-xs">
                      No matching student records.
                    </div>
                  ) : (
                    filteredStudents?.map((student: any) => {
                      const isSelected = selectedStudentId === student._id;
                      return (
                        <button
                          key={student._id}
                          onClick={() => {
                            setSelectedStudentId(student._id);
                            setMobileView("detail");
                          }}
                          className={`w-full text-left p-3 rounded-lg transition flex items-center justify-between group ${
                            isSelected 
                              ? "bg-slate-900 text-white" 
                              : "hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-black">{student.fullName}</p>
                            <p className={`text-[10px] font-bold mt-0.5 ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                              Class {student.gradeLevel} • ID: {student.studentId}
                            </p>
                          </div>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                            isSelected ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-primary/5 group-hover:text-indigo-650"
                          }`}>
                            View Profile
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Pane: Student Report Dashboard */}
              <div className={`lg:col-span-7 ${mobileView === "list" ? "hidden lg:block" : "block"}`}>
                {/* Back button on Mobile */}
                {mobileView === "detail" && (
                  <button
                    onClick={() => setMobileView("list")}
                    className="mb-4 lg:hidden text-xs font-extrabold text-primary hover:text-primary-dark flex items-center gap-1 bg-slate-100 px-3 py-2 rounded-lg"
                  >
                    ← Back to Student List
                  </button>
                )}

                {loadingReportCard ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 font-semibold animate-pulse shadow-soft">
                    Aggregating semester logs...
                  </div>
                ) : reportCardData ? (
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-soft overflow-hidden">
                    {/* Header Banner */}
                    <div className="bg-slate-950 text-white p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative">
                      <span className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                      <div>
                        <span className="text-[9px] bg-white/15 text-indigo-350 border border-primary/30 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Academic Report Profile
                        </span>
                        <h3 className="text-base font-black mt-2">{reportCardData.student.fullName}</h3>
                        <p className="text-xs text-slate-350 font-semibold mt-0.5">
                          Grade {reportCardData.student.gradeLevel} • Admission #: {reportCardData.student.studentId}
                        </p>
                      </div>
                      <button
                        onClick={() => setShowPrintPreview(true)}
                        className="bg-white/10 hover:bg-white/20 text-white border border-white/15 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-stretch sm:self-auto justify-center"
                      >
                        <FileText size={14} /> Printable Report Card
                      </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-slate-100 bg-slate-50/50 p-2 gap-1.5">
                      {[
                        { id: "all", label: "Overall Summary" },
                        { id: "sem1", label: "Semester 1 Breakdown" },
                        { id: "sem2", label: "Semester 2 Breakdown" }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setDetailsTab(tab.id as any)}
                          className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition ${
                            detailsTab === tab.id
                              ? "bg-slate-900 text-white shadow-sm"
                              : "text-slate-600 hover:bg-slate-200 hover:text-ink"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      {detailsTab === "all" && (
                        <div className="space-y-6">
                          {/* Key Indicators */}
                          <div className="grid grid-cols-3 gap-3">
                            <div className="bg-primary/5/40 border border-primary/20 rounded-xl p-4 text-center">
                              <p className="text-[10px] text-primary-light font-extrabold uppercase">Cumulative Avg</p>
                              <p className="text-xl font-black text-indigo-700 mt-1">{reportCardData.average}%</p>
                              <span className="inline-block text-[9px] font-black bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded mt-1.5 uppercase">
                                Grade {reportCardData.letterGrade}
                              </span>
                            </div>
                            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 text-center">
                              <p className="text-[10px] text-slate-450 font-extrabold uppercase">Semester 1 Avg</p>
                              <p className="text-xl font-black text-slate-800 mt-1">{sem1Avg}%</p>
                              <span className="inline-block text-[9px] font-black bg-slate-100 text-slate-650 px-1.5 py-0.5 rounded mt-1.5 uppercase">
                                Grade {toLetterGrade(sem1Avg)}
                              </span>
                            </div>
                            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 text-center">
                              <p className="text-[10px] text-slate-450 font-extrabold uppercase">Semester 2 Avg</p>
                              <p className="text-xl font-black text-slate-800 mt-1">{sem2Avg}%</p>
                              <span className="inline-block text-[9px] font-black bg-slate-100 text-slate-655 px-1.5 py-0.5 rounded mt-1.5 uppercase">
                                Grade {toLetterGrade(sem2Avg)}
                              </span>
                            </div>
                          </div>

                          {/* All Courses List */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Course Summary</h4>
                            <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                              {reportCardData.grades.map((grade: any, idx: number) => (
                                <div key={idx} className="flex justify-between items-center p-3.5 hover:bg-slate-50/50 transition">
                                  <div>
                                    <p className="text-xs font-black text-ink">{grade.courseId?.title ?? "General Course"}</p>
                                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                      Semester {grade.courseId?.semester || "1"} • Graded on {new Date(grade.gradedAt).toLocaleDateString()}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="text-xs font-black text-slate-700">{grade.score}%</span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                      grade.letterGrade === "A" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                      grade.letterGrade === "B" ? "bg-primary/5 text-indigo-700 border border-primary/20" :
                                      grade.letterGrade === "C" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                      "bg-red-50 text-red-700 border border-red-100"
                                    }`}>
                                      {grade.letterGrade}
                                    </span>
                                  </div>
                                </div>
                              ))}
                              {reportCardData.grades.length === 0 && (
                                <p className="text-xs text-slate-400 text-center py-6 font-semibold">No grades recorded yet.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {detailsTab === "sem1" && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-black uppercase text-slate-450 tracking-wider">Semester 1 Records</h4>
                            <span className="text-xs font-black text-indigo-650 bg-primary/5 px-2 py-0.5 rounded border border-primary/20">
                              Average: {sem1Avg}% ({toLetterGrade(sem1Avg)})
                            </span>
                          </div>
                          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                            {sem1Grades.map((grade: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center p-3.5 hover:bg-slate-50/50 transition">
                                <div>
                                  <p className="text-xs font-black text-ink">{grade.courseId?.title ?? "General Course"}</p>
                                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                    Graded: {new Date(grade.gradedAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-xs font-black text-slate-700">{grade.score}%</span>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                    grade.letterGrade === "A" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                    grade.letterGrade === "B" ? "bg-primary/5 text-indigo-700 border border-primary/20" :
                                    grade.letterGrade === "C" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                    "bg-red-50 text-red-700 border border-red-100"
                                  }`}>
                                    {grade.letterGrade}
                                  </span>
                                </div>
                              </div>
                            ))}
                            {sem1Grades.length === 0 && (
                              <p className="text-xs text-slate-400 text-center py-6 font-semibold">No Semester 1 entries recorded.</p>
                            )}
                          </div>
                        </div>
                      )}

                      {detailsTab === "sem2" && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-black uppercase text-slate-455 tracking-wider">Semester 2 Records</h4>
                            <span className="text-xs font-black text-indigo-650 bg-primary/5 px-2 py-0.5 rounded border border-primary/20">
                              Average: {sem2Avg}% ({toLetterGrade(sem2Avg)})
                            </span>
                          </div>
                          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                            {sem2Grades.map((grade: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center p-3.5 hover:bg-slate-50/50 transition">
                                <div>
                                  <p className="text-xs font-black text-ink">{grade.courseId?.title ?? "General Course"}</p>
                                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                    Graded: {new Date(grade.gradedAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-xs font-black text-slate-700">{grade.score}%</span>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                    grade.letterGrade === "A" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                    grade.letterGrade === "B" ? "bg-primary/5 text-indigo-700 border border-primary/20" :
                                    grade.letterGrade === "C" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                    "bg-red-55 text-red-700 border border-red-100"
                                  }`}>
                                    {grade.letterGrade}
                                  </span>
                                </div>
                              </div>
                            ))}
                            {sem2Grades.length === 0 && (
                              <p className="text-xs text-slate-400 text-center py-6 font-semibold">No Semester 2 entries recorded.</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400 font-semibold shadow-soft">
                    Select a student from the roster list to preview academic progress sheets.
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Student / Parent View: Simple Full Width Screen */
            <div className="max-w-3xl mx-auto space-y-6">
              {loadingReportCard ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-450 font-semibold animate-pulse shadow-soft">
                  Generating academic transcript records...
                </div>
              ) : reportCardData ? (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-soft overflow-hidden">
                  {/* Banner */}
                  <div className="bg-slate-950 text-white p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative">
                    <span className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                    <div>
                      <span className="text-[9px] bg-white/15 text-indigo-305 border border-primary/30 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        My Academic Roster
                      </span>
                      <h3 className="text-base font-black mt-2">{reportCardData.student.fullName}</h3>
                      <p className="text-xs text-slate-350 font-semibold mt-0.5">
                        Grade {reportCardData.student.gradeLevel} • Student ID: {reportCardData.student.studentId}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowPrintPreview(true)}
                      className="bg-white/10 hover:bg-white/20 text-white border border-white/15 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-stretch sm:self-auto justify-center shadow-sm"
                    >
                      <FileText size={14} /> View Printable PDF Card
                    </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-slate-100 bg-slate-50/50 p-2 gap-1.5">
                    {[
                      { id: "all", label: "Overall Summary" },
                      { id: "sem1", label: "Semester 1 Details" },
                      { id: "sem2", label: "Semester 2 Details" }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setDetailsTab(tab.id as any)}
                        className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition ${
                          detailsTab === tab.id
                            ? "bg-slate-900 text-white shadow-sm"
                            : "text-slate-655 hover:bg-slate-200 hover:text-ink"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Details Body */}
                  <div className="p-5">
                    {detailsTab === "all" && (
                      <div className="space-y-6">
                        {/* Summary Metrics */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="bg-primary/5/40 border border-primary/20 rounded-xl p-4 text-center">
                            <p className="text-[10px] text-primary-light font-extrabold uppercase">Cumulative Avg</p>
                            <p className="text-xl font-black text-indigo-700 mt-1">{reportCardData.average}%</p>
                            <span className="inline-block text-[9px] font-black bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded mt-1.5 uppercase">
                              Grade {reportCardData.letterGrade}
                            </span>
                          </div>
                          <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 text-center">
                            <p className="text-[10px] text-slate-455 font-extrabold uppercase">Semester 1 Avg</p>
                            <p className="text-xl font-black text-slate-800 mt-1">{sem1Avg}%</p>
                            <span className="inline-block text-[9px] font-black bg-slate-100 text-slate-650 px-1.5 py-0.5 rounded mt-1.5 uppercase">
                              Grade {toLetterGrade(sem1Avg)}
                            </span>
                          </div>
                          <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 text-center">
                            <p className="text-[10px] text-slate-455 font-extrabold uppercase">Semester 2 Avg</p>
                            <p className="text-xl font-black text-slate-800 mt-1">{sem2Avg}%</p>
                            <span className="inline-block text-[9px] font-black bg-slate-100 text-slate-655 px-1.5 py-0.5 rounded mt-1.5 uppercase">
                              Grade {toLetterGrade(sem2Avg)}
                            </span>
                          </div>
                        </div>

                        {/* All Grades */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">My Course List</h4>
                          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                            {reportCardData.grades.map((grade: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center p-3.5 hover:bg-slate-50/50 transition">
                                <div>
                                  <p className="text-xs font-black text-ink">{grade.courseId?.title ?? "General Course"}</p>
                                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                    Semester {grade.courseId?.semester || "1"} • Graded on {new Date(grade.gradedAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-xs font-black text-slate-700">{grade.score}%</span>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                    grade.letterGrade === "A" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                    grade.letterGrade === "B" ? "bg-primary/5 text-indigo-700 border border-primary/20" :
                                    grade.letterGrade === "C" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                    "bg-red-50 text-red-700 border border-red-100"
                                  }`}>
                                    {grade.letterGrade}
                                  </span>
                                </div>
                              </div>
                            ))}
                            {reportCardData.grades.length === 0 && (
                              <p className="text-xs text-slate-400 text-center py-6 font-semibold">No grades recorded yet.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {detailsTab === "sem1" && (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-black uppercase text-slate-455 tracking-wider">Semester 1 Courses</h4>
                          <span className="text-xs font-black text-indigo-650 bg-primary/5 px-2 py-0.5 rounded border border-primary/20">
                            Sem 1 Average: {sem1Avg}% ({toLetterGrade(sem1Avg)})
                          </span>
                        </div>
                        <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                          {sem1Grades.map((grade: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center p-3.5 hover:bg-slate-50/50 transition">
                              <div>
                                <p className="text-xs font-black text-ink">{grade.courseId?.title ?? "General Course"}</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                  Graded: {new Date(grade.gradedAt).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-black text-slate-700">{grade.score}%</span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                  grade.letterGrade === "A" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                  grade.letterGrade === "B" ? "bg-primary/5 text-indigo-700 border border-primary/20" :
                                  grade.letterGrade === "C" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                  "bg-red-50 text-red-700 border border-red-100"
                                }`}>
                                  {grade.letterGrade}
                                </span>
                              </div>
                            </div>
                          ))}
                          {sem1Grades.length === 0 && (
                            <p className="text-xs text-slate-400 text-center py-6 font-semibold">No Semester 1 entries recorded.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {detailsTab === "sem2" && (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-black uppercase text-slate-455 tracking-wider">Semester 2 Courses</h4>
                          <span className="text-xs font-black text-indigo-650 bg-primary/5 px-2 py-0.5 rounded border border-primary/20">
                            Sem 2 Average: {sem2Avg}% ({toLetterGrade(sem2Avg)})
                          </span>
                        </div>
                        <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                          {sem2Grades.map((grade: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center p-3.5 hover:bg-slate-50/50 transition">
                              <div>
                                <p className="text-xs font-black text-ink">{grade.courseId?.title ?? "General Course"}</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                  Graded: {new Date(grade.gradedAt).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-black text-slate-700">{grade.score}%</span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                  grade.letterGrade === "A" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                                  grade.letterGrade === "B" ? "bg-primary/5 text-indigo-700 border border-primary/20" :
                                  grade.letterGrade === "C" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                                  "bg-red-50 text-red-700 border border-red-100"
                                }`}>
                                  {grade.letterGrade}
                                </span>
                              </div>
                            </div>
                          ))}
                          {sem2Grades.length === 0 && (
                            <p className="text-xs text-slate-400 text-center py-6 font-semibold">No Semester 2 entries recorded.</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 p-8 rounded-xl text-center space-y-4 shadow-soft">
                  <GraduationCap size={48} className="text-primary mx-auto animate-bounce" />
                  <h3 className="text-lg font-extrabold text-ink">Official Academic Report Card</h3>
                  <p className="text-sm text-slate-655 max-w-md mx-auto">
                    No academic records available for your profile. Please check back later.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* --- EXQUISITE PRINTABLE REPORT CARD PREVIEW OVERLAY --- */}
      {showPrintPreview && reportCardData && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-md flex justify-center items-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border overflow-hidden relative animate-scale-in">
            <button
              onClick={() => {
                setShowPrintPreview(false);
              }}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-700"
            >
              <X size={22} />
            </button>
            <div className="p-6 space-y-6">
              {/* Gorgeous visual template container dangerouslySetInnerHTML */}
              <div
                className="shadow-soft rounded-xl border border-slate-150 p-6 bg-slate-50 text-slate-850 overflow-y-auto max-h-[70vh]"
                dangerouslySetInnerHTML={{ __html: reportCardData.htmlReportCard || reportCardData.html }}
              />

              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  onClick={() => window.print()}
                  className="btn-secondary text-xs px-5 py-2 flex items-center gap-1.5"
                >
                  <FileText size={15} /> Local PDF Print
                </button>
                <button
                  onClick={() => {
                    setShowPrintPreview(false);
                  }}
                  className="btn-primary text-xs px-5 py-2"
                >
                  Close Grade Panel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function toLetterGrade(percent: number) {
  if (percent >= 90) return "A";
  if (percent >= 80) return "B";
  if (percent >= 70) return "C";
  if (percent >= 60) return "D";
  return "F";
}
