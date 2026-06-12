import { useQuery } from "@tanstack/react-query";
import { CreditCard, CheckCircle2, ShieldCheck, Users, BookOpen, Database, AlertCircle } from "lucide-react";
import { api, getStoredOrganization } from "../api/client";
import { Card, CardHeader } from "../components/Card";

export function BillingPage() {
  const org = getStoredOrganization();

  const { data: plans } = useQuery({
    queryKey: ["billing-plans"],
    queryFn: async () => (await api.get("/plans")).data as any[]
  });

  const activePlanName = org?.subscriptionStatus === "active" ? "Pro Institution" : "Free Trial / Starter";
  const activePlanSlug = org?.subscriptionStatus === "active" ? "pro-institution" : "free-starter";

  const usageCards = [
    { label: "User Accounts", value: "4 / 50", percent: 8, icon: Users, color: "text-primary" },
    { label: "Courses Created", value: "2 / 20", percent: 10, icon: BookOpen, color: "text-amber-500" },
    { label: "Cloud Storage Used", value: "148 MB / 1 GB", percent: 14, icon: Database, color: "text-emerald-500" }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-primary">Subscription & Billing</p>
          <h2 className="mt-1 text-2xl font-black text-ink">Plan and Quota Usage</h2>
          <p className="mt-1 text-sm text-slate-500">View your active subscription details, monitor limits, and browse plan invoices.</p>
        </div>
      </Card>

      {/* Active plan status banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl p-6 shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-black uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded backdrop-blur-sm">
            Active Subscription
          </span>
          <h3 className="text-2xl font-black mt-3">{activePlanName}</h3>
          <p className="text-sm opacity-90 mt-1">Status: Active • Renewal Date: August 1, 2026</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm border border-white/10">
            <ShieldCheck size={28} />
          </div>
          <div>
            <p className="text-xs font-semibold opacity-75">Tenant ID</p>
            <p className="text-sm font-mono font-bold">{org?._id || "—"}</p>
          </div>
        </div>
      </div>

      {/* Usage Quotas */}
      <div className="grid gap-4 sm:grid-cols-3">
        {usageCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-400">{card.label}</span>
                  <Icon className={card.color} size={18} />
                </div>
                <p className="text-xl font-black text-slate-800">{card.value}</p>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${card.percent}%` }} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Available Plans */}
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Subscription Packages" eyebrow="Select a subscription model" />
            <div className="grid gap-4 sm:grid-cols-2">
              {(plans || [
                { _id: "1", name: "Free Starter", priceMonthly: 0, limits: { maxUsers: 50, maxCourses: 10 }, features: ["courses", "attendance", "gradebook"] },
                { _id: "2", name: "Pro Institution", priceMonthly: 99, limits: { maxUsers: 500, maxCourses: 200 }, features: ["courses", "attendance", "gradebook", "exams", "proctoring", "skills"] }
              ]).map((plan) => {
                const isActive = plan.slug === activePlanSlug || (activePlanSlug === "free-starter" && plan.priceMonthly === 0);
                return (
                  <div key={plan._id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                    isActive ? "border-primary bg-primary/5/20 shadow-soft" : "border-slate-200 hover:border-slate-300"
                  }`}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-ink">{plan.name}</h4>
                        {isActive && <span className="bg-indigo-100 text-indigo-700 text-xs font-black px-2 py-0.5 rounded-full">Current</span>}
                      </div>
                      <p className="text-3xl font-black text-ink">${plan.priceMonthly}<span className="text-sm font-medium text-slate-400">/mo</span></p>
                      <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
                        <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-emerald-500" /> Max Users: {plan.limits?.maxUsers}</li>
                        <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-emerald-500" /> Max Courses: {plan.limits?.maxCourses}</li>
                        {plan.features?.map((f: string) => (
                          <li key={f} className="flex items-center gap-1.5 capitalize"><CheckCircle2 size={12} className="text-emerald-500" /> {f}</li>
                        ))}
                      </ul>
                    </div>
                    {!isActive && (
                      <button className="btn-secondary w-full py-2 text-xs font-bold">Upgrade Plan</button>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Invoice List */}
        <Card>
          <CardHeader title="Invoice Logs" eyebrow="Statement history" />
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition cursor-pointer">
              <div>
                <p className="text-sm font-bold text-slate-800">INV-2026-003</p>
                <p className="text-xs text-slate-400">July 1, 2026</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-slate-800">$99.00</p>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">Paid</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition cursor-pointer">
              <div>
                <p className="text-sm font-bold text-slate-800">INV-2026-002</p>
                <p className="text-xs text-slate-400">June 1, 2026</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-slate-800">$99.00</p>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">Paid</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition cursor-pointer">
              <div>
                <p className="text-sm font-bold text-slate-800">INV-2026-001</p>
                <p className="text-xs text-slate-400">May 1, 2026</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-slate-800">$99.00</p>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">Paid</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
