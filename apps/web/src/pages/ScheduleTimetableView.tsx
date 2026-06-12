import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Plus, X, AlertTriangle, User, Home, Clock } from "lucide-react";
import { api, listResource, createResource, getStoredUser } from "../api/client";
import { Card } from "../components/Card";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

export function ScheduleTimetableView({ role }: { role: string }) {
  const currentUser = getStoredUser();
  const isStaff = role === "admin" || role === "org_admin" || role === "superadmin" || role === "teacher";

  // Create Period Modal
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    dayOfWeek: "Monday",
    period: 1,
    subject: "Mathematics",
    room: "Room 101",
    teacherId: "",
    selectedStudents: [] as string[]
  });

  // Schedule conflict warning text
  const [conflictError, setConflictError] = useState<string | null>(null);

  // Queries
  const { data: scheduleList, refetch } = useQuery({
    queryKey: ["resource", "schedule"],
    queryFn: () => listResource<any>("schedule"),
    retry: false
  });

  const { data: teachersList } = useQuery({
    queryKey: ["resource", "teachers"],
    queryFn: () => listResource<any>("users").then((list) => list.filter((u: any) => u.role === "teacher")),
    enabled: showModal,
    retry: false
  });

  const { data: studentsList } = useQuery({
    queryKey: ["resource", "students"],
    queryFn: () => listResource<any>("students"),
    enabled: showModal,
    retry: false
  });

  const handleCreatePeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError(null);
    try {
      await createResource("schedule", {
        dayOfWeek: form.dayOfWeek,
        period: Number(form.period),
        subject: form.subject,
        room: form.room,
        teacherId: form.teacherId || undefined,
        students: form.selectedStudents.length ? form.selectedStudents : undefined
      });

      alert("Schedule period booked successfully!");
      setShowModal(false);
      setForm({
        dayOfWeek: "Monday",
        period: 1,
        subject: "Mathematics",
        room: "Room 101",
        teacherId: "",
        selectedStudents: []
      });
      refetch();
    } catch (err: any) {
      if (err.response?.status === 409) {
        setConflictError(err.response?.data?.message || "Schedule Conflict: Teacher or Room busy at this period slot!");
      } else {
        alert(err.response?.data?.message || "Failed to book schedule period.");
      }
    }
  };

  const toggleStudentSelection = (studentId: string) => {
    setForm((prev) => {
      const alreadySelected = prev.selectedStudents.includes(studentId);
      const nextStudents = alreadySelected
        ? prev.selectedStudents.filter((id) => id !== studentId)
        : [...prev.selectedStudents, studentId];
      return { ...prev, selectedStudents: nextStudents };
    });
  };

  // Organize schedule items by Day and Period for grid rendering
  const scheduleGrid: Record<string, Record<number, any[]>> = {};
  DAYS_OF_WEEK.forEach((day) => {
    scheduleGrid[day] = {};
    PERIODS.forEach((period) => {
      scheduleGrid[day][period] = [];
    });
  });

  scheduleList?.forEach((item: any) => {
    const day = item.dayOfWeek;
    const period = Number(item.period);
    if (scheduleGrid[day] && scheduleGrid[day][period]) {
      scheduleGrid[day][period].push(item);
    }
  });

  return (
    <div className="space-y-6 text-slate-800">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary font-bold">Timetables & Conflict checks</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">Timetable and Schedule</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-650 font-medium">
              View weekly courses periods, monitor room usage conflicts, and review assigned class sections.
            </p>
          </div>
          {isStaff && (
            <button
              onClick={() => {
                setConflictError(null);
                setShowModal(true);
              }}
              className="btn-primary flex items-center gap-2 self-start lg:self-center"
            >
              <Plus size={16} /> Schedule Period Slot
            </button>
          )}
        </div>
      </Card>

      {/* --- WEEKLY TIMETABLE CALENDAR GRID --- */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-soft">
        <div className="min-w-[1000px] divide-y divide-slate-200">
          {/* Header Row */}
          <div className="grid grid-cols-6 bg-slate-50 text-slate-650 font-bold text-xs uppercase text-center py-4">
            <div>Period slot</div>
            {DAYS_OF_WEEK.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Grid rows */}
          <div className="divide-y divide-slate-100">
            {PERIODS.map((period) => (
              <div key={period} className="grid grid-cols-6 min-h-[110px] items-stretch text-center font-semibold">
                {/* Period label */}
                <div className="flex flex-col justify-center items-center bg-slate-50/50 border-r border-slate-200 p-2 text-xs">
                  <Clock size={16} className="text-slate-400 mb-1" />
                  <p className="font-extrabold text-ink">Period {period}</p>
                  <p className="text-[10px] text-slate-450 mt-0.5">
                    {period === 1
                      ? "8:00 - 8:50"
                      : period === 2
                      ? "9:00 - 9:50"
                      : period === 3
                      ? "10:00 - 10:50"
                      : period === 4
                      ? "11:00 - 11:50"
                      : period === 5
                      ? "13:00 - 13:50"
                      : period === 6
                      ? "14:00 - 14:50"
                      : period === 7
                      ? "15:00 - 15:50"
                      : "16:00 - 16:50"}
                  </p>
                </div>

                {/* Days cells */}
                {DAYS_OF_WEEK.map((day) => {
                  const items = scheduleGrid[day][period];
                  return (
                    <div key={day} className="border-r border-slate-100 p-2 flex flex-col gap-1.5 justify-center">
                      {items.length === 0 ? (
                        <span className="text-[10px] text-slate-350 font-normal italic">Open Period</span>
                      ) : (
                        items.map((item: any) => (
                          <div
                            key={item._id}
                            className="bg-primary/5 border border-indigo-150 rounded-lg p-2 text-left space-y-1 shadow-sm"
                          >
                            <p className="text-xs font-black text-indigo-950 leading-tight">{item.subject}</p>
                            <div className="flex items-center gap-1 text-[9px] text-slate-450 font-bold">
                              <Home size={10} className="shrink-0" />
                              <span>{item.room}</span>
                            </div>
                            {item.teacherId && (
                              <div className="flex items-center gap-1 text-[9px] text-slate-450 font-bold">
                                <User size={10} className="shrink-0" />
                                <span>{item.teacherId.name || "Teacher"}</span>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* --- BOOK PERIOD DIALOG MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b">
              <h3 className="font-extrabold text-ink">Schedule Timetable Period</h3>
              <button
                onClick={() => {
                  setConflictError(null);
                  setShowModal(false);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreatePeriod} className="p-6 space-y-4 text-sm font-semibold">
              {/* Conflict Error warning banner */}
              {conflictError && (
                <div className="p-3.5 bg-danger/10 border border-danger/20 rounded-xl flex gap-2.5 text-danger animate-pulse">
                  <AlertTriangle className="shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-extrabold">Schedule Slot Conflict!</h4>
                    <p className="text-xs font-medium mt-1 leading-normal">{conflictError}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-slate-550 text-xs">Day of Week</span>
                  <select
                    className="field"
                    value={form.dayOfWeek}
                    onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-550 text-xs">Period Slot #</span>
                  <select
                    className="field"
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: Number(e.target.value) })}
                  >
                    {PERIODS.map((p) => (
                      <option key={p} value={p}>
                        Period {p}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-slate-550 text-xs">Subject / Curriculum Area *</span>
                  <input
                    type="text"
                    required
                    className="field"
                    placeholder="e.g. Algebra I"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-550 text-xs">Target Room Number *</span>
                  <input
                    type="text"
                    required
                    className="field"
                    placeholder="e.g. Room 204"
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Assign Teacher Roster *</span>
                <select
                  className="field"
                  required
                  value={form.teacherId}
                  onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                >
                  <option value="">-- Choose Instructor --</option>
                  {teachersList?.map((t: any) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.email})
                    </option>
                  ))}
                </select>
              </label>

              {/* Roster students enrollment select */}
              <div className="space-y-1 border-t pt-3">
                <span className="text-slate-550 text-xs block mb-1">Add Individual Students to class slot</span>
                <div className="max-h-24 overflow-y-auto border border-slate-200 rounded-lg p-2.5 bg-slate-50 space-y-1">
                  {studentsList?.length === 0 ? (
                    <p className="text-xs text-slate-400">No active students roster in SIS database.</p>
                  ) : (
                    studentsList?.map((student: any) => {
                      const isSelected = form.selectedStudents.includes(student._id);
                      return (
                        <div
                          key={student._id}
                          onClick={() => toggleStudentSelection(student._id)}
                          className={`flex items-center justify-between p-1.5 rounded cursor-pointer transition text-xs font-semibold ${
                            isSelected ? "bg-primary/10 text-primary" : "hover:bg-slate-100 text-slate-650"
                          }`}
                        >
                          <span>{student.fullName} (Grade {student.gradeLevel})</span>
                          <span className="text-[10px] font-mono">{student.studentId}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <button type="submit" className="w-full btn-primary py-3">
                Reserve Schedule Slot Period
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
