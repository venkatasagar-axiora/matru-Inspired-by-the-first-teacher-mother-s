import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Building2, Save, Palette, BookOpen, RefreshCw, Languages, LayoutGrid } from "lucide-react";
import { api, getStoredOrganization, applyOrgBranding, type OrganizationProfile } from "../api/client";
import { Card, CardHeader } from "../components/Card";

const presets = {
  k12: {
    student: "Student",
    teacher: "Teacher",
    class: "Grade Level",
    course: "Subject Course",
    parent: "Parent/Guardian",
    exam: "Quarterly Exam"
  },
  highered: {
    student: "Student",
    teacher: "Professor",
    class: "Department/Semester",
    course: "Lecture Course",
    parent: "Sponsor/Contact",
    exam: "Midterm/Final"
  },
  corporate: {
    student: "Learner/Associate",
    teacher: "Instructor/Trainer",
    class: "Training Program",
    course: "Learning Module",
    parent: "Supervisor",
    exam: "Compliance Test"
  },
  coaching: {
    student: "Aspirant/Candidate",
    teacher: "Mentor/Coach",
    class: "Exam Category",
    course: "Batch Course",
    parent: "Guardian",
    exam: "Mock Assessment"
  }
};

const moduleChoices = [
  { id: "courses", label: "Course Library & Chapters" },
  { id: "attendance", label: "Attendance Tracking" },
  { id: "assignments", label: "Assessments & Rubrics" },
  { id: "gradebook", label: "Gradebook Calculations" },
  { id: "schedule", label: "Timetable & Schedules" },
  { id: "messages", label: "Communication & Messaging" },
  { id: "exams", label: "Online Proctored Exams" },
  { id: "skills", label: "Target Skills Mastery" }
];

export function OrgSettings() {
  const queryClient = useQueryClient();
  const org = getStoredOrganization();

  const { data: orgData, isLoading } = useQuery({
    queryKey: ["org-settings"],
    queryFn: async () => {
      const { data } = await api.get<OrganizationProfile>("/organizations/me");
      return data;
    }
  });

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [branding, setBranding] = useState({ primaryColor: "#4f46e5", secondaryColor: "#0ea5e9", accentColor: "#10b981" });
  const [customTerminology, setCustomTerminology] = useState<Record<string, string>>({});
  const [enabledModules, setEnabledModules] = useState<string[]>([]);
  const [timezone, setTimezone] = useState("UTC");

  useEffect(() => {
    if (orgData) {
      setName(orgData.name || "");
      setLogoUrl(orgData.logoUrl || "");
      setBranding(orgData.branding || { primaryColor: "#4f46e5", secondaryColor: "#0ea5e9", accentColor: "#10b981" });
      setCustomTerminology(orgData.customTerminology || {});
      setEnabledModules(orgData.enabledModules || []);
      setTimezone(orgData.timezone || "UTC");
    }
  }, [orgData]);

  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.patch<OrganizationProfile>("/organizations/me", payload);
      return data;
    },
    onSuccess: (data) => {
      localStorage.setItem("organization", JSON.stringify(data));
      applyOrgBranding(data);
      queryClient.invalidateQueries({ queryKey: ["org-settings"] });
      alert("Settings saved and branding applied successfully!");
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || "Failed to save settings.");
    }
  });

  function applyPreset(key: keyof typeof presets) {
    setCustomTerminology(presets[key]);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    mutation.mutate({
      name,
      logoUrl,
      branding,
      customTerminology,
      enabledModules,
      timezone
    });
  }

  function toggleModule(id: string) {
    setEnabledModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <RefreshCw className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-in">
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-primary">Administration settings</p>
            <h2 className="mt-1 text-2xl font-black text-ink">Organization Customization</h2>
            <p className="mt-1 text-sm text-slate-500">Configure theme, branding, dictionary terminology, and module access control.</p>
          </div>
          <button type="submit" className="btn-primary flex items-center justify-center gap-2" disabled={mutation.isPending}>
            <Save size={16} /> Save Changes
          </button>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile and Branding */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="General Branding" eyebrow="Identity and Theme" />
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Organization Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Logo URL</label>
                <input type="text" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" placeholder="https://example.com/logo.png" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Timezone</label>
                <input type="text" value={timezone} onChange={(e) => setTimezone(e.target.value)}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" placeholder="America/New_York" />
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <Palette size={16} className="text-primary" /> Accent Color Customization
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 font-bold block mb-1">Primary</label>
                    <div className="flex gap-2 items-center">
                      <input type="color" value={branding.primaryColor} onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                        className="w-8 h-8 rounded cursor-pointer border-0" />
                      <span className="text-xs font-mono">{branding.primaryColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-bold block mb-1">Secondary</label>
                    <div className="flex gap-2 items-center">
                      <input type="color" value={branding.secondaryColor} onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                        className="w-8 h-8 rounded cursor-pointer border-0" />
                      <span className="text-xs font-mono">{branding.secondaryColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-bold block mb-1">Accent</label>
                    <div className="flex gap-2 items-center">
                      <input type="color" value={branding.accentColor} onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                        className="w-8 h-8 rounded cursor-pointer border-0" />
                      <span className="text-xs font-mono">{branding.accentColor}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Modules" eyebrow="Enable/Disable Platform Functions" />
            <div className="space-y-3">
              {moduleChoices.map((mod) => {
                const active = enabledModules.includes(mod.id);
                return (
                  <label key={mod.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer">
                    <input type="checkbox" checked={active} onChange={() => toggleModule(mod.id)}
                      className="rounded border-slate-300 text-primary focus:ring-primary h-4.5 w-4.5" />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{mod.label}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Terminology Settings */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="Flexible Terminology" eyebrow="Dictionary Preset Profiles" />
            <div className="space-y-4">
              <p className="text-xs text-slate-500">Choose a default industry template to instantly rename entities globally in the platform, or customize individual terms manually.</p>
              
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => applyPreset("k12")} className="btn-secondary py-2 text-xs font-bold">K-12 School</button>
                <button type="button" onClick={() => applyPreset("highered")} className="btn-secondary py-2 text-xs font-bold">Higher Education</button>
                <button type="button" onClick={() => applyPreset("corporate")} className="btn-secondary py-2 text-xs font-bold">Corporate Academy</button>
                <button type="button" onClick={() => applyPreset("coaching")} className="btn-secondary py-2 text-xs font-bold">Coaching Center</button>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
                  <Languages size={16} className="text-primary" /> Dictionary Translations
                </h4>
                
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Student / Learner (Singular)</label>
                    <input type="text" value={customTerminology.student || ""} onChange={(e) => setCustomTerminology({ ...customTerminology, student: e.target.value })}
                      className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Teacher / Instructor (Singular)</label>
                    <input type="text" value={customTerminology.teacher || ""} onChange={(e) => setCustomTerminology({ ...customTerminology, teacher: e.target.value })}
                      className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Class / Grade / Batch (Singular)</label>
                    <input type="text" value={customTerminology.class || ""} onChange={(e) => setCustomTerminology({ ...customTerminology, class: e.target.value })}
                      className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Course / Module (Singular)</label>
                    <input type="text" value={customTerminology.course || ""} onChange={(e) => setCustomTerminology({ ...customTerminology, course: e.target.value })}
                      className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Parent / Guardian (Singular)</label>
                    <input type="text" value={customTerminology.parent || ""} onChange={(e) => setCustomTerminology({ ...customTerminology, parent: e.target.value })}
                      className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Exam / Assessment (Singular)</label>
                    <input type="text" value={customTerminology.exam || ""} onChange={(e) => setCustomTerminology({ ...customTerminology, exam: e.target.value })}
                      className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2" />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
