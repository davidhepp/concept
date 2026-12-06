"use client";

import { useEffect, useRef, useState } from "react";
import { saveTierlistAction } from "@/lib/tierlists/actions";
import { MAX_ITEMS, type Board, type TierItem } from "@/lib/tierlists/board";
import type { Tierlist } from "@/lib/tierlists/repository";

export function useTierlistEditor(tierlist: Tierlist) {
  const [title, setTitle] = useState(tierlist.title);
  const [description, setDescription] = useState(tierlist.description);
  const [board, setBoard] = useState<Board>(tierlist.board);
  const [version, setVersion] = useState(tierlist.version);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const locked = useRef(false);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function updateBoard(update: (current: Board) => Board) {
    setBoard(update);
    setDirty(true);
    setMessage(undefined);
  }
  async function save() {
    if (locked.current) return;
    locked.current = true;
    setSaving(true);
    setError(undefined);
    setMessage(undefined);
    try {
      const result = await saveTierlistAction(tierlist.id, {
        title,
        description,
        board,
        version,
      });
      if (result.error) setError(result.error);
      else if (result.version !== undefined) {
        setVersion(result.version);
        setDirty(false);
        setMessage("Saved.");
        return { ...tierlist, title, description, board, version: result.version };
      }
    } catch {
      setError("Unable to save. Your changes are still here; try again.");
    } finally {
      setSaving(false);
      locked.current = false;
    }
  }
  async function upload(files: File[]) {
    if (locked.current || !files.length) return;
    if (board.items.length + files.length > MAX_ITEMS) {
      setError(`A tierlist can have up to ${MAX_ITEMS} images.`);
      return;
    }
    locked.current = true;
    setUploading(true);
    setError(undefined);
    setMessage(undefined);
    const added: TierItem[] = [];
    const failures: string[] = [];
    for (const file of files) {
      if (
        file.size > 5 * 1024 * 1024 ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      ) {
        failures.push(`${file.name}: use PNG, JPEG, or WebP up to 5 MB.`);
        continue;
      }
      try {
        const body = new FormData();
        body.set("image", file);
        const response = await fetch(`/api/tierlists/${tierlist.id}/images`, {
          method: "POST",
          body,
        });
        const result = await response.json();
        if (!response.ok || !result.imageId)
          throw new Error(result.error ?? "Upload failed.");
        added.push({
          id: crypto.randomUUID(),
          imageId: result.imageId,
          label: file.name.replace(/\.[^.]+$/, "").slice(0, 100) || "Image",
          rowId: null,
        });
      } catch (error) {
        failures.push(
          `${file.name}: ${error instanceof Error ? error.message : "Upload failed."}`,
        );
      }
    }
    if (added.length)
      updateBoard((current) => ({
        ...current,
        items: [...current.items, ...added],
      }));
    if (failures.length) setError(failures.join(" "));
    setUploading(false);
    locked.current = false;
  }
  return {
    title,
    description,
    board,
    dirty,
    saving,
    uploading,
    message,
    error,
    setTitle: (value: string) => {
      setTitle(value);
      setDirty(true);
      setMessage(undefined);
    },
    setDescription: (value: string) => {
      setDescription(value);
      setDirty(true);
      setMessage(undefined);
    },
    updateBoard,
    save,
    upload,
  };
}
