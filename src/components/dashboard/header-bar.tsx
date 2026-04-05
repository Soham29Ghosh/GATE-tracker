"use client";

import { Download, LogOut, Target } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function HeaderBar({
  userName,
  dateLabel,
  motivationalGoal,
  countdownDays,
  countdownLabel,
  progressGoalPercent,
  onExport,
  onLogout,
  busy
}: {
  userName: string;
  dateLabel: string;
  motivationalGoal: string;
  countdownDays: number;
  countdownLabel: string;
  progressGoalPercent: number;
  onExport: (type: "all" | "sessions" | "tests") => void;
  onLogout: () => void;
  busy: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.8fr_1fr]">
      <Card className="overflow-hidden">
        <CardContent className="space-y-6 p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-3">
              <Badge tone="accent">Serious GATE CSE prep</Badge>
              <div className="space-y-2">
                <h1 className="font-serif text-4xl tracking-tight md:text-5xl">GATE Prep Tracker</h1>
                <p className="text-sm text-foreground/70">{dateLabel}</p>
                <p className="max-w-2xl text-base text-foreground/80">
                  {userName}, keep the day brutally simple and relentlessly consistent. Every good rank is built by days that look exactly like today.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <ThemeToggle />
              <Button variant="secondary" size="sm" onClick={() => onExport("all")}>
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button variant="ghost" size="sm" onClick={onLogout} disabled={busy}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-3xl bg-accent-soft p-5 dark:bg-accent/10">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-accent/15 p-3 text-accent">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Motivational goal</p>
                  <p className="mt-1 text-lg font-semibold">{motivationalGoal}</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 rounded-3xl border border-border/80 bg-background/60 p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Master plan</p>
                  <p className="mt-2 text-3xl font-semibold">{countdownDays}</p>
                </div>
                <Badge tone="warning">{countdownLabel}</Badge>
              </div>
              <Progress value={progressGoalPercent} marker={`${progressGoalPercent.toFixed(1)}% of the 1200-hour mission completed`} />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-3 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Quick exports</p>
          <Button className="w-full justify-start" variant="secondary" onClick={() => onExport("sessions")}>
            <Download className="h-4 w-4" />
            Session log CSV
          </Button>
          <Button className="w-full justify-start" variant="secondary" onClick={() => onExport("tests")}>
            <Download className="h-4 w-4" />
            Test report CSV
          </Button>
          <p className="rounded-3xl bg-muted px-4 py-3 text-sm text-foreground/70">
            Exporting lets you review trends outside the app or keep an offline prep archive.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

