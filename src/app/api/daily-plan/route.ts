import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getOrCreateDailyPlan } from "@/lib/subject-metrics";
import { dailyPlanSchema } from "@/lib/validation";

export async function PUT(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    const payload = dailyPlanSchema.parse(await request.json());
    const plan = await getOrCreateDailyPlan(userId);

    await prisma.dailyPlan.update({
      where: { id: plan.id },
      data: {
        notes: payload.notes ?? null
      }
    });

    await prisma.dailyPlanItem.deleteMany({
      where: { dailyPlanId: plan.id }
    });

    await prisma.dailyPlanItem.createMany({
      data: payload.items.map((item, index) => ({
        dailyPlanId: plan.id,
        title: item.title,
        kind: item.kind,
        completed: item.completed,
        sortOrder: index
      }))
    });

    const updatedPlan = await prisma.dailyPlan.findUniqueOrThrow({
      where: { id: plan.id },
      include: {
        items: {
          orderBy: { sortOrder: "asc" }
        }
      }
    });

    return NextResponse.json({ plan: updatedPlan });
  } catch (error) {
    return handleRouteError(error);
  }
}

