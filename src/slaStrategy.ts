import { Ticket } from "./ticket";

// Strategy: define la interfaz para cálculo de SLA.
export interface ISlaStrategy {
  calculate(ticket: Ticket): number;
}

export class PremiumSlaStrategy implements ISlaStrategy {
  calculate(ticket: Ticket): number {
    return 2; // horas
  }
}

export class EnterpriseSlaStrategy implements ISlaStrategy {
  calculate(ticket: Ticket): number {
    return 1; // horas
  }
}

export class StandardSlaStrategy implements ISlaStrategy {
  calculate(ticket: Ticket): number {
    return 24; // horas
  }
}
