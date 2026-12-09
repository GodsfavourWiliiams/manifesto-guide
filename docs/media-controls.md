# Caption and playback delivery

The website uses caption-free MP4 exports plus full-film timed JSON. Both the CC overlay and transcript read that JSON; there is no second browser `<track>` caption layer. Captions sit above the transport dock, and selecting a transcript line seeks the video. The normal Remotion exports can still include baked-in captions for offline viewing.

In the independent video repository, run `npm run render:web` and `npm run handoff:export`. Then import the resulting `out/guide-handoff`, `public`, and `out/web` directories using this app's `media:import` command. Original web masters remain in the video repo; smaller independent delivery copies live in this app's repository `media/` folder. No seeding or storage account is needed. Build packaging includes only publishable files; see [media delivery](media.md).

Listen mode scrolls a fixed-height lyric rail to the current phrase using GSAP. Reduced-motion preferences disable that transition. The scrubber reads the actual media clock each animation frame while playing; it stops on pause/end and resets immediately when seeking. It does not estimate progress using a timer or rerender the whole page every frame.

The homepage header Ask button scrolls to and focuses the hero input. Submitting there shows an inline availability message while AI is unconfigured. Topic-page Ask remains an anchored popover.

Before publication, verify CC on/off, transcript seeking, pause/resume, seeking backward, playback-speed changes, scene advancement, mobile captions and reduced motion against the actual delivered files.
