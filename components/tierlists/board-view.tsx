import type { Board } from "@/lib/tierlists/board";
import { TierImage } from "./tier-image";

export function BoardView({ board }: { board: Board }) {
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-lg border border-border">
        {board.rows.map((row) => (
          <div
            key={row.id}
            className="flex min-h-24 border-b border-border last:border-b-0"
          >
            <h3
              style={{ backgroundColor: row.color }}
              className="flex w-20 shrink-0 items-center justify-center break-words p-2 text-center text-sm font-semibold text-black sm:w-28"
            >
              {row.label}
            </h3>
            <div className="flex flex-1 flex-wrap content-start gap-1 p-2">
              {board.items
                .filter((item) => item.rowId === row.id)
                .map((item) => (
                  <TierImage key={item.id} item={item} />
                ))}
            </div>
          </div>
        ))}
      </div>
      <section aria-label="Unranked images">
        <h3 className="mb-3 text-xs font-medium text-muted-foreground">
          Unranked
        </h3>
        <div className="flex min-h-24 flex-wrap gap-1 rounded-lg border border-border p-2">
          {board.items
            .filter((item) => item.rowId === null)
            .map((item) => (
              <TierImage key={item.id} item={item} />
            ))}
        </div>
      </section>
    </div>
  );
}
