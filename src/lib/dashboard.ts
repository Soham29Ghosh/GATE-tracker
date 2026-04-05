import { ProgressStatus, SubjectName } from "@prisma/client";

import { DEFAULT_GATE_EXAM_DATE, MOTIVATIONAL_GOAL, REVISION_GAPS_DAYS, STATUS_LABELS, SUBJECT_LABELS, TEST_TYPE_LABELS } from "@/lib/gate-data";
import { addDaysToDate, fromDateKey, getCurrentDateKey, getDateKey, getDateLabelFromKey, getDayDifference, getDisplayDate } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { ensureUserScaffold, getOrCreateDailyPlan, refreshAllSubjectMetrics } from "@/lib/subject-metrics";
import type { DashboardData } from "@/lib/types";
import { average, clamp, toHours } from "@/lib/utils";

type SubjectWithTopics = {
  id: string;
  subject: SubjectName;
  syllabusCompletion: number;
  lectureCompletion: number;
  pyqCompletion: number;
  revisionCyclesCompleted: number;
  status: ProgressStatus;
  weaknessScore: number;
  topics: Array<{
    id: string;
    topic: string;
    lectureCompleted: boolean;
    notesCreated: boolean;
    notesRevised: boolean;
    revisionCount: number;
    lastRevisionAt: Date | null;
    updatedAt: Date;
    pyqCompletion: number;
    status: ProgressStatus;
  }>;
};

function getNextRevisionDate(revisionCount: number, lastRevisionAt: Date | null, fallbackDate: Date) {
  if (revisionCount >= 5) {
    return null;
  }

  if (!lastRevisionAt) {
    return fallbackDate;
  }

  const gap = REVISION_GAPS_DAYS[Math.min(revisionCount, REVISION_GAPS_DAYS.length - 1)];
  return addDaysToDate(lastRevisionAt, gap);
}

function getMinutesForWindow(sessions: Array<{ completedAt: Date; durationMinutes: number }>, predicate: (date: Date) => boolean) {
  return sessions.reduce((sum, session) => (predicate(session.completedAt) ? sum + session.durationMinutes : sum), 0);
}

function getLongestStreak(dateKeys: string[]) {
  if (!dateKeys.length) {
    return 0;
  }

  const sorted = [...new Set(dateKeys)].sort();
  let best = 1;
  let current = 1;

  for (let index = 1; index < sorted.length; index += 1) {
    const previous = fromDateKey(sorted[index - 1]).getTime();
    const currentDate = fromDateKey(sorted[index]).getTime();
    const difference = (currentDate - previous) / (1000 * 60 * 60 * 24);

    if (difference === 1) {
      current += 1;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }

  return best;
}

function serializeSubjects(subjects: SubjectWithTopics[], dueTopicIds: Set<string>) {
  return subjects.map((subject) => ({
    id: subject.id,
    subject: subject.subject,
    label: SUBJECT_LABELS[subject.subject],
    syllabusCompletion: subject.syllabusCompletion,
    lectureCompletion: subject.lectureCompletion,
    pyqCompletion: subject.pyqCompletion,
    revisionCyclesCompleted: subject.revisionCyclesCompleted,
    status: subject.status,
    statusLabel: STATUS_LABELS[subject.status],
    weaknessScore: Number(subject.weaknessScore.toFixed(1)),
    dueTopicsCount: subject.topics.filter((topic) => dueTopicIds.has(topic.id)).length,
    topics: subject.topics.map((topic) => ({
      id: topic.id,
      topic: topic.topic,
      lectureCompleted: topic.lectureCompleted,
      notesCreated: topic.notesCreated,
      notesRevised: topic.notesRevised,
      revisionCount: topic.revisionCount,
      lastRevisionAt: topic.lastRevisionAt?.toISOString() ?? null,
      nextRevisionAt: getNextRevisionDate(topic.revisionCount, topic.lastRevisionAt, topic.updatedAt)?.toISOString() ?? null,
      pyqCompletion: topic.pyqCompletion,
      status: topic.status,
      statusLabel: STATUS_LABELS[topic.status]
    }))
  }));
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  await ensureUserScaffold(userId);
  await refreshAllSubjectMetrics(userId);

  const [user, dailyPlan, rawSubjects, studySessions, testResults] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId }
    }),
    getOrCreateDailyPlan(userId),
    prisma.subjectProgress.findMany({
      where: { userId },
      include: {
        topics: {
          orderBy: { topic: "asc" }
        }
      },
      orderBy: { subject: "asc" }
    }),
    prisma.studySession.findMany({
      where: { userId },
      orderBy: { completedAt: "asc" }
    }),
    prisma.testResult.findMany({
      where: { userId },
      orderBy: { testDate: "desc" }
    })
  ]);

  const today = new Date();
  const todayKey = getCurrentDateKey(today);
  const examDate = new Date(DEFAULT_GATE_EXAM_DATE);
  const dailyMinutes = getMinutesForWindow(studySessions, (date) => getDateKey(date) === todayKey);
  const weeklyDateKeys = Array.from({ length: 7 }, (_, index) => getDateKey(new Date(today.getTime() - (6 - index) * 24 * 60 * 60 * 1000)));
  const monthlyPrefix = todayKey.slice(0, 7);
  const weeklyMinutes = getMinutesForWindow(studySessions, (date) => weeklyDateKeys.includes(getDateKey(date)));
  const monthlyMinutes = getMinutesForWindow(studySessions, (date) => getDateKey(date).startsWith(monthlyPrefix));
  const totalMinutes = studySessions.reduce((sum, session) => sum + session.durationMinutes, 0);

  const minutesByDate = studySessions.reduce<Record<string, number>>((accumulator, session) => {
    const key = getDateKey(session.completedAt);
    accumulator[key] = (accumulator[key] ?? 0) + session.durationMinutes;
    return accumulator;
  }, {});

  const minutesBySubject = studySessions.reduce<Record<SubjectName, number>>((accumulator, session) => {
    accumulator[session.subject] = (accumulator[session.subject] ?? 0) + session.durationMinutes;
    return accumulator;
  }, {} as Record<SubjectName, number>);

  const studyKeys = Object.keys(minutesByDate).sort();
  const firstStudyKey = studyKeys[0] ?? todayKey;
  const totalDaysTracked = Math.max(1, getDayDifference(today, fromDateKey(firstStudyKey)) + 1);
  const weeklyConsistency = Math.round(
    (weeklyDateKeys.filter((key) => (minutesByDate[key] ?? 0) >= user.dailyTargetMinutes).length / weeklyDateKeys.length) * 100
  );

  const dueTopics: DashboardData["revisions"]["due"] = [];
  const upcomingTopics: DashboardData["revisions"]["upcoming"] = [];

  for (const subject of rawSubjects) {
    for (const topic of subject.topics) {
      if (!topic.lectureCompleted && topic.revisionCount === 0) {
        continue;
      }

      const nextRevisionAt = getNextRevisionDate(topic.revisionCount, topic.lastRevisionAt, topic.updatedAt);

      if (!nextRevisionAt) {
        continue;
      }

      if (nextRevisionAt <= today) {
        dueTopics.push({
          id: topic.id,
          subject: subject.subject,
          subjectLabel: SUBJECT_LABELS[subject.subject],
          topic: topic.topic,
          revisionCount: topic.revisionCount,
          lastRevisionAt: topic.lastRevisionAt?.toISOString() ?? null,
          nextRevisionAt: nextRevisionAt.toISOString(),
          overdueDays: Math.max(getDayDifference(today, nextRevisionAt), 0)
        });
      } else if (getDayDifference(nextRevisionAt, today) <= 7) {
        upcomingTopics.push({
          id: topic.id,
          subject: subject.subject,
          subjectLabel: SUBJECT_LABELS[subject.subject],
          topic: topic.topic,
          revisionCount: topic.revisionCount,
          nextRevisionAt: nextRevisionAt.toISOString()
        });
      }
    }
  }

  dueTopics.sort((left, right) => right.overdueDays - left.overdueDays);
  upcomingTopics.sort((left, right) => left.nextRevisionAt.localeCompare(right.nextRevisionAt));

  const weakAreaMap = testResults.reduce<Record<string, { subject: SubjectName; topic: string | null; values: number[] }>>((accumulator, test) => {
    const key = `${test.subject}:${test.topic ?? "OVERALL"}`;

    if (!accumulator[key]) {
      accumulator[key] = {
        subject: test.subject,
        topic: test.topic,
        values: []
      };
    }

    accumulator[key].values.push(test.accuracy);
    return accumulator;
  }, {});

  const weakAreas = Object.entries(weakAreaMap)
    .map(([key, value]) => ({
      key,
      subjectLabel: SUBJECT_LABELS[value.subject],
      topic: value.topic,
      averageAccuracy: Number(average(value.values).toFixed(1)),
      attempts: value.values.length
    }))
    .filter((item) => item.averageAccuracy < 65)
    .sort((left, right) => left.averageAccuracy - right.averageAccuracy)
    .slice(0, 6);

  const notifications: DashboardData["notifications"] = [];
  const incompleteTasks = dailyPlan.items.filter((item) => !item.completed);

  if (incompleteTasks.length > 0) {
    notifications.push({
      id: "daily-plan",
      severity: "warning",
      title: "Incomplete daily tasks",
      message: `${incompleteTasks.length} tasks still need attention before the day ends.`
    });
  }

  if (dueTopics.length > 0) {
    notifications.push({
      id: "revision-due",
      severity: "info",
      title: "Revision reminders waiting",
      message: `${dueTopics.length} topic reminders are due for spaced repetition.`
    });
  }

  if (dailyMinutes < user.dailyTargetMinutes) {
    notifications.push({
      id: "study-hours",
      severity: "danger",
      title: "Study hours are below target",
      message: `You are ${Math.max(user.dailyTargetMinutes - dailyMinutes, 0)} minutes short of today's target.`
    });
  }

  if (weakAreas.length > 0) {
    notifications.push({
      id: "weak-areas",
      severity: "warning",
      title: "Weak areas detected",
      message: "Recent tests show low accuracy pockets that need reinforcement."
    });
  }

  const dueTopicIds = new Set(dueTopics.map((topic) => topic.id));
  const subjects = serializeSubjects(rawSubjects, dueTopicIds);

  return {
    today: {
      dateLabel: getDisplayDate(today),
      dayKey: todayKey,
      motivationalGoal: MOTIVATIONAL_GOAL,
      countdownDays: Math.max(getDayDifference(examDate, today), 0),
      countdownLabel: Math.max(getDayDifference(examDate, today), 0) === 0 ? "Exam day is here" : "days to GATE",
      examDate: examDate.toISOString(),
      plan: {
        id: dailyPlan.id,
        notes: dailyPlan.notes,
        items: dailyPlan.items.map((item) => ({
          id: item.id,
          title: item.title,
          kind: item.kind as DashboardData["today"]["plan"]["items"][number]["kind"],
          completed: item.completed,
          sortOrder: item.sortOrder
        }))
      }
    },
    stats: {
      dailyHours: toHours(dailyMinutes),
      weeklyHours: toHours(weeklyMinutes),
      monthlyHours: toHours(monthlyMinutes),
      totalHours: toHours(totalMinutes),
      longestStreak: getLongestStreak(studyKeys),
      averageHoursPerDay: Number((toHours(totalMinutes) / totalDaysTracked).toFixed(1)),
      progressGoalPercent: clamp((toHours(totalMinutes) / user.studyGoalHours) * 100),
      weeklyConsistency
    },
    analytics: {
      dailyStudyHours: Array.from({ length: 14 }, (_, index) => {
        const date = new Date(today.getTime() - (13 - index) * 24 * 60 * 60 * 1000);
        const key = getDateKey(date);

        return {
          date: getDateLabelFromKey(key),
          hours: toHours(minutesByDate[key] ?? 0)
        };
      }),
      subjectDistribution: Object.entries(minutesBySubject)
        .map(([subject, minutes]) => ({
          name: SUBJECT_LABELS[subject as SubjectName],
          value: toHours(minutes)
        }))
        .sort((left, right) => right.value - left.value)
    },
    subjects,
    revisions: {
      due: dueTopics,
      upcoming: upcomingTopics
    },
    tests: {
      results: testResults.map((test) => ({
        id: test.id,
        subject: test.subject,
        subjectLabel: SUBJECT_LABELS[test.subject],
        topic: test.topic,
        testType: TEST_TYPE_LABELS[test.testType],
        score: test.score,
        maxScore: test.maxScore,
        accuracy: Number(test.accuracy.toFixed(1)),
        testDate: test.testDate.toISOString()
      })),
      weakAreas
    },
    notifications,
    recentSessions: [...studySessions]
      .sort((left, right) => right.completedAt.getTime() - left.completedAt.getTime())
      .slice(0, 8)
      .map((session) => ({
        id: session.id,
        subjectLabel: SUBJECT_LABELS[session.subject],
        topic: session.topic,
        studyType: session.studyType,
        durationMinutes: session.durationMinutes,
        completedAt: session.completedAt.toISOString()
      }))
  };
}
