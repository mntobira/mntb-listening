"""2027年1月 共通テスト 英語「完全予想問題」（全員プレゼント版）を作る。

  python3 scripts/gacha-prints/kyotsu_mock/build_2027.py

出力: public/prints/print_kyotsu2027_{r,l}.pdf ＋ thumbs/*.webp
      .tmpwork/kyotsu-2027.json（ページ数・KB。src/data/kyotsu2027Prints.ts に写す）
データ: set6_r.py（READING）・set6_l.py（LISTENING）
既存の build.py の組版（render.py）をそのまま使い、表紙の文言だけ差し替える。
画像（イラスト・地図）は未生成のため figs.apply_* は通さず、絵の選択肢は文章カードで出す。
"""
import sys, json, copy
from pathlib import Path
from reportlab.platypus import Paragraph, Spacer, CondPageBreak, KeepTogether
from reportlab.lib.units import mm

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import render as R  # noqa: E402
import build as B  # noqa: E402

OUT = B.OUT
R.use_real_layout()   # 本物の共通テスト冊子（B5・ゆったり・選択肢縦1列）に合わせる
NOTE = '　2027年1月 完全予想問題（全員プレゼント）'
LABEL = '2027年1月 共通テスト 英語'


def build_reading(data):
    marks = B.validate('R', data)
    data = copy.deepcopy(data)
    B.validate('R', data)
    words = B.english_words(data)
    pdf = OUT / 'print_kyotsu2027_r.pdf'
    label = f'{LABEL}リーディング 完全予想問題'
    doc = R.make_doc(pdf, label, label, cover_note=NOTE)
    toc = [(p['label'], p['title']) for p in data['parts']]
    story = R.cover_story(
        '大学入学共通テスト　2027年1月実施に向けた完全予想問題（2025年度〜 新課程の形式）',
        '外　国　語\n〔英語（リーディング）〕',
        f'{data["theme"]}\n80分・100点・大問8・解答数{marks}　オリジナル問題（本文・設問・解説すべて書き下ろし）',
        [('80分', '試験時間'), ('100点', '配点'), (f'{marks}', '解答数'), (f'約{words // 10 * 10:,}語', '英文の量')],
        ['**本番と同じ順で80分で解く**。時間配分の目安：第1〜3問 15分／第4問 10分／第5問 13分／第6問 13分／第7問 13分／第8問 14分（見直し2分）。',
         '答えは「解答用紙」の番号に○。終わったら「正解と配点」で採点し、「解説」で根拠の場所を確認する。',
         '2026年本試験の傾向（複数資料の照合・推敲と文の挿入位置・時系列整序・本文と具体的な生活の照合・意見と資料の統合）を、すべての大問で再現しています。',
         '各大問の解説の最初に**本文の要旨（日本語）**があります。読み終えた後の内容確認に使えます。'],
        toc)
    for p in data['parts']:
        story.append(R.PartMark(p['label']))
        story += [R.bar(f'{p["label"]}　（配点　{p["pts"]}）'), Spacer(1, 3 * mm)]
        for s in p['sections']:
            if s.get('tag'):
                story.append(Paragraph(f'<font name="JPB">{s["tag"]}</font>', R.st['h3']))
            if s.get('instr'):
                # 本番のリーディングは、場面の説明が英語の地の文（枠なし）
                story += [Paragraph(R.en(s['instr']), R.st['enl']), Spacer(1, 4 * mm)]
            for b in s.get('blocks', []):
                story += R.render_block(b)
            story.append(Spacer(1, 2 * mm))
            for q in s['qs']:
                story += R.q_flow(q)
        B.page_break(story)
    story += [R.PartMark('解答用紙'), Paragraph('解答用紙（マークシートの代わり）', R.st['h2']),
              Paragraph('選んだ番号を○で囲む。採点後、間違えた番号に印をつけ、解説で根拠の位置を確かめる。', R.st['jas']), Spacer(1, 3 * mm),
              R.mark_sheet(marks), B.PageBreak()]
    t, total = R.key_table(data['parts'], marks)
    story += [R.PartMark('正解と配点'), Paragraph('正解と配点', R.st['h2']), t, Spacer(1, 4 * mm)]
    story.append(R.boxed([Paragraph('<font name="JPB">得点の目安</font>', R.st['ja']),
                          Paragraph('80点以上：難関国公立の合格圏／65点：中堅国公立・共テ利用の標準／50点：平均点前後。'
                                    '第5問以降で崩れる人は「設問を先に読み、探す情報を決めてから本文へ」を徹底する。', R.st['ex'])]))
    story.append(B.PageBreak())
    story.append(Paragraph('解説', R.st['h2']))
    for p in data['parts']:
        story.append(R.PartMark(p['label'] + '　解説'))
        story += [CondPageBreak(50 * mm), R.bar(f'{p["label"]}　{p["title"]}'), Spacer(1, 2 * mm)]
        if p.get('gist'):
            story.append(R.boxed([Paragraph('<font name="JPB">本文の要旨</font>', R.st['ja'])] + [Paragraph(R.ml(x), R.st['ex']) for x in p['gist']],
                                 bg=R.PAPER, border=R.LINE))
            story.append(Spacer(1, 3 * mm))
        for s in p['sections']:
            for q in s['qs']:
                story += R.explain_flow(q)
        if p.get('vocab'):
            story.append(Paragraph('<font name="JPB">語句</font>　' + '　／　'.join(R.esc(v) for v in p['vocab']), R.st['jas']))
            story.append(Spacer(1, 3 * mm))
    doc.build(story)
    return pdf, marks, words, R.check_answer_balance(data['parts'])


def build_listening(data):
    marks = B.validate('L', data)
    data = copy.deepcopy(data)
    B.validate('L', data)
    for p in data['parts']:
        for s in p['sections']:
            for q in s['qs']:
                m = q['marks']
                q['no'] = str(m[0]) if len(m) == 1 else f'{m[0]}〜{m[-1]}'
                q['listening'] = True
    n_img = apply_listening_imgs(data)
    print(f'listening: 絵に差し替えた設問 {n_img}/7（残りは文章カード）')
    words = B.english_words(data)
    pdf = OUT / 'print_kyotsu2027_l.pdf'
    label = f'{LABEL}リスニング 完全予想問題'
    doc = R.make_doc(pdf, label, label, cover_note=NOTE)
    story = R.cover_story(
        '大学入学共通テスト　2027年1月実施に向けた完全予想問題（2025年度〜 新課程の形式）',
        '外　国　語\n〔英語（リスニング）〕',
        f'{data["theme"]}\n30分・100点・大問6・解答数{marks}　問題冊子＋全スクリプト（英文・全訳）＋解説',
        [('30分', '試験時間'), ('100点', '配点'), (f'{marks}', '解答数'), (f'約{words // 10 * 10:,}語', 'スクリプトの量')],
        ['**音声（第1・2問は2回、第3〜6問は1回）は、別配布の「音声台本PDF」をもとに ElevenLabs で作ります**。音声が用意できるまでは、一人で使うなら ①問題冊子だけ見て設問と選択肢を先読み → ②巻末のスクリプトを1回黙読して解く（速読の練習）→ ③音読してから再挑戦。',
         '本番と同じく、第4問以降は**読み上げ前に表・ワークシート・図を見て「何を聞き取るか」を決める**のが得点の鍵。',
         '2026年本試験の傾向（複数要素の総合判断・グラフ／表の完成・3条件で選ぶ・講義＋ワークシート＋グラフ・複数人の議論）を再現し、2027年向けにダミー選択肢つきの問題も入れています。',
         'スクリプトには英国・非母語話者の話し手も入れています（話し手の欄に表示）。絵の選択肢はすべてイラストで示しています（問5〜11）。'],
        [(p['label'], p['title']) for p in data['parts']])
    for p in data['parts']:
        story.append(R.PartMark(p['label']))
        story += [R.bar(f'{p["label"]}　（配点　{p["pts"]}）　音声は{p["sections"][0]["times"]}回流れます。'), Spacer(1, 3 * mm)]
        for s in p['sections']:
            head = []
            if s.get('tag'):
                head.append(Paragraph(f'<font name="JPB">{s["tag"]}</font>', R.st['h3']))
            if s.get('instr'):
                head += [Paragraph(R.ml(s['instr']), R.st['ja']), Spacer(1, 3 * mm)]  # 本番のリスニングも枠なしの地の文
            for b in s.get('blocks', []):
                head += R.render_block(b)
            story.append(KeepTogether(head + [Spacer(1, 2 * mm)]))
            for q in s['qs']:
                story += R.q_flow(q)
        B.page_break(story)
    story += [R.PartMark('解答用紙'), Paragraph('解答用紙（マークシートの代わり）', R.st['h2']), Spacer(1, 2 * mm), R.mark_sheet(marks), B.PageBreak()]
    t, total = R.key_table(data['parts'], marks)
    story += [R.PartMark('正解と配点'), Paragraph('正解と配点', R.st['h2']), t, B.PageBreak()]
    story.append(Paragraph('スクリプト・全訳・解説', R.st['h2']))
    story.append(Paragraph('英文の下の行が全訳。話し手の M は男性・W は女性。', R.st['jas']))
    for p in data['parts']:
        story.append(R.PartMark(p['label'] + '　解説'))
        story += [CondPageBreak(50 * mm), R.bar(f'{p["label"]}　{p["title"]}'), Spacer(1, 2 * mm)]
        for s in p['sections']:
            if s.get('tag'):
                story.append(Paragraph(f'<font name="JPB">{s["tag"]}</font>', R.st['h3']))
            if s.get('script'):
                story.append(CondPageBreak(40 * mm))
                story += B.script_flow(s['script'], s['times'])
                for q in s['qs']:
                    story += R.explain_flow(q)
            else:
                for q in s['qs']:
                    story.append(CondPageBreak(min(95, 30 + 9 * len(q['script'])) * mm))
                    story += [Paragraph(f'<font name="JPB">問 {q["no"]}</font>', R.st['ja'])] + B.script_flow(q['script'], s['times']) + R.explain_flow(q)
        if p.get('tips'):
            story.append(R.boxed([Paragraph('<font name="JPB">この大問のコツ</font>', R.st['ja'])] + [Paragraph(R.ml(x), R.st['ex']) for x in p['tips']]))
            story.append(Spacer(1, 3 * mm))
    doc.build(story)
    return pdf, marks, words, R.check_answer_balance(data['parts'])


def apply_listening_imgs(data):
    """取り込み済みのイラスト（assets/img/kyotsu2027_l_qNN_pics.jpg）がある設問だけ、文章カードを本物の絵に差し替える。
    絵がまだ無い設問は文章カードのまま（fig_pics）。"""
    n = 0
    for p in data['parts']:
        for s in p['sections']:
            for q in s['qs']:
                name = f'kyotsu2027_l_q{q["marks"][0]:02d}_pics'
                if not (R.IMG_DIR / f'{name}.jpg').exists():
                    continue
                for i, b in enumerate(q.get('pre', [])):
                    if b[0] == 'pics':
                        kw = {'quad': True, 'cols': 4}
                        wid = 174
                        if q['marks'][0] == 10:   # 全身の立ち姿は縦長の枠（人物が小さくならないように）
                            kw['pratio'] = 1.6; wid = 150
                        q['pre'][i] = ('img', name, wid, kw); n += 1
    return n


def main():
    from set6_r import READING
    from set6_l import LISTENING
    report_path = B.ROOT / '.tmpwork' / 'kyotsu-2027.json'
    report_path.parent.mkdir(exist_ok=True)
    report = {}
    (OUT / 'thumbs').mkdir(parents=True, exist_ok=True)
    for kind, fn, data in (('r', build_reading, READING), ('l', build_listening, LISTENING)):
        pdf, marks, words, dist = fn(data)
        R.make_thumb(pdf, OUT / 'thumbs' / (pdf.stem + '.webp'))
        pages = R.pdf_pages(pdf)
        kb = round(pdf.stat().st_size / 1024)
        report[pdf.stem] = {'pages': pages, 'kb': kb, 'marks': marks, 'words': words, 'dist': dist, 'theme': data['theme']}
        print(f'{pdf.name}: {pages}p {kb}KB marks={marks} words={words} dist={dist}')
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
