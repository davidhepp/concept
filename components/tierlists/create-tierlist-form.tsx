"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTierlistAction } from "@/lib/tierlists/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function CreateTierlistForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  return (
    <form
      className="max-w-md space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const title = new FormData(event.currentTarget).get("title");
        setBusy(true);
        setError(undefined);
        try {
          const result = await createTierlistAction(title);
          if (result.error) {
            setError(result.error);
            setBusy(false);
          } else if (result.id) router.push(`/tierlists/${result.id}`);
        } catch {
          setError("Unable to create the tierlist. Try again.");
          setBusy(false);
        }
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          placeholder="My tierlist"
          maxLength={100}
          required
          disabled={busy}
          className="h-10"
        />
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={busy} size="lg">
        {busy ? "Creating…" : "Create tierlist"}
      </Button>
    </form>
  );
}
