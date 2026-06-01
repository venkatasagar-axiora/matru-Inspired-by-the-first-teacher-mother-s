import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, BookOpen, GraduationCap, TrendingUp, Users } from "lucide-react";
import { api } from "../api/client";
import { kpis } from "../api/mockData";
import { AttendanceChart, EngagementChart, GradeChart, type ChartAnalytics } from "../components/Charts";
import { Card, CardHeader } from "../components/Card";

const iconMap = [Users, TrendingUp, GraduationCap, AlertTriangle, BookOpen];

export function Dashboard() {
  const { data } = useQuery({
    queryKey: ["analytics", "overview"],
    queryFn: async () => (await api.get<typeof kpis>("/analytics/overview")).data,
    retry: false
  });
  const { data: chartData } = useQuery({
    queryKey: ["analytics", "charts"],
    queryFn: async () => (await api.get<ChartAnalytics>("/analytics/charts")).data,
    retry: false
  });
  const metrics = data ?? kpis;
  const cards = [
    { label: "Enrollment", value: metrics.enrollmentCount, color: "text-primary" },
    { label: "Avg Attendance", value: `${metrics.avgAttendance}%`, color: "text-secondary" },
    { label: "Avg GPA", value: metrics.avgGpa, color: "text-success" },
    { label: "At-risk Students", value: metrics.atRiskCount, color: "text-danger" },
    { label: "Courses", value: metrics.courseCount, color: "text-warning" }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card, index) => {
          const Icon = iconMap[index];
          return (
            <Card key={card.label}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-950">{card.value}</p>
                </div>
                <Icon className={card.color} size={28} aria-hidden="true" />
              </div>
            </Card>
          );
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <AttendanceChart data={chartData?.attendanceTrend} />
        <GradeChart data={chartData?.gradeDistribution} />
        <EngagementChart data={chartData?.engagement} />
        <Card>
          <CardHeader title="Role Dashboards" eyebrow="Personalized workflows" />
          <div className="grid gap-3 sm:grid-cols-2">
            {["Admin KPI command center", "Teacher class workspace", "Student learning hub", "Parent child snapshot"].map((item) => (
              <div key={item} className="rounded-lg border border-slate-200 bg-surface p-4 text-sm font-semibold text-slate-700">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
