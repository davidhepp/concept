"use client";

import { useLayoutEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import type { Tierlist } from "@/lib/tierlists/repository";
import { useTierlistCollaboration } from "@/hooks/use-tierlist-collaboration";
import { BoardView } from "./board-view";
import { TierlistEditor } from "./tierlist-editor";
import { TierlistActions } from "./tierlist-actions";
import { RequestEditAccess } from "./request-edit-access";
import { isApprovedUser } from "@/lib/membership/policy";

export function TierlistWorkspace({ tierlist }: { tierlist: Tierlist }) {
  const { data: session, isPending } = authClient.useSession();
  const [editingAs, setEditingAs] = useState<string | null>(null);
  // Cache Components hides routes with Activity instead of unmounting them.
  // Reset transient edit mode when this route is hidden as well as on unmount.
  useLayoutEffect(() => () => setEditingAs(null), []);
  const [savedTierlist, setSavedTierlist] = useState<Tierlist | null>(null);
  const initial =
    savedTierlist?.id === tierlist.id &&
    savedTierlist.version >= tierlist.version
      ? savedTierlist
      : tierlist;
  const approved = Boolean(session && isApprovedUser(session.user));
  const collaboration = useTierlistCollaboration(initial, approved ? session?.user.id : undefined);
  const current = collaboration.tierlist;
  const canManage = Boolean(
    session && approved &&
    (collaboration.access?.canManage ??
      (session.user.id === current.authorId ||
        session.user.role?.split(",").includes("admin"))),
  );
  const canEdit = Boolean(
    session && approved && (collaboration.access?.canEdit ?? canManage),
  );
  if (canEdit && session && editingAs === `${current.id}:${session.user.id}`) {
    return (
      <div className="space-y-5">
        <TierlistEditor
          key={current.id}
          tierlist={current}
          renderActions={canManage ? (disabled) => <TierlistActions id={current.id} title={current.title} canManage={canManage} entries={collaboration.access?.entries ?? []} onChanged={collaboration.refresh} disabled={disabled} /> : undefined}
          onClose={() => setEditingAs(null)}
          onSaved={(saved) => {
            setSavedTierlist(saved);
            setEditingAs(null);
            void collaboration.refresh();
          }}
        />
      </div>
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
        <div className="flex flex-wrap items-center gap-2">
          {canEdit && session ? (
            <TierlistActions id={current.id} title={current.title} canManage={canManage} entries={collaboration.access?.entries ?? []} onChanged={collaboration.refresh} onEdit={() => setEditingAs(`${current.id}:${session.user.id}`)} />
          ) : (
            <RequestEditAccess
              id={current.id}
              signedIn={approved}
              requested={collaboration.access?.requestStatus === "pending"}
              loading={isPending || !collaboration.access}
              onChanged={collaboration.refresh}
            />
          )}
        </div>
      </div>
      {collaboration.error && (
        <p role="alert" className="text-xs text-destructive">
          {collaboration.error}
        </p>
      )}
      <BoardView board={current.board} />
    </div>
  );
}
