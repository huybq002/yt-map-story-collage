---
name: map-story-collage
description: Turn a voiceover into a 1920x1080 collage-style map story video drawn fully in code - one engraved paper map, a flying camera, halftone cut-outs, yellow paint, marker ink and ransom-note letters. Use for any history or geography story that moves across a map.
---

# Map story collage

The whole video lives on ONE engraved paper map. A keyframed camera flies between real places, and paper cut-outs, marker ink, yellow paint and ransom-note letters land on the words being spoken. Everything is drawn in code: no image model, no stock footage, no photos.

`scripts/` holds a complete working example, "How America bought Alaska" (44 s, Pacific-centred map). Copy it into the working folder and adapt it. Do not rewrite it from scratch. Copy its structure, not its story, places or jokes.

## 1. Inputs

- Ask for the topic, or pitch 3. A good topic is a real story that MOVES across a map (a purchase, a war, a voyage, a trade route, a border, how a country was made) and has one surprising TRUE number for the big reveal. Give each pitch with its hook, the places, the big number and a title that hides the ending.
- Ask: length (Short 25-45 s, the default, or long 2-4 min); frame (16:9, the default, or 9:16); voice (the user uploads an mp3, e.g. from ElevenLabs; if they have none, write the script and stop so they can record it).
- Ask if they have a sound-effects pack to upload.
- Tell them what is used: Python 3, numpy, OpenCV, Pillow, FFmpeg, Google Fonts, Natural Earth map data (public domain), CC0 sound effects. All free.

## 2. Research and script

**Research comes first and is mandatory. Do not write the script, plan beats, or touch any graphics until the research dossier is done and shown.** The dossier is a separate step and a separate file (`research.md`):

1. Read at least 5 independent sources per story: the main encyclopedia article plus every linked sub-article (people, treaties, places, battles), at least 2 scholarly or institutional sources (national archives, a museum, a university press, an official history office, peer-reviewed or well-reviewed books), and the primary text when one exists (treaty, edict, telegram, diary).
2. Build a timeline of every dated event, with who, where, and the exact number each source gives. Where sources disagree, list each claim with its source and decide how to hedge it in the script.
3. Separate FACT (two or more sources agree), DISPUTED (sources differ or historians debate it), and LEGEND (a story with no firm evidence). Never put a LEGEND or DISPUTED item in the script as plain fact.
4. Find and fix the popular myth around the topic. State what the common belief is, what the evidence shows, and which source shows it.
5. Compute every distance, duration and percentage yourself (great-circle for distances, date arithmetic for durations). Record the formula and inputs.
6. Write down the place list with coordinates and the period-accurate names and borders for each date.
7. Show the dossier (timeline, facts, disputes, myth, numbers, source links) to the user and get an OK before writing the script.
8. Only then write the script. Every sentence in it must trace back to a line in the dossier. Length follows the dossier: a Short (25-45 s) keeps only the strongest chain of facts; a long video (2-4 min) covers background, causes, the event, the reaction, the consequences and the corrections. If the user asks for a thorough history, go long, and do not trim facts to fit a short length.

- Check every fact with web searches. Prefer primary sources and reputable institutions. Hedge anything disputed. Compute distances yourself (great-circle), never guess.
- One short sentence per beat, real dates and numbers. No AI-sounding phrasing: no "not X but Y", no forced lists of three, no one-line morals.
- Show the script one line per beat, with word count, estimated duration, notes on anything disputed, and sources with links. Wait for the voiceover.

## 3. Setup

Copy `scripts/` into the working folder, put the voiceover there as `vo.mp3`, then fetch fonts and map data (GitHub is usually reachable from the sandbox):

```bash
mkdir -p fonts && cd fonts && B=https://raw.githubusercontent.com/google/fonts/main
curl -sfL -o caslon.ttf "$B/ofl/librecaslontext/LibreCaslonText%5Bwght%5D.ttf"
curl -sfL -o caslon_i.ttf "$B/ofl/librecaslontext/LibreCaslonText-Italic%5Bwght%5D.ttf"
curl -sfL -o marker.ttf "$B/apache/permanentmarker/PermanentMarker-Regular.ttf"
curl -sfL -o elite.ttf "$B/apache/specialelite/SpecialElite-Regular.ttf"
curl -sfL -o anton.ttf "$B/ofl/anton/Anton-Regular.ttf"
cd .. && mkdir -p geo && cd geo && B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
for f in ne_50m_land ne_50m_admin_0_countries ne_50m_admin_0_boundary_lines_land; do curl -sfL -o $f.geojson "$B/$f.geojson"; done
```

Install numpy, opencv-python and Pillow if missing (`pip install --break-system-packages ...`), and check ffmpeg.

## 4. Files

| File | What it does | Change for a new story |
|---|---|---|
| `timing.py` | speech spans -> word frames (`timing.json`) | `SPANS` and `BEATS` |
| `atlas.py` | draws the engraved map once from Natural Earth, caches it with 4 mip levels | lon/lat window, featured region (`_alaska`), borders, `CITIES`, labels |
| `figures.py` | code-drawn cut-outs: king (smug/sad), crown, money bag, flag, clock, coin, gold pan, derrick, quill, documents, fish, tea chest... | add the props the story needs |
| `lib.py` | palette, paper, halftone cut-outs, marker ink, ransom letters, type | normally nothing |
| `scene.py` | timing loader, `cue()`, sheets, tags, newspaper clippings | normally nothing |
| `mapscene.py` | camera keyframes + every element of every beat | the story itself |
| `render.py` | 2 workers -> ffmpeg segments, SFX mix, mux to `out/map-story.mp4` | nothing |
| `sheet.py` | QC contact sheet: `python3 sheet.py 60,200,400 sheet.png` | nothing |

## 5. Timing

1. Try faster-whisper word timestamps first.
2. If the model download is blocked (common), run `ffmpeg -i vo.mp3 -af silencedetect=n=-35dB:d=0.15 -f null -`, map each speech span to its words from the script by hand, and let `timing.py` spread the words inside each span by syllables. Check the first and last span with a finer pass (`-40dB:d=0.03`).
3. Every cue is `cue(beat, "word", ±frames)`; repeated words use `nth=`. A beat starts 6 frames before its first word.

## 6. The look (keep exactly)

- Palette: board #EFEBE3, ink #1D1C20, beige sheets #F1EDE4, ONE accent yellow #EDBD2E. Nothing else. Never a dark background.
- Map: sea = 4 coast-parallel lines (8/19/32/48 px) + wavy lines every 22 px; land = hatch every 22 px; featured region = cross-hatch every 13 px; 6 px coasts; dashed borders; dotted 10° graticule; compass rose; engraved Caslon labels in spaced capitals (italic for seas).
- Only draw borders that existed at the time of the story, and use period names (RUSSIAN EMPIRE, BRITISH NORTH AMERICA).
- Centre the projection on the story, not on Greenwich.
- The featured region paints yellow (multiplied at 90%) with a south-to-north sweep on the word that names it.
- Animate on twos. Every piece boils ±1.5 px / ±0.4° every 8 frames and arrives with a slap (1.1 -> 0.98 -> 1.0), never a fade.
- Title card top left on every beat: 560 px beige sheet, `FIG. 01` tag, Caslon 68 px typed 1 letter/frame, optional marker note. Yellow paper tags in Special Elite. Marker notes in Permanent Marker for the jokes. Ransom letters every 2-4 frames for the big number and the payoff. Yellow highlighter under key words.
- Ink is drawn in screen space from projected points every frame (constant 5-6 px weight), revealed along its path over 8-15 frames, 3 jitter variants cycled every 8 frames.
- Cut-outs: grayscale shapes -> 5 px 45° halftone -> 7 px white scissor edge -> soft shadow. Pinned to lon/lat + pixel offset at constant screen size. Movers ride their arrow's spline.
- Real people are generic cartoon figures named with a tag, never a likeness.
- Banned: other colours, real photos or likenesses, brand logos, copyrighted characters, burned-in subtitles, blank board past the map edge, invented facts, any frame where nothing moves.

## 7. Story shape

HOOK on the home region (zoom ~0.6): it paints yellow, the year lands in ransom letters -> PULL OUT wide (~0.25-0.32) to the far side with a dashed distance arc and tag -> CAUSES as arrows with dated tags and a prop each -> THE EVENT: zoom into the city (~1.35), pieces drop in, the big true number in ransom letters -> THE REACTION: the joke beat (clippings, a marker note) -> NEXT PLACE (~1.15) with a document riding the map on its verb -> CONSEQUENCES as ink X marks with "PLACE YEAR" tags -> PAYOFF: final wide, payoff line in ransom letters, the loser's sad cut-out, a bottom-centre sheet with the punch word. Hold 1.3 s after the last word.

Long videos: the same arc in connected chapters, each with its own FIG number. No padding.

## 8. Build loop

1. Before rendering anything, show a table of the beats (line / camera place and zoom / what lands on which word) and wait for an OK.
2. Edit `timing.py`, run it. If the beat count changes, `scene.py` reads it from `BEATS`.
3. Edit `atlas.py` / `figures.py` / `mapscene.py`. Delete `atlas_cache/` whenever the map changes.
4. Render 10-12 stills with `sheet.py` and LOOK at them. Fix overlaps, text off-frame, cards covering the action, empty stretches and blank map edges. Re-check the fixed frames.
5. `python3 render.py` (about 2 min for 45 s on 2 cores). Make a final contact sheet from the MP4 and check it.
6. Sound: the user's pack if uploaded, else CC0 library sounds from GitHub or npm (read each licence file). Only if none can be found, use the synthesized slap / marker / type / scribble / whoosh in `render.py` and say so. About 0.32 x the voice peak. Optional music bed under a free licence, about 14 dB below the voice; give the credit line if it is CC BY.
7. Send the MP4 and the contact sheet with a one-line caption (resolution, fps, length, audio) and a title that hides the ending. Say that coastlines are simplified.

## 9. Gotchas

- Natural Earth splits polygons at the 180th meridian. On a map that wraps past it, skip coast segments lying on the seam or a fake straight coastline appears (see `SEAM` in `atlas.py`).
- On a Pacific-centred map, western-hemisphere-only polygons shift +360; polygons straddling 0° (Europe, Africa) keep raw longitude. `wrap()` must match.
- Draw the map at least 25° beyond any shot, and check the widest shot first; zoomed-out shots need the map's full height too.
- The map image gets big fast. Keep it under about 50 megapixels (tune `K`, px per degree).
- At city zoom 0.2° is only ~16 px: space pieces with pixel offsets, not degrees.
- The title card owns the top-left corner: frame every shot so the action sits centre and right.
- Give every element an `until`, or one beat's tags pile onto the next.
- Check every pinned piece at both of its camera positions.
- A long pan between far places reads better through a zoomed-out midpoint keyframe.
- In 9:16, zoom in further, stack pieces vertically, and keep tags 120 px from the side edges.
- Every date, number and place on screen must be real.


## Review before delivery (mandatory)

Before sending a render: run `scripts/check_layout.py` (text overlap / offscreen audit), build contact sheets with `scripts/sheet2.py` every ~2 s, then re-extract frames from the final MP4 and look at them. Fix every overlap, empty stretch and misleading visual, re-render, and state honestly what was only sampled.

## Make each video distinct (anti-"templated content")

Free tools mean many channels share a look. Before delivering, every video must pass this checklist:

1. **Original research**: dossier with 5+ sources, a myth to correct, numbers you computed yourself; sources named on screen and in the description.
2. **Archival imagery**: a public-domain photo/engraving pinned to each marker (`scripts/research/`), each logged in `credits.json` with licence; show an end-credits card. Say honestly when an image is later than the narrated year. Skip atrocity photographs.
3. **Own visual identity per series**: this series uses a nautical-chart palette (sea blue, sand land, ink, yellow accent) instead of the default beige paper. A new series should pick a different palette/backdrop.
4. **Own data graphics**: bars, donuts, timeline strip, day-counter. No stock charts.
5. **Different structure per episode**: change the hook (question / number / object), the order of beats and the closing line.
6. **Own audio**: generated ambient bed (`scripts/audio/make_music.py`) ducked under the voice; no stock music.
7. **Series sting + chapter counter** so viewers can tell the show apart.
8. **Engine**: the Remotion project in `remotion/` (spring camera, word captions) replaces the Python engine for finished videos; the Python engine stays for quick drafts.

## Deliverables: long video + Short teaser + publish kit (mandatory)

Every video produced with this skill ships as FOUR things, never just the long video:

1. `<topic>-long.mp4` - the full video.
2. `<topic>-short.mp4` - a 9:16, 20-40 s teaser whose only job is to make people want the long video.
3. `<topic>-publish.txt` - plain-text publish kit for YouTube (format below).
4. `<topic>-sources.md` - the source sheet (format below). Factual videos: mandatory. Pure fiction (lore, Roblox stories): one line saying the story is original fiction, plus credits for any real-world inspirations.

Build all three in the same run, from the same research dossier / script, so facts and credits stay consistent. Do the Short AFTER the long video is approved (it reuses its voice, look and assets), then the kit.

### Explainer craft rules (adopted from studying Kurzgesagt, Vox and Fern; see docs/research-vox-kurzgesagt-fern.md)
1. Claim table first. Before writing the script, list every factual claim (date, number, name, causal statement) with its source and a status: VERIFIED (read in the source text), SECONDARY (only in a summary or encyclopedia), DISPUTED, or LEGEND. Recompute every derived number (days between dates, ratios, percentages) instead of copying it.
2. Beat table before building: one row per script line or group: line -> what the viewer sees -> source of the visual. No beat without a visual that explains it.
3. Voice first, then time every graphic to the aligned words (already our method).
4. Default visual vocabulary for factual videos: map or diagram overlays, archival images with credits, primary-source quotes on screen, one data graphic per key number. No expert footage unless the user supplies it with rights.
5. One visual identity per series (palette, type, motion rules), written down in the skill; change world/structure per episode so the channel does not look templated.
6. Handmade feel is allowed: stepped (about 12 fps) motion for ink, stamps and cut-outs; smooth motion only for camera moves.
7. Reconstructions of real events are labelled "reconstruction" on screen; sensitive subjects (deaths, atrocities, living people) get a sources and dignity pass, no graphic imagery.
8. Corrections: keep a short changelog in the sources file and pin a correction comment if an error is found after publishing.

### Source sheet file (`<topic>-sources.md`)
```
# Sources - <title>
Status date: <date>. Method: <how claims were checked, and what was NOT checked>.
## Claim table
| # | Claim as spoken | Source (URL or document) | Status | How checked |
## Not verified / caveats
## Image, music and voice credits
## Changelog / corrections
```
Rules: a claim marked VERIFIED must have been read in the cited text, not recalled from memory; put the honest limits (for example "primary text not read") in the caveats; the description's SOURCES section links to this sheet's main sources.

### Short teaser rules
- Length 20-40 s (target 25-32 s), 1080x1920, 30 fps, same voice and visual identity as the long video so it reads as the same series. If the long video is already 9:16 short-form, make the teaser a different 20-40 s cut with its own hook instead of a trimmed copy.
- Structure: (1) hook in the first 2 s: a claim people believe or a number that surprises; (2) one correction / twist ("that's only half true"); (3) two or three hard facts shown as big on-screen graphics (counter, stamp, comparison bar, photo); (4) an OPEN LOOP: pose the real question and stop before answering it; (5) end card: full-video title + "Link below" + arrow.
- Never give the answer. The teaser must raise a question that only the long video answers.
- Facts in the Short must come from the same dossier as the long video (no new claims), and every number on screen must be spoken or labelled.
- Keep captions and key graphics inside the Shorts safe zone: nothing important in the top ~150 px, the bottom ~350 px or the right ~120 px (platform UI covers them). Word-by-word captions, large (about 60-70 px at 1080 wide).
- Own audio: voice + original music bed ducked under the voice + a few short hit/thump effects on stamps. Loudness about -15 to -16 LUFS.
- Review before delivery like the long video: render 12-16 stills across the timeline, check overlaps and the safe zone, run the flicker check, measure loudness, and say honestly what was and was not checked (you cannot hear audio).

### Publish kit file (`<topic>-publish.txt`)
One UTF-8 text file, written in the audience's language, with these sections in this order:

```
=== LONG VIDEO ===
TITLE (primary): <=70 chars, curiosity + keyword
TITLE (alternatives): 2-3 more
DESCRIPTION:
<2-3 line hook that repeats the open question>
<what the viewer will learn, 2-3 lines>
CHAPTERS (first at 0:00, at least 3, taken from the real beat timings):
0:00 ...
SOURCES & RESEARCH: <short honest note + list of main sources>
IMAGE / MUSIC / VOICE CREDITS: <licences; mention synthetic voice if used>
<call to action question for comments>
TAGS: comma-separated, <=500 characters total, most specific first
HASHTAGS: 3-5 (the first three show above the title)

=== SHORT ===
TITLE: <=60 chars, ends with a question or a cliff-hanger
DESCRIPTION: 1-2 lines + link to the long video + #Shorts
TAGS / HASHTAGS:
LINK TO LONG VIDEO: <paste the URL after upload; also set it as "Related video" in YouTube Studio>

=== PINNED COMMENT (long video) ===
<a question that invites a specific answer, plus the source list link or the next-topic poll>

=== PINNED COMMENT (Short) ===
<one line + the long-video link>

=== CHECKLIST BEFORE PUBLISHING ===
- [ ] chapter times checked against the final video
- [ ] source sheet attached and every VERIFIED claim really checked
- [ ] image licences/artists verified on the source pages
- [ ] statistics re-checked against primary sources
- [ ] synthetic-voice / altered-content disclosure set in YouTube Studio if it applies
- [ ] Short's "Related video" points to the long video
```

Rules for the kit: never invent facts, numbers or quotes that are not in the dossier; do not put personal data of the user in it; chapter times must come from the real alignment data, not guesses; keep titles honest (no promise the video does not keep).

## Ba giai đoạn: Dựng, Fix, Done

Trạng thái video nằm trong `STATE.md` ở thư mục dự án video: giai đoạn hiện tại, thể loại, quyết định đã chốt, việc tiếp theo, và các bài học chờ ghi. Session mới thì đọc file này trước, nếu có.

`<the-loai>` là tên ngắn không dấu của thể loại video (ví dụ `lich-su`, `dong-vat`, `khoa-hoc`). Bài học của mỗi thể loại nằm trong `references/lessons/<the-loai>.md` của thư mục skill này.

1. **Dựng**: xác định thể loại, đọc đúng file bài học của thể loại đó (nếu đã có), rồi làm theo quy trình của skill.
2. **Fix**: sửa theo phản hồi. Mỗi lần người dùng chê hoặc duyệt một cải tiến, ghi ngay một dòng vào mục bài học chờ trong `STATE.md`.
3. **Done** (chỉ khi người dùng nói đã xong):
   - Gộp các bài học chờ vào `references/lessons/<the-loai>.md`. Mỗi bài 1-2 dòng: triệu chứng, cách làm đúng, lý do. Bài trùng thì sửa bài cũ, bài sai thì xóa. Bài đưa được vào code hoặc template của skill thì sửa ở đó, không ghi chữ.
   - Lỗi kỹ thuật dùng chung mọi thể loại thì ghi vào `references/pitfalls.md`.
   - Commit riêng phần skill nếu thư mục skill nằm trong git.
   - Báo cho người dùng các bài đã ghi. Chỉ sau khi ghi và commit thành công mới bảo người dùng xóa session (`/clear`, hoặc xóa trong app). Không tự xóa file video hay dự án.
