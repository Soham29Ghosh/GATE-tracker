import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { refreshSubjectMetrics } from "@/lib/subject-metrics";
import { topicUpdateSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    const payload = topicUpdateSchema.parse(await request.json());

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

    const updatedTopic = await prisma.topicProgress.update({
      where: { id: topic.id },
      data: {
        ...(payload.lectureCompleted !== undefined ? { lectureCompleted: payload.lectureCompleted } : {}),
        ...(payload.notesCreated !== undefined ? { notesCreated: payload.notesCreated } : {}),
        ...(payload.notesRevised !== undefined ? { notesRevised: payload.notesRevised } : {}),
        ...(payload.pyqCompletion !== undefined ? { pyqCompletion: payload.pyqCompletion } : {}),
        ...(payload.status !== undefined ? { status: payload.status } : {})
      }
    });

    await refreshSubjectMetrics(userId, topic.subjectProgress.subject);

    return NextResponse.json({ topic: updatedTopic });
  } catch (error) {
    return handleRouteError(error);
  }
}

