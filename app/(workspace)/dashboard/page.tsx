import type { Metadata } from "next";
import { ToolGrid } from "@/components/overview/tool-grid";

export const metadata: Metadata = {
  title: "Overview",
  description: "Browse the tools available in Concept.",
};

export default function OverviewPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h2 className="text-xl font-semibold">Tools</h2>
      <ToolGrid />
    </div>
  );
}
