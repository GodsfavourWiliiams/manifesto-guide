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
import { useCaptions, usePlayback } from "./media-hooks";

export function ListenExperience({
  topic,
  available,
}: {
  topic: Experience;
  available: Availability[];
}) {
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
      <footer className="audio-dock fixed inset-x-0 bottom-0 z-[30] bg-deep-ink [border-top:1px_solid_#b9d9ae26] py-3.5 max-md:h-[calc(224px_+_env(safe-area-inset-bottom))] max-md:[padding-block:12px_calc(12px_+_env(safe-area-inset-bottom))]">
        <div className="page-shell w-full max-w-320 mx-auto px-8 max-md:px-6 dock-grid grid [grid-template-columns:3fr_6fr_3fr] items-center gap-4 max-lg:[grid-template-columns:1fr_2fr] max-md:grid-cols-1 max-md:[align-content:center] max-md:h-full max-md:gap-2">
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
          <div className="dock-transport flex flex-col gap-1.5">
            <div className="transport-buttons flex justify-center gap-4 items-center text-soft-sage max-md:gap-3.5">
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
                disabled={index === 0}
                aria-label="Previous scene"
                onClick={() => changeScene(index - 1)}
              >
                <Icon name="skip_previous" />
              </button>
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
                disabled={!track || !player.duration}
                aria-label="Rewind 10 seconds"
                onClick={() => player.seek(player.time - 10)}
              >
                <Icon name="replay_10" />
              </button>
              <button
                className="play-button w-10 h-10 rounded-full inline-flex items-center justify-center bg-warm-gold text-deep-ink shrink-0 [&_.icon]:text-[28px]"
                disabled={!track}
                aria-label={
                  player.playing ? "Pause narration" : "Play narration"
                }
                onClick={player.toggle}
              >
                <Icon name={player.playing ? "pause" : "play_arrow"} />
              </button>
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
                disabled={!track || !player.duration}
                aria-label="Forward 10 seconds"
                onClick={() => player.seek(player.time + 10)}
              >
                <Icon name="forward_10" />
              </button>
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
                disabled={index === topic.scenes.length - 1}
                aria-label="Next scene"
                onClick={() => changeScene(index + 1)}
              >
                <Icon name="skip_next" />
              </button>
            </div>
            <div className="scrubber-row flex items-center gap-3 text-soft-sage font-mono font-medium text-[11px] leading-[16px] tabular-nums [&_input]:flex-1 [&_input]:min-w-0">
              <span>{formatTime(player.time)}</span>
              <input
                type="range"
                aria-label="Audio progress"
                aria-valuetext={`${formatTime(player.time)} of ${formatTime(player.duration)}`}
                min={0}
                max={player.duration || 1}
                value={player.time}
                step={0.1}
                disabled={!track || !player.duration}
                onChange={(event) => player.seek(Number(event.target.value))}
              />
              <span>{formatTime(player.duration)}</span>
            </div>
          </div>
          <div className="dock-actions flex justify-end items-center gap-2 [&_.pill]:bg-deep-forest [&_select]:bg-deep-forest max-lg:[grid-column:1/-1] max-lg:justify-center max-md:justify-center max-md:[&_.pill]:min-h-8 max-md:[&_.pill]:h-8 max-md:[&_.pill]:text-[11px]">
            <select
              aria-label="Playback speed"
              disabled={!track}
              value={player.speed}
              onChange={(event) => player.rate(Number(event.target.value))}
            >
              {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                <option value={rate} key={rate}>
                  {rate}×
                </option>
              ))}
            </select>
            {track ? (
              <a className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white" href={`${track.url}?download=1`} download>
                <Icon name="download" />
                Save audio
              </a>
            ) : (
              <button className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white" disabled>
                <Icon name="download" />
                Save audio
              </button>
            )}
          </div>
          <div className="mobile-dock-caption hidden max-md:block max-md:text-center max-md:[border-top:1px_solid_#b9d9ae26] max-md:pt-2.5 max-md:text-soft-sage max-md:[&_p]:font-display max-md:[&_p]:font-medium max-md:[&_p]:text-[18px] max-md:[&_p]:leading-[24px] max-md:[&_p]:max-h-18 max-md:[&_p]:overflow-y-auto max-md:[&_p]:text-pretty" aria-label="Current narration caption">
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
