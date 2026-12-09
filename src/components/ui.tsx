"use client";

import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(useGSAP);
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Picture } from "@/lib/experience";
import { usePreferences } from "./animation-provider";

export function Icon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`icon ${className}`}>
      {name}
    </span>
  );
}
export function Artwork({
  picture,
  priority = false,
  className = "",
  sizes = "(max-width: 767px) 100vw, 50vw",
}: {
  picture: Picture | null;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const { settings } = usePreferences();
  if (!picture || failedUrl === picture.url)
    return (
      <div
        className={`artwork-empty ${className}`}
        role="img"
        aria-label={picture?.alt ?? "Design illustration not available"}
      >
        <Icon name="auto_stories" />
        <span>Illustration pending</span>
      </div>
    );
  return (
    <Image
      src={picture.url}
      alt={picture.alt}
      fill
      sizes={sizes}
      quality={settings.lowData ? 35 : 85}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      className={`artwork ${className}`}
      onError={() => setFailedUrl(picture.url)}
    />
  );
}
export function Modal({
  open,
  title,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    else if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "modal-wide" : ""}`}
      aria-label={title}
      onCancel={onClose}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) {
          const rect = ref.current.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            onClose();
        }
      }}
    >
      <header className="modal-heading">
        <h2>{title}</h2>
        <button
          autoFocus
          className="icon-button close-button"
          aria-label={`Close ${title}`}
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function Popover({
  id,
  label,
  icon,
  children,
  gold = false,
  iconOnly = false,
  compact = false,
}: {
  id: string;
  label: string;
  icon: string;
  children: ReactNode;
  gold?: boolean;
  iconOnly?: boolean;
  compact?: boolean;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { reducedMotion } = usePreferences();
  const positionPanel = useCallback(() => {
    if (!trigger.current || !panel.current) return;
    const bounds = trigger.current.getBoundingClientRect();
    const width = Math.min(compact ? 240 : 340, window.innerWidth - 24);
    const left = Math.max(
      12,
      Math.min(bounds.right - width, window.innerWidth - width - 12),
    );
    const top = bounds.bottom + 12;
    Object.assign(panel.current.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      maxHeight: `${Math.max(120, window.innerHeight - top - 12)}px`,
    });
    panel.current.style.setProperty(
      "--anchor-x",
      `${Math.max(20, Math.min(width - 20, bounds.left + bounds.width / 2 - left))}px`,
    );
  }, [compact]);
  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", positionPanel);
    window.addEventListener("scroll", positionPanel, true);
    return () => {
      window.removeEventListener("resize", positionPanel);
      window.removeEventListener("scroll", positionPanel, true);
    };
  }, [open, positionPanel]);
  useGSAP(
    () => {
      if (
        !open ||
        reducedMotion ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      gsap.fromTo(
        panel.current,
        {
          opacity: 0,
          y: -12,
          scale: 0.94,
          clipPath: "inset(0 0 90% 0 round 22px)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          clipPath: "inset(0 0 0% 0 round 22px)",
          duration: 0.55,
          ease: "power4.out",
          clearProps: "transform,opacity,clipPath",
        },
      );
      gsap.fromTo(
        compact ? ".language-choice" : ".popover-content > *",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.045,
          duration: 0.4,
          delay: 0.13,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    },
    {
      scope: panel,
      dependencies: [open, reducedMotion, compact],
      revertOnUpdate: true,
    },
  );
  return (
    <div className="popover-wrap">
      <button
        ref={trigger}
        type="button"
        popoverTarget={id}
        className={`pill ${gold ? "pill-gold" : ""} ${iconOnly ? "icon-button" : ""}`}
        aria-label={label}
        aria-controls={id}
        aria-expanded={open}
      >
        <Icon name={icon} />
        {!iconOnly && <span>{label}</span>}
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        className={`nav-popover ${compact ? "popover-compact" : ""}`}
        role="region"
        aria-label={label}
        onBeforeToggle={(event) => {
          if (event.newState === "open") positionPanel();
        }}
        onToggle={(event) => setOpen(event.newState === "open")}
      >
        {!compact && (
          <button
            type="button"
            className="popover-close icon-button"
            aria-label={`Close ${label}`}
            popoverTarget={id}
            popoverTargetAction="hide"
          >
            <Icon name="close" />
          </button>
        )}
        <div className="popover-content">{children}</div>
      </div>
    </div>
  );
}
