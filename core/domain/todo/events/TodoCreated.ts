import { DomainEvent } from "../../../application/bus/DomainEventBus";

export class TodoCreated implements DomainEvent {
  readonly name = "TodoCreated";
  readonly occurredAt = new Date();

  constructor(public readonly todoId: string, public readonly title: string) {}
}
