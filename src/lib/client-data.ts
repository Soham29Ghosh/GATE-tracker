import type { ProgressStatusValue, StudyTypeValue, SubjectValue, TestTypeValue } from "@/lib/types";

export const SUBJECT_LABELS: Record<SubjectValue, string> = {
  OS: "Operating Systems",
  DBMS: "DBMS",
  CN: "Computer Networks",
  TOC: "Theory of Computation",
  COA: "Computer Organization",
  DSA: "Data Structures & Algorithms",
  MATHS: "Engineering Maths"
};

export const STATUS_LABELS: Record<ProgressStatusValue, string> = {
  NOT_STARTED: "Not Started",
  IN_PROGRESS: "In Progress",
  STRONG: "Strong",
  WEAK: "Weak",
  REVISION_NEEDED: "Revision Needed"
};

export const STUDY_TYPE_LABELS: Record<StudyTypeValue, string> = {
  LECTURE: "Lecture",
  REVISION: "Revision",
  PRACTICE: "Practice"
};

export const TEST_TYPE_LABELS: Record<TestTypeValue, string> = {
  WEEKLY_QUIZ: "Weekly Quiz",
  SUBJECT_TEST: "Subject Test",
  MOCK_TEST: "Mock Test"
};

export const SUBJECT_OPTIONS = Object.entries(SUBJECT_LABELS).map(([value, label]) => ({
  value: value as SubjectValue,
  label
}));

export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value: value as ProgressStatusValue,
  label
}));

export const STUDY_TYPE_OPTIONS = Object.entries(STUDY_TYPE_LABELS).map(([value, label]) => ({
  value: value as StudyTypeValue,
  label
}));

export const TEST_TYPE_OPTIONS = Object.entries(TEST_TYPE_LABELS).map(([value, label]) => ({
  value: value as TestTypeValue,
  label
}));
