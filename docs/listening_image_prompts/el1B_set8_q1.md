# 第1問B 第8回 問1 イラスト①の再生成プロンプト（どのAIでも使える）

## 経緯（2026-12-07 利用者の報告）
- 旧①は「ピアノの子＋ギターの子」で、④（ギターの子＋ピアノの子）と左右が入れ替わっただけだった。音声（"The girl playing the guitar is my sister. The one at the piano is her friend."）は①でも④でも成り立ち、正解が2つに見えた。
- 対応：①を「ギター＋フルート（ピアノなし）」に描き直した。音声・正解（④）は変更なし。

## 4枚の設計（崩さないこと）
| 番号 | 内容 | 音声との関係 |
|---|---|---|
| ① | ギターの子＋フルートの子（ピアノなし） | ピアノがない → 不正解 |
| ② | 2人でピアノを連弾（ギターなし） | ギターがない → 不正解 |
| ③ | バイオリンの子＋ピアノの子（ギターなし） | ギターがない → 不正解 |
| ④ | ギターの子＋ピアノの子 | **正解**（ギターとピアノが両方ある唯一の絵） |

## プロンプト（英語・①のコマ1枚を生成）
参照画像に `el1B_set8_q1_style_reference_panel4.png`（④のコマ）を付けられるAIでは必ず付ける。

```
Black-and-white clean line-art illustration, same style as the reference image (thin uniform black outlines, white background, no shading, no color, simple Japanese textbook / exam illustration style). Scene: two girls in a music room, no piano and no piano bench anywhere. On the left, a girl with long straight hair sits on a stool and plays an acoustic guitar. On the right, a girl with a ponytail stands and plays a flute. Both are smiling, facing each other slightly, full body visible, plain white background, no text, no numbers, no frame, no border. Square composition.
```

参照画像を付けられないAIでは、先頭に次を足す：
`Style: monochrome manga-like line art, even 2px black outline, flat white fill, rounded friendly faces with dot eyes, kids' English-exam picture-choice illustration.`

## 注意（失敗しやすい点）
- **ピアノが紛れ込まない**こと（グランドピアノ・鍵盤・ベンチ・譜面台が入ったら作り直し）。
- 楽器は「ギター」と「フルート」の2つだけ。バイオリンにしない（③と重なる）。
- 色・影・文字・番号・枠線を入れない。1コマだけを生成する（4コマ全体を作り直さない）。
- ②③④は触らない。

## 組み込み手順（①のコマだけ差し替える）
画像は 900×900 の2×2。①のコマの内側は x=11〜438、y=12〜440。生成画像の線画部分を切り出して、白で消した①の枠内に収まるよう縮小して貼り、左上の「①」マーク（x=14〜92, y=22〜92）は元画像から戻す。差し替え後：
1. `sha256sum public/listening_q1b/el1B_set8_q1.jpg` の値を `EXPORT_MANIFEST.json` の同ファイル行に入れる。
2. `npx vitest run tests/listeningUserInquiries20261207.test.ts`
