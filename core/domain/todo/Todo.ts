import { TodoId } from "./TodoId";
import { TodoTitle } from "./TodoTitle";
import { TodoStatus } from "./TodoStatus";
import { DomainEvent } from "../../application/bus/DomainEventBus";
import { TodoCreated } from "./events/TodoCreated";
import { TodoCompleted } from "./events/TodoCompleted";

export class Todo {
  private domainEvents: DomainEvent[] = [];

  private constructor(
    public readonly id: TodoId,
    private title: TodoTitle,
    private status: TodoStatus,
    private readonly createdAt: Date,
    private updatedAt: Date
  ) {}

  static create(id: TodoId, title: TodoTitle, now = new Date()) {
    const todo = new Todo(id, title, "OPEN", now, now);
    todo.domainEvents.push(new TodoCreated(id.value, title.value));
    return todo;
  }

  rename(newTitle: TodoTitle, now = new Date()) {
    this.title = newTitle;
    this.updatedAt = now;
  }

  complete(now = new Date()) {
    if (this.status === "DONE") return;
    this.status = "DONE";
    this.updatedAt = now;
    this.domainEvents.push(new TodoCompleted(this.id.value));
  }

  toPrimitives() {
    return {
      id: this.id.value,
      title: this.title.value,
      status: this.status,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }

  pullDomainEvents() {
    const events = [...this.domainEvents];
    this.domainEvents = [];
    return events;
  }

  static rehydrate(p: {
    id: string; title: string; status: TodoStatus; createdAt: string; updatedAt: string;
  }) {
    return new Todo(
      TodoId.create(p.id),
      TodoTitle.create(p.title),
      p.status,
      new Date(p.createdAt),
      new Date(p.updatedAt)
    );
  }
}
