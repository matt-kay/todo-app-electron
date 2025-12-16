import { Todo } from "./Todo";
import { TodoId } from "./TodoId";

export interface ITodoRepository {
  save(todo: Todo): Promise<void>;
  findById(id: TodoId): Promise<Todo | null>;
  list(): Promise<Todo[]>;
  delete(id: TodoId): Promise<void>;
}
