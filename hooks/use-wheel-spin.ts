"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { randomWheelIndex, wheelSpinTarget } from "@/lib/wheel/spin";
import type { WheelEntry } from "@/lib/wheel/types";

export function useWheelSpin() {
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<WheelEntry | null>(null);
  const animation = useRef<Animation | null>(null);
  const rotation = useRef(0);
  const generation = useRef(0);
  const rotor = useRef<HTMLDivElement>(null);
  useLayoutEffect(
    () => () => {
      generation.current++;
      animation.current?.cancel();
      animation.current = null;
      setSpinning(false);
    },
    [],
  );

  async function spin(entries: WheelEntry[]) {
    if (animation.current || !entries.length || !rotor.current) return;
    const round = ++generation.current;
    const selected = entries[randomWheelIndex(entries.length)];
    const jitter = crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
    const target = wheelSpinTarget(
      rotation.current,
      entries.length,
      entries.indexOf(selected),
      jitter,
    );
    const element = rotor.current;
    setWinner(null);
    setSpinning(true);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    try {
      animation.current = element.animate(
        [
          { transform: `rotate(${rotation.current}deg)` },
          { transform: `rotate(${target}deg)` },
        ],
        {
          duration: reduced ? 150 : 6200,
          easing: "cubic-bezier(0.12, 0.8, 0.12, 1)",
          fill: "forwards",
        },
      );
      await animation.current.finished;
      if (round !== generation.current) return;
      rotation.current = target % 360;
      element.style.transform = `rotate(${rotation.current}deg)`;
      animation.current.cancel();
      animation.current = null;
      setWinner(selected);
    } catch {
      /* Navigation cancels the spin instead of announcing an unseen result. */
    } finally {
      if (round === generation.current) {
        animation.current = null;
        setSpinning(false);
      }
    }
  }

  return { rotor, spin, spinning, winner, clearWinner: () => setWinner(null) };
}
