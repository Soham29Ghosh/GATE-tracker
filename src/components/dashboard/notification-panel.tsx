import { AlertCircle, BellRing, CircleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardData } from "@/lib/types";

const toneMap = {
  info: { icon: BellRing, badge: "accent" as const },
  warning: { icon: AlertCircle, badge: "warning" as const },
  danger: { icon: CircleAlert, badge: "danger" as const }
};

export function NotificationPanel({
  notifications
}: {
  notifications: DashboardData["notifications"];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Daily nudges for incomplete tasks, revision due dates, and low study volume.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {notifications.length === 0 ? (
          <p className="rounded-2xl bg-success/10 px-4 py-4 text-sm text-success">No alerts right now. The prep system is in rhythm.</p>
        ) : (
          notifications.map((notification) => {
            const Icon = toneMap[notification.severity].icon;

            return (
              <div key={notification.id} className="flex gap-3 rounded-2xl border border-border bg-background/60 p-4">
                <div className="rounded-2xl bg-accent-soft p-3 text-accent dark:bg-accent/10">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{notification.title}</p>
                    <Badge tone={toneMap[notification.severity].badge}>{notification.severity}</Badge>
                  </div>
                  <p className="text-sm text-foreground/70">{notification.message}</p>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

