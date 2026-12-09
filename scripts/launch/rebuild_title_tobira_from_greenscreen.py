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


# ---- 輪郭の仕上げ（2026-12-08・細部の切り抜き改善） --------------------------------------------
# rebuild_frame の結果に対して、元動画（768x1344）の高解像度のまま輪郭を引き直す:
#  - 背景色（緑）からの距離で透明度を決める → ヘッドホン・消しゴム・ドアノブなど「青くない部分」の欠けを埋める
#  - 輪郭線で囲まれた中の小さな穴や、ドアノブ周りの黒フチの切れ目をふさぐ（背景色の所は穴のまま残す）
#  - 縁の色は背景の緑を引き算して戻す（緑や白いフチが残らないように）
#  - 体から遠い所（キラキラ・光の粒）は拾わない
CLOSE = 4      # 輪郭の切れ目をふさぐ幅(px, 元動画の解像度)
HOLE_D = 22    # 穴をふさぐとき、背景色にこれ以上近い所は透明のまま残す
SHRINK = 0.2   # 縁を少し内側へ（緑や白のフチ取り）
WIDE_GROW = 36  # 体より下で、元の素材の透明度の外へ色から取り戻す幅(px)
WIDE_Y0 = 430   # これより下（元動画 y）だけ広げる。頭まわりはキラキラが飛ぶので広げない
SMOOTH_SIGMA = 1.3  # 輪郭スムージングのぼかし幅(px, 元動画の解像度)
SMOOTH_GAIN = 2.6   # ぼかしたあとの立ち上げの強さ（大きいほどくっきり）
OUT_D = 14     # 元の体から離れた所を拾うときのしきい値（高いほど慎重）

BG = np.array([55., -8.])  # 背景（グリーンバック）の (緑−赤, 青−緑)
def dist_bg(s):
    gr=s[...,1]-s[...,0]; bgc=s[...,2]-s[...,1]
    return np.sqrt((gr-BG[0])**2+(bgc-BG[1])**2)
# ---- ジャンプ中のキラキラの端を消す（2026-12-09） ------------------------------------------------
# ジャンプ（44〜90コマ付近）では頭のまわりに金色の星・光の粒が飛ぶ。星の端が体にくっついたまま残ると、
# 切り抜きの縁に金色の欠片が出る。形では体と区別できないので「色」で見分ける:
#   星・光の粒 = 黄みがかったクリーム色〜金色で赤≒緑（顔の肌色は赤が緑より30以上強い／ヘッドホンは灰色）
#   → その色の塊（と、そのにじみ）だけを透明にし、細く残った首（茎）は細い飛び出しとして削る。
SPARK_Y1 = 430     # 頭まわり（元動画 y がこれより上）だけを見る。ペンシル・三角定規・ドアノブは下にある
SPARK_GROW = 4     # 星のにじみ分だけ広げて消す(px)
STALK_OPEN = 8     # これより細い飛び出し（星の茎・緑のにじみの欠片）を削る半径(px)


def spark_color(s):
    r, g, b = s[..., 0], s[..., 1], s[..., 2]
    gold = (r - g < 24) & (g - b > 10) & (r - b > 24) & (g > 90) & (r > 120)
    return gold


def strip_sparkles(a, s):
    """a: 元動画の解像度の透明度(0..1)、s: 元動画 RGB(float) → キラキラの欠片を消した透明度"""
    k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n + 1, 2 * n + 1))
    zone = np.zeros(a.shape, bool); zone[:SPARK_Y1] = True
    sp = spark_color(s) & zone & (a > 0.02)
    sp = cv2.morphologyEx(sp.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0
    n, lb, st, _ = cv2.connectedComponentsWithStats(sp.astype(np.uint8), connectivity=8)
    big = np.zeros(a.shape, np.uint8)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= 10:
            big[lb == i] = 1
    kill = cv2.dilate(big, k(SPARK_GROW)) > 0
    r, g, b = s[..., 0], s[..., 1], s[..., 2]
    grayish = (np.abs(r - b) < 16) & (np.abs(r - g) < 12) & (b > 110)   # ヘッドホン（灰色）は守る
    kill &= ~grayish
    # 背景の緑がにじんだだけの縁（緑−赤が大きく、青が緑より強くない）も透明にする
    teal = (g - r > 22) & (b - g < 12) & (g > 60)
    kill |= teal
    out = np.where(kill & zone, 0, a).astype(np.float32)
    # 星を消したあとに残る細い茎・欠片を削る（体の太い部分は残る）
    bm = (out > 0.3).astype(np.uint8)
    body = cv2.dilate(cv2.morphologyEx(bm, cv2.MORPH_OPEN, k(STALK_OPEN)), k(1)) > 0
    thin = (bm > 0) & ~body & zone
    thin = cv2.dilate(thin.astype(np.uint8), k(1)) > 0
    # ヘッドバンド（白〜灰色の細い帯）は細くても本物なので、削る対象から外す
    band = cv2.morphologyEx(grayish.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    band = cv2.dilate(band.astype(np.uint8), k(1)) > 0
    band &= ~(cv2.dilate(spark_color(s).astype(np.uint8), k(2)) > 0)   # 金色の欠片は守らない
    thin &= ~band
    return np.where(thin & ~(out > 0.999), 0, np.where(thin & ~body, 0, out)).astype(np.float32)


def refine_edges(frame, src, grow=5, core_px=3):
    """frame: 420x736 RGBA（rebuild_frame の結果）、src: 768x1344 RGB → 輪郭を引き直した 420x736 RGBA"""
    s=src.astype(np.float32)
    old=cv2.resize(frame[...,3].astype(np.float32)/255,(SW,SH),interpolation=cv2.INTER_LINEAR)
    d=dist_bg(s)
    k=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1))
    core=cv2.erode((old>0.95).astype(np.uint8),k(core_px))>0
    allowed=cv2.dilate((old>0.04).astype(np.uint8),k(grow))>0
    # 体より下（手・消しゴム・足まわり）は、元の素材の透明度が欠けていた所（白い消しゴムの面など）を
    # 色の距離から取り戻せるよう、広めに許す。体とつながっていないものは下の「つながり判定」で落ちる。
    wide=cv2.dilate((old>0.04).astype(np.uint8),k(WIDE_GROW))>0
    wide[:WIDE_Y0]=False
    # 広げた所で取り戻すのは「白・灰色（消しゴムの面）」「赤橙（消しゴムの側面）」「青（体）」だけ。
    # ジャンプ中に下半身のまわりを飛ぶ金色・緑の光の粒は拾わない。
    r_,g_,b_=s[...,0],s[...,1],s[...,2]
    whitish=(np.minimum(np.minimum(r_,g_),b_)>150)&((np.maximum(np.maximum(r_,g_),b_)-np.minimum(np.minimum(r_,g_),b_))<40)
    redorange=(r_>140)&(r_-g_>50)&(g_>=b_-10)&(g_<150)
    bluish=(b_-g_>18)&(b_-r_>40)
    wide&=(whitish|redorange|bluish)
    wide=cv2.morphologyEx(wide.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    allowed=allowed|wide
    if not core.any(): return frame
    # local full-foreground distance from nearest core pixel
    dist,lab=cv2.distanceTransformWithLabels((~core).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    idx=np.flatnonzero(core.ravel())
    fgc=s.reshape(-1,3)[idx]
    Dfull=np.clip(dist_bg(fgc[None])[0],30,95)
    Dloc=Dfull[np.clip(lab-1,0,len(idx)-1)]
    # use a blurred local value so a neighbouring material does not make a hard step
    Dloc=cv2.GaussianBlur(Dloc.astype(np.float32),(0,0),3)
    a_in=np.clip((d-4)/np.maximum(Dloc-4,1),0,1)
    a_out=np.clip((d-OUT_D)/np.maximum(Dloc-OUT_D,1),0,1)
    near_old=cv2.dilate((old>0.04).astype(np.uint8),k(3))>0
    a=np.where(near_old,a_in,a_out)
    a=np.where(core,1.0,np.where(allowed,a,0.0)).astype(np.float32)
    # drop pieces not connected to the body (sparkles, light rings)
    b=(a>0.5).astype(np.uint8)
    n,lb=cv2.connectedComponents(b,connectivity=8)
    keep=np.zeros_like(b)
    for i in np.unique(lb[core])[:]:
        if i: keep[lb==i]=1
    keep=cv2.dilate(keep,k(3))>0
    a=np.where(keep,a,0).astype(np.float32)
    a = strip_sparkles(a, s)
    # close thin gaps (dark outlines of the knob / seams) but only where the pixel is not background-like
    b0=(a>0.5).astype(np.uint8)
    cl=cv2.morphologyEx(b0,cv2.MORPH_CLOSE,k(CLOSE))>0
    cnts,_=cv2.findContours(cl.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    solid=np.zeros(cl.shape,np.uint8); cv2.drawContours(solid,cnts,-1,1,-1)
    solid=cv2.erode(solid,k(2))>0
    fillm=solid&(d>HOLE_D)&allowed
    a=np.where(fillm,np.maximum(a,1.0),a).astype(np.float32)
    # fill small enclosed holes
    b=(a>0.5).astype(np.uint8)
    inv=(1-b).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
    border=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))
    for i in range(1,n):
        if i not in border and st[i,cv2.CC_STAT_AREA]<1500:
            reg=(lb==i)
            # only fill pixels that are not background-coloured (real see-through gaps stay transparent)
            a[reg&(d>HOLE_D)]=1
    # 輪郭をなめらかに: 少しぼかしてから 0.5 を中心に立ち上げ直す（階段状のギザギザが取れ、縁は 1〜2px のやわらかさになる）
    a=np.clip(cv2.GaussianBlur(a,(0,0),SMOOTH_SIGMA),0,1)
    a=np.clip((a-0.5)*SMOOTH_GAIN+0.5,0,1)
    a=np.clip((a-SHRINK)/(1-SHRINK),0,1).astype(np.float32)
    # background estimate and un-mixing
    m=(d<8)&(~keep)
    mm=m.astype(np.float32)
    B=np.dstack([cv2.GaussianBlur(s[...,c]*mm,(0,0),20) for c in range(3)])/np.maximum(cv2.GaussianBlur(mm,(0,0),20),1e-3)[...,None]
    al=np.maximum(a,0.2)[...,None]
    F=np.clip((s-(1-a)[...,None]*B)/al,0,255)
    # fully-keyed pixels keep their own colour; thin edge uses nearest core colour when too uncertain
    nearest=s.reshape(-1,3)[idx][np.clip(lab-1,0,len(idx)-1)]
    t=np.clip((a-0.2)/0.3,0,1)[...,None]
    F=F*t+nearest*(1-t)
    F=np.where(core[...,None],s,F)
    # premultiplied downscale
    P=cv2.resize(F*a[...,None],(W,H),interpolation=cv2.INTER_AREA)
    A=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
    rgb=np.where(A[...,None]>0.01,P/np.maximum(A,0.01)[...,None],0)
    out=np.dstack([np.clip(rgb,0,255),A*255]).round().astype(np.uint8)
    vis=(out[...,3]>0).astype(np.uint8); dd=cv2.distanceTransform(1-vis,cv2.DIST_L2,5)
    out[...,:3][dd>5]=0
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
        frames = np.stack([refine_edges(rebuild_frame(old[i], np.array(src[i])), np.array(src[i])) for i in range(len(old))])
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
