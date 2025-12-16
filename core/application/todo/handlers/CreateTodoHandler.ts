import { ITodoRepository } from "../../../domain/todo/ITodoRepository";
import { Todo } from "../../../domain/todo/Todo";
import { TodoId } from "../../../domain/todo/TodoId";
import { TodoTitle } from "../../../domain/todo/TodoTitle";
import { DomainEventBus } from "../../bus/DomainEventBus";
import { CreateTodoCommand } from "../commands/CreateTodoCommand";

export class CreateTodoHandler {
  constructor(private repo: ITodoRepository, private bus: DomainEventBus) {}

  async execute(cmd: CreateTodoCommand) {
    const id = TodoId.create(crypto.randomUUID());
    const title = TodoTitle.create(cmd.title);

    const todo = Todo.create(id, title, new Date());
    await this.repo.save(todo);
    await this.bus.publish(todo.pullDomainEvents());

    return todo.toPrimitives();
  }
}
