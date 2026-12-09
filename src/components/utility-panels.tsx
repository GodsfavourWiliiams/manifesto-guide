"use client";

import { site } from "@/lib/site";
import { useState } from "react";
import { locales } from "@/lib/locales";
import type { Film, Picture } from "@/lib/experience";
import type { Locale } from "@/lib/content/schema";
import { usePreferences } from "./animation-provider";
import { Artwork, Icon } from "./ui";

export function ReadingSettings() {
  const { settings, update } = usePreferences();
  return (
    <div className="settings-list">
      {(
        [
          ["largeText", "Large reading text"],
          ["highContrast", "High-contrast paper"],
          ["reducedMotion", "Reduced motion"],
          ["lowData", "Low-data mode"],
        ] as const
      ).map(([key, label]) => (
        <label className="setting" key={key}>
          <span>{label}</span>
          <input
            type="checkbox"
            checked={settings[key]}
            onChange={(event) => update(key, event.target.checked)}
          />
        </label>
      ))}

    </div>
  );
}
export function LanguageOptions({
  locale,
  onSelect,
}: {
  locale: Locale;
  onSelect: (locale: Locale) => void;
}) {
  return (
    <div className="language-menu">
      <span className="menu-eyebrow">Language</span>
      <div role="group" aria-label="Choose language">
        {locales.map((item) => (
          <button
            type="button"
            key={item.code}
            className={`language-choice ${locale === item.code ? "is-selected" : ""}`}
            aria-pressed={locale === item.code}
            onClick={() => onSelect(item.code)}
          >
            <span>{item.label}</span>
            <span className="language-check">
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
    <div className="panel-stack">
      <h2 className="panel-title">Original manifesto</h2>
      <span className="status-chip">Source review pending</span>
      <p>
        Read the original manifesto on Google Drive. This illustrated guide is
        independent; its summaries and page references are still being reviewed.
      </p>
      <a
        className="text-link"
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
    <div className="panel-stack">
      <h2 className="panel-title">Ask the Manifesto</h2>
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
        className="ask-form"
      >
        <label className="sr-only" htmlFor="policy-question">
          Your question
        </label>
        <input
          id="policy-question"
          className="text-input"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about this topic…"
          maxLength={500}
        />
        <button className="pill pill-gold" type="submit">
          Ask
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      <a
        className="text-link"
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
}: {
  title: string;
  films: Film[];
  poster: Picture | null;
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
  return (
    <div className="panel-stack share-panel">
      <div className="panel-heading">
        <h2 className="panel-title">Share explainer</h2>
        <div className="ratio-options">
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
      <div className="share-preview">
        <Artwork picture={poster} />
        <span className="status-chip">Illustrative</span>
        <p>{title}</p>
      </div>
      <div className="language-chips">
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
      <p className="panel-note">
        {selected
          ? `${(selected.bytes / 1024 / 1024).toFixed(1)} MB · Share the video file through your device’s share sheet.`
          : "No reviewed video is available to download or share in this format yet."}
      </p>
      <div className="panel-actions">
        <button className="pill" onClick={copyLink}>
          Copy page link
        </button>
        {selected && (
          <a
            className="pill"
            href={`${selected.url}?download=1`}
            download={selected.filename}
          >
            Download video
          </a>
        )}
        <button
          className="pill pill-gold"
          disabled={!selected || busy}
          onClick={file ? share : prepare}
        >
          {busy ? "Preparing…" : file ? "Share video" : "Prepare video"}
        </button>
      </div>
      {status && (
        <p role="status" className="panel-note">
          {status}
        </p>
      )}
    </div>
  );
}
