export const voicePeriods = {
  day: { label: "Day", description: "Last 24 hours", days: 1 },
  month: { label: "Month", description: "Last 30 days", days: 30 },
  year: { label: "Year", description: "Last 365 days", days: 365 },
  all: { label: "All time", description: "All time", days: 0 },
} as const;

export type VoicePeriod = keyof typeof voicePeriods;

export function parseVoicePeriod(value: unknown): VoicePeriod {
  return value === "day" || value === "year" || value === "all" ? value : "month";
}
