"""Restore Tobira-kun's feet on the title screen.

The checked-in title cutout (420x736) was cut flat at y~530, so the legs were
missing from the standing frames. This script draws the legs from
public/mascots/basic.webp behind the door frame, for the poster, the landed
plate and every clipped video frame, then re-encodes the VP9 alpha WebM and the
stacked H.264 clip used by Safari/iOS.

Idempotent guard: run it only on assets that still end at y<=531.
Run from the repository root (needs Pillow, NumPy, FFmpeg).
"""
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image

MEDIA = Path('public/cinematics')
W, H, FPS = 420, 736, 24
CUT = 530          # the flat cut line of the old cutout
BAR_W = 210        # door frame width at the cut line
SRC_TOP, SRC_BAR = 826, 499   # leg sprite top row / frame width in basic.webp
LEG_X0, LEG_X1 = 270, 562
LANDED_W = 276     # width of the landed pose at its lowest bar row (scale reference)


def ffmpeg(*a):
    return ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', *map(str, a)]


def sprite():
    im = Image.open('public/mascots/basic.webp').convert('RGBA')
    arr = np.array(im)
    keep = np.zeros(arr.shape[:2], bool)
    keep[SRC_TOP:, LEG_X0:LEG_X1] = True
    arr[~keep, 3] = 0
    return Image.fromarray(arr).crop((LEG_X0, SRC_TOP, LEG_X1, im.height))


def largest_run(alpha_row):
    xs = np.where(alpha_row > 128)[0]
    if len(xs) == 0:
        return None
    best, s, p = (0, 0), xs[0], xs[0]
    for x in list(xs[1:]) + [10**9]:
        if x != p + 1:
            if p - s > best[1] - best[0]:
                best = (s, p)
            s = x
        p = x
    return best


def bar_run(alpha):
    """Lowest row whose widest run is the door frame (>=100px). Returns (y, (x0, x1)) or None."""
    for y in range(CUT + 6, 400, -1):
        run = largest_run(alpha[y])
        if run is not None and run[1] - run[0] >= 100:
            return y, run
    return None


def add_feet(frame, leg, center=None, width=None):
    """frame: HxWx4 uint8. Returns patched copy or the same frame if not clipped."""
    a = frame[..., 3]
    ys = np.where((a > 128).any(1))[0]
    if len(ys) == 0 or ys.max() < CUT - 4 or ys.max() > CUT + 6:
        return frame   # transition frame, or legs already present (idempotent)
    found = bar_run(a)
    if found is None:       # back view / transition: legs already drawn by the video
        return frame
    by, run = found
    w = run[1] - run[0]
    cx = center if center is not None else (run[0] + run[1]) / 2
    sx = min(1.0, max(0.6, (width if width is not None else w) / LANDED_W)) * BAR_W / SRC_BAR
    sy = sx
    sprite_img = leg.resize((max(1, round(leg.width * sx)), max(1, round(leg.height * sy))), Image.Resampling.LANCZOS)
    x0 = round(cx - (415 - LEG_X0) * sx)
    y0 = by - 5
    canvas = Image.new('RGBA', (W, H))
    canvas.alpha_composite(sprite_img, (max(0, x0), y0), (max(0, -x0), 0))
    # legs behind, original frame on top
    out = Image.alpha_composite(canvas, Image.fromarray(frame))
    return np.array(out)


def main():
    leg = sprite()
    for name in ('title_tobira-poster', 'title_tobira-landed'):
        p = MEDIA / f'{name}.webp'
        fr = np.array(Image.open(p).convert('RGBA'))
        Image.fromarray(add_feet(fr, leg)).save(p, lossless=True)
    raw = subprocess.run(ffmpeg('-c:v', 'libvpx-vp9', '-i', MEDIA / 'title_tobira.webm', '-pix_fmt', 'rgba',
                                '-f', 'rawvideo', '-'), capture_output=True, check=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 4)
    # smooth the horizontal centre so the legs do not jitter
    centers = []
    for f in frames:
        found = bar_run(f[..., 3])
        centers.append((found[1][0] + found[1][1]) / 2 if found else np.nan)
    c = np.array(centers)
    sm = c.copy()
    for i in range(len(c)):
        win = c[max(0, i - 2):i + 3]
        win = win[~np.isnan(win)]
        sm[i] = np.median(win) if len(win) else np.nan
    patched = np.stack([add_feet(f, leg, None if np.isnan(sm[i]) else sm[i]) for i, f in enumerate(frames)])
    raw_path = Path('/tmp/title_tobira_feet.rgba')
    raw_path.write_bytes(patched.tobytes())
    src = ('-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', FPS, '-i', raw_path, '-an')
    subprocess.run(ffmpeg(*src, '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', 27, '-b:v', 0, '-threads', 2,
                          '-row-mt', 1, '-auto-alt-ref', 0, '-lag-in-frames', 0, MEDIA / 'title_tobira.webm'), check=True)
    stack = ffmpeg('-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H * 2}', '-r', FPS, '-i', 'pipe:0', '-an',
                   '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', 19, '-threads', 2, '-movflags', '+faststart',
                   MEDIA / 'title_tobira-sbs.mp4')
    with subprocess.Popen(stack, stdin=subprocess.PIPE) as proc:
        for rgba in patched:
            proc.stdin.write(np.concatenate((rgba[..., :3], np.repeat(rgba[..., 3:], 3, axis=2))).tobytes())
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError('H.264 encode failed')


if __name__ == '__main__':
    main()
