"""Who really drew Africa's borders? Map animation: one engraved map of Africa and Europe, a keyframed camera, collage pieces pinned to places."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
import math
import numpy as np, cv2
from lib import *
import figures as fg
import atlas
import scene as base

cue, STARTS, DUR = base.cue, base.STARTS, base.DUR
SFX = []


def sfx(name, at, vol=1.0): SFX.append((name, int(at), vol))


A = atlas
MIPS = BM = Y = None
PAPER = SPECKS = None
P = base.P
NB = len(STARTS)
ENDB = STARTS[1:] + [DUR]

BER = (13.40, 52.52); BRU = (4.35, 50.85); BRZ = (15.28, -4.27); CGM = (12.4, -6.05); FAS = (32.12, 9.88)
LIS = (-9.14, 38.72); LON = (-0.13, 51.51); ALG = (3.06, 36.77); CAPE = (18.42, -33.92); LUA = (13.23, -8.84); MAP = (32.58, -25.97)
GAB = (9.4, 0.4); ADD = (38.75, 9.03); MON = (-10.8, 6.3)


def C(lon, lat, z):
    x, y = A.M(lon, lat); return (x, y, z)


# camera per beat: (centre lon, lat, zoom, drift multiplier over the beat)
BEAT_CAMS = [
    (C(14, 24, 0.40), 1.06),        # 0 hook: Africa, Berlin visible
    (C(18, 2, 0.37), 1.04),         # 1 1870s: whole continent
    (C(10, 28, 0.42), 1.04),        # 2 Leopold: Brussels -> Congo
    (C(14, -3, 1.0), 1.06),         # 3 Brazza vs Stanley
    (C(12.5, -5.5, 1.25), 1.05),    # 4 Portugal treaty
    (C(12, 52, 1.2), 1.05),         # 5 Berlin
    (C(12, 52, 1.2), 1.0),          # 6 six nations
    (C(12, 52, 1.2), 1.0),          # 7 103 days
    (C(10, 4, 0.5), 1.05),          # 8 results: rivers, Congo Free State
    (C(14, -1, 0.82), 1.05),        # 9 coast rule
    (C(18, 4, 0.36), 1.04),         # 10 borders later
    (C(24, -15, 0.74), 1.05),       # 11 1890 Pink Map
    (C(32, 10, 1.25), 1.05),        # 12 Fashoda
    (C(18, 4, 0.44), 1.05),         # 13 rivers and older states
    (C(20, 2, 0.62), 1.05),         # 14 1908
    (C(20, 3, 0.36), 1.04),         # 15 1914
    (C(18, 28, 0.40), 1.05),        # 16 closing, Berlin and Africa
]
KEYS = []
for b, (c, dr) in enumerate(BEAT_CAMS):
    f0 = 0 if b == 0 else STARTS[b] + 28
    KEYS.append((f0, c)); KEYS.append((max(f0 + 1, ENDB[b] - 3), (c[0], c[1], c[2] * dr)))


_B5 = STARTS[5]
KEYS = [k for k in KEYS if not (_B5 + 20 < k[0] <= ENDB[5])]
_eu = C(8, 44, 0.6); _be = C(12, 52, 1.2)
KEYS += [(_B5 + 28, _eu), (cue(5, "fourteen", -60), _eu), (cue(5, "fourteen", -20), _be), (ENDB[5] - 3, (_be[0], _be[1], _be[2] * 1.05))]
KEYS.sort(key=lambda k: k[0])


def cam(f):
    if f <= KEYS[0][0]: return KEYS[0][1]
    for (f0, a), (f1, b) in zip(KEYS, KEYS[1:]):
        if f0 <= f <= f1:
            t = ease((f - f0) / max(1, f1 - f0)) if f1 - f0 > 40 else (f - f0) / max(1, f1 - f0)
            z = math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * t)
            return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z)
    return KEYS[-1][1]


def S(lon, lat, c, dx=0, dy=0):
    x, y = A.M(lon, lat)
    return ((x - c[0]) * c[2] + W / 2 + dx, (y - c[1]) * c[2] + H / 2 + dy)


PAINTS = []     # (layer, start frame, duration, until)
BORDER_AT = [10 ** 9]


def draw_map(cv, c, f):
    cx, cy, z = c
    L = int(min(3, max(0, math.floor(math.log2(1 / z) + 0.15))))
    sL = 0.5 ** L; Az = z / sL
    Mx = np.float32([[Az, 0, W / 2 - cx * z], [0, Az, H / 2 - cy * z]])
    g = cv2.warpAffine(MIPS[L], Mx, (W, H), flags=cv2.INTER_LINEAR, borderValue=255).astype(np.float32) / 255
    cv[:] = BOARD[None, None] * g[..., None] + INK[None, None] * (1 - g[..., None])
    My = np.float32([[z * 2, 0, W / 2 - cx * z], [0, z * 2, H / 2 - cy * z]])
    for name, t0, dur, until in PAINTS:
        if f < t0 or f >= until: continue
        ya, ys = Y[name]
        a = cv2.warpAffine(ya, My, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
        if a.max() <= 0: continue
        sh = cv2.warpAffine(ys, My, (W, H), flags=cv2.INTER_LINEAR, borderValue=1)
        p = min(1, (f - t0) / dur)
        if p < 1:
            y_lo = A.M(0, 40)[1]; y_hi = A.M(0, -36)[1]; thr = y_lo + (y_hi - y_lo) * p
            ys_ = (np.arange(H, dtype=np.float32) - H / 2) / z + cy
            a = a * np.clip((thr - ys_[:, None]) / 60 + 0.5, 0, 1)
        a = (a * 0.9)[..., None]
        col = YEL[None, None] / 255 * sh[..., None]
        cv[:] = cv * (1 - a) + cv * col * a
    if f >= BORDER_AT[0]:
        b = cv2.warpAffine(BM[L], Mx, (W, H), flags=cv2.INTER_LINEAR, borderValue=0).astype(np.float32) / 255
        p = min(1, (f - BORDER_AT[0]) / 120)
        xs = (np.arange(W, dtype=np.float32) - W / 2) / z + cx
        thr = -200 + (atlas.MW + 400) * p
        b = b * np.clip((thr - xs[None, :]) / 80 + 0.5, 0, 1)
        cv[:] = cv * (1 - 0.9 * b[..., None]) + INK[None, None] * 0.9 * b[..., None]

# ------------------------------------------------------------------ elements
def E(kind, at, **k):
    k.update(kind=kind, at=int(at)); return k


def anchor(el, c):
    if "ll" in el: return S(*el["ll"], c, el.get("dx", 0), el.get("dy", 0))
    return el["x"], el["y"]


def bez_point(pts, t):
    sp = spline(pts, 30); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(sp, axis=0).T))])
    s = t * L[-1]; i = int(np.clip(np.searchsorted(L, s), 1, len(sp) - 1))
    k = (s - L[i - 1]) / max(1e-6, L[i] - L[i - 1]); p = sp[i - 1] + (sp[i] - sp[i - 1]) * k
    d = sp[i] - sp[i - 1]; return p, math.degrees(math.atan2(-d[1], d[0]))


def draw_el(el, cv, f, c):
    at = el["at"]
    if f < at or f >= el.get("until", 10 ** 9): return
    t = f - at; key = el["id"]
    bx, by, br = boil(key, f, el.get("boil", 1.3))
    k = el["kind"]
    if k in ("piece", "sheet", "fig", "clip"):
        x, y = anchor(el, c)
        if x < -500 or x > W + 500 or y < -500 or y > H + 500: return
        if k == "piece": img = P[el["name"]]["img"]
        elif k == "sheet": img = base.plain_sheet(el["w"], el["h"], el.get("seed", 3), el.get("color", "beige"))
        elif k == "clip": img = base.clipping(el["head"], el["dek"], el["body"], el.get("w", 400), el.get("seed", 4))
        else: img = base.fig_tag(el["text"], el.get("size", 24))
        sc = (slap(t) if el.get("slap", True) else 1.0) * el.get("scale", 1.0)
        place(cv, img, x + bx, y + by, el.get("ang", 0) + br, sc)
    elif k == "mover":
        pts = [S(lo, la, c) for lo, la in el["path"]]
        p = ease((f - at) / (el["end"] - at)); pos, ang = bez_point(pts, min(1, p))
        img = P[el["name"]]["img"]
        place(cv, img, pos[0] + bx, pos[1] + by, el.get("ang", 0) + math.sin(t / 3) * 4, slap(t))
    elif k == "title":
        x, y = anchor(el, c); n = int(t * el.get("cps", 1.0)) + 1
        draw_text(cv, el["text"], x, y, el.get("font", "serif"), el["size"], n=n, spacing=el.get("sp", 0), anchor=el.get("anchor", "lt"))
    elif k == "note":
        x, y = anchor(el, c); lines = el["text"].split("\n"); n = int(t * 1.3) + 1
        for i, l in enumerate(lines):
            draw_text(cv, l, x + bx * .5, y + i * el["size"] * 1.05 + by * .5, "marker", el["size"], n=n, ang=el.get("ang", 0))
            n -= len(l)
            if n <= 0: break
    elif k == "ink":
        dur = el.get("dur", 12); frac = min(1.0, (t + 1) / dur)
        if "path" in el:
            pts = [S(lo, la, c) for lo, la in el["path"]]
            st = [spline(pts, 30)]
            if el.get("arrow"): st = arrow_strokes(st[0], el.get("head", 26))
        elif "circle" in el:
            x, y = S(*el["circle"], c, el.get("dx", 0), el.get("dy", 0)); rx, ry = el["r"]
            st = [ellipse_pts(x, y, rx, ry, seed=el.get("seed", 1))]
        elif "xcross" in el:
            x, y = el["xcross"]; r = el.get("r", 38)
            st = [np.array([(x - r, y - r), (x + r, y + r)]), np.array([(x + r, y - r), (x - r, y + r)])]
        elif "cross" in el:
            x, y = S(*el["cross"], c); r = el.get("r", 22)
            st = [np.array([(x - r, y - r), (x + r, y + r)]), np.array([(x + r, y - r), (x - r, y + r)])]
        elif "splash" in el:
            x, y = anchor(el, c); st = []
            for a_ in (-150, -110, -70, -30):
                a = math.radians(a_); st.append(np.array([(x + math.cos(a) * 28, y + math.sin(a) * 22), (x + math.cos(a) * 52, y + math.sin(a) * 40)]))
        else:
            st = [spline(el["pts"], 20)]
        ink(cv, st, frac, f, weight=el.get("w", 5), key=key, color=el.get("color", INK), kind=el.get("style", "marker"), dashed=el.get("dashed", False))
    elif k == "ransom":
        x, y = anchor(el, c)
        ransom(cv, el["text"], x, y, el["size"], f, at, seed=el.get("seed", 3), every=el.get("every", 3))


def card(b, lines, until, h=None, note=None, fig=None):
    """Title card, top-left: a beige sheet with typed serif lines."""
    s = STARTS[b]
    h = h or (90 + len(lines) * 78 + (100 if note else 0))
    els = [E("sheet", s, x=330, y=40 + h / 2, w=560, h=h, seed=80 + b, ang=-1.2, until=until),
           E("fig", s + 2, x=110, y=72, text=fig or f"FIG. {b + 1:02d}", until=until)]
    for i, (text, at) in enumerate(lines):
        els.append(E("title", at, x=78, y=100 + i * 78, text=text, size=68, until=until))
    if note:
        els.append(E("note", note[1], x=90, y=100 + len(lines) * 78 + 4, text=note[0], size=74, ang=-3, until=until))
    return els


def build():
    global MIPS, BM, Y
    base.build_pieces()
    for name, pic, sc, kw in [("king_m", fg.king("smug"), 0.34, {}), ("king_sad_m", fg.king("sad"), 0.4, {}),
                              ("crown_m", fg.crown(), 0.5, {}), ("bag_m", fg.money_bag(), 0.5, {}),
                              ("treaty_m", fg.declaration(), 0.3, dict(ht=False, tint=CREAM)), ("treaty_xs", fg.declaration(), 0.17, dict(ht=False, tint=CREAM)),
                              ("quill_m", fg.quill(), 0.42, {}), ("clock_m", fg.clock(), 0.6, {}), ("coin_m", fg.coin(), 0.5, {}),
                              ("flag_m", fg.flag(), 0.36, {}), ("flag_s", fg.flag(), 0.28, {}), ("fort_m", fg.fort(), 0.5, {}),
                              ("map_m", fg.colonies_map(), 0.5, dict(ht=False, tint=CREAM))]:
        P[name] = base.piece_from(pic, sc, **kw)
    for i in range(14):
        P[f"p{i}"] = base.piece_from(fg.person(hat=i % 3 != 1, beard=i % 4 in (0, 3), seed=i + 1), 0.4, seed=20 + i)
    MIPS, BM, Y = atlas.build()
    els = []
    PAINTS.clear()

    def W_(b, word, off=0, nth=0): return cue(b, word, off, nth)

    def maplabel(b, text, ll, size=110, sp=30, at=None):
        w = text_w(text, "serif", size, sp)
        return E("title", at if at is not None else STARTS[b] + 30, ll=ll, dx=-w / 2, dy=-size / 2, text=text, size=size, sp=sp, cps=0.9, until=ENDB[b])

    def below(name): return P[name]['img'].shape[0] / 2 + 44

    # ---------- beat 0: the hook
    e = ENDB[0]
    els += card(0, [("Who drew", 4), ("the lines?", W_(0, "borders", -4))], e)
    els += [
        maplabel(0, "AFRICA", (18, 4), 96, 28, at=W_(0, "africas", -2)),
        E("note", W_(0, "repeated", -2), x=900, y=520, text="the usual story.", size=70, ang=-3, until=W_(0, "myth", -6)),
        E("ink", W_(0, "berlin", -6), circle=BER, r=(70, 50), seed=3, w=6, dur=12, until=e),
        E("ransom", W_(0, "berlin", 0), x=1300, y=330, text="BERLIN?", size=112, seed=5, every=3, until=W_(0, "repeated", -10)),
        E("fig", W_(0, "1884", -2), x=1300, y=440, text="BERLIN, 1884", size=26, until=e),
        E("note", W_(0, "myth", -4), x=900, y=520, text="mostly a myth.", size=76, ang=-4, until=e),
        E("ink", W_(0, "myth", 8), pts=[(910, 612), (1180, 604), (1450, 616)], w=26, color=YEL, style="highlight", dur=10, until=e),
    ]
    # ---------- beat 1: the 1870s
    e = ENDB[1]; s = STARTS[1]
    PAINTS.append(("coast", W_(1, "europeans", -2), 60, DUR + 1)) if False else None
    PAINTS.append(("coast", W_(1, "ten", -8), 70, STARTS[10] + 20))
    els += card(1, [("The 1870s:", s + 6), ("coast only.", W_(1, "coast", -8))], e)
    els += [
        maplabel(1, "AFRICA", (12, 22), 100, 30),
        E("ransom", W_(1, "1870s", -2), x=1590, y=250, text="1870s", size=130, seed=6, every=3, until=W_(1, "ten", -6)),
        E("ransom", W_(1, "ten", 0), x=1590, y=250, text="10%", size=170, seed=7, every=4, until=e),
        E("ink", W_(1, "algeria", -2), circle=ALG, r=(46, 34), seed=4, w=5, dur=9, until=e),
        E("fig", W_(1, "algeria", 2), ll=ALG, dx=60, dy=36, text="FRANCE", size=24, until=e),
        E("ink", W_(1, "cape", -2), circle=CAPE, r=(46, 34), seed=5, w=5, dur=9, until=e),
        E("fig", W_(1, "cape", 2), ll=CAPE, dx=-90, dy=-70, text="BRITAIN (CAPE COLONY)", size=22, until=e),
        E("ink", W_(1, "portugal", -2), circle=LUA, r=(40, 30), seed=6, w=5, dur=9, until=e),
        E("fig", W_(1, "portugal", 2), ll=LUA, dx=-110, dy=-60, text="PORTUGAL: ANGOLA", size=22, until=e),
        E("ink", W_(1, "mozambique", -2), circle=MAP, r=(40, 30), seed=7, w=5, dur=9, until=e),
        E("fig", W_(1, "mozambique", 2), ll=MAP, dx=140, dy=-30, text="PORTUGAL: MOZAMBIQUE", size=22, until=e),
        E("note", W_(1, "interior", 0), ll=(14, 12), text="inland:\nnot yet.", size=84, ang=-4, until=e),
    ]
    # ---------- beat 2: Leopold, 1876
    e = ENDB[2]; s = STARTS[2]
    els += card(2, [("1876:", s + 6), ("a king.", W_(2, "king", -4))], e)
    els += [
        E("ransom", W_(2, "1876", -2), x=1450, y=520, text="1876", size=130, seed=9, every=4, until=e),
        E("piece", W_(2, "king", 0), name="king_m", ll=BRU, dx=120, dy=40, ang=-4, until=e),
        E("fig", W_(2, "belgium", 0), ll=BRU, dx=120, dy=40 + below("king_m"), text="LEOPOLD II OF BELGIUM", size=24, until=e),
        E("ink", W_(2, "founds", 0), path=[BRU, (8, 38), (13, 22), (18, 8), (21, -2)], dashed=True, arrow=True, w=5, dur=60, until=e),
        E("fig", W_(2, "stanley", 0), ll=(21, -2), dx=140, dy=-40, text="H. M. STANLEY", size=24, until=e),
    ]
    # ---------- beat 3: Brazza vs Stanley
    e = ENDB[3]; s = STARTS[3]
    els += card(3, [("A race", s + 6), ("up the Congo.", W_(3, "congo", -4))], e)
    els += [
        E("ink", W_(3, "brazza", -2), path=[GAB, (11.5, -1.2), (13.5, -3.0), BRZ], arrow=True, w=6, dur=22, until=e),
        E("fig", W_(3, "brazza", 4), ll=GAB, dx=-40, dy=70, text="DE BRAZZA (FRANCE)", size=24, until=e),
        E("ink", W_(3, "treaty", -6), circle=BRZ, r=(48, 36), seed=8, w=5, dur=10, until=e),
        E("fig", W_(3, "brazzaville", 0), ll=BRZ, dx=130, dy=-40, text="BRAZZAVILLE", size=26, until=e),
        E("piece", W_(3, "treaty", 0), name="treaty_m", ll=BRZ, dx=300, dy=120, ang=5, until=e),
        E("fig", W_(3, "makoko", 0), ll=BRZ, dx=300, dy=120 + below("treaty_m"), text="TREATY WITH MAKOKO", size=24, until=e),
        E("ink", W_(3, "stanley", -2), path=[CGM, (13.6, -5.8), (15.0, -4.6)], arrow=True, w=6, dur=16, until=e),
        E("note", W_(3, "lost", -2), ll=CGM, dx=-330, dy=130, text="Stanley:\nlate.", size=76, ang=-5, until=e),
    ]
    # ---------- beat 4: Portugal and Britain
    e = ENDB[4]; s = STARTS[4]
    els += card(4, [("A deal", s + 6), ("nobody liked.", W_(4, "accepts", -8))], e)
    els += [
        E("piece", W_(4, "portugal", 0), name="flag_m", ll=CGM, dx=-250, dy=40, until=e),
        E("fig", W_(4, "portugal", 4), ll=CGM, dx=-250, dy=40 + below("flag_m"), text="PORTUGAL", size=24, until=e),
        E("ransom", W_(4, "26", -2), x=1380, y=260, text="26 FEB 1884", size=64, seed=11, every=3, until=e),
        E("piece", W_(4, "treaty", -2), name="treaty_m", ll=CGM, dx=250, dy=40, ang=-5, until=e),
        E("fig", W_(4, "britain", 0), ll=CGM, dx=250, dy=40 + below("treaty_m"), text="PORTUGAL + BRITAIN", size=24, until=e),
        E("ink", W_(4, "accepts", -2), cross=CGM, r=34, w=9, dur=8, until=e),
        E("note", W_(4, "accepts", 4), ll=CGM, dx=-180, dy=-190, text="no deal.", size=84, ang=-5, until=e),
    ]
    # ---------- beat 5: the conference (line 8: who asked for it; line 9: Berlin, 14 countries)
    e = ENDB[5]; s = STARTS[5]
    els += card(5, [("A conference", s + 6), ("in Berlin.", W_(5, "fourteen", -14))], e)
    els += [
        E("ink", W_(5, "portugal", 20), circle=LIS, r=(46, 34), seed=12, w=5, dur=9, until=W_(5, "fourteen", -46)),
        E("fig", W_(5, "portugal", 22), ll=LIS, dx=0, dy=60, text="PORTUGAL ASKS", size=26, until=W_(5, "fourteen", -46)),
        E("ink", W_(5, "suggests", 6), path=[LIS, (-2, 46), (6, 50), (13, 52.2)], dashed=True, arrow=True, w=5, dur=30, until=W_(5, "fourteen", -46)),
        E("ink", W_(5, "leopold", 0), circle=BRU, r=(40, 30), seed=13, w=5, dur=9, until=W_(5, "fourteen", -46)),
        E("fig", W_(5, "leopold", 2), ll=BRU, dx=-90, dy=-50, text="LEOPOLD PUSHES", size=26, until=W_(5, "fourteen", -46)),
        E("ink", W_(5, "pushes", 0), path=[BRU, (8, 51.2), (12.6, 52.3)], dashed=True, arrow=True, w=5, dur=22, until=W_(5, "fourteen", -46)),
        E("ink", W_(5, "bismarck", -4), circle=BER, r=(48, 36), seed=14, w=6, dur=10, until=e),
        E("piece", W_(5, "bismarck", -2), name="king_m", ll=BER, dx=330, dy=-40, ang=4, until=e),
        E("fig", W_(5, "bismarck", 4), ll=BER, dx=330, dy=-40 + below("king_m"), text="BISMARCK, HOST", size=26, until=e),
        E("fig", W_(5, "wilhelmstrasse", 0), ll=BER, dx=-70, dy=96, text="WILHELMSTRASSE", size=26, until=e),
        E("ransom", W_(5, "fourteen", -2), x=660, y=720, text="14 COUNTRIES", size=76, seed=13, every=3, until=e),
    ]
    # ---------- beat 6: six went home empty-handed (the table)
    e = ENDB[6]; s = STARTS[6]
    els += card(6, [("Fourteen", s + 6), ("at the table.", W_(6, "six", -14))], e)
    els += [E("sheet", s + 2, x=1180, y=600, w=560, h=300, seed=31, ang=1, until=e)]
    ring = [(1180 + 390 * math.cos(2 * math.pi * i / 14 - math.pi / 2), 600 + 235 * math.sin(2 * math.pi * i / 14 - math.pi / 2)) for i in range(14)]
    for i, (x, y) in enumerate(ring):
        els.append(E("piece", s + 6 + i * 2, name=f"p{i}", x=x, y=y, ang=(i - 7) * 3, until=e))
    for j, i in enumerate([1, 3, 5, 8, 10, 12]):
        els.append(E("ink", W_(6, "six", 4) + j * 5, x=ring[i][0], y=ring[i][1], pts=None, cross=None, until=0))
        els.append(E("ink", W_(6, "territory", -14) + j * 6, xs=ring[i], until=e))
    els += [
        E("ransom", W_(6, "six", 0), x=1180, y=600, text="6 / 14", size=110, seed=14, every=4, until=e),
        E("note", W_(6, "territory", 4), x=1180, y=990, text="not an acre.", size=74, ang=-3, until=e),
    ]
    # ---------- beat 7: 103 days, no African in the room
    e = ENDB[7]; s = STARTS[7]
    els += card(7, [("103 days.", W_(7, "hundred", -6))], e, note=("zero Africans.", W_(7, "african", -2)))
    els += [
        E("sheet", s + 2, x=1180, y=600, w=560, h=300, seed=31, ang=1, until=e),
        E("piece", W_(7, "hundred", -2), name="clock_m", x=1500, y=300, ang=-5, until=e),
        E("ransom", W_(7, "hundred", 0), x=1180, y=600, text="103 DAYS", size=92, seed=15, every=3, until=W_(7, "not", -6)),
        E("ransom", W_(7, "african", -4), x=1180, y=600, text="AFRICAN: 0", size=76, seed=16, every=3, until=e),
        E("fig", W_(7, "breaks", 0) if False else W_(7, "counting", 0), x=1180, y=706, text="INCLUDING A BREAK", size=24, until=W_(7, "not", -6)),
        E("ink", W_(7, "ruler", -2), pts=[(900, 770), (1180, 790), (1460, 770)], w=26, color=YEL, style="highlight", dur=10, until=e),
    ]
    for i, (x, y) in enumerate(ring):
        els.append(E("piece", s + 2, name=f"p{i}", x=x, y=y, ang=(i - 7) * 3, slap=False, until=e))
    # ---------- beat 8: results, rivers, Leopold's Congo
    e = ENDB[8]; s = STARTS[8]
    CONGO_R = [CGM, BRZ, (17.0, -1.5), (19.5, 0.8), (24.0, 2.0), (26.5, 0.2), (27.5, -3.5)]
    NIGER_R = [(-10.7, 9.0), (-8.0, 12.6), (-5.0, 14.8), (-3.0, 16.7), (0.0, 16.3), (2.1, 13.5), (4.5, 10.5), (6.7, 7.8), (6.2, 4.4)]
    els += card(8, [("Free rivers,", s + 6), ("one king's colony.", W_(8, "leopold", -10))], e)
    els += [
        E("ink", W_(8, "trade", -4), path=CONGO_R, w=9, dur=40, until=W_(8, "leopold", -4)),
        E("ink", W_(8, "niger", -2), path=NIGER_R, w=9, dur=40, until=W_(8, "leopold", -4)),
        E("fig", W_(8, "trade", 2), ll=(8, 9), dy=40, text="FREE TRADE: NIGER", size=24, until=W_(8, "leopold", -4)),
        E("fig", W_(8, "congo", 2), ll=(25, 3.5), text="FREE TRADE: CONGO", size=24, until=W_(8, "leopold", -4)),
        E("note", W_(8, "slave", 0), x=120, y=880, text="against slavery.", size=66, ang=-4, until=W_(8, "leopold", -4)),
        E("piece", W_(8, "leopold", -2), name="crown_m", ll=(22, -3), ang=-6, until=e),
        E("ink", W_(8, "names", 0), circle=BRU, r=(1, 1), until=0),
        E("note", W_(8, "names", 2), ll=(9, 11), dx=0, dy=0, text="never\nnamed.", size=78, ang=-5, until=W_(8, "august", -6)),
        E("ransom", W_(8, "august", -2), x=1250, y=260, text="CONGO FREE STATE", size=70, seed=17, every=2, until=e),
        E("fig", W_(8, "august", 6), x=1250, y=340, text="1 AUGUST 1885", size=28, until=e),
        E("ink", W_(8, "brussels", -2), path=[(21, -2), (16, 18), (8, 38), BRU], dashed=True, arrow=True, w=5, dur=40, until=e),
        E("note", W_(8, "never", 0), ll=(36, -8), text="never visits.", size=64, ang=3, until=e),
    ]
    PAINTS.append(("congo", W_(8, "leopold", 0), 40, STARTS[15]))
    # ---------- beat 9: effective occupation, coast only
    e = ENDB[9]; s = STARTS[9]
    els += card(9, [("The rule:", s + 6), ("hold it.", W_(9, "hold", -4))], e)
    els += [
        E("piece", W_(9, "treaties", -2), name="treaty_m", x=700, y=330, ang=-6, until=W_(9, "coast", -6)),
        E("piece", W_(9, "flag", -2), name="flag_s", x=880, y=340, until=W_(9, "coast", -6)),
        E("piece", W_(9, "administration", -4), name="fort_m", x=1060, y=340, until=W_(9, "coast", -6)),
        E("piece", W_(9, "coast", -6), name="fort_m", ll=(9.8, 1.0), dx=-40, dy=0, until=e),
        E("ransom", W_(9, "coast", -2), x=520, y=900, text="COAST ONLY", size=96, seed=18, every=3, until=e),
        E("ink", W_(9, "inland", -2), path=[(9.8, 1.0), (14, 3), (20, 5), (26, 4)], dashed=True, arrow=True, w=6, dur=40, until=e),
        E("note", W_(9, "without", 2), ll=(23, 6), dx=0, dy=-60, text="claims anyway.", size=70, ang=-3, until=e),
    ]
    # ---------- beat 10: where borders really come from
    e = ENDB[10]; s = STARTS[10]
    BORDER_AT[0] = W_(10, "deals", -10)
    els += card(10, [("Two countries", s + 6), ("at a time.", W_(10, "time", -8))], e)
    els += [
        E("ransom", W_(10, "half", -2), x=960, y=905, text="HALF DID NOT EXIST BEFORE 1891", size=50, seed=19, every=2, until=W_(10, "changed", -10)),
        maplabel(10, "AFRICA", (22, -2), 96, 28),
        E("ransom", W_(10, "seven", -4), x=960, y=760, text="107 BORDERS", size=100, seed=20, every=3, until=W_(10, "changed", -10)),
        E("ransom", W_(10, "changed", -2), x=960, y=905, text="HALF REDRAWN AFTER 1908", size=56, seed=21, every=2, until=e),
        E("fig", W_(10, "study", 0), x=960, y=1000, text="STUDY OF ALL 107 BORDERS, 2025", size=24, until=e),
    ]
    # ---------- beat 11: 1890, Pink Map
    e = ENDB[11]; s = STARTS[11]
    els += card(11, [("1890:", s + 6), ("ultimatum.", W_(11, "ultimatum", -4))], e)
    els += [
        E("ink", W_(11, "belt", -6), path=[LUA, (17, -12), (24, -15), (30, -16), (35, -17)], w=44, color=YEL, style="highlight", dur=34, until=e),
        E("fig", W_(11, "angola", 0), ll=LUA, dx=-30, dy=-60, text="ANGOLA", size=26, until=e),
        E("fig", W_(11, "mozambique", 0), ll=(35, -17), dx=60, dy=-50, text="MOZAMBIQUE", size=26, until=e),
        E("piece", W_(11, "britain", -2), name="crown_m", ll=(30, -9), dy=0, ang=-6, until=e),
        E("ink", W_(11, "up", -2), cross=(26, -15), r=44, w=11, dur=8, until=e),
        E("note", W_(11, "gives", 2), ll=(22, -23), text="Portugal backs down.", size=64, ang=-3, until=e),
    ]
    # ---------- beat 12: Fashoda 1898
    e = ENDB[12]; s = STARTS[12]
    els += card(12, [("Fashoda,", s + 6), ("1898.", W_(12, "1898", -4))], e)
    els += [
        E("ink", W_(12, "french", -2), circle=FAS, r=(60, 44), seed=22, w=5, dur=10, until=e),
        E("fig", W_(12, "fashoda", 0), ll=FAS, dx=0, dy=170, text="FASHODA, ON THE NILE", size=26, until=e),
        E("piece", W_(12, "french", 2), name="flag_s", ll=FAS, dx=-260, dy=-130, until=e),
        E("fig", W_(12, "french", 6), ll=FAS, dx=-300, dy=60, text="FRENCH EXPEDITION", size=22, until=e),
        E("piece", W_(12, "egyptian", 0), name="flag_s", ll=FAS, dx=260, dy=-130, ang=4, until=e),
        E("fig", W_(12, "egyptian", 4), ll=FAS, dx=300, dy=60, text="BRITISH + EGYPTIAN FORCE", size=22, until=e),
        E("ransom", W_(12, "lasts", -2), x=1250, y=900, text="JUL - NOV 1898", size=76, seed=23, every=3, until=e),
    ]
    # ---------- beat 13: not random
    e = ENDB[13]; s = STARTS[13]
    els += card(13, [("Not random.", s + 6)], e)
    els += [
        maplabel(13, "AFRICA", (4, -18), 90, 26),
        E("ransom", W_(13, "sixty", -2), x=1320, y=360, text="63%", size=150, seed=24, every=4, until=e),
        E("fig", W_(13, "rivers", 2), x=1320, y=500, text="RIVERS, LAKES, WATERSHEDS", size=26, until=e),
        E("ransom", W_(13, "sixty", 2, 1), x=1320, y=660, text="62%", size=150, seed=25, every=4, until=e),
        E("fig", W_(13, "older", 4), x=1320, y=790, text="OLDER STATES OR SETTLEMENTS", size=26, until=e),
    ]
    # ---------- beat 14: 1908
    e = ENDB[14]; s = STARTS[14]
    els += card(14, [("1908:", s + 6), ("Belgium steps in.", W_(14, "belgium", -8))], e)
    els += [
        E("ransom", W_(14, "1908", -2), ll=(24, 14), text="1908", size=130, seed=26, every=4, until=e),
        E("piece", W_(14, "takes", -2), name="king_sad_m", ll=(22, -3), dx=-60, dy=-10, until=e),
        E("ink", W_(14, "takes", 0), path=[(22, -3), (16, 18), (8, 38), BRU], arrow=True, w=7, dur=50, until=e),
        E("fig", W_(14, "pressure", 0), x=1250, y=66, text="BELGIUM TAKES OVER", size=24, until=e),
        E("note", W_(14, "millions", 0), ll=(24, -10), dx=0, dy=100, text="millions died.", size=70, ang=-4, until=e),
    ]
    # ---------- beat 15: 1914
    e = ENDB[15]; s = STARTS[15]
    PAINTS.append(("africa", W_(15, "1914", -4), 90, DUR + 1))
    els += card(15, [("1914:", s + 6), ("~90%.", W_(15, "ninety", -4))], e)
    els += [
        maplabel(15, "AFRICA", (22, -26), 90, 26, at=W_(15, "1914", 20)),
        E("ransom", W_(15, "ninety", -2), ll=(10, -14), text="~90%", size=200, seed=27, every=4, until=e),
        E("ink", W_(15, "ethiopia", -2), circle=ADD, r=(80, 60), seed=28, w=6, dur=10, until=e),
        E("fig", W_(15, "ethiopia", 2), ll=ADD, dx=70, dy=100, text="ETHIOPIA", size=26, until=e),
        E("ink", W_(15, "liberia", -2), circle=MON, r=(50, 40), seed=29, w=6, dur=10, until=e),
        E("fig", W_(15, "liberia", 2), ll=MON, dx=-40, dy=80, text="LIBERIA", size=26, until=e),
        E("note", W_(15, "independent", 0), ll=(52, -4), text="still free.", size=70, ang=-4, until=e),
    ]
    # ---------- beat 16: closing
    e = DUR + 1; s = STARTS[16]
    els += card(16, [("Berlin: the rules.", s + 6), ("Not the map.", W_(16, "borders", -4))], e)
    els += [
        E("ink", W_(16, "berlin", -2), circle=BER, r=(70, 52), seed=30, w=6, dur=10, until=e),
        E("note", W_(16, "deal", 0), ll=(20, 26), text="deal after deal.", size=84, ang=-4, until=e),
        E("sheet", W_(16, "african", -10), x=1180, y=905, w=1180, h=230, seed=91, ang=0.8, until=e),
        E("ransom", W_(16, "ruler", -2), x=1180, y=905, text="NO SEAT AT THE TABLE", size=56, seed=31, every=2, until=e),
        E("ink", W_(16, "first", 8), pts=[(700, 970), (1180, 964), (1660, 972)], w=22, color=YEL, style="highlight", dur=10, until=e),
    ]
    # persons crossed out
    new = []
    for el in els:
        if el["kind"] == "ink" and "xs" in el:
            x, y = el["xs"]
            el = dict(el, cross=None, x=x, y=y)
            el = E("ink", el["at"], xcross=(x, y), until=el["until"], w=9)
        new.append(el)
    els = [e for e in new if e.get("until", 1) > 0 and not (e["kind"] == "ink" and not any(k in e for k in ("path", "circle", "cross", "xcross", "pts")))]
    els = [e for e in els if not (e["kind"] == "ink" and e.get("circle") == (1, 1))]
    for i, e in enumerate(els): e["id"] = ("m", i)
    for e in els:
        k, at = e["kind"], e["at"]
        if k in ("piece", "clip") and e.get("slap", True): sfx("slap", at, 0.45)
        elif k in ("sheet", "fig"): sfx("slap", at, 0.35)
        elif k == "title": sfx("type", at, 0.45)
        elif k == "note": sfx("marker", at, 0.55)
        elif k == "ink": sfx("scribble" if e.get("style") == "highlight" else "marker", at, 0.35 if e.get("style") == "highlight" else 0.45)
        elif k == "mover": sfx("slide", at, 0.5)
        elif k == "ransom":
            for i, ch in enumerate(e["text"]):
                if ch not in " .,:": sfx("slap", at + i * e.get("every", 3), 0.38)
    for (f0, a), (f1, b) in zip(KEYS, KEYS[1:]):
        if a != b and f1 - f0 < 60: sfx("slide", f0, 0.35)
    return els


ELS = []


def frame(f):
    global PAPER, SPECKS, ELS
    if PAPER is None:
        PAPER = make_paper(); SPECKS = [make_specks(s) for s in (1, 2, 3)]
    sf = (f // 2) * 2
    c = cam(sf)
    cv = np.empty((H, W, 3), np.float32)
    draw_map(cv, c, sf)
    for el in ELS: draw_el(el, cv, sf, c)
    cv *= PAPER[..., None]
    cv *= SPECKS[(f // 8) % 3][..., None] * 0.35 + 0.65
    return np.clip(cv, 0, 255).astype(np.uint8)


def setup():
    global ELS
    ELS = build()
