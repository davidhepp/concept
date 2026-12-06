"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export function ImageUpload({
  onUpload,
  disabled,
  uploading,
}: {
  onUpload: (files: File[]) => Promise<void>;
  disabled: boolean;
  uploading: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [draggingFiles, setDraggingFiles] = useState(false);

  useEffect(() => {
    let dragDepth = 0;
    function resetDrag() {
      dragDepth = 0;
      setDraggingFiles(false);
    }
    function onDragEnter(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      dragDepth += 1;
      if (!disabled) setDraggingFiles(true);
    }
    function onDragLeave() {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) setDraggingFiles(false);
    }
    function onDragOver(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = disabled ? "none" : "copy";
      if (!disabled) setDraggingFiles(true);
    }

    function onDrop(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) return;
      // Prevent the browser from opening the dropped file instead of the editor.
      event.preventDefault();
      resetDrag();
      if (!disabled) void onUpload(Array.from(event.dataTransfer.files));
    }

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("dragend", resetDrag);
    window.addEventListener("blur", resetDrag);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("dragend", resetDrag);
      window.removeEventListener("blur", resetDrag);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [disabled, onUpload]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {draggingFiles && !disabled && (
        <Card role="status" className="pointer-events-none fixed inset-4 z-50 items-center justify-center border-2 border-dashed border-violet-400 bg-background/95">
          <CardContent className="flex flex-col items-center gap-3 text-center">
            <ImagePlus aria-hidden="true" className="size-8 text-violet-300" />
            <p className="text-lg font-medium">Drop images to upload</p>
            <p className="text-sm text-muted-foreground">Images will be added to Unranked.</p>
          </CardContent>
        </Card>
      )}
      <Input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        disabled={disabled}
        className="hidden"
        tabIndex={-1}
        aria-label="Upload tierlist images"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void onUpload(files);
        }}
      />
      <Button
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
      >
        <ImagePlus />
        {uploading ? "Uploading…" : "Add images"}
      </Button>
      <span className="text-xs text-muted-foreground">
        PNG, JPEG, WebP · 5 MB each
      </span>
    </div>
  );
}
