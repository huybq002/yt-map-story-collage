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
