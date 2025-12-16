import Database from "better-sqlite3";
import path from "path";
import { app } from "electron";

export class SqliteConnection {
  private db: Database.Database;

  constructor() {
    const file = path.join(app.getPath("userData"), "todos.db");
    this.db = new Database(file);
    this.db.pragma("journal_mode = WAL");
    this.init();
  }

  private init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS todos (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        status TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
    `);
  }

  get() {
    return this.db;
  }
}
