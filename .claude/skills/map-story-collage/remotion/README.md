# map-story-collage · Remotion version (first 60 s of the Berlin video)

React/Remotion re-build of beats 0–3 of the Berlin Conference video. Reuses the Python-baked map (`public/img/map0.png`, yellow layers), the Kokoro voice, whisper word timings (`public/timing.json`) and the original mixed audio.

New vs. the Python engine: spring/eased camera with parallax grain, whole-line title sweeps, springy ransom letters, stroke-drawn ink circles/arrows, word-by-word captions, chapter progress bar.

```bash
npm install
npm run studio                      # live preview
npx remotion render src/index.ts Berlin60 out/berlin60.mp4 --crf=24
```
Render ≈ 5 min for 61 s on 4 CPU cores. Remotion licence: free for individuals / teams ≤ 3 people, otherwise a paid licence is needed.
