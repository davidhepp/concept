"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MAX_WHEEL_ENTRIES } from "@/lib/wheel/spin";
import type { WheelChannel, WheelEntry } from "@/lib/wheel/types";

export function VoiceChannelPicker({
  approved,
  signedIn,
  disabled,
  onUse,
}: {
  approved: boolean;
  signedIn: boolean;
  disabled: boolean;
  onUse: (entries: WheelEntry[], channel: string) => void;
}) {
  const [channels, setChannels] = useState<WheelChannel[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [loaded, setLoaded] = useState(false);
  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      if (!approved) return;
      setLoading(true);
      setError(undefined);
      try {
        const response = await fetch("/api/wheel/voice-channels", {
          cache: "no-store",
          signal,
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error ?? "Unable to load voice channels.");
        if (!signal?.aborted) {
          const nextChannels: WheelChannel[] = data.channels;
          setChannels(nextChannels);
          setSelectedId((current) =>
            nextChannels.some((channel) => channel.id === current)
              ? current
              : nextChannels.length === 1
                ? nextChannels[0].id
                : null,
          );
          setLoaded(true);
        }
      } catch (error) {
        if (!signal?.aborted) {
          setChannels([]);
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load voice channels.",
          );
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [approved],
  );
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void refresh(controller.signal);
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [refresh]);
  const selected = channels.find((channel) => channel.id === selectedId);
  if (!approved)
    return (
      <div className="space-y-3 rounded-lg border border-dashed p-5">
        <p className="text-sm text-muted-foreground">
          {signedIn
            ? "Your account needs approval to use Discord members."
            : "Sign in to fill the wheel with people from Discord."}
        </p>
        <Button
          nativeButton={false}
          variant="outline"
          render={<Link href={signedIn ? "/dashboard" : "/login"} />}
        >
          {signedIn ? "Check account access" : "Sign in with Discord"}
        </Button>
      </div>
    );
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="wheel-channel">Voice channel</Label>
        <div className="flex min-w-0 items-center gap-2">
          <Select
            items={channels.map((channel) => ({
              value: channel.id,
              label: `${channel.name} (${channel.members.length})`,
            }))}
            value={selected?.id ?? null}
            onValueChange={setSelectedId}
            disabled={disabled || loading || !channels.length}
          >
            <SelectTrigger
              id="wheel-channel"
              className="min-w-0 flex-1 data-[size=default]:h-9"
            >
              <SelectValue
                placeholder={loading ? "Loading channels…" : "Choose a channel"}
              />
            </SelectTrigger>
            <SelectContent>
              {channels.map((channel) => (
                <SelectItem key={channel.id} value={channel.id}>
                  {channel.name} ({channel.members.length})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-9 shrink-0"
            aria-label="Refresh voice channels"
            disabled={disabled || loading}
            onClick={() => {
              void refresh();
            }}
          >
            <RefreshCw
              className={loading ? "animate-spin" : ""}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {loaded && !loading && !error && !channels.length && (
        <p className="text-sm text-muted-foreground">
          No occupied voice channels are available.
        </p>
      )}
      {selected && selected.members.length > MAX_WHEEL_ENTRIES && (
        <p className="text-sm text-destructive">
          This channel exceeds the {MAX_WHEEL_ENTRIES}-entry limit.
        </p>
      )}
      <Button
        className="w-full"
        variant="secondary"
        disabled={
          disabled ||
          loading ||
          !selected ||
          selected.members.length > MAX_WHEEL_ENTRIES
        }
        onClick={() => {
          if (selected) onUse(selected.members, selected.name);
        }}
      >
        <Users aria-hidden="true" />
        Use channel members
      </Button>
    </div>
  );
}
