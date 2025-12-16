import { ITodoRepository } from "../../../domain/todo/ITodoRepository";

export class ListTodosHandler {
  constructor(private repo: ITodoRepository) {}
  async execute() {
    const todos = await this.repo.list();
    return todos.map(t => t.toPrimitives());
  }
}
