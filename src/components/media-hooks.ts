"use client";
import { useEffect, useState, type RefObject } from "react";
import { clampTime, type Caption } from "@/lib/experience";

export function usePlayback<T extends HTMLMediaElement>(
  ref: RefObject<T | null>,
  source?: string,
) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const media = ref.current;
    return () => { media?.pause(); };
  }, [ref, source]);
  async function toggle() {
    const media = ref.current;
    if (!media) return;
    if (!media.paused) {
      media.pause();
      return;
    }
    try {
      await media.play();
      setError("");
    } catch {
      setError(
        "Playback could not start. Please try again or check the media connection.",
      );
    }
  }
  function seek(value: number) {
    if (ref.current) {
      ref.current.currentTime = clampTime(value, duration);
      setTime(ref.current.currentTime);
    }
  }
  function rate(value: number) {
    if (ref.current) {
      ref.current.playbackRate = value;
      setSpeed(value);
    }
  }
  function reset() {
    ref.current?.pause();
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setError("");
  }
  const events = {
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => setPlaying(false),
    onTimeUpdate: () => setTime(ref.current?.currentTime ?? 0),
    onLoadedMetadata: () => {
      setDuration(
        Number.isFinite(ref.current?.duration) ? ref.current!.duration : 0,
      );
      if (ref.current) ref.current.playbackRate = speed;
    },
    onDurationChange: () =>
      setDuration(
        Number.isFinite(ref.current?.duration) ? ref.current!.duration : 0,
      ),
    onRateChange: () => setSpeed(ref.current?.playbackRate ?? 1),
    onVolumeChange: () => setMuted(ref.current?.muted ?? false),
    onError: () => {
      setPlaying(false);
      setError(
        "This media file is currently unavailable. Playback has stopped.",
      );
    },
  };
  function toggleMute() {
    if (ref.current) ref.current.muted = !ref.current.muted;
  }
  return {
    playing,
    time,
    duration,
    speed,
    muted,
    error,
    events,
    toggle,
    seek,
    rate,
    reset,
    toggleMute,
  };
}
export function useCaptions(url: string | null) {
  const [result, setResult] = useState<{
    url: string;
    captions: Caption[];
    failed: boolean;
  } | null>(null);
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data: unknown = await response.json();
        if (!Array.isArray(data) || data.length > 10000) throw new Error();
        let previous = 0;
        const captions = data.map((item) => {
          if (
            !item ||
            typeof item.text !== "string" ||
            item.text.length > 10000 ||
            !Number.isFinite(item.startMs) ||
            !Number.isFinite(item.endMs) ||
            item.startMs < previous ||
            item.endMs <= item.startMs
          )
            throw new Error();
          previous = item.endMs;
          return { text: item.text, startMs: item.startMs, endMs: item.endMs };
        });
        setResult({ url, captions, failed: false });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult({ url, captions: [], failed: true });
      });
    return () => controller.abort();
  }, [url]);
  return result?.url === url ? result : { captions: [], failed: false };
}
