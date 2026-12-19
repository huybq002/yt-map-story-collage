"""An engraved map of Africa and Europe. Coastlines: Natural Earth 1:50m (public domain), simplified at this scale.
Modern borders are drawn on a separate layer so they appear only when the story reaches them."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
import math, json
import numpy as np, cv2
from PIL import Image, ImageDraw
from lib import INK, BOARD, YEL, font

LON0, LON1, LAT0, LAT1 = -50.0, 90.0, -38.0, 60.0
COS = math.cos(math.radians(15))
K = 40.0
MW = int(round((LON1 - LON0) * COS * K)); MH = int(round((LAT1 - LAT0) * K))


def M(lon, lat): return ((lon - LON0) * COS * K, (LAT1 - lat) * K)


def _poly_rings(geom, holes=False):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    out = []
    for poly in polys:
        for ring in (poly[1:] if holes else poly[:1]):
            r = np.array(ring, np.float64)
            if r[:, 0].max() < LON0 - 5 or r[:, 0].min() > LON1 + 5 or r[:, 1].max() < LAT0 - 5 or r[:, 1].min() > LAT1 + 5: continue
            out.append(np.stack([(r[:, 0] - LON0) * COS * K, (LAT1 - r[:, 1]) * K], 1))
    return out


def _land(holes=False):
    land = json.load(open(os.path.join(HERE, "geo/ne_50m_land.geojson")))
    out = []
    for ft in land["features"]: out += _poly_rings(ft["geometry"], holes)
    return out


def _countries(names):
    c = json.load(open(os.path.join(HERE, "geo/ne_50m_admin_0_countries.geojson")))
    out = []
    for ft in c["features"]:
        if ft["properties"]["ADMIN"] in names: out += _poly_rings(ft["geometry"])
    return out


def _africa_names():
    c = json.load(open(os.path.join(HERE, "geo/ne_50m_admin_0_countries.geojson")))
    return {f["properties"]["ADMIN"] for f in c["features"] if f["properties"].get("CONTINENT") == "Africa"}


def _mask(rings, w, h):
    im = Image.new("L", (w, h), 0); d = ImageDraw.Draw(im)
    for r in rings: d.polygon([tuple(p) for p in r], fill=255)
    return np.asarray(im) > 127


def _borders():
    b = json.load(open(os.path.join(HERE, "geo/ne_50m_admin_0_boundary_lines_land.geojson")))
    out = []
    for ft in b["features"]:
        g = ft["geometry"]; lines = [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]
        for ln in lines:
            a = np.array(ln, np.float64)
            if a[:, 0].max() < -20 or a[:, 0].min() > 55 or a[:, 1].max() < -36 or a[:, 1].min() > 38: continue
            out.append(np.stack([(a[:, 0] - LON0) * COS * K, (LAT1 - a[:, 1]) * K], 1))
    return out


def _layer(mask, h, w, seed):
    """Yellow paint layer at half resolution: alpha and shade."""
    cm = cv2.resize(mask.astype(np.uint8) * 255, (w // 2, h // 2), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    r = np.random.default_rng(seed)
    st = cv2.blur(r.normal(0, 1, cm.shape).astype(np.float32), (61, 3)); st /= st.std()
    rough = cv2.GaussianBlur(r.normal(0, 1, cm.shape).astype(np.float32), (0, 0), 4)
    am = np.clip(cv2.GaussianBlur(cm, (0, 0), 1.5) * 1.2 + rough * 0.25 - 0.1, 0, 1) * (cm > 0.02)
    am *= 1 - 0.35 * (cv2.GaussianBlur(r.normal(0, 1, cm.shape).astype(np.float32), (0, 0), 1.0) > 0.7)
    return am.astype(np.float16), np.clip(1 + 0.05 * st, 0.85, 1.1).astype(np.float16)


CITIES = {"berlin": (13.40, 52.52), "brussels": (4.35, 50.85), "brazzaville": (15.28, -4.27), "congomouth": (12.4, -6.05),
          "luanda": (13.23, -8.84), "cape": (18.42, -33.92), "algiers": (3.06, 36.77), "maputo": (32.58, -25.97),
          "fashoda": (32.12, 9.88), "addis": (38.75, 9.03), "monrovia": (-10.80, 6.30), "lisbon": (-9.14, 38.72),
          "london": (-0.13, 51.51), "paris": (2.35, 48.86), "sudan": (32.5, 15.6)}


def build(cache=None):
    cache = cache or os.path.join(HERE, "atlas_cache"); os.makedirs(cache, exist_ok=True)
    if os.path.exists(f"{cache}/map0.png"): return load(cache)
    w, h = MW, MH
    rings = _land(); holes = _land(True)
    land = Image.new("L", (w, h), 0); d = ImageDraw.Draw(land)
    for r in rings: d.polygon([tuple(p) for p in r], fill=255)
    for r in holes: d.polygon([tuple(p) for p in r], fill=0)
    land = np.asarray(land) > 127
    afr = _africa_names()
    col = _mask(_countries(afr), w, h) & land                   # Africa: hatched
    inkm = np.zeros((h, w), np.float32)
    dist = cv2.distanceTransform((~land).astype(np.uint8), cv2.DIST_L2, 5)
    for d0, wd in [(6, 1.8), (14, 1.5), (24, 1.3), (36, 1.2)]:
        inkm = np.maximum(inkm, np.clip(1 - np.abs(dist - d0) / wd, 0, 1) * 0.85)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    wav = np.abs(((yy + 4 * np.sin(xx / 46)) % 18) - 9) < 0.9
    inkm = np.maximum(inkm, wav * (dist > 48) * 0.42); del wav, dist
    h1 = np.abs(((xx + yy) % 12) - 6) < 1.0
    inkm = np.maximum(inkm, col * h1 * 0.55); del h1
    inkm = np.maximum(inkm, (land & ~col) * (np.abs(((xx + yy * 0.3) % 20) - 10) < 0.9) * 0.34)
    del xx, yy
    im = Image.fromarray((inkm * 255).astype(np.uint8)); del inkm
    d = ImageDraw.Draw(im)

    def dash(q, wd, on_len=18, period=34):
        res = np.asarray(q, np.float64); seg = np.hypot(*np.diff(res, axis=0).T); L = np.concatenate([[0], np.cumsum(seg)])
        s = np.arange(0, L[-1], 2.0); px, py = np.interp(s, L, res[:, 0]), np.interp(s, L, res[:, 1]); on = (s % period) < on_len
        for i in range(1, len(s)):
            if on[i]: d.line([(px[i - 1], py[i - 1]), (px[i], py[i])], fill=255, width=wd)
    for lon in range(-50, 91, 10): dash([M(lon, LAT0), M(lon, LAT1)], 2)
    for lat in range(-30, 60, 10): dash([(0, M(0, lat)[1]), (w, M(0, lat)[1])], 2)
    for r in rings + holes:
        if len(r) < 4: continue
        q = np.vstack([r, r[:1]]); d.line([tuple(p) for p in q], fill=255, width=6 if np.ptp(r[:, 0]) > 60 else 4, joint="curve")
    for c in ("berlin", "brussels", "brazzaville", "fashoda", "cape", "algiers", "maputo", "luanda", "addis", "monrovia", "lisbon", "london", "paris"):
        x, y = M(*CITIES[c]); d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=255)
    cx, cy = M(-11, -24); R = 150
    d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=255, width=4); d.ellipse([cx - R * .8, cy - R * .8, cx + R * .8, cy + R * .8], outline=255, width=2)
    for k in range(8):
        a = k * math.pi / 4 - math.pi / 2; rr = R * (1.3 if k % 2 == 0 else 0.8)
        tip = (cx + math.cos(a) * rr, cy + math.sin(a) * rr)
        l = (cx + math.cos(a + 0.35) * R * .2, cy + math.sin(a + 0.35) * R * .2); r_ = (cx + math.cos(a - 0.35) * R * .2, cy + math.sin(a - 0.35) * R * .2)
        d.polygon([tip, l, (cx, cy)], fill=255); d.line([tip, r_, (cx, cy)], fill=255, width=3)

    def label(text, lon, lat, fname, size, sp):
        f = font(fname, size); x, y = M(lon, lat)
        tw = sum(f.getlength(c) for c in text) + sp * (len(text) - 1); x -= tw / 2
        for c in text:
            d.text((x, y), c, font=f, fill=235); x += f.getlength(c) + sp
    label("ATLANTIC  OCEAN", -16, 9, "italic", 90, 18)
    label("INDIAN  OCEAN", 66, -20, "italic", 90, 16)
    label("MEDITERRANEAN SEA", 17, 34.2, "italic", 46, 8)
    a = np.asarray(im, np.float32) / 255
    cv2.imwrite(f"{cache}/map0.png", (255 - a * 230).astype(np.uint8))
    del im, a
    # borders layer (modern lines, separate so they can be revealed later)
    bi = Image.new("L", (w, h), 0); bd = ImageDraw.Draw(bi)
    for b in _borders(): bd.line([tuple(p) for p in b], fill=255, width=5, joint="curve")
    cv2.imwrite(f"{cache}/borders.png", np.asarray(bi))
    # yellow layers
    ndrc = _mask(_countries({"Democratic Republic of the Congo"}), w, h) & land
    keep = _mask(_countries({"Ethiopia", "Liberia"}), w, h)
    nafr = col & ~keep
    dist_sea = cv2.distanceTransform(land.astype(np.uint8), cv2.DIST_L2, 5)
    coast = _mask(_countries({"Algeria", "Angola", "Mozambique", "South Africa"}), w, h) & land & (dist_sea < 110)
    for name, m, sd in [("congo", ndrc, 3), ("africa", nafr, 4), ("coast", coast, 5)]:
        a_, s_ = _layer(m, h, w, sd); np.save(f"{cache}/y_{name}_a.npy", a_); np.save(f"{cache}/y_{name}_s.npy", s_)
    return load(cache)


def load(cache=None):
    cache = cache or os.path.join(HERE, "atlas_cache")
    g0 = cv2.imread(f"{cache}/map0.png", cv2.IMREAD_GRAYSCALE); mips = [g0]
    for _ in range(3): mips.append(cv2.resize(mips[-1], (mips[-1].shape[1] // 2, mips[-1].shape[0] // 2), interpolation=cv2.INTER_AREA))
    b0 = cv2.imread(f"{cache}/borders.png", cv2.IMREAD_GRAYSCALE); bm = [b0]
    for _ in range(3): bm.append(cv2.resize(bm[-1], (bm[-1].shape[1] // 2, bm[-1].shape[0] // 2), interpolation=cv2.INTER_AREA))
    Y = {n: (np.load(f"{cache}/y_{n}_a.npy").astype(np.float32), np.load(f"{cache}/y_{n}_s.npy").astype(np.float32)) for n in ("congo", "africa", "coast")}
    return mips, bm, Y


if __name__ == "__main__":
    import time; t = time.time(); mips, _, _ = build(); print(MW, MH, time.time() - t)
    cv2.imwrite(os.path.join(HERE, "out_atlas_preview.png"), mips[2])
