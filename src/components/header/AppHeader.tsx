import { Loader2, Play, RefreshCcw, Sparkles, Webhook } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PipelinePhase } from "@/lib/types";

type AppHeaderProps = {
  phase: PipelinePhase;
  inputCount: number;
  outputCount: number;
  isBusy: boolean;
  onProcessAll: () => void;
  onReset: () => void;
};

const phaseLabelMap: Record<PipelinePhase, string> = {
  idle: "Ready",
  sending: "Sending",
  processing: "Processing",
  complete: "Complete",
  error: "Attention",
};

export function AppHeader({ phase, inputCount, outputCount, isBusy, onProcessAll, onReset }: AppHeaderProps) {
  return (
    <header className="surface-panel mb-6 rounded-[1.8rem] border border-white/8 px-5 py-5 sm:px-6 lg:px-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue" className="gap-1.5">
              <Webhook className="h-3.5 w-3.5" />
              AI support intake
            </Badge>
            <Badge variant="secondary">{phaseLabelMap[phase]}</Badge>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                ArcVault Intake Demo
              </h1>
              <motion.div
                animate={isBusy ? { opacity: [0.55, 1, 0.55] } : { opacity: 1 }}
                transition={isBusy ? { duration: 1.4, repeat: Number.POSITIVE_INFINITY } : { duration: 0.2 }}
                className="hidden rounded-full border border-sky-400/20 bg-sky-400/10 px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-sky-200 sm:inline-flex"
              >
                Live local webhook
              </motion.div>
            </div>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
              Raw support signals move from local mock inputs through an n8n webhook, then return as structured
              tickets ready for triage and routing.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:items-end">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <span>{inputCount} incoming</span>
            <span className="h-1 w-1 rounded-full bg-white/18" />
            <span>{outputCount} generated</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={onProcessAll} disabled={isBusy}>
              {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              {isBusy ? "Processing" : "Process All"}
            </Button>
            <Button size="lg" variant="outline" onClick={onReset} disabled={isBusy && outputCount === 0}>
              <RefreshCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            Built for local demo recording with a single webhook round-trip.
          </div>
        </div>
      </div>
    </header>
  );
}
