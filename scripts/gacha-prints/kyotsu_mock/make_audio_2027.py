"""共通テスト2027 完全予想（リスニング）の音声をアプリ用 mp3 にする。
  入力：kyotsu_2027_complete_pack/01_audio_final/kyotsu_v2_audio_pack/tracks/*.wav（日本語の案内・2回読み入り・難化v2版）
  出力：public/prints/kyotsu_assets/audio/kyotsu_l6_q{番号}.mp3（問ごと）と
        public/prints/kyotsu_assets/full/kyotsu_l6_full.mp3（通し。問と問の間に2秒の無音）
  使い方：python3 scripts/gacha-prints/kyotsu_mock/make_audio_2027.py <tracksのフォルダ>（リポジトリ直下で）
  各 mp3 の秒数は最後に表で出す（src/data/kyotsuMockAudio.ts の数字に写す）。"""
import glob, os, re, subprocess, sys, json
SRC = sys.argv[1]
A = 'public/prints/kyotsu_assets/audio'; F = 'public/prints/kyotsu_assets/full'
os.makedirs(A, exist_ok=True); os.makedirs(F, exist_ok=True)
def dur(f):
    return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
rows = []
for w in sorted(glob.glob(f'{SRC}/kyotsu_l6_q*.wav')):
    q = re.match(r'kyotsu_l6_q([\d-]+?)_(?:revised|v2)\.wav', os.path.basename(w)).group(1)
    out = f'{A}/kyotsu_l6_q{q}.mp3'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar','44100','-c:a','libmp3lame','-q:a','6',out],check=True)
    rows.append((q, out, dur(out)))
# 通し
inputs, fc, labels = [], [], []
for i, (q, out, _) in enumerate(rows):
    inputs += ['-i', out]
    fc.append(f'[{i}:a]aformat=sample_rates=44100:channel_layouts=mono[t{i}]')
    labels.append(f'[t{i}]')
    if i < len(rows) - 1:
        fc.append(f'anullsrc=r=44100:cl=mono,atrim=0:2[s{i}]'); labels.append(f'[s{i}]')
fc.append(''.join(labels) + f'concat=n={len(labels)}:v=0:a=1[o]')
full = f'{F}/kyotsu_l6_full.mp3'
subprocess.run(['ffmpeg','-y','-loglevel','error',*inputs,'-filter_complex',';'.join(fc),'-map','[o]','-c:a','libmp3lame','-b:a','40k','-ac','1','-ar','44100',full],check=True)
for q, out, d in rows: print(q, round(d), f'{os.path.getsize(out)/1e3:.0f}KB')
print('full', round(dur(full)), f'{os.path.getsize(full)/1e6:.1f}MB', 'tracks', len(rows))
