import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { tools } from "@/lib/tools";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export function ToolGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tools.map((tool) => (
        <Link
          key={tool.id}
          href={tool.href}
          className="group rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Card className="h-full transition-colors hover:bg-accent/50">
            <CardHeader className="gap-4 p-6">
              <div className="flex items-center justify-between">
                <tool.icon
                  aria-hidden="true"
                  className="size-6 text-violet-300"
                />
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 text-muted-foreground group-hover:text-foreground"
                />
              </div>
              <div className="space-y-2">
                <CardTitle>{tool.title}</CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
      ))}
    </div>
  );
}
