#!/usr/bin/env python3
"""Draws the globe's map (travel/assets/globe-day-2*.webp, globe-lights-2*.webp and the close-up squares in travel/assets/map/)
from NASA's originals. Run once; the site never needs it.

It is a map made from photographs, not a photograph: one clean shore, still seas without the sea floor, broad areas of colour, and hills
shaded from measured heights. Vegetation grain, snow speckle, town and road texture, small lakes and specks at sea are left out on purpose.

Sources, all freely reusable with credit to NASA:
  colour  Blue Marble: Next Generation with topography and bathymetry, July 2004, 500 m (NASA Earth Observatory)
          assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/july/
          world.topo.bathy.200407.3x21600x21600.{A..D}{1,2}.jpg      saved as day-A1.jpg ...
  relief  ASTER GDEM greyscale shaded relief (a product of METI and NASA), from NASA GIBS, layer ASTER_GDEM_Greyscale_Shaded_Relief.
          Its water is one flat grey, which also gives the shore.   128 pieces of 22.5 degrees, 2048 px, saved as rel-0-0.png ...
  lights  Black Marble 2016 (Suomi NPP VIIRS), 500 m, from NASA GIBS, layer VIIRS_Black_Marble, same pieces, lit-0-0.png ...
  lakes   Natural Earth 1:10m lakes and land (public domain), in a folder ne/

Every square is 1024 px with 4 px of its neighbours round it, in three sets: 16,384 and 32,768 px round the equator, and for the closest look
65,536 px, only within a screen of a place on the site's list. The photographs themselves have 86,400: there is nothing finer to be had from them.

usage: globe_tiles.py new SRC; day SRC A1 (and the other seven); rel SRC; sea SRC; draw SRC WORKER WORKERS; lit SRC; small SRC; bay SRC;
       fetch SRC WORKER WORKERS; near SRC OUT WORKER WORKERS;
       cut SRC OUT d|l WORKER WORKERS; list OUT JS
"""
import io, json, os, re, sys, time, urllib.request
import cv2
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
W, H, T, G = 32768, 16384, 1024, 4
ASSETS = os.path.join(os.path.dirname(__file__), '../travel/assets/')

def stage_day(src, n):
    big = np.lib.format.open_memmap(f'{src}/day32.npy', 'r+')
    c, r = 'ABCD'.index(n[0]), int(n[1]) - 1
    im = Image.open(f'{src}/day-{n}.jpg').convert('RGB')
    for k in range(8):  # in strips, to keep the memory down; box= lets neighbouring rows count at the joins
        s = 21600 / 8
        big[r*8192 + k*1024:r*8192 + (k+1)*1024, c*8192:(c+1)*8192] = np.asarray(im.resize((8192, 1024), Image.LANCZOS, box=(0, k*s, 21600, (k+1)*s), reducing_gap=None))
    big.flush()

def stage_rel(src):  # the relief in one piece, and from it where the water is
    import shapefile
    rel = np.lib.format.open_memmap(f'{src}/rel32.npy', 'w+', np.uint8, (H, W))
    for y in range(8):
        for x in range(16): rel[y*2048:(y+1)*2048, x*2048:(x+1)*2048] = np.asarray(Image.open(f'{src}/rel-{x}-{y}.png'))
    def shapes(name, least):
        m = np.zeros((H, W), np.uint8)
        for q in shapefile.Reader(f'{src}/ne/{name}.shp').iterShapes():
            pts = (np.array(q.points)*[1, -1] + [180, 90])*(W/360)
            if least and cv2.contourArea(pts[:q.parts[1] if len(q.parts) > 1 else None].astype(np.float32)) < least: continue
            cv2.fillPoly(m, [np.round(p*16).astype(np.int32) for p in np.split(pts, q.parts[1:])], 1, shift=4)
        return m
    land = shapes('ne_10m_land', 0); lake = shapes('ne_10m_lakes', 170)
    grey = ((rel >= 81) & (rel <= 96)).astype(np.uint8)*255  # the flat grey, and the noise saving left in it
    wet = cv2.GaussianBlur(grey, (0, 0), 1.5) > 127
    m = (~wet).astype(np.uint8); hole = rel < 4; m[hole] = land[hole]
    d = W/360  # where a square degree has few heights or none, the shore is Natural Earth's; so is all of Antarctica
    for y in range(180):
        for x in range(360):
            t = np.s_[round(y*d):round((y+1)*d), round(x*d):round((x+1)*d)]
            if y >= 150 or (land[t].mean() > .01 and (wet[t] & (land[t] > 0)).sum() > .2*land[t].sum()): m[t] = land[t]
    m[cv2.erode(land, np.ones((25, 25), np.uint8)) > 0] = 1; m[int(173/180*H):] = 1
    m[lake > 0] = 0; np.save(f'{src}/inland.npy', land)
    for v, n in ((1, 14), (0, 170)):  # specks of land, and ponds
        c, l, st, _ = cv2.connectedComponentsWithStats((m == v).astype(np.uint8), connectivity=4)
        small = st[:, 4] < n; small[0] = False; m[small[l]] = 1 - v
    np.save(f'{src}/land32.npy', m)

def stage_sea(src):  # the sea's colour, so broad that nothing of the sea floor is left in it
    day = np.load(f'{src}/day32.npy', mmap_mode='r'); m = np.load(f'{src}/land32.npy', mmap_mode='r'); dryland = np.load(f'{src}/inland.npy', mmap_mode='r'); f = 16
    c = np.zeros((H//f, W//f, 3), np.float32); k = np.zeros((H//f, W//f), np.float32)
    for y in range(0, H, 1024):
        o = cv2.erode(1 - np.asarray(m[y:y+1024]), np.ones((9, 9), np.uint8)).astype(np.float32); size = (W//f, 1024//f)
        d = np.asarray(day[y:y+1024]).astype(np.float32); o *= (d[..., 0] < 120)*(1 - dryland[y:y+1024])  # not sea ice, nor lakes
        k[y//f:(y+1024)//f] = cv2.resize(o, size, interpolation=cv2.INTER_AREA); c[y//f:(y+1024)//f] = cv2.resize(d*o[..., None], size, interpolation=cv2.INTER_AREA)
    p = 200; c = np.pad(c, ((p, p), (0, 0), (0, 0)), 'edge'); c = np.pad(c, ((0, 0), (p, p), (0, 0)), 'wrap'); k = np.pad(np.pad(k, ((p, p), (0, 0)), 'edge'), ((0, 0), (p, p)), 'wrap')
    out = np.zeros_like(c); done = np.zeros_like(k)
    for sg in (24, 70):
        g = cv2.GaussianBlur(k, (0, 0), sg); v = cv2.GaussianBlur(c, (0, 0), sg)/np.maximum(g, 1e-4)[..., None]; t = np.clip(g/.12, 0, 1)*(1 - done); out += v*t[..., None]; done += t
    out += np.array([17, 45, 95], np.float32)*(1 - done)[..., None]
    out = .3*out + .7*np.array([14, 39, 85], np.float32)  # and the deeps only a shade darker than the shallows
    np.save(f'{src}/sea.npy', cv2.GaussianBlur(out, (0, 0), 6)[p:-p, p:-p])

def blur(a, s): return cv2.GaussianBlur(a, (0, 0), s)

def draw(src, me, of):
    day = np.load(f'{src}/day32.npy', mmap_mode='r'); rel = np.load(f'{src}/rel32.npy', mmap_mode='r'); land = np.load(f'{src}/land32.npy', mmap_mode='r'); sea = np.load(f'{src}/sea.npy')
    out = np.lib.format.open_memmap(f'{src}/map32.npy', 'r+'); T2, P = 2048, 128
    for i in range(me, 128, of):
        y, x = divmod(i, 16); d = np.array(window(day, x, y, T2, P)).astype(np.float32); r = np.array(window(rel, x, y, T2, P)); m = np.array(window(land, x, y, T2, P)); n = m.shape[0]
        # colour: only from ground that is certainly dry, then in broad areas with firm edges
        lum = d @ np.array([.3, .6, .1], np.float32); R, G_, B = d[..., 0], d[..., 1], d[..., 2]
        bad = ((lum < 30) & (B > G_*.8)) | ((B > R*1.1) & (B > G_*.98) & (lum < 150))
        dry = ((cv2.erode(m, np.ones((3, 3), np.uint8)) > 0) & (cv2.dilate(bad.astype(np.uint8), np.ones((3, 3), np.uint8)) == 0)).astype(np.float32)
        q = (n//2, n//2); w = cv2.resize(dry, q, interpolation=cv2.INTER_AREA); cw = cv2.resize(d*dry[..., None], q, interpolation=cv2.INTER_AREA)
        c = cw/np.maximum(w, 1e-3)[..., None]; k1, k2 = blur(w, 3), blur(w, 14)
        f1, f2 = blur(cw, 3)/np.maximum(k1, 1e-4)[..., None], blur(cw, 14)/np.maximum(k2, 1e-4)[..., None]
        fill = np.where((k1 > .05)[..., None], f1, np.where((k2 > .002)[..., None], f2, cv2.resize(d, q, interpolation=cv2.INTER_AREA)))
        c = np.clip(np.where((w > .6)[..., None], c, fill), 0, 255).astype(np.uint8)
        for k in (5, 9, 9): c = cv2.medianBlur(c, k)
        c = cv2.bilateralFilter(c, 9, 22, 4); c = blur(cv2.resize(c.astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC), 1.1)
        # hills: two breadths of the measured relief, away from the water
        flat = ((r >= 81) & (r <= 96)).astype(np.float32); rw = cv2.erode(m, np.ones((3, 3), np.uint8)).astype(np.float32)*(1 - flat*(blur(flat, 1.5) > .12))*(r > 3)
        dv = (r.astype(np.float32) - 143.5)/143.5*rw; a, b = [blur(dv, v)/np.maximum(blur(rw, v), .35) for v in (1.7, 5)]
        ice = np.clip((blur(c, 6).min(2) - 95)/70, 0, 1)*(.8 if y < 7 else 1); a *= 1 - ice; b *= 1 - ice*(.75 if y < 7 else 1)  # on ice the heights are mostly noise
        c *= np.clip(1 + 1.7*a + 2.4*b, .45, 1.5)[..., None]
        yy = (np.arange(y*T2 - P, (y+1)*T2 + P) + .5)/16 - .5; xx = (np.arange(x*T2 - P, (x+1)*T2 + P) + .5)/16 - .5
        s = cv2.remap(np.pad(sea, ((0, 0), (16, 16), (0, 0)), 'wrap'), np.tile((xx + 16).astype(np.float32), (n, 1)), np.tile(yy.astype(np.float32)[:, None], (1, n)), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        al = blur(m.astype(np.float32), .75)[..., None]; o = np.clip((c*al + s*(1 - al))*1.04 + .5, 0, 255).astype(np.uint8)
        out[y*T2:(y+1)*T2, x*T2:(x+1)*T2] = o[P:-P, P:-P]
    out.flush()

def stage_lit(src):  # the lamps without the blue ground under them, and towns as calm pools of light, not streets
    big = np.lib.format.open_memmap(f'{src}/lit32.npy', 'w+', np.uint8, (H, W))
    strip = lambda y: np.concatenate([np.asarray(Image.open(f'{src}/lit-{x}-{y}.png').convert('RGB')) for x in range(16)], 1)
    up, now = None, strip(0)
    for y in range(8):  # each strip with the edges of the ones above and below it, so that no join shows
        down = strip(y+1) if y < 7 else None; row = np.concatenate([(up if up is not None else now[:1].repeat(64, 0))[-64:], now, (down if down is not None else now[-1:].repeat(64, 0))[:64]]).astype(np.float32)
        v = np.clip((row[..., 0] - .55*np.minimum(row[..., 2], 60) - 5)*1.17, 0, 255); v = np.pad(v, ((0, 0), (64, 64)), 'wrap')
        near, mid, far = blur(v, 2.4), blur(v, 6), blur(v, 13); gate = np.clip((mid - 9)/26, 0, 1); v = np.clip(.55*near + .3*mid + .45*far - 7, 0, None)*gate*gate*(3 - 2*gate); v = 225*(1 - np.exp(-v/150))
        big[y*2048:(y+1)*2048] = np.clip(v[64:-64, 64:-64], 0, 255).astype(np.uint8); up, now = now, down
    big.flush()

def bay(src):  # the close-up of the Pearl River Delta in "Thirteen Hours": 112.4-115.2 E, 21.2-24 N, relief and lights fetched for just that box
    n = 1400; r = np.asarray(Image.open(f'{src}/bay-rel.png').convert('L')); big = np.load(f'{src}/map32.npy', mmap_mode='r'); land = np.load(f'{src}/land32.npy', mmap_mode='r'); k = W/360
    y0, y1, x0, x1 = int(66*k) - 40, int(68.8*k) + 40, int(292.4*k) - 40, int(295.2*k) + 40
    c = np.asarray(big[y0:y1, x0:x1]).astype(np.float32); w = cv2.erode(np.asarray(land[y0:y1, x0:x1]), np.ones((3, 3), np.uint8)).astype(np.float32)
    n0, n1 = blur(w, 4), blur(w, 40); c = np.where((n0 > .03)[..., None], blur(c*w[..., None], 4)/np.maximum(n0, 1e-3)[..., None], blur(c*w[..., None], 40)/np.maximum(n1, 1e-4)[..., None]); g = lambda a, b, v: ((np.arange(n) + .5)*2.8/n*k + a*k - b - .5).astype(np.float32)
    c = cv2.remap(c, np.tile(g(292.4, x0, 0), (n, 1)), np.tile(g(66, y0, 0)[:, None], (1, n)), cv2.INTER_CUBIC)
    flat = ((r >= 81) & (r <= 96)).astype(np.uint8); m = (blur(flat.astype(np.float32), 3) < .5).astype(np.uint8)
    for v, least in ((1, 90), (0, 2500)):
        _, l, st, _ = cv2.connectedComponentsWithStats((m == v).astype(np.uint8), connectivity=4); tiny = st[:, 4] < least; tiny[0] = False; m[tiny[l]] = 1 - v
    rw = cv2.erode(m, np.ones((5, 5), np.uint8))*(1 - flat).astype(np.float32); dv = (r - 143.5)/143.5*rw; a, b = [blur(dv.astype(np.float32), v)/np.maximum(blur(rw, v), .35) for v in (5, 14)]
    half = lambda z: cv2.resize(z.astype(np.float32), (n, n), interpolation=cv2.INTER_AREA)
    c *= np.clip(1 + 1.5*half(a) + 2*half(b), .5, 1.5)[..., None]; al = half(blur(m.astype(np.float32), 1.2))[..., None]
    Image.fromarray(np.clip(c*al + np.array([24, 72, 138], np.float32)*(1 - al), 0, 255).astype(np.uint8)).save(ASSETS + 'globe-bayday-2.webp', quality=84, method=6)
    q = np.asarray(Image.open(f'{src}/bay-lit.png').convert('RGB')).astype(np.float32); v = np.clip((q[..., 0] - .55*np.minimum(q[..., 2], 60) - 5)*1.17, 0, 255)
    v = .45*blur(v, 5) + .55*blur(v, 26); v = 118*np.clip((v - 14)/225, 0, 1)**2.2*(.25 + .75*al[..., 0]); Image.fromarray(np.clip(v, 0, 255).astype(np.uint8)).save(ASSETS + 'globe-baylights-2.webp', quality=74, method=6)

def small(src):  # the light maps of the whole earth, for the first look
    big = np.load(f'{src}/map32.npy', mmap_mode='r'); a = np.concatenate([cv2.resize(np.asarray(big[k:k+2048]), (W//4, 512), interpolation=cv2.INTER_AREA) for k in range(0, H, 2048)])
    im = Image.fromarray(a)
    im.resize((5400, 2700), Image.LANCZOS).save(ASSETS + 'globe-day-2.webp', quality=84, method=6); im.resize((4096, 2048), Image.LANCZOS).save(ASSETS + 'globe-day-2-small.webp', quality=82, method=6)
    lit = np.load(f'{src}/lit32.npy', mmap_mode='r'); a = np.concatenate([cv2.resize(np.asarray(lit[k:k+2048]), (W//8, 256), interpolation=cv2.INTER_AREA) for k in range(0, H, 2048)])
    im = Image.fromarray(a); im.save(ASSETS + 'globe-lights-2.webp', quality=74, method=6); im.reduce(2).save(ASSETS + 'globe-lights-2-small.webp', quality=74, method=6)

def window(a, x, y, s, g):  # a square and its border, round the date line and stopped at the poles
    ys = np.clip(np.arange(y*s - g, (y+1)*s + g), 0, a.shape[0]-1); xs = np.arange(x*s - g, (x+1)*s + g) % a.shape[1]
    return a[ys[0]:ys[-1]+1][:, xs][ys - ys[0]]

def cut(src, out, kind, me, of):
    big = np.load(f'{src}/{"map" if kind == "d" else "lit"}32.npy', mmap_mode='r'); size = (T + 2*G,)*2
    base = Image.open(ASSETS + ('globe-day-2.webp' if kind == 'd' else 'globe-lights-2.webp')).convert('RGB' if kind == 'd' else 'L')
    for n in (16, 32) if kind == 'd' else (16,):  # pools of light need no second set; the page reads them from map/n16/, l16/ being an older cut
        os.makedirs(f'{out}/{kind}{n}', exist_ok=True); f = 32//n
        for i in range(me, n*n//2, of):
            y, x = divmod(i, n); a = np.array(window(big, x, y, T*f, G*f))
            if f > 1: a = np.asarray(Image.fromarray(a).reduce(f))
            if f > 1 or kind == 'l':
                bw, bh = base.size; g = G*bw/n/T; box = (max(0, x/n*bw - g), max(0, y/n*2*bh - g), min(bw, (x+1)/n*bw + g), min(bh, (y+1)/n*2*bh + g))
                coarse = np.asarray(base.resize(size, Image.BICUBIC, box=box))
            else:  # against the coarser set, which is what would show instead
                w = np.array(window(big, x//2, y//2, 2048, 8)); w = Image.fromarray(w).reduce(2); ox, oy = (x % 2)*512, (y % 2)*512
                coarse = np.asarray(w.resize(size, Image.BICUBIC, box=(4 + ox - 2, 4 + oy - 2, 4 + ox + 514, 4 + oy + 514)))
            diff = np.abs(a.astype(np.float32) - coarse)
            if np.percentile(diff, 99.7) < (6 if kind == 'l' else 7 if n == 16 else 3.2): continue  # open sea, plains or darkness: the lighter picture already says it all
            Image.fromarray(a).save(f'{out}/{kind}{n}/{x}-{y}.webp', quality=84 if kind == 'd' else 70, method=5)

def beside():  # the finest squares: those a large screen could show with one of the places in the middle
    page = open(os.path.join(os.path.dirname(__file__), '../travel/index.html')).read(); n = 64; d = 360/n; out = set()
    for a, b in re.findall(r'data-(?:at|end|stop)="(-?[\d.]+),(-?[\d.]+)', page):
        a, b = float(a), float(b); up, along = 3.3, 5.8/np.cos(np.radians(a))
        for y in range(int((90 - a - up)/d), int((90 - a + up)/d) + 1):
            for x in range(int((b + 180 - along)//d), int((b + 180 + along)//d) + 1): out.add((x % n, y))
    return sorted(out, key=lambda q: (q[1], q[0]))

NEAR_W, NEAR_P = 65536, 192

def fetch(src, me, of):  # relief and lights for those squares and what is round them, at 65,536 px round
    os.makedirs(f'{src}/near', exist_ok=True); d = 360/NEAR_W
    for x, y in beside()[me::of]:
        w = x*T*d - 180 - NEAR_P*d; n = 90 - y*T*d + NEAR_P*d; s = T + 2*NEAR_P
        for name, layer in (('rel', 'ASTER_GDEM_Greyscale_Shaded_Relief'), ('lit', 'VIIRS_Black_Marble')):
            f = f'{src}/near/{name}-{x}-{y}.png'
            if os.path.exists(f): continue
            u = ('https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&STYLES=&CRS=EPSG:4326&FORMAT=image/png'
                 f'&WIDTH={s}&HEIGHT={s}&BBOX={n - s*d:.6f},{w:.6f},{n:.6f},{w + s*d:.6f}&LAYERS={layer}')
            for go in range(5):
                try:
                    b = urllib.request.urlopen(u, timeout=60).read(); Image.open(io.BytesIO(b)).load(); open(f, 'wb').write(b); break
                except Exception as e:
                    if go == 4: raise
                    time.sleep(2**go)

def near(src, out, me, of):  # the same map as draw() and stage_lit(), with the shore, the hills and the lamps at twice the fineness
    big = np.load(f'{src}/map32.npy', mmap_mode='r'); sea = np.load(f'{src}/sea.npy'); land32 = np.load(f'{src}/land32.npy', mmap_mode='r'); inland = np.load(f'{src}/inland.npy', mmap_mode='r')
    lit32 = np.load(f'{src}/lit32.npy', mmap_mode='r'); day = {}; P = NEAR_P; n = T + 2*P; k3 = np.ones((3, 3), np.uint8); keep = np.s_[P - G:P + T + G]
    for kind in 'dl': os.makedirs(f'{out}/{kind}64', exist_ok=True)
    def photo(x, y):  # from the 86,400 px photographs, one sheet of 21,600 at a time
        s = NEAR_W//4; o = np.zeros((n, n, 3), np.float32); X0, Y0 = x*T - P, y*T - P
        for r in (0, 1):
            for c in range(-1, 5):
                a, b = max(X0, c*s), min(X0 + n, (c+1)*s); t, u = max(Y0, r*s), min(Y0 + n, (r+1)*s)
                if a >= b or t >= u: continue
                key = 'ABCD'[c % 4] + str(r + 1)
                if key not in day: day.clear(); day[key] = Image.open(f'{src}/day-{key}.jpg').convert('RGB')
                q = 21600/s; o[t-Y0:u-Y0, a-X0:b-X0] = np.asarray(day[key].resize((b-a, u-t), Image.LANCZOS, box=((a-c*s)*q, (t-r*s)*q, (b-c*s)*q, (u-r*s)*q)))
        return o
    def twice(a, x, y, how=cv2.INTER_CUBIC):  # a piece of one of the 32,768 px sheets, enlarged to lie under this one
        w = np.array(window(a, x, y, T//2, P//2 + 4)); return cv2.resize(w, (n + 16, n + 16), interpolation=how)[8:-8, 8:-8]
    def save(kind, a, x, y):
        a = np.clip(a[keep, keep] if a.ndim == 2 else a[keep, keep], 0, 255).astype(np.uint8); Image.fromarray(a).save(f'{out}/{kind}64/{x}-{y}.webp', quality=80 if kind == 'd' else 72, method=5)
    for x, y in beside()[me::of]:
        r = np.asarray(Image.open(f'{src}/near/rel-{x}-{y}.png').convert('L')); m32 = twice(land32, x, y, cv2.INTER_LINEAR); in32 = twice(inland, x, y, cv2.INTER_NEAREST)
        grey = ((r >= 81) & (r <= 96)).astype(np.uint8)*255; wet = blur(grey, 1.5) > 127; m = (~wet).astype(np.uint8); hole = r < 4; m[hole] = m32[hole]
        m[(cv2.erode(in32, np.ones((41, 41), np.uint8)) > 0) & (m32 > 0)] = 1
        for v, least in ((1, 6), (0, 680)):
            _, l, st, _ = cv2.connectedComponentsWithStats((m == v).astype(np.uint8), connectivity=4); tiny = st[:, 4] < least; tiny[0] = False; m[tiny[l]] = 1 - v
        old = twice(big, x, y).astype(np.float32)
        if m.any():
            d = photo(x, y); lum = d @ np.array([.3, .6, .1], np.float32); R, G_, B = d[..., 0], d[..., 1], d[..., 2]
            bad = ((lum < 30) & (B > G_*.8)) | ((B > R*1.1) & (B > G_*.98) & (lum < 150))
            dry = ((cv2.erode(m, k3) > 0) & (cv2.dilate(bad.astype(np.uint8), k3) == 0)).astype(np.float32)
            q = (n//2, n//2); w = cv2.resize(dry, q, interpolation=cv2.INTER_AREA); cw = cv2.resize(d*dry[..., None], q, interpolation=cv2.INTER_AREA)
            c = cw/np.maximum(w, 1e-3)[..., None]; k1, k2 = blur(w, 4), blur(w, 24); f1, f2 = blur(cw, 4)/np.maximum(k1, 1e-4)[..., None], blur(cw, 24)/np.maximum(k2, 1e-4)[..., None]
            fill = np.where((k1 > .03)[..., None], f1, np.where((k2 > .002)[..., None], f2, cv2.resize(old, q, interpolation=cv2.INTER_AREA)))
            c = np.clip(np.where((w > .6)[..., None], c, fill), 0, 255).astype(np.uint8)
            for v in (5, 9, 9): c = cv2.medianBlur(c, v)
            c = cv2.bilateralFilter(c, 9, 22, 4); c = blur(cv2.resize(c.astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC), 1.4)
            flat = ((r >= 81) & (r <= 96)).astype(np.float32); rw = cv2.erode(m, k3).astype(np.float32)*(1 - flat*(blur(flat, 1.5) > .12))*(r > 3)
            dv = (r.astype(np.float32) - 143.5)/143.5*rw; e, a, b = [blur(dv, v)/np.maximum(blur(rw, v), .35) for v in (1.5, 3.4, 10)]
            ice = np.clip((blur(c, 12).min(2) - 95)/70, 0, 1)*.8; e *= 1 - ice; a *= 1 - ice; b *= 1 - ice*.75
            c *= np.clip(1 + .75*e + 1.2*a + 2.4*b, .45, 1.5)[..., None]
        else: c = old
        yy = ((np.arange(n) + y*T - P + .5)/32 - .5).astype(np.float32); xx = ((np.arange(n) + x*T - P + .5)/32 - .5 + 16).astype(np.float32)
        s = cv2.remap(np.pad(sea, ((0, 0), (16, 16), (0, 0)), 'wrap'), np.tile(xx, (n, 1)), np.tile(yy[:, None], (1, n)), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        al = blur(m.astype(np.float32), .9)[..., None]; o = (c*al + s*(1 - al))*1.04 + .5
        if np.percentile(np.abs(o - old)[keep, keep], 99.7) >= 3.2: save('d', o, x, y)
        row = np.asarray(Image.open(f'{src}/near/lit-{x}-{y}.png').convert('RGB')).astype(np.float32); v = np.clip((row[..., 0] - .55*np.minimum(row[..., 2], 60) - 5)*1.17, 0, 255)
        core, by, mid, far = blur(v, 1.3), blur(v, 4), blur(v, 9), blur(v, 24); gate = np.clip((mid - 7)/26, 0, 1); v = np.clip(.5*core + .3*by + .2*mid + .3*far - 9, 0, None)*gate*gate*(3 - 2*gate); v = 225*(1 - np.exp(-v/150))
        if np.percentile(np.abs(v - twice(lit32, x, y))[keep, keep], 99.7) >= 6 or v[keep, keep].max() > 30: save('l', v, x, y)

def listing(out, js):
    d = {}
    for k in ('d16', 'd32', 'd64', 'l16', 'l64'):
        n = int(k[1:]); bits = ''.join('1' if os.path.exists(f'{out}/{k}/{i % n}-{i//n}.webp') else '0' for i in range(n*n//2))
        d[k] = f'{int(bits, 2):0{n*n//8}x}'
    open(js, 'w').write('// Which close-up squares there are (see tools/globe_tiles.py). One bit each, west to east and north to south.\nexport default ' + json.dumps(d) + ';\n')

if __name__ == '__main__':
    a = sys.argv; job, src = a[1], a[2]
    if job == 'new':
        for f in ('day32', 'map32'): np.lib.format.open_memmap(f'{src}/{f}.npy', 'w+', np.uint8, (H, W, 3)).flush()
    elif job == 'day': stage_day(src, a[3])
    elif job == 'draw': draw(src, int(a[3]), int(a[4]))
    elif job == 'cut': cut(src, a[3], a[4], int(a[5]), int(a[6]))
    elif job == 'fetch': fetch(src, int(a[3]), int(a[4]))
    elif job == 'near': near(src, a[3], int(a[4]), int(a[5]))
    elif job == 'list': listing(src, a[3])
    else: {'rel': stage_rel, 'sea': stage_sea, 'lit': stage_lit, 'small': small, 'bay': bay}[job](src)
