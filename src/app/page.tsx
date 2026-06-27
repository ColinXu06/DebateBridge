"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase-client";
import type { Coach } from "@/lib/types";
import { experienceSortValue } from "@/lib/types";
import { CoachCard, CoachDetail, winRate } from "@/components/CoachCard";
import { FilterBar, type SortKey, type ExperienceFilter } from "@/components/FilterBar";

const DEFAULT_PRICE_CEILING = 150;

function parseResponseHours(text: string): number {
  // Pulls the first number out of strings like "~2 hrs" or "~1 day" for sorting.
  const match = text.match(/[\d.]+/);
  const num = match ? parseFloat(match[0]) : 999;
  return /day/i.test(text) ? num * 24 : num;
}

export default function HomePage() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [experience, setExperience] = useState<ExperienceFilter>("");
  const [sort, setSort] = useState<SortKey>("rank");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // The slider's max is driven by the highest price actually listed, so it
  // stays useful as listings come and go rather than being hardcoded.
  const [priceCeiling, setPriceCeiling] = useState(DEFAULT_PRICE_CEILING);
  const [priceMax, setPriceMax] = useState(DEFAULT_PRICE_CEILING);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("coaches")
      .select("*")
      .eq("status", "published")
      .then(({ data, error }) => {
        if (error) {
          setError(error.message);
        } else {
          const list = data ?? [];
          setCoaches(list);
          if (list.length > 0) {
            setSelectedId(list[0].id);
            const maxPrice = Math.max(...list.map((c) => c.price));
            const ceiling = Math.max(DEFAULT_PRICE_CEILING, Math.ceil(maxPrice / 10) * 10);
            setPriceCeiling(ceiling);
            setPriceMax(ceiling);
          }
        }
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    let list = coaches.filter((c) => {
      const matchesExperience = !experience || c.experience_level === experience;
      const matchesPrice = priceMax >= priceCeiling || c.price <= priceMax;
      return matchesExperience && matchesPrice;
    });

    if (sort === "price-low") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === "response") {
      list = [...list].sort(
        (a, b) => parseResponseHours(a.response_time) - parseResponseHours(b.response_time)
      );
    } else if (sort === "experience") {
      list = [...list].sort(
        (a, b) => experienceSortValue(b) - experienceSortValue(a)
      );
    } else {
      list = [...list].sort(
        (a, b) =>
          winRate(b.record_wins, b.record_losses) -
          winRate(a.record_wins, a.record_losses)
      );
    }
    return list;
  }, [coaches, experience, priceMax, priceCeiling, sort]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-medium">Find a Public Forum coach</h1>
          <p className="text-sm text-black/50 dark:text-white/50">
            Listings update live as coaches set their hours
          </p>
        </div>
        <Link
          href="/coach/new"
          className="whitespace-nowrap rounded-lg border border-black/10 px-3 py-2 text-sm hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
        >
          + List yourself
        </Link>
      </div>

      <FilterBar
        experience={experience}
        setExperience={setExperience}
        priceMax={priceMax}
        setPriceMax={setPriceMax}
        priceCeiling={priceCeiling}
        sort={sort}
        setSort={setSort}
      />

      {loading && (
        <p className="py-8 text-center text-sm text-black/40">Loading coaches…</p>
      )}

      {error && (
        <p className="py-8 text-center text-sm text-red-500">
          Couldn&apos;t load listings: {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <p className="mb-2.5 text-sm text-black/50 dark:text-white/50">
            {filtered.length} {filtered.length === 1 ? "coach" : "coaches"} found
          </p>

          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-black/40">
              No coaches match these filters yet. Try widening your search.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filtered.map((coach) => (
                <div key={coach.id} className="contents">
                  <CoachCard
                    coach={coach}
                    selected={coach.id === selectedId}
                    onSelect={() =>
                      setSelectedId(selectedId === coach.id ? null : coach.id)
                    }
                  />
                  {coach.id === selectedId && <CoachDetail coach={coach} />}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
