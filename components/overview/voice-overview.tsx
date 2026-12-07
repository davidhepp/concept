"use client";

import { useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock3, Headphones, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatVoiceTime } from "@/lib/voice/format";
import type { VoiceOverview as Overview } from "@/lib/voice/types";
import { VoiceChart } from "./voice-chart";
import { VoicePeriodSwitcher } from "./voice-period-switcher";
import { voicePeriods, type VoicePeriod } from "@/lib/voice/period";

export function VoiceOverview({ overview }: { overview: Overview }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const periodDescription = voicePeriods[overview.period].description;
  function changePeriod(period: VoicePeriod) {
    if (period === overview.period) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("period", period);
    startTransition(() => router.replace(`/dashboard?${params}`, { scroll: false }));
  }
  useEffect(() => {
    const timer = setInterval(() => {
      if (!pending && document.visibilityState === "visible") router.refresh();
    }, 30_000);
    return () => clearInterval(timer);
  }, [router, pending]);
  const metrics = [
    {
      label: "Total time in voice",
      value: formatVoiceTime(overview.totalSeconds),
      icon: Clock3,
    },
    { label: "In voice now", value: overview.online, icon: Headphones },
    {
      label: overview.you
        ? `Your voice time · #${overview.you.rank}`
        : "Your voice time",
      value: formatVoiceTime(overview.you?.seconds ?? 0),
      icon: User,
    },
  ];
  return (
    <div className="space-y-6" aria-busy={pending}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground" aria-live="polite">{periodDescription}</p>
        <VoicePeriodSwitcher period={overview.period} pending={pending} onChange={changePeriod} />
      </div>
      <div className={`space-y-6 transition-opacity ${pending ? "opacity-50" : ""}`}>
      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="flex items-center justify-between">
              <CardDescription>{metric.label}</CardDescription>
              <metric.icon
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">
                {metric.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      {!overview.connected && (
        <p role="status" className="text-xs text-muted-foreground">
          {overview.lastSeen
            ? "Tracker offline. Showing the last confirmed activity."
            : "Waiting for the Discord tracker to connect. Activity will appear here after members join voice."}
        </p>
      )}
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Most active in voice</CardTitle>
            <CardDescription>Top 10 members · {periodDescription.toLowerCase()}</CardDescription>
          </CardHeader>
          <CardContent>
            {overview.users.length ? (
              <VoiceChart users={overview.users} currentUserId={overview.you?.userId} />
            ) : (
              <div className="flex h-64 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
                No voice activity yet
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Member ranking</CardTitle>
            <CardDescription>
              Top 20 · {periodDescription.toLowerCase()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-9">#</TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overview.users.map((user) => (
                  <TableRow
                    key={user.userId}
                    className={
                      user.accountUserId === overview.you?.accountUserId &&
                      overview.you
                        ? "bg-muted/40"
                        : undefined
                    }
                  >
                    <TableCell className="text-muted-foreground tabular-nums">
                      {user.rank}
                    </TableCell>
                    <TableCell>
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar className="size-7 shrink-0">
                          <AvatarImage src={user.avatar ?? undefined} alt="" />
                          <AvatarFallback>
                            {user.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="max-w-28 truncate sm:max-w-40">
                          {user.name}
                        </span>
                        {user.accountUserId && user.accountUserId === overview.you?.accountUserId && (
                          <Badge variant="outline" className="shrink-0">
                            You
                          </Badge>
                        )}
                        {user.online && (
                          <Badge variant="secondary" className="shrink-0">
                            In voice
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right font-medium tabular-nums">
                      {formatVoiceTime(user.seconds)}
                    </TableCell>
                  </TableRow>
                ))}
                {!overview.users.length && (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No members ranked yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
}
