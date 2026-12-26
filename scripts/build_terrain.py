#!/usr/bin/env python3
"""Turn Copernicus GLO-30 elevation files into 3D map tiles for one peak or more.

  python3 scripts/build_terrain.py nanda-devi --list      show the files it needs
  python3 scripts/build_terrain.py nanda-devi --download  fetch them, then build
  python3 scripts/build_terrain.py nanda-devi             build from terrain-source/
  python3 scripts/build_terrain.py first-release --download   all Himalaya and Karakoram peaks

Files already downloaded and peaks already built are skipped, so it is safe to run again.
Add --rebuild to build a peak again.

Needs: pip install rasterio pillow numpy
"""
import argparse, io, json, math, pathlib, shutil, sys, time, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
FIRST = {'karakoram', 'western-himalaya', 'eastern-himalaya'}
BASE = 'https://copernicus-dem-30m.s3.amazonaws.com'
HALF = 0.30            # degrees kept on each side of the summit
ZOOMS = range(10, 13)  # zoom 12 is about 33 m a pixel at 30 N, matching the 30 m source
R = 20037508.342789244


def cells(lat, lon):
    HALF = 0.62  # map tiles reach past the kept area, so fetch enough to fill them
    for a in range(math.floor(lat - HALF), math.floor(lat + HALF) + 1):
        for o in range(math.floor(lon - HALF), math.floor(lon + HALF) + 1):
            yield f'Copernicus_DSM_COG_10_N{a:02d}_00_E{o:03d}_00_DEM'


def tile_of(lat, lon, z):
    n = 2 ** z
    return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)


def lonlat(x, y, z):
    n = 2 ** z
    return x / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))


def fetch(name, dest):
    part = dest.with_suffix('.part')
    for attempt in range(4):
        try:
            with urllib.request.urlopen(f'{BASE}/{name}/{name}.tif', timeout=60) as r, part.open('wb') as f:
                shutil.copyfileobj(r, f)
                expected = int(r.headers.get('Content-Length') or 0)
            if expected and part.stat().st_size != expected:
                raise OSError('download was cut short')
            part.rename(dest); return
        except urllib.error.HTTPError as e:
            if e.code in (403, 404):
                sys.exit(f'{name}.tif is not available at {BASE} (error {e.code}).')
            err = e
        except OSError as e:
            err = e
        time.sleep(2 ** attempt)
    sys.exit(f'Could not download {name}.tif: {err}')


def build(peak, src_dir):
    import numpy as np, rasterio
    from PIL import Image
    from rasterio.enums import Resampling
    from rasterio.fill import fillnodata
    from rasterio.merge import merge
    from rasterio.transform import from_bounds
    from rasterio.warp import reproject
    names = list(cells(peak['lat'], peak['lon']))
    # A phone or browser may add " (1)" to a file name, so match on the start.
    files = [next(iter(sorted(src_dir.glob(n + '*.tif'))), None) for n in names]
    missing = [n for n, f in zip(names, files) if f is None]
    if missing:
        sys.exit('Missing in ' + str(src_dir) + ':\n' + '\n'.join(f'  {n}.tif' for n in missing))
    opened = [rasterio.open(f) for f in files]
    dem, tr = merge(opened, nodata=-9999)
    dem, crs = dem[0].astype('float32'), opened[0].crs

    # Check: is the highest ground near the summit where we say the summit is?
    rows, cols = np.mgrid[0:dem.shape[0], 0:dem.shape[1]]
    near = np.hypot((tr.c + tr.a * (cols + .5) - peak['lon']) * math.cos(math.radians(peak['lat'])), tr.f + tr.e * (rows + .5) - peak['lat']) < 0.02
    top = float(dem[near].max())
    i, j = np.argwhere(near & (dem == top))[0]
    tlat, tlon = tr.f + tr.e * (i + .5), tr.c + tr.a * (j + .5)
    off = math.hypot((tlon - peak['lon']) * math.cos(math.radians(peak['lat'])), tlat - peak['lat']) * 111320
    print(f"{peak['name']}: model top {top:.0f} m, listed {peak['height']} m, {off:.0f} m from the listed position")
    if abs(top - peak['height']) > 150 or off > 600:
        print('  WARNING: check the listed height and coordinates before publishing.')

    out = ROOT / 'public/terrain' / peak['slug']
    shutil.rmtree(out, ignore_errors=True)
    size = count = 0
    b = (peak['lon'] - HALF, peak['lat'] - HALF, peak['lon'] + HALF, peak['lat'] + HALF)
    for z in ZOOMS:
        (x0, y0), (x1, y1) = tile_of(b[3], b[0], z), tile_of(b[1], b[2], z)
        w = 2 * R / 2 ** z
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                h = np.full((256, 256), -9999, 'float32')
                reproject(dem, h, src_transform=tr, src_crs=crs, src_nodata=-9999, dst_nodata=-9999, dst_crs='EPSG:3857',
                          dst_transform=from_bounds(-R + x * w, R - (y + 1) * w, -R + (x + 1) * w, R - y * w, 256, 256),
                          resampling=Resampling.bilinear if z == ZOOMS[-1] else Resampling.average)
                ok = h > -9000
                if not ok.any():
                    continue
                if not ok.all():  # past the edge of the source: carry the nearest heights outward
                    h = fillnodata(h, ok.astype('uint8'), max_search_distance=400)
                    h[h < -9000] = h[ok].min()
                v = np.round((h + 32768) * 4) / 4  # quarter-metre steps keep files small
                rgb = np.dstack([v // 256, v % 256, (v % 1) * 256]).astype('uint8')
                buf = io.BytesIO(); Image.fromarray(rgb).save(buf, 'WEBP', lossless=True, exact=True, method=4)
                p = out / str(z) / str(x) / f'{y}.webp'
                p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(buf.getvalue()); size += p.stat().st_size; count += 1
    r0, r1 = sorted(int((v - tr.f) / tr.e) for v in (peak['lat'] - .12, peak['lat'] + .12))
    c0, c1 = (int((v - tr.c) / tr.a) for v in (peak['lon'] - .12, peak['lon'] + .12))
    view = dem[max(r0, 0):r1, max(c0, 0):c1]; view = view[view > -9000]
    (out / 'terrain.json').write_text(json.dumps({'minzoom': ZOOMS[0], 'maxzoom': ZOOMS[-1], 'bounds': b, 'low': round(float(view.min())), 'high': round(float(view.max()))}))
    print(f'  {count} tiles, {size / 1e6:.1f} MB in {out.relative_to(ROOT)}')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('slugs', nargs='+'); ap.add_argument('--list', action='store_true'); ap.add_argument('--download', action='store_true')
    ap.add_argument('--rebuild', action='store_true')
    ap.add_argument('--source', type=pathlib.Path, default=ROOT / 'terrain-source')
    a = ap.parse_args()
    peaks = {p['slug']: p for p in json.loads((ROOT / 'data/peaks.json').read_text())}
    want = []
    for s in a.slugs:
        if s == 'all':
            want += peaks
        elif s == 'first-release':
            want += [k for k, p in peaks.items() if p['range'] in FIRST]
        elif s in peaks:
            want.append(s)
        else:
            sys.exit(f'No peak called {s} in data/peaks.json')
    want = list(dict.fromkeys(want))
    if not a.list and not a.rebuild:
        want = [s for s in want if not (ROOT / 'public/terrain' / s / 'terrain.json').exists()]
    need = list(dict.fromkeys(n for s in want for n in cells(peaks[s]['lat'], peaks[s]['lon'])))
    if a.list:
        print('\n'.join(f'{BASE}/{n}/{n}.tif' for n in need)); sys.exit()
    if a.download:
        a.source.mkdir(exist_ok=True)
        for k, n in enumerate(need, 1):
            if not any(a.source.glob(n + '*.tif')):
                print(f'[{k}/{len(need)}] downloading {n}.tif', flush=True); fetch(n, a.source / f'{n}.tif')
    for s in want:
        build(peaks[s], a.source)
    print('Done.' if want else 'Nothing to do: every requested peak is already built.')
