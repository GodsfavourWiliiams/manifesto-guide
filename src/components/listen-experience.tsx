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
      <main id="main" className="page-shell audio-layout">
        <div className="audio-art-column">
          <div className="audio-art">
            <Artwork picture={scene.picture} priority />
          </div>
          <div className="audio-metadata">
            <div>
              <span className="eyebrow">
                Scene {String(index + 1).padStart(2, "0")} · {topic.title}
              </span>
              <h1>{scene.title}</h1>
              <p>
                {track
                  ? `Narration · ${track.voice === "kokoro-heart" ? "Heart · AI voice" : track.voice}`
                  : "Narration awaiting source review"}
              </p>
            </div>
            <div className="audio-selectors">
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
        <div className="audio-story">
          <section
            className="synced-narration"
            aria-label="Synchronized narration"
          >
            <div className="section-label-row">
              <span className="eyebrow">Synchronized narration</span>
              <span className="sync-status">
                <span />
                {track
                  ? player.playing
                    ? "Playing"
                    : "Paused"
                  : "Not available"}
              </span>
            </div>
            <p className="adjacent-caption">
              {current > 0
                ? captions.captions[current - 1].text
                : "An illustrated story, at your own pace."}
            </p>
            <div className="current-caption">
              <p>
                {current >= 0
                  ? captions.captions[current].text
                  : track
                    ? "Press play to begin the narration."
                    : topic.status === "translation-unavailable"
                      ? "Narration in this language is not available yet."
                      : "The illustrated audiobook is awaiting verified narration."}
              </p>
            </div>
            <p className="adjacent-caption">
              {current >= 0 && captions.captions[current + 1]
                ? captions.captions[current + 1].text
                : captions.failed
                  ? "Captions could not be loaded."
                  : "Audio controls become available when a reviewed track is ready."}
            </p>
          </section>
          <section className="chapter-rail" aria-label="Audio scenes">
            <span className="eyebrow">
              Scenes · {total ? `${formatTime(total)} total` : "Audio pending"}
            </span>
            {topic.scenes.map((item, i) => (
              <button
                className={i === index ? "is-current" : ""}
                key={item.id}
                aria-pressed={i === index}
                onClick={() => changeScene(i)}
              >
                <span className="chapter-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{item.title}</span>
                <span className="chapter-duration">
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
      <footer className="audio-dock">
        <div className="page-shell dock-grid">
          <div className="dock-track">
            <div className="dock-thumbnail">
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
          <div className="dock-transport">
            <div className="transport-buttons">
              <button
                className="icon-button"
                disabled={index === 0}
                aria-label="Previous scene"
                onClick={() => changeScene(index - 1)}
              >
                <Icon name="skip_previous" />
              </button>
              <button
                className="icon-button"
                disabled={!track || !player.duration}
                aria-label="Rewind 10 seconds"
                onClick={() => player.seek(player.time - 10)}
              >
                <Icon name="replay_10" />
              </button>
              <button
                className="play-button"
                disabled={!track}
                aria-label={
                  player.playing ? "Pause narration" : "Play narration"
                }
                onClick={player.toggle}
              >
                <Icon name={player.playing ? "pause" : "play_arrow"} />
              </button>
              <button
                className="icon-button"
                disabled={!track || !player.duration}
                aria-label="Forward 10 seconds"
                onClick={() => player.seek(player.time + 10)}
              >
                <Icon name="forward_10" />
              </button>
              <button
                className="icon-button"
                disabled={index === topic.scenes.length - 1}
                aria-label="Next scene"
                onClick={() => changeScene(index + 1)}
              >
                <Icon name="skip_next" />
              </button>
            </div>
            <div className="scrubber-row">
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
          <div className="dock-actions">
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
              <a className="pill" href={`${track.url}?download=1`} download>
                <Icon name="download" />
                Save audio
              </a>
            ) : (
              <button className="pill" disabled>
                <Icon name="download" />
                Save audio
              </button>
            )}
          </div>
          {player.error && (
            <p className="media-error" role="alert">
              {player.error}
            </p>
          )}
        </div>
      </footer>
    </>
  );
}
