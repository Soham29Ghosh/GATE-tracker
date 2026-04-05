export type SubjectValue = "OS" | "DBMS" | "CN" | "TOC" | "COA" | "DSA" | "MATHS";
export type ProgressStatusValue = "NOT_STARTED" | "IN_PROGRESS" | "STRONG" | "WEAK" | "REVISION_NEEDED";
export type StudyTypeValue = "LECTURE" | "REVISION" | "PRACTICE";
export type TestTypeValue = "WEEKLY_QUIZ" | "SUBJECT_TEST" | "MOCK_TEST";
export type DailyTaskKindValue = "LECTURE" | "NOTES" | "REVISION" | "MCQS" | "PYQS" | "CUSTOM";
export type NotificationSeverity = "info" | "warning" | "danger";

export type DashboardData = {
  today: {
    dateLabel: string;
    dayKey: string;
    motivationalGoal: string;
    countdownDays: number;
    countdownLabel: string;
    examDate: string;
    plan: {
      id: string;
      notes: string | null;
      items: Array<{
        id: string;
        title: string;
        kind: DailyTaskKindValue;
        completed: boolean;
        sortOrder: number;
      }>;
    };
  };
  stats: {
    dailyHours: number;
    weeklyHours: number;
    monthlyHours: number;
    totalHours: number;
    longestStreak: number;
    averageHoursPerDay: number;
    progressGoalPercent: number;
    weeklyConsistency: number;
  };
  analytics: {
    dailyStudyHours: Array<{ date: string; hours: number }>;
    subjectDistribution: Array<{ name: string; value: number }>;
  };
  subjects: Array<{
    id: string;
    subject: SubjectValue;
    label: string;
    syllabusCompletion: number;
    lectureCompletion: number;
    pyqCompletion: number;
    revisionCyclesCompleted: number;
    status: ProgressStatusValue;
    statusLabel: string;
    weaknessScore: number;
    dueTopicsCount: number;
    topics: Array<{
      id: string;
      topic: string;
      lectureCompleted: boolean;
      notesCreated: boolean;
      notesRevised: boolean;
      revisionCount: number;
      lastRevisionAt: string | null;
      nextRevisionAt: string | null;
      pyqCompletion: number;
      status: ProgressStatusValue;
      statusLabel: string;
    }>;
  }>;
  revisions: {
    due: Array<{
      id: string;
      subject: SubjectValue;
      subjectLabel: string;
      topic: string;
      revisionCount: number;
      lastRevisionAt: string | null;
      nextRevisionAt: string | null;
      overdueDays: number;
    }>;
    upcoming: Array<{
      id: string;
      subject: SubjectValue;
      subjectLabel: string;
      topic: string;
      revisionCount: number;
      nextRevisionAt: string;
    }>;
  };
  tests: {
    results: Array<{
      id: string;
      subject: SubjectValue;
      subjectLabel: string;
      topic: string | null;
      testType: string;
      score: number;
      maxScore: number;
      accuracy: number;
      testDate: string;
    }>;
    weakAreas: Array<{
      key: string;
      subjectLabel: string;
      topic: string | null;
      averageAccuracy: number;
      attempts: number;
    }>;
  };
  notifications: Array<{
    id: string;
    severity: NotificationSeverity;
    title: string;
    message: string;
  }>;
  recentSessions: Array<{
    id: string;
    subjectLabel: string;
    topic: string;
    studyType: string;
    durationMinutes: number;
    completedAt: string;
  }>;
};

