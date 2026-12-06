"use client";

import { useState } from "react";
import Link from "next/link";
import { requestEditAccessAction } from "@/lib/tierlists/access-actions";
import { Button } from "@/components/ui/button";

export function RequestEditAccess({
  id,
  signedIn,
  requested,
  loading,
  onChanged,
}: {
  id: string;
  signedIn: boolean;
  requested: boolean;
  loading: boolean;
  onChanged: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  if (!signedIn)
    return (
      <Button
        nativeButton={false}
        variant="outline"
        render={<Link href="/login" />}
      >
        Sign in to request edit access
      </Button>
    );
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        disabled={pending || requested || loading}
        onClick={async () => {
          setPending(true);
          setError(undefined);
          try {
            const result = await requestEditAccessAction(id);
            if (result.error) setError(result.error);
            else await onChanged();
          } catch {
            setError("Unable to request access. Try again.");
          } finally {
            setPending(false);
          }
        }}
      >
        {requested
          ? "Access requested"
          : pending
            ? "Requesting…"
            : loading
              ? "Checking access…"
              : "Request edit access"}
      </Button>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
