"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { PlatformSettings as Settings, PlatformRoleRule } from "@/lib/platform/types";
import { savePlatformSettingsAction } from "@/lib/platform/actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function PlatformSettings({ initial }: { initial: Settings }) {
  const [settings, setSettings] = useState(initial);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  function updateRule(index: number, patch: Partial<PlatformRoleRule>) {
    setSettings((current) => ({ ...current, roles: current.roles.map((rule, i) => i === index ? { ...rule, ...patch } : rule) }));
    setMessage(undefined);
  }
  return (
    <form className="mx-auto max-w-4xl space-y-6" onSubmit={async (event) => {
      event.preventDefault();
      if (pending) return;
      setPending(true); setError(undefined); setMessage(undefined);
      try {
        const result = await savePlatformSettingsAction(settings);
        if (result.error) setError(result.error);
        else if (result.settings) { setSettings(result.settings); setMessage("Settings saved."); }
      } catch { setError("Unable to save settings. Please try again."); }
      finally { setPending(false); }
    }}>
      <h2 className="text-xl font-semibold">Platform settings</h2>
      <fieldset disabled={pending} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Discord server</CardTitle><CardDescription>The server used for voice activity, role checks, and badges.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <Label htmlFor="discord-guild-id">Server ID</Label>
            <Input id="discord-guild-id" inputMode="numeric" value={settings.guildId} maxLength={20} required pattern="[0-9]{17,20}" onChange={(event) => { setSettings((current) => ({ ...current, guildId: event.target.value })); setMessage(undefined); }} />
            <p className="text-xs text-muted-foreground">Install the bot in the selected server before switching. Previous activity stays associated with its original server.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Role rules</CardTitle><CardDescription>Approve members automatically or show a badge when they hold a Discord role.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            {settings.roles.map((rule, index) => (
              <div key={index} className="space-y-4 rounded-lg border p-4">
                <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <div className="space-y-2"><Label htmlFor={`role-${index}`}>Discord role ID</Label><Input id={`role-${index}`} inputMode="numeric" required pattern="[0-9]{17,20}" maxLength={20} value={rule.roleId} onChange={(event) => updateRule(index, { roleId: event.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor={`label-${index}`}>Badge label</Label><Input id={`label-${index}`} required maxLength={24} value={rule.label} onChange={(event) => updateRule(index, { label: event.target.value })} /></div>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${rule.label || "role"} rule`} onClick={() => { setSettings((current) => ({ ...current, roles: current.roles.filter((_, i) => i !== index) })); setMessage(undefined); }}><Trash2 aria-hidden="true" /></Button>
                </div>
                <div className="flex flex-wrap gap-x-8 gap-y-3">
                  <div className="flex items-center gap-2"><Switch id={`approve-${index}`} checked={rule.autoApprove} onCheckedChange={(checked) => updateRule(index, { autoApprove: checked })} /><Label htmlFor={`approve-${index}`}>Automatic approval</Label></div>
                  <div className="flex items-center gap-2"><Switch id={`badge-${index}`} checked={rule.showBadge} onCheckedChange={(checked) => updateRule(index, { showBadge: checked })} /><Label htmlFor={`badge-${index}`}>Show sidebar badge</Label></div>
                </div>
              </div>
            ))}
            {!settings.roles.length && <p className="text-sm text-muted-foreground">No role rules. New accounts require manual approval.</p>}
            <Button type="button" variant="outline" disabled={settings.roles.length >= 20} onClick={() => setSettings((current) => ({ ...current, roles: [...current.roles, { roleId: "", label: "", autoApprove: false, showBadge: true }] }))}><Plus aria-hidden="true" />Add role rule</Button>
            <p className="text-xs text-muted-foreground">Automatic approval grants normal user access. Bans and explicit admin revocations take priority. Removing a rule does not revoke previous approvals.</p>
            <p className="text-xs text-muted-foreground">Members who signed in before role checks were enabled need to sign in again to authorize Discord membership checks.</p>
          </CardContent>
        </Card>
        {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save settings"}</Button>
      </fieldset>
    </form>
  );
}
