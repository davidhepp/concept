"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { voicePeriods, type VoicePeriod } from "@/lib/voice/period";

export function VoicePeriodSwitcher({ period, pending, onChange }: {
  period: VoicePeriod;
  pending: boolean;
  onChange: (period: VoicePeriod) => void;
}) {
  return (
    <ToggleGroup
      aria-label="Activity period"
      value={[period]}
      disabled={pending}
      variant="outline"
      size="sm"
      spacing={0}
      onValueChange={(values) => {
        const next = values[0];
        if (next === "day" || next === "month" || next === "year" || next === "all") onChange(next);
      }}
    >
      {(Object.keys(voicePeriods) as VoicePeriod[]).map((value) => (
        <ToggleGroupItem key={value} value={value} className="min-w-16" aria-label={voicePeriods[value].description}>
          {voicePeriods[value].label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
