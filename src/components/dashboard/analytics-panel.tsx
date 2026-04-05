"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardData } from "@/lib/types";

const COLORS = ["#f97316", "#0ea5e9", "#22c55e", "#facc15", "#ef4444", "#14b8a6", "#8b5cf6"];

export function AnalyticsPanel({
  analytics,
  recentSessions
}: {
  analytics: DashboardData["analytics"];
  recentSessions: DashboardData["recentSessions"];
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Analytics Dashboard</CardTitle>
          <CardDescription>Daily study-hour trend and how your time is distributed across subjects.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 xl:grid-cols-2">
          <div className="h-72 rounded-3xl border border-border bg-background/60 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.dailyStudyHours}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="hours" stroke="#f97316" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="h-72 rounded-3xl border border-border bg-background/60 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analytics.subjectDistribution} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={4}>
                  {analytics.subjectDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Recent Sessions</CardTitle>
          <CardDescription>The latest logged focus blocks from your prep history.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentSessions.map((session) => (
            <div key={session.id} className="rounded-2xl border border-border bg-background/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{session.subjectLabel}</p>
                <Badge tone="accent">{session.durationMinutes} min</Badge>
              </div>
              <p className="mt-2 text-sm">{session.topic}</p>
              <p className="mt-1 text-xs text-foreground/60">
                {session.studyType} on {new Date(session.completedAt).toLocaleString()}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

