import { Ticket } from "./ticket";

// Chain of Responsibility: cada handler intenta resolver o delega.
export abstract class SupportHandler {
  protected next?: SupportHandler;

  setNext(handler: SupportHandler): SupportHandler {
    this.next = handler;
    return handler;
  }

  handle(ticket: Ticket): void {
    if (this.next) {
      this.next.handle(ticket);
    } else {
      console.log("Nadie pudo resolver el ticket. Perdido en el limbo.");
    }
  }
}

export class BasicSupport extends SupportHandler {
  handle(ticket: Ticket): void {
    if (ticket.severity === "BASIC") {
      console.log("Atendido por: Soporte Nivel 1 (Básico). Resuelto.");
    } else {
      super.handle(ticket);
    }
  }
}

export class AdvancedSupport extends SupportHandler {
  handle(ticket: Ticket): void {
    if (ticket.severity === "MEDIUM") {
      console.log("Atendido por: Soporte Nivel 2 (Avanzado). Resuelto.");
    } else {
      super.handle(ticket);
    }
  }
}

export class ManagerSupport extends SupportHandler {
  handle(ticket: Ticket): void {
    if (ticket.severity === "CRITICAL") {
      console.log("Atendido por: Gerente de Soporte. Resuelto.");
    } else {
      super.handle(ticket);
    }
  }
}
