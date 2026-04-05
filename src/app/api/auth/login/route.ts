import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { setUserSession } from "@/lib/auth";
import { jsonError, handleRouteError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = loginSchema.parse(await request.json());

    const user = await prisma.user.findUnique({
      where: { email: payload.email }
    });

    if (!user) {
      return jsonError("No account found for this email.", 404);
    }

    const isValid = await bcrypt.compare(payload.password, user.passwordHash);

    if (!isValid) {
      return jsonError("Incorrect password.", 401);
    }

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

