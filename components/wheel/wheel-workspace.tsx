"use client";

import { useState } from "react";
import { Trophy, List, Headphones, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { isApprovedUser } from "@/lib/membership/policy";
import {
  customWheelEntries,
  MAX_WHEEL_ENTRIES,
  WHEEL_COLORS,
} from "@/lib/wheel/spin";
import type { WheelEntry } from "@/lib/wheel/types";
import { useWheelSpin } from "@/hooks/use-wheel-spin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { WheelDisc } from "./wheel-disc";
import { VoiceChannelPicker } from "./voice-channel-picker";

export function WheelWorkspace() {
  const { data: session } = authClient.useSession();
  const approved = Boolean(session && isApprovedUser(session.user));
  const [source, setSource] = useState<"custom" | "voice">("custom");
  const [draft, setDraft] = useState("");
  const [voiceEntries, setVoiceEntries] = useState<WheelEntry[]>([]);
  const [channelName, setChannelName] = useState("");
  const [voiceOwner, setVoiceOwner] = useState<string>();
  const labels = customWheelEntries(draft);
  const error =
    labels.length > MAX_WHEEL_ENTRIES
      ? `Use up to ${MAX_WHEEL_ENTRIES} entries.`
      : labels.some((label) => label.length > 80)
        ? "Keep each entry under 80 characters."
        : undefined;
  const custom = labels
    .slice(0, MAX_WHEEL_ENTRIES)
    .map((label, index) => ({ id: `custom-${index}`, label }));
  const canUseVoice = approved && voiceOwner === session?.user.id;
  const entries =
    source === "custom" ? custom : canUseVoice ? voiceEntries : [];
  const { rotor, spin, spinning, winner, clearWinner } = useWheelSpin();
  const visibleWinner = source === "custom" || canUseVoice ? winner : null;
  const invalid = source === "custom" && Boolean(error);
  const odds = entries.length
    ? new Intl.NumberFormat("en", { maximumFractionDigits: 2 }).format(
        100 / entries.length,
      )
    : "0";
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h2 className="text-xl font-semibold">Wheel</h2>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]">
        <Card className="min-w-0 overflow-hidden bg-gradient-to-br from-card via-card to-violet-950/15">
          <CardContent className="px-3 py-5 sm:px-6">
            <WheelDisc
              entries={entries}
              spinning={spinning}
              disabled={invalid}
              rotor={rotor}
              onSpin={() => {
                void spin(entries);
              }}
            />
            <div
              className="min-h-24 px-4 pb-2 text-center"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              {visibleWinner ? (
                <div className="animate-in fade-in slide-in-from-bottom-2 space-y-2 motion-reduce:animate-none">
                  <div className="flex items-center justify-center gap-2 text-xs font-medium text-violet-300">
                    <Trophy className="size-4" aria-hidden="true" />
                    Selected
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    {visibleWinner.avatar && (
                      <Avatar className="size-9">
                        <AvatarImage src={visibleWinner.avatar} alt="" />
                        <AvatarFallback>
                          {visibleWinner.label.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <p className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">
                      {visibleWinner.label}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="pt-4 text-sm text-muted-foreground">
                  {spinning
                    ? "Choosing…"
                    : entries.length
                      ? `${entries.length} entries · ${odds}% each`
                      : "Add entries to spin"}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fill the wheel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <ToggleGroup
                value={[source]}
                spacing={0}
                variant="outline"
                disabled={spinning}
                aria-label="Entry source"
                onValueChange={(values) => {
                  if (values[0] === "custom" || values[0] === "voice") {
                    setSource(values[0]);
                    clearWinner();
                  }
                }}
                className="w-full"
              >
                <ToggleGroupItem value="custom" className="flex-1">
                  <List aria-hidden="true" />
                  Custom
                </ToggleGroupItem>
                <ToggleGroupItem value="voice" className="flex-1">
                  <Headphones aria-hidden="true" />
                  Voice channel
                </ToggleGroupItem>
              </ToggleGroup>
              {source === "custom" ? (
                <div className="space-y-2">
                  <Label htmlFor="wheel-entries">Entries</Label>
                  <Textarea
                    id="wheel-entries"
                    value={draft}
                    maxLength={10000}
                    rows={8}
                    disabled={spinning}
                    placeholder={"One entry per line"}
                    className="resize-y text-sm"
                    onChange={(event) => {
                      setDraft(event.target.value);
                      clearWinner();
                    }}
                    aria-describedby={error ? "wheel-entry-error" : undefined}
                    aria-invalid={Boolean(error)}
                  />
                  {error && (
                    <p
                      id="wheel-entry-error"
                      role="alert"
                      className="text-xs text-destructive"
                    >
                      {error}
                    </p>
                  )}
                </div>
              ) : (
                <VoiceChannelPicker
                  key={session?.user.id ?? "guest"}
                  approved={approved}
                  signedIn={Boolean(session)}
                  disabled={spinning}
                  onUse={(members, name) => {
                    setVoiceEntries(members);
                    setVoiceOwner(session?.user.id);
                    setChannelName(name);
                    clearWinner();
                  }}
                />
              )}
            </CardContent>
          </Card>
          {entries.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="min-w-0 truncate">
                  {source === "voice" ? channelName : "On the wheel"}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={spinning}
                  onClick={() => {
                    if (source === "custom") setDraft("");
                    else {
                      setVoiceEntries([]);
                      setChannelName("");
                    }
                    clearWinner();
                  }}
                >
                  Clear
                </Button>
              </CardHeader>
              <CardContent>
                <ul
                  className="max-h-64 space-y-1 overflow-y-auto pr-1"
                  aria-label="Wheel entries"
                >
                  {entries.map((entry, index) => (
                    <li
                      key={entry.id}
                      className="flex items-center gap-2 rounded-md px-2 py-1.5"
                    >
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            WHEEL_COLORS[index % WHEEL_COLORS.length],
                        }}
                      />
                      <span
                        className="min-w-0 flex-1 truncate text-sm"
                        title={entry.label}
                      >
                        {entry.label}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        disabled={spinning}
                        aria-label={`Remove ${entry.label}`}
                        onClick={() => {
                          if (source === "custom")
                            setDraft(
                              labels.filter((_, i) => i !== index).join("\n"),
                            );
                          else
                            setVoiceEntries((current) =>
                              current.filter((item) => item.id !== entry.id),
                            );
                          clearWinner();
                        }}
                      >
                        <X aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
