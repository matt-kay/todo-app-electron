"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SqliteConnection = void 0;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const electron_1 = require("electron");
class SqliteConnection {
    db;
    constructor() {
        const file = path_1.default.join(electron_1.app.getPath("userData"), "todos.db");
        this.db = new better_sqlite3_1.default(file);
        this.db.pragma("journal_mode = WAL");
        this.init();
    }
    init() {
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
exports.SqliteConnection = SqliteConnection;
