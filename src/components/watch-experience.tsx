"use client";
import { useEffect, useRef, useState } from "react";
import {
  formatTime,
  activeCaption,
  type Experience,
  type Film,
} from "@/lib/experience";
import { videoPosition, videoTime, type ScenePosition } from "@/lib/scene-navigation";
import { usePreferences } from "./animation-provider";
import { Artwork, Icon } from "./ui";
import { FloatingShare } from "./floating-share";
import { MediaTimeline } from "./media-timeline";
import { useCaptions, usePlayback } from "./media-hooks";

export function WatchExperience({
  topic,
  initialPosition,
  onPosition,
}: {
  topic: Experience;
  initialPosition: ScenePosition | null;
  onPosition: (position: ScenePosition) => void;
}) {
  const [format, setFormat] = useState<Film["format"]>(
    topic.films[0]?.format ?? "landscape",
  );
  const [subtitles, setSubtitles] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [screenError, setScreenError] = useState("");
  const film = topic.films.find((item) => item.format === format);
  const videoRef = useRef<HTMLVideoElement>(null);
  const player = usePlayback(videoRef, film?.url);
  const captions = useCaptions(film?.captionsUrl ?? null);
  const captionIndex = activeCaption(captions.captions, player.time);
  const caption = captionIndex >= 0 ? captions.captions[captionIndex].text : "";
  const transcriptRef = useRef<HTMLElement>(null);
  const pendingTime = useRef(initialPosition && film ? videoTime(film.chapters, initialPosition) : 0);
  const active = film ? videoPosition(film.chapters, player.time) : null;
  function jumpScene(sceneId: string) {
    if (!film) return;
    const target = videoTime(film.chapters, { sceneId, offset: 0 });
    if (videoRef.current?.readyState) player.seek(target);
    else { pendingTime.current = target; videoRef.current?.load(); }
    onPosition({ sceneId, offset: 0 });
    stage.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const stage = useRef<HTMLElement>(null);
  const { settings, reducedMotion } = usePreferences();
  useEffect(() => {
    if (showTranscript) transcriptRef.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
  }, [showTranscript, reducedMotion]);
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
  return (
    <main id="main" className="watch-layout relative flex w-full flex-col gap-10 pb-12 max-md:gap-0 max-md:p-0">
      <a
        href="#watch-details"
        className="absolute top-4 left-4 z-20 inline-flex h-10 items-center gap-2 rounded-full border border-soft-sage/25 bg-deep-ink/90 px-4 text-xs text-soft-sage md:hidden"
      >
        <Icon name="menu_book" />
        About this video <Icon name="expand_more" />
      </a>
      <section
        ref={stage}
        className={`cinema-stage relative h-[80svh] w-full overflow-hidden bg-deep-ink [&>img]:object-contain [&_video]:size-full [&_video]:object-contain [&_video]:bg-[#0c120f] [&:fullscreen]:size-full max-md:h-[calc(100svh-116px)] max-md:shrink-0 [&_>_.artwork-empty_.icon]:hidden [&_>_.artwork-empty_>_span:not(.icon)]:translate-y-14 format-${format}`}
        aria-label="Documentary video player"
      >
        {film ? (
          <video
            key={film.url}
            ref={videoRef}
            src={film.url}
            poster={topic.poster?.url}
            playsInline
            preload={settings.lowData ? "none" : "metadata"}
            {...player.events}
            onLoadedMetadata={() => {
              player.events.onLoadedMetadata();
              if (videoRef.current) videoRef.current.currentTime = Math.min(pendingTime.current, videoRef.current.duration || 0);
              player.events.onTimeUpdate();
              const next = videoPosition(film.chapters, videoRef.current?.currentTime ?? 0);
              if (next) onPosition(next);
            }}
            onTimeUpdate={() => {
              player.events.onTimeUpdate();
              const next = videoPosition(film.chapters, videoRef.current?.currentTime ?? 0);
              if (next) onPosition(next);
            }}
          />
        ) : (
          <Artwork
            picture={topic.poster}
            priority
            sizes="100vw"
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
        {((subtitles && caption) || !film || captions.failed) && (
          <div className="pointer-events-none absolute inset-x-4 bottom-[calc(max(12px,env(safe-area-inset-bottom))+112px)] z-10 text-center md:bottom-36">
            <p className="mx-auto w-fit max-w-3xl rounded-xl bg-black/80 px-4 py-2 text-[16px] leading-6 text-white md:text-[22px] md:leading-8">
              {captions.failed ? "Captions could not be loaded." : film ? caption : topic.status === "translation-unavailable" ? "Video in this language is not available yet." : "The documentary is awaiting source review and publication."}
            </p>
          </div>
        )}
        <div className="cinema-controls absolute inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] mx-auto flex max-w-3xl flex-col gap-2 rounded-3xl border border-soft-sage/15 bg-deep-ink/95 p-3 md:inset-x-6 md:bottom-6 md:px-5 md:py-3">
      {(player.error || screenError) && (
        <p role="alert" className="media-error [grid-column:1/-1] text-[13px] text-warm-gold">
          {player.error || screenError}
        </p>
      )}
          <MediaTimeline mediaRef={videoRef} label="Video timeline" time={player.time} duration={player.duration || film?.duration || 0} disabled={!film || !player.duration} onSeek={player.seek} />
          <div className="cinema-control-row mx-auto grid w-full max-w-[420px] grid-cols-7 items-center justify-items-center gap-1 text-soft-sage">
            <button className="inline-flex h-11 w-full max-w-11 items-center justify-center rounded-full hover:bg-soft-sage/10 aria-pressed:bg-soft-sage/15 aria-pressed:text-warm-gold" disabled={!captions.captions.length} aria-pressed={subtitles} onClick={() => setSubtitles(!subtitles)} aria-label={subtitles ? "Hide captions" : "Show captions"}>
              <Icon name="closed_caption" />
            </button>
            <button className="inline-flex h-11 w-full max-w-11 items-center justify-center rounded-full hover:bg-soft-sage/10" disabled={!film} aria-label={player.muted ? "Unmute video" : "Mute video"} onClick={player.toggleMute}>
              <Icon name={player.muted ? "volume_off" : "volume_up"} />
            </button>
            <button className="inline-flex h-11 w-full max-w-11 items-center justify-center rounded-full hover:bg-soft-sage/10" disabled={!film || !player.duration} onClick={() => player.seek(player.time - 10)} aria-label="Rewind video 10 seconds">
              <Icon name="replay_10" />
            </button>
            <button className="inline-flex h-12 w-full max-w-12 items-center justify-center rounded-full bg-warm-gold text-deep-ink transition-transform hover:scale-105 active:scale-95 [&_.icon]:text-[28px]" disabled={!film} onClick={player.toggle} aria-label={player.playing ? "Pause video" : "Play video"}>
              <Icon name={player.playing ? "pause" : "play_arrow"} />
            </button>
            <button className="inline-flex h-11 w-full max-w-11 items-center justify-center rounded-full hover:bg-soft-sage/10" disabled={!film || !player.duration} onClick={() => player.seek(player.time + 10)} aria-label="Forward video 10 seconds">
              <Icon name="forward_10" />
            </button>
            <button className="inline-flex h-11 w-full max-w-11 items-center justify-center rounded-full hover:bg-soft-sage/10" disabled={!film} aria-label="Fullscreen" onClick={fullscreen}>
              <Icon name="fullscreen" />
            </button>
            <div className="w-full max-w-11 [&_.share-launcher]:w-full [&_.popover-wrap]:w-full [&_.share-launcher_>_.popover-wrap_>_.pill]:w-full [&_.share-launcher_>_.popover-wrap_>_.pill]:shadow-none">
              <FloatingShare inline title={topic.title} films={topic.films} poster={topic.poster} download={{ url: film?.url ?? null, label: "Save video" }} />
            </div>
          </div>
        </div>
      </section>
      <div id="watch-details" className="mx-auto flex w-full max-w-7xl scroll-mt-32 flex-col gap-10 px-8 max-md:gap-6 max-md:px-6 max-md:py-8">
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
        <div className="film-actions max-md:[&>*:first-child]:hidden flex flex-wrap gap-2.5 shrink-0 [&_.pill]:bg-deep-forest">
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
              const destination = topic.films.find((item) => item.format === value);
              pendingTime.current = active && destination ? videoTime(destination.chapters, active) : 0;
              player.reset();
              setFormat(value);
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
            <button type="button" disabled={!film} aria-pressed={active?.sceneId === scene.id} onClick={() => jumpScene(scene.id)} key={scene.id} className="text-left rounded-[20px] focus-visible:outline-warm-gold aria-pressed:[&_.chapter-image]:border-warm-gold chapter-thumbnail [&_h2]:font-display [&_h2]:font-semibold [&_h2]:text-[20px] [&_h2]:leading-[28px] [&_h2]:text-soft-sage [&_h2]:mt-1 [&_.eyebrow]:text-soft-sage">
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
              {film && <span className="font-mono text-xs text-soft-sage">{formatTime(videoTime(film.chapters, { sceneId: scene.id, offset: 0 }))}</span>}
            </button>
          ))}
        </div>
      </section>
      {showTranscript && (
        <section ref={transcriptRef} id="film-transcript" className="film-transcript scroll-mt-28 flex flex-col gap-3 [border-top:1px_solid_#b9d9ae26] pt-6 [&_h2]:text-[24px] [&_p]:text-soft-sage [&_button]:text-left [&_button_span]:text-warm-gold [&_button_span]:font-mono [&_button_span]:font-medium [&_button_span]:text-[11px] [&_button_span]:leading-[16px] [&_button_span]:mr-3">
          <h2>Documentary transcript</h2>
          {captions.captions.length ? (
            captions.captions.map((cue, index) => (
              <button key={index} onClick={() => { player.seek(cue.startMs / 1000); stage.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" }); }}>
                <span>{formatTime(cue.startMs / 1000)}</span>
                {cue.text}
              </button>
            ))
          ) : (
            <p>
              {captions.failed ? "The transcript could not be loaded. Please reload to try again." : film?.captionsUrl ? "Loading transcript…" : "The transcript will appear when reviewed captions are available."}
            </p>
          )}
        </section>
      )}

      </div>
    </main>
  );
}
