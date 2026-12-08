"use client";

import type { RefObject } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WHEEL_COLORS } from "@/lib/wheel/spin";
import type { WheelEntry } from "@/lib/wheel/types";

function point(angle: number) {
  const radians = (angle * Math.PI) / 180;
  return [240 + 220 * Math.cos(radians), 240 + 220 * Math.sin(radians)];
}

export function WheelDisc({
  entries,
  spinning,
  disabled,
  rotor,
  onSpin,
}: {
  entries: WheelEntry[];
  spinning: boolean;
  disabled: boolean;
  rotor: RefObject<HTMLDivElement | null>;
  onSpin: () => void;
}) {
  const count = entries.length || 8;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px] select-none p-3 sm:p-5">
      <div className="pointer-events-none absolute inset-10 rounded-full bg-violet-500/15 blur-3xl" />
      <svg
        viewBox="0 0 32 40"
        className="pointer-events-none absolute left-1/2 top-0 z-20 h-10 w-8 -translate-x-1/2 drop-shadow-lg"
        aria-hidden="true"
      >
        <path
          d="M3 3h26L16 36Z"
          fill="#fafafa"
          stroke="#18181b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <div
        ref={rotor}
        className="relative h-full w-full rounded-full will-change-transform"
      >
        <svg
          viewBox="0 0 480 480"
          className="h-full w-full drop-shadow-2xl"
          role="img"
          aria-label={
            entries.length
              ? `Wheel with ${entries.length} equally weighted entries`
              : "Empty wheel"
          }
        >
          <circle
            cx="240"
            cy="240"
            r="236"
            fill="#18181b"
            stroke="#3f3f46"
            strokeWidth="2"
          />
          {Array.from({ length: count }, (_, index) => {
            const start = (index * 360) / count - 90;
            const end = ((index + 1) * 360) / count - 90;
            const from = point(start),
              to = point(end);
            const entry = entries[index];
            const label =
              entry?.label.length > 20
                ? `${entry.label.slice(0, 19)}…`
                : entry?.label;
            return (
              <g key={entry?.id ?? index}>
                {count === 1 ? (
                  <circle cx="240" cy="240" r="220" fill={WHEEL_COLORS[0]} />
                ) : (
                  <path
                    d={`M240 240L${from.join(" ")}A220 220 0 ${end - start > 180 ? 1 : 0} 1 ${to.join(" ")}Z`}
                    fill={WHEEL_COLORS[index % WHEEL_COLORS.length]}
                    fillOpacity={entries.length ? 1 : 0.2}
                    stroke="#ffffff"
                    strokeOpacity="0.13"
                    strokeWidth="1"
                  />
                )}
                {entry && (
                  <text
                    x="438"
                    y="244"
                    transform={`rotate(${(start + end) / 2} 240 240)`}
                    textAnchor="end"
                    fill="white"
                    fontSize={count > 30 ? 8 : count > 15 ? 10 : 13}
                    fontWeight="600"
                    className="pointer-events-none"
                  >
                    <title>{entry.label}</title>
                    {label}
                  </text>
                )}
              </g>
            );
          })}
          <circle
            cx="240"
            cy="240"
            r="220"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.14"
            strokeWidth="3"
          />
        </svg>
      </div>
      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
        <Button
          onClick={onSpin}
          disabled={disabled || spinning || !entries.length}
          className="pointer-events-auto flex size-24 flex-col gap-1 rounded-full border-[6px] border-[#18181b] bg-white text-zinc-950 shadow-xl hover:bg-zinc-100 disabled:opacity-90 sm:size-28"
        >
          <RotateCw
            aria-hidden="true"
            className={
              spinning
                ? "size-5 animate-spin motion-reduce:animate-none"
                : "size-5"
            }
          />
          <span className="text-sm font-semibold">
            {spinning ? "Spinning" : "Spin"}
          </span>
        </Button>
      </div>
    </div>
  );
}
