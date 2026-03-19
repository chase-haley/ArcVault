import { Inbox, ScanText } from "lucide-react";
import { motion } from "framer-motion";
import { RawInputCard } from "@/components/raw/RawInputCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { NormalizedTicketOutput, RawInput } from "@/lib/types";

type RawInputListProps = {
  inputs: RawInput[];
  outputs: NormalizedTicketOutput[];
  selectedInputId: string | null;
  onSelectInput: (input: RawInput) => void;
  onOpenDetail: (input: RawInput) => void;
};

export function RawInputList({
  inputs,
  outputs,
  selectedInputId,
  onSelectInput,
  onOpenDetail,
}: RawInputListProps) {
  return (
    <Card className="surface-panel flex min-h-[420px] flex-col overflow-hidden border-white/8">
      <CardHeader className="border-b border-white/6 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="rounded-xl border border-white/8 bg-white/4 p-2 text-muted-foreground">
                <Inbox className="h-4 w-4" />
              </div>
              <CardTitle>Incoming Messages</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">Five staged support signals, ready to batch into the webhook.</p>
          </div>
          <Badge variant="secondary">{inputs.length} loaded</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col p-0">
        <div className="flex items-center justify-between border-b border-white/6 px-5 py-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <span>Local mock data</span>
          <span className="flex items-center gap-1.5">
            <ScanText className="h-3.5 w-3.5" />
            Click for detail
          </span>
        </div>
        <ScrollArea className="h-[520px] flex-1">
          <div className="space-y-3 p-4">
            {inputs.map((input, index) => (
              <motion.div
                key={input.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.24 }}
              >
                <RawInputCard
                  input={input}
                  isSelected={input.id === selectedInputId}
                  hasOutput={outputs.some((output) => output.inputId === input.id)}
                  onClick={() => {
                    onSelectInput(input);
                    onOpenDetail(input);
                  }}
                />
              </motion.div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
