import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Target, Award, Plus, Trash2, ArrowUpRight, BarChart, FileText, CheckCircle2 } from "lucide-react";
import { api, getStoredUser, listResource, createResource } from "../api/client";
import { Card, CardHeader } from "../components/Card";

export function SkillsTracker() {
  const queryClient = useQueryClient();
  const user = getStoredUser();
  const isStudent = user?.role === "student";

  const { data: skills, refetch } = useQuery({
    queryKey: ["skills"],
    queryFn: () => listResource<any>("skills")
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: "", code: "", description: "", category: "Technical" });

  const addMutation = useMutation({
    mutationFn: (payload: any) => createResource("skills", payload),
    onSuccess: () => {
      alert("Skill definition added!");
      setShowAddModal(false);
      setNewSkill({ name: "", code: "", description: "", category: "Technical" });
      queryClient.invalidateQueries({ queryKey: ["skills"] });
    }
  });

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    addMutation.mutate(newSkill);
  }

  // Fallback skills list
  const skillList = skills || [
    { _id: "1", name: "Mathematical Modeling", code: "MATH-01", category: "Core Academic", description: "Applying mathematical formulations to solve physical orbit problems." },
    { _id: "2", name: "Scientific Analysis", code: "SCI-01", category: "Core Academic", description: "Designing experiments and plotting variables for verification." },
    { _id: "3", name: "Python Coding", code: "CS-01", category: "Programming", description: "Writing structured scripts and solving object-oriented algorithm challenges." }
  ];

  // Mock progress data
  const studentMastery = [
    { skill: "Mathematical Modeling", current: 3, target: 4, percent: 75 },
    { skill: "Scientific Analysis", current: 4, target: 4, percent: 100 },
    { skill: "Python Coding", current: 1, target: 3, percent: 33 }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-primary">Curriculum Mapping</p>
            <h2 className="mt-1 text-2xl font-black text-ink">Target Skills & Mastery</h2>
            <p className="mt-1 text-sm text-slate-500">Define competency guidelines, monitor learner skill gaps, and assess course-aligned goals.</p>
          </div>
          {!isStudent && (
            <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
              <Plus size={16} /> New Skill Standard
            </button>
          )}
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Core Skill standards directory */}
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Skill Standards Directory" eyebrow="Course aligned frameworks" />
            <div className="grid gap-4 sm:grid-cols-2">
              {skillList.map((sk: any) => (
                <div key={sk._id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="bg-primary/5 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {sk.code}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 capitalize">{sk.category}</span>
                  </div>
                  <h4 className="font-extrabold text-ink">{sk.name}</h4>
                  <p className="text-xs text-slate-500 leading-normal">{sk.description || "No description provided."}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Skill progression gap analysis */}
        <Card>
          <CardHeader title="Skill Mastery Gap Analysis" eyebrow={isStudent ? "Your progress overview" : "Overall metrics"} />
          <div className="space-y-4">
            {studentMastery.map((item) => (
              <div key={item.skill} className="space-y-1.5 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition">
                <div className="flex justify-between text-xs font-bold text-slate-800">
                  <span>{item.skill}</span>
                  <span>Lvl {item.current} / {item.target}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className={`h-2 rounded-full ${
                    item.percent === 100 ? "bg-emerald-500" : item.percent > 50 ? "bg-primary/50" : "bg-amber-500"
                  }`} style={{ width: `${item.percent}%` }} />
                </div>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  {item.percent === 100 ? (
                    <>
                      <CheckCircle2 size={10} className="text-emerald-500" /> Target level completed
                    </>
                  ) : (
                    <>
                      <ArrowUpRight size={10} className="text-primary" /> Gap level: {item.target - item.current} to target
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl p-6 space-y-4">
            <h3 className="font-extrabold text-ink text-lg">Add New Skill Standard</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Skill Code</label>
                  <input type="text" required value={newSkill.code} onChange={(e) => setNewSkill({ ...newSkill, code: e.target.value })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" placeholder="e.g. PYTHON-01" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                  <input type="text" required value={newSkill.category} onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                    className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" placeholder="e.g. Programming" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Skill Name</label>
                <input type="text" required value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" placeholder="e.g. Object-Oriented Python" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                <textarea rows={3} value={newSkill.description} onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
                  className="w-full mt-1 text-sm border border-slate-300 rounded-lg p-2.5" placeholder="Detailed competency standard description..." />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 text-sm font-bold text-white bg-primary rounded-lg">Add Standard</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
