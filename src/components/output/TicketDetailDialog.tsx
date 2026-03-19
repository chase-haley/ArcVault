import { Code2, FileJson2, ShieldAlert, Sparkles, Target, Tags } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { NormalizedTicketOutput } from "@/lib/types";
import { formatConfidence, titleFromKey } from "@/lib/utils";

type TicketDetailDialogProps = {
  ticket: NormalizedTicketOutput | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function getEntityRows(ticket: NormalizedTicketOutput) {
  return Object.entries(ticket.entities).flatMap(([key, value]) => {
    if (Array.isArray(value)) {
      return value.map((item) => ({ key, value: item }));
    }

    return [{ key, value: value ?? "Unknown" }];
  });
}

export function TicketDetailDialog({ ticket, open, onOpenChange }: TicketDetailDialogProps) {
  if (!ticket) {
    return null;
  }

  const entityRows = getEntityRows(ticket);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="blue">{ticket.category}</Badge>
            <Badge variant="secondary">{ticket.priority}</Badge>
            <Badge variant="secondary">{ticket.id}</Badge>
          </div>
          <DialogTitle>{ticket.core_issue}</DialogTitle>
          <DialogDescription>
            Full structured ticket payload returned by the webhook, normalized for rendering.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[72vh] px-6 pb-6">
          <div className="space-y-4">
            <Card className="border-white/8">
              <CardContent className="pt-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-white/6 bg-black/16 p-4">
                    <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                      <Tags className="h-4 w-4 text-muted-foreground" />
                      Intake summary
                    </div>
                    <div className="space-y-3 text-sm text-muted-foreground">
                      <p>
                        <span className="text-foreground">Input:</span> {ticket.inputName}
                      </p>
                      <p>
                        <span className="text-foreground">Summary:</span> {ticket.summary}
                      </p>
                      <p>
                        <span className="text-foreground">Urgency signal:</span> {ticket.urgency_signal ?? "Unknown"}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/6 bg-black/16 p-4">
                    <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      Routing
                    </div>
                    <div className="space-y-3 text-sm text-muted-foreground">
                      <p>
                        <span className="text-foreground">Destination queue:</span> {ticket.destination_queue}
                      </p>
                      <p>
                        <span className="text-foreground">Escalation:</span> {ticket.escalation}
                      </p>
                      <p>
                        <span className="text-foreground">Confidence:</span> {formatConfidence(ticket.confidence)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/8">
              <CardContent className="space-y-4 pt-5">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Sparkles className="h-4 w-4 text-muted-foreground" />
                  Extracted entities
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {entityRows.map((row, index) => (
                    <div key={`${row.key}-${index}`} className="rounded-2xl border border-white/6 bg-black/16 p-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{titleFromKey(row.key)}</p>
                      <p className="mt-2 text-sm text-foreground">{row.value || "Unknown"}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/8">
              <CardContent className="space-y-4 pt-5">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                  Raw structured payload
                </div>
                <Separator />
                <details className="rounded-2xl border border-white/6 bg-black/16 p-4">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-foreground">
                    <FileJson2 className="h-4 w-4 text-muted-foreground" />
                    Expand raw JSON
                  </summary>
                  <div className="mt-4 rounded-2xl border border-white/6 bg-black/28 p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      <Code2 className="h-3.5 w-3.5" />
                      Webhook response object
                    </div>
                    <pre className="overflow-x-auto text-xs leading-6 text-sky-100">
                      {JSON.stringify(ticket.rawPayload, null, 2)}
                    </pre>
                  </div>
                </details>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
