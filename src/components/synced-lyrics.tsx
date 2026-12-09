"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import type { Caption } from "@/lib/experience";
import { usePreferences } from "./animation-provider";

export function SyncedLyrics({ captions, current, placeholder, compact = false }: {
  captions: Caption[];
  current: number;
  placeholder: string;
  compact?: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePreferences();
  useLayoutEffect(() => {
    const frame = viewport.current;
    const rail = list.current;
    if (!frame || !rail) return;
    const active = rail.children[Math.max(0, current)] as HTMLElement | undefined;
    if (!active) return;
    const align = (animate: boolean) => {
      gsap.to(rail, {
        y: frame.clientHeight / 2 - active.offsetTop - active.offsetHeight / 2,
        duration: animate && !reducedMotion ? 0.6 : 0,
        ease: "power3.out", overwrite: true,
      });
    };
    align(true);
    let width = frame.clientWidth;
    let height = frame.clientHeight;
    const observer = new ResizeObserver(() => {
      if (width !== frame.clientWidth || height !== frame.clientHeight) {
        width = frame.clientWidth; height = frame.clientHeight; align(false);
      }
    });
    observer.observe(frame);
    return () => { observer.disconnect(); gsap.killTweensOf(rail); };
  }, [current, captions, reducedMotion]);
  if (!captions.length) return <p className={compact ? "font-display text-[17px] leading-[23px]" : "font-display text-[32px] leading-[42px]"}>{placeholder}</p>;
  return (
    <div ref={viewport} className={`relative overflow-hidden [mask-image:linear-gradient(transparent,black_12%,black_88%,transparent)] ${compact ? "h-24" : "h-72"}`}>
      <div ref={list} className="relative will-change-transform">
        {captions.map((cue, index) => (
          <p key={`${cue.startMs}-${index}`} aria-current={index === current ? "true" : undefined} className={`origin-left font-display font-semibold transition-[color,opacity,transform] duration-500 ${compact ? "py-2 text-[17px] leading-[23px]" : "py-4 pl-6 text-[32px] leading-[42px]"} ${index === Math.max(0, current) ? "text-white opacity-100" : "scale-[0.94] text-soft-sage opacity-50"}`}>
            {cue.text}
          </p>
        ))}
      </div>
      {!compact && <span aria-hidden="true" className="pointer-events-none absolute top-1/3 bottom-1/3 left-0 w-0.5 bg-warm-gold" />}
    </div>
  );
}
