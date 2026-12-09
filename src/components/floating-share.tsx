"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Film, Picture } from "@/lib/experience";
import { usePreferences } from "./animation-provider";
import { Popover } from "./ui";
import { SharePanel } from "./utility-panels";

gsap.registerPlugin(useGSAP);

export function FloatingShare({ title, films = [], poster = null }: {
  title: string;
  films?: Film[];
  poster?: Picture | null;
}) {
  const root = useRef<HTMLDivElement>(null);
  const { reducedMotion } = usePreferences();
  useGSAP(() => {
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(root.current, { y: 24, opacity: 0, delay: .8, duration: .7, ease: "power4.out", clearProps: "transform,opacity" });
    gsap.fromTo(".popover-wrap > button .icon", { rotation: -12 }, { rotation: 12, yoyo: true, repeat: 3, delay: 1.5, duration: .18, ease: "sine.inOut", onComplete() { gsap.set(this.targets(), { clearProps: "transform" }); } });
  }, { scope: root, dependencies: [reducedMotion], revertOnUpdate: true });
  return <div ref={root} className="share-launcher fixed [right:max(24px,_env(safe-area-inset-right))] [bottom:calc(24px_+_env(safe-area-inset-bottom))] z-[35] [&_>_.popover-wrap_>_.pill]:h-13 [&_>_.popover-wrap_>_.pill]:[padding:0_22px] [&_>_.popover-wrap_>_.pill]:gap-2.5 [&_>_.popover-wrap_>_.pill]:text-[14px] [&_>_.popover-wrap_>_.pill]:font-semibold [&_>_.popover-wrap_>_.pill]:[border:1px_solid_#f8f7f260] [&_>_.popover-wrap_>_.pill]:[box-shadow:0_8px_28px_#19221e30,_0_0_0_4px_#f8f7f20d] [&_>_.popover-wrap_>_.pill]:[transition:translate_.2s,_box-shadow_.2s] [&_>_.popover-wrap_>_.pill:hover]:[translate:0_-3px] [&_>_.popover-wrap_>_.pill:hover]:[box-shadow:0_12px_32px_#19221e40] max-md:right-4 max-md:[bottom:calc(16px_+_env(safe-area-inset-bottom))] max-md:[&_>_.popover-wrap_>_.pill]:h-12 max-md:[&_>_.popover-wrap_>_.pill]:px-4.5">
    <Popover id="floating-share" label="Share" icon="ios_share" gold above>
      <SharePanel title={title} films={films} poster={poster} />
    </Popover>
  </div>;
}
