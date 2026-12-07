"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import type { AccessEntry } from "@/lib/tierlists/access";
import { reviewEditAccessAction } from "@/lib/tierlists/access-actions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function EditAccessDialog({
  id,
  entries,
  onChanged,
  open,
  onOpenChange,
}: {
  id: string;
  entries: AccessEntry[];
  onChanged: () => Promise<void>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const requests = entries.filter((entry) => entry.status === "pending");
  async function review(userId: string, status: "approved" | "denied") {
    setPending(true);
    setError(undefined);
    try {
      const result = await reviewEditAccessAction(id, userId, status);
      if (result.error) setError(result.error);
      else await onChanged();
    } catch {
      setError("Unable to update access. Try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open === undefined && <DialogTrigger render={<Button variant="outline" size="lg" />}>
        <Users aria-hidden="true" />
        Edit access{requests.length ? ` (${requests.length})` : ""}
      </DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit access</DialogTitle>
          <DialogDescription>
            Approve requests and manage editors.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="max-h-80 space-y-3 overflow-y-auto">
          {!entries.length && (
            <p className="text-sm text-muted-foreground">No access requests.</p>
          )}
          {entries.map((entry) => (
            <div
              key={entry.userId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-medium">{entry.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {entry.status === "pending"
                    ? "Requesting edit access"
                    : "Editor"}
                </p>
              </div>
              <div className="flex gap-2">
                {entry.status === "pending" && (
                  <Button
                    disabled={pending}
                    onClick={() => review(entry.userId, "approved")}
                  >
                    Approve
                  </Button>
                )}
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() => review(entry.userId, "denied")}
                >
                  {entry.status === "pending" ? "Decline" : "Remove access"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
