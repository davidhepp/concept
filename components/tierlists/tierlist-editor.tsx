"use client";

import type { ReactNode } from "react";
import type { Tierlist } from "@/lib/tierlists/repository";
import { useTierlistEditor } from "@/hooks/use-tierlist-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BoardEditor } from "./board-editor";
import { ImageUpload } from "./image-upload";
import { DeleteTierlistButton } from "./delete-tierlist-button";

export function TierlistEditor({
  tierlist,
  onClose,
  onSaved,
  canManage,
  managementActions,
}: {
  tierlist: Tierlist;
  canManage: boolean;
  managementActions?: ReactNode;
  onClose: () => void;
  onSaved: (tierlist: Tierlist) => void;
}) {
  const editor = useTierlistEditor(tierlist);
  const busy = editor.saving || editor.uploading;
  return (
    <div className="min-w-0 max-w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Edit tierlist</h2>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span
            role="status"
            className="break-words text-xs text-muted-foreground"
          >
            {editor.uploading
              ? "Uploading images…"
              : editor.dirty
                ? "Unsaved changes"
                : editor.message}
          </span>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            {editor.dirty ? "Discard changes" : "View tierlist"}
          </Button>
          <Button
            size="lg"
            onClick={async () => {
              const saved = await editor.save();
              if (saved) onSaved(saved);
            }}
            disabled={busy || !editor.dirty}
          >
            {editor.saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
      {editor.remoteChanged && !editor.error && (
        <Alert>
          <AlertDescription>
            Another editor saved changes. Separate edits will be merged when you
            save.
          </AlertDescription>
        </Alert>
      )}
      {editor.conflict && (
        <Button variant="outline" disabled={busy} onClick={editor.loadLatest}>
          Discard edits and load latest
        </Button>
      )}
      {editor.error && (
        <Alert variant="destructive">
          <AlertDescription>{editor.error}</AlertDescription>
        </Alert>
      )}
      <fieldset
        disabled={busy}
        className="min-w-0 space-y-6 disabled:opacity-70"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <Label htmlFor="tierlist-title">Title</Label>
            <Input
              id="tierlist-title"
              value={editor.title}
              maxLength={100}
              onChange={(event) => editor.setTitle(event.target.value)}
            />
          </div>
          <div className="min-w-0 space-y-2">
            <Label htmlFor="tierlist-description">Description</Label>
            <Textarea
              id="tierlist-description"
              value={editor.description}
              maxLength={1000}
              rows={2}
              onChange={(event) => editor.setDescription(event.target.value)}
            />
          </div>
        </div>
        <ImageUpload
          onUpload={editor.upload}
          disabled={busy || editor.board.items.length >= 100}
          uploading={editor.uploading}
        />
        <BoardEditor
          board={editor.board}
          onChange={editor.updateBoard}
          actions={canManage ? <>{managementActions}<DeleteTierlistButton id={tierlist.id} title={tierlist.title} disabled={busy} /></> : null}
        />
      </fieldset>
    </div>
  );
}
