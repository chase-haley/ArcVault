import type { NormalizedTicketOutput, RawInput, TicketEntities } from "@/lib/types";

export const WEBHOOK_URL =
  "http://localhost:5678/webhook-test/46759ecd-fbc0-4d41-8f22-f1d42e206133";

const ARRAY_KEYS = ["data", "items", "outputs", "tickets", "results", "result"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

function readNumber(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string") {
      const parsed = Number.parseFloat(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return null;
}

function readStringArray(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }

    if (typeof value === "string" && value.trim()) {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!isRecord(payload)) {
    return [];
  }

  for (const key of ARRAY_KEYS) {
    const value = payload[key];
    if (Array.isArray(value)) {
      return value;
    }

    if (isRecord(value)) {
      for (const nestedKey of ARRAY_KEYS) {
        const nestedValue = value[nestedKey];
        if (Array.isArray(nestedValue)) {
          return nestedValue;
        }
      }
    }
  }

  const arrayValues = Object.values(payload).filter(Array.isArray);
  if (arrayValues.length === 1) {
    return arrayValues[0];
  }

  return [];
}

function normalizeEntities(payload: Record<string, unknown>) {
  const entitiesSource = isRecord(payload.entities) ? payload.entities : payload;

  const entities: TicketEntities = {
    account_id: readString(entitiesSource, ["account_id", "accountId", "account", "customer_id", "customerId"]),
    invoice_number: readString(entitiesSource, ["invoice_number", "invoiceNumber", "invoice"]),
    error_code: readString(entitiesSource, ["error_code", "errorCode", "code"]),
    integration_name: readString(entitiesSource, ["integration_name", "integrationName", "integration", "provider"]),
    feature_name: readString(entitiesSource, ["feature_name", "featureName", "feature"]),
    other_identifiers: readStringArray(entitiesSource, [
      "other_identifiers",
      "otherIdentifiers",
      "identifiers",
      "tags",
    ]),
  };

  return entities;
}

function normalizeEscalation(value: unknown) {
  if (typeof value === "boolean") {
    return value ? "Escalate" : "No escalation";
  }

  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  return "Unknown";
}

function matchInput(payload: Record<string, unknown>, inputs: RawInput[], fallbackInput: RawInput | undefined) {
  const explicitInputId = readString(payload, ["input_id", "inputId", "source_id", "sourceId", "raw_input_id"]);
  const explicitInputName = readString(payload, ["input_name", "inputName", "source_name", "sourceName"]);

  const byId = explicitInputId ? inputs.find((input) => input.id === explicitInputId) : undefined;
  if (byId) {
    return byId;
  }

  const byName = explicitInputName
    ? inputs.find((input) => input.inputName.toLowerCase() === explicitInputName.toLowerCase())
    : undefined;
  if (byName) {
    return byName;
  }

  return fallbackInput ?? null;
}

function normalizeOutput(payload: unknown, index: number, inputs: RawInput[]): NormalizedTicketOutput {
  const safePayload = isRecord(payload) ? payload : {};
  const matchedInput = matchInput(safePayload, inputs, inputs[index]);
  const outputId = readString(safePayload, ["ticket_id", "ticketId", "id"]) ?? `ticket-${index + 1}`;
  const coreIssue =
    readString(safePayload, ["core_issue", "coreIssue", "issue", "title", "headline", "subject"]) ??
    "Unknown issue";

  return {
    id: outputId,
    inputId: matchedInput?.id ?? null,
    inputName:
      readString(safePayload, ["input_name", "inputName", "source_name", "sourceName"]) ??
      matchedInput?.inputName ??
      `Input ${index + 1}`,
    category: readString(safePayload, ["category", "classification", "type"]) ?? "Unknown",
    priority: readString(safePayload, ["priority", "severity", "service_level"]) ?? "Unknown",
    confidence: readNumber(safePayload, ["confidence", "score", "confidence_score"]),
    core_issue: coreIssue,
    entities: normalizeEntities(safePayload),
    urgency_signal: readString(safePayload, ["urgency_signal", "urgencySignal", "urgency_reason", "urgency"]),
    destination_queue: readString(safePayload, ["destination_queue", "destinationQueue", "queue", "team"]) ?? "Unknown",
    escalation: normalizeEscalation(safePayload.escalation ?? safePayload.escalate ?? safePayload.escalated),
    summary: readString(safePayload, ["summary", "description", "notes", "ticket_summary"]) ?? coreIssue,
    rawPayload: payload,
  };
}

export async function processRawInputs(inputs: RawInput[]) {
  const response = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(inputs),
  });

  const rawText = await response.text();
  let payload: unknown = null;

  if (rawText.trim()) {
    try {
      payload = JSON.parse(rawText);
    } catch (error) {
      throw new Error(
        `Webhook returned a non-JSON response${error instanceof Error && error.message ? `: ${error.message}` : "."}`,
      );
    }
  }

  if (!response.ok) {
    throw new Error(`Webhook request failed with status ${response.status}.`);
  }

  const items = extractArray(payload);
  if (items.length === 0) {
    throw new Error("Webhook response did not contain a recognizable array of outputs.");
  }

  return items.map((item, index) => normalizeOutput(item, index, inputs));
}
