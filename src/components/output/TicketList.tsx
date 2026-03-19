import { Download, Inbox, Loader2, Sparkles, Ticket } from "lucide-react";
import { motion } from "framer-motion";
import { TicketCard } from "@/components/output/TicketCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { NormalizedTicketOutput, PipelinePhase } from "@/lib/types";

type TicketListProps = {
  tickets: NormalizedTicketOutput[];
  phase: PipelinePhase;
  selectedInputId: string | null;
  onOpenDetail: (ticket: NormalizedTicketOutput) => void;
  onExportJson: () => void;
};

function LoadingState() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="rounded-[1.3rem] border border-white/6 bg-white/4 p-4">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-5 w-16 animate-pulse rounded-full bg-white/8" />
            <div className="h-5 w-14 animate-pulse rounded-full bg-white/8" />
          </div>
          <div className="space-y-3">
            <div className="h-5 w-2/3 animate-pulse rounded bg-white/8" />
            <div className="h-4 w-full animate-pulse rounded bg-white/8" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-white/8" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[520px] items-center justify-center p-6">
      <div className="max-w-sm space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/8 bg-white/4 text-muted-foreground">
          <Inbox className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">No generated tickets yet</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            Process the five staged messages to fetch structured ticket output from the local n8n webhook.
          </p>
        </div>
      </div>
    </div>
  );
}

export function TicketList({ tickets, phase, selectedInputId, onOpenDetail, onExportJson }: TicketListProps) {
  const isLoading = phase === "sending" || phase === "processing";

  return (
    <Card className="surface-panel flex min-h-[420px] flex-col overflow-hidden border-white/8">
      <CardHeader className="border-b border-white/6 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="rounded-xl border border-white/8 bg-white/4 p-2 text-muted-foreground">
                <Ticket className="h-4 w-4" />
              </div>
              <CardTitle>Generated Tickets</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">Normalized support issues returned from the webhook response.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={tickets.length > 0 ? "success" : "secondary"}>{tickets.length} visible</Badge>
            <Button size="sm" variant="outline" onClick={onExportJson} disabled={isLoading || tickets.length === 0}>
              <Download className="h-4 w-4" />
              Export JSON
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col p-0">
        <div className="flex items-center justify-between border-b border-white/6 px-5 py-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <span>Structured output</span>
          <span className="flex items-center gap-1.5">
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Click for detail
          </span>
        </div>
        {isLoading ? (
          <LoadingState />
        ) : tickets.length === 0 ? (
          <EmptyState />
        ) : (
          <ScrollArea className="h-[520px] flex-1">
            <div className="space-y-3 p-4">
              {tickets.map((ticket, index) => (
                <motion.div
                  key={`${ticket.id}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.25 }}
                >
                  <TicketCard
                    ticket={ticket}
                    isLinkedToSelection={selectedInputId !== null && ticket.inputId === selectedInputId}
                    onClick={() => onOpenDetail(ticket)}
                  />
                </motion.div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
