import { ProgressStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { refreshSubjectMetrics } from "@/lib/subject-metrics";
import { testResultSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    const payload = testResultSchema.parse(await request.json());

    if (payload.score > payload.maxScore) {
      return jsonError("Score cannot exceed max score.");
    }

    const accuracy = payload.accuracy ?? Number(((payload.score / payload.maxScore) * 100).toFixed(2));

    const testResult = await prisma.testResult.create({
      data: {
        userId,
        subject: payload.subject,
        topic: payload.topic ?? null,
        testType: payload.testType,
        score: payload.score,
        maxScore: payload.maxScore,
        accuracy,
        testDate: payload.testDate ? new Date(payload.testDate) : new Date()
      }
    });

    if (payload.topic) {
      const topic = await prisma.topicProgress.findFirst({
        where: {
          userId,
          topic: payload.topic,
          subjectProgress: {
            subject: payload.subject
          }
        }
      });

      if (topic) {
        await prisma.topicProgress.update({
          where: { id: topic.id },
          data: {
            status: accuracy >= 85 ? ProgressStatus.STRONG : accuracy < 60 ? ProgressStatus.WEAK : ProgressStatus.IN_PROGRESS
          }
        });
      }
    } else {
      await prisma.subjectProgress.update({
        where: {
          userId_subject: {
            userId,
            subject: payload.subject
          }
        },
        data: {
          status: accuracy >= 85 ? ProgressStatus.STRONG : accuracy < 60 ? ProgressStatus.WEAK : ProgressStatus.IN_PROGRESS
        }
      });
    }

    await refreshSubjectMetrics(userId, payload.subject);

    return NextResponse.json({ testResult });
  } catch (error) {
    return handleRouteError(error);
  }
}

