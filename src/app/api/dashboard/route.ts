import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard";
import { jsonError, handleRouteError } from "@/lib/http";

export async function GET() {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    const data = await getDashboardData(userId);
    return NextResponse.json({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

