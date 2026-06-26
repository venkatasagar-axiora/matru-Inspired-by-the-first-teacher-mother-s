const reportCardData = {
  student: {
    id: 'STU-2024-001',
    name: 'Emma Thompson',
    admissionNo: 'ADM-2024-0042',
    rollNo: '24-101',
    class: '10',
    section: 'A',
    house: 'Apollo',
    academicYear: '2024-2025',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1494790108372-be9c29b29330?w=400&h=400&fit=crop&crop=face&auto=format',
    fatherName: 'Robert Thompson',
    motherName: 'Sarah Thompson',
    phone: '+1 (555) 123-4567',
    email: 'emma.thompson@matru.edu',
    guardian: 'Robert Thompson',
    address: '123 Oakwood Drive, Springfield, IL 62704',
    emergencyContact: '+1 (555) 987-6543',
  },
  subjects: [
    { name: 'Mathematics', internal: 45, external: 48, total: 93, grade: 'A+', status: 'Pass' },
    { name: 'Science', internal: 42, external: 45, total: 87, grade: 'A', status: 'Pass' },
    { name: 'English', internal: 38, external: 40, total: 78, grade: 'B+', status: 'Pass' },
    { name: 'History', internal: 35, external: 38, total: 73, grade: 'B', status: 'Pass' },
    { name: 'Computer Science', internal: 44, external: 46, total: 90, grade: 'A', status: 'Pass' },
    { name: 'Social Studies', internal: 32, external: 35, total: 67, grade: 'C+', status: 'Pass' },
    { name: 'Languages', internal: 40, external: 39, total: 79, grade: 'B+', status: 'Pass' },
  ],
  achievements: [
    { title: 'Science Olympiad' },
    { title: 'Coding Contest Winner' },
    { title: 'Perfect Attendance' },
    { title: 'Best Project Award' },
  ],
  teacher: {
    name: 'Dr. Sarah Johnson',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face&auto=format',
    remarks: [
      'Excellent understanding of concepts.',
      'Needs more participation in classroom discussions.',
      'Strong analytical thinking.',
      'Keep improving communication skills.',
    ],
  },
  attendance: {
    present: 82,
    absent: 4,
    late: 6,
    medicalLeave: 8,
    total: 100,
  },
  skills: [
    { name: 'Communication', percentage: 85 },
    { name: 'Leadership', percentage: 78 },
    { name: 'Problem Solving', percentage: 92 },
    { name: 'Creativity', percentage: 88 },
    { name: 'Team Work', percentage: 90 },
  ],
};

export async function getReportCard() {
    await new Promise(resolve => setTimeout(resolve, 700));
    return reportCardData;
}