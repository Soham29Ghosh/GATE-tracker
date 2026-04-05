import { ProgressStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { ensureUserScaffold, refreshSubjectMetrics } from "@/lib/subject-metrics";
import { studySessionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    await ensureUserScaffold(userId);
    const payload = studySessionSchema.parse(await request.json());

    const subjectProgress = await prisma.subjectProgress.findUniqueOrThrow({
      where: {
        userId_subject: {
          userId,
          subject: payload.subject
        }
      }
    });

    await prisma.studySession.create({
      data: {
        userId,
        subject: payload.subject,
        topic: payload.topic,
        studyType: payload.studyType,
        durationMinutes: payload.durationMinutes
      }
    });

    await prisma.topicProgress.upsert({
      where: {
        userId_subjectProgressId_topic: {
          userId,
          subjectProgressId: subjectProgress.id,
          topic: payload.topic
        }
      },
      update: {
        status: ProgressStatus.IN_PROGRESS
      },
      create: {
        userId,
        subjectProgressId: subjectProgress.id,
        topic: payload.topic,
        status: ProgressStatus.IN_PROGRESS
      }
    });

    await refreshSubjectMetrics(userId, payload.subject);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

