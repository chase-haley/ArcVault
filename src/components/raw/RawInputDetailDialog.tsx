import { FileText, Mail, NotebookText } from "lucide-react";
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
import type { RawInput } from "@/lib/types";

type RawInputDetailDialogProps = {
  input: RawInput | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const sourceIconMap = {
  Email: Mail,
  "Web Form": FileText,
  "Support Portal": NotebookText,
} as const;

export function RawInputDetailDialog({ input, open, onOpenChange }: RawInputDetailDialogProps) {
  if (!input) {
    return null;
  }

  const SourceIcon = sourceIconMap[input.source];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="mb-3 flex items-center gap-2">
            <Badge variant="blue" className="gap-1.5">
              <SourceIcon className="h-3.5 w-3.5" />
              {input.source}
            </Badge>
            <Badge variant="secondary">{input.id}</Badge>
          </div>
          <DialogTitle>{input.inputName}</DialogTitle>
          <DialogDescription>Full raw message payload staged in the local demo app.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] px-6 pb-6">
          <Card className="border-white/8">
            <CardContent className="space-y-4 pt-5">
              <div className="rounded-2xl border border-white/6 bg-black/18 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Message body</p>
                <p className="mt-3 text-sm leading-7 text-foreground">{input.rawMessage}</p>
              </div>
            </CardContent>
          </Card>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
