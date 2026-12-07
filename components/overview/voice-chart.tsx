"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { formatVoiceTime } from "@/lib/voice/format";
import type { VoiceUser } from "@/lib/voice/types";

const config = { seconds: { label: "Voice time", color: "var(--chart-1)" } } satisfies ChartConfig;

export function VoiceChart({ users }: { users: VoiceUser[] }) {
  const data = users.slice(0, 10).map((user) => ({ ...user, label: user.name.length > 18 ? `${user.name.slice(0, 17)}…` : user.name }));
  return (
    <ChartContainer config={config} className="aspect-auto w-full" style={{ height: Math.max(220, data.length * 38 + 28) }}>
      <BarChart accessibilityLayer data={data} layout="vertical" margin={{ left: 0, right: 12 }}>
        <CartesianGrid horizontal={false} strokeDasharray="3 3" />
        <YAxis dataKey="userId" type="category" width={108} tickLine={false} axisLine={false} tickFormatter={(id) => data.find((user) => user.userId === id)?.label ?? ""} />
        <XAxis type="number" dataKey="seconds" tickLine={false} axisLine={false} tickFormatter={(value: number) => value === 0 ? "0" : formatVoiceTime(value)} minTickGap={30} />
        <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.4 }} content={<ChartTooltipContent labelFormatter={(_, payload) => payload[0]?.payload.name} formatter={(value) => <span className="font-medium tabular-nums">{formatVoiceTime(Number(value))}</span>} />} />
        <Bar dataKey="seconds" fill="var(--color-seconds)" radius={[0, 4, 4, 0]} maxBarSize={22} />
      </BarChart>
    </ChartContainer>
  );
}
