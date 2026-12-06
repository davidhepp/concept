import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TierRow } from "@/lib/tierlists/board";

export function RowControls({
  row,
  first,
  last,
  only,
  onChange,
  onMove,
  onRemove,
}: {
  row: TierRow;
  first: boolean;
  last: boolean;
  only: boolean;
  onChange: (row: TierRow) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div
      className="flex w-24 shrink-0 flex-col items-center justify-center gap-1 p-2 sm:w-32"
      style={{ backgroundColor: row.color }}
    >
      <Input
        aria-label={`Tier label: ${row.label}`}
        value={row.label}
        maxLength={30}
        onChange={(event) => onChange({ ...row, label: event.target.value })}
        className="h-7 w-full border-black/20 bg-white/70 text-center text-xs font-semibold text-black dark:bg-white/70"
      />
      <div className="flex items-center gap-0.5">
        <Input
          aria-label={`Color for ${row.label}`}
          type="color"
          value={row.color}
          onChange={(event) => onChange({ ...row, color: event.target.value })}
          className="size-6 cursor-pointer border-black/20 bg-transparent p-0.5"
        />
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={`Move ${row.label} up`}
          disabled={first}
          onClick={() => onMove(-1)}
          className="text-black hover:bg-black/10"
        >
          <ArrowUp />
        </Button>
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={`Move ${row.label} down`}
          disabled={last}
          onClick={() => onMove(1)}
          className="text-black hover:bg-black/10"
        >
          <ArrowDown />
        </Button>
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={`Remove ${row.label}`}
          disabled={only}
          onClick={onRemove}
          className="text-black hover:bg-black/10"
        >
          <X />
        </Button>
      </div>
    </div>
  );
}
