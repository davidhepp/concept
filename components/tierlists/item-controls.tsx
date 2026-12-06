import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TierItem, TierRow } from "@/lib/tierlists/board";

export function ItemControls({
  item,
  rows,
  onLabel,
  onMove,
  onRemove,
}: {
  item: TierItem;
  rows: TierRow[];
  onLabel: (label: string) => void;
  onMove: (rowId: string | null) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border p-4">
      <div className="grid min-w-0 basis-40 flex-1 gap-2">
        <Label htmlFor="item-label">Image label</Label>
        <Input
          id="item-label"
          className="h-9"
          value={item.label}
          maxLength={100}
          onChange={(event) => onLabel(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="item-tier">Move to</Label>
        <Select
          items={[
            { value: "unranked", label: "Unranked" },
            ...rows.map((row) => ({ value: row.id, label: row.label || "Unnamed tier" })),
          ]}
          value={item.rowId ?? "unranked"}
          onValueChange={(value) => {
            if (value) onMove(value === "unranked" ? null : value);
          }}
        >
          <SelectTrigger
            id="item-tier"
            aria-label="Move selected image to tier"
            className="w-36 data-[size=default]:h-9"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unranked">Unranked</SelectItem>
            {rows.map((row) => (
              <SelectItem key={row.id} value={row.id}>
                {row.label || "Unnamed tier"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button variant="destructive" className="h-9" onClick={onRemove}>
        Remove image
      </Button>
    </div>
  );
}
