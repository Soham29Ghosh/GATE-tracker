"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { DashboardData } from "@/lib/types";

type PlanItem = DashboardData["today"]["plan"]["items"][number];

export function DailyPlanCard({
  plan,
  onSave,
  busy
}: {
  plan: DashboardData["today"]["plan"];
  onSave: (payload: { notes: string | null; items: PlanItem[] }) => Promise<void>;
  busy: boolean;
}) {
  const [items, setItems] = useState(plan.items);
  const [notes, setNotes] = useState(plan.notes ?? "");
  const [customTask, setCustomTask] = useState("");

  useEffect(() => {
    setItems(plan.items);
    setNotes(plan.notes ?? "");
  }, [plan]);

  function toggleItem(targetId: string) {
    setItems((current) =>
      current.map((item) => (item.id === targetId ? { ...item, completed: !item.completed } : item))
    );
  }

  function addCustomTask() {
    const trimmed = customTask.trim();

    if (!trimmed) {
      return;
    }

    setItems((current) => [
      ...current,
      {
        id: `custom-${Date.now()}`,
        title: trimmed,
        kind: "CUSTOM",
        completed: false,
        sortOrder: current.length
      }
    ]);
    setCustomTask("");
  }

  function removeTask(targetId: string) {
    setItems((current) =>
      current
        .filter((item) => item.id !== targetId)
        .map((item, index) => ({
          ...item,
          sortOrder: index
        }))
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Today&apos;s Plan</CardTitle>
            <CardDescription>Set the night-before plan, then spend the day executing without friction.</CardDescription>
          </div>
          <Badge tone="accent">{items.filter((item) => item.completed).length}/{items.length} complete</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-3">
          {items.map((item) => (
            <label
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => toggleItem(item.id)}
                  className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
                />
                <span className={item.completed ? "text-foreground/45 line-through" : ""}>{item.title}</span>
              </div>
              {item.kind === "CUSTOM" ? (
                <button
                  className="rounded-full p-2 text-foreground/45 transition hover:bg-muted hover:text-danger"
                  onClick={() => removeTask(item.id)}
                  type="button"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </label>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={customTask}
            onChange={(event) => setCustomTask(event.target.value)}
            placeholder="Add a custom task for today's plan"
          />
          <Button variant="secondary" onClick={addCustomTask}>
            <Plus className="h-4 w-4" />
            Add task
          </Button>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Night-before plan notes</p>
          <Textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Write the three most important things that must happen today."
          />
        </div>
        <Button onClick={() => onSave({ notes, items })} disabled={busy}>
          Save today&apos;s plan
        </Button>
      </CardContent>
    </Card>
  );
}
