import { DomainEvent } from "../../../application/bus/DomainEventBus";

export class TodoCompleted implements DomainEvent {
  readonly name = "TodoCompleted";
  readonly occurredAt = new Date();
  constructor(public readonly todoId: string) {}
}
