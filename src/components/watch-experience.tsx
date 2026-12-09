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
import { Artwork, Icon } from "./ui";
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
  const [showDetails, setShowDetails] = useState(false);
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
    <main id="main" className="watch-layout relative mx-auto flex w-full max-w-7xl flex-col gap-10 px-8 pt-6 pb-12 max-md:min-h-0 max-md:flex-1 max-md:gap-0 max-md:p-0">
      <button
        type="button"
        className="absolute top-4 left-4 z-20 inline-flex h-10 items-center gap-2 rounded-full border border-soft-sage/25 bg-deep-ink/90 px-4 text-xs text-soft-sage md:hidden"
        aria-expanded={showDetails}
        aria-controls="watch-details"
        onClick={() => setShowDetails(!showDetails)}
      >
        <Icon name={showDetails ? "close" : "menu_book"} />
        {showDetails ? "Close details" : "About this video"}
      </button>
      <section
        ref={stage}
        className={`cinema-stage relative h-[550px] overflow-hidden rounded-[28px] bg-deep-ink shadow-2xl [&>img]:object-contain [&_video]:size-full [&_video]:object-contain [&_video]:bg-[#0c120f] [&:fullscreen]:size-full [&:fullscreen]:rounded-none max-md:absolute max-md:inset-0 max-md:size-full max-md:rounded-none [&_>_.artwork-empty_.icon]:hidden [&_>_.artwork-empty_>_span:not(.icon)]:translate-y-14 format-${format}`}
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
        <div className="cinema-scrim absolute inset-x-0 bottom-0 h-56 [background:linear-gradient(transparent,_#19221ebf,_var(--ink))] pointer-events-none" />
        {(!player.playing || !film) && (
          <button
            className="cinema-play absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-warm-gold text-deep-ink ring-8 ring-warm-gold/20 [&_.icon]:text-5xl"
            disabled={!film}
            onClick={player.toggle}
            aria-label={film ? "Play video" : "Video awaiting source review"}
          >
            <Icon name="play_arrow" />
          </button>
        )}
        <div className="cinema-controls absolute inset-x-0 bottom-0 flex flex-col gap-4 px-8 pb-6 max-md:gap-3 max-md:px-5 max-md:pb-[max(20px,env(safe-area-inset-bottom))]">
          <div className="cinema-caption max-w-168 mx-auto px-4 text-center min-h-7 [&_p]:text-[20px] [&_p]:leading-[28px] [&_p]:font-semibold [&_p]:[text-shadow:0_2px_12px_#0c120ff2,_0_1px_3px_#0c120fe6] max-md:[&_p]:text-[15px] max-md:[&_p]:leading-[22px]">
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
      {(player.error || screenError) && (
        <p role="alert" className="media-error [grid-column:1/-1] text-[13px] text-warm-gold">
          {player.error || screenError}
        </p>
      )}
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
          <div className="cinema-control-row flex flex-wrap items-center justify-between gap-4 max-md:gap-2">
            <div className="video-transport flex flex-wrap items-center gap-3 [&_.play-button]:w-9 [&_.play-button]:h-9 max-md:gap-1.5">
              <button
                className="play-button w-10 h-10 rounded-full inline-flex items-center justify-center bg-warm-gold text-deep-ink shrink-0 [&_.icon]:text-[28px]"
                disabled={!film}
                onClick={player.toggle}
                aria-label={player.playing ? "Pause video" : "Play video"}
              >
                <Icon name={player.playing ? "pause" : "play_arrow"} />
              </button>
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
                disabled={!film || !player.duration}
                onClick={() => player.seek(player.time - 10)}
                aria-label="Rewind video 10 seconds"
              >
                <Icon name="replay_10" />
              </button>
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
                disabled={!film || !player.duration}
                onClick={() => player.seek(player.time + 10)}
                aria-label="Forward video 10 seconds"
              >
                <Icon name="forward_10" />
              </button>
              <span className="time-display font-mono font-medium text-[11px] leading-[16px] tabular-nums">
                {formatTime(player.time)} /{" "}
                {formatTime(player.duration || film?.duration || 0)}
              </span>
            </div>
            <div className="video-options flex flex-wrap items-center gap-2 max-md:gap-1 max-md:[&_select]:max-w-[155px] max-md:[&_select]:text-[11px] max-md:[&_.pill]:px-2">
              <select
                className="max-md:hidden"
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
                className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white"
                disabled={!film?.captionsUrl}
                aria-pressed={subtitles}
                onClick={() => setSubtitles(!subtitles)}
                aria-label="Toggle captions"
              >
                <Icon name="closed_caption" />
                CC
              </button>
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
                disabled={!film}
                aria-label={player.muted ? "Unmute video" : "Mute video"}
                onClick={player.toggleMute}
              >
                <Icon name={player.muted ? "volume_off" : "volume_up"} />
              </button>
              <button
                className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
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
      <div id="watch-details" className={`flex flex-col gap-10 max-md:absolute max-md:inset-x-4 max-md:top-18 max-md:bottom-48 max-md:z-20 max-md:gap-6 max-md:overflow-y-auto max-md:overscroll-contain max-md:rounded-2xl max-md:border max-md:border-soft-sage/25 max-md:bg-deep-ink max-md:p-5 max-md:shadow-2xl ${showDetails ? "max-md:flex" : "max-md:hidden"}`}>
      <section className="film-heading flex items-end justify-between gap-6 [border-bottom:1px_solid_#b9d9ae26] pb-8 [&_>_div:first-child]:max-w-168 [&_h1]:font-display [&_h1]:font-semibold [&_h1]:text-[36px] [&_h1]:leading-[42px] [&_h1]:my-2 [&_p]:text-soft-sage max-[1200px]:flex-col max-[1200px]:items-start max-md:[&_h1]:text-[28px] max-md:[&_h1]:leading-[34px]">
        <div>
          <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
            Documentary explainer · Topic {String(topic.order).padStart(2, "0")}{" "}
            ·{" "}
            {film?.duration
              ? formatTime(film.duration)
              : "Awaiting publication"}
          </span>
          <h1>{topic.headline}</h1>
          <p>{topic.description}</p>
        </div>
        <div className="film-actions flex flex-wrap gap-2.5 shrink-0 [&_.pill]:bg-deep-forest">
          {film ? (
            <a
              className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white"
              href={`${film.url}?download=1`}
              download={film.filename}
            >
              <Icon name="download" />
              Download
            </a>
          ) : (
            <button className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white" disabled>
              <Icon name="download" />
              Download
            </button>
          )}
          <button
            className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white"
            aria-expanded={showTranscript}
            aria-controls="film-transcript"
            onClick={() => setShowTranscript(!showTranscript)}
          >
            <Icon name="subtitles" />
            Transcript
          </button>
        </div>
      </section>
      <div className="film-formats flex items-center flex-wrap gap-2 [&_.eyebrow]:mr-2 [&_.panel-note]:text-soft-sage [&_[aria-pressed=true]]:border-warm-gold">
        <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">Video format</span>
        {(
          [
            ["landscape", "16:9"],
            ["portrait", "9:16"],
            ["square", "1:1"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white"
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
          <span className="panel-note text-[13px] leading-[21px] text-[var(--muted)]">Original · {film.width}px wide</span>
        )}
      </div>
      <section className="film-chapters flex flex-col gap-4 [&_>_.eyebrow]:text-soft-sage" aria-label="Illustrated scenes">
        <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">Inside this topic</span>
        <div className="chapter-thumbnails grid grid-cols-3 gap-6 max-md:grid-cols-1">
          {topic.scenes.map((scene, index) => (
            <div key={scene.id} className="chapter-thumbnail [&_h2]:font-display [&_h2]:font-semibold [&_h2]:text-[20px] [&_h2]:leading-[28px] [&_h2]:text-soft-sage [&_h2]:mt-1 [&_.eyebrow]:text-soft-sage">
              <div className="chapter-image relative [aspect-ratio:16/9] overflow-hidden rounded-[20px] bg-deep-forest [border:1px_solid_#b9d9ae33] mb-3">
                <Artwork
                  picture={scene.picture}
                  sizes="(max-width: 767px) 100vw, 33vw"
                />
              </div>
              <span className="eyebrow block font-mono font-medium text-[11px] leading-[16px] tracking-[0.8px] uppercase text-warm-gold">
                {String(index + 1).padStart(2, "0")} ·{" "}
                {topic.status === "available" ? "Illustrated scene" : "Preview"}
              </span>
              <h2>{scene.title}</h2>
            </div>
          ))}
        </div>
      </section>
      {showTranscript && (
        <section id="film-transcript" className="film-transcript flex flex-col gap-3 [border-top:1px_solid_#b9d9ae26] pt-6 [&_h2]:text-[24px] [&_p]:text-soft-sage [&_button]:text-left [&_button_span]:text-warm-gold [&_button_span]:font-mono [&_button_span]:font-medium [&_button_span]:text-[11px] [&_button_span]:leading-[16px] [&_button_span]:mr-3">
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

      </div>
    </main>
  );
}
