"""Word timings: each script line is one speech span with exact start/end from the TTS render; words spread by syllable weight."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
import json, re
FPS = 30
LINES = [l.strip() for l in open(os.path.join(HERE, "script_en.txt")) if l.strip()]
TS = json.load(open(os.path.join(HERE, "spans.json")))
SPANS = [(a, b, LINES[i - 1]) for i, a, b in TS]
# first span (line) of each beat
BEATS = [0, 2, 5, 6, 7, 8, 10, 11, 13, 16, 18, 21, 22, 23, 24, 25, 26]
SYL = {"1884": 6, "1885": 6, "1876": 6, "1870s": 6, "1890": 5, "1891": 6, "1898": 6, "1908": 5, "1914": 5, "103": 5, "107": 5,
       "i": 1, "ii": 1, "brazza": 2, "makoko": 3, "bismarck": 2, "wilhelmstrasse": 4, "stanley": 2, "leopold": 3, "ethiopia": 5, "liberia": 4,
       "fashoda": 3, "mozambique": 3, "angola": 3, "algeria": 4, "africa": 3, "africas": 3, "belgium": 3, "portugal": 3, "brazzaville": 4}
def syl(w):
    w = re.sub(r"[^a-z0-9\-]", "", w.lower())
    if w in SYL: return SYL[w]
    return max(1, len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0))
import difflib
WW = json.load(open(os.path.join(HERE, "whisper_words.json"))) if os.path.exists(os.path.join(HERE, "whisper_words.json")) else {}
def norm(w): return re.sub(r"[^a-z0-9]", "", w.lower())
words = []
for i, (a, b, text) in enumerate(SPANS):
    ws = text.split(); wt = [syl(w) for w in ws]; tot = sum(wt)
    # fallback: syllable-weighted spread over the span
    tt = []; t = a
    for k in wt: tt.append(t); t += (b - a) * k / tot
    sp = WW.get(str(i + 1))
    if sp:
        # trimmed audio starts at span start a; whisper times are relative to the trimmed clip
        sn = [norm(x[0]) for x in sp]; wn = [norm(w) for w in ws]
        sm = difflib.SequenceMatcher(None, wn, sn, autojunk=False); known = {}
        for blk in sm.get_matching_blocks():
            for d in range(blk.size): known[blk.a + d] = a + sp[blk.b + d][1]
        if known:
            idx = sorted(known)
            for j in range(len(ws)):
                if j in known: tt[j] = known[j]; continue
                lo = max([k for k in idx if k < j], default=None); hi = min([k for k in idx if k > j], default=None)
                if lo is not None and hi is not None: tt[j] = known[lo] + (known[hi] - known[lo]) * (j - lo) / (hi - lo)
                elif lo is not None: tt[j] = known[lo] + max(0.2, a + sp[-1][2] - known[lo]) * (j - lo) / (len(ws) - lo)
                elif hi is not None: tt[j] = max(a, known[hi] - 0.3 * (hi - j))
    for w, t0 in zip(ws, tt):
        words.append({"w": norm(w), "raw": w, "t": round(t0, 3), "f": round(t0 * FPS), "span": i})
json.dump({"words": words, "beats": BEATS, "spans": SPANS, "duration": SPANS[-1][1]}, open(os.path.join(HERE, "timing.json"), "w"), indent=1)
if __name__ == "__main__":
    print(len(words), "words", SPANS[-1][1], "s")
