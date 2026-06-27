"use client";

export type SortKey = "rank" | "price-low" | "response" | "experience";
export type ExperienceFilter = "" | "first_year" | "high_schooler" | "years";

export function FilterBar({
  experience,
  setExperience,
  priceMax,
  setPriceMax,
  priceCeiling,
  sort,
  setSort,
}: {
  experience: ExperienceFilter;
  setExperience: (v: ExperienceFilter) => void;
  priceMax: number;
  setPriceMax: (v: number) => void;
  priceCeiling: number;
  sort: SortKey;
  setSort: (v: SortKey) => void;
}) {
  const selectClass =
    "flex-1 min-w-[140px] rounded-lg border border-black/10 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-black";

  return (
    <div className="mb-4 flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <select
          className={selectClass}
          value={experience}
          onChange={(e) => setExperience(e.target.value as ExperienceFilter)}
        >
          <option value="">Any experience</option>
          <option value="first_year">First-year</option>
          <option value="high_schooler">High schooler</option>
          <option value="years">By years</option>
        </select>

        <select
          className={selectClass}
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
        >
          <option value="rank">Sort: top record</option>
          <option value="price-low">Sort: price low to high</option>
          <option value="response">Sort: fastest response</option>
          <option value="experience">Sort: most experienced</option>
        </select>
      </div>

      <div className="rounded-lg border border-black/10 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-black">
        <div className="mb-1.5 flex items-center justify-between text-xs text-black/50 dark:text-white/50">
          <span>Max price</span>
          <span className="font-mono">
            {priceMax >= priceCeiling ? `$${priceCeiling}+/hr` : `up to $${priceMax}/hr`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={priceCeiling}
          step={5}
          value={priceMax}
          onChange={(e) => setPriceMax(Number(e.target.value))}
          className="w-full accent-blue-500"
        />
      </div>
    </div>
  );
}
