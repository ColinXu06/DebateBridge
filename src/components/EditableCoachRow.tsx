"use client";

import { useState } from "react";
import type { Coach, ExperienceLevel } from "@/lib/types";
import { experienceLabel } from "@/lib/types";

export function EditableCoachRow({
  coach,
  password,
  onChanged,
}: {
  coach: Coach;
  password: string;
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Coach>(coach);

  async function callApi(method: "PATCH" | "DELETE", body?: object) {
    setSaving(true);
    const res = await fetch(`/api/admin/coaches/${coach.id}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": password,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    setSaving(false);
    if (res.ok) onChanged();
    else alert("Something went wrong saving that change.");
  }

  function setField<K extends keyof Coach>(key: K, value: Coach[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  const statusColors: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    published: "bg-green-500/10 text-green-600 dark:text-green-400",
    rejected: "bg-red-500/10 text-red-600 dark:text-red-400",
  };

  const inputClass =
    "w-full rounded-md border border-black/10 bg-white px-2 py-1 text-sm dark:border-white/10 dark:bg-black";

  return (
    <div className="rounded-xl border border-black/10 p-4 dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="font-medium">{coach.name}</p>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[coach.status]}`}
          >
            {coach.status}
          </span>
        </div>
        <div className="flex gap-2">
          {coach.status !== "published" && (
            <button
              disabled={saving}
              onClick={() => callApi("PATCH", { status: "published" })}
              className="rounded-md border border-black/10 px-2.5 py-1 text-xs hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
            >
              Approve
            </button>
          )}
          {coach.status !== "rejected" && (
            <button
              disabled={saving}
              onClick={() => callApi("PATCH", { status: "rejected" })}
              className="rounded-md border border-black/10 px-2.5 py-1 text-xs hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
            >
              Reject
            </button>
          )}
          <button
            disabled={saving}
            onClick={() => setEditing((e) => !e)}
            className="rounded-md border border-black/10 px-2.5 py-1 text-xs hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
          >
            {editing ? "Cancel" : "Edit"}
          </button>
          <button
            disabled={saving}
            onClick={() => {
              if (confirm(`Delete ${coach.name}'s listing permanently?`)) {
                callApi("DELETE");
              }
            }}
            className="rounded-md border border-red-500/20 px-2.5 py-1 text-xs text-red-500 hover:bg-red-500/10"
          >
            Delete
          </button>
        </div>
      </div>

      {!editing && (
        <p className="mt-2 text-sm text-black/50 dark:text-white/50">
          ${coach.price}/{coach.price_unit} · {experienceLabel(coach)} ·{" "}
          {coach.record_wins}-{coach.record_losses} · {coach.contact_email}
        </p>
      )}

      {editing && (
        <div className="mt-3 flex flex-col gap-3 border-t border-black/10 pt-3 dark:border-white/10">
          <div>
            <label className="mb-1 block text-xs text-black/50">Name</label>
            <input
              className={inputClass}
              value={draft.name}
              onChange={(e) => setField("name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs text-black/50">Price</label>
              <input
                type="number"
                className={inputClass}
                value={draft.price}
                onChange={(e) => setField("price", Number(e.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-black/50">Per</label>
              <select
                className={inputClass}
                value={draft.price_unit}
                onChange={(e) => setField("price_unit", e.target.value)}
              >
                <option value="hr">hour</option>
                <option value="session">session</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-black/50">
              Experience
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["first_year", "First-year"],
                  ["high_schooler", "High schooler"],
                  ["years", "Years"],
                ] as [ExperienceLevel, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setField("experience_level", value)}
                  className={`rounded-md border px-2 py-1 text-xs ${
                    draft.experience_level === value
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-black/10 dark:border-white/10"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {draft.experience_level === "years" && (
              <input
                type="number"
                className={`${inputClass} mt-1.5`}
                value={draft.experience_years}
                onChange={(e) =>
                  setField("experience_years", Number(e.target.value))
                }
                placeholder="Years"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs text-black/50">Wins</label>
              <input
                type="number"
                className={inputClass}
                value={draft.record_wins}
                onChange={(e) => setField("record_wins", Number(e.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-black/50">Losses</label>
              <input
                type="number"
                className={inputClass}
                value={draft.record_losses}
                onChange={(e) => setField("record_losses", Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-black/50">
              Response time
            </label>
            <input
              className={inputClass}
              value={draft.response_time}
              onChange={(e) => setField("response_time", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-black/50">
              Availability
            </label>
            <input
              className={inputClass}
              value={draft.availability}
              onChange={(e) => setField("availability", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-black/50">Bio</label>
            <textarea
              className={inputClass}
              rows={3}
              value={draft.bio}
              onChange={(e) => setField("bio", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-black/50">
              Contact email
            </label>
            <input
              className={inputClass}
              value={draft.contact_email}
              onChange={(e) => setField("contact_email", e.target.value)}
            />
          </div>

          <button
            disabled={saving}
            onClick={() =>
              callApi("PATCH", {
                name: draft.name,
                price: draft.price,
                price_unit: draft.price_unit,
                experience_level: draft.experience_level,
                experience_years: draft.experience_years,
                record_wins: draft.record_wins,
                record_losses: draft.record_losses,
                response_time: draft.response_time,
                availability: draft.availability,
                bio: draft.bio,
                contact_email: draft.contact_email,
              }).then(() => setEditing(false))
            }
            className="self-start rounded-md border border-black/10 bg-black px-3 py-1.5 text-xs font-medium text-white dark:border-white/10 dark:bg-white dark:text-black"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      )}
    </div>
  );
}
