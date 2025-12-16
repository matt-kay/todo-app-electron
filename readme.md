```md
# Todo App (Electron + React + Vite) — DDD + GoF Patterns

A modern desktop Todo app built with **Electron** + **React** + **Vite**, designed by  **Mattosha**  with a clean **Domain-Driven Design (DDD)** core and classic **GoF patterns**.

## Features

- ✅ Create, list, complete, delete tasks
- 🔍 Search + filter (All / Open / Done)
- 💾 Offline persistence (SQLite via `better-sqlite3`)
- 🧠 Clean architecture: Domain / Application / Infrastructure / UI
- 🔌 Electron IPC as an Anti-Corruption Layer (UI never touches the domain directly)

---

## Tech Stack

- **Electron** (desktop shell, main process)
- **React + Vite** (renderer UI)
- **TypeScript** (shared types + core)
- **SQLite** with `better-sqlite3` (local persistence)
- **CSS** (modern UI)

---

## Project Structure

```

todo-app/
electron/                 # Electron main/preload + IPC wiring
src/
renderer/               # React UI
shared/                 # shared DTO/types for IPC
core/
domain/                 # entities, value objects, domain events, repository interface
application/            # use-cases (commands/handlers), event bus
infrastructure/         # sqlite repository implementation

````

---

## Installation

### Prerequisites
- Node.js (LTS recommended)
- npm
- macOS/Linux/Windows supported

> `better-sqlite3` is a native module. On macOS you may need Xcode command line tools:
```bash
xcode-select --install
````

### Install dependencies

```bash
npm install
```

### Rebuild native modules for Electron (important)

Because Electron uses a different Node ABI than your system Node, you must rebuild `better-sqlite3` for Electron:

```bash
npm run rebuild:electron
```

If you don’t have it yet, add these to your `package.json`:

```json
{
  "scripts": {
    "rebuild:electron": "electron-rebuild -f -w better-sqlite3",
    "postinstall": "electron-rebuild -f -w better-sqlite3"
  }
}
```

And install the rebuild tool:

```bash
npm i -D electron-rebuild
```

---

## Run in Development

This runs:

* Vite dev server for the renderer (React UI)
* TypeScript watch build for Electron/main + core
* Electron app reload on changes

```bash
npm run dev
```

You should see Vite at:

* [http://localhost:5173](http://localhost:5173)

and Electron should open automatically.

---

## Build for Production (local)

Builds:

* Renderer bundle into `dist/` (Vite)
* Electron/core TS into `dist-electron/` (tsc)

```bash
npm run build
npm run start
```

---

## Scripts

Typical scripts used in this repo:

```json
{
  "scripts": {
    "dev": "concurrently -k \"vite\" \"npm:dev:electron:tsc\" \"npm:dev:electron:run\"",
    "dev:electron:tsc": "tsc -p tsconfig.electron.json -w --preserveWatchOutput",
    "dev:electron:run": "wait-on http://localhost:5173 && VITE_DEV_SERVER_URL=http://localhost:5173 electronmon dist-electron/electron/main.js",
    "build": "vite build && tsc -p tsconfig.electron.json",
    "start": "electron dist-electron/electron/main.js",
    "rebuild:electron": "electron-rebuild -f -w better-sqlite3",
    "postinstall": "electron-rebuild -f -w better-sqlite3"
  }
}
```

> On Windows, use `cross-env` for `VITE_DEV_SERVER_URL`:

```bash
npm i -D cross-env
```

---

## Architecture Notes (DDD + GoF Patterns)

This project is intentionally structured to show how I build **maintainable, scalable apps** for real clients.

### Domain-Driven Design (DDD)

The **core domain** is framework-independent:

* The domain layer has **no Electron**, **no React**, **no SQLite** imports.
* It models business rules and invariants using:

#### Value Objects

Examples:

* `TodoId` (valid identifier)
* `TodoTitle` (non-empty, max length)
  These encapsulate validation and make invalid states unrepresentable.

#### Aggregate Root

`Todo` is an Aggregate Root:

* Controls state transitions like `complete()` / `rename()`
* Guards invariants inside the domain model

#### Repository Interface

`ITodoRepository` is defined in the domain layer:

* The domain depends on an abstraction
* Infrastructure provides implementations (SQLite, file, etc.)

#### Domain Events

Example events:

* `TodoCreated`
* `TodoCompleted`

Domain events allow the model to publish meaningful occurrences without coupling to side effects (logging, analytics, notifications).

### GoF / Clean Architecture Patterns used

* **Repository Pattern:** `ITodoRepository` + `SqliteTodoRepository`
* **Command + Handler (Use-case pattern):** `CreateTodoHandler`, `ListTodosHandler`, etc.
* **Observer (Pub/Sub):** `DomainEventBus` with an in-memory implementation
* **Anti-Corruption Layer:** Electron IPC boundary isolates UI from domain + infrastructure

### IPC Boundary

Renderer calls `window.todoApi.*` (preload bridge), which maps to `ipcMain.handle(...)` in the main process.
This keeps the UI clean and prevents direct access to DB or domain internals.

---

## Troubleshooting

### `better-sqlite3 ... compiled against a different Node.js version`

Run:

```bash
npm run rebuild:electron
```

If needed:

```bash
rm -rf node_modules package-lock.json
npm install
npm run rebuild:electron
```

### Electron opens but UI is blank

* Ensure Vite is running on `http://localhost:5173`
* Confirm `VITE_DEV_SERVER_URL` is set in `dev:electron:run`



