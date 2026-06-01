import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { attendanceTrend, engagement, gradeDistribution } from "../api/mockData";
import { Card, CardHeader } from "./Card";

export type ChartAnalytics = {
  attendanceTrend: typeof attendanceTrend;
  gradeDistribution: typeof gradeDistribution;
  engagement: typeof engagement;
};

export function AttendanceChart({ data = attendanceTrend }: { data?: typeof attendanceTrend }) {
  return (
    <Card className="min-h-80">
      <CardHeader title="Attendance Trend" eyebrow="School health" />
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="month" />
          <YAxis domain={[70, 100]} />
          <Tooltip />
          <Line type="monotone" dataKey="attendance" stroke="#4F46E5" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function GradeChart({ data = gradeDistribution }: { data?: typeof gradeDistribution }) {
  return (
    <Card className="min-h-80">
      <CardHeader title="Grade Distribution" eyebrow="Assessment outcomes" />
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="band" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function EngagementChart({ data = engagement }: { data?: typeof engagement }) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader title="Engagement by Course" eyebrow="Digital activity" />
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="course" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="low" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
          <Bar dataKey="medium" stackId="a" fill="#F59E0B" />
          <Bar dataKey="high" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
