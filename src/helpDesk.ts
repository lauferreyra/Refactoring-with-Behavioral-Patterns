import { Ticket } from "./ticket";
import { ISlaStrategy } from "./slaStrategy";
import { SupportHandler } from "./supportChain";
import { HelpDeskDispatcher } from "./observer";

// HelpDesk ahora orquesta estrategias, cadena y observadores.
// Ya no contiene if/else gigantes: aplica Strategy + Chain + Observer.
export class HelpDesk {

  constructor(
    private handlerChain: SupportHandler,
    private dispatcher: HelpDeskDispatcher
  ) {}

  processTicket(ticket: Ticket, slaStrategy: ISlaStrategy): void {
    console.log(`\n>>> Procesando Ticket #${ticket.id} (${ticket.customerType} - ${ticket.severity})`);

    // Strategy: cálculo de SLA delegado a la estrategia inyectada.
    const estimatedHours = slaStrategy.calculate(ticket);
    console.log(`Tiempo estimado de resolución: ${estimatedHours}h`);

    // Chain of Responsibility: decide quién atiende.
    this.handlerChain.handle(ticket);

    // Observer: se notifica a todos los interesados.
    console.log("-- Notificando --");
    this.dispatcher.notifyAll(ticket);
  }
}
