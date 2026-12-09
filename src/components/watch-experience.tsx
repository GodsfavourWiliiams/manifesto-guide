"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  formatTime,
  type Availability,
  type Experience,
  type Film,
} from "@/lib/experience";
import { locales } from "@/lib/locales";
import { usePreferences } from "./animation-provider";
import { Artwork, Icon, Modal } from "./ui";
import { SharePanel } from "./utility-panels";
import { usePlayback } from "./media-hooks";

export function WatchExperience({
  topic,
  available,
}: {
  topic: Experience;
  available: Availability[];
}) {
  const [format, setFormat] = useState<Film["format"]>(
    topic.films[0]?.format ?? "landscape",
  );
  const [subtitles, setSubtitles] = useState(true);
  const [caption, setCaption] = useState("");
  const [transcript, setTranscript] = useState<
    { time: number; text: string }[]
  >([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [screenError, setScreenError] = useState("");
  const film = topic.films.find((item) => item.format === format);
  const videoRef = useRef<HTMLVideoElement>(null);
  const player = usePlayback(videoRef);
  const stage = useRef<HTMLElement>(null);
  const { settings } = usePreferences();
  const router = useRouter();
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (stage.current?.requestFullscreen)
        await stage.current.requestFullscreen();
      else setScreenError("Fullscreen is unavailable in this browser.");
    } catch {
      setScreenError("Fullscreen could not be opened.");
    }
  }
  function captionsLoaded(event: React.SyntheticEvent<HTMLTrackElement>) {
    const track = event.currentTarget.track;
    track.mode = "hidden";
    track.oncuechange = () =>
      setCaption(
        Array.from(track.activeCues ?? [])
          .map((cue) => (cue as VTTCue).text)
          .join(" "),
      );
    setTranscript(
      Array.from(track.cues ?? []).map((cue) => ({
        time: cue.startTime,
        text: (cue as VTTCue).text,
      })),
    );
  }
  return (
    <main id="main" className="page-shell watch-layout">
      <section
        ref={stage}
        className={`cinema-stage format-${format}`}
        aria-label="Documentary video player"
      >
        {film ? (
          <video
            ref={videoRef}
            src={film.url}
            poster={topic.poster?.url}
            playsInline
            preload={settings.lowData ? "none" : "metadata"}
            {...player.events}
          >
            {film.captionsUrl && (
              <track
                kind="captions"
                src={film.captionsUrl}
                srcLang={topic.locale}
                label={
                  locales.find((item) => item.code === topic.locale)?.label
                }
                default
                onLoad={captionsLoaded}
              />
            )}
          </video>
        ) : (
          <Artwork
            picture={topic.poster}
            priority
            sizes="(max-width: 1279px) 100vw, 1216px"
          />
        )}
        <div className="cinema-scrim" />
        {(!player.playing || !film) && (
          <button
            className="cinema-play"
            disabled={!film}
            onClick={player.toggle}
            aria-label={film ? "Play video" : "Video awaiting source review"}
          >
            <Icon name="play_arrow" />
          </button>
        )}
        <div className="cinema-controls">
          <div className="cinema-caption">
            {film ? (
              subtitles && <p>{caption}</p>
            ) : (
              <p>
                {topic.status === "translation-unavailable"
                  ? "Video in this language is not available yet."
                  : "The documentary is awaiting source review and publication."}
              </p>
            )}
          </div>
          <input
            type="range"
            aria-label="Video timeline"
            aria-valuetext={`${formatTime(player.time)} of ${formatTime(player.duration)}`}
            min={0}
            max={player.duration || 1}
            value={player.time}
            step={0.1}
            disabled={!film || !player.duration}
            onChange={(event) => player.seek(Number(event.target.value))}
          />
          <div className="cinema-control-row">
            <div className="video-transport">
              <button
                className="play-button"
                disabled={!film}
                onClick={player.toggle}
                aria-label={player.playing ? "Pause video" : "Play video"}
              >
                <Icon name={player.playing ? "pause" : "play_arrow"} />
              </button>
              <button
                className="icon-button"
                disabled={!film || !player.duration}
                onClick={() => player.seek(player.time - 10)}
                aria-label="Rewind video 10 seconds"
              >
                <Icon name="replay_10" />
              </button>
              <button
                className="icon-button"
                disabled={!film || !player.duration}
                onClick={() => player.seek(player.time + 10)}
                aria-label="Forward video 10 seconds"
              >
                <Icon name="forward_10" />
              </button>
              <span className="time-display">
                {formatTime(player.time)} /{" "}
                {formatTime(player.duration || film?.duration || 0)}
              </span>
            </div>
            <div className="video-options">
              <select
                aria-label="Video language"
                value={topic.locale}
                onChange={(event) =>
                  router.push(
                    `/topics/${topic.slug}?mode=watch&lang=${event.target.value}`,
                  )
                }
              >
                {locales.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                    {available.find((entry) => entry.code === item.code)?.video
                      ? ""
                      : " — unavailable"}
                  </option>
                ))}
              </select>
              <button
                className="pill"
                disabled={!film?.captionsUrl}
                aria-pressed={subtitles}
                onClick={() => setSubtitles(!subtitles)}
                aria-label="Toggle captions"
              >
                <Icon name="closed_caption" />
                CC
              </button>
              <button
                className="icon-button"
                disabled={!film}
                aria-label={player.muted ? "Unmute video" : "Mute video"}
                onClick={player.toggleMute}
              >
                <Icon name={player.muted ? "volume_off" : "volume_up"} />
              </button>
              <button
                className="icon-button"
                disabled={!film}
                aria-label="Fullscreen"
                onClick={fullscreen}
              >
                <Icon name="fullscreen" />
              </button>
            </div>
          </div>
        </div>
      </section>
      {(player.error || screenError) && (
        <p role="alert" className="media-error">
          {player.error || screenError}
        </p>
      )}
      <section className="film-heading">
        <div>
          <span className="eyebrow">
            Documentary explainer · Topic {String(topic.order).padStart(2, "0")}{" "}
            ·{" "}
            {film?.duration
              ? formatTime(film.duration)
              : "Awaiting publication"}
          </span>
          <h1>{topic.headline}</h1>
          <p>{topic.description}</p>
        </div>
        <div className="film-actions">
          {film ? (
            <a
              className="pill"
              href={`${film.url}?download=1`}
              download={film.filename}
            >
              <Icon name="download" />
              Download
            </a>
          ) : (
            <button className="pill" disabled>
              <Icon name="download" />
              Download
            </button>
          )}
          <button className="pill" onClick={() => setShareOpen(true)}>
            <Icon name="ios_share" />
            Share clip
          </button>
          <button
            className="pill"
            aria-expanded={showTranscript}
            aria-controls="film-transcript"
            onClick={() => setShowTranscript(!showTranscript)}
          >
            <Icon name="subtitles" />
            Transcript
          </button>
        </div>
      </section>
      <div className="film-formats">
        <span className="eyebrow">Video format</span>
        {(
          [
            ["landscape", "16:9"],
            ["portrait", "9:16"],
            ["square", "1:1"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            className="pill"
            disabled={!topic.films.some((item) => item.format === value)}
            aria-pressed={format === value}
            onClick={() => {
              player.reset();
              setFormat(value);
              setCaption("");
              setTranscript([]);
            }}
          >
            {label}
          </button>
        ))}
        {film?.width && (
          <span className="panel-note">Original · {film.width}px wide</span>
        )}
      </div>
      <section className="film-chapters" aria-label="Illustrated scenes">
        <span className="eyebrow">Inside this topic</span>
        <div className="chapter-thumbnails">
          {topic.scenes.map((scene, index) => (
            <div key={scene.id} className="chapter-thumbnail">
              <div className="chapter-image">
                <Artwork
                  picture={scene.picture}
                  sizes="(max-width: 767px) 100vw, 33vw"
                />
              </div>
              <span className="eyebrow">
                {String(index + 1).padStart(2, "0")} ·{" "}
                {topic.status === "available" ? "Illustrated scene" : "Preview"}
              </span>
              <h2>{scene.title}</h2>
            </div>
          ))}
        </div>
      </section>
      {showTranscript && (
        <section id="film-transcript" className="film-transcript">
          <h2>Documentary transcript</h2>
          {transcript.length ? (
            transcript.map((cue, index) => (
              <button key={index} onClick={() => player.seek(cue.time)}>
                <span>{formatTime(cue.time)}</span>
                {cue.text}
              </button>
            ))
          ) : (
            <p>
              A synchronized transcript will appear when the reviewed video and
              its captions are available.
            </p>
          )}
        </section>
      )}
      <Modal
        title="Share explainer"
        open={shareOpen}
        onClose={() => setShareOpen(false)}
      >
        <SharePanel
          title={topic.title}
          films={topic.films}
          poster={topic.poster}
        />
      </Modal>
    </main>
  );
}
