import { getSessionUserId } from "@/lib/auth";
import { exportUserData } from "@/lib/csv";
import { jsonError, handleRouteError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return jsonError("Unauthorized.", 401);
    }

    const { searchParams } = new URL(request.url);
    const rawType = searchParams.get("type");
    const type = rawType === "sessions" || rawType === "tests" ? rawType : "all";
    const csv = await exportUserData(userId, type);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="gate-prep-${type}.csv"`
      }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
