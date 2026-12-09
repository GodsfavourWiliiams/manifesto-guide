"use client";

import { formatTime } from "@/lib/experience";

export function MediaTimeline({ label, time, duration, disabled, onSeek }: {
  label: string;
  time: number;
  duration: number;
  disabled: boolean;
  onSeek: (time: number) => void;
}) {
  const progress = duration ? Math.min(100, Math.max(0, time / duration * 100)) : 0;
  return (
    <div className="flex w-full items-center gap-3 font-mono text-[10px] tabular-nums text-soft-sage/80">
      <span>{formatTime(time)}</span>
      <div className="relative flex h-6 min-w-0 flex-1 items-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-1 overflow-hidden rounded-full bg-soft-sage/15">
          <div className="h-full rounded-full bg-warm-gold" style={{ width: `${progress}%` }} />
        </div>
        <input
          className="relative m-0 w-full appearance-none rounded-full bg-transparent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-warm-gold [&::-webkit-slider-thumb]:shadow-[0_0_0_4px_#d4a85318] [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-warm-gold"
          type="range"
          aria-label={label}
          aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
          min={0}
          max={duration || 1}
          value={time}
          step={0.1}
          disabled={disabled}
          onChange={(event) => onSeek(Number(event.target.value))}
        />
      </div>
      <span>{formatTime(duration)}</span>
    </div>
  );
}
