import { useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AppHeader } from "@/components/header/AppHeader";
import { PipelinePanel } from "@/components/pipeline/PipelinePanel";
import { RawInputDetailDialog } from "@/components/raw/RawInputDetailDialog";
import { RawInputList } from "@/components/raw/RawInputList";
import { TicketDetailDialog } from "@/components/output/TicketDetailDialog";
import { TicketList } from "@/components/output/TicketList";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { mockInputs } from "@/data/mockInputs";
import { processRawInputs } from "@/lib/api";
import type { NormalizedTicketOutput, PipelinePhase, RawInput } from "@/lib/types";

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Something went wrong while contacting the webhook.";
}

function buildExportFilename() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  return `arcvault-webhook-output-${timestamp}.json`;
}

function exportWebhookJson(outputs: NormalizedTicketOutput[]) {
  const json = JSON.stringify(
    outputs.map((output) => output.rawPayload),
    null,
    2,
  );
  const blob = new Blob([json], { type: "application/json" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = buildExportFilename();
  document.body.append(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default function App() {
  const [phase, setPhase] = useState<PipelinePhase>("idle");
  const [outputs, setOutputs] = useState<NormalizedTicketOutput[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedInput, setSelectedInput] = useState<RawInput | null>(mockInputs[0] ?? null);
  const [selectedTicket, setSelectedTicket] = useState<NormalizedTicketOutput | null>(null);
  const [inputDialogOpen, setInputDialogOpen] = useState(false);
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);
  const processingTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (processingTimeoutRef.current !== null) {
        window.clearTimeout(processingTimeoutRef.current);
      }
    };
  }, []);

  const isBusy = phase === "sending" || phase === "processing";

  const handleProcessAll = async () => {
    if (isBusy) {
      return;
    }

    if (processingTimeoutRef.current !== null) {
      window.clearTimeout(processingTimeoutRef.current);
    }

    setErrorMessage(null);
    setOutputs([]);
    setSelectedTicket(null);
    setTicketDialogOpen(false);
    setPhase("sending");

    processingTimeoutRef.current = window.setTimeout(() => {
      setPhase((currentPhase) => (currentPhase === "sending" ? "processing" : currentPhase));
    }, 650);

    try {
      const normalizedOutputs = await processRawInputs(mockInputs);
      if (processingTimeoutRef.current !== null) {
        window.clearTimeout(processingTimeoutRef.current);
      }

      setOutputs(normalizedOutputs);
      setPhase("complete");
    } catch (error) {
      if (processingTimeoutRef.current !== null) {
        window.clearTimeout(processingTimeoutRef.current);
      }

      setPhase("error");
      setErrorMessage(getErrorMessage(error));
    }
  };

  const handleReset = () => {
    if (processingTimeoutRef.current !== null) {
      window.clearTimeout(processingTimeoutRef.current);
    }

    setPhase("idle");
    setOutputs([]);
    setErrorMessage(null);
    setSelectedTicket(null);
    setTicketDialogOpen(false);
  };

  const handleOpenInput = (input: RawInput) => {
    setSelectedInput(input);
    setInputDialogOpen(true);
  };

  const handleSelectInput = (input: RawInput) => {
    setSelectedInput(input);
  };

  const handleOpenTicket = (ticket: NormalizedTicketOutput) => {
    setSelectedTicket(ticket);
    setTicketDialogOpen(true);

    if (ticket.inputId) {
      const matchedInput = mockInputs.find((input) => input.id === ticket.inputId);
      if (matchedInput) {
        setSelectedInput(matchedInput);
      }
    }
  };

  const handleExportJson = () => {
    if (outputs.length === 0) {
      return;
    }

    exportWebhookJson(outputs);
  };

  return (
    <>
      <AppShell
        header={
          <AppHeader
            phase={phase}
            inputCount={mockInputs.length}
            outputCount={outputs.length}
            isBusy={isBusy}
            onProcessAll={handleProcessAll}
            onReset={handleReset}
          />
        }
        alert={
          errorMessage ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Webhook error</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          ) : null
        }
      >
        <RawInputList
          inputs={mockInputs}
          outputs={outputs}
          selectedInputId={selectedInput?.id ?? null}
          onSelectInput={handleSelectInput}
          onOpenDetail={handleOpenInput}
        />
        <PipelinePanel
          phase={phase}
          inputCount={mockInputs.length}
          outputCount={outputs.length}
          errorMessage={errorMessage}
        />
        <TicketList
          tickets={outputs}
          phase={phase}
          selectedInputId={selectedInput?.id ?? null}
          onOpenDetail={handleOpenTicket}
          onExportJson={handleExportJson}
        />
      </AppShell>

      <RawInputDetailDialog input={selectedInput} open={inputDialogOpen} onOpenChange={setInputDialogOpen} />
      <TicketDetailDialog ticket={selectedTicket} open={ticketDialogOpen} onOpenChange={setTicketDialogOpen} />
    </>
  );
}
