"use client";

import { site } from "@/lib/site";
import { useState } from "react";
import { locales } from "@/lib/locales";
import type { Film, Picture } from "@/lib/experience";
import type { Locale } from "@/lib/content/schema";
import { Artwork, Icon } from "./ui";

export function LanguageOptions({
  locale,
  onSelect,
}: {
  locale: Locale;
  onSelect: (locale: Locale) => void;
}) {
  return (
    <div className="language-menu">
      <span className="menu-eyebrow block [padding:10px_12px_8px] text-soft-sage font-mono font-medium text-[10px] leading-[16px] uppercase tracking-[1.4px] opacity-75">Language</span>
      <div role="group" aria-label="Choose language">
        {locales.map((item) => (
          <button
            type="button"
            key={item.code}
            className={`language-choice flex items-center justify-between w-full min-h-11 px-3 py-2.5 [border:0] rounded-[10px] bg-transparent text-[#e7eee7] text-left font-body font-normal text-[13px] leading-[20px] [transition:background_0.18s,_color_0.18s] [&:hover]:bg-[#b9d9ae12] [&:hover]:text-white [&.is-selected]:bg-[#b9d9ae16] [&.is-selected]:text-warm-gold ${locale === item.code ? "is-selected" : ""}`}
            aria-pressed={locale === item.code}
            onClick={() => onSelect(item.code)}
          >
            <span>{item.label}</span>
            <span className="language-check flex w-5 justify-center [&_.icon]:text-[16px]">
              {locale === item.code && <Icon name="check" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function SourcePanel() {
  return (
    <div className="panel-stack flex flex-col gap-3 [&_p]:text-[13px] [&_p]:leading-[21px]">
      <h2 className="panel-title font-display font-semibold text-[20px] leading-[28px]">Original manifesto</h2>
      <span className="status-chip self-start font-mono font-medium text-[11px] leading-[16px] px-2 py-[3px] rounded-full bg-deep-forest text-warm-gold">Source review pending</span>
      <p>
        Read the original manifesto on Google Drive. This illustrated guide is
        independent; its summaries and page references are still being reviewed.
      </p>
      <a
        className="text-link [&:hover]:underline [&:hover]:[text-underline-offset:3px] [color:inherit] text-[12px] font-medium inline-flex items-center gap-1"
        href={site.manifestoUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Open original manifesto <Icon name="arrow_forward" />
      </a>
    </div>
  );
}
export function AskPanel({
  initialQuestion = "",
}: {
  initialQuestion?: string;
}) {
  const [question, setQuestion] = useState(initialQuestion);
  const [message, setMessage] = useState("");
  return (
    <div className="panel-stack flex flex-col gap-3 [&_p]:text-[13px] [&_p]:leading-[21px]">
      <h2 className="panel-title font-display font-semibold text-[20px] leading-[28px]">Ask the Manifesto</h2>
      <p>
        An AI assistant will help explain the manifesto and cite the original
        document. This is a preview; AI answers and voice input are coming
        later.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(
            "Answers are not available yet. Your question has not been sent or stored.",
          );
        }}
        className="ask-form flex items-center gap-2"
      >
        <label className="sr-only" htmlFor="policy-question">
          Your question
        </label>
        <input
          id="policy-question"
          className="text-input block w-full min-w-0 [border:1px_solid_var(--line)] rounded-full bg-[var(--surface-low)] text-deep-ink [padding:8px_16px] font-body font-normal text-[15px] leading-[24px]"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about this topic…"
          maxLength={500}
        />
        <button className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white pill-gold [&.pill-gold]:text-deep-ink [&.pill-gold]:bg-warm-gold [&.pill-gold]:border-transparent [&.pill-gold:hover:not(:disabled)]:text-deep-ink [&.pill-gold:hover:not(:disabled)]:bg-soft-sage" type="submit">
          Ask
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      <a
        className="text-link [&:hover]:underline [&:hover]:[text-underline-offset:3px] [color:inherit] text-[12px] font-medium inline-flex items-center gap-1"
        href={site.manifestoUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Read the original on Google Drive
      </a>
    </div>
  );
}
export function SharePanel({
  title,
  films,
  poster,
  download,
}: {
  title: string;
  films: Film[];
  poster: Picture | null;
  download?: { url: string | null; label: string };
}) {
  const [format, setFormat] = useState<Film["format"]>(
    films[0]?.format ?? "landscape",
  );
  const [locale, setLocale] = useState<Locale>(films[0]?.locale ?? "en");
  const [status, setStatus] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const selected = films.find(
    (film) => film.format === format && film.locale === locale,
  );
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setStatus("Link copied.");
    } catch {
      setStatus(`Copy this link: ${location.href}`);
    }
  }
  async function sharePage() {
    if (!navigator.share) { await copyLink(); return; }
    try { await navigator.share({ title, url: location.href }); }
    catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) setStatus("Sharing is unavailable. You can copy the link instead."); }
  }
  async function prepare() {
    if (!selected) return;
    setBusy(true);
    setStatus("Preparing the actual video file…");
    try {
      const response = await fetch(selected.url);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      if (!blob.type.startsWith("video/")) throw new Error();
      const prepared = new File([blob], selected.filename, { type: blob.type });
      if (!navigator.canShare?.({ files: [prepared] })) {
        setStatus(
          "This browser cannot share video files. Use Download video, then attach it in your chosen app.",
        );
        return;
      }
      setFile(prepared);
      setStatus("Video ready. Tap Share video to choose an app.");
    } catch {
      setStatus("The video could not be prepared. Try downloading it instead.");
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title });
      setStatus("Video handed to your device’s share sheet.");
    } catch (error) {
      setStatus(
        error instanceof DOMException && error.name === "AbortError"
          ? "Sharing cancelled."
          : "Sharing failed. You can download the video instead.",
      );
    }
  }
  if (!films.length) return <div className="panel-stack flex flex-col gap-3 [&_p]:text-[13px] [&_p]:leading-[21px] share-page-panel">
    <h2 className="panel-title font-display font-semibold text-[20px] leading-[28px]">Pass it on</h2>
    <p>{title}</p>
    <div className="page-share-actions flex gap-2 flex-wrap">
      <button className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white pill-gold [&.pill-gold]:text-deep-ink [&.pill-gold]:bg-warm-gold [&.pill-gold]:border-transparent [&.pill-gold:hover:not(:disabled)]:text-deep-ink [&.pill-gold:hover:not(:disabled)]:bg-soft-sage" onClick={sharePage}><Icon name="ios_share" /> Share link</button>
      <button className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white" onClick={copyLink}>Copy link</button>
    </div>
    {download && (download.url ? (
      <a className="inline-flex items-center justify-center gap-2 rounded-full border border-soft-sage/25 px-4 py-2.5 text-sm text-soft-sage hover:border-warm-gold" href={`${download.url}?download=1`} download>
        <Icon name="download" />{download.label}
      </a>
    ) : (
      <button className="inline-flex items-center justify-center gap-2 rounded-full border border-soft-sage/25 px-4 py-2.5 text-sm text-soft-sage" disabled>
        <Icon name="download" />{download.label} · unavailable
      </button>
    ))}
    {status && <p role="status" className="panel-note text-[13px] leading-[21px] text-[var(--muted)]">{status}</p>}
  </div>;
  return (
    <div className="panel-stack flex flex-col gap-3 [&_p]:text-[13px] [&_p]:leading-[21px] share-panel">
      <div className="panel-heading flex items-center justify-between gap-2">
        <h2 className="panel-title font-display font-semibold text-[20px] leading-[28px]">Share explainer</h2>
        <div className="ratio-options flex gap-1 flex-wrap [&_button]:px-2 py-[3px] [&_button]:rounded-full [&_button]:font-body [&_button]:font-medium [&_button]:text-[11px] [&_button]:leading-[16px] [&_button]:border border-soft-sage/25 [&_button[aria-pressed=true]]:text-deep-ink [&_button[aria-pressed=true]]:bg-warm-gold">
          {(
            [
              ["portrait", "9:16"],
              ["landscape", "16:9"],
              ["square", "1:1"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              disabled={
                busy ||
                !films.some(
                  (film) => film.format === value && film.locale === locale,
                )
              }
              aria-pressed={format === value}
              onClick={() => {
                setFormat(value);
                setFile(null);
                setStatus("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="share-preview relative h-32 overflow-hidden rounded-[12px] border border-soft-sage/25 [&:after]:[content:] [&:after]:absolute [&:after]:inset-0 [&:after]:[background:linear-gradient(transparent,_#19221ecc)] [&_>_.status-chip]:absolute [&_>_.status-chip]:top-2 [&_>_.status-chip]:left-2 [&_>_.status-chip]:z-[1] [&_>_p]:absolute [&_>_p]:bottom-2 [&_>_p]:inset-x-2 [&_>_p]:z-[1] [&_>_p]:text-center [&_>_p]:text-white">
        <Artwork picture={poster} />
        <span className="status-chip self-start font-mono font-medium text-[11px] leading-[16px] px-2 py-[3px] rounded-full bg-deep-forest text-warm-gold">Illustrative</span>
        <p>{title}</p>
      </div>
      <div className="language-chips flex gap-1 flex-wrap [&_button]:px-2 py-[3px] [&_button]:rounded-full [&_button]:font-body [&_button]:font-medium [&_button]:text-[11px] [&_button]:leading-[16px] [&_button]:border border-soft-sage/25 [&_button[aria-pressed=true]]:text-deep-ink [&_button[aria-pressed=true]]:bg-warm-gold">
        {locales.map((item) => (
          <button
            key={item.code}
            disabled={
              busy ||
              !films.some(
                (film) => film.locale === item.code && film.format === format,
              )
            }
            aria-pressed={locale === item.code}
            onClick={() => {
              setLocale(item.code);
              setFile(null);
              setStatus("");
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="panel-note text-[13px] leading-[21px] text-[var(--muted)]">
        {selected
          ? `${(selected.bytes / 1024 / 1024).toFixed(1)} MB · Share the video file through your device’s share sheet.`
          : "No reviewed video is available to download or share in this format yet."}
      </p>
      <div className="panel-actions flex flex-wrap gap-2 pt-2 [border-top:1px_solid_#b9d9ae33]">
        <button className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white" onClick={copyLink}>
          Copy page link
        </button>
        {selected && (
          <a
            className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white"
            href={`${selected.url}?download=1`}
            download={selected.filename}
          >
            Download video
          </a>
        )}
        <button
          className="pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white pill-gold [&.pill-gold]:text-deep-ink [&.pill-gold]:bg-warm-gold [&.pill-gold]:border-transparent [&.pill-gold:hover:not(:disabled)]:text-deep-ink [&.pill-gold:hover:not(:disabled)]:bg-soft-sage"
          disabled={!selected || busy}
          onClick={file ? share : prepare}
        >
          {busy ? "Preparing…" : file ? "Share video" : "Prepare video"}
        </button>
      </div>
      {status && (
        <p role="status" className="panel-note text-[13px] leading-[21px] text-[var(--muted)]">
          {status}
        </p>
      )}
    </div>
  );
}
