"""ガチャ第1〜5回リスニングを本番（令和7・8年度）の長さ・構成に合わせる改訂（2026-12-22）。

・構成：第1問B を4問（3点×4）、第2問を3問（4点×3）にする。絵は今あるものを使い回す。
・英文：元の文（解説が引用している根拠）は一切変えず、文や発言を「足す」だけ。答えは変わらない。
ADD[回][最初の解答番号] = [(元の台本の何行目の前に入れるか, 話し手, 英文, 和訳)]。話し手 '' は直前の人の続き。
"""
import importlib

# 第1問B に移す第2問の設問（回 → 元の第2問の何番目か）と、1人で読む英文
MOVE = {
    1: (0, ('W', "I bought the bag with two pockets and a long strap.", 'ポケットが2つで、長い肩ひものついたかばんを買いました。'),
        'two pockets ＋ a long strap → ②。④ はポケット2つだが持ち手が短い。'),
    2: (0, ('W', "The duvet cover I chose is a dark one with stars all over it.", '私が選んだ掛け布団カバーは、一面に星がある濃い色のものです。'),
        'dark ＋ stars → ③。② は星があるが白、④ は濃い色だが無地。'),
    3: (1, ('M', "The cake we ordered is a square one with strawberries on top.", '私たちが注文したケーキは、上にいちごがのった四角いものです。'),
        'square ＋ strawberries → ④。'),
    4: (0, ('W', "This calendar has the dates at the top and a picture underneath.", 'このカレンダーは上に日付、その下に写真があります。'),
        'dates at the top ＋ a picture underneath → ③。① は写真が上。'),
    5: (0, ('W', "My umbrella folds up, and it has spots all over it.", '私のかさは折りたたみ式で、全体に水玉があります。'),
        'folds up（折りたためる）＋ spots（水玉）→ ④。'),
}

ADD = {}
for _n in range(1, 6):
    ADD[_n] = importlib.import_module(f'l_ext{_n}').ADD


def apply(n, listening):
    p1, p2 = listening['parts'][0], listening['parts'][1]
    b = p1['sections'][1]['qs']
    idx, (spk, en, ja), ex = MOVE[n]
    q = p2['sections'][0]['qs'].pop(idx)
    q.update(no=8, prompt='', script=[(spk, en, ja)], ex=[ex], pts=3)
    q.pop('situation', None)
    for x in b:
        x['pts'] = 3
    b.append(q)
    for x in p2['sections'][0]['qs']:
        x['pts'] = 4
    no = 0
    add = ADD[n]
    used = set()
    for p in listening['parts']:
        for s in p['sections']:
            first = None
            for q in s['qs']:
                count = len(q['ans']) if isinstance(q['ans'], list) else 1
                holder = s if s.get('script') else q
                key = no + 1
                if key in add and first is None:
                    lines = list(holder['script'])
                    end = len(lines) - (1 if lines[-1][1].startswith('Question') else 0)
                    out = []
                    for i in range(len(lines) + 1):
                        out += [(a, b_, c) for pos, a, b_, c in add[key] if min(pos, end) == i]
                        out += lines[i:i + 1]
                    assert len(out) == len(lines) + len(add[key]), (n, key)
                    holder['script'] = out
                    used.add(key)
                no += count
                if s.get('script'):
                    first = key
    assert used == set(add), (n, set(add) - used)
