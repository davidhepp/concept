import type { Metadata } from "next";
import { WheelWorkspace } from "@/components/wheel/wheel-workspace";

export const metadata: Metadata = {
  title: "Wheel",
  description:
    "Create a custom wheel and spin to pick an entry with equal chances.",
};

export default function WheelPage() {
  return <WheelWorkspace />;
}
