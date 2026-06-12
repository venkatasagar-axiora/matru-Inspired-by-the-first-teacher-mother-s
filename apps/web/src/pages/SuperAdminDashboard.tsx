import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Building2, Users, CreditCard, AlertTriangle, Plus, TrendingUp, Globe,
  X, Check, Edit2, ShieldAlert, Sparkles, SlidersHorizontal, Settings
} from "lucide-react";
import { api } from "../api/client";
import { Card, CardHeader } from "../components/Card";

const allModules = [
  { id: "courses", label: "Courses & LMS" },
  { id: "attendance", label: "Attendance SIS" },
  { id: "assignments", label: "Assignments" },
  { id: "gradebook", label: "Gradebook & Reports" },
  { id: "schedule", label: "Schedule Timetable" },
  { id: "messages", label: "Direct Messaging" },
  { id: "announcements", label: "Announcements" },
  { id: "tickets", label: "Support Requests" },
  { id: "exams", label: "Online Exams" },
  { id: "skills", label: "Skills & Outcomes" },
  { id: "proctoring", label: "AI Proctoring Hub" }
];

export function SuperAdminDashboard() {
  const { data: metrics, refetch: refetchMetrics } = useQuery({
    queryKey: ["superadmin", "metrics"],
    queryFn: async () => (await api.get("/superadmin/metrics")).data,
    retry: false
  });

  const { data: orgs, refetch: refetchOrgs } = useQuery({
    queryKey: ["superadmin", "organizations"],
    queryFn: async () => (await api.get("/superadmin/organizations")).data as any[],
    retry: false
  });

  const { data: plans, refetch: refetchPlans } = useQuery({
    queryKey: ["superadmin", "plans"],
    queryFn: async () => (await api.get("/superadmin/plans")).data as any[],
    retry: false
  });

  const m = metrics ?? { totalOrgs: 0, activeOrgs: 0, trialOrgs: 0, expiredOrgs: 0, totalUsers: 0, totalPlans: 0 };

  const kpiCards = [
    { label: "Total Organizations", value: m.totalOrgs, icon: Building2, color: "text-primary" },
    { label: "Active Organizations", value: m.activeOrgs, icon: TrendingUp, color: "text-emerald-600" },
    { label: "Trial Accounts", value: m.trialOrgs, icon: Globe, color: "text-amber-600" },
    { label: "Expired / Suspended", value: m.expiredOrgs, icon: AlertTriangle, color: "text-red-500" },
    { label: "Total Platform Users", value: m.totalUsers, icon: Users, color: "text-blue-600" },
    { label: "Active Plans", value: m.totalPlans, icon: CreditCard, color: "text-purple-600" }
  ];

  // Modals & Drawers States
  const [showCreateOrg, setShowCreateOrg] = useState(false);
  const [newOrg, setNewOrg] = useState({ name: "", slug: "", type: "school" });

  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [editingOrg, setEditingOrg] = useState<any>(null);

  const [editingPlan, setEditingPlan] = useState<any>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);

  // Handlers
  async function handleCreateOrg(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/superadmin/organizations", newOrg);
      alert("Organization created!");
      setShowCreateOrg(false);
      setNewOrg({ name: "", slug: "", type: "school" });
      refetchOrgs();
      refetchMetrics();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create organization");
    }
  }

  async function handleSaveOrgSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.patch(`/superadmin/organizations/${editingOrg._id}`, {
        subscriptionPlanId: editingOrg.subscriptionPlanId || null,
        status: editingOrg.status,
        enabledModules: editingOrg.enabledModules,
        usageLimits: {
          maxUsers: editingOrg.usageLimits?.maxUsers ? Number(editingOrg.usageLimits.maxUsers) : null,
          maxCourses: editingOrg.usageLimits?.maxCourses ? Number(editingOrg.usageLimits.maxCourses) : null,
          maxExams: editingOrg.usageLimits?.maxExams ? Number(editingOrg.usageLimits.maxExams) : null,
          maxStorageBytes: editingOrg.usageLimits?.maxStorageBytes ? Number(editingOrg.usageLimits.maxStorageBytes) : null
        }
      });
      alert("Organization controls updated!");
      setSelectedOrg(null);
      setEditingOrg(null);
      refetchOrgs();
      refetchMetrics();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to save organization controls");
    }
  }

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        name: editingPlan.name,
        slug: editingPlan.slug,
        priceMonthly: Number(editingPlan.priceMonthly),
        priceYearly: Number(editingPlan.priceYearly || 0),
        features: editingPlan.features,
        limits: {
          maxUsers: editingPlan.limits?.maxUsers ? Number(editingPlan.limits.maxUsers) : null,
          maxCourses: editingPlan.limits?.maxCourses ? Number(editingPlan.limits.maxCourses) : null,
          maxExams: editingPlan.limits?.maxExams ? Number(editingPlan.limits.maxExams) : null,
          maxStorageBytes: editingPlan.limits?.maxStorageBytes ? Number(editingPlan.limits.maxStorageBytes) : null
        }
      };

      if (editingPlan._id) {
        await api.patch(`/superadmin/plans/${editingPlan._id}`, payload);
        alert("Subscription plan updated!");
      } else {
        await api.post("/superadmin/plans", payload);
        alert("New subscription plan registered!");
      }
      setShowPlanModal(false);
      setEditingPlan(null);
      refetchPlans();
      refetchMetrics();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to save subscription plan");
    }
  }

  function handleOpenOrgControl(org: any) {
    setSelectedOrg(org);
    setEditingOrg({
      ...org,
      enabledModules: org.enabledModules || [],
      usageLimits: org.usageLimits || { maxUsers: "", maxCourses: "", maxExams: "", maxStorageBytes: "" }
    });
  }

  function handleOpenCreatePlan() {
    setEditingPlan({
      name: "",
      slug: "",
      priceMonthly: 0,
      priceYearly: 0,
      features: ["courses", "attendance"],
      limits: { maxUsers: 100, maxCourses: 20, maxExams: 20, maxStorageBytes: 5368709120 }
    });
    setShowPlanModal(true);
  }

  function handleOpenEditPlan(plan: any) {
    setEditingPlan({
      ...plan,
      features: plan.features || [],
      limits: plan.limits || { maxUsers: "", maxCourses: "", maxExams: "", maxStorageBytes: "" }
    });
    setShowPlanModal(true);
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <Card>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-1.5">
              <ShieldAlert size={12} /> Super Admin Control Console
            </p>
            <h2 className="mt-1 text-2xl font-black text-ink tracking-tight">Access Control & Subscription Center</h2>
            <p className="mt-1 text-sm text-slate-500">Master config room for organization feature flags, usage limits overrides, and pricing tiers.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleOpenCreatePlan} className="btn-secondary flex items-center gap-2">
              <Plus size={16} /> New Plan
            </button>
            <button onClick={() => setShowCreateOrg(true)} className="btn-primary flex items-center gap-2">
              <Plus size={16} /> New Organization
            </button>
          </div>
        </div>
      </Card>

      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="!p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{card.label}</p>
                  <p className="mt-1 text-2xl font-black text-ink">{card.value}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-1.5 border border-slate-100">
                  <Icon className={card.color} size={20} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Organization Directory */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Organization Directory" eyebrow="Tenant Command Center" />
            <p className="text-xs text-slate-500 mb-4">Click any tenant to override custom feature modules, select their billing plan, or specify storage & registration overrides.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-bold uppercase text-slate-400">
                    <th className="px-3 py-3">Organization Name</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Assigned Plan</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(orgs || []).map((org: any) => {
                    const matchedPlan = (plans || []).find((p: any) => p._id === org.subscriptionPlanId);
                    return (
                      <tr key={org._id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                        <td className="px-3 py-3">
                          <p className="font-bold text-slate-800">{org.name}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{org.slug}</p>
                        </td>
                        <td className="px-3 py-3 capitalize text-slate-600">{org.type}</td>
                        <td className="px-3 py-3">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                            org.status === "active" ? "bg-emerald-100 text-emerald-800" :
                            org.status === "trial" ? "bg-amber-100 text-amber-800" :
                            "bg-red-100 text-red-800"
                          }`}>{org.status}</span>
                        </td>
                        <td className="px-3 py-3 font-semibold text-slate-700">
                          {matchedPlan ? matchedPlan.name : <span className="text-red-400 italic">No Plan</span>}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            onClick={() => handleOpenOrgControl(org)}
                            className="btn-secondary !py-1 !px-2.5 text-xs flex items-center gap-1.5 ml-auto"
                          >
                            <SlidersHorizontal size={12} /> Configure
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {(!orgs || orgs.length === 0) && (
                    <tr><td colSpan={5} className="px-3 py-8 text-center text-slate-400">No organizations found on the platform.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Subscription Plans catalog */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Subscription Tiers" eyebrow="Platform Billing Plans" />
            <div className="space-y-4 mt-4">
              {(plans || []).map((plan: any) => (
                <div key={plan._id} className="rounded-xl border border-slate-200 p-4 space-y-3 hover:shadow-md transition bg-white relative group">
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEditPlan(plan)}
                      className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800"
                      title="Edit Plan"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-ink text-sm flex items-center gap-1.5">
                      {plan.name}
                      {plan.priceMonthly === 0 && <span className="px-1.5 py-0.5 text-[9px] bg-slate-100 text-slate-600 rounded">Free</span>}
                    </h4>
                    <p className="text-lg font-black text-primary">
                      ${plan.priceMonthly}
                      <span className="text-[10px] font-medium text-slate-400">/mo</span>
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-500 space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <p className="font-semibold text-slate-700">Limits:</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      <li>Max Users: {plan.limits?.maxUsers || "Unlimited"}</li>
                      <li>Max Courses: {plan.limits?.maxCourses || "Unlimited"}</li>
                      <li>Max Exams: {plan.limits?.maxExams || "Unlimited"}</li>
                      <li>Storage: {plan.limits?.maxStorageBytes ? `${(plan.limits.maxStorageBytes / (1024 * 1024 * 1024)).toFixed(1)} GB` : "Unlimited"}</li>
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(plan.features || []).map((feat: string) => (
                      <span key={feat} className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Tenant Customizer Overrides Side Drawer */}
      {editingOrg && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white h-full w-full max-w-lg shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-slide-in">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-black text-ink text-lg">Tenant Access Control Room</h3>
                  <p className="text-xs text-slate-500">Custom configure {editingOrg.name}</p>
                </div>
                <button
                  onClick={() => { setSelectedOrg(null); setEditingOrg(null); }}
                  className="rounded-lg p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveOrgSettings} className="space-y-5">
                {/* Billing Plan */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Subscription Plan</label>
                  <select
                    value={editingOrg.subscriptionPlanId || ""}
                    onChange={(e) => setEditingOrg({ ...editingOrg, subscriptionPlanId: e.target.value })}
                    className="w-full mt-1.5 text-sm border border-slate-300 rounded-lg p-2.5 bg-white"
                  >
                    <option value="">No Subscription / Disabled</option>
                    {(plans || []).map((p: any) => (
                      <option key={p._id} value={p._id}>{p.name} (${p.priceMonthly}/mo)</option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tenant Account Status</label>
                  <div className="grid grid-cols-4 gap-2 mt-1.5">
                    {["active", "inactive", "suspended", "trial"].map((statusOption) => (
                      <button
                        key={statusOption}
                        type="button"
                        onClick={() => setEditingOrg({ ...editingOrg, status: statusOption })}
                        className={`py-2 text-xs font-bold rounded-lg border transition capitalize ${
                          editingOrg.status === statusOption
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {statusOption}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Feature Flags */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles size={13} className="text-amber-500" /> Active Feature Flags (Modules)
                  </label>
                  <p className="text-[11px] text-slate-400 mt-0.5">Explicitly toggle modules for this tenant organization.</p>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {allModules.map((mod) => {
                      const isChecked = editingOrg.enabledModules.includes(mod.id);
                      return (
                        <label
                          key={mod.id}
                          className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition select-none ${
                            isChecked ? "bg-indigo-50/50 border-indigo-200 text-indigo-900" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const updated = isChecked
                                ? editingOrg.enabledModules.filter((id: string) => id !== mod.id)
                                : [...editingOrg.enabledModules, mod.id];
                              setEditingOrg({ ...editingOrg, enabledModules: updated });
                            }}
                            className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4"
                          />
                          <span className="text-xs font-semibold">{mod.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Limits Overrides */}
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Settings size={13} /> Custom Quota Overrides
                    </label>
                    <span className="text-[10px] text-slate-400 italic">Leave empty to use plan defaults</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Max Registered Users</label>
                      <input
                        type="number"
                        placeholder="e.g. 1000"
                        value={editingOrg.usageLimits?.maxUsers || ""}
                        onChange={(e) => setEditingOrg({
                          ...editingOrg,
                          usageLimits: { ...editingOrg.usageLimits, maxUsers: e.target.value }
                        })}
                        className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Max Active Courses</label>
                      <input
                        type="number"
                        placeholder="e.g. 150"
                        value={editingOrg.usageLimits?.maxCourses || ""}
                        onChange={(e) => setEditingOrg({
                          ...editingOrg,
                          usageLimits: { ...editingOrg.usageLimits, maxCourses: e.target.value }
                        })}
                        className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Max Active Exams</label>
                      <input
                        type="number"
                        placeholder="e.g. 50"
                        value={editingOrg.usageLimits?.maxExams || ""}
                        onChange={(e) => setEditingOrg({
                          ...editingOrg,
                          usageLimits: { ...editingOrg.usageLimits, maxExams: e.target.value }
                        })}
                        className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Max Storage (Bytes)</label>
                      <input
                        type="number"
                        placeholder="e.g. 53687091200"
                        value={editingOrg.usageLimits?.maxStorageBytes || ""}
                        onChange={(e) => setEditingOrg({
                          ...editingOrg,
                          usageLimits: { ...editingOrg.usageLimits, maxStorageBytes: e.target.value }
                        })}
                        className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => { setSelectedOrg(null); setEditingOrg(null); }}
                    className="flex-1 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-bold text-white bg-primary hover:bg-primary-dark rounded-lg flex items-center justify-center gap-1.5 shadow-soft"
                  >
                    <Check size={14} /> Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Subscription Plan Modal Editor */}
      {showPlanModal && editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-xl p-6 space-y-4 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-ink text-lg flex items-center gap-2">
                <CreditCard size={18} className="text-primary" />
                {editingPlan._id ? "Configure Subscription Plan" : "Register New Subscription Plan"}
              </h3>
              <button onClick={() => setShowPlanModal(false)} className="rounded p-1 hover:bg-slate-100 text-slate-400">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Plan Name</label>
                  <input
                    type="text"
                    required
                    value={editingPlan.name}
                    onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5"
                    placeholder="e.g. Premium Academy"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Slug identifier</label>
                  <input
                    type="text"
                    required
                    value={editingPlan.slug}
                    onChange={(e) => setEditingPlan({ ...editingPlan, slug: e.target.value })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5"
                    placeholder="e.g. premium-academy"
                    disabled={!!editingPlan._id}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Price Monthly ($)</label>
                  <input
                    type="number"
                    required
                    value={editingPlan.priceMonthly}
                    onChange={(e) => setEditingPlan({ ...editingPlan, priceMonthly: e.target.value })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Price Yearly ($)</label>
                  <input
                    type="number"
                    value={editingPlan.priceYearly || ""}
                    onChange={(e) => setEditingPlan({ ...editingPlan, priceYearly: e.target.value })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              {/* Plan limits settings */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-3">
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Plan Limits Configurations</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Max Users cap</label>
                    <input
                      type="number"
                      value={editingPlan.limits?.maxUsers || ""}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        limits: { ...editingPlan.limits, maxUsers: e.target.value }
                      })}
                      className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Max Courses cap</label>
                    <input
                      type="number"
                      value={editingPlan.limits?.maxCourses || ""}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        limits: { ...editingPlan.limits, maxCourses: e.target.value }
                      })}
                      className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Max Exams cap</label>
                    <input
                      type="number"
                      value={editingPlan.limits?.maxExams || ""}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        limits: { ...editingPlan.limits, maxExams: e.target.value }
                      })}
                      className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Max Storage (Bytes)</label>
                    <input
                      type="number"
                      value={editingPlan.limits?.maxStorageBytes || ""}
                      onChange={(e) => setEditingPlan({
                        ...editingPlan,
                        limits: { ...editingPlan.limits, maxStorageBytes: e.target.value }
                      })}
                      className="w-full mt-1 text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Module selection checklist */}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Included Modules</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {allModules.map((mod) => {
                    const isChecked = editingPlan.features.includes(mod.id);
                    return (
                      <label
                        key={mod.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer select-none transition ${
                          isChecked ? "bg-indigo-50/50 border-indigo-200 text-indigo-900" : "bg-white border-slate-200 text-slate-500"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const updated = isChecked
                              ? editingPlan.features.filter((id: string) => id !== mod.id)
                              : [...editingPlan.features, mod.id];
                            setEditingPlan({ ...editingPlan, features: updated });
                          }}
                          className="rounded border-slate-300 text-primary focus:ring-primary h-3.5 w-3.5"
                        />
                        <span className="text-[11px] font-bold">{mod.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="flex-1 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-lg hover:bg-primary-dark shadow-soft"
                >
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Org Modal */}
      {showCreateOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-extrabold text-ink text-lg">Create New Organization</h3>
              <button onClick={() => setShowCreateOrg(false)} className="rounded p-1 hover:bg-slate-100 text-slate-400">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateOrg} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Name</label>
                <input
                  type="text"
                  required
                  value={newOrg.name}
                  onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5"
                  placeholder="e.g. Sunrise Academy"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Slug</label>
                <input
                  type="text"
                  required
                  value={newOrg.slug}
                  onChange={(e) => setNewOrg({ ...newOrg, slug: e.target.value })}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5"
                  placeholder="e.g. sunrise-academy"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Type</label>
                <select
                  value={newOrg.type}
                  onChange={(e) => setNewOrg({ ...newOrg, type: e.target.value })}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5 bg-white"
                >
                  {["school", "college", "university", "training", "corporate", "coaching", "ngo", "other"].map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateOrg(false)}
                  className="flex-1 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-lg hover:bg-primary-dark shadow-soft"
                >
                  Create Organization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
