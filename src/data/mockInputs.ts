import emailLogin403 from "../../inputs/1-email.txt?raw";
import webFormAuditExport from "../../inputs/2-web-form.txt?raw";
import supportPortalInvoice from "../../inputs/3-support-portal.txt?raw";
import emailOktaSso from "../../inputs/4-email.txt?raw";
import webFormDashboardIssue from "../../inputs/5-web-form.txt?raw";
import type { RawInput } from "@/lib/types";

export const mockInputs: RawInput[] = [
  {
    id: "raw-001",
    inputName: "1-email.txt",
    source: "Email",
    rawMessage: emailLogin403.trim(),
  },
  {
    id: "raw-002",
    inputName: "2-web-form.txt",
    source: "Web Form",
    rawMessage: webFormAuditExport.trim(),
  },
  {
    id: "raw-003",
    inputName: "3-support-portal.txt",
    source: "Support Portal",
    rawMessage: supportPortalInvoice.trim(),
  },
  {
    id: "raw-004",
    inputName: "4-email.txt",
    source: "Email",
    rawMessage: emailOktaSso.trim(),
  },
  {
    id: "raw-005",
    inputName: "5-web-form.txt",
    source: "Web Form",
    rawMessage: webFormDashboardIssue.trim(),
  },
];
