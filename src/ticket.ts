export type Severity = "BASIC" | "MEDIUM" | "CRITICAL";

export interface Ticket {
  id: number;
  severity: Severity;
  customerType: "Premium" | "Enterprise" | "Standard";
}
