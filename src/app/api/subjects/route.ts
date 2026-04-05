import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { refreshSubjectMetrics } from "@/lib/subject-metrics";
import { subjectUpdateSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    const payload = subjectUpdateSchema.parse(await request.json());

    const updatedSubject = await prisma.subjectProgress.update({
      where: {
        userId_subject: {
          userId,
          subject: payload.subject
        }
      },
      data: {
        syllabusCompletion: payload.syllabusCompletion,
        status: payload.status
      }
    });

    await refreshSubjectMetrics(userId, payload.subject);

    return NextResponse.json({ subject: updatedSubject });
  } catch (error) {
    return handleRouteError(error);
  }
}

