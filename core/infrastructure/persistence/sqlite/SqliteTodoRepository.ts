import { ITodoRepository } from "../../../domain/todo/ITodoRepository";
import { Todo } from "../../../domain/todo/Todo";
import { TodoId } from "../../../domain/todo/TodoId";
import { SqliteConnection } from "./SqliteConnection";

export class SqliteTodoRepository implements ITodoRepository {
  constructor(private conn: SqliteConnection) {}

  async save(todo: Todo) {
    const p = todo.toPrimitives();
    const db = this.conn.get();
    db.prepare(`
      INSERT INTO todos (id,title,status,createdAt,updatedAt)
      VALUES (@id,@title,@status,@createdAt,@updatedAt)
      ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,
        status=excluded.status,
        updatedAt=excluded.updatedAt
    `).run(p);
  }

  async findById(id: TodoId) {
    const row = this.conn.get()
      .prepare("SELECT * FROM todos WHERE id = ?")
      .get(id.value);
      //@ts-ignore
    return row ? Todo.rehydrate(row) : null;
  }

  async list() {
    const rows = this.conn.get()
      .prepare("SELECT * FROM todos ORDER BY createdAt DESC")
      .all();
    return rows.map((r: any) => Todo.rehydrate(r));
  }

  async delete(id: TodoId) {
    this.conn.get().prepare("DELETE FROM todos WHERE id = ?").run(id.value);
  }
}
