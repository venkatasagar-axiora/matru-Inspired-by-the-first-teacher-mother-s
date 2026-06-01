import mongoose from "mongoose";
import { Attendance, Course, Grade, Student, Teacher } from "../models/index.js";

function scoreToGpa(score: number) {
  if (score >= 90) return 4;
  if (score >= 80) return 3;
  if (score >= 70) return 2;
  if (score >= 60) return 1;
  return 0;
}

export async function getOverviewAnalytics(schoolId: string) {
  const [enrollmentCount, teacherCount, courseCount, attendanceAgg, gradeAgg] = await Promise.all([
    Student.countDocuments({ schoolId, enrollmentStatus: "enrolled" }),
    Teacher.countDocuments({ schoolId }),
    Course.countDocuments({ schoolId }),
    Attendance.aggregate([
      { $match: { schoolId: new mongoose.Types.ObjectId(schoolId) } },
      { $unwind: "$records" },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          attended: {
            $sum: {
              $cond: [
                { $in: ["$records.status", ["present", "late", "excused"]] },
                1,
                0
              ]
            }
          }
        }
      }
    ]),
    Grade.aggregate([
      { $match: { schoolId: new mongoose.Types.ObjectId(schoolId) } },
      {
        $project: {
          gpaValue: {
            $switch: {
              branches: [
                { case: { $gte: ["$score", 90] }, then: 4 },
                { case: { $gte: ["$score", 80] }, then: 3 },
                { case: { $gte: ["$score", 70] }, then: 2 },
                { case: { $gte: ["$score", 60] }, then: 1 }
              ],
              default: 0
            }
          }
        }
      },
      {
        $group: {
          _id: null,
          avgGpa: { $avg: "$gpaValue" }
        }
      }
    ])
  ]);

  const avgAttendance = attendanceAgg[0]?.total
    ? Math.round((attendanceAgg[0].attended / attendanceAgg[0].total) * 1000) / 10
    : 0;

  const avgGpa = gradeAgg[0]?.avgGpa
    ? Math.round(gradeAgg[0].avgGpa * 100) / 100
    : 0;

  const atRisk = await getAtRiskStudents(schoolId);

  return {
    enrollmentCount,
    teacherCount,
    courseCount,
    avgAttendance,
    avgGpa,
    atRiskCount: atRisk.length
  };
}

export async function getAtRiskStudents(schoolId: string) {
  const atRisk = await Student.aggregate([
    { $match: { schoolId: new mongoose.Types.ObjectId(schoolId) } },
    {
      $lookup: {
        from: "grades",
        localField: "_id",
        foreignField: "studentId",
        as: "studentGrades"
      }
    },
    {
      $lookup: {
        from: "attendances",
        localField: "_id",
        foreignField: "records.studentId",
        as: "studentAttendance"
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "userDocs"
      }
    },
    {
      $project: {
        _id: 1,
        studentId: 1,
        gradeLevel: 1,
        enrollmentStatus: 1,
        parentIds: 1,
        guardianInfo: 1,
        contactInfo: 1,
        qrCodeDataUrl: 1,
        schoolId: 1,
        createdAt: 1,
        updatedAt: 1,
        userId: { $arrayElemAt: ["$userDocs", 0] },
        gpa: {
          $cond: [
            { $gt: [{ $size: "$studentGrades" }, 0] },
            {
              $avg: {
                $map: {
                  input: "$studentGrades",
                  as: "g",
                  in: {
                    $switch: {
                      branches: [
                        { case: { $gte: ["$$g.score", 90] }, then: 4 },
                        { case: { $gte: ["$$g.score", 80] }, then: 3 },
                        { case: { $gte: ["$$g.score", 70] }, then: 2 },
                        { case: { $gte: ["$$g.score", 60] }, then: 1 }
                      ],
                      default: 0
                    }
                  }
                }
              }
            },
            4
          ]
        },
        attendanceRate: {
          $let: {
            vars: {
              matchingRecords: {
                $filter: {
                  input: {
                    $reduce: {
                      input: "$studentAttendance.records",
                      initialValue: [],
                      in: { $concatArrays: ["$$value", "$$this"] }
                    }
                  },
                  as: "r",
                  cond: { $eq: ["$$r.studentId", "$_id"] }
                }
              }
            },
            in: {
              $cond: [
                { $gt: [{ $size: "$$matchingRecords" }, 0] },
                {
                  $multiply: [
                    {
                      $divide: [
                        {
                          $size: {
                            $filter: {
                              input: "$$matchingRecords",
                              as: "r2",
                              cond: { $in: ["$$r2.status", ["present", "late", "excused"]] }
                            }
                          }
                        },
                        { $size: "$$matchingRecords" }
                      ]
                    },
                    100
                  ]
                },
                100
              ]
            }
          }
        }
      }
    },
    {
      $project: {
        student: {
          _id: "$_id",
          studentId: "$studentId",
          gradeLevel: "$gradeLevel",
          enrollmentStatus: "$enrollmentStatus",
          parentIds: "$parentIds",
          guardianInfo: "$guardianInfo",
          contactInfo: "$contactInfo",
          qrCodeDataUrl: "$qrCodeDataUrl",
          schoolId: "$schoolId",
          createdAt: "$createdAt",
          updatedAt: "$updatedAt",
          userId: {
            _id: "$userId._id",
            name: "$userId.name",
            email: "$userId.email"
          }
        },
        gpa: { $round: ["$gpa", 2] },
        attendanceRate: { $round: ["$attendanceRate", 1] }
      }
    },
    {
      $match: {
        $or: [
          { attendanceRate: { $lt: 80 } },
          { gpa: { $lt: 2 } }
        ]
      }
    }
  ]);

  return atRisk.map((row) => ({
    student: row.student,
    attendanceRate: row.attendanceRate,
    gpa: row.gpa,
    reasons: [
      row.attendanceRate < 80 ? "Attendance below 80%" : undefined,
      row.gpa < 2 ? "GPA below 2.0" : undefined
    ].filter(Boolean) as string[]
  }));
}

export async function getStudentAnalytics(studentId: string, schoolId: string) {
  const [student, grades, attendance] = await Promise.all([
    Student.findOne({ _id: studentId, schoolId }).populate("userId", "name email").lean(),
    Grade.find({ studentId, schoolId }).populate("courseId", "title").sort({ gradedAt: 1 }).lean(),
    Attendance.find({ schoolId, "records.studentId": studentId }).sort({ date: 1 }).lean()
  ]);

  return {
    student,
    gradeTimeline: grades.map((grade) => ({ date: grade.gradedAt, score: grade.score, course: grade.courseId })),
    attendanceTimeline: attendance.map((day) => ({
      date: day.date,
      status: day.records.find((record) => record.studentId.toString() === studentId)?.status
    }))
  };
}

export async function getChartAnalytics(schoolId: string) {
  const [attendanceAgg, gradeAgg, courses] = await Promise.all([
    Attendance.aggregate([
      { $match: { schoolId: new mongoose.Types.ObjectId(schoolId) } },
      { $unwind: "$records" },
      {
        $group: {
          _id: { $month: "$date" },
          monthName: { $first: "$date" },
          total: { $sum: 1 },
          attended: {
            $sum: {
              $cond: [
                { $in: ["$records.status", ["present", "late", "excused"]] },
                1,
                0
              ]
            }
          }
        }
      },
      { $sort: { "_id": 1 } }
    ]),
    Grade.aggregate([
      { $match: { schoolId: new mongoose.Types.ObjectId(schoolId) } },
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $gte: ["$score", 90] }, then: "A" },
                { case: { $gte: ["$score", 80] }, then: "B" },
                { case: { $gte: ["$score", 70] }, then: "C" },
                { case: { $gte: ["$score", 60] }, then: "D" }
              ],
              default: "F"
            }
          },
          count: { $sum: 1 }
        }
      }
    ]),
    Course.find({ schoolId }).lean()
  ]);

  const attendanceTrend = attendanceAgg.map((bucket) => {
    const month = new Date(bucket.monthName).toLocaleString("en", { month: "short" });
    return {
      month,
      attendance: bucket.total ? Math.round((bucket.attended / bucket.total) * 1000) / 10 : 0
    };
  });

  const gradeDistribution = [
    { band: "A", count: 0 },
    { band: "B", count: 0 },
    { band: "C", count: 0 },
    { band: "D", count: 0 },
    { band: "F", count: 0 }
  ];
  for (const row of gradeAgg) {
    const band = row._id;
    const item = gradeDistribution.find((b) => b.band === band);
    if (item) item.count = row.count;
  }

  const engagement = courses.map((course) => ({
    course: course.title,
    low: 0,
    medium: Math.max(0, Math.round((course.enrolledStudents.length || 1) * 0.25)),
    high: Math.max(1, Math.round((course.enrolledStudents.length || 1) * 0.75))
  }));

  return {
    attendanceTrend,
    gradeDistribution,
    engagement
  };
}
