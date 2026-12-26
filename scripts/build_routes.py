"""Draw approximate climbing lines on the finished 3D tiles.

Exact climbing tracks are not published, so each line is worked out from two facts in
data/climbing.json: which ridge or face the route takes, and how far out it starts.
The line then follows the crest (or the open face) to the summit on the terrain model.
Published summit positions can be several hundred metres off, so the script also finds the
true top of the model. Runs after build_terrain.py and writes public/terrain/<peak>/routes.json.
"""
import heapq, json, math, pathlib
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
Z = 12

def tile_xy(lon, lat):
    n = 2 ** Z * 256
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n

def lonlat(x, y):
    n = 2 ** Z * 256
    return [round(x / n * 360 - 180, 5), round(math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n)))), 5)]

def window(folder, lon, lat, r):
    cx, cy = tile_xy(lon, lat); x0, y0 = int(cx) - r, int(cy) - r; out = np.zeros((2 * r + 1, 2 * r + 1))
    for tx in range(x0 // 256, (x0 + 2 * r) // 256 + 1):
        for ty in range(y0 // 256, (y0 + 2 * r) // 256 + 1):
            a = np.asarray(Image.open(folder / str(Z) / str(tx) / f'{ty}.webp').convert('RGB')).astype(float)
            h = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
            X, Y = tx * 256 - x0, ty * 256 - y0
            xa, xb, ya, yb = max(X, 0), min(X + 256, 2 * r + 1), max(Y, 0), min(Y + 256, 2 * r + 1)
            out[ya:yb, xa:xb] = h[ya - Y:yb - Y, xa - X:xb - X]
    return out, x0, y0

def mean(h, k):
    p = np.pad(h, k, mode='edge'); c = np.pad(p.cumsum(0).cumsum(1), ((1, 0), (1, 0))); w = 2 * k + 1
    return (c[w:, w:] - c[:-w, w:] - c[w:, :-w] + c[:-w, :-w]) / w / w

def path(cost, h, a, b, px):
    n = h.shape[0]; best = np.full(h.shape, np.inf); prev = {}; best[a] = 0; heap = [(0.0, a)]
    while heap:
        d, (y, x) = heapq.heappop(heap)
        if (y, x) == b: break
        if d > best[y, x]: continue
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                v, u = y + dy, x + dx
                if (dy or dx) and 0 <= v < n and 0 <= u < n:
                    step = math.hypot(dx, dy) * px
                    e = d + step * (cost[y, x] + cost[v, u]) / 2 + 3 * max(0, h[y, x] - h[v, u])  # avoid losing height
                    if e < best[v, u]: best[v, u] = e; prev[v, u] = (y, x); heapq.heappush(heap, (e, (v, u)))
    out = [b]
    while out[-1] != a: out.append(prev[out[-1]])
    return out[::-1]

def draw(peak, routes, folder):
    px = 40075016.7 * math.cos(math.radians(peak['lat'])) / 2 ** Z / 256
    r = int(6000 / px); h, x0, y0 = window(folder, peak['lon'], peak['lat'], r); yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    near = np.where(np.hypot(xx, yy) * px < 900, h, -9e9); top = tuple(int(i) for i in np.unravel_index(near.argmax(), h.shape))
    crest = h - mean(h, max(3, round(260 / px))); dy, dx = yy + r - top[0], xx + r - top[1]
    away, angle = np.hypot(dx, dy) * px, np.degrees(np.arctan2(dx, -dy)); lines = []; placed = []
    for q in routes:
        off = np.abs((angle - q['bearing'] + 180) % 360 - 180); ring = np.abs(away - q['km'] * 1000) < px
        ridge = q['kind'] == 'ridge'
        pick = np.where(ring & (off < (22 if ridge else 3)), crest if ridge else -off, -9e9)
        start = tuple(int(i) for i in np.unravel_index(pick.argmax(), h.shape))
        side = np.clip((off - 30) / 30, 0, 3) * (away > 400)  # stay on the named side of the mountain
        cost = 1 + 4 * side + (5 / (1 + np.exp(np.clip(crest / 25, -30, 30))) if ridge else 0)
        route = path(cost, h, start, top, px)
        for b, km in q.get('via', []):  # a lower start, off the ridge, that joins the line at its foot
            foot = np.where((np.abs((angle - b + 180) % 360 - 180) < 12) & (np.abs(away - km * 1000) < px), -h, -9e9)
            low = tuple(int(i) for i in np.unravel_index(foot.argmax(), h.shape)); route = path(1 + np.clip(np.abs(np.hypot(*np.gradient(h)) / px) - .5, 0, 3) * 2, h, low, start, px)[:-1] + route
        # Each camp sits where the line first reaches its published height. Camps far below the line are left to the text.
        heights = np.maximum.accumulate([h[c] for c in route]); marks = []
        for c in q.get('camps', []):
            if heights[0] - 220 <= c['height'] < h[top] - 60: y, x = route[int(np.argmax(heights >= c['height']))]; marks.append({**c, 'at': lonlat(x + x0 + .5, y + y0 + .5)})
        placed.append(marks)
        p = [(x + x0 + .5, y + y0 + .5) for y, x in route]
        p = p[:1] + p[4:-4:4] + p[-1:]
        for _ in range(2):  # round the corners
            p = p[:1] + [(a[0] * t + b[0] * (1 - t), a[1] * t + b[1] * (1 - t)) for a, b in zip(p, p[1:]) for t in (.75, .25)] + p[-1:]
        lines.append([lonlat(*c) for c in p])
        print(f"{peak['slug']}: {q['name']}: {heights[0]:.0f} m to {h[top]:.0f} m; camps {[m['name'] for m in marks]} of {len(q.get('camps', []))}")
    ok = peak['height'] - h[top] < 230  # sharp summits read low; a bigger gap may mean a different summit, so draw nothing
    if not ok: print(f"{peak['slug']}: no lines drawn, model top {h[top]:.0f} m against {peak['height']} m")
    if not ok:  # help find the right position
        t = np.unravel_index(np.where(np.hypot(xx, yy) * px < 3500, h, -9e9).argmax(), h.shape); print(f"  highest ground within 3.5 km: {h[t]:.0f} m at {lonlat(t[1] + x0, t[0] + y0)}")
    print(f"{peak['slug']}: listed {peak['height']} m, model {h[top]:.0f} m, {math.hypot(top[0] - r, top[1] - r) * px:.0f} m from the listed position")
    return {'height': round(float(h[top])) if ok else None, 'top': lonlat(top[1] + x0 + .5, top[0] + y0 + .5) if ok else None, 'lines': lines if ok else [], 'camps': placed if ok else []}

if __name__ == '__main__':
    peaks = {p['slug']: p for p in json.loads((ROOT / 'data/peaks.json').read_text())}
    climbs = json.loads((ROOT / 'data/climbing.json').read_text())
    for slug in peaks:
        folder = ROOT / 'public/terrain' / slug
        if (folder / 'terrain.json').exists():
            (folder / 'routes.json').write_text(json.dumps(draw(peaks[slug], climbs.get(slug, {}).get('routes', []), folder)))
