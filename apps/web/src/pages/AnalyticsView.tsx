import { useState, useMemo } from "react";
import {
  Users,
  AlertTriangle,
  GraduationCap,
  ClipboardCheck,
  Search,
  Download,
  RefreshCw,
  Eye,
  Pencil,
  BarChart3,
  PieChart,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from "recharts";

// Types
interface SummaryCard {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  accent?: string;
}

interface Student {
  id: string;
  name: string;
  class: string;
  attendance: number;
  average: number;
  risk: "High" | "Medium" | "Low";
  status: "Active" | "Inactive";
}

// Static Data
const summaryData: SummaryCard[] = [
  {
    title: "Total Students",
    value: 420,
    icon: <Users className="w-6 h-6 text-blue-500" />,
  },
  {
    title: "At Risk",
    value: 38,
    icon: <AlertTriangle className="w-6 h-6 text-red-500" />,
    accent: "red",
  },
  {
    title: "Average Score",
    value: "78%",
    icon: <GraduationCap className="w-6 h-6 text-blue-500" />,
    accent: "blue",
  },
  {
    title: "Attendance",
    value: "92%",
    icon: <ClipboardCheck className="w-6 h-6 text-green-500" />,
    accent: "green",
  },
];

const pieData = [
  { name: "Excellent", value: 180, color: "#10B981" },
  { name: "Average", value: 202, color: "#F59E0B" },
  { name: "At Risk", value: 38, color: "#EF4444" },
];

const barData = [
  { subject: "Math", score: 82 },
  { subject: "Science", score: 75 },
  { subject: "English", score: 70 },
  { subject: "Computer", score: 88 },
  { subject: "History", score: 65 },
];

const lineData = [
  { month: "Jan", score: 72 },
  { month: "Feb", score: 74 },
  { month: "Mar", score: 76 },
  { month: "Apr", score: 73 },
  { month: "May", score: 78 },
  { month: "Jun", score: 82 },
];

// Generate 100 students with 10 per class
const generateStudents = (): Student[] => {
  const classes = ["8-A", "9-A", "9-B", "10-A", "10-B", "11-A", "11-C", "12-A", "12-B", "12-C"];
  const firstNames = [
    "Emma", "James", "Sophia", "Liam", "Olivia", "Noah", "Mia", "Ethan", "Ava", "Lucas",
    "Isabella", "Mason", "Charlotte", "Logan", "Amelia", "Oliver", "Harper", "Elijah", "Evelyn", "William",
    "Abigail", "Benjamin", "Emily", "Alexander", "Elizabeth", "Daniel", "Sofia", "Matthew", "Avery", "Samuel",
    "Ella", "David", "Madison", "Joseph", "Grace", "Carter", "Chloe", "Jayden", "Victoria", "John",
    "Riley", "Owen", "Lily", "Dylan", "Hannah", "Luke", "Zoe", "Henry", "Nora", "Jackson"
  ];
  const lastNames = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
    "Hernandez", "Lopez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee",
    "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker",
    "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green",
    "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts", "Turner"
  ];

  const students: Student[] = [];
  let id = 1;

  classes.forEach((className) => {
    for (let i = 0; i < 10; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const attendance = Math.floor(Math.random() * 40) + 60;
      const average = Math.floor(Math.random() * 40) + 50;
      
      let risk: "High" | "Medium" | "Low" = "Low";
      if (average < 60 || attendance < 70) risk = "High";
      else if (average < 70 || attendance < 80) risk = "Medium";
      
      students.push({
        id: `STU${String(id++).padStart(3, '0')}`,
        name: `${firstName} ${lastName}`,
        class: className,
        attendance,
        average,
        risk,
        status: Math.random() > 0.2 ? "Active" : "Inactive",
      });
    }
  });

  // Ensure exactly 38 students are at risk to match mock data
  const atRiskStudents = students.filter(s => s.risk === "High");
  const nonAtRiskStudents = students.filter(s => s.risk !== "High");
  
  while (atRiskStudents.length < 38) {
    const studentToChange = nonAtRiskStudents.find(s => s.risk === "Low");
    if (studentToChange) {
      studentToChange.risk = "High";
      studentToChange.average = Math.floor(Math.random() * 15) + 45;
      studentToChange.attendance = Math.floor(Math.random() * 20) + 60;
      atRiskStudents.push(studentToChange);
      nonAtRiskStudents.splice(nonAtRiskStudents.indexOf(studentToChange), 1);
    } else {
      break;
    }
  }

  return students;
};

const riskColors = {
  High: "bg-red-100 text-red-800",
  Medium: "bg-yellow-100 text-yellow-800",
  Low: "bg-green-100 text-green-800",
};

export function AnalyticsView() {
  const [allStudents, setAllStudents] = useState<Student[]>(generateStudents());
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedRisk, setSelectedRisk] = useState("");
  const [selectedAttendance, setSelectedAttendance] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<Student | null>(null);

  // Filter students
  const filteredStudents = useMemo(() => {
    let filtered = allStudents;

    if (searchTerm) {
      filtered = filtered.filter((student) =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedClass) {
      filtered = filtered.filter((student) => student.class === selectedClass);
    }

    if (selectedRisk) {
      filtered = filtered.filter((student) => student.risk === selectedRisk);
    }

    if (selectedAttendance) {
      if (selectedAttendance === "above75") {
        filtered = filtered.filter((student) => student.attendance >= 75);
      } else if (selectedAttendance === "below75") {
        filtered = filtered.filter((student) => student.attendance < 75);
      }
    }

    return filtered;
  }, [allStudents, searchTerm, selectedClass, selectedRisk, selectedAttendance]);

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentStudents = filteredStudents.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleApplyFilters = () => {
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedClass("");
    setSelectedRisk("");
    setSelectedAttendance("");
    setCurrentPage(1);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Class", "Attendance", "Average", "Risk", "Status"];
    const rows = filteredStudents.map((student) => [
      student.id,
      student.name,
      student.class,
      student.attendance + "%",
      student.average + "%",
      student.risk,
      student.status,
    ]);

    let csvContent = headers.join(",") + "\n";
    rows.forEach((row) => {
      csvContent += row.join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `at_risk_students_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    const button = document.getElementById("refresh-btn");
    if (button) {
      button.classList.add("animate-spin");
      setTimeout(() => {
        button.classList.remove("animate-spin");
      }, 1000);
    }
  };

  // View Student
  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student);
    setIsViewModalOpen(true);
  };

  // Edit Student
  const handleEditStudent = (student: Student) => {
    setEditFormData({ ...student });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (editFormData) {
      setAllStudents(prevStudents =>
        prevStudents.map(student =>
          student.id === editFormData.id ? editFormData : student
        )
      );
      setIsEditModalOpen(false);
      setEditFormData(null);
    }
  };

  const handleEditChange = (field: keyof Student, value: string | number) => {
    if (editFormData) {
      setEditFormData({ ...editFormData, [field]: value });
    }
  };

  // Get unique classes for filter
  const uniqueClasses = Array.from(new Set(allStudents.map(s => s.class))).sort();

  // Calculate real-time stats
  const totalStudents = allStudents.length;
  const atRiskCount = allStudents.filter(s => s.risk === "High").length;
  const avgScore = Math.round(allStudents.reduce((sum, s) => sum + s.average, 0) / totalStudents);
  const avgAttendance = Math.round(allStudents.reduce((sum, s) => sum + s.attendance, 0) / totalStudents);

  const updatedSummaryData: SummaryCard[] = [
    {
      title: "Total Students",
      value: totalStudents,
      icon: <Users className="w-6 h-6 text-blue-500" />,
    },
    {
      title: "At Risk",
      value: atRiskCount,
      icon: <AlertTriangle className="w-6 h-6 text-red-500" />,
      accent: "red",
    },
    {
      title: "Average Score",
      value: `${avgScore}%`,
      icon: <GraduationCap className="w-6 h-6 text-blue-500" />,
      accent: "blue",
    },
    {
      title: "Attendance",
      value: `${avgAttendance}%`,
      icon: <ClipboardCheck className="w-6 h-6 text-green-500" />,
      accent: "green",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            At-Risk Students Analytics
          </h1>
          <p className="text-gray-600 text-sm md:text-base mt-1">
            Monitor student performance, attendance, and academic risk.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            id="refresh-btn"
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm text-sm"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
        {updatedSummaryData.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 p-5 md:p-6 border border-gray-100 hover:scale-[1.02] transition-transform"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">
                  {card.title}
                </p>
                <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">
                  {card.value}
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-full">{card.icon}</div>
            </div>
            {card.accent && (
              <div
                className={`mt-3 h-1 rounded-full w-16 ${
                  card.accent === "red"
                    ? "bg-red-500"
                    : card.accent === "blue"
                    ? "bg-blue-500"
                    : "bg-green-500"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 mb-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:flex-wrap gap-3">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by name or ID"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
              />
            </div>
          </div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="flex-1 min-w-[150px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-sm"
          >
            <option value="">All Classes</option>
            {uniqueClasses.map((cls) => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
          <select
            value={selectedRisk}
            onChange={(e) => setSelectedRisk(e.target.value)}
            className="flex-1 min-w-[150px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-sm"
          >
            <option value="">Risk Level</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={selectedAttendance}
            onChange={(e) => setSelectedAttendance(e.target.value)}
            className="flex-1 min-w-[150px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white text-sm"
          >
            <option value="">Attendance</option>
            <option value="above75">Above 75%</option>
            <option value="below75">Below 75%</option>
          </select>
          <button
            onClick={handleApplyFilters}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm text-sm whitespace-nowrap"
          >
            Apply
          </button>
          <button
            onClick={handleResetFilters}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm whitespace-nowrap"
          >
            Reset
          </button>
        </div>
        <div className="mt-3 text-sm text-gray-600">
          Showing {filteredStudents.length} of {allStudents.length} students
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-5 md:p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Risk Distribution
            </h3>
            <PieChart className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5 md:p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Subject Performance
            </h3>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Performance Trend */}
      <div className="bg-white rounded-xl shadow-sm p-5 md:p-6 mb-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Performance Trend
          </h3>
          <TrendingUp className="w-5 h-5 text-gray-400" />
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[60, 90]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ r: 6 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Student Table and Right Stats Panel */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Student Table */}
        <div className="flex-1 min-w-0 bg-white rounded-xl shadow-sm p-5 md:p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="text-lg font-semibold text-gray-900">
              At-Risk Students
            </h3>
            <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              {filteredStudents.length} students
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Class
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Attendance
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Average
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Risk
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-3 text-sm text-gray-600">
                      {student.id}
                    </td>
                    <td className="py-3 px-3 text-sm font-medium text-gray-900">
                      {student.name}
                    </td>
                    <td className="py-3 px-3 text-sm text-gray-600">
                      {student.class}
                    </td>
                    <td className="py-3 px-3 text-sm text-gray-600">
                      {student.attendance}%
                    </td>
                    <td className="py-3 px-3 text-sm text-gray-600">
                      {student.average}%
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${riskColors[student.risk]}`}
                      >
                        {student.risk}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          student.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewStudent(student)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Student"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditStudent(student)}
                          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit Student"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredStudents.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredStudents.length)} of {filteredStudents.length} students
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === pageNum
                          ? "bg-blue-600 text-white"
                          : "border border-gray-300 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side Stats Panel */}
        <div className="hidden lg:block w-72 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-4">
              Risk Summary
            </h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <span className="text-sm font-medium text-red-700">
                  High Risk
                </span>
                <span className="text-lg font-bold text-red-800">
                  {allStudents.filter(s => s.risk === "High").length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="text-sm font-medium text-yellow-700">
                  Medium Risk
                </span>
                <span className="text-lg font-bold text-yellow-800">
                  {allStudents.filter(s => s.risk === "Medium").length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm font-medium text-green-700">
                  Low Risk
                </span>
                <span className="text-lg font-bold text-green-800">
                  {allStudents.filter(s => s.risk === "Low").length}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-4 mt-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">
                    Overall GPA
                  </span>
                  <span className="text-2xl font-bold text-gray-900">3.2</span>
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full w-[64%]" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Based on {allStudents.length} students
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Student Modal */}
      {isViewModalOpen && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Student Details</h2>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedStudent(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Student ID</label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{selectedStudent.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Name</label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{selectedStudent.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Class</label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{selectedStudent.class}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p className="text-lg font-semibold mt-1">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      selectedStudent.status === "Active"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {selectedStudent.status}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Attendance</label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{selectedStudent.attendance}%</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Average Score</label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{selectedStudent.average}%</p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-500">Risk Level</label>
                  <p className="mt-1">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${riskColors[selectedStudent.risk]}`}>
                      {selectedStudent.risk}
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedStudent(null);
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {isEditModalOpen && editFormData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Edit Student</h2>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditFormData(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Student ID</label>
                  <input
                    type="text"
                    value={editFormData.id}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => handleEditChange("name", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                  <select
                    value={editFormData.class}
                    onChange={(e) => handleEditChange("class", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                  >
                    {uniqueClasses.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => handleEditChange("status", e.target.value as "Active" | "Inactive")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attendance (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editFormData.attendance}
                    onChange={(e) => handleEditChange("attendance", parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Average Score (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editFormData.average}
                    onChange={(e) => handleEditChange("average", parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Risk Level</label>
                  <select
                    value={editFormData.risk}
                    onChange={(e) => handleEditChange("risk", e.target.value as "High" | "Medium" | "Low")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditFormData(null);
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalyticsView;