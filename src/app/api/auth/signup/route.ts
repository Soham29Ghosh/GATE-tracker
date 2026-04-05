import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { setUserSession } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { ensureUserScaffold, getOrCreateDailyPlan } from "@/lib/subject-metrics";
import { signupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = signupSchema.parse(await request.json());

    const existingUser = await prisma.user.findUnique({
      where: { email: payload.email }
    });

    if (existingUser) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email,
        passwordHash
      }
    });

    await ensureUserScaffold(user.id);
    await getOrCreateDailyPlan(user.id);
    await setUserSession(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

