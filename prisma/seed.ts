import bcrypt from "bcryptjs";
import { PrismaClient, ProgressStatus, SubjectName, StudyType, TestType } from "@prisma/client";
import { DEFAULT_DAILY_TASKS, SUBJECT_BLUEPRINT } from "../src/lib/gate-data";
import { getCurrentDateKey } from "../src/lib/date";

const prisma = new PrismaClient();

async function main() {
  const email = "air1@example.com";
  const passwordHash = await bcrypt.hash("gate12345", 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: "AIR 1 Aspirant",
      passwordHash
    },
    create: {
      name: "AIR 1 Aspirant",
      email,
      passwordHash
    }
  });

  for (const subject of SUBJECT_BLUEPRINT) {
    const subjectProgress = await prisma.subjectProgress.upsert({
      where: {
        userId_subject: {
          userId: user.id,
          subject: subject.key
        }
      },
      update: {
        syllabusCompletion: subject.defaultSyllabusCompletion,
        status: ProgressStatus.IN_PROGRESS
      },
      create: {
        userId: user.id,
        subject: subject.key,
        syllabusCompletion: subject.defaultSyllabusCompletion,
        status: ProgressStatus.IN_PROGRESS
      }
    });

    for (const topic of subject.topics) {
      await prisma.topicProgress.upsert({
        where: {
          userId_subjectProgressId_topic: {
            userId: user.id,
            subjectProgressId: subjectProgress.id,
            topic
          }
        },
        update: {},
        create: {
          userId: user.id,
          subjectProgressId: subjectProgress.id,
          topic,
          lectureCompleted: Math.random() > 0.45,
          notesCreated: Math.random() > 0.4,
          notesRevised: Math.random() > 0.55,
          revisionCount: Math.floor(Math.random() * 4),
          pyqCompletion: Math.floor(20 + Math.random() * 70),
          status: Math.random() > 0.5 ? ProgressStatus.IN_PROGRESS : ProgressStatus.REVISION_NEEDED
        }
      });
    }
  }

  const topicMap = await prisma.topicProgress.findMany({
    where: { userId: user.id },
    include: { subjectProgress: true }
  });

  const sessions = topicMap.slice(0, 18).map((topic, index) => {
    const durationMinutes = index % 2 === 0 ? 50 : 25;
    const completedAt = new Date();
    completedAt.setDate(completedAt.getDate() - (index % 10));
    completedAt.setHours(6 + (index % 6), 15, 0, 0);

    return prisma.studySession.create({
      data: {
        userId: user.id,
        subject: topic.subjectProgress.subject,
        topic: topic.topic,
        studyType: index % 3 === 0 ? StudyType.LECTURE : index % 3 === 1 ? StudyType.REVISION : StudyType.PRACTICE,
        durationMinutes,
        completedAt
      }
    });
  });

  await prisma.$transaction(sessions);

  const tests = topicMap.slice(0, 8).map((topic, index) => {
    const maxScore = 100;
    const score = 48 + ((index * 7) % 47);
    const testDate = new Date();
    testDate.setDate(testDate.getDate() - index * 3);

    return prisma.testResult.create({
      data: {
        userId: user.id,
        subject: topic.subjectProgress.subject,
        topic: topic.topic,
        testType: index % 3 === 0 ? TestType.MOCK_TEST : index % 2 === 0 ? TestType.SUBJECT_TEST : TestType.WEEKLY_QUIZ,
        score,
        maxScore,
        accuracy: Number(((score / maxScore) * 100).toFixed(2)),
        testDate
      }
    });
  });

  await prisma.$transaction(tests);

  const dailyPlan = await prisma.dailyPlan.upsert({
    where: {
      userId_planDate: {
        userId: user.id,
        planDate: getCurrentDateKey()
      }
    },
    update: {
      notes: "Finish CN routing, revise DBMS transactions, and solve one mixed PYQ set."
    },
    create: {
      userId: user.id,
      planDate: getCurrentDateKey(),
      notes: "Finish CN routing, revise DBMS transactions, and solve one mixed PYQ set."
    }
  });

  const existingItems = await prisma.dailyPlanItem.count({
    where: { dailyPlanId: dailyPlan.id }
  });

  if (existingItems === 0) {
    await prisma.dailyPlanItem.createMany({
      data: DEFAULT_DAILY_TASKS.map((task, index) => ({
        dailyPlanId: dailyPlan.id,
        title: task.title,
        kind: task.kind,
        completed: index < 2,
        sortOrder: index
      }))
    });
  }

  console.log(`Seeded demo user ${email} / gate12345`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

