"""2027年 完全予想リスニング改訂版の「録り直し台本」PDF と TXT を作る。
録るのは紙面の改訂で中身が変わるトラックだけ（RERECORD）。
  python3 scripts/gacha-prints/kyotsu_mock/build_rerecord.py
"""
import subprocess
import assets_plan as A
import render as R
import build as B
import build_orders as BO
import build_orders_el as BE
from set6_l_next import LISTENING
from reportlab.lib.units import mm
from reportlab.platypus import Spacer, CondPageBreak

# ファイル番号 → 録り直す理由
RERECORD = {
    '08': '新しい問題（本番に合わせて第1問Bを4問にする）。今の kyotsu_l6_q08.mp3 と置き換わる',
    '09': '第2問の最初の問題になるため、冒頭に第2問の指示文が必要',
    '18-21': '英文を本番の分量に（グラフの数値と正解も変更）',
    '26': '英文を本番の分量に',
    '27-32': '講義を本番の分量に。問32の2人の発言を追加',
    '33': '会話とグラフの問いを作り直し',
    '34-35': '対話を本番の分量に',
    '36-37': '議論を本番の分量に（数値を変更）',
}
OUT = B.ROOT / 'docs' / 'kyotsu2027' / 'next' / 'ElevenLabs_v4_共通テスト2027_録り直し台本.pdf'


def tracks():
    A.FEMALE.update({'May', 'Student B'})
    A.MALE.update({'Joe', 'Student A'})
    A.load_l = lambda n: (R.number_marks(LISTENING['parts']), LISTENING)[1]
    out = [t for t in A.tracks(6) if t['file'][len('kyotsu_l6_q'):-4] in RERECORD]
    assert len(out) == len(RERECORD), [t['file'] for t in out]
    return out


_EL_TRACK = A.el_track


def el_track(t):
    """問32の発言の前に、日本語の案内を1行はさむ"""
    out = []
    for role, sp, text in _EL_TRACK(t):
        if sp == 'Student A':
            out.append(('JA', 'JA', '[pause] 次に、問32です。二人の学生の発言を聞きます。'))
        out.append((role, sp, text))
    return out


A.el_track = el_track


def main():
    tr = tracks()
    chars = sum(len(x[2]) for t in tr for x in A.el_track(t))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = R.make_doc(OUT, '2027 リスニング 録り直し台本', '2027年1月 完全予想問題 リスニング　録り直し台本', cover_note='　録り直し分')
    story = R.cover_story(
        '2027年1月 共通テスト 完全予想問題　リスニング改訂版', '録り直し台本\n（ElevenLabs v4）', '',
        [(f'{len(tr)}本', '録り直し'), (f'約{chars}字', '英文')],
        [f'録り直すのは**この{len(tr)}本だけ**。ほかの16本は今の音声をそのまま使います。',
         '声・読み方・設定は前回と同じ。役名（W_us など）には前回と同じ声を使ってください。',
         'ファイル名は下の表のとおり。**2回読み（問8・問9）も英語は1回分**を作り、今までと同じ形（案内→英語→「もう一度読みます。」→英語）にしてください。',
         '[ ] は音声タグです（読まれません）。「場面」の行は読みません。'],
        [], simple=True)
    story += BO.head('1', '録り直すトラックと理由')
    story.append(BO.grid([['□', 'ファイル名', '理由']] + [['□', t['file'], RERECORD[t['file'][len('kyotsu_l6_q'):-4]]] for t in tr],
                         [7 * mm, 45 * mm, R.W - 52 * mm], size=8.4))
    story += [Spacer(1, 5 * mm)] + BO.head('2', '台本')
    for t in tr:
        story.append(CondPageBreak(min(90, 20 + 10 * len(t['lines'])) * mm))
        story += BE.track_block(t)
    doc.build(story)
    subprocess.run(['pdftotext', '-layout', str(OUT), str(OUT.with_suffix('.txt'))], check=True)
    print(OUT, R.pdf_pages(OUT), 'pages', len(tr), 'tracks', chars, 'chars')


if __name__ == '__main__':
    main()
