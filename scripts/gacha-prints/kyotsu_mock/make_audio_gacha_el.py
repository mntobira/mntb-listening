"""ガチャ第1〜5回リスニング音声を ElevenLabs（eleven_v4）で作る。読む内容は build_script_ja / l_flow が唯一の元データ。

  ELEVENLABS_API_KEY=... python3 scripts/gacha-prints/kyotsu_mock/make_audio_gacha_el.py 1 2 3 4 5
出力: public/prints/kyotsu_assets/audio/*.mp3（1問ずつ）と full/kyotsu_lN_full.mp3（通し）
生成した1行ずつの音声は KYOTSU_EL_CACHE（既定 .tmpwork/gacha_el）に残り、同じ文は作り直さない。
"""
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import assets_plan as A  # noqa: E402
import build_script_ja as S  # noqa: E402
import l_flow as F  # noqa: E402

ROOT = HERE.parents[2]
ASSET = ROOT / 'public/prints/kyotsu_assets'
CACHE = Path(os.environ.get('KYOTSU_EL_CACHE', ROOT / '.tmpwork/gacha_el'))
V = {'JA': 'Ol5Qb9bUqOrBVYTa8Sa1', 'Q': 'SAz9YHcvj6GT2YYXdXww',
     '男1': 'iP95p4xoKVk53GoZ742B', '男2': 'nPczCjzI2devNBz1zQrb', '女1': 'cgSgspJ2msm6clMCkdW9', '女2': 'XrExE9yKIg1WjnnlVkGX',
     '男uk1': 'JBFqnCBsd6RMkjVDRZzb', '男uk2': 'onwK4e9ZLuTAKqWW03F9', '女uk1': 'Xb7hH8MSUJpSbSDYk0k2', '女uk2': 'pFZP5JQG7iQjIQuC4Bku',
     '男nn': 'jBlmi27XRORxjPquUeCh', '女nn': 'BIvP0GN1cAtSRTxNHnWS'}
SR = 44100
spent = [0]
made = set()


class Stop(Exception):
    pass


def voice(role):
    if role == 'JA-指示':
        return V['JA'], ''
    if role.startswith('Q'):
        return V['Q'], ''
    b = role[:2]
    if '非母語' in role:
        return V[b[0] + 'nn'], '[speaking clearly and a little slowly] '
    if '英国' in role:
        return V[b[0] + 'uk' + b[1]], ''
    if '講義' in role:
        return V[b], '[calm university lecturer, measured pace] '
    return V[b], ''


def path(role, text):
    v, tag = voice(role)
    if role.startswith('JA'):
        text = re.sub(r'問(?=\d)', '問い', text)
    return v, tag + text, CACHE / f'{hashlib.sha1((v + tag + text).encode()).hexdigest()[:16]}.mp3'


def tts(vid, text, out):
    key = os.environ['ELEVENLABS_API_KEY']
    body = json.dumps({'model_id': 'eleven_v4', 'settings': {'stability': 0.5}, 'inputs': [{'voice_id': vid, 'text': text}]}).encode()
    for i in range(5):
        try:
            req = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128',
                                         data=body, headers={'xi-api-key': key, 'Content-Type': 'application/json'})
            r = urllib.request.urlopen(req, timeout=200)
            data = r.read()
            spent[0] += int(r.headers.get('character-cost') or 0)
            out.write_bytes(data)
            return
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:400]
            if e.code == 429 or e.code >= 500:
                time.sleep(5 * (i + 1))
                continue
            raise Stop(f'{e.code} {msg}')
        except (urllib.error.URLError, TimeoutError):
            time.sleep(5 * (i + 1))
    raise Stop('retry limit')


def clip(role, text):
    v, t, p = path(role, text)
    if not p.exists():
        tts(v, t, p)
        made.add(p)
    return p


def pcm(p, rate=SR, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), *af, '-f', 'f32le', '-ac', '1', '-ar', str(rate), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


_asr = None


def words(s):
    return re.findall(r'[a-z0-9]+', s.lower().replace('’', '').replace("'", ''))


def check(p, text):
    global _asr
    if _asr is None:
        from faster_whisper import WhisperModel
        _asr = WhisperModel('base.en', device='cpu', compute_type='int8', cpu_threads=2)
    seg, _ = _asr.transcribe(pcm(p, 16000).copy(), beam_size=1, condition_on_previous_text=False)
    heard, ref = words(' '.join(x.text for x in seg)), words(text)
    cov = sum(m.size for m in difflib.SequenceMatcher(None, ref, heard, autojunk=False).get_matching_blocks()) / len(ref)
    tail = difflib.SequenceMatcher(None, ' '.join(ref[-3:]), ' '.join(heard[-3:])).ratio()
    return round(cov, 2), round(tail, 2), ' '.join(heard)


def sil(sec):
    return np.zeros(int(SR * sec), np.float32)


def level(role, text):
    a = pcm(clip(role, text), tempo=1.0 if role.startswith('JA') else F.EN_TEMPO)
    rms = np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2))
    return np.clip(a * (0.09 / rms), -0.98, 0.98)


def save(x, out):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', str(out)],
                   input=x.astype(np.float32).tobytes(), check=True)


def english_rows(t):
    lab = S.labelled(t)
    out = []
    for ln in t['lines']:
        if ln['speaker'] == 'Narrator':
            out.append(('Q読み・英語', ln['text'].strip()))
        else:
            role, note = lab[ln['speaker']]
            out.append((role + ('・' + note if note else ''), ln['text'].strip()))
    return out


def build(n):
    tracks = A.tracks(n)
    assert len(tracks) == 24, len(tracks)
    plan = [(t, F.steps(t, S.instr_of(t)), english_rows(t)) for t in tracks]
    need = {('JA-指示', x[1]) for x in F.opening(n) + F.closing() if x[0] == 'ja'}
    for _, steps, en in plan:
        need |= set(en)
        need |= {('JA-指示' if s[0] == 'ja' else 'Q読み・英語', s[1]) for s in steps if s[0] in ('ja', 'q')}
    with ThreadPoolExecutor(3) as ex:
        list(ex.map(lambda x: clip(*x), sorted(need)))
    warn = []
    for role, text in sorted(need):
        if role.startswith('JA') or len(words(text)) < 5 or path(role, text)[2] not in made:
            continue
        p = clip(role, text)
        res = check(p, text)
        if res[0] < 0.85 or res[1] < 0.6:
            first = p.with_suffix('.first')
            p.rename(first)
            clip(role, text)
            res2 = check(p, text)
            if res2[:2] < res[:2]:
                first.replace(p)
                res2 = res
            if res2[0] < 0.85 or res2[1] < 0.6:
                warn.append({'line': text, 'heard': res2[2], 'cov': res2[0], 'tail': res2[1]})

    def render(step, eng):
        if step[0] == 'sil':
            return sil(step[1])
        if step[0] == 'en':
            return eng
        return level('JA-指示' if step[0] == 'ja' else 'Q読み・英語', step[1])

    full = [render(s, None) for s in F.opening(n)]
    for t, steps, en in plan:
        eng = np.concatenate([y for i, (r, x) in enumerate(en)
                              for y in (([sil(1.2 if r.startswith('Q') else 0.5)] if i else []) + [level(r, x)])])
        y = np.concatenate([render(s, eng) for s in steps])
        save(y, ASSET / 'audio' / t['file'])
        full.append(y)
    full += [render(s, None) for s in F.closing()]
    out = np.concatenate(full)
    save(out, ASSET / 'full' / f'kyotsu_l{n}_full.mp3')
    (CACHE / f'warn{n}.json').write_text(json.dumps(warn, ensure_ascii=False, indent=1))
    print(f'round {n} done: {len(out) / SR / 60:.1f} min, warn {len(warn)}, credits so far {spent[0]}', flush=True)


if __name__ == '__main__':
    CACHE.mkdir(parents=True, exist_ok=True)
    try:
        for n in map(int, sys.argv[1:]):
            build(n)
    except Stop as e:
        print('STOP', e, 'credits', spent[0])
