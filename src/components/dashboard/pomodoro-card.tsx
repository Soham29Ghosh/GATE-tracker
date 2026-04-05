"use client";

import { Pause, Play, RotateCcw, TimerReset } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { STUDY_TYPE_OPTIONS, SUBJECT_OPTIONS } from "@/lib/client-data";
import type { StudyTypeValue, SubjectValue } from "@/lib/types";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function PomodoroCard({
  onComplete,
  busy
}: {
  onComplete: (payload: {
    subject: SubjectValue;
    topic: string;
    studyType: StudyTypeValue;
    durationMinutes: number;
  }) => Promise<void>;
  busy: boolean;
}) {
  const [mode, setMode] = useState<25 | 50>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [subject, setSubject] = useState<SubjectValue>("OS");
  const [topic, setTopic] = useState("");
  const [studyType, setStudyType] = useState<StudyTypeValue>("LECTURE");
  const [error, setError] = useState<string | null>(null);
  const [lastCompleted, setLastCompleted] = useState<string | null>(null);

  useEffect(() => {
    setIsRunning(false);
    setSecondsLeft(mode * 60);
  }, [mode]);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    if (secondsLeft === 0) {
      setIsRunning(false);

      if (!topic.trim()) {
        setError("Add a topic before the timer completes so the session can be logged.");
        return undefined;
      }

      void onComplete({
        subject,
        topic,
        studyType,
        durationMinutes: mode
      })
        .then(() => {
          setLastCompleted(`${mode}-minute ${studyType.toLowerCase()} session logged.`);
          setTopic("");
          setError(null);
          setSecondsLeft(mode * 60);
        })
        .catch((completionError) => {
          setError(completionError instanceof Error ? completionError.message : "Unable to log the session.");
        });

      return undefined;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => current - 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, mode, onComplete, secondsLeft, studyType, subject, topic]);

  const completionLabel = useMemo(
    () => `${mode} min mode | auto-logs subject, topic, and study type when the timer ends`,
    [mode]
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Pomodoro Study Timer</CardTitle>
            <CardDescription>Pick the session metadata first so completion is captured automatically.</CardDescription>
          </div>
          <Badge tone="accent">{completionLabel}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Select value={subject} onChange={(event) => setSubject(event.target.value as SubjectValue)}>
            {SUBJECT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Topic: Deadlocks, Graphs, Transactions..." />
          <Select value={studyType} onChange={(event) => setStudyType(event.target.value as StudyTypeValue)}>
            {STUDY_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-2">
            <Button variant={mode === 25 ? "primary" : "secondary"} onClick={() => setMode(25)}>
              25 min
            </Button>
            <Button variant={mode === 50 ? "primary" : "secondary"} onClick={() => setMode(50)}>
              50 min
            </Button>
          </div>
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr] xl:items-center">
          <div className="rounded-[2rem] border border-border bg-background/60 p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Focus block</p>
            <p className="mt-4 font-serif text-6xl tracking-tight md:text-7xl">{formatTime(secondsLeft)}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <Button onClick={() => setIsRunning(true)} disabled={isRunning || busy}>
              <Play className="h-4 w-4" />
              Start
            </Button>
            <Button variant="secondary" onClick={() => setIsRunning(false)} disabled={!isRunning}>
              <Pause className="h-4 w-4" />
              Pause
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(mode * 60);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>
        {error ? <p className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p> : null}
        {lastCompleted ? (
          <p className="rounded-2xl bg-success/10 px-4 py-3 text-sm text-success">{lastCompleted}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

