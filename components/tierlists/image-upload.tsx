"use client";

import { useEffect, useRef } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

  useEffect(() => {
    function onDragOver(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = disabled ? "none" : "copy";
    }

    function onDrop(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) return;
      // Prevent the browser from opening the dropped file instead of the editor.
      event.preventDefault();
      if (!disabled) void onUpload(Array.from(event.dataTransfer.files));
    }

    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [disabled, onUpload]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        disabled={disabled}
        className="sr-only"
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
