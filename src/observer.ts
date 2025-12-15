import { Ticket } from "./ticket";

// Observer: interfaz para observadores de eventos de soporte.
export interface ISupportObserver {
  update(ticket: Ticket): void;
}

export class EmailObserver implements ISupportObserver {
  update(ticket: Ticket): void {
    console.log("Email: Enviando confirmación al cliente.");
  }
}

export class SlackObserver implements ISupportObserver {
  update(ticket: Ticket): void {
    console.log(`Slack: Nuevo ticket resuelto #${ticket.id}`);
  }
}

export class BillingObserver implements ISupportObserver {
  update(ticket: Ticket): void {
    if (ticket.customerType === "Premium" || ticket.customerType === "Enterprise") {
      console.log("Billing: Registrando cargo por soporte.");
    } else {
      console.log("Billing: No se factura soporte para clientes Standard.");
    }
  }
}

// Sujeto que notifica a todos los observadores.
export class HelpDeskDispatcher {
  private observers: ISupportObserver[] = [];

  subscribe(observer: ISupportObserver): void {
    this.observers.push(observer);
  }

  unsubscribe(observer: ISupportObserver): void {
    this.observers = this.observers.filter(o => o !== observer);
  }

  notifyAll(ticket: Ticket): void {
    this.observers.forEach(o => o.update(ticket));
  }
}
