import { ProgressStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { refreshSubjectMetrics } from "@/lib/subject-metrics";
import { revisionSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    const payload = revisionSchema.parse(await request.json());
    const topic = await prisma.topicProgress.findFirst({
      where: {
        id: payload.topicId,
        userId
      },
      include: {
        subjectProgress: true
      }
    });

    if (!topic) {
      return jsonError("Topic not found.", 404);
    }

    const nextCount = Math.min(topic.revisionCount + 1, 5);

    const updatedTopic = await prisma.topicProgress.update({
      where: { id: topic.id },
      data: {
        revisionCount: nextCount,
        lastRevisionAt: new Date(),
        notesRevised: true,
        status: nextCount >= 5 ? ProgressStatus.STRONG : ProgressStatus.IN_PROGRESS
      }
    });

    await refreshSubjectMetrics(userId, topic.subjectProgress.subject);

    return NextResponse.json({ topic: updatedTopic });
  } catch (error) {
    return handleRouteError(error);
  }
}

