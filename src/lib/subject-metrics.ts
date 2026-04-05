import { DailyTaskKind, ProgressStatus, SubjectName } from "@prisma/client";

import { DEFAULT_DAILY_TASKS, SUBJECT_BLUEPRINT } from "@/lib/gate-data";
import { getCurrentDateKey } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { average, clamp } from "@/lib/utils";

export async function ensureUserScaffold(userId: string) {
  for (const subject of SUBJECT_BLUEPRINT) {
    const subjectProgress = await prisma.subjectProgress.upsert({
      where: {
        userId_subject: {
          userId,
          subject: subject.key
        }
      },
      update: {},
      create: {
        userId,
        subject: subject.key,
        syllabusCompletion: subject.defaultSyllabusCompletion
      }
    });

    for (const topic of subject.topics) {
      await prisma.topicProgress.upsert({
        where: {
          userId_subjectProgressId_topic: {
            userId,
            subjectProgressId: subjectProgress.id,
            topic
          }
        },
        update: {},
        create: {
          userId,
          subjectProgressId: subjectProgress.id,
          topic
        }
      });
    }
  }
}

export async function getOrCreateDailyPlan(userId: string, dateKey = getCurrentDateKey()) {
  const plan = await prisma.dailyPlan.upsert({
    where: {
      userId_planDate: {
        userId,
        planDate: dateKey
      }
    },
    update: {},
    create: {
      userId,
      planDate: dateKey
    }
  });

  const existingItems = await prisma.dailyPlanItem.count({
    where: { dailyPlanId: plan.id }
  });

  if (existingItems === 0) {
    await prisma.dailyPlanItem.createMany({
      data: DEFAULT_DAILY_TASKS.map((task, index) => ({
        dailyPlanId: plan.id,
        title: task.title,
        kind: task.kind,
        sortOrder: index
      }))
    });
  }

  return prisma.dailyPlan.findUniqueOrThrow({
    where: { id: plan.id },
    include: {
      items: {
        orderBy: { sortOrder: "asc" }
      }
    }
  });
}

export async function refreshSubjectMetrics(userId: string, subject: SubjectName) {
  const progress = await prisma.subjectProgress.findUnique({
    where: {
      userId_subject: {
        userId,
        subject
      }
    },
    include: {
      topics: true
    }
  });

  if (!progress) {
    return null;
  }

  const tests = await prisma.testResult.findMany({
    where: {
      userId,
      subject
    }
  });

  const topicCount = progress.topics.length || 1;
  const lectureCompletion = Math.round(
    (progress.topics.filter((topic) => topic.lectureCompleted).length / topicCount) * 100
  );
  const pyqCompletion = Math.round(average(progress.topics.map((topic) => topic.pyqCompletion)));
  const revisionCyclesCompleted = Math.round(average(progress.topics.map((topic) => topic.revisionCount)));
  const weaknessScore = clamp(100 - average(tests.map((test) => test.accuracy)), 0, 100);

  return prisma.subjectProgress.update({
    where: { id: progress.id },
    data: {
      lectureCompletion,
      pyqCompletion,
      revisionCyclesCompleted,
      weaknessScore
    },
    include: {
      topics: {
        orderBy: { topic: "asc" }
      }
    }
  });
}

export async function refreshAllSubjectMetrics(userId: string) {
  for (const subject of Object.values(SubjectName)) {
    await refreshSubjectMetrics(userId, subject);
  }
}

export function inferTaskKind(title: string) {
  const normalized = title.toLowerCase();

  if (normalized.includes("lecture")) {
    return DailyTaskKind.LECTURE;
  }

  if (normalized.includes("note")) {
    return DailyTaskKind.NOTES;
  }

  if (normalized.includes("mcq")) {
    return DailyTaskKind.MCQS;
  }

  if (normalized.includes("pyq")) {
    return DailyTaskKind.PYQS;
  }

  if (normalized.includes("revision")) {
    return DailyTaskKind.REVISION;
  }

  return DailyTaskKind.CUSTOM;
}

export function getTopicStatusBadge(status: ProgressStatus) {
  switch (status) {
    case ProgressStatus.STRONG:
      return "success";
    case ProgressStatus.WEAK:
      return "danger";
    case ProgressStatus.REVISION_NEEDED:
      return "warning";
    default:
      return "muted";
  }
}

