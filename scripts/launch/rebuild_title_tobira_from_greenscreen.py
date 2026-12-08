"""タイトル画面のトビラ君を、足まで写る元動画（グリーンバック）から作り直す（2026-12-08）。

背景: 既存の title_tobira 系の素材は、元動画から切り抜いたときに y=530 で平らに切れていて足が無かった。
      上半身は今の素材（git 09c82e32 のもの＝精緻化済み）をそのまま使い、y>=505 の下半分だけ、
      元動画の「青 − 緑」の差でとびら君（青い体）と背景（緑）を分けて足先まで抜き直す。

使い方（リポジトリ直下で）:
    python3 scripts/launch/rebuild_title_tobira_from_greenscreen.py
要件: python3 + numpy / opencv / Pillow、ffmpeg（libvpx-vp9, libx264）、git（元素材を 09c82e32 から取り出す）
元動画: scripts/launch/source/tobirakun_green_screen.mp4（768x1344・24fps・124コマ）
出力  : public/cinematics/title_tobira.webm / -sbs.mp4 / -poster.webp / -landed.webp（-blink.webp は目だけなので触らない）
"""
from pathlib import Path
import subprocess
import tempfile

import cv2
import numpy as np
from PIL import Image

MEDIA = Path('public/cinematics')
SOURCE = Path('scripts/launch/source/tobirakun_green_screen.mp4')
PRISTINE_COMMIT = '09c82e32'  # 足が切れていた（y=530）元の素材。何度実行しても同じ結果にするため必ずここから始める
W, H, FPS = 420, 736, 24
SW, SH = 768, 1344
SEAM = 505          # これより上は元の素材をそのまま使う
BODY_X = 175        # 体の中心から左右この幅の外は見ない（左右の光のエフェクトを拾わない）


def ffmpeg(*args):
    return ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', *map(str, args)]


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def leg_matte(src):
    """元動画（RGB, 768x1344）から、下半分のとびら君の透明度（0..1）を返す。青−緑の差が大きいほど体。"""
    s = src.astype(np.float32)
    d = s[..., 2] - s[..., 1]
    return np.clip((d + 6) / 42, 0, 1)


def new_alpha(src, old_alpha):
    """old_alpha は 420x736 の元の透明度。戻り値は 420x736 の透明度（0..255）と、前景色（RGB, 420x736）。"""
    c = leg_matte(src)
    ys = int(SEAM / H * SH)
    core = c > 0.5
    core[:ys] = False
    # 体の中心（元の透明度の重心）から離れた所は見ない
    cols = np.where((old_alpha[SEAM - 60:SEAM] > 128).any(0))[0]
    cx = int((cols.min() + cols.max()) / 2 * SW / W) if len(cols) else SW // 2
    core[:, : max(cx - int(BODY_X * SW / W), 0)] = False
    core[:, cx + int(BODY_X * SW / W):] = False
    # 元の透明度（体）とつながっているものだけ残す
    old_big = cv2.resize(old_alpha, (SW, SH), interpolation=cv2.INTER_LINEAR) > 128
    n, lab = cv2.connectedComponents(core.astype(np.uint8), connectivity=8)
    keep = np.zeros_like(core)
    touch = cv2.dilate(old_big.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    for i in range(1, n):
        comp = lab == i
        if (comp & touch).sum() > 40:
            keep |= comp
    # 小さな穴（体の上のキラキラなど）をふさいで、輪郭の中は不透明にする
    cnts, _ = cv2.findContours(keep.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    solid = np.zeros(keep.shape, np.uint8)
    cv2.drawContours(solid, cnts, -1, 1, -1)
    inner = cv2.erode(solid, np.ones((7, 7), np.uint8)) > 0
    near = cv2.dilate(solid, np.ones((5, 5), np.uint8)) > 0
    a = np.where(inner, 1.0, np.where(near, smooth((c - 0.1) / 0.8), 0.0))
    a[:ys] = 0
    # 色: 縁は背景の緑がにじむので、芯の色で置き換える（既存の refine と同じ考え方）
    core_px = (a > 0.9) | ((old_big) & (np.arange(SH)[:, None] >= ys - 80))
    if not core_px.any():
        # きりもみ回転などで、継ぎ目より下に体が無いコマ。足し算するものが無いので何もしない
        return np.zeros((H, W), np.float32), np.zeros((H, W, 3), np.uint8)
    dist, nearest = cv2.distanceTransformWithLabels((~core_px).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    fg = src[core_px][np.maximum(nearest - 1, 0)]
    color = np.where((a > 0.95)[..., None], src, fg).astype(np.uint8)
    a_small = cv2.resize(a.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
    c_small = cv2.resize(color, (W, H), interpolation=cv2.INTER_AREA)
    return a_small, c_small


def rebuild_frame(old, src):
    """old: 420x736 RGBA（切れている元の素材）、src: 768x1344 RGB（元動画）→ 足まで写る 420x736 RGBA"""
    a_leg, rgb_leg = new_alpha(src, old[..., 3])
    out = old.copy()
    rows = np.arange(H)[:, None] >= SEAM
    old_a = old[..., 3].astype(np.float32) / 255
    # y>=SEAM では、元の透明度と新しい透明度の大きい方（体の中の茶色い扉は青くないので元の透明度を残す）
    merged = np.maximum(old_a, a_leg)
    use_new_rgb = rows & (a_leg > old_a - 0.02)
    out[..., :3] = np.where(use_new_rgb[..., None], rgb_leg, old[..., :3])
    out[..., 3] = np.where(rows, merged * 255, old[..., 3]).round().astype(np.uint8)
    # 見えない所の色は 0 にして圧縮を軽くする（既存の refine と同じ）
    visible = (out[..., 3] > 0).astype(np.uint8)
    dist = cv2.distanceTransform(1 - visible, cv2.DIST_L2, 5)
    out[..., :3][dist > 5] = 0
    return out


def main():
    cv2.setNumThreads(1)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        pristine = tmp / 'pristine.webm'
        pristine.write_bytes(subprocess.run(['git', 'show', f'{PRISTINE_COMMIT}:public/cinematics/title_tobira.webm'], check=True, capture_output=True).stdout)
        old_raw = subprocess.run(ffmpeg('-c:v', 'libvpx-vp9', '-i', pristine, '-pix_fmt', 'rgba', '-f', 'rawvideo', '-'), check=True, capture_output=True).stdout
        old = np.frombuffer(old_raw, np.uint8).reshape(-1, H, W, 4)
        src_path = tmp / 'src.rgb'
        subprocess.run(ffmpeg('-i', SOURCE, '-an', '-pix_fmt', 'rgb24', '-f', 'rawvideo', src_path), check=True)
        src = np.memmap(src_path, dtype='uint8', mode='r').reshape(-1, SH, SW, 3)
        assert len(old) == len(src), (len(old), len(src))
        frames = np.stack([rebuild_frame(old[i], np.array(src[i])) for i in range(len(old))])
        Image.fromarray(frames[0]).save(MEDIA / 'title_tobira-poster.webp', lossless=True)
        Image.fromarray(frames[-1]).save(MEDIA / 'title_tobira-landed.webp', lossless=True)
        raw = tmp / 'title.rgba'
        raw.write_bytes(frames.tobytes())
        inp = ('-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', FPS, '-i', raw, '-an')
        subprocess.run(ffmpeg(*inp, '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', 28, '-b:v', 0, '-threads', 2,
                              '-row-mt', 1, '-auto-alt-ref', 0, '-lag-in-frames', 0, MEDIA / 'title_tobira.webm'), check=True)
        stack = ffmpeg('-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H * 2}', '-r', FPS, '-i', 'pipe:0', '-an',
                       '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', 20, '-threads', 2, '-movflags', '+faststart',
                       MEDIA / 'title_tobira-sbs.mp4')
        with subprocess.Popen(stack, stdin=subprocess.PIPE) as proc:
            for rgba in frames:
                proc.stdin.write(np.concatenate((rgba[..., :3], np.repeat(rgba[..., 3:], 3, axis=2))).tobytes())
            proc.stdin.close()
            if proc.wait():
                raise RuntimeError('H.264 encode failed')
    for f in ('title_tobira.webm', 'title_tobira-sbs.mp4', 'title_tobira-poster.webp', 'title_tobira-landed.webp'):
        print(f, (MEDIA / f).stat().st_size)


if __name__ == '__main__':
    main()
