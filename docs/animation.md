# Animation toolkit

The main application has its own animation dependencies. The Remotion project remains independent. The UI now uses GSAP timelines for headline word reveals, artwork wipes, staggered header and topic entrances, ScrollTrigger card reveals, and anchored popover reveals. Motion handles reading scene crossfades. Both system reduced motion and the reading settings switch bypass these effects.

| Package | Responsibility |
| --- | --- |
| `motion` | React transitions, spring interactions, card hover states, layout changes and modal entrances/exits |
| `gsap` | Coordinated timelines, SVG animation, text effects and ScrollTrigger-driven reading scenes |
| `@gsap/react` | React lifecycle integration and automatic GSAP context cleanup |
| `lenis` | Optional smooth scrolling for the illustrated reading experience |
| `lottie-react` | Playback of supplied Lottie illustration exports |

Versions are pinned in package.json and package-lock.json. ScrollTrigger and other GSAP plugins ship within `gsap`; they do not need separate packages. Import/register only the plugins a feature uses.

## Integration

`src/components/animation-provider.tsx` wraps application content in `MotionConfig` with `reducedMotion="user"`. Server-rendered content remains server-rendered when passed through its children. Import Motion from `motion/react` inside interactive client components; use `LazyMotion` and `m` where a larger animated interface benefits from loading animation features separately.

GSAP, Lenis and Lottie are installed but are not mounted globally. Import them in the features that need them. GSAP animations must run in `useGSAP`, scoped to a component ref, with context-safe event callbacks and cleanup for timelines, ScrollTriggers and subscriptions. Do not animate the same element/property using both GSAP and Motion.

Lenis should be enabled only where the approved reading interaction needs it. Preserve keyboard navigation, anchors, browser restoration and native touch behaviour. Use one animation clock when coordinating it with GSAP; destroy its instance and remove ticker/scroll listeners on teardown.

No Lottie source files have been supplied or registered. When they arrive, review the actual export and external asset references, register approved media, and load only the current/nearby scenes. Installing a player does not convert the existing JPEG or MP4 files into Lottie animations. Keep CSP restricted to approved same-origin resources.

## Motion and performance rules

- Honour `prefers-reduced-motion` in every engine. MotionConfig handles Motion's transform/layout policy; it does not control GSAP, Lenis, Lottie or video. Use `useReducedMotion` or `gsap.matchMedia()` for those effects and react to preference changes.
- Reduced-motion reading must show the complete content without parallax, scroll scrubbing or essential information hidden behind an animation. Pause decorative loops and disable smooth scrolling in that mode.
- Pause offscreen and hidden-tab animation. Avoid loading all nine topics' animation engines/assets on the homepage.
- Prefer transforms and opacity; measure complex SVG filters, large blurs and simultaneous timelines on mobile devices.
- Keep readable content present before hydration. Coordinate media with its actual playback time rather than an independent visual timer.
- Compare the final motion states with the Stitch interfaces and test keyboard navigation, reduced motion and mid-range mobile performance before calling an experience complete.

Official references: [Motion installation](https://motion.dev/docs/react-installation), [Motion accessibility](https://motion.dev/docs/react-accessibility), [GSAP React](https://gsap.com/resources/React/), [Lenis](https://github.com/darkroomengineering/lenis), [Lottie React](https://lottiereact.com/).
