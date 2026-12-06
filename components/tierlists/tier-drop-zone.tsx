"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import type { TierItem } from "@/lib/tierlists/board";
import { SortableImage } from "./sortable-image";

export function TierDropZone({
  id,
  items,
  selectedId,
  onSelect,
}: {
  id: string;
  items: TierItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-24 min-w-0 flex-1 flex-wrap content-start gap-1 p-2 ${isOver ? "bg-white/5 ring-1 ring-inset ring-violet-400/50" : ""}`}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={rectSortingStrategy}
      >
        {items.map((item) => (
          <SortableImage
            key={item.id}
            item={item}
            selected={selectedId === item.id}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </SortableContext>
      {!items.length && (
        <span className="pointer-events-none self-center px-2 text-xs text-muted-foreground">
          Drop images here
        </span>
      )}
    </div>
  );
}
