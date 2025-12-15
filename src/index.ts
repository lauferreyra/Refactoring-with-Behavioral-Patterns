import { Ticket } from "./ticket";
import { PremiumSlaStrategy, EnterpriseSlaStrategy, StandardSlaStrategy, ISlaStrategy } from "./slaStrategy";
import { BasicSupport, AdvancedSupport, ManagerSupport } from "./supportChain";
import { HelpDeskDispatcher, EmailObserver, SlackObserver, BillingObserver } from "./observer";
import { HelpDesk } from "./helpDesk";

// Helper para elegir estrategia según tipo de cliente.
// Esto podría venir de un factory o de configuración externa.
function getSlaStrategyFor(ticket: Ticket): ISlaStrategy {
  switch (ticket.customerType) {
    case "Premium":
      return new PremiumSlaStrategy();
    case "Enterprise":
      return new EnterpriseSlaStrategy();
    default:
      return new StandardSlaStrategy();
  }
}

// Configuración de la cadena de soporte (Chain of Responsibility)
const basic = new BasicSupport();
const advanced = new AdvancedSupport();
const manager = new ManagerSupport();
basic.setNext(advanced).setNext(manager);

// Configuración de observadores (Observer)
const dispatcher = new HelpDeskDispatcher();
dispatcher.subscribe(new EmailObserver());
dispatcher.subscribe(new SlackObserver());
dispatcher.subscribe(new BillingObserver());

// HelpDesk orquestando todo
const helpDesk = new HelpDesk(basic, dispatcher);

// Tickets de prueba
const tickets: Ticket[] = [
  { id: 101, severity: "BASIC", customerType: "Standard" },
  { id: 102, severity: "CRITICAL", customerType: "Enterprise" },
  { id: 103, severity: "MEDIUM", customerType: "Premium" }
];

// Procesar tickets
tickets.forEach(ticket => {
  const strategy = getSlaStrategyFor(ticket);
  helpDesk.processTicket(ticket, strategy);
});
