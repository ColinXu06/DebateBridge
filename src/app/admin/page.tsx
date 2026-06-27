"use client";

import { useEffect, useState } from "react";
import type { Coach } from "@/lib/types";
import { EditableCoachRow } from "@/components/EditableCoachRow";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(pw: string) {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/coaches", {
      headers: { "x-admin-password": pw },
    });
    setLoading(false);
    if (res.status === 401) {
      setError("Wrong password.");
      setAuthed(false);
      return;
    }
    const data = await res.json();
    setCoaches(data.coaches);
    setAuthed(true);
    setPassword(pw);
  }

  // Re-check stored password on mount so a refresh doesn't log you out.
  useEffect(() => {
    async function rehydrate() {
      const stored = sessionStorage.getItem("admin-password");
      if (!stored) return;
      await load(stored);
    }
    rehydrate();
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    sessionStorage.setItem("admin-password", password);
    load(password);
  }

  if (!authed) {
    return (
      <main className="mx-auto max-w-sm px-4 py-16">
        <h1 className="mb-4 text-xl font-medium">Admin login</h1>
        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="rounded-lg border border-black/10 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-black"
          />
          <button
            type="submit"
            className="rounded-lg border border-black/10 bg-black px-3 py-2 text-sm font-medium text-white dark:border-white/10 dark:bg-white dark:text-black"
          >
            Log in
          </button>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </form>
      </main>
    );
  }

  const pending = coaches.filter((c) => c.status === "pending");
  const published = coaches.filter((c) => c.status === "published");
  const rejected = coaches.filter((c) => c.status === "rejected");

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-medium">Admin</h1>

      {loading && <p className="text-sm text-black/40">Loading…</p>}

      {!loading && (
        <div className="flex flex-col gap-8">
          <section>
            <h2 className="mb-3 text-sm font-medium text-black/50 dark:text-white/50">
              Pending review ({pending.length})
            </h2>
            <div className="flex flex-col gap-3">
              {pending.length === 0 && (
                <p className="text-sm text-black/40">Nothing waiting on you.</p>
              )}
              {pending.map((c) => (
                <EditableCoachRow
                  key={c.id}
                  coach={c}
                  password={password}
                  onChanged={() => load(password)}
                />
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-medium text-black/50 dark:text-white/50">
              Published ({published.length})
            </h2>
            <div className="flex flex-col gap-3">
              {published.map((c) => (
                <EditableCoachRow
                  key={c.id}
                  coach={c}
                  password={password}
                  onChanged={() => load(password)}
                />
              ))}
            </div>
          </section>

          {rejected.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-medium text-black/50 dark:text-white/50">
                Rejected ({rejected.length})
              </h2>
              <div className="flex flex-col gap-3">
                {rejected.map((c) => (
                  <EditableCoachRow
                    key={c.id}
                    coach={c}
                    password={password}
                    onChanged={() => load(password)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
