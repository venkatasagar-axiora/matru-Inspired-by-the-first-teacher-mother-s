export const kpis = {
  enrollmentCount: 1248,
  teacherCount: 86,
  courseCount: 142,
  avgAttendance: 92.4,
  avgGpa: 3.12,
  atRiskCount: 74
};

export const attendanceTrend = [
  { month: "Aug", attendance: 94 },
  { month: "Sep", attendance: 92 },
  { month: "Oct", attendance: 91 },
  { month: "Nov", attendance: 93 },
  { month: "Dec", attendance: 89 },
  { month: "Jan", attendance: 92 },
  { month: "Feb", attendance: 94 }
];

export const gradeDistribution = [
  { band: "A", count: 324 },
  { band: "B", count: 438 },
  { band: "C", count: 301 },
  { band: "D", count: 119 },
  { band: "F", count: 66 }
];

export const engagement = [
  { course: "Algebra", low: 8, medium: 18, high: 42 },
  { course: "Biology", low: 5, medium: 24, high: 38 },
  { course: "ELA", low: 12, medium: 20, high: 33 },
  { course: "History", low: 9, medium: 28, high: 30 }
];

export const moduleRows = [
  { name: "Avery Johnson", status: "Enrolled", grade: "8", attendance: "96%", risk: "Low" },
  { name: "Maya Chen", status: "Enrolled", grade: "10", attendance: "78%", risk: "High" },
  { name: "Luis Garcia", status: "Enrolled", grade: "6", attendance: "88%", risk: "Medium" },
  { name: "Samira Patel", status: "Pending", grade: "9", attendance: "N/A", risk: "New" }
];

export const scheduleRows = [
  { period: 1, day: "Monday", subject: "Algebra I", room: "204", teacher: "Ms. Hart" },
  { period: 2, day: "Monday", subject: "World History", room: "118", teacher: "Mr. Okafor" },
  { period: 3, day: "Tuesday", subject: "Biology Lab", room: "310", teacher: "Dr. Singh" },
  { period: 4, day: "Wednesday", subject: "English Literature", room: "122", teacher: "Ms. Rivera" }
];
