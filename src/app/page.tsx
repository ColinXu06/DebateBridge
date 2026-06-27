"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase-client";
import type { Coach } from "@/lib/types";
import { CoachCard, CoachDetail, winRate } from "@/components/CoachCard";
import { FilterBar, type SortKey, type PriceRange } from "@/components/FilterBar";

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

  const [format, setFormat] = useState("");
  const [price, setPrice] = useState<PriceRange>("");
  const [sort, setSort] = useState<SortKey>("rank");
  const [selectedId, setSelectedId] = useState<string | null>(null);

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
          setCoaches(data ?? []);
          if (data && data.length > 0) setSelectedId(data[0].id);
        }
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    let list = coaches.filter((c) => {
      const matchesFormat = !format || c.formats.includes(format);
      const matchesPrice = (() => {
        if (!price) return true;
        const [lo, hi] = price.split("-").map(Number);
        return c.price >= lo && c.price <= hi;
      })();
      return matchesFormat && matchesPrice;
    });

    if (sort === "price-low") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === "response") {
      list = [...list].sort(
        (a, b) => parseResponseHours(a.response_time) - parseResponseHours(b.response_time)
      );
    } else {
      list = [...list].sort(
        (a, b) =>
          winRate(b.record_wins, b.record_losses) -
          winRate(a.record_wins, a.record_losses)
      );
    }
    return list;
  }, [coaches, format, price, sort]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-medium">Find a coach</h1>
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
        format={format}
        setFormat={setFormat}
        price={price}
        setPrice={setPrice}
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
