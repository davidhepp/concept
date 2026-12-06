"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { Tierlist } from "@/lib/tierlists/repository";
import { Button } from "@/components/ui/button";
import { BoardView } from "./board-view";
import { TierlistEditor } from "./tierlist-editor";

export function TierlistWorkspace({ tierlist }: { tierlist: Tierlist }) {
  const { data: session } = authClient.useSession();
  const [editingAs, setEditingAs] = useState<string | null>(null);
  const [savedTierlist, setSavedTierlist] = useState<Tierlist | null>(null);
  const current =
    savedTierlist?.id === tierlist.id &&
    savedTierlist.version >= tierlist.version
      ? savedTierlist
      : tierlist;
  const canEdit = Boolean(
    session &&
    (session.user.id === current.authorId ||
      session.user.role?.split(",").includes("admin")),
  );

  if (canEdit && session && editingAs === `${current.id}:${session.user.id}`) {
    return (
      <TierlistEditor
        key={current.id}
        tierlist={current}
        onClose={() => setEditingAs(null)}
        onSaved={(saved) => {
          setSavedTierlist(saved);
          setEditingAs(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-2xl font-semibold">
            {current.title}
          </h2>
          <p className="mt-2 text-xs text-muted-foreground">
            By {current.authorName}
          </p>
          {current.description && (
            <p className="mt-4 whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {current.description}
            </p>
          )}
        </div>
        {canEdit && session && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="lg"
              onClick={() => setEditingAs(`${current.id}:${session.user.id}`)}
            >
              <Pencil aria-hidden="true" />
              Edit tierlist
            </Button>
          </div>
        )}
      </div>
      <BoardView board={current.board} />
    </div>
  );
}
