import { ArrowUpRight, FileText, Mail, NotebookText } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn, truncate } from "@/lib/utils";
import type { RawInput } from "@/lib/types";

type RawInputCardProps = {
  input: RawInput;
  isSelected: boolean;
  hasOutput: boolean;
  onClick: () => void;
};

const sourceIconMap = {
  Email: Mail,
  "Web Form": FileText,
  "Support Portal": NotebookText,
} as const;

export function RawInputCard({ input, isSelected, hasOutput, onClick }: RawInputCardProps) {
  const SourceIcon = sourceIconMap[input.source];

  return (
    <motion.button
      layout
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      onClick={onClick}
      className="w-full text-left"
    >
      <Card
        className={cn(
          "group border-white/8 px-4 py-4 transition-colors",
          isSelected && "border-sky-400/30 bg-sky-400/8 shadow-[0_18px_35px_rgba(25,79,158,0.18)]",
        )}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "rounded-xl border border-white/8 bg-white/4 p-2 text-muted-foreground transition-colors",
                isSelected && "border-sky-400/20 bg-sky-400/10 text-sky-200",
              )}
            >
              <SourceIcon className="h-4 w-4" />
            </div>
            <Badge variant={isSelected ? "blue" : "secondary"}>{input.source}</Badge>
          </div>
          <div className="flex items-center gap-2">
            {hasOutput ? <Badge variant="success">Mapped</Badge> : null}
            <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition group-hover:text-foreground" />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">{input.inputName}</p>
          <p className="text-sm leading-6 text-muted-foreground">{truncate(input.rawMessage, 132)}</p>
        </div>
      </Card>
    </motion.button>
  );
}
