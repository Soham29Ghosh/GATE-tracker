import { DailyTaskKind, ProgressStatus, StudyType, SubjectName, TestType } from "@prisma/client";
import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters long."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long.")
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long.")
});

export const dailyPlanSchema = z.object({
  notes: z.string().max(500).optional().nullable(),
  items: z
    .array(
      z.object({
        id: z.string().optional(),
        title: z.string().trim().min(1).max(120),
        kind: z.nativeEnum(DailyTaskKind),
        completed: z.boolean(),
        sortOrder: z.number().int().min(0)
      })
    )
    .min(1)
});

export const studySessionSchema = z.object({
  subject: z.nativeEnum(SubjectName),
  topic: z.string().trim().min(1).max(120),
  studyType: z.nativeEnum(StudyType),
  durationMinutes: z.number().int().min(1).max(300)
});

export const subjectUpdateSchema = z.object({
  subject: z.nativeEnum(SubjectName),
  syllabusCompletion: z.number().int().min(0).max(100),
  status: z.nativeEnum(ProgressStatus)
});

export const topicUpdateSchema = z.object({
  topicId: z.string(),
  lectureCompleted: z.boolean().optional(),
  notesCreated: z.boolean().optional(),
  notesRevised: z.boolean().optional(),
  pyqCompletion: z.number().int().min(0).max(100).optional(),
  status: z.nativeEnum(ProgressStatus).optional()
});

export const revisionSchema = z.object({
  topicId: z.string()
});

export const testResultSchema = z.object({
  subject: z.nativeEnum(SubjectName),
  topic: z.string().trim().max(120).optional().nullable(),
  testType: z.nativeEnum(TestType),
  score: z.number().int().min(0),
  maxScore: z.number().int().positive(),
  accuracy: z.number().min(0).max(100).optional(),
  testDate: z.string().datetime().optional()
});

