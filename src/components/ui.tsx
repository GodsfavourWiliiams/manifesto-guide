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
    <span aria-hidden="true" className={`icon inline-block w-[1em] h-[1em] overflow-hidden font-symbols text-[20px] font-normal leading-[1]! [font-style:normal] tracking-[normal] [text-transform:none] whitespace-nowrap [direction:ltr] [vertical-align:middle] [font-feature-settings:'liga'] shrink-0 ${className}`}>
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
        className={`artwork-empty absolute inset-0 flex flex-col items-center justify-center gap-3 bg-deep-ink text-soft-sage font-body font-medium text-[12px] leading-[18px] [&_.icon]:text-[32px] [&_.icon]:opacity-50 ${className}`}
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
      className={`artwork object-cover ${className}`}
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
      className={`modal fixed m-auto w-[calc(100%_-_32px)] max-w-144 max-h-[calc(100dvh_-_48px)] overflow-auto [border:1px_solid_var(--line)] rounded-[20px] p-8 bg-white text-deep-ink [box-shadow:0_25px_50px_-12px_#0004] [&::backdrop]:bg-[#19221e99] [&_.panel-stack_>_.panel-title]:hidden max-md:p-6 ${wide ? "modal-wide [&.modal-wide]:max-w-192" : ""}`}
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
      <header className="modal-heading flex items-start justify-between gap-4 mb-4 [&_h2]:font-display [&_h2]:font-medium [&_h2]:text-[28px] [&_h2]:leading-[34px] max-md:[&_h2]:text-[26px] max-md:[&_h2]:leading-[32px]">
        <h2>{title}</h2>
        <button
          autoFocus
          className="icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full close-button bg-[var(--surface-low)]"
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
  above = false,
}: {
  id: string;
  label: string;
  icon: string;
  children: ReactNode;
  gold?: boolean;
  iconOnly?: boolean;
  compact?: boolean;
  above?: boolean;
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
      top: above ? "auto" : `${top}px`,
      bottom: above ? `${window.innerHeight - bounds.top + 12}px` : "auto",
      width: `${width}px`,
      maxHeight: `${Math.max(120, above ? bounds.top - 24 : window.innerHeight - top - 12)}px`,
    });
    panel.current.style.setProperty(
      "--anchor-x",
      `${Math.max(20, Math.min(width - 20, bounds.left + bounds.width / 2 - left))}px`,
    );
  }, [compact, above]);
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
          y: above ? 12 : -12,
          scale: 0.94,
          clipPath: above ? "inset(90% 0 0 0 round 22px)" : "inset(0 0 90% 0 round 22px)",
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
      dependencies: [open, reducedMotion, compact, above],
      revertOnUpdate: true,
    },
  );
  return (
    <div className="popover-wrap relative [&_button[aria-expanded=true]]:border-warm-gold">
      <button
        ref={trigger}
        type="button"
        popoverTarget={id}
        className={`pill inline-flex items-center justify-center gap-1 px-4 py-[7px] min-h-9 border border-soft-sage/30 rounded-full font-body font-medium text-[12px] leading-[18px] tracking-[0.3px] text-soft-sage bg-deep-ink whitespace-nowrap [transition:border-color_120ms_ease-out,_background-color_120ms_ease-out,_color_120ms_ease-out] [&:hover:not(:disabled)]:border-warm-gold [&:hover:not(:disabled)]:text-white ${gold ? "pill-gold [&.pill-gold]:text-deep-ink [&.pill-gold]:bg-warm-gold [&.pill-gold]:border-transparent [&.pill-gold:hover:not(:disabled)]:text-deep-ink [&.pill-gold:hover:not(:disabled)]:bg-soft-sage" : ""} ${iconOnly ? "icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full" : ""}`}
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
        className={`nav-popover [&.popover-compact]:p-2 [&.popover-compact]:rounded-[18px] [&.popover-compact]:overflow-hidden [&.popover-compact]:[box-shadow:0_14px_40px_#0004,_0_1px_0_#ffffff08_inset] fixed inset-auto m-0 overflow-auto overscroll-contain p-5.5 border border-soft-sage/25 rounded-[22px] bg-deep-ink text-white [box-shadow:0_20px_60px_#0c120f45] text-[13px] leading-[21px] [transform-origin:var(--anchor-x,_85%)_top] [&::backdrop]:bg-transparent [&::backdrop]:pointer-events-none [&_.panel-note]:text-soft-sage [&_p]:text-soft-sage [&_.text-input]:bg-deep-forest [&_.text-input]:text-white [&_.text-input]:border-[#b9d9ae40] [&_input::placeholder]:text-[#b9d9ae99] [&_.text-link]:text-warm-gold max-md:rounded-[20px] max-md:p-5 max-md:[&.popover-compact]:p-2 max-md:[&.popover-compact]:rounded-[18px] ${compact ? "popover-compact [&_.popover-content]:p-0" : ""} ${above ? "popover-above [&.popover-above]:[transform-origin:var(--anchor-x,_85%)_bottom]" : ""}`}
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
            className="popover-close absolute right-2.5 top-2.5 w-7 h-7 bg-[#b9d9ae16] z-[1] icon-button inline-flex items-center justify-center shrink-0 w-9 h-9 p-0 rounded-full"
            aria-label={`Close ${label}`}
            popoverTarget={id}
            popoverTargetAction="hide"
          >
            <Icon name="close" />
          </button>
        )}
        <div className="popover-content pt-2 [&_>_.panel-title]:pr-[25px] [&_.panel-heading]:pr-[25px]">{children}</div>
      </div>
    </div>
  );
}
