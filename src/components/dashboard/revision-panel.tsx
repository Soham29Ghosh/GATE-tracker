"use client";

import { CalendarClock, RefreshCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardData } from "@/lib/types";

export function RevisionPanel({
  revisions,
  onRevision,
  busy
}: {
  revisions: DashboardData["revisions"];
  onRevision: (topicId: string) => Promise<void>;
  busy: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Revision Reminders</CardTitle>
          <CardDescription>Topics that are due now based on your spaced repetition cycles.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {revisions.due.length === 0 ? (
            <p className="rounded-2xl bg-success/10 px-4 py-4 text-sm text-success">Nothing overdue right now. Keep the cycle alive.</p>
          ) : (
            revisions.due.map((item) => (
              <div key={item.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{item.subjectLabel}</p>
                    <Badge tone="warning">{item.overdueDays} day{item.overdueDays === 1 ? "" : "s"} overdue</Badge>
                  </div>
                  <p className="text-sm text-foreground/70">{item.topic}</p>
                </div>
                <Button size="sm" onClick={() => onRevision(item.id)} disabled={busy}>
                  <RefreshCcw className="h-4 w-4" />
                  Revise now
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Cycles</CardTitle>
          <CardDescription>What is approaching next so tomorrow&apos;s plan stays predictable.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {revisions.upcoming.length === 0 ? (
            <p className="rounded-2xl bg-muted px-4 py-4 text-sm text-foreground/70">No upcoming reminders in the next 7 days yet.</p>
          ) : (
            revisions.upcoming.map((item) => (
              <div key={item.id} className="rounded-2xl border border-border bg-background/60 p-4">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-accent" />
                  <p className="font-semibold">{item.subjectLabel}</p>
                </div>
                <p className="mt-2 text-sm">{item.topic}</p>
                <p className="mt-1 text-xs text-foreground/60">Due on {new Date(item.nextRevisionAt).toLocaleDateString()}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
