import { ipcMain } from "electron";
import { SqliteConnection } from "../../core/infrastructure/persistence/sqlite/SqliteConnection";
import { SqliteTodoRepository } from "../../core/infrastructure/persistence/sqlite/SqliteTodoRepository";
import { InMemoryEventBus } from "../../core/application/bus/InMemoryEventBus";
import { CreateTodoHandler } from "../../core/application/todo/handlers/CreateTodoHandler";
import { ListTodosHandler } from "../../core/application/todo/handlers/ListTodosHandler";
import { CreateTodoCommand } from "../../core/application/todo/commands/CreateTodoCommand";
import { TodoId } from "../../core/domain/todo/TodoId";

export function registerTodoIpc() {
  const conn = new SqliteConnection();
  const repo = new SqliteTodoRepository(conn);
  const bus = new InMemoryEventBus();

  // Example subscription (Observer)
  bus.subscribe("TodoCreated", async (e) => {
    // plug analytics/logging here later
    console.log("EVENT:", e);
  });

  const createHandler = new CreateTodoHandler(repo, bus);
  const listHandler = new ListTodosHandler(repo);

  ipcMain.handle("todo:list", async () => listHandler.execute());

  ipcMain.handle("todo:create", async (_evt, payload: { title: string }) => {
    return createHandler.execute(new CreateTodoCommand(payload.title));
  });

  ipcMain.handle("todo:complete", async (_evt, payload: { id: string }) => {
    const todo = await repo.findById(TodoId.create(payload.id));
    if (!todo) throw new Error("Todo not found");
    todo.complete(new Date());
    await repo.save(todo);
    await bus.publish(todo.pullDomainEvents());
  });

  ipcMain.handle("todo:remove", async (_evt, payload: { id: string }) => {
    await repo.delete(TodoId.create(payload.id));
  });
}
