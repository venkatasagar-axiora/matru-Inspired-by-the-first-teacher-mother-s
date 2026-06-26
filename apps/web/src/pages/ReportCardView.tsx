import React, { useState } from 'react';
import {
    User,
    GraduationCap,
    School,
    Phone,
    Mail,
    Home,
    BookOpen,
    Award,
    Printer,
    Download,
    Pencil,
    ArrowLeft,
    Users,
    ClipboardCheck,
    Star,
    Calendar,
    BadgeCheck,
    Save,
    X,
    Building2,
    Trophy,
    BarChart3,
    Search,
    Plus,
    Eye,
    MoreVertical,
    Filter,
    ChevronDown,
} from 'lucide-react';

// Interfaces
interface Student {
    id: string;
    name: string;
    admissionNo: string;
    rollNo: string;
    class: string;
    section: string;
    house: string;
    academicYear: string;
    status: 'Active' | 'Inactive';
    avatar: string;
    fatherName: string;
    motherName: string;
    phone: string;
    email: string;
    guardian: string;
    address: string;
    emergencyContact: string;
}

interface Subject {
    name: string;
    internal: number;
    external: number;
    total: number;
    grade: string;
    status: 'Pass' | 'Fail';
}

interface Achievement {
    title: string;
}

interface Teacher {
    name: string;
    avatar: string;
    remarks: string[];
}

interface Attendance {
    present: number;
    absent: number;
    late: number;
    medicalLeave: number;
    total: number;
}

interface Skill {
    name: string;
    percentage: number;
}

// Mock Students List Data
const studentsList: Student[] = [
    {
        id: 'STU-2024-001',
        name: 'Eleanor Pena',
        admissionNo: 'ADM-2024-0001',
        rollNo: '24-101',
        class: '10 - A',
        section: 'A',
        house: 'Apollo',
        academicYear: '2024-2025',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1494790108372-be9c29b29330?w=400&h=400&fit=crop&crop=face&auto=format',
        fatherName: 'Robert Pena',
        motherName: 'Sarah Pena',
        phone: '+123 6988567',
        email: 'eleanor.pena@matru.edu',
        guardian: 'Robert Pena',
        address: 'TA-107 Newyork',
        emergencyContact: '+123 6988567',
    },
    {
        id: 'STU-2024-002',
        name: 'Jessica Rose',
        admissionNo: 'ADM-2024-0002',
        rollNo: '24-102',
        class: '10 - B',
        section: 'B',
        house: 'Apollo',
        academicYear: '2024-2025',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face&auto=format',
        fatherName: 'John Rose',
        motherName: 'Emily Rose',
        phone: '+123 8988569',
        email: 'jessica.rose@matru.edu',
        guardian: 'John Rose',
        address: 'TA-107 Newyork',
        emergencyContact: '+123 8988569',
    },
    {
        id: 'STU-2024-003',
        name: 'Jenny Wilson',
        admissionNo: 'ADM-2024-0003',
        rollNo: '24-103',
        class: '10 - A',
        section: 'A',
        house: 'Apollo',
        academicYear: '2024-2025',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop&crop=face&auto=format',
        fatherName: 'Michael Wilson',
        motherName: 'Emma Wilson',
        phone: '+123 7988566',
        email: 'jenny.wilson@matru.edu',
        guardian: 'Michael Wilson',
        address: 'Australia, Sydney',
        emergencyContact: '+123 7988566',
    },
    {
        id: 'STU-2024-004',
        name: 'Guy Hawkins',
        admissionNo: 'ADM-2024-0004',
        rollNo: '24-104',
        class: '10 - B',
        section: 'B',
        house: 'Apollo',
        academicYear: '2024-2025',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face&auto=format',
        fatherName: 'David Hawkins',
        motherName: 'Lisa Hawkins',
        phone: '+123 5988565',
        email: 'guy.hawkins@matru.edu',
        guardian: 'David Hawkins',
        address: 'Australia, Sydney',
        emergencyContact: '+123 5988565',
    },
    {
        id: 'STU-2024-005',
        name: 'Jacob Jones',
        admissionNo: 'ADM-2024-0005',
        rollNo: '24-105',
        class: '10 - C',
        section: 'C',
        house: 'Apollo',
        academicYear: '2024-2025',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face&auto=format',
        fatherName: 'William Jones',
        motherName: 'Mary Jones',
        phone: '+123 9988568',
        email: 'jacob.jones@matru.edu',
        guardian: 'William Jones',
        address: 'Australia, Sydney',
        emergencyContact: '+123 9988568',
    },
    {
        id: 'STU-2024-006',
        name: 'Jane Cooper',
        admissionNo: 'ADM-2024-0006',
        rollNo: '24-106',
        class: '10 - C',
        section: 'C',
        house: 'Apollo',
        academicYear: '2024-2025',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1494790108372-be9c29b29330?w=400&h=400&fit=crop&crop=face&auto=format',
        fatherName: 'James Cooper',
        motherName: 'Patricia Cooper',
        phone: '+123 6988566',
        email: 'jane.cooper@matru.edu',
        guardian: 'James Cooper',
        address: 'Australia, Sydney',
        emergencyContact: '+123 6988566',
    },
    {
        id: 'STU-2024-007',
        name: 'Floyd Miles',
        admissionNo: 'ADM-2024-0007',
        rollNo: '24-107',
        class: '10 - A',
        section: 'A',
        house: 'Apollo',
        academicYear: '2024-2025',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face&auto=format',
        fatherName: 'Charles Miles',
        motherName: 'Linda Miles',
        phone: '+123 5988569',
        email: 'floyd.miles@matru.edu',
        guardian: 'Charles Miles',
        address: 'TA-107 Newyork',
        emergencyContact: '+123 5988569',
    },
];

// Mock Data for Report Card
const getStudentReportData = (student: Student) => {
    const subjects: Subject[] = [
        { name: 'Mathematics', internal: 45, external: 48, total: 93, grade: 'A+', status: 'Pass' },
        { name: 'Science', internal: 42, external: 45, total: 87, grade: 'A', status: 'Pass' },
        { name: 'English', internal: 38, external: 40, total: 78, grade: 'B+', status: 'Pass' },
        { name: 'History', internal: 35, external: 38, total: 73, grade: 'B', status: 'Pass' },
        { name: 'Computer Science', internal: 44, external: 46, total: 90, grade: 'A', status: 'Pass' },
        { name: 'Social Studies', internal: 32, external: 35, total: 67, grade: 'C+', status: 'Pass' },
        { name: 'Languages', internal: 40, external: 39, total: 79, grade: 'B+', status: 'Pass' },
    ];

    const achievements: Achievement[] = [
        { title: 'Science Olympiad' },
        { title: 'Coding Contest Winner' },
        { title: 'Perfect Attendance' },
        { title: 'Best Project Award' },
    ];

    const teacher: Teacher = {
        name: 'Dr. Sarah Johnson',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face&auto=format',
        remarks: [
            'Excellent understanding of concepts.',
            'Needs more participation in classroom discussions.',
            'Strong analytical thinking.',
            'Keep improving communication skills.',
        ],
    };

    const attendance: Attendance = {
        present: 82,
        absent: 4,
        late: 6,
        medicalLeave: 8,
        total: 100,
    };

    const skills: Skill[] = [
        { name: 'Communication', percentage: 85 },
        { name: 'Leadership', percentage: 78 },
        { name: 'Problem Solving', percentage: 92 },
        { name: 'Creativity', percentage: 88 },
        { name: 'Team Work', percentage: 90 },
    ];

    return { subjects, achievements, teacher, attendance, skills };
};

// Report Card Component
const ReportCardView: React.FC<{ student: Student; onBack: () => void }> = ({ student, onBack }) => {
    const [subjects, setSubjects] = useState<Subject[]>(() => {
        const data = getStudentReportData(student);
        return data.subjects;
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState<Subject[]>(subjects);
    const [showPrintModal, setShowPrintModal] = useState(false);

    const { achievements, teacher, attendance, skills } = getStudentReportData(student);

    const getGradeColor = (grade: string) => {
        const colors: Record<string, string> = {
            'A+': 'bg-green-100 text-green-800',
            'A': 'bg-blue-100 text-blue-800',
            'B+': 'bg-yellow-100 text-yellow-800',
            'B': 'bg-yellow-100 text-yellow-800',
            'C+': 'bg-orange-100 text-orange-800',
            'C': 'bg-orange-100 text-orange-800',
            'D': 'bg-red-100 text-red-800',
        };
        return colors[grade] || 'bg-gray-100 text-gray-800';
    };

    const getStatusColor = (status: string) => {
        return status === 'Pass' ? 'text-green-600' : 'text-red-600';
    };

    const calculateGrade = (total: number): string => {
        if (total >= 90) return 'A+';
        if (total >= 80) return 'A';
        if (total >= 70) return 'B+';
        if (total >= 60) return 'B';
        if (total >= 50) return 'C+';
        if (total >= 40) return 'C';
        return 'D';
    };

    const calculateStatus = (total: number): 'Pass' | 'Fail' => {
        return total >= 40 ? 'Pass' : 'Fail';
    };

    const handleEditClick = () => {
        setEditData(subjects.map(sub => ({ ...sub })));
        setIsEditing(true);
    };

    const handleInputChange = (index: number, field: 'internal' | 'external', value: string) => {
        const numValue = parseInt(value) || 0;
        const updated = [...editData];
        updated[index][field] = Math.min(Math.max(numValue, 0), 100);
        updated[index].total = updated[index].internal + updated[index].external;
        updated[index].grade = calculateGrade(updated[index].total);
        updated[index].status = calculateStatus(updated[index].total);
        setEditData(updated);
    };

    const handleSave = () => {
        setSubjects(editData);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditData(subjects.map(sub => ({ ...sub })));
        setIsEditing(false);
    };

    const handlePrint = () => {
        setShowPrintModal(true);
    };

    const handleExportPDF = () => {
        alert('PDF download functionality would be implemented here.');
    };

    // Calculate totals
    const totalMarks = subjects.reduce((sum, sub) => sum + sub.total, 0);
    const maxMarks = subjects.length * 100;
    const percentage = ((totalMarks / maxMarks) * 100).toFixed(1);
    const isPass = subjects.every(sub => sub.status === 'Pass');

    // Print Report Card Component - Colorful Landscape
    const PrintReportCard = () => (
        <div className="print-content" style={{
            padding: '20px',
            maxWidth: '1100px',
            margin: '0 auto',
            fontFamily: 'Arial, sans-serif',
            background: 'linear-gradient(135deg, #f6f9fc 0%, #e8f0fe 100%)',
            borderRadius: '16px',
            border: '1px solid #e0e7ff'
        }}>
            {/* Top Header with Logos */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '15px 20px',
                background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                borderRadius: '12px 12px 0 0',
                color: 'white'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{
                        width: '60px',
                        height: '60px',
                        background: 'white',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '3px solid #fcd34d'
                    }}>
                        <GraduationCap size={32} color="#1e3a8a" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '28px', margin: '0', fontWeight: 'bold', letterSpacing: '1px' }}>Matru</h1>
                        <p style={{ margin: '0', fontSize: '12px', opacity: '0.9' }}>Learning Platform • Inspired by the first teacher 'Mother'</p>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{
                        background: 'rgba(255,255,255,0.15)',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backdropFilter: 'blur(10px)'
                    }}>
                        <p style={{ margin: '0', fontSize: '14px', fontWeight: 'bold' }}>Springfield High School</p>
                        <p style={{ margin: '0', fontSize: '10px', opacity: '0.9' }}>ISO 9001:2015 Certified</p>
                    </div>
                </div>
            </div>

            {/* Report Card Title */}
            <div style={{
                textAlign: 'center',
                padding: '15px',
                background: 'linear-gradient(135deg, #fcd34d 0%, #f59e0b 100%)',
                margin: '0',
                borderBottom: '3px solid #1e3a8a'
            }}>
                <h2 style={{ margin: '0', fontSize: '24px', color: '#1e3a8a', fontWeight: 'bold' }}>📜 ANNUAL REPORT CARD</h2>
                <p style={{ margin: '5px 0 0', fontSize: '14px', color: '#78350f' }}>Academic Year: {student.academicYear}</p>
            </div>

            {/* Student Info - Colorful */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '15px',
                padding: '20px',
                background: 'white',
                borderRadius: '0',
                borderBottom: '2px solid #dbeafe'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)',
                    padding: '12px 15px',
                    borderRadius: '10px',
                    borderLeft: '4px solid #3b82f6'
                }}>
                    <p style={{ margin: '0', fontSize: '11px', color: '#6b7280', fontWeight: 'bold' }}>STUDENT NAME</p>
                    <p style={{ margin: '5px 0 0', fontSize: '16px', fontWeight: 'bold', color: '#1e3a8a' }}>{student.name}</p>
                </div>
                <div style={{
                    background: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)',
                    padding: '12px 15px',
                    borderRadius: '10px',
                    borderLeft: '4px solid #8b5cf6'
                }}>
                    <p style={{ margin: '0', fontSize: '11px', color: '#6b7280', fontWeight: 'bold' }}>ROLL NO & CLASS</p>
                    <p style={{ margin: '5px 0 0', fontSize: '16px', fontWeight: 'bold', color: '#1e3a8a' }}>{student.rollNo} • {student.class}-{student.section}</p>
                </div>
                <div style={{
                    background: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)',
                    padding: '12px 15px',
                    borderRadius: '10px',
                    borderLeft: '4px solid #10b981'
                }}>
                    <p style={{ margin: '0', fontSize: '11px', color: '#6b7280', fontWeight: 'bold' }}>ADMISSION NO</p>
                    <p style={{ margin: '5px 0 0', fontSize: '16px', fontWeight: 'bold', color: '#1e3a8a' }}>{student.admissionNo}</p>
                </div>
            </div>

            {/* Subjects Table - Colorful */}
            <div style={{ padding: '20px', background: 'white' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '15px'
                }}>
                    <BookOpen size={20} color="#3b82f6" />
                    <h3 style={{ margin: '0', fontSize: '18px', color: '#1e3a8a' }}>Subject Performance</h3>
                </div>
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                    <thead>
                        <tr style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)' }}>
                            <th style={{ padding: '12px 15px', textAlign: 'left', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Subject</th>
                            <th style={{ padding: '12px 15px', textAlign: 'center', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Internal</th>
                            <th style={{ padding: '12px 15px', textAlign: 'center', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>External</th>
                            <th style={{ padding: '12px 15px', textAlign: 'center', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Total</th>
                            <th style={{ padding: '12px 15px', textAlign: 'center', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Grade</th>
                            <th style={{ padding: '12px 15px', textAlign: 'center', color: 'white', fontSize: '13px', fontWeight: 'bold' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {subjects.map((subject, index) => (
                            <tr key={index} style={{
                                background: index % 2 === 0 ? 'white' : '#f8fafc',
                                borderBottom: '1px solid #e2e8f0'
                            }}>
                                <td style={{ padding: '10px 15px', fontWeight: '600', color: '#1e293b' }}>{subject.name}</td>
                                <td style={{ padding: '10px 15px', textAlign: 'center', color: '#475569' }}>{subject.internal}</td>
                                <td style={{ padding: '10px 15px', textAlign: 'center', color: '#475569' }}>{subject.external}</td>
                                <td style={{ padding: '10px 15px', textAlign: 'center', fontWeight: 'bold', color: '#1e3a8a' }}>{subject.total}</td>
                                <td style={{ padding: '10px 15px', textAlign: 'center' }}>
                                    <span style={{
                                        background: subject.grade === 'A+' ? '#dcfce7' :
                                            subject.grade === 'A' ? '#dbeafe' :
                                                subject.grade === 'B+' ? '#fef3c7' :
                                                    subject.grade === 'B' ? '#fef3c7' :
                                                        subject.grade === 'C+' ? '#ffedd5' :
                                                            subject.grade === 'C' ? '#ffedd5' : '#fee2e2',
                                        color: subject.grade === 'A+' ? '#166534' :
                                            subject.grade === 'A' ? '#1e40af' :
                                                subject.grade === 'B+' ? '#92400e' :
                                                    subject.grade === 'B' ? '#92400e' :
                                                        subject.grade === 'C+' ? '#9a3412' :
                                                            subject.grade === 'C' ? '#9a3412' : '#991b1b',
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '13px',
                                        fontWeight: 'bold'
                                    }}>
                                        {subject.grade}
                                    </span>
                                </td>
                                <td style={{ padding: '10px 15px', textAlign: 'center' }}>
                                    <span style={{
                                        color: subject.status === 'Pass' ? '#16a34a' : '#dc2626',
                                        fontWeight: 'bold',
                                        fontSize: '13px'
                                    }}>
                                        {subject.status === 'Pass' ? '✅ PASS' : '❌ FAIL'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Summary & Stats */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr 1fr',
                gap: '12px',
                padding: '20px',
                background: 'white',
                borderTop: '2px solid #dbeafe',
                borderBottom: '2px solid #dbeafe'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)',
                    padding: '15px',
                    borderRadius: '10px',
                    textAlign: 'center',
                    border: '1px solid #bfdbfe'
                }}>
                    <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#1e3a8a' }}>{percentage}%</p>
                    <p style={{ margin: '5px 0 0', fontSize: '11px', color: '#6b7280' }}>Overall Percentage</p>
                </div>
                <div style={{
                    background: 'linear-gradient(135deg, #d1fae5 0%, #ecfdf5 100%)',
                    padding: '15px',
                    borderRadius: '10px',
                    textAlign: 'center',
                    border: '1px solid #a7f3d0'
                }}>
                    <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#065f46' }}>3.82</p>
                    <p style={{ margin: '5px 0 0', fontSize: '11px', color: '#6b7280' }}>GPA</p>
                </div>
                <div style={{
                    background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)',
                    padding: '15px',
                    borderRadius: '10px',
                    textAlign: 'center',
                    border: '1px solid #fde68a'
                }}>
                    <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: '#78350f' }}>91%</p>
                    <p style={{ margin: '5px 0 0', fontSize: '11px', color: '#6b7280' }}>Attendance</p>
                </div>
                <div style={{
                    background: 'linear-gradient(135deg, #fce7f3 0%, #fdf2f8 100%)',
                    padding: '15px',
                    borderRadius: '10px',
                    textAlign: 'center',
                    border: '1px solid #fbcfe8'
                }}>
                    <p
                        style={{
                            margin: '0',
                            fontSize: '24px',
                            fontWeight: 'bold',
                            color: isPass ? '#16a34a' : '#dc2626',
                        }}
                    >
                        {isPass ? 'PASS' : 'FAIL'}
                    </p>
                    <p style={{ margin: '5px 0 0', fontSize: '11px', color: '#6b7280' }}>Overall Status</p>
                </div>
            </div>

            {/* Achievements & Skills */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '15px',
                padding: '20px',
                background: 'white',
                borderBottom: '2px solid #dbeafe'
            }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                        <Trophy size={18} color="#f59e0b" />
                        <h4 style={{ margin: '0', fontSize: '15px', color: '#1e3a8a' }}>Achievements</h4>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {achievements.map((ach, idx) => (
                            <span key={idx} style={{
                                background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)',
                                padding: '4px 14px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: '600',
                                color: '#78350f',
                                border: '1px solid #fde68a'
                            }}>
                                🏆 {ach.title}
                            </span>
                        ))}
                    </div>
                </div>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                        <BarChart3 size={18} color="#8b5cf6" />
                        <h4 style={{ margin: '0', fontSize: '15px', color: '#1e3a8a' }}>Skills Assessment</h4>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        {skills.map((skill, idx) => (
                            <div key={idx}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                                    <span style={{ color: '#374151' }}>{skill.name}</span>
                                    <span style={{ fontWeight: 'bold', color: '#1e3a8a' }}>{skill.percentage}%</span>
                                </div>
                                <div style={{ width: '100%', background: '#e5e7eb', borderRadius: '4px', height: '5px', marginTop: '2px' }}>
                                    <div style={{
                                        width: `${skill.percentage}%`,
                                        background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                                        borderRadius: '4px',
                                        height: '5px'
                                    }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Signatures - Colorful */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '20px',
                padding: '25px 20px',
                background: 'linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%)',
                borderRadius: '0 0 12px 12px'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        borderTop: '2px solid #3b82f6',
                        paddingTop: '12px',
                        width: '80%',
                        margin: '0 auto'
                    }}>
                        <p style={{ margin: '0', fontWeight: 'bold', color: '#1e3a8a' }}>Parent/Guardian</p>
                        <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#6b7280' }}>{student.guardian}</p>
                    </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        borderTop: '2px solid #8b5cf6',
                        paddingTop: '12px',
                        width: '80%',
                        margin: '0 auto'
                    }}>
                        <p style={{ margin: '0', fontWeight: 'bold', color: '#1e3a8a' }}>Class Teacher</p>
                        <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#6b7280' }}>{teacher.name}</p>
                    </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        borderTop: '2px solid #10b981',
                        paddingTop: '12px',
                        width: '80%',
                        margin: '0 auto'
                    }}>
                        <p style={{ margin: '0', fontWeight: 'bold', color: '#1e3a8a' }}>Principal</p>
                        <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#6b7280' }}>Dr. Richard Anderson</p>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{
                padding: '12px 20px',
                textAlign: 'center',
                background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                borderRadius: '0 0 12px 12px',
                color: 'white'
            }}>
                <p style={{ margin: '0', fontSize: '11px', opacity: '0.9' }}>
                    This is a system-generated report card • Generated on: {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
                </p>
                <p style={{ margin: '3px 0 0', fontSize: '10px', opacity: '0.7' }}>
                    Matru Learning Platform • Inspired by the first teacher 'Mother'
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                            <GraduationCap className="w-8 h-8 text-indigo-600" />
                            Student Report Card
                        </h1>
                        <p className="text-gray-500 text-sm md:text-base">Academic Performance & Detailed Progress Report</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={onBack}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Students
                        </button>
                        {!isEditing ? (
                            <button
                                onClick={handleEditClick}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl shadow-sm hover:shadow-md hover:bg-indigo-700 transition-all text-sm font-medium"
                            >
                                <Pencil className="w-4 h-4" />
                                Edit Marks
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={handleSave}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl shadow-sm hover:shadow-md hover:bg-green-700 transition-all text-sm font-medium"
                                >
                                    <Save className="w-4 h-4" />
                                    Save
                                </button>
                                <button
                                    onClick={handleCancel}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl shadow-sm hover:shadow-md hover:bg-red-700 transition-all text-sm font-medium"
                                >
                                    <X className="w-4 h-4" />
                                    Cancel
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column - 35% */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Profile Card */}
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-24"></div>
                            <div className="px-6 pb-6 relative">
                                <div className="flex flex-col items-center -mt-12">
                                    <div className="relative">
                                        {student.avatar ? (
                                            <img
                                                src={student.avatar}
                                                alt={student.name}
                                                className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.style.display = 'none';
                                                    const fallback = target.nextElementSibling as HTMLElement;
                                                    if (fallback) fallback.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div
                                            className={`w-24 h-24 rounded-full border-4 border-white shadow-lg bg-indigo-100 items-center justify-center ${student.avatar ? 'hidden' : 'flex'
                                                }`}
                                        >
                                            <span className="text-2xl font-bold text-indigo-600">
                                                {student.name.split(' ').map(n => n[0]).join('')}
                                            </span>
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1 border-2 border-white">
                                            <BadgeCheck className="w-4 h-4 text-white" />
                                        </div>
                                    </div>
                                    <h2 className="mt-4 text-xl font-bold text-gray-800">{student.name}</h2>
                                    <p className="text-sm text-gray-500">Admission: {student.admissionNo}</p>
                                    <p className="text-sm text-gray-500">Roll No: {student.rollNo}</p>
                                    <div className="flex flex-wrap items-center justify-center gap-3 mt-2 text-sm">
                                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full font-medium">
                                            {student.class} - {student.section}
                                        </span>
                                        <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full font-medium">
                                            {student.house}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">
                                        <Calendar className="w-3 h-3 inline mr-1" />
                                        {student.academicYear}
                                    </p>
                                    <span className="mt-2 inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                        <BadgeCheck className="w-3 h-3 mr-1" />
                                        {student.status}
                                    </span>
                                </div>

                                {/* Quick Stats */}
                                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-100">
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-indigo-600">91%</p>
                                        <p className="text-xs text-gray-500">Attendance</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-indigo-600">3.82</p>
                                        <p className="text-xs text-gray-500">GPA</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-indigo-600">12</p>
                                        <p className="text-xs text-gray-500">Rank</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-indigo-600">28</p>
                                        <p className="text-xs text-gray-500">Credits</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Parent Information */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                Parent Information
                            </h3>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs text-gray-400">Father</p>
                                    <p className="text-sm font-medium text-gray-700">{student.fatherName}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Mother</p>
                                    <p className="text-sm font-medium text-gray-700">{student.motherName}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Phone</p>
                                    <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                                        <Phone className="w-3 h-3 text-gray-400" />
                                        {student.phone}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Email</p>
                                    <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                                        <Mail className="w-3 h-3 text-gray-400" />
                                        {student.email}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Guardian</p>
                                    <p className="text-sm font-medium text-gray-700">{student.guardian}</p>
                                </div>
                            </div>
                        </div>

                        {/* Contact Card */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <Home className="w-4 h-4" />
                                Contact Details
                            </h3>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs text-gray-400">Email</p>
                                    <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                                        <Mail className="w-3 h-3 text-gray-400" />
                                        {student.email}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Phone</p>
                                    <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                                        <Phone className="w-3 h-3 text-gray-400" />
                                        {student.phone}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Address</p>
                                    <p className="text-sm font-medium text-gray-700">{student.address}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400">Emergency Contact</p>
                                    <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                                        <Phone className="w-3 h-3 text-gray-400" />
                                        {student.emergencyContact}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - 65% */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Academic Performance Card */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-indigo-600" />
                                Subject Performance
                            </h3>
                            <div className="overflow-x-auto -mx-6 px-6">
                                <table className="w-full min-w-[600px]">
                                    <thead>
                                        <tr className="border-b border-gray-200">
                                            <th className="text-left py-3 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Subject</th>
                                            <th className="text-center py-3 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Internal</th>
                                            <th className="text-center py-3 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">External</th>
                                            <th className="text-center py-3 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Total</th>
                                            <th className="text-center py-3 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Grade</th>
                                            <th className="text-center py-3 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(isEditing ? editData : subjects).map((subject, index) => (
                                            <tr
                                                key={index}
                                                className="border-b border-gray-50 hover:bg-indigo-50 transition-colors duration-150"
                                            >
                                                <td className="py-3 px-3 text-sm font-medium text-gray-700">{subject.name}</td>
                                                <td className="py-3 px-3 text-center">
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            value={subject.internal}
                                                            onChange={(e) => handleInputChange(index, 'internal', e.target.value)}
                                                            className="w-16 px-2 py-1 border border-gray-300 rounded text-sm text-center focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                        />
                                                    ) : (
                                                        <span className="text-sm text-gray-600">{subject.internal}</span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            value={subject.external}
                                                            onChange={(e) => handleInputChange(index, 'external', e.target.value)}
                                                            className="w-16 px-2 py-1 border border-gray-300 rounded text-sm text-center focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                        />
                                                    ) : (
                                                        <span className="text-sm text-gray-600">{subject.external}</span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-3 text-center text-sm font-semibold text-gray-800">{subject.total}</td>
                                                <td className="py-3 px-3 text-center">
                                                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getGradeColor(subject.grade)}`}>
                                                        {subject.grade}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3 text-center">
                                                    <span className={`text-xs font-medium ${getStatusColor(subject.status)}`}>
                                                        {subject.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Performance Summary Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white rounded-2xl shadow-lg p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                                <p className="text-2xl font-bold text-indigo-600">{percentage}%</p>
                                <p className="text-xs text-gray-500">Overall Percentage</p>
                            </div>
                            <div className="bg-white rounded-2xl shadow-lg p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                                <p className="text-2xl font-bold text-indigo-600">3.82</p>
                                <p className="text-xs text-gray-500">GPA</p>
                            </div>
                            <div className="bg-white rounded-2xl shadow-lg p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                                <p className="text-2xl font-bold text-indigo-600">91%</p>
                                <p className="text-xs text-gray-500">Attendance</p>
                            </div>
                            <div className="bg-white rounded-2xl shadow-lg p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                                <p className="text-2xl font-bold text-indigo-600">96%</p>
                                <p className="text-xs text-gray-500">Assignments Completed</p>
                            </div>
                        </div>

                        {/* Teacher Remarks */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Star className="w-5 h-5 text-indigo-600" />
                                Teacher Remarks
                            </h3>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-shrink-0 flex items-center gap-3">
                                    <img
                                        src={teacher.avatar}
                                        alt={teacher.name}
                                        className="w-14 h-14 rounded-full object-cover border-2 border-indigo-100"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.style.display = 'none';
                                        }}
                                    />
                                    <div>
                                        <p className="font-semibold text-gray-800">{teacher.name}</p>
                                        <p className="text-xs text-gray-500">Class Teacher</p>
                                    </div>
                                </div>
                                <div className="flex-1 space-y-2">
                                    {teacher.remarks.map((remark, index) => (
                                        <p key={index} className="text-sm text-gray-600 flex items-start gap-2">
                                            <span className="text-indigo-400 mt-1">•</span>
                                            {remark}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Achievements, Attendance, Skills Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Achievements */}
                            <div className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition-shadow duration-300 md:col-span-1">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <Award className="w-4 h-4 text-indigo-600" />
                                    Achievements
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {achievements.map((achievement, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium border border-indigo-100"
                                        >
                                            {achievement.title}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Attendance Overview */}
                            <div className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition-shadow duration-300 md:col-span-1">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <ClipboardCheck className="w-4 h-4 text-indigo-600" />
                                    Attendance Overview
                                </h3>
                                <div className="space-y-2">
                                    <div>
                                        <div className="flex justify-between text-xs text-gray-600">
                                            <span>Present ({attendance.present}%)</span>
                                            <span>Absent ({attendance.absent}%)</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                                            <div
                                                className="bg-green-500 h-2 rounded-full"
                                                style={{ width: `${attendance.present}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>Late: {attendance.late}%</span>
                                        <span>Medical: {attendance.medicalLeave}%</span>
                                    </div>
                                </div>
                            </div>

                            {/* Skills Assessment */}
                            <div className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition-shadow duration-300 md:col-span-1">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <School className="w-4 h-4 text-indigo-600" />
                                    Skills Assessment
                                </h3>
                                <div className="space-y-2">
                                    {skills.map((skill, index) => (
                                        <div key={index}>
                                            <div className="flex justify-between text-xs text-gray-600">
                                                <span>{skill.name}</span>
                                                <span>{skill.percentage}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                                                <div
                                                    className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                                                    style={{ width: `${skill.percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center justify-end gap-3 mt-4">
                            <button
                                onClick={handlePrint}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                <Printer className="w-4 h-4" />
                                Print Report
                            </button>
                            <button
                                onClick={handleExportPDF}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                <Download className="w-4 h-4" />
                                Export PDF
                            </button>
                            {!isEditing ? (
                                <button
                                    onClick={handleEditClick}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl shadow-sm hover:shadow-md hover:bg-indigo-700 transition-all text-sm font-medium"
                                >
                                    <Pencil className="w-4 h-4" />
                                    Edit Marks
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={handleSave}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl shadow-sm hover:shadow-md hover:bg-green-700 transition-all text-sm font-medium"
                                    >
                                        <Save className="w-4 h-4" />
                                        Save
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-xl shadow-sm hover:shadow-md hover:bg-red-700 transition-all text-sm font-medium"
                                    >
                                        <X className="w-4 h-4" />
                                        Cancel
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Print Modal Overlay */}
            {showPrintModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 print-modal-overlay">
                    <div className="bg-white rounded-2xl p-6 max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl print-modal-content">
                        <div className="flex justify-between items-center mb-4 print-hide">
                            <h2 className="text-xl font-bold text-gray-800">🖨️ Print Preview</h2>
                            <button
                                onClick={() => setShowPrintModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-6 h-6 text-gray-600" />
                            </button>
                        </div>
                        <PrintReportCard />
                        <div className="flex justify-end gap-3 mt-6 print-hide">
                            <button
                                onClick={() => setShowPrintModal(false)}
                                className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    setShowPrintModal(false);
                                    setTimeout(() => window.print(), 300);
                                }}
                                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl hover:from-indigo-700 hover:to-blue-700 transition-colors font-medium shadow-lg"
                            >
                                <Printer className="w-4 h-4 inline mr-2" />
                                Print Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Print Styles */}
            <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-modal-overlay,
          .print-modal-overlay * {
            visibility: visible;
          }
          .print-modal-overlay {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background: white !important;
            z-index: 9999;
            overflow-y: auto;
          }
          .print-modal-content {
            max-width: 100% !important;
            max-height: 100% !important;
            padding: 10px !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            background: white !important;
          }
          .print-hide {
            display: none !important;
          }
          .print-content {
            padding: 10px !important;
            border-radius: 0 !important;
            border: none !important;
          }
          .print-content table {
            page-break-inside: avoid;
          }
          .print-content tr {
            page-break-inside: avoid;
          }
          @page {
            size: landscape;
            margin: 10mm;
          }
        }
      `}</style>
        </div>
    );
};

// Students List Component
const StudentsList: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

    const filteredStudents = studentsList.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (selectedStudent) {
        return <ReportCardView student={selectedStudent} onBack={() => setSelectedStudent(null)} />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                            <Users className="w-8 h-8 text-indigo-600" />
                            Students List
                        </h1>
                        <p className="text-gray-500 text-sm md:text-base">Home / Students</p>
                    </div>
                    {/* <div className="flex flex-wrap gap-2">
                        <button className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl shadow-sm hover:shadow-md hover:bg-indigo-700 transition-all text-sm font-medium">
                            <Plus className="w-4 h-4" />
                            Add Students
                        </button>
                    </div> */}
                </div>

                {/* Search and Filter Bar */}
                <div className="bg-white rounded-2xl shadow-lg p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search by name or roll"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-gray-50"
                            />
                        </div>
                        {/* <div className="flex gap-2">
                            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all text-sm font-medium text-gray-700">
                                <Filter className="w-4 h-4" />
                                Filter
                                <ChevronDown className="w-4 h-4" />
                            </button>
                            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-200 text-sm font-medium">
                                <Calendar className="w-4 h-4" />
                                Last 30 days
                            </button>
                        </div> */}
                    </div>
                </div>

                {/* Students Table */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
                                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Roll</th>
                                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Address</th>
                                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Class</th>
                                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date of Birth</th>
                                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Phone</th>
                                    <th className="text-center py-4 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map((student, index) => (
                                    <tr
                                        key={student.id}
                                        className={`border-b border-gray-100 hover:bg-indigo-50/50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                                            }`}
                                    >
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-sm">
                                                    {student.name.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                <span className="text-sm font-medium text-gray-700">{student.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-600">{student.rollNo}</td>
                                        <td className="py-3 px-4 text-sm text-gray-600">{student.address}</td>
                                        <td className="py-3 px-4">
                                            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-medium">
                                                {student.class}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-600">02/05/2001</td>
                                        <td className="py-3 px-4 text-sm text-gray-600">{student.phone}</td>
                                        <td className="py-3 px-4 text-center">
                                            <button
                                                onClick={() => setSelectedStudent(student)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
                                            >
                                                <Eye className="w-4 h-4" />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Footer */}
                    <div className="px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-gray-500">
                            Showing {filteredStudents.length} of {studentsList.length} students
                        </p>
                        <div className="flex gap-2">
                            <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                Previous
                            </button>
                            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                                1
                            </button>
                            <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                2
                            </button>
                            <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentsList;