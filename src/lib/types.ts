export type CoachStatus = "pending" | "published" | "rejected";

export type Coach = {
  id: string;
  created_at: string;
  name: string;
  formats: string[];
  price: number;
  price_unit: string;
  years_experience: number;
  record_wins: number;
  record_losses: number;
  response_time: string;
  availability: string;
  bio: string;
  contact_email: string;
  icon: string;
  status: CoachStatus;
};

export const FORMAT_OPTIONS = [
  "PF",
  "LD",
  "Policy",
  "WSDC",
  "Congress",
] as const;

export type Format = (typeof FORMAT_OPTIONS)[number];
