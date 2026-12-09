"use client";

import { formatTime } from "@/lib/experience";
import { useEffect, useRef, type RefObject } from "react";

export function MediaTimeline({ label, time, duration, disabled, onSeek, mediaRef }: {
  label: string;
  time: number;
  duration: number;
  disabled: boolean;
  onSeek: (time: number) => void;
  mediaRef: RefObject<HTMLMediaElement | null>;
}) {
  const fill = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // Sample the media clock directly; timeupdate fires too slowly for a smooth scrubber.
  // Keep these frame updates inside the control, without rerendering the page.
  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    let frame = 0;
    function paint() {
      const seconds = media!.currentTime;
      const ratio = duration > 0 ? Math.min(1, Math.max(0, seconds / duration)) : 0;
      if (fill.current) fill.current.style.transform = `scaleX(${ratio})`;
      if (input.current) input.current.value = String(seconds);
    }
    function tick() { paint(); frame = requestAnimationFrame(tick); }
    function start() { cancelAnimationFrame(frame); tick(); }
    function stop() { cancelAnimationFrame(frame); paint(); }
    media.addEventListener("play", start);
    media.addEventListener("pause", stop);
    media.addEventListener("ended", stop);
    media.addEventListener("timeupdate", paint);
    media.addEventListener("seeking", paint);
    if (!media.paused) start(); else paint();
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("play", start);
      media.removeEventListener("pause", stop);
      media.removeEventListener("ended", stop);
      media.removeEventListener("timeupdate", paint);
      media.removeEventListener("seeking", paint);
    };
  }, [mediaRef, duration]);
  const progress = duration ? Math.min(100, Math.max(0, time / duration * 100)) : 0;
  return (
    <div className="flex w-full items-center gap-3 font-mono text-[10px] tabular-nums text-soft-sage/80">
      <span>{formatTime(time)}</span>
      <div className="relative flex h-6 min-w-0 flex-1 items-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-1 overflow-hidden rounded-full bg-soft-sage/15">
          <div ref={fill} className="h-full origin-left rounded-full bg-warm-gold" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <input
          ref={input}
          className="relative m-0 w-full appearance-none rounded-full bg-transparent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-warm-gold [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_#d4a85318] [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-warm-gold"
          type="range"
          aria-label={label}
          aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
          min={0}
          max={duration || 1}
          value={time}
          step="any"
          disabled={disabled}
          onChange={(event) => onSeek(Number(event.target.value))}
        />
      </div>
      <span>{formatTime(duration)}</span>
    </div>
  );
}
