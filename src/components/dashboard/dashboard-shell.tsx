"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { AnalyticsPanel } from "@/components/dashboard/analytics-panel";
import { DailyPlanCard } from "@/components/dashboard/daily-plan-card";
import { HeaderBar } from "@/components/dashboard/header-bar";
import { NotificationPanel } from "@/components/dashboard/notification-panel";
import { PomodoroCard } from "@/components/dashboard/pomodoro-card";
import { RevisionPanel } from "@/components/dashboard/revision-panel";
import { StatGrid } from "@/components/dashboard/stat-grid";
import { SubjectBoard } from "@/components/dashboard/subject-board";
import { TestTracker } from "@/components/dashboard/test-tracker";
import { SectionTitle } from "@/components/ui/section-title";
import { apiFetch } from "@/lib/api";
import type { DashboardData, ProgressStatusValue, StudyTypeValue, SubjectValue, TestTypeValue } from "@/lib/types";

export function DashboardShell({
  userName,
  initialData
}: {
  userName: string;
  initialData: DashboardData;
}) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [isRefreshing, startTransition] = useTransition();

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  async function refreshDashboard() {
    const response = await apiFetch<{ data: DashboardData }>("/api/dashboard");
    startTransition(() => {
      setData(response.data);
    });
  }

  async function runMutation(task: () => Promise<unknown>, successMessage: string) {
    setPending(true);
    setError(null);

    try {
      await task();
      await refreshDashboard();
      setSuccess(successMessage);
    } catch (mutationError) {
      setError(mutationError instanceof Error ? mutationError.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  async function handleLogout() {
    setPending(true);
    try {
      await apiFetch("/api/auth/logout", {
        method: "POST"
      });
      router.push("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  const busy = pending || isRefreshing;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
      <HeaderBar
        userName={userName}
        dateLabel={data.today.dateLabel}
        motivationalGoal={data.today.motivationalGoal}
        countdownDays={data.today.countdownDays}
        countdownLabel={data.today.countdownLabel}
        progressGoalPercent={data.stats.progressGoalPercent}
        onExport={(type) => window.open(`/api/export?type=${type}`, "_blank", "noopener,noreferrer")}
        onLogout={handleLogout}
        busy={busy}
      />

      {error ? <p className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p> : null}
      {success ? <p className="rounded-2xl bg-success/10 px-4 py-3 text-sm text-success">{success}</p> : null}

      <StatGrid stats={data.stats} />

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <DailyPlanCard
          plan={data.today.plan}
          busy={busy}
          onSave={(payload) =>
            runMutation(
              () =>
                apiFetch("/api/daily-plan", {
                  method: "PUT",
                  body: JSON.stringify(payload)
                }),
              "Today's plan has been updated."
            )
          }
        />
        <PomodoroCard
          busy={busy}
          onComplete={(payload) =>
            runMutation(
              () =>
                apiFetch("/api/study-sessions", {
                  method: "POST",
                  body: JSON.stringify(payload)
                }),
              "Study session logged successfully."
            )
          }
        />
      </div>

      <SectionTitle
        eyebrow="Mastery"
        title="Subject management and notes tracker"
        description="Predefined GATE CSE subjects with topic-level lecture completion, notes tracking, PYQ progress, and five revision cycles."
      />
      <SubjectBoard
        subjects={data.subjects}
        busy={busy}
        onSubjectUpdate={(payload) =>
          runMutation(
            () =>
              apiFetch("/api/subjects", {
                method: "PATCH",
                body: JSON.stringify(payload)
              }),
            `${payload.subject} progress updated.`
          )
        }
        onTopicUpdate={(payload) =>
          runMutation(
            () =>
              apiFetch("/api/topics", {
                method: "PATCH",
                body: JSON.stringify(payload)
              }),
            "Topic tracker updated."
          )
        }
        onRevision={(topicId) =>
          runMutation(
            () =>
              apiFetch("/api/revisions", {
                method: "POST",
                body: JSON.stringify({ topicId })
              }),
            "Revision cycle recorded."
          )
        }
      />

      <SectionTitle
        eyebrow="Repetition"
        title="Revision system and alerts"
        description="Spaced repetition reminders and daily preparation alerts keep weak pockets from quietly leaking marks."
      />
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <RevisionPanel
          revisions={data.revisions}
          busy={busy}
          onRevision={(topicId) =>
            runMutation(
              () =>
                apiFetch("/api/revisions", {
                  method: "POST",
                  body: JSON.stringify({ topicId })
                }),
              "Revision cycle recorded."
            )
          }
        />
        <NotificationPanel notifications={data.notifications} />
      </div>

      <SectionTitle
        eyebrow="Performance"
        title="Analytics and test tracking"
        description="Study-hour patterns, subject distribution, mock performance, and weak-area detection in one view."
      />
      <AnalyticsPanel analytics={data.analytics} recentSessions={data.recentSessions} />
      <TestTracker
        tests={data.tests}
        busy={busy}
        onCreateTest={(payload) =>
          runMutation(
            () =>
              apiFetch("/api/tests", {
                method: "POST",
                body: JSON.stringify(payload)
              }),
            "Performance entry saved."
          )
        }
      />
    </main>
  );
}

