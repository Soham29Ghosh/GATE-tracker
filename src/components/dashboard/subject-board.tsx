"use client";

import { RefreshCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { STATUS_OPTIONS } from "@/lib/client-data";
import type { DashboardData, ProgressStatusValue, SubjectValue } from "@/lib/types";

function getTone(status: ProgressStatusValue) {
  if (status === "STRONG") {
    return "success";
  }

  if (status === "WEAK") {
    return "danger";
  }

  if (status === "REVISION_NEEDED") {
    return "warning";
  }

  if (status === "IN_PROGRESS") {
    return "accent";
  }

  return "default";
}

export function SubjectBoard({
  subjects,
  onSubjectUpdate,
  onTopicUpdate,
  onRevision,
  busy
}: {
  subjects: DashboardData["subjects"];
  onSubjectUpdate: (payload: { subject: SubjectValue; syllabusCompletion: number; status: ProgressStatusValue }) => Promise<void>;
  onTopicUpdate: (payload: {
    topicId: string;
    lectureCompleted?: boolean;
    notesCreated?: boolean;
    notesRevised?: boolean;
    pyqCompletion?: number;
    status?: ProgressStatusValue;
  }) => Promise<void>;
  onRevision: (topicId: string) => Promise<void>;
  busy: boolean;
}) {
  return (
    <div className="space-y-4">
      {subjects.map((subject) => (
        <Card key={subject.id}>
          <CardHeader>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <CardTitle>{subject.label}</CardTitle>
                  <Badge tone={getTone(subject.status)}>{subject.statusLabel}</Badge>
                  {subject.dueTopicsCount > 0 ? <Badge tone="warning">{subject.dueTopicsCount} due topics</Badge> : null}
                </div>
                <CardDescription>
                  Topic-level lecture, notes, revision cycles, PYQs, and confidence tags for {subject.label}.
                </CardDescription>
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                <label className="space-y-2 text-sm">
                  <span className="block font-medium">Syllabus completion: {subject.syllabusCompletion}%</span>
                  <input
                    className="w-full accent-accent"
                    type="range"
                    min={0}
                    max={100}
                    value={subject.syllabusCompletion}
                    onChange={(event) =>
                      void onSubjectUpdate({
                        subject: subject.subject,
                        syllabusCompletion: Number(event.target.value),
                        status: subject.status
                      })
                    }
                  />
                </label>
                <div className="space-y-2">
                  <span className="block text-sm font-medium">Status</span>
                  <Select
                    value={subject.status}
                    onChange={(event) =>
                      void onSubjectUpdate({
                        subject: subject.subject,
                        syllabusCompletion: subject.syllabusCompletion,
                        status: event.target.value as ProgressStatusValue
                      })
                    }
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-border bg-background/60 p-4">
                <p className="text-sm text-foreground/65">Lecture completion</p>
                <p className="mt-2 text-2xl font-semibold">{subject.lectureCompletion}%</p>
                <Progress value={subject.lectureCompletion} />
              </div>
              <div className="rounded-2xl border border-border bg-background/60 p-4">
                <p className="text-sm text-foreground/65">PYQ completion</p>
                <p className="mt-2 text-2xl font-semibold">{subject.pyqCompletion}%</p>
                <Progress value={subject.pyqCompletion} />
              </div>
              <div className="rounded-2xl border border-border bg-background/60 p-4">
                <p className="text-sm text-foreground/65">Revision cycles</p>
                <p className="mt-2 text-2xl font-semibold">{subject.revisionCyclesCompleted}/5</p>
                <Progress value={(subject.revisionCyclesCompleted / 5) * 100} />
              </div>
              <div className="rounded-2xl border border-border bg-background/60 p-4">
                <p className="text-sm text-foreground/65">Weakness score</p>
                <p className="mt-2 text-2xl font-semibold">{subject.weaknessScore.toFixed(0)}/100</p>
                <Progress value={subject.weaknessScore} />
              </div>
            </div>
            <div className="space-y-3">
              <div className="hidden grid-cols-[1.4fr_repeat(5,minmax(0,1fr))] gap-3 rounded-2xl bg-muted px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-foreground/60 lg:grid">
                <span>Topic</span>
                <span>Lecture</span>
                <span>Notes</span>
                <span>Revision</span>
                <span>PYQs</span>
                <span>Status</span>
              </div>
              {subject.topics.map((topic) => (
                <div
                  key={topic.id}
                  className="grid gap-4 rounded-2xl border border-border bg-background/55 px-4 py-4 lg:grid-cols-[1.4fr_repeat(5,minmax(0,1fr))] lg:items-center"
                >
                  <div className="space-y-1">
                    <p className="font-semibold">{topic.topic}</p>
                    <p className="text-xs text-foreground/55">
                      Last revision {topic.lastRevisionAt ? new Date(topic.lastRevisionAt).toLocaleDateString() : "not yet logged"}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={topic.lectureCompleted}
                      onChange={(event) =>
                        void onTopicUpdate({
                          topicId: topic.id,
                          lectureCompleted: event.target.checked
                        })
                      }
                    />
                    Done
                  </label>
                  <div className="space-y-2 text-sm">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={topic.notesCreated}
                        onChange={(event) =>
                          void onTopicUpdate({
                            topicId: topic.id,
                            notesCreated: event.target.checked
                          })
                        }
                      />
                      Created
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={topic.notesRevised}
                        onChange={(event) =>
                          void onTopicUpdate({
                            topicId: topic.id,
                            notesRevised: event.target.checked
                          })
                        }
                      />
                      Revised
                    </label>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Badge tone={topic.revisionCount >= 5 ? "success" : "accent"}>{topic.revisionCount}/5 cycles</Badge>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onRevision(topic.id)}
                      disabled={busy || topic.revisionCount >= 5}
                    >
                      <RefreshCcw className="h-4 w-4" />
                      Log revision
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">{topic.pyqCompletion}% solved</p>
                    <input
                      className="w-full accent-accent"
                      type="range"
                      min={0}
                      max={100}
                      value={topic.pyqCompletion}
                      onChange={(event) =>
                        void onTopicUpdate({
                          topicId: topic.id,
                          pyqCompletion: Number(event.target.value)
                        })
                      }
                    />
                  </div>
                  <Select
                    value={topic.status}
                    onChange={(event) =>
                      void onTopicUpdate({
                        topicId: topic.id,
                        status: event.target.value as ProgressStatusValue
                      })
                    }
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

