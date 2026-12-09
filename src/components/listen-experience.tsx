"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  activeCaption,
  formatTime,
  type Availability,
  type Experience,
} from "@/lib/experience";
import { locales } from "@/lib/locales";
import { usePreferences } from "./animation-provider";
import { Artwork, Icon } from "./ui";
import { FloatingShare } from "./floating-share";
import { MediaTimeline } from "./media-timeline";
import { useCaptions, usePlayback } from "./media-hooks";

export function ListenExperience({
  topic,
  available,
}: {
  topic: Experience;
  available: Availability[];
}) {
  const speeds = [0.75, 1, 1.25, 1.5, 2];
  const [index, setIndex] = useState(0);
  const [voice, setVoice] = useState(topic.scenes[0].tracks[0]?.voice ?? "");
  const scene = topic.scenes[index];
  const track =
    scene.tracks.find((track) => track.voice === voice) ?? scene.tracks[0];
  const audioRef = useRef<HTMLAudioElement>(null);
  const player = usePlayback(audioRef);
  const { settings } = usePreferences();
  const router = useRouter();
  const captions = useCaptions(track?.captionsUrl ?? null);
  const current = activeCaption(captions.captions, player.time);
  const captionText = current >= 0
    ? captions.captions[current].text
    : track
      ? "Press play to begin the narration."
      : topic.status === "translation-unavailable"
        ? "Narration in this language is not available yet."
        : "The illustrated audiobook is awaiting verified narration.";
  const total = topic.scenes.reduce(
    (sum, item) => sum + (item.tracks[0]?.duration ?? 0),
    0,
  );
  function changeScene(next: number) {
    player.reset();
    setIndex(next);
    setVoice(topic.scenes[next].tracks[0]?.voice ?? "");
  }
  const nextPlayable = topic.scenes.findIndex(
    (item, i) => i > index && item.tracks.length > 0,
  );
  return (
    <>
      {track && (
        <audio
          ref={audioRef}
          src={track.url}
          preload={settings.lowData ? "none" : "metadata"}
          {...player.events}
          onEnded={() => {
            player.reset();
            if (nextPlayable >= 0) changeScene(nextPlayable);
          }}
        />
      )}
      <main id="main" className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-6 audio-layout flex-1 grid grid-cols-2 gap-12 py-8 items-center min-h-[calc(100dvh_-_160px)] max-lg:grid-cols-1 max-lg:min-h-auto max-md:gap-8 max-md:py-6">
        <div className="audio-art-column flex flex-col gap-5">
          <div className="audio-art h-107.5 relative overflow-hidden rounded-[28px] bg-deep-ink [box-shadow:0_25px_50px_-12px_#0004] max-md:h-80">
            <Artwork picture={scene.picture} priority />
          </div>
          <div className="audio-metadata flex items-end justify-between gap-4 px-1 [&_h1]:font-display [&_h1]:font-semibold [&_h1]:text-[36px] [&_h1]:leading-[42px] [&_h1]:tracking-[-0.4px] [&_h1]:my-1 [&_p]:text-soft-sage max-[1200px]:flex-wrap max-md:[&_h1]:text-[28px] max-md:[&_h1]:leading-[34px]">
            <div>
              <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
                Scene {String(index + 1).padStart(2, "0")} · {topic.title}
              </span>
              <h1>{scene.title}</h1>
              <p>
                {track
                  ? `Narration · ${track.voice === "kokoro-heart" ? "Heart · AI voice" : track.voice}`
                  : "Narration awaiting source review"}
              </p>
            </div>
            <div className="audio-selectors flex flex-col gap-2 max-w-40 max-[1200px]:flex-row max-[1200px]:max-w-full max-md:hidden max-md:[&_select]:text-[11px]">
              <select
                aria-label="Narration language"
                value={topic.locale}
                onChange={(event) =>
                  router.push(
                    `/topics/${topic.slug}?mode=listen&lang=${event.target.value}`,
                  )
                }
              >
                {locales.map((locale) => (
                  <option key={locale.code} value={locale.code}>
                    {locale.label}
                    {available.find((item) => item.code === locale.code)?.audio
                      ? ""
                      : " — unavailable"}
                  </option>
                ))}
              </select>
              <select
                aria-label="Narration voice"
                value={track?.voice ?? ""}
                disabled={!track}
                onChange={(event) => {
                  player.reset();
                  setVoice(event.target.value);
                }}
              >
                {!track && <option value="">Voice unavailable</option>}
                {scene.tracks.map((track) => (
                  <option key={track.voice} value={track.voice}>
                    {track.voice === "kokoro-heart"
                      ? "Heart · AI voice"
                      : track.voice}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="audio-story flex flex-col gap-10 max-lg:pb-4">
          <section
            className="synced-narration flex flex-col gap-5 max-md:hidden"
            aria-label="Synchronized narration"
          >
            <div className="section-label-row flex items-center justify-between gap-2">
              <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">Synchronized narration</span>
              <span className="sync-status inline-flex items-center gap-1.5 text-soft-sage text-[12px] [&_>_span]:w-2 [&_>_span]:h-2 [&_>_span]:rounded-full [&_>_span]:bg-warm-gold">
                <span />
                {track
                  ? player.playing
                    ? "Playing"
                    : "Paused"
                  : "Not available"}
              </span>
            </div>
            <p className="adjacent-caption font-display font-semibold text-[20px] leading-[32px] text-[#b9d9aecc]">
              {current > 0
                ? captions.captions[current - 1].text
                : "An illustrated story, at your own pace."}
            </p>
            <div className="current-caption [border-left:2px_solid_var(--gold)] [padding:4px_0_4px_24px] [&_p]:font-display [&_p]:font-semibold [&_p]:text-[36px] [&_p]:leading-[45px] [&_p]:text-pretty">
              <p>
                {captionText}
              </p>
            </div>
            <p className="adjacent-caption font-display font-semibold text-[20px] leading-[32px] text-[#b9d9aecc]">
              {current >= 0 && captions.captions[current + 1]
                ? captions.captions[current + 1].text
                : captions.failed
                  ? "Captions could not be loaded."
                  : "Audio controls become available when a reviewed track is ready."}
            </p>
          </section>
          <section className="chapter-rail [&_>_.eyebrow]:text-soft-sage [&_>_.eyebrow]:mb-3 [&_button]:flex [&_button]:w-full [&_button]:gap-4 [&_button]:items-center [&_button]:py-3.5 [&_button]:[border-top:1px_solid_#b9d9ae26] [&_button]:text-soft-sage [&_button]:text-left [&_button]:font-display [&_button]:font-semibold [&_button]:text-[20px] [&_button]:leading-[28px] [&_button:last-child]:[border-bottom:1px_solid_#b9d9ae26] [&_button.is-current]:text-warm-gold max-md:[&_button]:gap-3 max-md:[&_button]:text-[18px]" aria-label="Audio scenes">
            <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
              Scenes · {total ? `${formatTime(total)} total` : "Audio pending"}
            </span>
            {topic.scenes.map((item, i) => (
              <button
                className={i === index ? "is-current" : ""}
                key={item.id}
                aria-pressed={i === index}
                onClick={() => changeScene(i)}
              >
                <span className="chapter-number font-mono font-medium text-[11px] leading-[16px] tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{item.title}</span>
                <span className="chapter-duration font-mono font-medium text-[11px] leading-[16px] tabular-nums ml-auto whitespace-nowrap">
                  {i === index && player.playing ? "Playing · " : ""}
                  {item.tracks[0]?.duration
                    ? formatTime(item.tracks[0].duration)
                    : "Pending"}
                </span>
              </button>
            ))}
          </section>
        </div>
      </main>
      <footer className="audio-dock fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-30 rounded-[30px] border border-soft-sage/15 bg-deep-ink px-3 py-4 shadow-[0_16px_48px_#0005] md:inset-x-6 md:px-6 md:py-5">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_2fr_1fr]">
          <div className="dock-track flex items-center gap-3 min-w-0 [&_>_div:last-child]:min-w-0 [&_strong]:block [&_strong]:font-display [&_strong]:font-semibold [&_strong]:text-[16px] [&_strong]:leading-[24px] [&_strong]:overflow-hidden [&_strong]:whitespace-nowrap [&_strong]:text-ellipsis [&_span]:block [&_span]:text-soft-sage [&_span]:font-body [&_span]:font-medium [&_span]:text-[12px] [&_span]:leading-[16px] max-md:hidden">
            <div className="dock-thumbnail relative w-11 h-11 shrink-0 rounded-[12px] overflow-hidden [&_.artwork-empty_span]:hidden">
              <Artwork picture={scene.picture} sizes="44px" />
            </div>
            <div>
              <strong>{scene.title}</strong>
              <span>
                {track
                  ? `${track.voice === "kokoro-heart" ? "Heart" : track.voice} · ${locales.find((item) => item.code === topic.locale)?.label}`
                  : "Audio unavailable"}
              </span>
            </div>
          </div>
          <div className="dock-transport flex min-w-0 flex-col gap-3">
            <div className="transport-buttons mx-auto flex w-full max-w-[420px] items-center justify-center gap-1 text-soft-sage md:gap-3">
              <button
                className="mr-auto inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-soft-sage/8 font-mono text-xs text-soft-sage transition-colors hover:bg-soft-sage/15"
                aria-label={`Playback speed ${player.speed} times. Change speed`}
                disabled={!track}
                onClick={() => player.rate(speeds[(speeds.indexOf(player.speed) + 1) % speeds.length])}
              >
                {player.speed}×
              </button>
              <button
                className="icon-button inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-soft-sage/10 md:size-10"
                disabled={index === 0}
                aria-label="Previous scene"
                onClick={() => changeScene(index - 1)}
              >
                <Icon name="skip_previous" />
              </button>
              <button
                className="icon-button inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-soft-sage/10 md:size-10"
                disabled={!track || !player.duration}
                aria-label="Rewind 10 seconds"
                onClick={() => player.seek(player.time - 10)}
              >
                <Icon name="replay_10" />
              </button>
              <button
                className="play-button inline-flex size-13 shrink-0 items-center justify-center rounded-full bg-warm-gold text-deep-ink shadow-[0_4px_20px_#d4a85325] transition-transform hover:scale-105 active:scale-95 [&_.icon]:text-[30px]"
                disabled={!track}
                aria-label={
                  player.playing ? "Pause narration" : "Play narration"
                }
                onClick={player.toggle}
              >
                <Icon name={player.playing ? "pause" : "play_arrow"} />
              </button>
              <button
                className="icon-button inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-soft-sage/10 md:size-10"
                disabled={!track || !player.duration}
                aria-label="Forward 10 seconds"
                onClick={() => player.seek(player.time + 10)}
              >
                <Icon name="forward_10" />
              </button>
              <button
                className="icon-button inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-soft-sage/10 md:size-10"
                disabled={index === topic.scenes.length - 1}
                aria-label="Next scene"
                onClick={() => changeScene(index + 1)}
              >
                <Icon name="skip_next" />
              </button>
              <div className="ml-auto">
                <FloatingShare inline title={scene.title} download={{ url: track?.url ?? null, label: "Save audio" }} />
              </div>
            </div>
            <MediaTimeline label="Audio progress" time={player.time} duration={player.duration} disabled={!track || !player.duration} onSeek={player.seek} />
          </div>
          <div className="mobile-dock-caption px-3 text-center text-soft-sage/85 md:hidden [&_p]:max-h-18 [&_p]:overflow-y-auto [&_p]:font-display [&_p]:text-[17px] [&_p]:leading-[23px] [&_p]:text-pretty" aria-label="Current narration caption">
            <p>{captionText}</p>
          </div>
          {player.error && (
            <p className="media-error [grid-column:1/-1] text-[13px] text-warm-gold" role="alert">
              {player.error}
            </p>
          )}
        </div>
      </footer>
    </>
  );
}
