import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { 
  User, 
  Building2, 
  Paintbrush, 
  CreditCard, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  ShieldCheck, 
  Sparkles, 
  GraduationCap, 
  Check 
} from "lucide-react";
import { api, applyOrgBranding } from "../api/client";

interface OnboardPayload {
  adminName: string;
  adminEmail: string;
  adminPassword: string;
  orgName: string;
  orgSlug: string;
  orgType: string;
  primaryColor: string;
  secondaryColor: string;
  terminologyPreset: "school" | "university" | "corporate" | "coaching";
  planSlug: string;
}

export function OnboardingWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OnboardPayload>({
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    orgName: "",
    orgSlug: "",
    orgType: "school",
    primaryColor: "#4f46e5",
    secondaryColor: "#1e293b",
    terminologyPreset: "school",
    planSlug: "pro-institution"
  });

  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    expiry: "",
    cvc: ""
  });

  const onboardMutation = useMutation({
    mutationFn: async (payload: OnboardPayload) => {
      const { data } = await api.post<{
        user: any;
        accessToken: string;
        refreshToken: string;
        organization: any;
      }>("/auth/onboard", payload);
      return data;
    },
    onSuccess: (data) => {
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      if (data.organization) {
        localStorage.setItem("organization", JSON.stringify(data.organization));
        applyOrgBranding(data.organization);
      }
      alert("Welcome to Matru! Your organization has been successfully onboarded.");
      navigate("/");
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || "Onboarding failed. Please try again.");
    }
  });

  const terminologyPreview = {
    school: { student: "Student", course: "Course", class: "Class", gradebook: "Gradebook" },
    university: { student: "Learner", course: "Module", class: "Lecture", gradebook: "Assessments" },
    corporate: { student: "Associate", course: "Training", class: "Cohort", gradebook: "Assessments" },
    coaching: { student: "Candidate", course: "Program", class: "Batch", gradebook: "Grades" }
  };

  const handleNext = () => {
    if (step === 1 && (!formData.adminName || !formData.adminEmail || !formData.adminPassword)) {
      alert("Please enter admin account details.");
      return;
    }
    if (step === 2 && (!formData.orgName || !formData.orgSlug)) {
      alert("Please enter organization name and web address slug.");
      return;
    }
    if (step === 5 && (!paymentData.cardNumber || !paymentData.expiry || !paymentData.cvc)) {
      alert("Please fill out mock payment details to finalize onboarding.");
      return;
    }
    setStep((prev) => Math.min(prev + 1, 5));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onboardMutation.mutate(formData);
  };

  // Color preset options
  const colorPresets = [
    { primary: "#4f46e5", secondary: "#1e293b", label: "Classic Indigo" },
    { primary: "#059669", secondary: "#0f172a", label: "Emerald Training" },
    { primary: "#7c3aed", secondary: "#1e1b4b", label: "Modern Purple" },
    { primary: "#e11d48", secondary: "#0f172a", label: "Vibrant Rose" }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-8">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-fade-in">
        {/* Left Side Navigation / Info */}
        <div className="bg-slate-900 text-white p-8 md:w-80 flex flex-col justify-between shrink-0">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/50 text-white">
                <GraduationCap size={24} />
              </div>
              <div>
                <p className="text-md font-black">Matru</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Inspired by the first teacher</p>
              </div>
            </div>

            {/* Stepper Status Indicators */}
            <div className="space-y-4 pt-6">
              {[
                { num: 1, label: "Admin Profile", icon: User },
                { num: 2, label: "Organization Info", icon: Building2 },
                { num: 3, label: "Branding & Presets", icon: Paintbrush },
                { num: 4, label: "Subscription Plan", icon: Sparkles },
                { num: 5, label: "Secure Payment", icon: CreditCard }
              ].map((s) => {
                const Icon = s.icon;
                const isActive = step === s.num;
                const isCompleted = step > s.num;
                return (
                  <div key={s.num} className="flex items-center gap-3.5">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center border text-xs font-bold transition-all duration-200 ${
                      isCompleted ? "bg-primary/50 border-primary text-white" :
                      isActive ? "bg-slate-800 border-primary-light text-primary-light shadow" :
                      "border-slate-800 text-slate-500"
                    }`}>
                      {isCompleted ? <Check size={14} /> : s.num}
                    </div>
                    <div>
                      <p className={`text-xs font-black ${isActive ? "text-primary-light" : isCompleted ? "text-slate-200" : "text-slate-500"}`}>
                        {s.label}
                      </p>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Step 0{s.num}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-bold mt-8 md:mt-0">
            © 2026 Matru. Where knowledge begins with care.
          </div>
        </div>

        {/* Right Side Main Form Area */}
        <div className="flex-1 p-8 flex flex-col justify-between">
          <div className="space-y-6">
            {/* Step 1: Admin Credentials */}
            {step === 1 && (
              <div className="space-y-4 animate-slide-in">
                <div>
                  <span className="text-[10px] font-black uppercase text-primary tracking-wider">Start Platform setup</span>
                  <h3 className="text-xl font-black text-ink mt-1">Create Admin Account</h3>
                  <p className="text-xs text-slate-500">Configure credentials for the global tenant manager.</p>
                </div>
                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase">
                    Full Name
                    <input type="text" required value={formData.adminName} onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                      className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="Dr. Elena Hart" />
                  </label>
                  <label className="block text-xs font-bold text-slate-500 uppercase">
                    Email Address
                    <input type="email" required value={formData.adminEmail} onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                      className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="elena@galaxy.edu" />
                  </label>
                  <label className="block text-xs font-bold text-slate-500 uppercase">
                    Password
                    <input type="password" required value={formData.adminPassword} onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                      className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="•••••••• (Min 8 characters)" />
                  </label>
                </div>
              </div>
            )}

            {/* Step 2: Org Info */}
            {step === 2 && (
              <div className="space-y-4 animate-slide-in">
                <div>
                  <span className="text-[10px] font-black uppercase text-primary tracking-wider">Tenant Identity</span>
                  <h3 className="text-xl font-black text-ink mt-1">Tell Us About Your Organization</h3>
                  <p className="text-xs text-slate-500">Define how the organization registers on the platform directory.</p>
                </div>
                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase">
                    Organization Name
                    <input type="text" required value={formData.orgName} onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                      className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="e.g. Galaxy Academy" />
                  </label>
                  <label className="block text-xs font-bold text-slate-500 uppercase">
                    Web Domain Slug
                    <div className="flex mt-1.5">
                      <input type="text" required value={formData.orgSlug} onChange={(e) => setFormData({ ...formData, orgSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
                        className="flex-1 text-sm border border-slate-200 rounded-l-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="galaxy-academy" />
                      <span className="bg-slate-100 text-slate-400 border border-l-0 border-slate-200 rounded-r-xl px-4 flex items-center text-xs font-mono font-bold">
                        .matru.app
                      </span>
                    </div>
                  </label>
                  <label className="block text-xs font-bold text-slate-500 uppercase">
                    Institution Type
                    <select value={formData.orgType} onChange={(e) => setFormData({ ...formData, orgType: e.target.value })}
                      className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none">
                      {["school", "college", "university", "training", "corporate", "coaching", "ngo", "other"].map((t) => (
                        <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )}

            {/* Step 3: Branding & Custom Presets */}
            {step === 3 && (
              <div className="space-y-4 animate-slide-in">
                <div>
                  <span className="text-[10px] font-black uppercase text-primary tracking-wider">Dynamic Layout Settings</span>
                  <h3 className="text-xl font-black text-ink mt-1">Theme Branding & Preset Terminology</h3>
                  <p className="text-xs text-slate-500">Configure theme palette preferences and localized learning nomenclature.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2 pt-2">
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase">
                      Nomenclature Preset
                      <select value={formData.terminologyPreset} onChange={(e) => setFormData({ ...formData, terminologyPreset: e.target.value as any })}
                        className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:outline-none">
                        <option value="school">🎒 K-12 Preschool & School</option>
                        <option value="university">🎓 Higher Ed (University/College)</option>
                        <option value="corporate">🏢 Corporate Training / Academy</option>
                        <option value="coaching">📝 Coaching Center / Bootcamp</option>
                      </select>
                    </label>

                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-slate-500 uppercase">Color Branding presets</p>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        {colorPresets.map((preset) => (
                          <button key={preset.label} type="button" onClick={() => setFormData({ ...formData, primaryColor: preset.primary, secondaryColor: preset.secondary })}
                            className={`p-2 border rounded-xl flex items-center gap-2 text-left text-xs font-bold transition ${
                              formData.primaryColor === preset.primary ? "border-primary bg-primary/5/20" : "border-slate-200 hover:border-slate-350"
                            }`}>
                            <span className="h-4 w-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                            <span className="truncate text-[10px] text-slate-700">{preset.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* UI Preview Card Container */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Dynamic Branding Live Mockup</p>
                      <div className="mt-3 bg-white rounded-xl border p-3.5 space-y-2.5 shadow-sm">
                        <div className="flex justify-between items-center">
                          <span className="h-2.5 w-14 rounded bg-slate-100" />
                          <span className="h-4 w-12 rounded text-[8px] font-extrabold text-white flex items-center justify-center" style={{ backgroundColor: formData.primaryColor }}>
                            Active
                          </span>
                        </div>
                        <h4 className="text-[11px] font-black text-slate-800">{formData.orgName || "Galaxy Academy"} Workspace</h4>
                        <div className="flex gap-1.5 pt-1">
                          <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded border border-slate-200 text-slate-600 bg-slate-50">
                            {terminologyPreview[formData.terminologyPreset].course} Catalog
                          </span>
                          <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: formData.secondaryColor }}>
                            {terminologyPreview[formData.terminologyPreset].student} Roster
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Branding CSS variables and custom vocab presets are fetched on page initialization and apply instantly workspace-wide.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Subscription Package Selection */}
            {step === 4 && (
              <div className="space-y-4 animate-slide-in">
                <div>
                  <span className="text-[10px] font-black uppercase text-primary tracking-wider">SaaS Tier Selection</span>
                  <h3 className="text-xl font-black text-ink mt-1">Select Subscription Plan</h3>
                  <p className="text-xs text-slate-500">Pick a package tier aligned with organization scale and required features.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  {[
                    { slug: "free-starter", name: "Free Starter", price: 0, limits: "50 Accounts • 10 Courses", desc: "Best for trial programs and micro academies.", features: ["Courses", "Attendance", "Simple Gradebook"] },
                    { slug: "pro-institution", name: "Pro Institution", price: 99, limits: "500 Accounts • 200 Courses", desc: "For established institutions needing secure assessments.", features: ["Courses & Attendance", "Advanced Gradebook", "Exam Security", "AI Proctor Hub", "Skills Mapping"] }
                  ].map((p) => {
                    const isSelected = formData.planSlug === p.slug;
                    return (
                      <button key={p.slug} type="button" onClick={() => setFormData({ ...formData, planSlug: p.slug })}
                        className={`rounded-2xl border p-5 flex flex-col justify-between text-left transition ${
                          isSelected ? "border-primary bg-primary/5/10 shadow-soft scale-[1.01]" : "border-slate-200 hover:border-slate-350"
                        }`}>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <h4 className="font-extrabold text-slate-800 text-sm">{p.name}</h4>
                            {isSelected && <span className="h-4 w-4 rounded-full bg-primary-dark flex items-center justify-center text-white"><Check size={10} /></span>}
                          </div>
                          <p className="text-2xl font-black text-ink">${p.price}<span className="text-xs font-normal text-slate-400">/mo</span></p>
                          <p className="text-[10px] text-slate-400">{p.limits}</p>
                          <p className="text-[11px] text-slate-500 leading-normal pt-1.5">{p.desc}</p>
                          <ul className="text-[10px] text-slate-400 space-y-1 pt-2">
                            {p.features.map((f) => (
                              <li key={f} className="flex items-center gap-1.5"><CheckCircle2 size={10} className="text-emerald-500 shrink-0" /> {f}</li>
                            ))}
                          </ul>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 5: Secure Payment */}
            {step === 5 && (
              <div className="space-y-4 animate-slide-in">
                <div>
                  <span className="text-[10px] font-black uppercase text-primary tracking-wider">Finalize Onboarding</span>
                  <h3 className="text-xl font-black text-ink mt-1">Payment Checkout Verification</h3>
                  <p className="text-xs text-slate-500">Provide payment credentials to unlock the Matru platform dashboard access.</p>
                </div>
                
                <form onSubmit={handleFinalSubmit} className="space-y-3 pt-2">
                  <div className="bg-slate-50 border rounded-2xl p-4 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-black text-slate-700">Selected Plan: {formData.planSlug === "pro-institution" ? "Pro Institution" : "Free Starter"}</p>
                      <p className="text-[10px] text-slate-400">Timezone: UTC • Invoices: Monthly Billing</p>
                    </div>
                    <p className="text-xl font-black text-ink">{formData.planSlug === "pro-institution" ? "$99.00" : "$0.00"}</p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase">
                      Card Number
                      <input type="text" required value={paymentData.cardNumber} onChange={(e) => setPaymentData({ ...paymentData, cardNumber: e.target.value.replace(/[^0-9]/g, "") })}
                        className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="4242 4242 4242 4242" maxLength={16} />
                    </label>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block text-xs font-bold text-slate-500 uppercase">
                        Expiry (MM/YY)
                        <input type="text" required value={paymentData.expiry} onChange={(e) => setPaymentData({ ...paymentData, expiry: e.target.value })}
                          className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="12/28" maxLength={5} />
                      </label>
                      <label className="block text-xs font-bold text-slate-500 uppercase">
                        CVC / CVV
                        <input type="password" required value={paymentData.cvc} onChange={(e) => setPaymentData({ ...paymentData, cvc: e.target.value.replace(/[^0-9]/g, "") })}
                          className="w-full mt-1.5 text-sm border border-slate-200 rounded-xl p-3 bg-white focus:border-primary focus:outline-none" placeholder="•••" maxLength={3} />
                      </label>
                    </div>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex gap-2.5 items-start mt-2">
                    <ShieldCheck size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-emerald-800 leading-relaxed font-semibold">
                      Payment checkout is currently in Sandbox/Demo mode. Valid credit credentials are simulated automatically; no actual fee is charged.
                    </p>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Stepper Navigation buttons footer */}
          <div className="flex justify-between items-center gap-3 pt-6 border-t border-slate-100 mt-6">
            {step > 1 ? (
              <button onClick={handleBack} className="btn-secondary flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold">
                <ChevronLeft size={14} /> Back
              </button>
            ) : (
              <button onClick={() => navigate("/login")} className="btn-secondary px-4 py-2.5 text-xs font-bold">
                Cancel
              </button>
            )}

            {step < 5 ? (
              <button onClick={handleNext} className="btn-primary flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold shadow-soft">
                Next Step <ChevronRight size={14} />
              </button>
            ) : (
              <button onClick={handleFinalSubmit} disabled={onboardMutation.isPending}
                className="btn-primary flex items-center gap-2 px-6 py-2.5 text-xs font-bold shadow-md bg-primary-dark hover:bg-primary-dark">
                {onboardMutation.isPending ? "Configuring Tenant Workspace..." : "Finalize & Launch Workspace"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
