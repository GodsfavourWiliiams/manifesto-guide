"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Film, Picture } from "@/lib/experience";
import { usePreferences } from "./animation-provider";
import { Popover } from "./ui";
import { SharePanel } from "./utility-panels";

gsap.registerPlugin(useGSAP);

export function FloatingShare({ title, films = [], poster = null, inline = false, download }: {
  title: string;
  films?: Film[];
  poster?: Picture | null;
  inline?: boolean;
  download?: { url: string | null; label: string };
}) {
  const root = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePreferences();
  useGSAP(() => {
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(root.current, { y: 24, opacity: 0, delay: .8, duration: .7, ease: "power4.out", clearProps: "transform,opacity" });
    gsap.fromTo(".popover-wrap > button .icon", { rotation: -12 }, { rotation: 12, yoyo: true, repeat: 3, delay: 1.5, duration: .18, ease: "sine.inOut", onComplete() { gsap.set(this.targets(), { clearProps: "transform" }); } });
  }, { scope: root, dependencies: [reducedMotion], revertOnUpdate: true });
  return <div ref={root} className={`share-launcher z-35 shrink-0 [&_>_.popover-wrap_>_.pill]:h-12 [&_>_.popover-wrap_>_.pill]:px-5 [&_>_.popover-wrap_>_.pill]:gap-2 [&_>_.popover-wrap_>_.pill]:font-semibold [&_>_.popover-wrap_>_.pill]:shadow-lg [&_>_.popover-wrap_>_.pill]:transition-transform [&_>_.popover-wrap_>_.pill:hover]:-translate-y-0.5 max-md:[&_>_.popover-wrap_>_.pill]:size-11 max-md:[&_>_.popover-wrap_>_.pill]:p-0 max-md:[&_>_.popover-wrap_>_.pill_>_span:not(.icon)]:hidden ${inline ? "relative [&_>_.popover-wrap_>_.pill]:size-11 [&_>_.popover-wrap_>_.pill]:p-0 [&_>_.popover-wrap_>_.pill_>_span:not(.icon)]:hidden" : "fixed right-6 bottom-[calc(24px+env(safe-area-inset-bottom))] max-md:right-4 max-md:bottom-[calc(16px+env(safe-area-inset-bottom))]"}`}>
    <Popover id="floating-share" label="Share" icon="ios_share" gold above>
      <SharePanel title={title} films={films} poster={poster} download={download} />
    </Popover>
  </div>;
}
