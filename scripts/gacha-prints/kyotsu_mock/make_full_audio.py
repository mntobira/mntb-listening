"""QR の行き先の再生ページ public/prints/kyotsu_assets/full/l{n}.html を作り直す（mp3 は作らない）。
通し音声は make_audio_gacha_el.py が作る。使い方：python3 scripts/gacha-prints/kyotsu_mock/make_full_audio.py（リポジトリの直下で）"""
import subprocess
FULL_SEC={n:round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'public/prints/kyotsu_assets/full/kyotsu_l{n}_full.mp3']))) for n in range(1,6)}

# ---- 再生ページ ----
import json, re
src = open('src/data/kyotsuMockAudio.ts').read()
full = {str(k): v for k, v in FULL_SEC.items()}
CSS = """body{margin:0;font-family:system-ui,-apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;background:#fdfbf7;color:#2c3e50}
main{max-width:560px;margin:0 auto;padding:20px 16px 40px}h1{font-size:20px;margin:0 0 4px}p{font-size:14px;line-height:1.7;margin:6px 0}
.full{background:#fff;border:2px solid #f1d58a;border-radius:16px;padding:14px;margin:16px 0}.full h2{font-size:16px;margin:0 0 8px}
audio{width:100%;min-height:44px}h3{font-size:15px;margin:20px 0 6px;border-bottom:1px solid #e2d6c1;padding-bottom:4px}
.q{display:grid;gap:4px;margin:10px 0}.q span{font-size:14px;font-weight:700}small{color:#6e6455;font-size:12px}footer{margin-top:28px;font-size:12px;color:#6e6455}"""
for n in range(1, 6):
    block = re.search(rf"print_lr_kyotsu_l_{n}: (.*?)(?=\n  print_lr_kyotsu_l_|\n}};)", src, re.S).group(1)
    tracks = re.findall(r"t\('([^']+)', '([^']+)', (\d+)\)", block)
    rows, cur = [], None
    for part, q, sec in tracks:
        if part != cur:
            rows.append(f'<h3>{part}</h3>'); cur = part
        a, b = (q.split('-') + [None])[:2]
        label = f'問{int(a)}〜{int(b)}' if b else f'問{int(a)}'
        rows.append(f'<div class="q"><span>{label} <small>{sec}秒{"・2回流れます" if int(a) <= 11 else ""}</small></span>'
                    f'<audio controls preload="none" src="../audio/kyotsu_l{n}_q{q}.mp3"></audio></div>')
    m, s = divmod(full[str(n)], 60)
    html = f"""<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>共通テスト 英語リスニング 予想問題 第{n}回 音声｜マナトビ</title><style>{CSS}</style></head>
<body><main><h1>共通テスト 英語リスニング 予想問題 第{n}回</h1><p>マナトビ オリジナル予想問題の音声です（大学入試センターの過去問ではありません）。</p>
<section class="full"><h2>通しで聞く（本番と同じ流れ・約{m}分）</h2><p>日本語の案内 → 問題の音声の順に、本番と同じく続けて流れます。第1・2問は2回、第3〜6問は1回です。問題冊子を開いてから再生してください。</p>
<audio controls preload="none" src="kyotsu_l{n}_full.mp3"></audio></section>
<p>1問ずつ聞き直すときは、下から選んでください。</p>
{''.join(rows)}
<footer>音声：ElevenLabs で作成。アプリ「マナトビ」のマイPDFからも聞けます。</footer></main></body></html>"""
    open(f'public/prints/kyotsu_assets/full/l{n}.html', 'w').write(html)
print('ok')
