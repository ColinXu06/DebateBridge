"use client";

import { FORMAT_OPTIONS } from "@/lib/types";

export type SortKey = "rank" | "price-low" | "response";
export type PriceRange = "" | "0-50" | "50-90" | "90-999";

export function FilterBar({
  format,
  setFormat,
  price,
  setPrice,
  sort,
  setSort,
}: {
  format: string;
  setFormat: (v: string) => void;
  price: PriceRange;
  setPrice: (v: PriceRange) => void;
  sort: SortKey;
  setSort: (v: SortKey) => void;
}) {
  const selectClass =
    "flex-1 min-w-[140px] rounded-lg border border-black/10 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-black";

  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <select
        className={selectClass}
        value={format}
        onChange={(e) => setFormat(e.target.value)}
      >
        <option value="">Any format</option>
        {FORMAT_OPTIONS.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>

      <select
        className={selectClass}
        value={price}
        onChange={(e) => setPrice(e.target.value as PriceRange)}
      >
        <option value="">Any price</option>
        <option value="0-50">$0 - $50/hr</option>
        <option value="50-90">$50 - $90/hr</option>
        <option value="90-999">$90+/hr</option>
      </select>

      <select
        className={selectClass}
        value={sort}
        onChange={(e) => setSort(e.target.value as SortKey)}
      >
        <option value="rank">Sort: top record</option>
        <option value="price-low">Sort: price low to high</option>
        <option value="response">Sort: fastest response</option>
      </select>
    </div>
  );
}
