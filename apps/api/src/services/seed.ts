import {
  Announcement,
  Assignment,
  Attendance,
  Course,
  Grade,
  Lesson,
  Message,
  Notification,
  Schedule,
  Student,
  Teacher,
  Ticket,
  User
} from "../models/index.js";
import { getOrCreateDefaultSchool } from "./schools.js";

export async function seedDemoData() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;
  const school = await getOrCreateDefaultSchool();
  const schoolId = school._id;

  // 1. Create Core Users
  const [admin, teacherUser, studentUser, parentUser] = await User.create([
    { schoolId, name: "Demo Admin", email: "admin@school.example", password: "password123", role: "admin" },
    { schoolId, name: "Dr. Elena Hart", email: "teacher@school.example", password: "password123", role: "teacher" },
    { schoolId, name: "Maya Chen", email: "student@school.example", password: "password123", role: "student" },
    { schoolId, name: "Priya Chen", email: "parent@school.example", password: "password123", role: "parent" }
  ]);

  const teacher = await Teacher.create({
    schoolId,
    userId: teacherUser._id,
    employeeId: "T-1001",
    subjects: [
      "Early Mathematical Patterns & Shapes",
      "Applied Environmental Life Sciences",
      "Foundations of Algebraic Geometry",
      "Advanced Astrophysics & Planetary Physics",
      "Quantum Mechanics & Computational Intelligence"
    ],
    classes: ["KG-A", "3-A", "7-A", "11-A"]
  });

  const student = await Student.create({
    schoolId,
    userId: studentUser._id,
    studentId: "S-2026-001",
    gradeLevel: "11",
    enrollmentStatus: "enrolled",
    parentIds: [parentUser._id],
    guardianInfo: [
      {
        name: parentUser.name,
        relationship: "Mother",
        phone: "+1 555 0100",
        email: parentUser.email,
        emergencyContact: true
      }
    ],
    contactInfo: {
      phone: "+1 555 0101",
      address: "120 Learning Lane",
      city: "Springfield",
      state: "CA",
      postalCode: "90001"
    }
  });

  // 2. Define the International K-12 Syllabus Curriculum Map
  const syllabusData = [
    {
      gradeLevel: "kindergarten",
      title: "Early Mathematical Patterns & Shapes",
      description: "Foundational mathematics focusing on space, shapes, and early counting patterns to stimulate analytical spatial reasoning in young learners.",
      units: [
        {
          title: "Shapes of the Cosmos",
          description: "Discovering circular suns, five-point stars, and matching shapes in nature.",
          lessons: [
            { title: "Suns and Circles: Spatial Geometries", type: "video", content: "Interactive shape recognition lecture." },
            { title: "The Glowing Constellation Pattern", type: "document", content: "Learn to trace stars, squares, and triangles." }
          ],
          quiz: {
            title: "KG Cosmic Shapes Quiz",
            questions: [
              { prompt: "What shape is our warm yellow Sun?", choices: ["Square", "Circle", "Triangle"], correctAnswer: "Circle", points: 5 },
              { prompt: "Which shape has five points and shines in the night sky?", choices: ["Star", "Rectangle", "Oval"], correctAnswer: "Star", points: 5 }
            ]
          }
        },
        {
          title: "Count & Connect Patterns",
          description: "Early counting from 1 to 10 and predicting sequences.",
          lessons: [
            { title: "Predicting the Star Sequence", type: "document", content: "Matching colored star patterns." }
          ],
          quiz: {
            title: "Counting & Patterns Checkpoint",
            questions: [
              { prompt: "Complete the pattern: Red Star, Blue Star, Red Star, ... What comes next?", choices: ["Blue Star", "Yellow Circle", "Green Square"], correctAnswer: "Blue Star", points: 10 }
            ]
          }
        }
      ]
    },
    {
      gradeLevel: "elementary",
      title: "Applied Environmental Life Sciences",
      description: "An inquiry-based study of the carbon cycle, ecosystems, photosynthesis, and how living trees stabilize global temperatures.",
      units: [
        {
          title: "Photosynthesis and Forest Lungs",
          description: "How green trees breathe, absorb groundwater, and buffer atmospheric carbon.",
          lessons: [
            { title: "The Carbon Cycle & Stomata Functions", type: "document", content: "Detailed guide on plants capturing light energy." },
            { title: "Ecosystem Respiration Loops", type: "video", content: "Video breakdown of animal-plant balance." }
          ],
          quiz: {
            title: "The Forest Ecosystem Quiz",
            questions: [
              { prompt: "Which resource do trees absorb from the soil through their roots?", choices: ["Milk", "Water", "Carbon Dioxide"], correctAnswer: "Water", points: 5 },
              { prompt: "What do trees capture from the air during photosynthesis?", choices: ["Carbon Dioxide", "Helium", "Argon"], correctAnswer: "Carbon Dioxide", points: 5 }
            ]
          }
        }
      ]
    },
    {
      gradeLevel: "middle",
      title: "Foundations of Algebraic Geometry",
      description: "Rigorous middle school algebra focusing on linear balance equations, variable coordinates, and graphing chaotic differentials.",
      units: [
        {
          title: "Linear Equations & Balance Mechanics",
          description: "Representing unknown weights with variables and solving balance equations.",
          lessons: [
            { title: "Solving Multi-Step Balance Scales", type: "video", content: "Solving x + 3 = 8 with spatial scales." },
            { title: "Variable Isolation Logic", type: "document", content: "Isolating variables using inverse operations." }
          ],
          quiz: {
            title: "Linear Balance Operations Quiz",
            questions: [
              { prompt: "If x + 3 = 8, what is the value of x?", choices: ["4", "5", "6"], correctAnswer: "5", points: 5 },
              { prompt: "Solve for x: 2x = 12", choices: ["4", "6", "8"], correctAnswer: "6", points: 5 }
            ]
          }
        }
      ]
    },
    {
      gradeLevel: "high",
      title: "Advanced Astrophysics & Planetary Physics",
      description: "High school level study of Newton's law of gravitation, Kepler's three laws of planetary motion, and multi-body space mechanics.",
      units: [
        {
          title: "Kepler's Orbital Mechanics",
          description: "Unraveling elliptical orbits, orbital velocities, and true anomalies.",
          lessons: [
            { title: "Kepler's Three Laws of Motion", type: "document", content: "Mathematical explanation of planetary ellipses and equal areas." },
            { title: "Orbits & Gravitational Vectors", type: "video", content: "Vector physics at perihelion vs. aphelion." }
          ],
          quiz: {
            title: "Astrophysics Keplerian Audit",
            questions: [
              { prompt: "According to Kepler's First Law, what shape are planetary orbits?", choices: ["Perfect circles", "Ellipses", "Parabolas"], correctAnswer: "Ellipses", points: 5 },
              { prompt: "At what point in its orbit does a planet travel fastest?", choices: ["Perihelion (closest)", "Aphelion (farthest)", "Constant speed"], correctAnswer: "Perihelion (closest)", points: 5 }
            ]
          }
        }
      ]
    },
    {
      gradeLevel: "high",
      title: "Quantum Mechanics & Computational Intelligence",
      description: "Advanced calculus-based study of the Schrodinger wave equation, quantum tunneling probability densities, and basic AI neural network gates.",
      units: [
        {
          title: "Wave-Particle Duality & Tunneling",
          description: "Analyzing probability distributions and barrier penetration coefficients.",
          lessons: [
            { title: "Schrodinger Wave Equation Foundations", type: "document", content: "Understanding particle probability densities." },
            { title: "Quantum Tunneling Mechanics", type: "video", content: "Frictional barriers and tunneling coefficients." }
          ],
          quiz: {
            title: "Quantum Tunneling Quiz",
            questions: [
              { prompt: "What does the squared amplitude of a wave function represent?", choices: ["Velocity", "Probability density", "Charge"], correctAnswer: "Probability density", points: 5 }
            ]
          }
        }
      ]
    }
  ];

  // 3. Populate Courses, Units, Lessons, and Quizzes
  for (const courseItem of syllabusData) {
    let inferredSubject = "Science";
    let inferredSkill = "General Skill";
    
    if (courseItem.title.toLowerCase().includes("math") || courseItem.title.toLowerCase().includes("algebra")) {
      inferredSubject = "Mathematics";
    }
    
    if (courseItem.title.includes("Astrophysics")) {
      inferredSkill = "Planetary Physics";
    } else if (courseItem.title.includes("Quantum")) {
      inferredSkill = "Quantum Mechanics";
    } else if (courseItem.title.includes("Environmental")) {
      inferredSkill = "Photosynthesis Dynamics";
    } else if (courseItem.title.includes("Algebra")) {
      inferredSkill = "Linear Reasoning";
    } else if (courseItem.title.includes("Patterns")) {
      inferredSkill = "Spatial Geometry";
    }

    const course = await Course.create({
      schoolId,
      title: courseItem.title,
      description: courseItem.description,
      gradeLevel: courseItem.gradeLevel === "kindergarten" ? "KG" : courseItem.gradeLevel === "elementary" ? "3" : courseItem.gradeLevel === "middle" ? "7" : "11",
      subject: inferredSubject,
      skill: inferredSkill,
      teacherId: teacher._id,
      enrolledStudents: [student._id],
      units: []
    });

    const unitsArray = [];

    for (let uIdx = 0; uIdx < courseItem.units.length; uIdx++) {
      const unitData = courseItem.units[uIdx];

      // Create lessons
      const lessonsDocs = await Promise.all(
        unitData.lessons.map((less, lIdx) =>
          Lesson.create({
            schoolId,
            courseId: course._id,
            title: less.title,
            type: less.type,
            content: less.content,
            order: lIdx + 1
          })
        )
      );

      // Create Quiz Lesson if present
      let quizLessonId = null;
      if (unitData.quiz) {
        const quizLesson = await Lesson.create({
          schoolId,
          courseId: course._id,
          title: unitData.quiz.title,
          type: "quiz",
          content: `${unitData.quiz.title} assessment module.`,
          order: lessonsDocs.length + 1,
          dueDate: new Date("2026-06-15")
        });
        quizLessonId = quizLesson._id;

        // Create corresponding Assignment
        const assignment = await Assignment.create({
          schoolId,
          courseId: course._id,
          lessonId: quizLesson._id,
          title: unitData.quiz.title,
          type: "quiz",
          maxScore: unitData.quiz.questions.reduce((sum, q) => sum + q.points, 0),
          dueDate: new Date("2026-06-15"),
          questions: unitData.quiz.questions
        });

        // Seed a sample Grade for our student on the first high school astrophysics course
        if (courseItem.title.includes("Astrophysics")) {
          await Grade.create({
            schoolId,
            studentId: student._id,
            courseId: course._id,
            assignmentId: assignment._id,
            score: 90,
            letterGrade: "A",
            gradedAt: new Date("2026-05-29")
          });
        }
      }

      const lessonIds = lessonsDocs.map((less) => less._id);
      if (quizLessonId) lessonIds.push(quizLessonId);

      unitsArray.push({
        title: unitData.title,
        description: unitData.description,
        order: uIdx + 1,
        lessons: lessonIds
      });
    }

    course.units = unitsArray as any;
    await course.save();
  }

  // 4. Seed Support Records (Schedules, Communications, IT)
  const defaultCourse = await Course.findOne({ title: /Algebra|Astrophysics/i });
  const courseId = defaultCourse ? defaultCourse._id : schoolId;

  await Attendance.create([
    {
      date: new Date("2026-05-28"),
      schoolId,
      classId: "11-A",
      records: [{ studentId: student._id, status: "present" }]
    },
    {
      date: new Date("2026-05-29"),
      schoolId,
      classId: "11-A",
      records: [{ studentId: student._id, status: "absent", note: "Parent check-in" }]
    }
  ]);

  await Promise.all([
    Announcement.create({
      schoolId,
      authorId: admin._id,
      title: "Quarter 4 Progress Reports",
      body: "International K-12 syllabus report cards are now updated.",
      audience: "school"
    }),
    Message.create({
      schoolId,
      senderId: teacherUser._id,
      receiverId: parentUser._id,
      subject: "Astrophysics Core Performance",
      body: "Maya is excelling in advanced gravity calculations. She received an A grade on Keplerian mechanics!"
    }),
    Schedule.create({
      schoolId,
      classId: "11-A",
      teacherId: teacher._id,
      studentIds: [student._id],
      subject: "Advanced Astrophysics",
      dayOfWeek: "Monday",
      period: 1,
      room: "Physics Lab 302"
    }),
    Notification.create({
      schoolId,
      userId: parentUser._id,
      type: "attendance",
      message: "Maya Chen was marked absent on May 29."
    }),
    Ticket.create({
      schoolId,
      requesterId: teacherUser._id,
      category: "it",
      title: "Quantum Physics Lab Projector",
      description: "The ceiling projector in Physics Lab 302 fails to power on before first period.",
      priority: "high"
    })
  ]);
}
