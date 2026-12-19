"""Layout audit: estimate each element's screen bbox every 3 frames; report text overlaps, off-screen text and empty stretches."""
import sys, math, itertools, collections
import mapscene as ms
from lib import *
ms.setup(); base = ms.base
els = ms.ELS
def bbox(el, c, f):
    k = el["kind"]; at = el["at"]
    if k in ("piece", "sheet", "fig", "clip"):
        x, y = ms.anchor(el, c)
        if k == "piece": img = ms.P[el["name"]]["img"]; sc = el.get("scale", 1)
        elif k == "sheet": img = base.plain_sheet(el["w"], el["h"], el.get("seed", 3), el.get("color", "beige")); sc = 1
        elif k == "clip": img = base.clipping(el["head"], el["dek"], el["body"], el.get("w", 400), el.get("seed", 4)); sc = el.get("scale", 1)
        else: img = base.fig_tag(el["text"], el.get("size", 24)); sc = 1
        h, w = img.shape[:2]; return (x - w * sc / 2, y - h * sc / 2, x + w * sc / 2, y + h * sc / 2)
    if k == "ransom":
        x, y = ms.anchor(el, c); t = el["text"]; n = sum(0.95 if ch != " " else 0.5 for ch in t); w = n * el["size"]; h = el["size"] * 1.3
        return (x - w / 2, y - h / 2, x + w / 2, y + h / 2)
    if k == "note":
        x, y = ms.anchor(el, c); ls = el["text"].split("\n"); s = el["size"]
        w = max(text_w(l, "marker", s) for l in ls); h = s * 1.05 * len(ls) + s * 0.3
        return (x, y, x + w, y + h)
    if k == "title":
        x, y = ms.anchor(el, c); w = text_w(el["text"], el.get("font", "serif"), el["size"]); return (x, y, x + w, y + el["size"] * 1.1)
    return None
def inter(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0]); h = min(a[3], b[3]) - max(a[1], b[1]); return max(0, w) * max(0, h)
def area(a): return max(1, (a[2] - a[0]) * (a[3] - a[1]))
issues = collections.defaultdict(int); first = {}
empty = []
for f in range(0, ms.DUR, 3):
    c = ms.cam(f); vis = []
    for i, el in enumerate(els):
        if el["at"] <= f < el.get("until", 10 ** 9) and el["kind"] in ("piece", "sheet", "fig", "clip", "ransom", "note", "title"):
            if el["kind"] == "ransom" and f < el["at"] + 2: continue
            b = bbox(el, c, f)
            if b: vis.append((i, el, b))
    content = [v for v in vis if v[1]["kind"] in ("ransom", "note", "piece", "clip") or (v[1]["kind"] == "fig" and v[1]["at"] > 0)]
    if len(content) == 0 and f > 12: empty.append(f)
    for (i, a, ba), (j, b, bb) in itertools.combinations(vis, 2):
        ka, kb = a["kind"], b["kind"]
        if "sheet" in (ka, kb):
            sh, o, bo = (a, b, bb) if ka == "sheet" else (b, a, ba); bs = ba if ka == "sheet" else bb
            if inter(bs, bo) >= 0.6 * area(bo) or True and o["kind"] in ("title", "fig", "ransom") and inter(bs, bo) > 0.3 * area(bo): continue
        ar = inter(ba, bb)
        if ar > 0.12 * min(area(ba), area(bb)):
            key = (i, j); issues[key] += 1; first.setdefault(key, f)
    for i, el, b in vis:
        if el["kind"] in ("ransom", "note", "title", "fig"):
            vw = max(0, min(b[2], W) - max(b[0], 0)); vh = max(0, min(b[3], H) - max(b[1], 0))
            if vw * vh < 0.8 * area(b): issues[("off", i)] += 1; first.setdefault(("off", i), f)
def desc(i):
    e = els[i]; return f'{e["kind"]}:{e.get("text", e.get("name", ""))!r}'.replace("\n", " ")[:34]
rows = []
for k, n in issues.items():
    if n < 2: continue
    if k[0] == "off": rows.append((first[k], n * 3, f"OFFSCREEN {desc(k[1])}"))
    else: rows.append((first[k], n * 3, f"OVERLAP {desc(k[0])} x {desc(k[1])}"))
for f, n, s in sorted(rows): print(f"{f/30:6.1f}s  frames={n:3d}  {s}")
# empty stretches
runs = []
for f in empty:
    if runs and f - runs[-1][1] <= 3: runs[-1][1] = f
    else: runs.append([f, f])
print("EMPTY (no content element):", [(round(a / 30, 1), round(b / 30, 1)) for a, b in runs if b - a >= 15])
