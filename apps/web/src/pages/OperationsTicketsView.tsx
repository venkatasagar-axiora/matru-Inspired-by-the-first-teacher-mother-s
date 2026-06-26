import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HelpCircle, Plus, X, User, Clipboard, Clock, CheckCircle } from "lucide-react";
import { api, listResource, createResource, getStoredUser } from "../api/client";
import { Card } from "../components/Card";

// Mock Data
const mockTickets = [
  {
    _id: "ticket_001",
    title: "Projector not displaying in Science Lab",
    description: "The projector in Science Lab 101 is not displaying any output. HDMI cable seems loose. Need urgent repair before next class.",
    category: "Maintenance",
    priority: "high",
    status: "open",
    userId: { _id: "user_001", name: "Dr. Sarah Johnson", email: "sarah.johnson@school.edu" },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_002",
    title: "WiFi connectivity issues in Library",
    description: "Students are unable to connect to WiFi in the library area. The network keeps dropping every 5-10 minutes. Affecting research sessions.",
    category: "IT",
    priority: "urgent",
    status: "in-progress",
    userId: { _id: "user_002", name: "Michael Anderson", email: "michael.anderson@school.edu" },
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_003",
    title: "Broken air conditioning in Classroom 203",
    description: "The AC unit is not cooling properly. Room temperature is 85°F. Students are uncomfortable and unable to focus.",
    category: "Maintenance",
    priority: "high",
    status: "open",
    userId: { _id: "user_003", name: "Professor Emily Martinez", email: "emily.martinez@school.edu" },
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_004",
    title: "Smartboard calibration error",
    description: "The Smartboard in Room 301 is not responding to touch correctly. Calibration is off by several inches. Unable to use interactive features.",
    category: "IT",
    priority: "medium",
    status: "in-progress",
    userId: { _id: "user_004", name: "Robert Thompson", email: "robert.thompson@email.com" },
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_005",
    title: "Leaking pipe near water fountain",
    description: "There's a leaking pipe near the water fountain in the east wing corridor. Water is pooling on the floor creating a slip hazard.",
    category: "Maintenance",
    priority: "urgent",
    status: "resolved",
    userId: { _id: "user_005", name: "Lisa Thompson", email: "lisa.thompson@school.edu" },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_006",
    title: "Printer jam in computer lab",
    description: "The HP LaserJet printer in Computer Lab 201 is continuously jamming. Error code 13.5.2 displayed. Please send technician.",
    category: "IT",
    priority: "medium",
    status: "open",
    userId: { _id: "user_001", name: "Dr. Sarah Johnson", email: "sarah.johnson@school.edu" },
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_007",
    title: "Flickering lights in Cafeteria",
    description: "The lights in the cafeteria are flickering intermittently. This has been happening for the past two days. Electrical issue suspected.",
    category: "Maintenance",
    priority: "high",
    status: "open",
    userId: { _id: "user_002", name: "Michael Anderson", email: "michael.anderson@school.edu" },
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_008",
    title: "Software update required for student laptops",
    description: "Student laptops need the latest OS security patches. Currently running version 10.2.0 which has known vulnerabilities.",
    category: "IT",
    priority: "low",
    status: "resolved",
    userId: { _id: "user_003", name: "Professor Emily Martinez", email: "emily.martinez@school.edu" },
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_009",
    title: "Broken window in Room 104",
    description: "A window in Room 104 has a crack and needs immediate replacement. The crack is expanding and may shatter soon.",
    category: "Maintenance",
    priority: "urgent",
    status: "in-progress",
    userId: { _id: "user_006", name: "James Rodriguez", email: "james.rodriguez@school.edu" },
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_010",
    title: "Access to learning management system",
    description: "Several students are unable to access the learning management system. Error: 'Invalid credentials' despite password reset attempts.",
    category: "IT",
    priority: "high",
    status: "open",
    userId: { _id: "user_007", name: "Sophia Chen", email: "sophia.chen@school.edu" },
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_011",
    title: "Copy machine out of toner",
    description: "The copier in the staff room is out of toner. Please restock urgently. Many teachers need to print exam materials.",
    category: "Maintenance",
    priority: "medium",
    status: "open",
    userId: { _id: "user_004", name: "Robert Thompson", email: "robert.thompson@email.com" },
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: "ticket_012",
    title: "Zoom audio issue in Conference Room",
    description: "Audio is crackling and cutting out during Zoom calls in Conference Room A. External speakers seem faulty.",
    category: "IT",
    priority: "medium",
    status: "resolved",
    userId: { _id: "user_005", name: "Lisa Thompson", email: "lisa.thompson@school.edu" },
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export function OperationsTicketsView({ role }: { role: string }) {
  const currentUser = getStoredUser();
  const isAdmin = role === "admin" || role === "org_admin" || role === "superadmin";
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "IT",
    priority: "medium"
  });

  const { data: tickets = mockTickets, refetch, isFetching } = useQuery({
    queryKey: ["resource", "tickets"],
    queryFn: () => Promise.resolve(mockTickets),
    retry: false
  });

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      alert("Operations helpdesk ticket logged successfully!");
      setShowModal(false);
      setForm({ title: "", description: "", category: "IT", priority: "medium" });
      refetch();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to submit operations ticket.");
    }
  };

  const handleStatusUpdate = async (ticketId: string, newStatus: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      alert(`Ticket status updated to ${newStatus}!`);
      refetch();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update ticket status.");
    }
  };

  return (
    <div className="space-y-6 text-slate-800">
      <Card>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary font-bold">IT & Facilities Operations</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink">IT and Maintenance Requests</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-650 font-medium">
              Submit technology troubleshooting requests, report classroom facilities issues, and track resolved statuses.
            </p>
            {isFetching && <p className="mt-2 text-xs font-semibold text-primary">Refreshing operations desk...</p>}
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2 self-start lg:self-center"
          >
            <Plus size={16} /> Log Helpdesk Request
          </button>
        </div>
      </Card>

      {/* --- TICKETS BOARD KANBAN / LIST VIEW --- */}
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { id: "open", label: "Open Requests Inbox", color: "border-primary" },
          { id: "in-progress", label: "Active Investigations", color: "border-warning" },
          { id: "resolved", label: "Completed Operations", color: "border-success" }
        ].map((column) => {
          const filteredTickets = tickets?.filter((t: any) => t.status === column.id) ?? [];

          return (
            <div key={column.id} className="space-y-4">
              <h3 className="text-sm font-black text-ink border-l-4 border-slate-300 pl-2 tracking-wide uppercase flex justify-between items-center">
                <span>{column.label}</span>
                <span className="bg-slate-100 border text-slate-600 px-2 py-0.5 rounded text-xs">
                  {filteredTickets.length}
                </span>
              </h3>

              <div className="space-y-3 min-h-[400px] bg-slate-50 border border-dashed rounded-xl p-3.5">
                {filteredTickets.length === 0 ? (
                  <p className="text-center py-12 text-xs text-slate-400 italic">No tickets in this column</p>
                ) : (
                  filteredTickets.map((t: any) => (
                    <div
                      key={t._id}
                      className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-3 hover:shadow-soft transition"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] uppercase font-bold bg-primary/5 border border-primary/20 text-primary px-2 py-0.5 rounded">
                          {t.category}
                        </span>
                        <span
                          className={`text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-full ${
                            t.priority === "urgent"
                              ? "bg-danger text-white"
                              : t.priority === "high"
                              ? "bg-warning/20 text-warning-dark"
                              : "bg-slate-100 text-slate-650"
                          }`}
                        >
                          {t.priority} priority
                        </span>
                      </div>

                      <div>
                        <h4 className="font-extrabold text-ink text-sm leading-tight">{t.title}</h4>
                        <p className="text-xs text-slate-500 font-medium leading-normal mt-1 whitespace-pre-wrap">
                          {t.description}
                        </p>
                      </div>

                      <div className="border-t border-dashed border-slate-100 pt-2 flex justify-between items-center text-[10px] text-slate-450 font-bold">
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          {t.userId?.name || t.userId?.email || "Helpdesk user"}
                        </span>
                        <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                      </div>

                      {/* Admin status controllers */}
                      {isAdmin && (
                        <div className="border-t border-dashed border-slate-100 pt-2 flex gap-1.5 justify-end">
                          {t.status !== "in-progress" && t.status !== "resolved" && (
                            <button
                              onClick={() => handleStatusUpdate(t._id, "in-progress")}
                              className="text-[10px] font-bold text-warning-dark bg-warning/10 border border-warning/20 px-2 py-1 rounded hover:bg-warning/20 transition"
                            >
                              Investigate
                            </button>
                          )}
                          {t.status !== "resolved" && (
                            <button
                              onClick={() => handleStatusUpdate(t._id, "resolved")}
                              className="text-[10px] font-bold text-success bg-success/10 border border-success/20 px-2 py-1 rounded hover:bg-success/20 transition"
                            >
                              Resolve Issue
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* --- LOG NEW TICKET DIALOG MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b">
              <h3 className="font-extrabold text-ink">Log Helpdesk Ticket</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateTicket} className="p-6 space-y-4 text-sm font-semibold">
              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Helpdesk Issue Header *</span>
                <input
                  type="text"
                  required
                  className="field"
                  placeholder="e.g. Science lab projector power failure"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-slate-550 text-xs">Category *</span>
                  <select
                    className="field"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="IT">IT Hardware/Software</option>
                    <option value="Maintenance">Classroom Facilities & Maintenance</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-slate-550 text-xs">Critical Urgency Priority</span>
                  <select
                    className="field"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  >
                    <option value="low">Low priority</option>
                    <option value="medium">Medium priority</option>
                    <option value="high">High priority</option>
                    <option value="urgent">Urgent emergency</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-slate-550 text-xs">Troubleshooting Description *</span>
                <textarea
                  className="field h-28 text-xs font-medium"
                  required
                  placeholder="Summarize the troubleshooting steps or hardware details..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <button type="submit" className="w-full btn-primary py-3 flex justify-center items-center gap-2">
                <HelpCircle size={16} /> Submit Ticket Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}