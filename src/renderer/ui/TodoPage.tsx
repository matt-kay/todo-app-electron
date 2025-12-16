import React, { useEffect, useMemo, useState } from "react";
import type { TodoDTO } from "../../shared/types";
import "./TodoPage.css";

type Filter = "ALL" | "OPEN" | "DONE";

export function TodoPage() {
  const [todos, setTodos] = useState<TodoDTO[]>([]);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = todos.length;
    const done = todos.filter(t => t.status === "DONE").length;
    return { total, done, open: total - done };
  }, [todos]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return todos
      .filter(t => {
        if (filter === "OPEN") return t.status === "OPEN";
        if (filter === "DONE") return t.status === "DONE";
        return true;
      })
      .filter(t => (q ? t.title.toLowerCase().includes(q) : true));
  }, [todos, search, filter]);

  async function refresh() {
    setError(null);
    try {
      const list = await window.todoApi.list();
      setTodos(list);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load todos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const v = title.trim();
    if (!v) return;

    setError(null);
    setTitle("");
    try {
      await window.todoApi.create(v);
      await refresh();
    } catch (e: any) {
      setError(e?.message ?? "Failed to create todo");
      setTitle(v);
    }
  }

  async function onComplete(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await window.todoApi.complete(id);
      await refresh();
    } catch (e: any) {
      setError(e?.message ?? "Failed to complete todo");
    } finally {
      setBusyId(null);
    }
  }

  async function onDelete(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await window.todoApi.remove(id);
      await refresh();
    } catch (e: any) {
      setError(e?.message ?? "Failed to delete todo");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="tp-root">
      <div className="tp-bg" aria-hidden="true" />

      <div className="tp-container">
        <header className="tp-header">
          <div>
            <div className="tp-badge">
              <span className="tp-dot" />
              Electron • React • DDD Core
            </div>
            <h1 className="tp-title">Tasks by Mattosha</h1>
            <p className="tp-subtitle">
              A modern desktop Todo UI with clean architecture underneath.
            </p>
          </div>

          <div className="tp-stats">
            <Stat label="Total" value={stats.total} />
            <Stat label="Open" value={stats.open} />
            <Stat label="Done" value={stats.done} />
            <button className="tp-btn tp-btn-ghost" onClick={refresh}>
              <span className="tp-icon">⟳</span>
              Refresh
            </button>
          </div>
        </header>

        <main className="tp-grid">
          {/* Left: create */}
          <section className="tp-card">
            <div className="tp-cardHead">
              <div>
                <h2 className="tp-cardTitle">Create task</h2>
                <p className="tp-cardHint">Keep it small. Ship fast.</p>
              </div>
            </div>

            <form className="tp-form" onSubmit={onAdd}>
              <label className="tp-label">
                Title
                <input
                  className="tp-input"
                  placeholder="e.g., Draft proposal for client"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>

              <button className="tp-btn tp-btn-primary" type="submit" disabled={!title.trim()}>
                <span className="tp-icon">＋</span>
                Add task
              </button>

              {error && <div className="tp-alert">{error}</div>}
            </form>

            <div className="tp-divider" />

            <div className="tp-controls">
              <label className="tp-label">
                Search
                <input
                  className="tp-input"
                  placeholder="Search tasks…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>

              <div className="tp-seg">
                <button
                  className={segClass(filter === "ALL")}
                  onClick={() => setFilter("ALL")}
                  type="button"
                >
                  All
                </button>
                <button
                  className={segClass(filter === "OPEN")}
                  onClick={() => setFilter("OPEN")}
                  type="button"
                >
                  Open
                </button>
                <button
                  className={segClass(filter === "DONE")}
                  onClick={() => setFilter("DONE")}
                  type="button"
                >
                  Done
                </button>
              </div>
            </div>
          </section>

          {/* Right: list */}
          <section className="tp-card tp-cardList">
            <div className="tp-cardHead tp-cardHeadList">
              <div>
                <h2 className="tp-cardTitle">Your tasks</h2>
                <p className="tp-cardHint">
                  {loading ? "Loading…" : `${visible.length} shown • ${stats.open} open`}
                </p>
              </div>
            </div>

            {loading ? (
              <div className="tp-skeletonWrap">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div className="tp-skeletonRow" key={i}>
                    <div className="tp-skeletonIcon" />
                    <div className="tp-skeletonLines">
                      <div className="tp-skeletonLine tp-w70" />
                      <div className="tp-skeletonLine tp-w40" />
                    </div>
                  </div>
                ))}
              </div>
            ) : visible.length === 0 ? (
              <div className="tp-empty">
                <div className="tp-emptyIcon">✨</div>
                <div className="tp-emptyTitle">No tasks found</div>
                <div className="tp-emptyText">
                  Try clearing filters/search, or add a new task on the left.
                </div>
              </div>
            ) : (
              <ul className="tp-list">
                {visible.map((t) => {
                  const done = t.status === "DONE";
                  const busy = busyId === t.id;

                  return (
                    <li className={`tp-item ${done ? "is-done" : ""}`} key={t.id}>
                      <button
                        className={`tp-check ${done ? "is-done" : ""}`}
                        onClick={() => !done && onComplete(t.id)}
                        disabled={done || busy}
                        title={done ? "Completed" : "Mark complete"}
                      >
                        {done ? "✓" : "○"}
                      </button>

                      <div className="tp-itemBody">
                        <div className="tp-itemTop">
                          <div className="tp-itemTitle">{t.title}</div>
                          {done && <span className="tp-pill">Done</span>}
                        </div>
                        <div className="tp-itemMeta">Updated {formatRelativeTime(t.updatedAt)}</div>
                      </div>

                      <div className="tp-actions">
                        {!done && (
                          <button
                            className="tp-btn tp-btn-ghost tp-btn-sm"
                            onClick={() => onComplete(t.id)}
                            disabled={busy}
                          >
                            Complete
                          </button>
                        )}
                        <button
                          className="tp-btn tp-btn-danger tp-btn-sm"
                          onClick={() => onDelete(t.id)}
                          disabled={busy}
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>

        <footer className="tp-footer">
          Tip: More about the DDD core (Value Objects, Aggregate, Repository, Domain Events) in README.
        </footer>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="tp-stat">
      <span className="tp-statLabel">{label}</span>
      <span className="tp-statValue">{value}</span>
    </div>
  );
}

function segClass(active: boolean) {
  return `tp-segBtn ${active ? "is-active" : ""}`;
}

function formatRelativeTime(iso: string) {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const s = Math.max(0, Math.floor(diff / 1000));
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  return `${days}d ago`;
}
