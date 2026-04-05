import { DailyTaskKind, ProgressStatus, StudyType, SubjectName, TestType } from "@prisma/client";

export const MOTIVATIONAL_GOAL = "AIR 1 is the only goal";
export const REVISION_GAPS_DAYS = [1, 3, 7, 15, 30];
export const DEFAULT_GATE_EXAM_DATE = process.env.NEXT_PUBLIC_GATE_EXAM_DATE ?? "2027-02-06T09:30:00+05:30";

export const SUBJECT_LABELS: Record<SubjectName, string> = {
  [SubjectName.OS]: "Operating Systems",
  [SubjectName.DBMS]: "DBMS",
  [SubjectName.CN]: "Computer Networks",
  [SubjectName.TOC]: "Theory of Computation",
  [SubjectName.COA]: "Computer Organization",
  [SubjectName.DSA]: "Data Structures & Algorithms",
  [SubjectName.MATHS]: "Engineering Maths"
};

export const STATUS_LABELS: Record<ProgressStatus, string> = {
  [ProgressStatus.NOT_STARTED]: "Not Started",
  [ProgressStatus.IN_PROGRESS]: "In Progress",
  [ProgressStatus.STRONG]: "Strong",
  [ProgressStatus.WEAK]: "Weak",
  [ProgressStatus.REVISION_NEEDED]: "Revision Needed"
};

export const STUDY_TYPE_LABELS: Record<StudyType, string> = {
  [StudyType.LECTURE]: "Lecture",
  [StudyType.REVISION]: "Revision",
  [StudyType.PRACTICE]: "Practice"
};

export const TEST_TYPE_LABELS: Record<TestType, string> = {
  [TestType.WEEKLY_QUIZ]: "Weekly Quiz",
  [TestType.SUBJECT_TEST]: "Subject Test",
  [TestType.MOCK_TEST]: "Mock Test"
};

export const SUBJECT_OPTIONS = Object.values(SubjectName).map((subject) => ({
  value: subject,
  label: SUBJECT_LABELS[subject]
}));

export const STATUS_OPTIONS = Object.values(ProgressStatus).map((status) => ({
  value: status,
  label: STATUS_LABELS[status]
}));

export const STUDY_TYPE_OPTIONS = Object.values(StudyType).map((studyType) => ({
  value: studyType,
  label: STUDY_TYPE_LABELS[studyType]
}));

export const TEST_TYPE_OPTIONS = Object.values(TestType).map((testType) => ({
  value: testType,
  label: TEST_TYPE_LABELS[testType]
}));

export const DEFAULT_DAILY_TASKS = [
  { title: "Lecture", kind: DailyTaskKind.LECTURE },
  { title: "Notes", kind: DailyTaskKind.NOTES },
  { title: "Revision", kind: DailyTaskKind.REVISION },
  { title: "MCQs", kind: DailyTaskKind.MCQS },
  { title: "PYQs", kind: DailyTaskKind.PYQS }
];

export const SUBJECT_BLUEPRINT = [
  {
    key: SubjectName.OS,
    label: SUBJECT_LABELS[SubjectName.OS],
    defaultSyllabusCompletion: 36,
    topics: ["Processes", "CPU Scheduling", "Deadlocks", "Memory Management", "File Systems"]
  },
  {
    key: SubjectName.DBMS,
    label: SUBJECT_LABELS[SubjectName.DBMS],
    defaultSyllabusCompletion: 42,
    topics: ["ER Model", "Normalization", "SQL", "Transactions", "Indexing"]
  },
  {
    key: SubjectName.CN,
    label: SUBJECT_LABELS[SubjectName.CN],
    defaultSyllabusCompletion: 28,
    topics: ["OSI & TCP/IP", "Routing", "Transport Layer", "Congestion Control", "Application Layer"]
  },
  {
    key: SubjectName.TOC,
    label: SUBJECT_LABELS[SubjectName.TOC],
    defaultSyllabusCompletion: 24,
    topics: ["Regular Languages", "Context Free Grammar", "Pushdown Automata", "Turing Machines", "Decidability"]
  },
  {
    key: SubjectName.COA,
    label: SUBJECT_LABELS[SubjectName.COA],
    defaultSyllabusCompletion: 31,
    topics: ["Number Systems", "Computer Arithmetic", "Pipelining", "Memory Organization", "I/O and Interrupts"]
  },
  {
    key: SubjectName.DSA,
    label: SUBJECT_LABELS[SubjectName.DSA],
    defaultSyllabusCompletion: 49,
    topics: ["Arrays & Strings", "Trees", "Graphs", "Greedy and DP", "Hashing"]
  },
  {
    key: SubjectName.MATHS,
    label: SUBJECT_LABELS[SubjectName.MATHS],
    defaultSyllabusCompletion: 34,
    topics: ["Discrete Maths", "Linear Algebra", "Calculus", "Probability", "Logic"]
  }
] as const;

