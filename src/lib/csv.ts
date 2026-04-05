import { SubjectName } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { buildCsv } from "@/lib/utils";

export async function exportUserData(userId: string, type: "all" | "sessions" | "tests") {
  const rows: Array<Array<string | number>> = [];

  if (type === "all" || type === "sessions") {
    const sessions = await prisma.studySession.findMany({
      where: { userId },
      orderBy: { completedAt: "desc" }
    });

    rows.push(["Study Sessions"]);
    rows.push(["Completed At", "Subject", "Topic", "Study Type", "Duration Minutes"]);
    sessions.forEach((session) => {
      rows.push([session.completedAt.toISOString(), session.subject, session.topic, session.studyType, session.durationMinutes]);
    });
    rows.push([""]);
  }

  if (type === "all" || type === "tests") {
    const tests = await prisma.testResult.findMany({
      where: { userId },
      orderBy: { testDate: "desc" }
    });

    rows.push(["Test Results"]);
    rows.push(["Test Date", "Subject", "Topic", "Type", "Score", "Max Score", "Accuracy"]);
    tests.forEach((test) => {
      rows.push([
        test.testDate.toISOString(),
        test.subject,
        test.topic ?? "",
        test.testType,
        test.score,
        test.maxScore,
        test.accuracy
      ]);
    });
  }

  return buildCsv(rows);
}

