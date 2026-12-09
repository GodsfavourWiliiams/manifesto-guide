"use client";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { usePreferences } from "./animation-provider";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useEntrance(
  root: RefObject<HTMLDivElement | null>,
  view: string,
) {
  const { reducedMotion } = usePreferences();
  useGSAP(
    () => {
      if (
        reducedMotion ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const timeline = gsap.timeline({
        defaults: {
          ease: "power4.out",
          clearProps: "transform,opacity,clipPath",
        },
      });
      if (view === "home") {
        timeline
          .from(".brand-group, .home-nav .popover-wrap", {
            y: -18,
            opacity: 0,
            duration: 0.65,
            stagger: 0.065,
          })
          .from(".hero-label", { y: 18, opacity: 0, duration: 0.6 }, 0.12)
          .from(
            ".hero-word",
            { yPercent: 115, rotation: 5, duration: 0.95, stagger: 0.065 },
            0.2,
          )
          .from(
            ".hero-copy > p, .hero-search",
            { y: 28, opacity: 0, duration: 0.8, stagger: 0.1 },
            0.45,
          );
        if (root.current?.querySelector(".hero-art"))
          timeline.from(
            ".hero-art",
            { clipPath: "inset(12% 0 88% 0 round 28px)", y: 30, duration: 1.1 },
            0.2,
          );
        gsap.utils.toArray<HTMLElement>(".topic-card").forEach((card, i) => {
          gsap.from(card, {
            y: 54,
            scale: 0.94,
            opacity: 0,
            rotation: i % 2 ? 1.2 : -1.2,
            duration: 0.9,
            delay: (i % 3) * 0.075,
            ease: "power4.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: card, start: "top 96%", once: true },
          });
        });
      } else {
        timeline
          .from(".topic-brand, .mode-switcher, .topic-actions", {
            y: -14,
            opacity: 0,
            duration: 0.6,
            stagger: 0.07,
          })
          .from(
            ".read-opener-grid > *, .audio-art-column, .cinema-stage",
            { y: 32, opacity: 0, duration: 0.9, stagger: 0.1 },
            0.15,
          )
          .from(
            ".sticky-stage, .narrative, .audio-story, .film-heading",
            { y: 40, opacity: 0, duration: 0.9, stagger: 0.12 },
            0.3,
          );
      }
    },
    { scope: root, dependencies: [view, reducedMotion], revertOnUpdate: true },
  );
}
