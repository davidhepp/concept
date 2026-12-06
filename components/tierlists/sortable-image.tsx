"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import type { TierItem } from "@/lib/tierlists/board";
import { TierImage } from "./tier-image";

export function SortableImage({
  item,
  selected,
  onSelect,
}: {
  item: TierItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });
  return (
    <Button
      ref={setNodeRef}
      variant="ghost"
      onClick={onSelect}
      {...attributes}
      {...listeners}
      aria-label={`${item.label}: drag to rank or select to edit`}
      aria-pressed={selected}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.25 : 1,
        touchAction: "none",
      }}
      className={`h-auto w-auto shrink-0 cursor-grab rounded p-0 active:cursor-grabbing ${selected ? "ring-2 ring-violet-400" : ""}`}
    >
      <TierImage item={item} />
    </Button>
  );
}
