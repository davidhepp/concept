"use client";

import { useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  MAX_ROWS,
  moveItem,
  removeRow,
  type Board,
} from "@/lib/tierlists/board";
import { TierDropZone } from "./tier-drop-zone";
import { TierImage } from "./tier-image";
import { RowControls } from "./row-controls";
import { ItemControls } from "./item-controls";

const collisionDetection: CollisionDetection = (args) => {
  const collisions = pointerWithin(args);
  if (!collisions.length) return closestCenter(args);
  const images = collisions.filter(
    (collision) =>
      !String(collision.id).startsWith("row:") && collision.id !== "unranked",
  );
  return images.length ? images : collisions;
};

export function BoardEditor({
  board,
  onChange,
  actions,
}: {
  board: Board;
  onChange: (update: (board: Board) => Board) => void;
  actions?: ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const active = board.items.find((item) => item.id === activeId);
  const selected = board.items.find((item) => item.id === selectedId);

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const overId = String(over.id);
    const target = board.items.find((item) => item.id === overId);
    const rowId = target
      ? target.rowId
      : overId === "unranked"
        ? null
        : overId.startsWith("row:")
          ? overId.slice(4)
          : undefined;
    if (rowId === undefined) return;
    onChange((current) =>
      moveItem(current, String(active.id), rowId, target?.id),
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-muted-foreground">
        Drag images into tiers. Select an image to edit it or move it using the
        menu.
      </p>
      <DndContext
        id="tierlist-board"
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={({ active }) => {
          setActiveId(String(active.id));
          setSelectedId(String(active.id));
        }}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={onDragEnd}
      >
        <div className="overflow-hidden rounded-lg border border-border">
          {board.rows.map((row, index) => (
            <div
              key={row.id}
              className="flex border-b border-border last:border-b-0"
            >
              <RowControls
                row={row}
                first={index === 0}
                last={index === board.rows.length - 1}
                only={board.rows.length === 1}
                onChange={(updated) =>
                  onChange((current) => ({
                    ...current,
                    rows: current.rows.map((entry) =>
                      entry.id === row.id ? updated : entry,
                    ),
                  }))
                }
                onMove={(direction) =>
                  onChange((current) => {
                    const rows = [...current.rows];
                    const from = rows.findIndex((entry) => entry.id === row.id);
                    const to = from + direction;
                    if (to < 0 || to >= rows.length) return current;
                    [rows[from], rows[to]] = [rows[to], rows[from]];
                    return { ...current, rows };
                  })
                }
                onRemove={() =>
                  onChange((current) => removeRow(current, row.id))
                }
              />
              <TierDropZone
                id={`row:${row.id}`}
                items={board.items.filter((item) => item.rowId === row.id)}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          ))}
        </div>
        <section aria-label="Unranked images" className="mt-5">
          <h3 className="mb-3 text-xs font-medium text-muted-foreground">
            Unranked
          </h3>
          <div className="rounded-lg border border-border">
            <TierDropZone
              id="unranked"
              items={board.items.filter((item) => item.rowId === null)}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        </section>
        <DragOverlay>
          {active ? (
            <div className="rounded bg-card shadow-xl ring-2 ring-violet-400">
              <TierImage item={active} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="lg"
          disabled={board.rows.length >= MAX_ROWS}
          onClick={() => {
            const row = {
              id: crypto.randomUUID(),
              label: "New tier",
              color: "#c4b5fd",
            };
            onChange((current) => ({ ...current, rows: [...current.rows, row] }));
          }}
        >
          <Plus />
          Add tier
        </Button>
        {actions}
      </div>
      {selected && (
        <ItemControls
          item={selected}
          rows={board.rows}
          onLabel={(label) =>
            onChange((current) => ({
              ...current,
              items: current.items.map((item) =>
                item.id === selected.id ? { ...item, label } : item,
              ),
            }))
          }
          onMove={(rowId) =>
            onChange((current) => moveItem(current, selected.id, rowId))
          }
          onRemove={() => {
            onChange((current) => ({
              ...current,
              items: current.items.filter((item) => item.id !== selected.id),
            }));
            setSelectedId(null);
          }}
        />
      )}
    </div>
  );
}
