import Link from "next/link";
import Image from "next/image";
import { listTierlists } from "@/lib/tierlists/repository";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export async function TierlistGrid() {
  const tierlists = await listTierlists();
  if (!tierlists.length)
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        No tierlists yet.
      </p>
    );
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tierlists.map((tierlist) => (
        <Link
          key={tierlist.id}
          href={`/dashboard/${tierlist.id}`}
          className="min-w-0 rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Card className="h-full transition-colors hover:bg-accent/50">
            <CardContent>
              <div
                aria-hidden="true"
                className="overflow-hidden rounded border border-border"
              >
                {tierlist.board.rows.slice(0, 5).map((row) => (
                  <div
                    key={row.id}
                    className="flex min-h-9 border-b border-border last:border-b-0"
                  >
                    <span
                      style={{ backgroundColor: row.color }}
                      className="flex w-12 shrink-0 items-center justify-center truncate px-1 text-[10px] font-semibold text-black"
                    >
                      {row.label}
                    </span>
                    <div className="flex gap-0.5 p-0.5">
                      {tierlist.board.items
                        .filter((item) => item.rowId === row.id)
                        .slice(0, 6)
                        .map((item) => (
                          <Image
                            key={item.id}
                            src={`/api/images/${item.imageId}`}
                            alt=""
                            width={32}
                            height={32}
                            unoptimized
                            className="size-8 object-contain"
                          />
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardHeader>
              <CardTitle className="truncate">{tierlist.title}</CardTitle>
              <CardDescription className="truncate">
                {tierlist.authorName}
              </CardDescription>
              <p className="text-[11px] text-muted-foreground">
                Updated{" "}
                <time dateTime={new Date(tierlist.updatedAt).toISOString()}>
                  {new Date(tierlist.updatedAt).toLocaleString("en-GB", {
                    timeZone: "Europe/Berlin",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </p>
            </CardHeader>
          </Card>
        </Link>
      ))}
    </div>
  );
}
