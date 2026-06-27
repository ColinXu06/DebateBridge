export type CoachStatus = "pending" | "published" | "rejected";

export type ExperienceLevel = "first_year" | "high_schooler" | "years";

export type Coach = {
  id: string;
  created_at: string;
  name: string;
  price: number;
  price_unit: string;
  experience_level: ExperienceLevel;
  experience_years: number; // only meaningful when experience_level === "years"
  record_wins: number;
  record_losses: number;
  response_time: string;
  availability: string;
  bio: string;
  contact_email: string;
  icon: string;
  status: CoachStatus;
};

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  first_year: "First-year",
  high_schooler: "High schooler",
  years: "Years",
};

// Returns a single sortable/comparable number so first-year and high-schooler
// coaches can be ordered sensibly alongside coaches with a numeric year count.
// First-year coaches sort as 0 years; high schoolers sort just below that
// (treated as slightly less experienced than a first-year out-of-school coach,
// since "first-year" here means "first year coaching post-high-school").
export function experienceSortValue(coach: Coach): number {
  if (coach.experience_level === "high_schooler") return -1;
  if (coach.experience_level === "first_year") return 0;
  return coach.experience_years;
}

export function experienceLabel(coach: Coach): string {
  if (coach.experience_level === "first_year") return "First-year";
  if (coach.experience_level === "high_schooler") return "High schooler";
  return `${coach.experience_years}yr`;
}
