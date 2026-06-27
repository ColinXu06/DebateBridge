"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-client";
import type { ExperienceLevel } from "@/lib/types";

export default function NewCoachPage() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState("hr");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>("years");
  const [experienceYears, setExperienceYears] = useState("");
  const [wins, setWins] = useState("");
  const [losses, setLosses] = useState("");
  const [responseTime, setResponseTime] = useState("");
  const [availability, setAvailability] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name || !price || !email) {
      setError("Name, price, and email are required.");
      return;
    }
    if (experienceLevel === "years" && !experienceYears) {
      setError("Enter your number of years coaching, or pick First-year / High schooler instead.");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { error: insertError } = await supabase.from("coaches").insert({
      name,
      price: Number(price),
      price_unit: priceUnit,
      experience_level: experienceLevel,
      experience_years: experienceLevel === "years" ? Number(experienceYears) || 0 : 0,
      record_wins: Number(wins) || 0,
      record_losses: Number(losses) || 0,
      response_time: responseTime || "Varies",
      availability: availability || "Contact for availability",
      bio,
      contact_email: email,
      icon: "ti-user",
      status: "pending",
    });
    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
    } else {
      setSubmitted(true);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-black";
  const labelClass = "mb-1 block text-sm font-medium";

  if (submitted) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-medium">Listing submitted</h1>
        <p className="text-sm text-black/50 dark:text-white/50">
          Thanks — your listing is waiting on a quick review before it appears
          publicly. You&apos;ll show up in search once it&apos;s approved.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-medium">List yourself as a coach</h1>
      <p className="mb-6 text-sm text-black/50 dark:text-white/50">
        Public Forum coaching only, for now. Listings are reviewed before they
        go live, usually within a day.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className={labelClass}>Name</label>
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Price</label>
            <input
              className={inputClass}
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="60"
            />
          </div>
          <div>
            <label className={labelClass}>Per</label>
            <select
              className={inputClass}
              value={priceUnit}
              onChange={(e) => setPriceUnit(e.target.value)}
            >
              <option value="hr">hour</option>
              <option value="session">session</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Experience</label>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["first_year", "First-year"],
                ["high_schooler", "High schooler"],
                ["years", "Years of experience"],
              ] as [ExperienceLevel, string][]
            ).map(([value, label]) => (
              <button
                type="button"
                key={value}
                onClick={() => setExperienceLevel(value)}
                className={`rounded-lg border px-3 py-1.5 text-sm ${
                  experienceLevel === value
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-black/10 dark:border-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {experienceLevel === "years" && (
            <input
              className={`${inputClass} mt-2`}
              type="number"
              min="0"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              placeholder="Number of years coaching"
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Wins</label>
            <input
              className={inputClass}
              type="number"
              min="0"
              value={wins}
              onChange={(e) => setWins(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>Losses</label>
            <input
              className={inputClass}
              type="number"
              min="0"
              value={losses}
              onChange={(e) => setLosses(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Typical response time</label>
          <input
            className={inputClass}
            value={responseTime}
            onChange={(e) => setResponseTime(e.target.value)}
            placeholder="~2 hrs"
          />
        </div>

        <div>
          <label className={labelClass}>Availability</label>
          <input
            className={inputClass}
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="Weekday evenings"
          />
        </div>

        <div>
          <label className={labelClass}>Short bio</label>
          <textarea
            className={inputClass}
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="What you specialize in, who you work best with..."
          />
        </div>

        <div>
          <label className={labelClass}>Contact email</label>
          <input
            className={inputClass}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <p className="mt-1 text-xs text-black/40 dark:text-white/40">
            This is what debaters will see and use to reach you.
          </p>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-lg border border-black/10 bg-black px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:border-white/10 dark:bg-white dark:text-black"
        >
          {submitting ? "Publishing…" : "Publish listing"}
        </button>
      </form>
    </main>
  );
}
