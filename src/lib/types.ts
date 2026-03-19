export type RawInputSource = "Email" | "Web Form" | "Support Portal";

export type RawInput = {
  id: string;
  inputName: string;
  source: RawInputSource;
  rawMessage: string;
};

export type PipelinePhase = "idle" | "sending" | "processing" | "complete" | "error";

export type TicketEntities = {
  account_id: string | null;
  invoice_number: string | null;
  error_code: string | null;
  integration_name: string | null;
  feature_name: string | null;
  other_identifiers: string[];
};

export type NormalizedTicketOutput = {
  id: string;
  inputId: string | null;
  inputName: string;
  category: string;
  priority: string;
  confidence: number | null;
  core_issue: string;
  entities: TicketEntities;
  urgency_signal: string | null;
  destination_queue: string;
  escalation: string;
  summary: string;
  rawPayload: unknown;
};
