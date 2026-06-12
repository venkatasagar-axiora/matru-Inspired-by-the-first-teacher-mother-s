import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HelpCircle, Plus, X, User, Clipboard, Clock, CheckCircle } from "lucide-react";
import { api, listResource, createResource, getStoredUser } from "../api/client";
import { Card } from "../components/Card";

export function OperationsTicketsView({ role }: { role: string }) {
  const currentUser = getStoredUser();
  const isAdmin = role === "admin" || role === "org_admin" || role === "superadmin";
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "IT", // IT, Maintenance
    priority: "medium" // low, medium, high, urgent
  });

  const { data: tickets, refetch, isFetching } = useQuery({
    queryKey: ["resource", "tickets"],
    queryFn: () => listResource<any>("tickets"),
    retry: false
  });

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createResource("tickets", {
        title: form.title,
        description: form.description,
        category: form.category,
        priority: form.priority
      });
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
      await api.patch(`/tickets/${ticketId}`, { status: newStatus });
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
