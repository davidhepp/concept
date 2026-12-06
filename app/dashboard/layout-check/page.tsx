"use client";
import { TierlistEditor } from "@/components/tierlists/tierlist-editor";
const tierlist = {
  id: "00000000-0000-4000-8000-000000000001", authorId: "layout-check", authorName: "Layout check",
  title: "Layout check", description: "", version: 0, updatedAt: "2026-12-06T00:00:00Z",
  board: { rows: ["S", "A", "B", "C", "D"].map((label, index) => ({ id: `00000000-0000-4000-8000-00000000001${index}`, label, color: "#f87171" })), items: [] },
};
export default function LayoutCheck() {
  return <div className="mx-auto max-w-6xl"><TierlistEditor tierlist={tierlist} onClose={() => {}} onSaved={() => {}} /></div>;
}
