import mongoose from "mongoose";
import { Course, Lesson, Assignment, Organization, Teacher } from "../models/index.js";

// Standard seed data payload for demonstration
const mockCurriculumData = {
  title: "Grade 4 Integrated Science - Master Course",
  description: "Earth science, physics of force and motion, states of matter, and standard scientific method investigations.",
  gradeLevel: "Grade 4",
  subject: "Integrated Science",
  skill: "Empirical & Critical Reasoning",
  units: [
    {
      title: "Unit 1: The Scientific Method & Inquiry Processes",
      description: "Learn to identify constants/variables, formulate hypotheses, and document lab observations.",
      order: 1,
      lessons: [
        {
          title: "Lesson 1.1: Scientific Variables - Independent, Dependent, and Constants",
          type: "document",
          order: 1,
          content: `
### Step 1: The Hook (Engage)
Think about baking cookies. If you change the amount of sugar (Variable A), what happens to the cookie's sweetness (Variable B) and baking time (Variable C)? We will explore how variables govern all experiments.

### Step 2: Guided Inquiry (Explore)
Examine these three setups:
1. Plant A: 100ml water, 5 hrs sunlight, Sandy Soil.
2. Plant B: 200ml water, 5 hrs sunlight, Sandy Soil.
3. Plant C: 300ml water, 5 hrs sunlight, Sandy Soil.
*Question*: What is the single factor changing, and what stays exactly the same? Discuss with your partner.

### Step 3: Conceptual Modeling (Explain)
*   **Independent Variable**: The factor YOU change (e.g., volume of water).
*   **Dependent Variable**: The factor that responds and gets measured (e.g., plant height).
*   **Constants**: Factors kept identical to keep the test fair (e.g., soil type, sunlight).

### Step 4: Sandbox & Practice (Elaborate)
Identify the variables in this scenario: "An engineer tests how rubber, leather, and plastic soles affect a runner's speed on dry asphalt."
[Interactive Variables Board Sandbox]

### Step 5: Metacognitive Reflection (Evaluate)
*   *Reflection Prompt*: Why is it dangerous to change two variables at the same time in an experiment? What would happen to your data?
          `,
          assignment: {
            title: "Lesson 1.1 Formative Quiz: Variables",
            type: "quiz",
            maxScore: 10,
            questions: [
              {
                prompt: "Which variable is actively changed by the experimenter?",
                choices: ["Dependent Variable", "Independent Variable", "Constant", "Control Group"],
                correctAnswer: "Independent Variable",
                points: 5
              },
              {
                prompt: "Why must constants be maintained across all test subjects?",
                choices: [
                  "To make the experiment compile faster",
                  "To isolate the independent variable as the sole cause of change",
                  "To guarantee that the hypothesis is proved correct",
                  "To lower the cost of laboratory materials"
                ],
                correctAnswer: "To isolate the independent variable as the sole cause of change",
                points: 5
              }
            ]
          }
        }
      ]
    }
  ]
};

/**
 * Seeds the Master Curriculum for a specific Organization.
 * @param organizationId Mongoose ObjectId string representing the school.
 * @param teacherId Optional Teacher ObjectId string to assign as course director.
 */
export async function seedCurriculum(organizationId: string, teacherId?: string) {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    console.log(`[SEED] Initializing curriculum seed for Organization ID: ${organizationId}...`);

    // Verify school exists
    const orgExists = await Organization.findById(organizationId);
    if (!orgExists) {
      throw new Error(`Organization with ID ${organizationId} does not exist in the database.`);
    }

    // 1. Generate Course ID up front
    const courseId = new mongoose.Types.ObjectId();

    // 2. Loop through Units and process sub-lessons/assessments
    const finalizedUnits = [];

    for (const unitData of mockCurriculumData.units) {
      console.log(`[SEED] Processing Unit: "${unitData.title}"...`);
      const lessonIds: mongoose.Types.ObjectId[] = [];

      for (const lessonData of unitData.lessons) {
        // A. Insert the Lesson document
        const lessonDoc = new Lesson({
          organizationId: new mongoose.Types.ObjectId(organizationId),
          courseId: courseId,
          title: lessonData.title,
          type: lessonData.type,
          content: lessonData.content,
          order: lessonData.order
        });

        await lessonDoc.save({ session });
        lessonIds.push(lessonDoc._id as mongoose.Types.ObjectId);
        console.log(`[SEED]   - Created Lesson: "${lessonDoc.title}" (ID: ${lessonDoc._id})`);

        // B. If the lesson has an attached formative quiz/assignment, insert it
        if (lessonData.assignment) {
          const assignmentDoc = new Assignment({
            organizationId: new mongoose.Types.ObjectId(organizationId),
            courseId: courseId,
            lessonId: lessonDoc._id,
            title: lessonData.assignment.title,
            type: lessonData.assignment.type,
            maxScore: lessonData.assignment.maxScore,
            questions: lessonData.assignment.questions,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Default due date 1 week out
          });

          await assignmentDoc.save({ session });
          console.log(`[SEED]     * Attached Assignment: "${assignmentDoc.title}" (ID: ${assignmentDoc._id})`);
        }
      }

      // Append unit configuration into the Course array
      finalizedUnits.push({
        title: unitData.title,
        description: unitData.description,
        order: unitData.order,
        lessons: lessonIds
      });
    }

    // 3. Create the Course document with everything populated
    const courseDoc = new Course({
      _id: courseId,
      organizationId: new mongoose.Types.ObjectId(organizationId),
      title: mockCurriculumData.title,
      description: mockCurriculumData.description,
      gradeLevel: mockCurriculumData.gradeLevel,
      subject: mockCurriculumData.subject,
      skill: mockCurriculumData.skill,
      teacherId: teacherId ? new mongoose.Types.ObjectId(teacherId) : undefined,
      units: finalizedUnits
    });

    await courseDoc.save({ session });
    console.log(`[SEED] Created Course with Linked Units: "${courseDoc.title}" (ID: ${courseDoc._id})`);
    
    await session.commitTransaction();
    session.endSession();
    
    console.log(`[SEED] Success! Fully seeded "${courseDoc.title}" with standard lessons and psychometric assessments.`);
    return courseDoc;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(`[SEED] Transaction aborted due to error:`, error);
    throw error;
  }
}
