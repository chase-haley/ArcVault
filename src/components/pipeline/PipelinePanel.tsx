import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CircleAlert,
  GitBranchPlus,
  LoaderCircle,
  Sparkles,
  Tags,
  TicketCheck,
  Waypoints,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { PipelinePhase } from "@/lib/types";
import { cn } from "@/lib/utils";

type PipelinePanelProps = {
  phase: PipelinePhase;
  inputCount: number;
  outputCount: number;
  errorMessage: string | null;
};

const steps = [
  { key: "intake", label: "Intake", description: "5 local messages loaded into the client.", icon: LoaderCircle },
  { key: "classification", label: "Classification", description: "Intent, category, and priority are inferred.", icon: Tags },
  { key: "enrichment", label: "Enrichment", description: "Entities and urgency clues are extracted.", icon: Sparkles },
  { key: "routing", label: "Routing", description: "Queues and escalation paths are assigned.", icon: Waypoints },
  { key: "ticket-output", label: "Ticket Output", description: "Structured issue cards return to the console.", icon: TicketCheck },
] as const;

function getStatusText(phase: PipelinePhase, inputCount: number, outputCount: number) {
  switch (phase) {
    case "idle":
      return `${inputCount} inputs are staged locally and ready to send.`;
    case "sending":
      return `Sending ${inputCount} raw messages to the n8n webhook.`;
    case "processing":
      return "Webhook accepted the batch. Structured triage data is being assembled.";
    case "complete":
      return `${outputCount} structured tickets returned successfully.`;
    case "error":
      return "The webhook call failed. Review the error and retry.";
  }
}

function getProgressValue(phase: PipelinePhase, activeIndex: number) {
  switch (phase) {
    case "idle":
      return 20;
    case "sending":
      return 32;
    case "processing":
      return 48 + activeIndex * 11;
    case "complete":
      return 100;
    case "error":
      return 38;
  }
}

export function PipelinePanel({ phase, inputCount, outputCount, errorMessage }: PipelinePanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (phase !== "sending" && phase !== "processing") {
      setActiveIndex(phase === "complete" ? steps.length - 1 : 0);
      return;
    }

    setActiveIndex(phase === "sending" ? 1 : 2);

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) => {
        if (phase === "sending") {
          return currentIndex >= 2 ? 1 : currentIndex + 1;
        }

        return currentIndex >= steps.length - 1 ? 2 : currentIndex + 1;
      });
    }, 850);

    return () => window.clearInterval(intervalId);
  }, [phase]);

  const progressValue = useMemo(() => getProgressValue(phase, activeIndex), [phase, activeIndex]);
  const statusText = getStatusText(phase, inputCount, outputCount);

  return (
    <Card className="surface-panel data-grid flex min-h-[420px] flex-col overflow-hidden border-white/8">
      <CardHeader className="border-b border-white/6 pb-4">
        <div className="mb-2 flex items-center gap-2">
          <div className="rounded-xl border border-white/8 bg-white/4 p-2 text-muted-foreground">
            <GitBranchPlus className="h-4 w-4" />
          </div>
          <CardTitle>Pipeline</CardTitle>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-sm leading-6 text-muted-foreground">{statusText}</p>
          <Badge
            variant={
              phase === "error" ? "destructive" : phase === "complete" ? "success" : phase === "idle" ? "secondary" : "blue"
            }
          >
            {phase}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5 pt-5">
        <div className="rounded-2xl border border-white/6 bg-black/12 p-4">
          <div className="mb-3 flex items-center justify-between gap-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <span>Pipeline activity</span>
            <span>{Math.round(progressValue)}%</span>
          </div>
          <Progress value={progressValue} />
          <AnimatePresence mode="wait">
            <motion.p
              key={phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mt-3 text-sm text-foreground"
            >
              {phase === "error" && errorMessage ? errorMessage : statusText}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="space-y-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isComplete = phase === "complete" || (phase !== "idle" && index < activeIndex);
            const isActive = phase !== "idle" && phase !== "complete" && phase !== "error" && index === activeIndex;
            const isPending = !isComplete && !isActive;

            return (
              <div key={step.key} className="relative">
                {index < steps.length - 1 ? (
                  <div className="pointer-events-none absolute left-[21px] top-12 h-[calc(100%-20px)] w-px bg-white/8">
                    {isActive || (phase === "processing" && index < activeIndex) ? (
                      <motion.div
                        className="h-16 w-px bg-[linear-gradient(180deg,rgba(137,184,255,0),rgba(137,184,255,0.95),rgba(123,214,170,0))]"
                        animate={{ y: ["-20%", "120%"] }}
                        transition={{ duration: 1.35, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                      />
                    ) : null}
                  </div>
                ) : null}

                <motion.div
                  animate={isActive ? { scale: [1, 1.015, 1] } : { scale: 1 }}
                  transition={isActive ? { duration: 1.2, repeat: Number.POSITIVE_INFINITY } : { duration: 0.2 }}
                  className={cn(
                    "relative rounded-2xl border p-4 backdrop-blur-sm transition-all",
                    isComplete && "border-emerald-500/18 bg-emerald-500/8",
                    isActive && "border-sky-400/24 bg-sky-400/8 shadow-[0_18px_36px_rgba(32,85,182,0.16)]",
                    isPending && "border-white/6 bg-white/4",
                    phase === "error" && index >= activeIndex && "border-rose-500/18 bg-rose-500/8",
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border",
                        isComplete && "border-emerald-400/20 bg-emerald-400/12 text-emerald-200",
                        isActive && "border-sky-400/25 bg-sky-400/12 text-sky-200",
                        isPending && "border-white/8 bg-white/5 text-muted-foreground",
                        phase === "error" && index >= activeIndex && "border-rose-400/25 bg-rose-400/12 text-rose-200",
                      )}
                    >
                      {phase === "error" && index >= activeIndex ? (
                        <CircleAlert className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-foreground">{step.label}</p>
                          <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.description}</p>
                        </div>
                        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                          <span>
                            {phase === "error" && index >= activeIndex
                              ? "Error"
                              : isComplete
                                ? "Complete"
                                : isActive
                                  ? "Active"
                                  : "Pending"}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>

        <Separator />

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/6 bg-black/12 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Payload</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{inputCount}</p>
            <p className="mt-1 text-sm text-muted-foreground">Raw inputs sent in a single JSON array</p>
          </div>
          <div className="rounded-2xl border border-white/6 bg-black/12 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Output</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{outputCount}</p>
            <p className="mt-1 text-sm text-muted-foreground">Normalized ticket objects rendered in the console</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
