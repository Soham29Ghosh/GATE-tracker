import { Flame, Hourglass, LineChart, Trophy } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const statStyles = [
  { label: "Today", icon: Hourglass },
  { label: "This Week", icon: LineChart },
  { label: "This Month", icon: Trophy },
  { label: "Total", icon: Flame }
];

export function StatGrid({
  stats
}: {
  stats: {
    dailyHours: number;
    weeklyHours: number;
    monthlyHours: number;
    totalHours: number;
    longestStreak: number;
    averageHoursPerDay: number;
    progressGoalPercent: number;
    weeklyConsistency: number;
  };
}) {
  const topStats = [
    `${stats.dailyHours}h`,
    `${stats.weeklyHours}h`,
    `${stats.monthlyHours}h`,
    `${stats.totalHours}h`
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {topStats.map((value, index) => {
          const Icon = statStyles[index].icon;

          return (
            <Card key={statStyles[index].label}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-foreground/65">{statStyles[index].label}</p>
                  <div className="rounded-2xl bg-accent-soft p-2 text-accent dark:bg-accent/10">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-3xl font-semibold">{value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-foreground/65">Longest streak</p>
              <p className="mt-2 text-3xl font-semibold">{stats.longestStreak} days</p>
            </div>
            <div>
              <p className="text-sm text-foreground/65">Average per day</p>
              <p className="mt-2 text-3xl font-semibold">{stats.averageHoursPerDay}h</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground/65">Weekly consistency</span>
              <span className="font-semibold">{stats.weeklyConsistency}%</span>
            </div>
            <Progress value={stats.weeklyConsistency} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

