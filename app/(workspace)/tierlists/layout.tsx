import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Tierlists",
    template: "%s | Concept",
  },
  description: "Browse recently updated tierlists.",
};

export default function TierlistsLayout({ children }: { children: ReactNode }) {
  return children;
}
