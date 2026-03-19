import { ArrowUpRight, Link2, ShieldAlert, Sparkles, Target } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { NormalizedTicketOutput } from "@/lib/types";
import { cn, formatConfidence, titleFromKey, truncate } from "@/lib/utils";

type TicketCardProps = {
  ticket: NormalizedTicketOutput;
  isLinkedToSelection: boolean;
  onClick: () => void;
};

function getPriorityVariant(priority: string) {
  const normalizedPriority = priority.toLowerCase();
  if (normalizedPriority.includes("urgent") || normalizedPriority.includes("high") || normalizedPriority.includes("p1")) {
    return "destructive" as const;
  }

  if (normalizedPriority.includes("medium") || normalizedPriority.includes("normal")) {
    return "warning" as const;
  }

  if (normalizedPriority.includes("low")) {
    return "secondary" as const;
  }

  return "default" as const;
}

function getVisibleEntities(ticket: NormalizedTicketOutput) {
  return Object.entries(ticket.entities).flatMap(([key, value]) => {
    if (Array.isArray(value)) {
      return value.map((item) => ({ key, value: item }));
    }

    return value ? [{ key, value }] : [];
  });
}

export function TicketCard({ ticket, isLinkedToSelection, onClick }: TicketCardProps) {
  const visibleEntities = getVisibleEntities(ticket).slice(0, 3);

  return (
    <motion.button whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 320, damping: 28 }} onClick={onClick} className="w-full text-left">
      <Card
        className={cn(
          "border-white/8 px-4 py-4 transition-all",
          isLinkedToSelection && "border-sky-400/24 bg-sky-400/8 shadow-[0_18px_35px_rgba(25,79,158,0.16)]",
        )}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">{ticket.category}</Badge>
            <Badge variant={getPriorityVariant(ticket.priority)}>{ticket.priority}</Badge>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground/70" />
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Core issue</p>
            <h3 className="text-base font-semibold leading-6 text-foreground">{ticket.core_issue}</h3>
          </div>

          <p className="text-sm leading-6 text-muted-foreground">{truncate(ticket.summary, 170)}</p>

          <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground/80" />
              <span>Queue: {ticket.destination_queue}</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-muted-foreground/80" />
              <span>Escalation: {ticket.escalation}</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-muted-foreground/80" />
              <span>Confidence: {formatConfidence(ticket.confidence)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-muted-foreground/80" />
              <span>From: {ticket.inputName}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Extracted entities</p>
            <div className="flex flex-wrap gap-2">
              {visibleEntities.length > 0 ? (
                visibleEntities.map((entity, index) => (
                  <Badge key={`${entity.key}-${entity.value}-${index}`} variant="secondary" className="normal-case tracking-normal">
                    {titleFromKey(entity.key)}: {entity.value}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">No extracted entities returned.</span>
              )}
            </div>
          </div>
        </div>
      </Card>
    </motion.button>
  );
}
