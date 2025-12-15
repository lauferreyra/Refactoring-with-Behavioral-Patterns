# QuickFix HelpDesk – Refactoring with Behavioral Patterns (TypeScript)

Este proyecto contiene las **actividades practicas de Refactoring with Behavioral Patterns** pedidas en el enunciado.  
Implementada en **TypeScript**.

## Instalacion
Clona el repositorio:
```bash
git https://github.com/lauferreyra/Refactoring-with-Behavioral-Patterns.git
cd Refactoring-with-Behavioral-Patterns

 ``` 
## Instalar y ejecutar
```bash
npm install
npm run build
npm run start
```
---

## Evaluacion Teorica

## 1. Problemas detectados en el código original

En el código base (versión Java) se observaban estos problemas:

1. **Cálculo de SLA rígido (viola OCP)**  
   El tiempo estimado de resolución dependía del tipo de cliente:

   ```java
   if (ticket.customerType.equals("Premium")) {
       estimatedHours = 2;
   } else if (ticket.customerType.equals("Enterprise")) {
       estimatedHours = 1;
   } else {
       estimatedHours = 24;
   }
   ```

   Si se agregaba un nuevo plan (por ejemplo, "VIP"), había que modificar la clase `HelpDesk`, rompiendo el principio de estar cerrado a modificaciones.

2. **Asignación de soporte hardcodeada (viola OCP)**  
   La decisión de quién atendía el ticket se hacía con una serie de `if`:

   ```java
   if (ticket.severity == Severity.BASIC) { ... }
   if (!solved && ticket.severity == Severity.MEDIUM) { ... }
   if (!solved && ticket.severity == Severity.CRITICAL) { ... }
   ```

   Cualquier nuevo nivel de soporte requería tocar este código.

3. **Notificaciones fuertemente acopladas**  
   Al resolver un ticket, `HelpDesk` llamaba directamente a los servicios de notificación:

   ```java
   EmailService...
   SlackService...
   BillingService...
   ```

   Para agregar SMS o eliminar Slack, había que modificar `HelpDesk`, lo que genera un acoplamiento fuerte y poco flexible.

---

## 2. Patrones aplicados y cómo mejoran el diseño

### 2.1 Strategy – Cálculo del SLA

Se creó la interfaz `ISlaStrategy`:

```ts
export interface ISlaStrategy {
  calculate(ticket: Ticket): number;
}
```

Y se implementaron estrategias concretas:

```ts
export class PremiumSlaStrategy implements ISlaStrategy {
  calculate(ticket: Ticket): number {
    return 2;
  }
}

export class EnterpriseSlaStrategy implements ISlaStrategy {
  calculate(ticket: Ticket): number {
    return 1;
  }
}

export class StandardSlaStrategy implements ISlaStrategy {
  calculate(ticket: Ticket): number {
    return 24;
  }
}
```

En lugar de tener un `if/else` dentro de `HelpDesk`, se elige la estrategia adecuada por fuera (en `index.ts`) y se inyecta en el momento de procesar el ticket:

```ts
const strategy = getSlaStrategyFor(ticket);
helpDesk.processTicket(ticket, strategy);
```

**Beneficios:**

- El cálculo del SLA ya no está hardcodeado dentro de `HelpDesk`.
- Agregar un nuevo tipo de cliente solo requiere crear una nueva estrategia.
- Se respeta el principio Open/Closed, ya que no se modifica el código existente.

---

### 2.2 Chain of Responsibility – Asignación de soporte

Para evitar lógica rígida de asignación, se implementó una cadena de handlers:

```ts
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
```

Handlers concretos:

```ts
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
```

La cadena se construye en la configuración:

```ts
const basic = new BasicSupport();
const advanced = new AdvancedSupport();
const manager = new ManagerSupport();
basic.setNext(advanced).setNext(manager);
```

**Beneficios:**

- La lógica de asignación se distribuye entre varias clases especializadas.
- Se pueden agregar nuevos niveles de soporte sin modificar las clases existentes, solo sumando un nuevo handler en la cadena.
- El código es más extensible y mantiene el principio Open/Closed.

---

### 2.3 Observer – Notificaciones desacopladas

Se creó la interfaz de observador:

```ts
export interface ISupportObserver {
  update(ticket: Ticket): void;
}
```

Y distintos observadores concretos:

```ts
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
```

El sujeto que notifica:

```ts
export class HelpDeskDispatcher {
  private observers: ISupportObserver[] = [];

  subscribe(observer: ISupportObserver): void {
    this.observers.push(observer);
  }

  notifyAll(ticket: Ticket): void {
    this.observers.forEach(o => o.update(ticket));
  }
}
```

`HelpDesk` solo llama a `dispatcher.notifyAll(ticket)`:

```ts
export class HelpDesk {
  constructor(
    private handlerChain: SupportHandler,
    private dispatcher: HelpDeskDispatcher
  ) {}

  processTicket(ticket: Ticket, slaStrategy: ISlaStrategy): void {
    // ...
    this.handlerChain.handle(ticket);
    console.log("-- Notificando --");
    this.dispatcher.notifyAll(ticket);
  }
}
```

**Beneficios:**

- `HelpDesk` ya no depende de implementaciones concretas (Email, Slack, Billing).
- Se pueden agregar o quitar observadores sin modificar `HelpDesk`.
- Se reduce el acoplamiento y se gana flexibilidad.

---

## 3. Diagrama UML (Mermaid)

```mermaid
classDiagram
    direction LR

    class Ticket {
      +id: number
      +severity: Severity
      +customerType: string
    }

    %% Strategy
    class ISlaStrategy {
      <<interface>>
      +calculate(ticket: Ticket): number
    }

    class PremiumSlaStrategy {
      +calculate(ticket: Ticket): number
    }

    class EnterpriseSlaStrategy {
      +calculate(ticket: Ticket): number
    }

    class StandardSlaStrategy {
      +calculate(ticket: Ticket): number
    }

    ISlaStrategy <|.. PremiumSlaStrategy
    ISlaStrategy <|.. EnterpriseSlaStrategy
    ISlaStrategy <|.. StandardSlaStrategy

    %% Chain of Responsibility
    class SupportHandler {
      #next: SupportHandler
      +setNext(h: SupportHandler): SupportHandler
      +handle(ticket: Ticket): void
    }

    class BasicSupport {
      +handle(ticket: Ticket): void
    }

    class AdvancedSupport {
      +handle(ticket: Ticket): void
    }

    class ManagerSupport {
      +handle(ticket: Ticket): void
    }

    SupportHandler <|-- BasicSupport
    SupportHandler <|-- AdvancedSupport
    SupportHandler <|-- ManagerSupport

    %% Observer
    class ISupportObserver {
      <<interface>>
      +update(ticket: Ticket): void
    }

    class EmailObserver {
      +update(ticket: Ticket): void
    }

    class SlackObserver {
      +update(ticket: Ticket): void
    }

    class BillingObserver {
      +update(ticket: Ticket): void
    }

    class HelpDeskDispatcher {
      -observers: ISupportObserver[]
      +subscribe(o: ISupportObserver): void
      +unsubscribe(o: ISupportObserver): void
      +notifyAll(ticket: Ticket): void
    }

    ISupportObserver <|.. EmailObserver
    ISupportObserver <|.. SlackObserver
    ISupportObserver <|.. BillingObserver

    HelpDeskDispatcher --> ISupportObserver : notifica *

    %% HelpDesk
    class HelpDesk {
      -handlerChain: SupportHandler
      -dispatcher: HelpDeskDispatcher
      +processTicket(ticket: Ticket, sla: ISlaStrategy): void
    }

    HelpDesk --> SupportHandler : usa
    HelpDesk --> HelpDeskDispatcher : usa
    HelpDesk --> ISlaStrategy : usa
```
