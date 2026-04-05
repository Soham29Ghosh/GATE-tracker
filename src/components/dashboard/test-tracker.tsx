"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TEST_TYPE_OPTIONS, SUBJECT_OPTIONS } from "@/lib/client-data";
import { toInputDate } from "@/lib/date";
import type { DashboardData, SubjectValue, TestTypeValue } from "@/lib/types";

export function TestTracker({
  tests,
  onCreateTest,
  busy
}: {
  tests: DashboardData["tests"];
  onCreateTest: (payload: {
    subject: SubjectValue;
    topic: string | null;
    testType: TestTypeValue;
    score: number;
    maxScore: number;
    testDate: string;
  }) => Promise<void>;
  busy: boolean;
}) {
  const [subject, setSubject] = useState<SubjectValue>("OS");
  const [topic, setTopic] = useState("");
  const [testType, setTestType] = useState<TestTypeValue>("WEEKLY_QUIZ");
  const [score, setScore] = useState("0");
  const [maxScore, setMaxScore] = useState("100");
  const [testDate, setTestDate] = useState(toInputDate());

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onCreateTest({
      subject,
      topic: topic.trim() || null,
      testType,
      score: Number(score),
      maxScore: Number(maxScore),
      testDate: new Date(`${testDate}T10:00:00+05:30`).toISOString()
    });

    setTopic("");
    setScore("0");
    setMaxScore("100");
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Test & Performance Tracking</CardTitle>
          <CardDescription>Log weekly quizzes, subject tests, and mock tests with accuracy-based weak area detection.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
            <Select value={subject} onChange={(event) => setSubject(event.target.value as SubjectValue)}>
              {SUBJECT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Optional topic tag" />
            <Select value={testType} onChange={(event) => setTestType(event.target.value as TestTypeValue)}>
              {TEST_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input type="date" value={testDate} onChange={(event) => setTestDate(event.target.value)} />
            <Input type="number" min={0} value={score} onChange={(event) => setScore(event.target.value)} placeholder="Score" />
            <Input type="number" min={1} value={maxScore} onChange={(event) => setMaxScore(event.target.value)} placeholder="Max score" />
            <Button className="md:col-span-2" type="submit" disabled={busy}>
              Save performance entry
            </Button>
          </form>
          <div className="space-y-3">
            {tests.results.slice(0, 6).map((result) => (
              <div key={result.id} className="rounded-2xl border border-border bg-background/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{result.subjectLabel}</p>
                    <p className="text-sm text-foreground/65">{result.topic ?? "Overall subject performance"}</p>
                  </div>
                  <Badge tone={result.accuracy >= 70 ? "success" : "danger"}>{result.accuracy}% accuracy</Badge>
                </div>
                <p className="mt-2 text-xs text-foreground/60">
                  {result.testType} | {result.score}/{result.maxScore} | {new Date(result.testDate).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Weak Areas</CardTitle>
          <CardDescription>Lowest-accuracy pockets based on recent logged assessments.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {tests.weakAreas.length === 0 ? (
            <p className="rounded-2xl bg-success/10 px-4 py-4 text-sm text-success">No weak pockets detected from the current test data.</p>
          ) : (
            tests.weakAreas.map((area) => (
              <div key={area.key} className="rounded-2xl border border-border bg-background/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{area.subjectLabel}</p>
                    <p className="text-sm text-foreground/65">{area.topic ?? "Overall subject performance"}</p>
                  </div>
                  <Badge tone="danger">{area.averageAccuracy}%</Badge>
                </div>
                <p className="mt-2 text-xs text-foreground/60">{area.attempts} tracked assessments</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

