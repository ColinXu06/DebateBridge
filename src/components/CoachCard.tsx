"use client";

import type { Coach } from "@/lib/types";
import { experienceLabel } from "@/lib/types";
import {
  IconFlag,
  IconClock,
  IconCalendar,
  IconCalendarEvent,
} from "@tabler/icons-react";

function winRate(wins: number, losses: number) {
  const total = wins + losses;
  if (total === 0) return 0;
  return wins / total;
}

export function CoachCard({
  coach,
  selected,
  onSelect,
}: {
  coach: Coach;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`flex flex-col gap-3 rounded-xl p-4 text-left transition-colors ${
        selected
          ? "border-2 border-blue-500"
          : "border border-[0.5px] border-black/10 hover:border-black/20 dark:border-white/10"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-black/5 dark:bg-white/10">
            <span className="text-base text-black/60 dark:text-white/60">
              {coach.name.charAt(0)}
            </span>
          </div>
          <div>
            <p className="text-[15px] font-medium leading-tight">
              {coach.name}
            </p>
            <p className="text-xs text-black/50 dark:text-white/50">
              Public Forum
            </p>
          </div>
        </div>
        <p className="whitespace-nowrap font-mono text-[15px] font-medium">
          ${coach.price}
          <span className="text-[11px] text-black/40 dark:text-white/40">
            /{coach.price_unit}
          </span>
        </p>
      </div>
      <div className="flex gap-3.5 border-t border-black/10 pt-2.5 font-mono text-xs text-black/50 dark:border-white/10 dark:text-white/50">
        <span className="flex items-center gap-1">
          <IconFlag size={13} />
          {coach.record_wins}-{coach.record_losses}
        </span>
        <span className="flex items-center gap-1">
          <IconClock size={13} />
          {coach.response_time}
        </span>
        <span className="flex items-center gap-1">
          <IconCalendar size={13} />
          {experienceLabel(coach)}
        </span>
      </div>
    </button>
  );
}

export function CoachDetail({ coach }: { coach: Coach }) {
  return (
    <div className="col-span-full flex flex-col gap-2.5 rounded-xl bg-black/[0.03] p-5 dark:bg-white/[0.04]">
      <p className="text-sm leading-relaxed text-black/60 dark:text-white/60">
        {coach.bio}
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-xs dark:border-white/10 dark:bg-black">
          <IconCalendarEvent size={13} />
          {coach.availability}
        </span>
        <a
          href={`mailto:${coach.contact_email}?subject=Coaching inquiry`}
          className="rounded-lg border border-black/10 px-3 py-1.5 text-xs hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
        >
          Message {coach.name.split(" ")[0]} ↗
        </a>
      </div>
    </div>
  );
}

export { winRate };
