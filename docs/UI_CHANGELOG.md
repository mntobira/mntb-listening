## 2026-12-22 単元カードの正答率の折り返し・PDF保存の失敗表示

| 場所 | 変更 | ファイル |
| --- | --- | --- |
| 単元カード | #253 で正答率を章名の右へ移したあと、長い章名が切れていたのを修正（語の切れ目で折り返し、最大5行）。幅340px以下だけ正答率を章名の下へ | `unit-card.css` |
| マイPDFの詳細 | 「PDFを保存できませんでした」が前の操作から残らないように、押し直しと窓を閉じるときに消す | `MyCollection.tsx` |

## 2026-12-22 予想問題3年分プレゼント・お知らせの目印・ガチャのリスニングを本番の長さに

| 場所 | 変更 | ファイル |
| --- | --- | --- |
| プレゼント画面・お知らせ | 2027予想＋第1回・第2回（R・L）の「予想問題3年分プレゼント」に変更（受け取り済みの人にも追加で配る）。「印刷だけできないどうしても。ごめん。」を追記 | `Kyotsu2027PresentModal.tsx`, `kyotsu2027Prints.ts`, `updateNotices.ts` |
| ガチャの詳細・ピックアップ | 第1回・第2回は全文無料の表示に変更 | `GachaPickupModal.tsx`, `GachaItemDetail.tsx` |
| ホームのベル | 常に「見た？」の目印（未読があるときは弾む。動きを減らす設定では静止） | `Home.tsx`, `game-dashboard.css` |
| ガチャ第1〜5回 Listening | 約28〜29分に改訂（英文と日本語の案内を追加、第1問B 4問・第2問 3問、正解は変更なし）。絵の選択肢を2×2に。問題PDF・台本PDF・プレビュー・音声を作り直し。人の耳では未確認 | `scripts/gacha-prints/kyotsu_mock/`, `public/prints/` |
| 2027 通し音声 | 開始と終了の案内を追加（長さは約20分のまま） | `kyotsu_l6_full.mp3` |

## 2026-12-22 ガチャ第1〜5回 リスニング音声の作り直し

| 場所 | 変更 | ファイル |
| --- | --- | --- |
| ガチャ第1〜5回の音声 | 音声台本どおりに120本と通し音声5本を作り直し（ElevenLabs v4）。冒頭に「これからリスニングテストを始めます」。画面の見た目は変更なし（秒数の表示のみ更新）。確認は機械の文字起こし中心で、人の耳では未確認。2027年版は対象外 | `public/prints/kyotsu_assets/`, `src/data/kyotsuMockAudio.ts` |

## 2026-12-22 共通テスト2027予想：本番に寄せた紙面と、リスニング改訂の準備

| 場所 | 変更 | ファイル |
| --- | --- | --- |
| ガチャ・2027の音声 | 利用者作成の新音声36本（2027年10本・ガチャ26本）を取り込み、秒数と2027通し音声を更新 | `public/prints/kyotsu_assets/audio/`, `src/data/kyotsuMockAudio.ts` |
| 2027 Listening PDF | 本番（R7・R8）の問題ページに合わせて組み直し（絵は1ページ1問の2×2、区切り枠、ワークシート、6Bの2×2グラフ）。問12・14・17の台本をアプリの音声に一致（34p） | `layout_l.py`, `build_2027.py`, `render.py`, `set6_l1.py` |
| 2027 Reading PDF | 解答欄の黒いタブを外し、選択肢の行間を拡大。第7問の生徒表がページをまたがないように修正（36p） | `build_2027.py`, `render.py`, `set6_r3.py` |
| 2027 Listening 改訂版（未配布） | R7・R8の構成と語数に合わせた台本、録り直し台本8本、紙面見本。音声が届くまで配布版とアプリには反映しない | `set6_l_next.py`, `build_rerecord.py`, `docs/kyotsu2027/next/` |

## 2026-12-21 フィードバック対応（再生速度・色の図・共通テスト2027 Reading予想の過去問水準化）

| 場所 | 変更 | ファイル |
| --- | --- | --- |
| リスニングの音源プレイヤー | 再生速度に 1.25倍・1.5倍 を追加（0.75／標準／1.25／1.5）。ボタンは従来どおり 44px 以上 | `src/components/ListeningAudioPlayer.tsx` |
| 第1問B 第11回 問1・問2 | 色を問うのに白黒だった図を彩色（赤いバラ・青い自転車）。EXPORT_MANIFEST のハッシュ更新 | `public/listening_q1b/el1B_set11_q1.jpg`, `el1B_set11_q2.jpg` |
| 共通テスト2027 Reading予想 | 過去問（2024〜2026 本・追）の実測に合わせて第5問 756語・第6問 950語・第8問 1,090語に増量。総語数 5,352（実物 約5,280〜5,370） | `scripts/gacha-prints/kyotsu_mock/set6_r*.py` |
| 同・第1問 問3 | 文字カードだった絵の選択肢を線画（ふくろうのランタン）に置換 | `render.py`, `set6_r1.py` |
| 同・表紙 | Reading／Listening とも簡素な表紙に。余白ページを整理（31→30ページ） | `render.py`, `build_2027.py` |
| 同・第2〜8問 | 本文の挿絵（モノクロ線画）7点を追加（青少年センター／夜間ハイキング／花壇／歴史の町／網を繕う手／10代の睡眠／混雑する通り）。選択肢が絵の問題はもともと全て絵になっており、抜けは無し。挿絵の追加で一時34pになったが、第2問の絵を小さくして1問だけ次ページにはみ出す箇所を解消（33p） | `figs.py`, `build_2027.py`, `assets/img/kyotsu2027_r_*.jpg` |
| 同・第8問 | 長い語（8文字以上）の割合を18.1%→20.9%に（過去問の実測20.4%）。語の言い換えのみで、正解・正解の位置・設問は変更なし | `set6_r3.py` |
| ガチャ第1〜5回 リスニング | 日本語音声を収録するための「音声台本（役名つき）」PDF/TXT を追加。JA-指示／JA-問番号／Q読み／男1・男2・女1・女2を全て別の役として記載。4人の問は 話し手1〜4・人名との対応表つき | `scripts/gacha-prints/kyotsu_mock/build_script_ja.py`, `docs/kyotsu_gacha_audio/` |
| PDF・一覧データ | 再生成。Reading 33p・Listening 25p | `public/prints/print_kyotsu2027_*.pdf`, `src/data/kyotsu2027Prints.ts` |

調査の範囲と限界：過去問の実測は 2024〜2026 年度の本試験・追試験のみ（大学入試センター公開PDF）。2021〜2023 年度の問題PDFは現在公開されておらず測定していない。第8問の長い語の割合は実物 約20.4% に対し 18.1% で、約2ポイント届いていない。
ガチャ第1〜5回の問ごとの音声：利用者作成の日本語案内つき120本（gacha1-5_listening_audio_120tracks.zip）を取り込んだ（下の追記）。


### 追記：選択肢の和訳（解説・答え合わせ）
- 要望：「解説に選択肢の日本語訳も書いて欲しい」「選択肢の日本語訳は見れないんですか？」
- 対応：リスニングの英語の選択肢 1,157 種を手作業で和訳し `public/data/listeningChoiceTranslations.json` に収録（外部の翻訳サービスは使っていません）。解説の答え合わせ（`ListeningCompactAnswers`）では全選択肢の下に、解答カード（`SubQuestionCard`）ではあなたの解答・正解の下に 12px の灰色で1行表示。初回のみ fetch、辞書に無い・日本語の選択肢・絵の選択肢には何も出さない。
- 確認：390×844 / 320×568 / 1280×800 で表示・最小文字 12px・横あふれ無しを実測。`tests/listeningUserInquiries20261221.test.ts` で「英語の選択肢が全て辞書にある」ことを検査。
- 注意：訳は人手で作った初版です。誤訳を見つけたら JSON の該当行を直すだけで反映されます。

### 追記：ガチャ第1〜5回 日本語案内つきリスニング音声の取り込み（100/120本）
- 要望：「日本語のやつをはめてアプリで聞けるように。無料配布（2027完全予想）と同じように」
- 対応：アップロードされた wav（24kHz）を mp3（44.1kHz・mono）にして `public/prints/kyotsu_assets/audio/kyotsu_l{1-5}_q*.mp3` を差し替え。`src/data/kyotsuMockAudio.ts` の秒数と `full/l1〜l5.html`（QR再生ページ）の秒数を同期。プレーヤー（`KyotsuAudioPlayer`）は変更なし。
- 取り込み前に全120本を自動で検査（無音・他の問と同一内容・台本との一致率（faster-whisper）・途中切れ）。**取り込んだのは内容が確認できた64本**（第1回12・第2回12・第3回10・第4回18・第5回12）。のちに再録6本（4本は不具合版の置き換え、2本は新規）で66本。うち52本は日本語の案内を検出、12本は英語本文は一致したが日本語案内を自動では確認できなかった。
- 取り込まなかった（のちに2本が加わり54本になった）56本（無音18／他の問と同じ内容／途中で切れ）は旧来の英語のみ版のまま。判定表：`docs/kyotsu_gacha_audio/ja_audio_import_check.csv`。作り直した音声が届き次第、同じファイル名で差し替え可能。
- 同日、再録の納品物（all_audio_delivery.zip）が届いた。中身は①前回と同一の120本（CRC一致）②完成版6本（第1回 問6、第2回 問5・6・7・18-21・22-25）③英語本文だけの途中素材（`stage_output`、日本語の案内なし・解答時間のみ）。①の再取り込みは前回と同じ結果。②の6本は日本語の案内・英語本文を同じ方法で確認して取り込み（TTS合成のため声質は他と異なる）。③は完成トラックではないので取り込んでいない。取り込み済みは計66本、残り54本は旧版のまま。なお第2回 問5〜7は元音声で読み直し前のキュー誤り、問18-21は別の問の音声が混在していたことが再録時に判明（前回の自動検査では見逃し）。
- 続けて「他の日本語の所の音声をカットして付ければよい」との指示で、再録の英語だけの34本（第1回 問9・10・11・17・33／第2回 問8〜11・15〜17・33／第3回 問2・4・6・7・12・16・17・33／第4回 問8〜11／第5回 問7・11〜17・33）に、元の120本から切り出した日本語の「問N」「もう一度読みます」と、解答時間の無音（問17まで8秒）を足して完成版を組み立て、取り込んだ（取り込み済み計100/120本。第1回18・第2回21・第3回18・第4回22・第5回21）。日本語の切り出し元は、ASRとMFCCのクラスタリングで該当の発話を特定し、音量を英語に合わせた。2回読みの問は英語の途中の無音で2回に分けて並べた。組み立て後に、日本語の案内・英語の台本一致・末尾の解答時間（7.7秒以上）を自動で確認した（ASRのみ。耳での確認は未実施）。英語は再録（TTS）、日本語は元の声なので声質が違う。残り20本（第1回6・第2回3・第3回6・第4回2・第5回3。主に第4問A以降）は日本語の指示文と解答時間の音声が元に無いため組み立てられず、旧版のまま。
- 通し音声（`kyotsu_l{n}_full.mp3`）は、24本すべてが揃う回がないため作り直していない（従来の日本語ナレーション版のまま）。
- 検査：`tests/kyotsuMockAudio.test.ts`（ファイルの実在・秒数±1秒）16件 通過。

## 2026-12-21 TOEIC Part 1（写真描写）の演習画面を、マナトビリスニング第2問と同じ作りにした

| 場所 | 変更 | ファイル |
|---|---|---|
| Part 1 の演習画面 | 3問ずつ縦に並べる「ページ式」をやめ、第2問と同じ共通画面にした。1画面に1問だけ出し、並びは「見出し（問1・全6問中1問目・写真に合う描写）→ 再生ボタン（0.75倍／標準）→ 写真を大きく → (A)〜(D) を1行に並べた回答ボタン → 前へ／解答と解説を見る」。スクロール不要（390×844、360×600 で確認） | `src/components/toeic/toeicPageModel.ts`, `src/data/toeic/toeicListeningData.ts`, `src/data/toeic/toeicPart1Kit.ts` |
| 写真の枠 | 第2問のイラストと同じ部品（QuestionFigure）で出す。残りの高さいっぱいに広げる。写真ファイルがまだ無いときは、枠の大きさはそのままで「写真は準備中です」を出す（部品に `missingLabel` を追加。渡さない画面は今までどおり） | `src/components/QuestionFigure.tsx`, `src/components/ProblemPane.tsx`, `src/types/curriculum.ts` |
| 音声 | MP3 を置いて `index.json` を更新しビルドし直すと自動で MP3 再生に切り替わる。無いあいだはブラウザの読み上げ（A〜D を順に読む）で代用する。Part 1 は1回読みなので「2回」ボタンは出ない | `src/data/toeic/toeicPart1Kit.ts` |
| 解答後の解説 | 第2問と同じ解説画面になる（正誤、(A)〜(D) の英文、和訳、スクリプト） | `src/components/explanation/helpers.ts` |

Part 2〜4 は今までのページ式のまま。

**戻し方**：このコミットを revert する。

## 2026-12-21 TOEIC リスニングを Part 1〜4 に分け、Part 1（写真描写）を新設

| 場所 | 変更 | ファイル |
|---|---|---|
| TOEIC のタブ | 「リスニング」1本だったものを「Part 1」「Part 2」「Part 3」「Part 4」の4つに分けた（Part 5〜7 と同じ見え方）。Part 1 は1回6問、Part 2 は1回6問、Part 3・4 は1回3問。全15回 | `src/data/toeic/toeicListeningData.ts` `toeicListeningPage.ts` `src/components/ChapterSelection.tsx` |
| Part 1（写真描写） | 写真を1枚出し、音声で (A)〜(D) を聞いて選ぶ。90問（15回×6問）。写真ファイルが無いときは「写真は準備中です」の枠を出して演習は続けられる。採点後に写真の内容の説明を出す | `src/components/toeic/ToeicP1Photo.tsx` `ToeicPageQuiz.tsx` `toeic-page.css` `src/data/toeic/toeicPart1*.ts` |
| 音声 | Part 2〜4 のファイル名は今までどおり。Part 1 は `tpl_rNN_p1_q1〜q6.mp3`（90本）。取り込みスクリプトも Part 1 に対応（合計210本） | `scripts/toeic-listening-audio/import_mp3.py` |
| 画像・音声のプロンプトPDF | Part 1 の写真90枚ぶんの画像生成プロンプトと、ElevenLabs v4 の音声台本90本ぶんの2つのPDFを作る道具を追加 | `scripts/toeic-listening-audio/export-part1.mts` `build_part1_pdfs.py` `docs/toeic_listening_part1/` |
| 写し込みチェック | Part 1 の追加解説も、英文法・ほかの問題の文章と5語連続で一致しないか確かめる | `scripts/check-toeic-notes.mts` |

**注意（保存データ）**：単元ID が `tpl_1` から `tp1_1`〜`tp4_1` に変わったため、以前 `tpl_1` で解いた記録は新しい Part 2〜4 には引き継がれない。

**戻し方**：この変更のコミットを revert する。写真・音声ファイルは別に入れるものなので、revert しても消えない。

## 2026-12-20 共通テスト2027完全予想問題：リスニング音声をアプリで再生・PDFを本番の冊子レイアウトに

| 場所 | 変更 | ファイル |
|---|---|---|
| マイPDF → 共通テスト予想問題 → 2027リスニング | 既存の「音声を聞く（24トラック）」ボタンに接続。開くと「通しで聞く（本番と同じ流れ）」と大問ごとの24トラック。ボタン高さ44px。通し音声は24トラックを2秒の無音でつないだ約40kbpsのmp3 | `src/data/kyotsuMockAudio.ts` `public/prints/kyotsu_assets/audio/kyotsu_l6_*.mp3` `public/prints/kyotsu_assets/full/kyotsu_l6_full.mp3` `scripts/gacha-prints/kyotsu_mock/make_audio_2027.py` |
| マイPDF・PDF詳細の窓（音声ボタンを開いたとき） | 実画面確認（320×568／375×667／390×844／1280×800）で、窓の中身が窓より長いと表紙の行が縮んで題名に重なる不具合を見つけたので修正（行を内容の高さに固定）。「音声を聞く」「通しで聞く」と各トラックのボタンは全サイズで高さ44px以上・文字12px以上・横はみ出しなし。窓の中身は窓内でスクロール | `src/components/growth-hub.css` |
| 2027 リーディング／リスニングPDF | 本物の2026年本試験の冊子に合わせた版面に変更。用紙は本番と同じB5、見出しは「第1問（配点 6）」の素のタイトル、選択肢は縦1列の①〜④、設問の指示文は英語の地の文（リーディング）、Q1のメッセージは話者アイコン＋名前つきの吹き出し。下中央に「― n ―」。リーディング31ページ・リスニング25ページ。ガチャ第1〜5回のPDFは従来のA4のまま（モードを分離） | `scripts/gacha-prints/kyotsu_mock/render.py` `build_2027.py` `set6_r1〜r3.py` `src/data/kyotsu2027Prints.ts` |
| 2027 リーディングPDF・本文の分量と難しさ | 実物2026年本試験の英文を単語頻度（wordfreq）・文の長さ・語数で測って合わせた。本文＋設問＋選択肢は約5,030語（実物5,018語）、平均文長14.5語（実物13.6語）、低頻度語（Zipf3.5未満）は約3.5%（実物4.5%）。第2問（コメント1件追加）・第4問・第5問・第6問（学校の場面の段落を追加）・第7問・第8問は記事・資料A・意見6人分（Source B）を論説調に書き直し（増量だけでなく文体も実物の論説文に寄せた）。設問の正解・配点は変更なし | `scripts/gacha-prints/kyotsu_mock/set6_r1〜r3.py` |
| リスニングPDF・問9〜11 | 絵に差し替え済み（問5〜11の7問すべて）。前の「未対応」は解消 | `assets/img/kyotsu2027_l_q05〜11_pics.jpg` |

## 2026-12-20 共通テスト予想問題PDF（2027年完全予想）：大問ごとの見出しタブ・リスニングの絵と選択肢の整え直し

| 場所 | 変更 | ファイル |
|---|---|---|
| リーディング／リスニングPDF（全ページ） | ページ右上に、いま解いている大問のタブ（黒地に白文字「第3問」など）。解答用紙・正解と配点・各大問の解説にも付く。書名は右下へ移動。ガチャの予想問題第1〜5回のPDFにも同じ仕組みを入れた（次回の再生成から反映） | `scripts/gacha-prints/kyotsu_mock/render.py` `build.py` `build_2027.py` |
| リスニングPDF・絵の選択肢 | 文章カードの「［絵］…」を、行の高さが文章量に合わせて自動で伸びる枠に変更（切れ・はみ出しなし）。枠の下に①〜④を本番どおり配置 | `render.py` |
| リスニングPDF・問5〜8 | 4枚組のイラスト（白黒）を取り込み。問5（猫と窓）・問6（はしごとドア）・問7（OPEN/CLOSEDの札）・問8（かばん）。各コマの内容は台本の正解どおりかを画像で確認済み。PDFは21ページ・約1.1MB | `assets/img/kyotsu2027_l_q05〜08_pics.jpg` `build_2027.py` |
| リスニングPDF・問9〜11 | **未対応**（画像生成のクレジット切れ）。当面は文章カード「（イラストの内容）」のまま。絵ができたら `assets/img/kyotsu2027_l_q09〜11_pics.jpg` を置いて再生成するだけで差し替わる | `build_2027.py` |

## 2026-12-20 タイムライン：「フレンド」と「みんな（公開）」の2つに

| 場所 | 変更 | ファイル |
|---|---|---|
| 設定 → タイムライン | 上部に2タブ（フレンド／みんな（公開））。フレンド＝従来どおり自分＋フレンド。みんな＝プロフィールを公開している全員（フレンドでなくても見える）。タブは高さ44px以上・文字13px。表示中のタブだけ購読し、裏に回ったら止める（読み取りは常に最大20件）。みんなの一覧ではフレンドに「フレンド」印。ブロック済み・不適切ニックネームの除外は両方に適用。公開の購読はルール更新前だと permission-denied になるので、専用の案内文を出す | `src/features/solvefeed/SolveFeedPanel.tsx` `src/features/solvefeed/solveFeedClient.ts` `src/features/solvefeed/solve-feed.css` |
| firestore.rules | **このリポジトリでは未変更**（運営が別途変更）。公開タブはルールが「ログイン中なら solve_feed を list できる」になって初めて動く | `firestore.rules` |

## 2026-12-18 2027年1月 共通テスト「完全予想問題」（英語リーディング・リスニング）を全員に配布

| 場所 | 変更 | ファイル |
|---|---|---|
| マイPDF・共通テスト予想の棚 | 英語リーディング（25p）と英語リスニング（21p・スクリプト全訳つき）を追加。既存の予想問題PDFと同じ表紙・レイアウト。ガチャ・ショップには出ない | `src/data/kyotsu2027Prints.ts` `src/battle/core/growthItems.ts` `src/battle/core/printShelves.ts` `public/prints/print_kyotsu2027_*` |
| アプリ起動時 | 起動画面を抜けた後、アカウント（ゲスト含む）ごとに1回だけマイPDFへ追加。受け取り済みの印は同期で端末をまたいで共有 | `src/hooks/useKyotsu2027Grant.ts` `src/battle/data/growthStore.ts` `src/App.tsx` |
| ホームのプレゼント画面 | 届いた最初のホーム表示で1回だけ「プレゼントが届きました！」を重ねて出す（表紙2枚・マイPDFで見る／あとで見る）。縦も横も1画面・スクロールなし・ボタン44px・文字12px以上。見せた印（`present:kyotsu2027`）も同期で共有し、再起動しても自動では出ない | `src/components/Kyotsu2027PresentModal.tsx` `src/components/kyotsu-present.css` `src/components/Home.tsx` `src/battle/data/growthStore.ts` |
| お知らせからの再表示 | 更新履歴のカードに「プレゼントをもう一度見る」ボタン（`action:'present_kyotsu2027'`）。押すとお知らせを閉じてプレゼント画面を開く | `src/components/UpdateNoticeModal.tsx` `src/data/updateNotices.ts` |
| お知らせ | 更新履歴に1件追加 | `src/data/updateNotices.ts` |
| 制作ツール | 問題データ（set6）・PDF生成・ElevenLabs台本PDF・画像生成指示書PDFの生成スクリプト | `scripts/gacha-prints/kyotsu_mock/` |

## 2026-12-18 TOEIC リスニング音声（ElevenLabs）120本を取り込み

| 場所 | 変更 | ファイル |
|---|---|---|
| TOEIC リスニング（全15回 × Part 2 ×6問・Part 3・Part 4） | これまで第1回 Part 3 の1本しか無かった MP3 を、ElevenLabs で作った120本すべてに差し替え。`index.json` に120本が載るので、どの回でも Web Speech ではなく MP3 が再生される（第1回 Part 3 は新しい音声に置き換え） | `public/audio/toeic_listening/*.mp3` `public/audio/toeic_listening/index.json` |

## 2026-12-18 TOEIC のPC版：採点後の解説を左右2列に・画面幅を使い切る

| 場所 | 変更 | ファイル |
|---|---|---|
| Part 5 の採点後（PC・1024px以上） | これまで採点後は幅880pxの1列で、1440×900 だと約3.9画面分スクロールしていた。英文法の答え合わせと同じ左右2列にした（約2.1画面分）。列ごとに縦へ積む（`.tp-col`）ので、解説の長さが違っても行の空白ができない。幅は画面に合わせ、1600px以上は1480px・それ未満は1280px（`--tp-w`） | `ToeicPageQuiz.tsx` `toeic-page.css` |
| 結果の帯（このページ n/6問正解） | 縦に4段積んでいたのを、左＝点数・時間・分野別、右＝○×の印の横長1段に。問題の列と同じ幅いっぱいに | `toeic-page.css` |
| リスニング（PC） | 幅960pxの1列をやめ、左に音声カード（スクロールしても付いてくる）、右に設問の2カラムに。採点後は左のカードにスクリプト・全訳が最初から開き、右の解説と見比べて読める | `toeic-page.css` `ToeicListeningAudioBar.tsx` |
| Part 6・7（PC） | 文書の左列の幅を `--tp-w` に合わせ、固定位置の文書が画面の高さに収まるよう調整。上の時間バー・ヘッダー・下のボタン帯を少し低くした | `toeic-page.css` |
| スマホ・タブレット（1023px以下） | 変更なし（`.tp-col` は間隔を継承するだけで、今までと同じ1列の並び） | — |

## 2026-12-17 マッチング画面・文法の結果画面を1画面に収める／ElevenLabs v4 用の台本PDF

| 場所 | 変更 | ファイル |
|---|---|---|
| 文法の結果画面（「N/5問正解」） | 小さめの端末（360×640・375×667・390×844）で内容が縦にあふれてスクロールが出ていた。画面の高さに応じて5段階で詰める：①900px以下＝棒グラフを畳み、リング84px・余白を縮小 ②700px以下＝リング72px・「番号を押すと…」の補足を省く ③720px以下＝とびら君の絵を省き吹き出しと獲得報酬だけ残す ④600px以下（320×568）＝副文・見出しを省く。`.gp-result-summary-body` 配下に限定したので、解説・TOEIC・ガチャの結果カードは変わらない。ボタンは44px以上・文字は12px以上のまま | `src/components/grammar/grammar-page.css` |
| マッチング待ち・成立画面 | 360×640 でレーダー画面が約9pxあふれ、320×568 では成立画面が約70pxあふれていた。高さ820／700／600px以下で、レーダー・見出し下の余白・2人の絵の帯・成立アイコンを段階的に縮小。成立画面に `.arena-found-content` を付与 | `src/styles/game-dashboard.css` `src/battle/ui/BattleMatching.tsx` |
| 全国対戦・開始準備画面 | 相手カードに志望校・学習時間・ひとことが付くと375×667以下であふれていた。カードの余白・アイコンを縮め、ひとことは2行（700px以下は1行）に。700px以下は上の2人の絵の帯を省略（同じ情報が相手カードにあるため）。`.arena-ready` を付与 | `src/battle/ui/opponent-card.css` `BattleAiRoomScreen.tsx` `BattleRoomScreen.tsx` |
| ElevenLabs v4 用の台本PDF | v4 は SSML の `<break>` を読まないため、間を `[pause]`／`[long pause]` に置き換えた台本を新規作成。話者は 男1・女1（Part 2・Part 3）／男2・女2（Part 4）で指定。全120本・32ページ | `scripts/toeic-listening-audio/export-manifest-v4.mts` `build_elevenlabs_v4_pdf.py` |

## 2026-12-16 TOEIC リスニングの再生ボタンが無反応に見える問題の対策

| 場所 | 変更 | ファイル |
|---|---|---|
| TOEIC リスニング再生 | 収録MP3は120本中1本（第1回Part3）のみ。他は端末の読み上げ（Web Speech API）で再生する作りで、読み上げが鳴らない端末では何も起きず無反応に見えていた。依頼後4秒たっても鳴り始めない／鳴らずにエラー終了／読み上げ非対応のときは再生状態を戻し、赤い帯で「この端末では音声を再生できませんでした」と理由を出す。古い再生の遅れた通知は世代番号で無視 | `src/utils/toeicListeningAudio.ts` `src/utils/listeningSpeech.ts` `src/components/toeic/ToeicListeningAudioBar.tsx` `toeic-page.css` |
| テスト | 鳴らない端末／即エラー／正常／トラック切替時の失敗通知を確認する5件を追加（偽の speechSynthesis。実機の音声合成は未検証） | `tests/toeicListeningAudioFail.test.ts` |

## 2026-12-15（続き） ランキング表示の高速化・お知らせ追加・整理

| 場所 | 変更 | ファイル |
|---|---|---|
| ランキング（全国／フレンド） | 前回の表を先に出して裏で最新に差し替え（初回だけ骨組み）。自分の登録確認(ensure)を表の読み込みと並行にした（以前は先に待っていた）。表と自分の戦績も同時に読む。再読み込みボタンは15秒以内の再取得も強制的に読み直す | `src/components/Leaderboard.tsx` `src/battle/data/battleRanking.ts` |
| ランキング（学習時間） | 前回の表を先に出す。自分の学習時間の書き込み(refresh)を表の読み込みと並行にし、自分の行だけ端末の最新値にそろえる | `src/components/Leaderboard.tsx` |
| フレンド順位 | 10人ずつの問い合わせを1組ずつ順番に待っていたのを同時に投げるよう変更。一部失敗しても読めた分で表示（従来どおり） | `battleRanking.ts` |
| 先読み・共有 | 対戦画面を開いた時点で全国の表と自分の戦績を先読み。自分の戦績／フレンドuidの同時読み取りは1回にまとめる。対戦ホーム・対戦プロフィールは前回のレートを初期表示に使う | `BattleMode.tsx` `BattleHome.tsx` `BattleProfile.tsx` `src/utils/friends.ts` |
| 共通部品 | 前回の結果を出すための小さなキャッシュ（メモリ＋localStorage・24時間で失効・同時読み込みの合流）を新設 | `src/utils/swrCache.ts` |
| お知らせ | 11-21〜12-15 の更新を利用者向けの言い方で12件追加（ガチャ演出／リスニング全数見直し／根拠ジャンプ／ホーム歩行／広告バナー余白／タイムライン／タイトル改訂／単語帳／ランキング高速化 ほか）。書式テストを追加 | `src/data/updateNotices.ts` `tests/updateNotices.test.ts` |
| 品質の見直し（同日・続き） | ①対戦でレートが動いた直後（対人・ボット戦とも）は、前回の表・戦績を捨てて必ず読み直す（試合前のレートが出ない）。②ログアウト時にキャッシュを全消去（別アカウントにフレンド順位が残らない）。③使っていなかった `peekFriendUids` 等を削除。④お知らせの文面を、コードで裏が取れた表現に修正（根拠ハイライトは「再生に合わせて」ではなく「押さえたい表現のタップで」） | `battleRanking.ts` `ghostRating.ts` `googleAuth.ts` `swrCache.ts` `friends.ts` `updateNotices.ts` |
| 整理 | 単語帳の選択画面の刷新で使われなくなった `.fd-range-*` CSS 27行を削除。VocabQuiz の冒頭コメントに✓だけ開始を追記 | `foundation.css` `VocabQuiz.tsx` |

**戻し方**：各ファイルを `git revert`。キャッシュは localStorage の `swr_v1:*` に入る。消しても次の取得で作り直される。

**正直な注意**：実機・本番のFirestoreでの体感時間は未計測（テストは Firestore をモックして「同時に投げているか」「通信が減るか」を確認）。キャッシュを先に出すので、他人の順位が一瞬だけ古い値で出て、数百ミリ秒〜数秒後に差し替わることがある。

## 2026-12-15 単語帳の選択画面・タイムライン共有・ガチャ2段階・勝利動画

| 場所 | 変更 | ファイル |
|---|---|---|
| 単語帳（選ぶ画面） | 4択の「出題の設定」と同じ並びに変更（上＝レベルのタブ／中＝目標・100語ごとの範囲（✓の進み具合つき）・条件／下＝青い開始ボタンと「続きから」）。演習する画面（単語帳）は変更なし | `src/components/FoundationWords.tsx` `foundation.css` |
| 英単語の4択 | 設定に「✓をつけた語だけ」ボタンを追加（単語帳で ✓ をつけた語・いま選んでいる範囲の中・問題数／順番／向きは設定どおり） | `src/components/VocabQuiz.tsx` |
| タイムライン | 「共有中／共有オフ」ボタンを廃止。マイページの「プロフィールを公開」がオンなら自分の満点・称号・勉強時間が自動で流れる。非公開に保存したら流した分も消える | `solveFeedClient.ts` `SolveFeedPanel.tsx` `solve-feed.css` `MyProfileCard.tsx` |
| ガチャ | 演出を2段階に。1段目「ボタンを押せ！」（タップ待ち・レア度は出さない）→ 押すと従来の確定演出。1段目にも「結果を見る」 | `src/components/GachaReveal.tsx` `gacha-summon-theater.css` |
| 対戦の結果 | 勝ちの動画も流し終わったら枠ごと外す（最後のコマ・ポスター画像を残さない） | `src/battle/ui/BattleResult.tsx` `battle-result-review.css` |

**戻し方**：各ファイルを `git revert`。旧タイムラインの端末内の共有フラグ（`solve_feed_share_v1_*`）は使わなくなっただけで、残っていても害はない。

## 2026-12-14 タイトル画面の大改訂：アイテムのカードが背景に浮かぶ（オレンジのボタンととびら君の動画は変更なし）

- **変えなかったもの**：オレンジの「はじめる」ボタン（マークアップ・CSS・サイズ・影・光る動き）と、とびら君の動画（`AlphaCinematicClip`／`.launch-box`／丸い背景プレート）。`tests/titleScreenOverhaul.test.ts` が「`.launch-start` の CSS 行が改訂前と同一」「動画まわりの props が同じ」を確かめる。
- **アイテムが浮かぶ UI**（`LaunchScreen.tsx` の `.launch-floaters`）：とびら君の丸い背景の周りに、白いカード4枚（演習／共通テストまで◯日／オンライン対戦／復習）が浮かび、ゆっくり上下する。`pointer-events:none` でタップは邪魔しない。スマホはアイコン＋短い名前、PC は説明の1行つき。残り日数は小さな文字から大きな数字のカードに格上げ。
- **背景**：紙色のベタ塗りをやめ、上は空色・中央は明るく・下はあたたかい色のにじみに。♪ ✦ ● が下からゆっくり昇る（`.launch-atmos`）。
- **整理**：機能チップ列（演習／復習／オンライン対戦）と小さな残り日数は、カードに統合して削除。小見出し「共通テスト 英語リスニング」を追加（背の低い画面とPCでは畳む）。「学びの扉」は半透明の白い枠に。
- **動き**：opacity／translate／scale だけ。`prefers-reduced-motion` では静止、`data-perf=lite` では粒を消して入場のみ。
- **確認**（390×844／375×667／320×568／1280×800、通常・低スペック・動き減らす）：ページのスクロールなし・横あふれなし、カード同士・カードと「はじめる」／ロゴ／BGM／学びの扉の重なり 0、12px 未満の文字なし、学びの扉・はじめるは高さ44px。tsc、関連テスト66件は通過。
- **正直な注意**：①375×667 ではチップ列が無くなった分、ステージが広がり、とびら君の表示が 258px→298px に大きくなった（動画自体は無変更で、入れ物の大きさに追従）。②「はじめる」の位置は上の要素が変わったため少し動いた（390×844 で 628→610）。③BGM ボタンがロゴ右端にかかるのは改訂前から。④**実機 iPhone は未確認**。

## 2026-12-13 対戦の選択画面に動き／ホームの装飾ズレ／タイムラインに称号と勉強時間／ガチャが落ちる件の対策

- **対戦の選択画面（教科・AIの強さ・単元・問題数）**：カードとボタンを他の画面と同じ「下に太めの縁がある立体ボタン」に統一（`src/battle/ui/battle-select.css`）。開くとき順に下から出る・押すと2.5px沈む・矢印が丸い白ピルでホバー時に少し動く・選んだ問題数がポンと弾む。動きは opacity／translate／scale／rotate だけ。`prefers-reduced-motion` では全部止め、`data-perf=lite` では短くする。戻る／ⓘ は上のバーに固定し、中身だけスクロール（320×568〜1280×800 で確認）。
- **ホームのトビラ君の装飾ズレ**（`TobiraMotion.tsx`）：原因は4つ。①WebP のループが 1866ms・動画が 1833ms で、周回ごとにズレが溜まる → `webpMs` を持たせて位相を合わせた。②`currentTime` は画面に出ているコマより先に進む → `requestVideoFrameCallback` の `mediaTime` を使う。③画面を戻したとき WebP がどのコマから始まるか不明 → blob URL で読み直し、次の rAF から 0 コマ目で始める。④裏に回ると動画が止まったまま → 戻ったら再開。テスト追加（`tests/tobiraMotion.test.ts`）。**実機 iPhone（WebP の経路）での同期は未確認**。
- **タイムライン**：満点に加えて「称号を手に入れた」「今日◯分勉強した（15分ごと・毎日リセット）」も流れる。`firestore.rules` に `kind` ごとの検証を追加（称号は作成のみ、勉強時間は分が増えるときだけ更新・10分以上あけて）。**`firebase deploy --only firestore:rules,firestore:indexes` が必要**。ルールのエミュレータテスト12件、単体テスト21件は通過。
- **ガチャで急に落ちる件**：開発環境では再現できていない（端末のメモリ不足が疑わしい）。落ちる原因になりうるものを減らした。
  - 全画面 Canvas：dpr を最大1.5（低スペックは1）、実画素数 160万以下、粒を減らす、稲妻は通常端末のみ、裏に回ったら描画停止、閉じるとき 0×0 にして解放（`gachaRevealSafety.ts`）。
  - 動画：第2幕に入ったら1本目（デュオ）を止める＝同時デコードを2本にしない。閉じるとき `src` を外して `load()`（デコーダ解放）。
  - CSS：全画面の `filter`（invert／contrast アニメ）をやめ、重ねた板の opacity で同じ見た目に。第2幕の動画の `blur` を外した。低スペックでは drop-shadow の重ねがけも省く。
  - 保険：演出中に裏へ回ったら結果へ進む／演出が予定より4秒長引いたら結果へ進む／演出が例外を出しても `GachaRevealGuard` が結果画面へ進める（抽選と保存は演出の前に終わっている）。
  - 確認：N を引いて 演出（第1幕→第2幕）→結果 まで 390×844（通常・低スペック）・320×568・1280×800 で完走、コンソールエラーなし。テスト `tests/gachaRevealSafety.test.ts` 13件。**実機で落ちなくなったかは未確認**。

## 2026-12-11 設定の「クラス」を「タイムライン」に：フレンドの満点がオープンチャット風に流れる

- 設定のタブ「クラス」を「タイムライン」に入れ替え（`src/features/solvefeed/`）。フレンド（と自分）が回を **全問正解で解き終えたとき** だけ、「ニックネーム／単元／第◯問 第◯回／N/N 全問正解／◯分前」が吹き出しで流れる。読むだけ（自由な書き込み・返信なし）。見える相手はフレンドだけ。
- 共有は **初期オフ**。オフのあいだだけ赤いボタン「共有オフ：満点は流れません ▶ オンにする」を出す（オンのときは緑の「満点を共有中／オフにする」）。オフにすると流した分も消す。アカウント削除でも消す。
- Firebase を使いすぎない設計：書くのは満点の1回だけ（1つの回につき1件を上書き＝履歴が増えない・60秒以内の再書き込みは端末とルールの両方で拒否）。読むのはこの画面を開いて前面にいる間だけ（20件・変更分のみ・フレンド一覧は開いたとき1回・ポーリングなし）。復習・やり直し・ゲストでは流さない。
- `firestore.rules`（`solve_feed`：本人とフレンドだけ読める／満点だけ作れる／連絡先らしい文字は拒否）と `firestore.indexes.json`（uid 昇順＋at 降順）を追加。**公開前に `firebase deploy --only firestore:rules,firestore:indexes` が必要**。
- クラス／先生ダッシュボードのコードは消さず眠らせた（`ClassPanel` など）。設定の「クラス」タブにあった先生ダッシュボードへの入口ボタンはなくなった。
- 仕上げ（同日）：一覧は一覧の中だけを下へスクロール（設定画面全体を動かさない）／読み込み失敗には「もう一度読み込む」／フレンドが0人のときは「フレンドを追加する」でフレンドのタブへ案内／背の低い画面（320×568）では注意書きを1行にして一覧を広く（164px→209px）。設定画面の実物（ProfileModal）に組み込んだ状態を 320×568・375×667・390×844・1280×800 で確認し、タブ・赤/緑ボタン・吹き出しが下ナビと重ならないことを確認。
- 確認：ルールのエミュレータテスト8件、単体テスト14件、tsc、build:demo は通過。画面は 320×568／375×667／390×844／1280×800 で、ページのスクロールなし・横あふれなし・12px 未満の文字なし・ボタン44px以上（モックのデータで確認。実機・実Firebaseは未確認）。

## 2026-12-09（続き2） タイトルBGM：OPをスキップしても途切れず・繰り返さない

- 原因（`src/components/TitleBgmControl.tsx` の `startBgmFromBeginning`）：OPをスキップしてタイトル画面へ移ると、「再生位置が0.08秒より進んでいたら頭に戻す」処理が走り、BGMがその瞬間に最初から鳴り直していた（スキップのたびに曲が切れて頭出しされる）。
- 修正：一度0.00秒から鳴り始めたら二度と巻き戻さず、そのまま続きを流す。BGMは従来どおり1回完結（ループなし・15秒で自然終止・終わったら再開しない）。「はじめる」／学びの扉へ移るときは従来どおり止まる。ミュート・設定でBGMオフ・自動再生ブロック時の挙動は変更なし。
- 確認（Chromium・BGMのタイマー実測）：OP開始4秒でスキップ → BGMは4.30秒 → タイトル画面4.81秒 → … → 15.00秒で終了（途切れ・頭出しなし、終了後は再開しない）。スキップなしでも OP 後に15.00秒で終了したまま繰り返さない。`tests/alphaCinematics.test.ts` に巻き戻し禁止の確認を追加。実機iPhone（音声の自動再生制限つき）は未確認。

## 2026-12-09（続き） タイトルのトビラ君：切り抜きの質をさらに改善（消しゴムの穴・輪郭のギザギザ・ヘッドバンド）

- `scripts/launch/rebuild_title_tobira_from_greenscreen.py` の `refine_edges` を改良し、全124コマを再生成：
  - 消しゴム：白い面が三角形に透けていた（右手に持っているコマ）。体より下（元動画 y≥430）だけ、元素材の透明度の外側にも「白・灰色／赤橙／青」の色の所を取り戻せるようにして埋めた（`WIDE_GROW`／`WIDE_Y0`）。ジャンプ中に下半身のまわりを飛ぶ金色・緑の光の粒は色で除外。
  - ヘッドバンド：細い白い帯がキラキラ除去で削られて途切れていたので、灰色の細い帯は「削る対象」から外した（金色の欠片は従来どおり除去）。
  - 輪郭：階段状のギザギザを減らすため、アルファを少しぼかして0.5を中心に立ち上げ直す処理を追加（`SMOOTH_SIGMA`／`SMOOTH_GAIN`）。
- 確認：クリーム／濃紺／マゼンタ背景で 0・20・44・56・70・88・100・123 コマを拡大して目視（消しゴムの穴なし、ジャンプ中の下半身にゴミなし）、iPhone用の上下スタックMP4とWebMの合成差は平均1未満。サイズ webm 780,988B／sbs 685,611B／poster 72,358B／landed 108,500B（各1MB未満）。足の位置は poster 558／landed 594（テスト条件内）。実機iPhoneは未確認。

## 2026-12-09 タイトルのトビラ君：ジャンプ中のキラキラ残りを除去・動画の最後のコマで止める／ホームのトビラ君の表示を速く

- 切り抜き（`scripts/launch/rebuild_title_tobira_from_greenscreen.py` に `strip_sparkles` を追加。全124コマを再生成）：
  - ジャンプ中（約44〜90コマ）に、頭の周りの金色の星・光の粒の端と、背景の緑がにじんだ細かい欠片が縁に残っていた。
  - 元動画の色で「金色〜クリーム色（赤≒緑で黄みがある）の塊」と「緑がにじんだだけの縁」を見分けて透明にし、そのあとに残る細い茎状の飛び出し（半径8px未満）を削る。ヘッドホン（灰色）・顔（肌色）・ペンシル・三角定規は対象外。頭まわり（元動画 y<430）だけに限定。
  - 確認：46・50・53・56・58〜88コマを紫背景で拡大して目視（星・緑の欠片なし）、iPhone用の上下スタックMP4（56コマ）も同様。サイズ webm 786,781B／sbs 689,455B／poster 71,194B／landed 110,308B（各1MB未満）。足の位置は変更なし。
- タイトルの「動画 → 写真」の差し替えを廃止（`AlphaCinematicClip.tsx` に `keepLastFrame`、`LaunchScreen.tsx`、`launch-screen.css`）：
  - 動画が終わったら静止画に替えず、動画の最後のコマをそのまま残す（Android=WebM／iPhone=Canvas とも）。スキップしたときも最後のコマへ飛んでから止める。
  - 静止画（landed＋まばたき）は、動画が再生されなかった端末（動きを減らす設定・データセーバー等）の代役としてだけ残す。きせかえ中のトビラ君は従来どおり専用ポーズへフェード。
  - 確認：Chromium 3サイズ（393×852／375×667／320×568）で終了後3秒間ピクセル差0、静止画プレートなし。iPhone Safari を名乗らせたCanvas方式でも最後のコマが残ることを確認（実機iPhoneは未確認）。
- ホームのトビラ君（`TobiraMotion.tsx`／`tobira-motion.css`／`main.tsx`）：
  - 原因は、ホームを開くと「静止画を外して空の動画の箱に差し替え」てから動画を読み込み始めていたこと。動画（約350KB）が届くまで、とびら君が消えて見えた。
  - 動画は見えない状態で先に読み込み、最初のコマが届いてから静止画と入れ替える。また、アプリ起動後の空き時間に歩く動画と静止画を先読みする（`warmHomeMascot`）。動かさない設定（動きを減らす・データセーバー・低スペック）では先読みもしない。
  - 計測（Chromium・動画の配信を2.5秒遅らせた場合）：静止画は約0.2秒で表示され、空白（何も出ない時間）はなし。以前は動画の箱に替わった時点で空白になっていた。

## 2026-12-07 スマホ広告バナー上の余白の復活（ガチャ「動画で1回」の隠れ）・ミッション/ラッシュの重なり修正・タイトル動画のトビラ君の足切れ修正

- ガチャ画面（`src/components/gacha.css`）：
  - 原因は `--app-nav-h`（ナビ＋広告＋余白）が `.mana-hub-gacha` と `.compact-gacha` で二重に引かれ、バナー内容が高すぎて「動画で1回」が広告バナーの下に潜っていたこと。
  - `.gacha-room` をコンテナクエリ化（`container-type: size`）し、高さが足りない時だけ「ひとこと吹き出し → スワイプ案内 → リンク → 候補の縮小 → 候補」の順に低優先の内容を畳み、引くボタンが常に広告バナーの上に残るようにした。広告枠は削除していない。
  - 実測（広告上端 − 「動画で1回」下端）：393×852(+safe 34) 28px / 390×844 39px / 375×667 53px / 320×568 74px / 360×740 18px / 412×915 101px（修正前は最大 −123px）。
- ミッション／ラッシュ（`src/components/growth-hub.css`）：`.mana-hub-missions, .mana-hub-rush` に `height: calc(100% - var(--app-nav-h, 0px))` を追加し、スクロール領域の末尾が広告バナーの裏に回らないようにした（末尾＝広告上端−10px）。
- タイトル画面のトビラ君（`public/cinematics/title_tobira.webm` / `title_tobira-sbs.mp4` / `title_tobira-poster.webp` / `title_tobira-landed.webp`）：
  - 原因は素材そのものが y=530 で切れて足が無かったこと（CSSではない）。
  - 足まで写っている元動画（グリーンバック、`scripts/launch/source/tobirakun_green_screen.mp4`・768×1344・124コマ）から、全124コマの下半分（y≥505）を青−緑の差で抜き直して足先まで入れた。上半身は今までの精緻化済みの切り抜きをそのまま使う（絵の継ぎ足しではなく、動画に写っている実際の足）。
  - 再生成は `python3 scripts/launch/rebuild_title_tobira_from_greenscreen.py`（元の素材を git の 09c82e32 から取り出すので、何度実行しても同じ結果）。
  - 足の下端：ポスター559px・着地594px・動画（Android／iPhone用とも）最大597px（修正前は530px）。サイズは各1MB未満（webm 788,356B／sbs 685,836B／poster 71,720B／landed 108,798B）。
  - 細部の切り抜きの仕上げ（`refine_edges`、同じスクリプト内、全124コマ）：元動画の高解像度のまま緑背景からの距離で輪郭を引き直し、①右手の消しゴム・ヘッドホンの欠け、②ドアノブの穴と白い点・扉と顔の境目の欠け、③縁の緑／白のフチ取り（背景色を引き算して色を戻し、縁を0.2だけ内側へ）を直した。ヘッドホンの内側の本当に透けている隙間は透明のまま残し、体から離れたキラキラ・光の粒は拾わない。
  - 他画面も確認：ホームの歩き動画（`public/tobira-motion/walk.webm`）は足まで写っているので変更なし。ホーム／学習／ランキング／設定／成長各ページ／対戦／ファウンデーションも追加の切れなし。
- テスト：`tests/adBannerGapTitleFeet20261207.test.ts`（ガチャのコンテナクエリ、ミッション/ラッシュの高さ、タイトル素材の足）。
- 対象：`src/components/gacha.css`、`src/components/growth-hub.css`、`public/cinematics/title_tobira*`、`scripts/launch/rebuild_title_tobira_from_greenscreen.py`、`scripts/launch/source/tobirakun_green_screen.mp4`、`tests/adBannerGapTitleFeet20261207.test.ts`。
- 戻し方：この変更を revert（元の動画素材もgit履歴に残る）。

## 2026-12-07 第1問B 第8回 問1：イラスト①が④とほぼ同じ絵で正解が2つに見える不具合を修正

- 利用者の報告：①と④が同じ内容に見える／解説の選択肢に同じ内容が2つある／どちらが姉か絵から分からない。
- 原因：①（ピアノの子＋ギターの子）が④（ギターの子＋ピアノの子）の左右入れ替えだった。音声は楽器しか言わないので、①でも④でも成り立っていた。
- 対応：①を「ギターの子＋フルートの子（ピアノなし）」に描き直し（①のコマだけ差し替え、②③④・音声・正解④は変更なし）。解説の「イラストの内容」も新しい絵に合わせて書き直し、決め手を「ギターとピアノの両方がそろうのは④だけ」と明記。妹／友達は絵から見分けられないことも解説に記載。
- 他のAIで再生成できるよう、プロンプトと参照画像を `docs/listening_image_prompts/` に保存。
- 対象：`public/listening_q1b/el1B_set8_q1.jpg`、`src/data/englishListeningQ1BProblems.ts`、`EXPORT_MANIFEST.json`、`tests/listeningUserInquiries20261207.test.ts`、`docs/listening_image_prompts/`。
- 戻し方：この変更を revert。

## 2026-11-15 単元・回一覧の「満点 0/3」廃止と明確な進捗表示への刷新 ＋ 学習成果4指標の実データ導入

- 「満点 0/3」表記の廃止と「何問中何問進捗があったか」の明確化（`UnitCard.tsx` / `ChapterSelection.tsx` / `ReadingQuiz.tsx`）：
  - 単元カード（`UnitCard`）のバッジから「満点 0/3」等の表記を完全に撤廃し、未着手は `0/N問`（英文法は `0/N回`）、進行中は `X/N問 完了`（英文法は `X/N回 完了`）、全問完了時は `全N問 完了`（`全N回 完了`）を直感的に表示。
  - リスニング・TOEIC® の回選択一覧（`ChapterSelection`）の上部サマリーを `進捗 X/N回（全N回）` に統一し、各回カードも「満点 0/3」ではなく未着手／`最高 X%`（または `解答済`）／`完了` を表示。英文解釈（`ReadingQuiz`）の一覧も `進捗 X/N題`・各文章 `X/Y問` 表記に統一。
- 実データ計測＆オフライン／マルチデバイス同期（`learningOutcomes.ts` / `learningOutcomesAnalytics.ts` / `userDataSyncCore.ts` / `studySync.ts` / `classroomAnalytics.ts` / `firestore.rules`）：
  - 演習本編・TOEIC® L&R（`quizScoring.ts`）、英単語4択（`VocabQuiz.tsx`）、英文解釈（`ReadingQuiz.tsx`）、オンライン／AI対戦リザルト＆復習・演習導線（`BattleResult.tsx` / `BattleResultLive.tsx` / `useQuizLaunch.ts` / `StudyRecordBattleActions.tsx`）に計測フックを統合。
  - 解き直し・復習モードと既見設問を除外した「真の未見問題」のみを形式別に抽出し、初回10問ベースライン・直近20問・10問ビン推移を記録。`user_data/{uid}`（`s_outcomes`、3-way CRDT マージ）と `study_progress/{uid}.outcomes`（追加 Firestore read ゼロ）、および匿名セッション（`usage_sessions`）へ自動連携。
- 3層の可視化画面＆CSVエクスポート（`OutcomesTab.tsx` / `TeacherDashboard.tsx` / `OutcomeAdminPanel.tsx` / `FeedbackAdminPanel.tsx` / `PersonalOutcomesCard.tsx` / `StudyRecord.tsx` / `study-record.css`）：
  - 先生ダッシュボードに「学習成果」タブを新設し、クラスの D7 / D30 コホート継続率、1人あたり週の解答数（4週間推移つき）、対戦→復習・演習転換率、形式別の未見問題正答率推移スパークチャート、生徒別一覧、Excel 対応 BOM 付き「成果指標CSVで出す」を実装。
  - 運営管理画面（`FeedbackAdminPanel`）にクラス未所属の一般学習者も含むアプリ全体の匿名セッション成果集計パネル（`OutcomeAdminPanel`）を追加し、個人の「解いた問題」（`StudyRecord`）上部にも自分の伸び・定着カード（`PersonalOutcomesCard`）を追加。
- 対象：`src/utils/learningOutcomes.ts`、`src/utils/learningOutcomesAnalytics.ts`、`src/utils/quizScoring.ts`、`src/components/VocabQuiz.tsx`、`src/components/ReadingQuiz.tsx`、`src/battle/ui/BattleResult.tsx`、`src/battle/ui/BattleResultLive.tsx`、`src/hooks/useQuizLaunch.ts`、`src/components/StudyRecordBattleActions.tsx`、`src/utils/userDataSyncCore.ts`、`src/utils/studySync.ts`、`src/utils/studySummary.ts`、`src/utils/studySummaryTypes.ts`、`src/utils/classroomAnalytics.ts`、`firestore.rules`、`src/components/teacher/OutcomesTab.tsx`、`src/components/TeacherDashboard.tsx`、`src/components/OutcomeAdminPanel.tsx`、`src/components/FeedbackAdminPanel.tsx`、`src/components/PersonalOutcomesCard.tsx`、`src/components/StudyRecord.tsx`、`src/components/study-record.css`。
- 戻し方：この変更を revert。

## 2026-11-14 既存の温かい紙・文具トーンを保ったまま全画面（全76ファイル）のUI質感・押下感・演習／解答解説／TOEIC／対戦／クラス・先生／フレンド／マイページの調和を徹底向上（＋PR #206 商標注記の統合）

- 共通プリミティブ・下部ナビ／PCサイドバー・起動画面・基本サーフェス・読み込み扉（`system.css` / `nav.css` / `LaunchScreen.tsx` / `launch-screen.css` / `surfaces.css` / `screen-loading.css`）：
  - ホームの色バランス・配置・1画面完結の寸法を1pxも変えず、共通カード（`.mt-card` / `.card`）・リスト枠（`.mt-list`）・ボタン（`.mt-btn-*` / `.mt-back` / `.mt-icon-btn`）・タブ（`.mt-tabs`）・モーダル（`.mt-dialog`）・起動画面のチップ／主CTA（`.launch-chips` / `.launch-start` / `.launch-philosophy`）・読み込み中の扉（`.screen-loading-door`）に上端の微細なハイライトと立体縁、滑らかなホバー・押下沈み込み（`:active`）を追加。
  - 下部ナビ（`.app-bottom-nav`）に紙色のすりガラス質感（`backdrop-filter: blur(8px)`、低スペック端末 `data-perf=lite` では自動で無効化）と現在地インジケータの微かな奥行きを付与。また PR #206 の `TOEIC® L&R TEST` 表記・ETS商標注記（`data-toeic-disclaimer`）をリスニング追加後の `main` と競合なく統合。
- ひとりで学ぶ本編・リスニング演習・共通テスト資料（図・表メモ）・説明ページ・音声プレーヤー（`quiz-compact.css` / `Quiz.tsx` / `QuizHeader.tsx` / `QuizTimerBar.tsx` / `ListeningBriefing.tsx` / `ProblemPane.tsx` / `ListeningMaterialPane.tsx` / `ListeningMaterials.tsx` / `AnswerPane.tsx` / `MultipleChoiceControl.tsx` / `SortingControl.tsx` / `MobileFloatingBar.tsx` / `ListeningAudioPlayer.tsx`）：
  - 冷たいグレー（`bg-gray-50` / `border-gray-200`）だった演習シェルの外枠・タイマー溝・ブリーフィング・問題／資料ペイン・解答ペイン・スマホ下部固定バー（`.quiz-floating-bar`）を、マナトビ共通の温かいアイボリー紙トーンへ統一（1画面収まりの高さ・余白・flex配分は1pxも不変）。
  - 4択ボタン（`.mc-opt-idle` / `.mc-opt-selected`）、並べ替えトレイ＆チップ（`.sort-tray` / `.sort-chip` / `.sort-step-btn`）、解答カード・記述／短答入力欄（`.quiz-answer-card`）、共通テストリスニングの図枠・カルーセル送り・○×メモ表（`ListeningMaterials.tsx`）、再生・速度ボタン（`.lap-btn-idle` / `.lap-btn-active`）、単元ポイントボタン・進捗ピル・「解答と解説を見る」主CTA（`.quiz-primary-cta`）に文具らしい立体縁と押し心地を追加。
- 解答・解説本編・結果インサイト・リスニング解説・1問ずつ演習・音読スタジオ（`Explanation.tsx` / `ExplanationHeader.tsx` / `ProblemStatement.tsx` / `SubQuestionCard.tsx` / `MobileResultChips.tsx` / `ResultSummary.tsx` / `BottomBars.tsx` / `ReasonBox.tsx` / `ExtrasSection.tsx` / `ExplanationBody.tsx` / `explanationBlocks.ts` / `toeic-page.css` / `listening-explanation.css` / `step-explanation.css` / `result-insight.css` / `read-along.css`）：
  - 全教科の解答・解説画面（`Explanation.tsx` 系）の真っ白／冷たいグレー枠・ヘッダー・小問正誤カード・解説／思考手順トグル・スマホ正誤チップ・下部バー・ノート保存／理由送信ボタン・Markdown表（`ExplanationBody.tsx`）を、温かいアイボリー紙面と立体縁（`.ex-head-bar` / `.ex-problem-card` / `.ex-sq-card` / `.ex-fold-btn` / `.ex-chip-btn` / `.ex-mobile-bottom`）に刷新。
  - TOEIC の背景・ヘッダー・フッター（`.tp-root` / `.tp-head` / `.tp-foot`）もアイボリー紙トーンへ調和させ、設問カード・長文カード・リスニング音声カード・結果サマリー・4択マーク枠・問題送りチップの押し心地を統一。
- 対戦ロビー・教科／単元／問題数選択・対戦の部屋・出題・選択肢／かなキー・結果あわせ・対戦解説（`battle-lobby.css` / `battle-lobby-room.css` / `battle-question.css` / `BattleAnswerControls.tsx` / `battle-result-review.css` / `BattleReviewDetails.tsx` / `opponent-card.css` / `battle-rank-switch.css`）：
  - 対戦ロビーの札・水色の主ボタン（`.arena-lobby-side` / `.arena-lobby-main` / `.arena-top-switch`）、教科・単元・問題数カード（`[id^="battle-subject-"]` / `[data-battle-unit]` / `[data-question-count]`）、対戦の部屋の席カード（`.lobby-seat` / `.lobby-pick`）、出題画面のタイマー溝（`#battle-time-bar`）・問題枠・音声バー・絵4択・得点板に紙の立体感を付与。
  - 対戦の4択ボタン（`.bq-choice-btn`）および文字パネル・五十音キーボードのキーキャップ・決定ボタン（`.bq-slot-tray` / `.bq-keycap` / `.bq-kana-commit`）、対戦結果の問題送り・詳しい解説（`BattleReviewDetails.tsx`）・最近の対戦・対戦相手カードに心地よいキー押下感を追加。
- クラス参加・先生ダッシュボード・フレンドパネル・リスニングホーム＆補助学習・ナビ画面・復習記録・マナラッシュ・各種ダイアログ・PDFビュー・使い方ガイド（`ClassPanel.tsx` / `StudentAssignments.tsx` / `TeacherDashboard.tsx` / `StudentsTab.tsx` / `KantenTab.tsx` / `ClassesTab.tsx` / `JukuTab.tsx` / `CreateClassModal.tsx` / `EmptyState.tsx` / `FriendPanel.tsx` / `StudyRecordBattleActions.tsx` / `listening-home.css` / `navigation-screens.css` / `review-record.css` / `game-extras.css` / `index.css` / `pdf-viewer.css` / `intro.css`）：
  - 生徒側の「クラスに参加」（`ClassPanel` / `StudentAssignments`）および先生ダッシュボード一式（`TeacherDashboard` / `StudentsTab` / `KantenTab` / `ClassesTab` / `JukuTab` / `CreateClassModal` / `EmptyState`）に残っていた冷たいグレー枠・ボタンを、温かいアイボリー紙カード・44px以上の立体押下ボタン・ブランド青フォーカスリングへ統一。
  - `FriendPanel` の外枠・自分のコード帯・コピー／共有・コード入力／貼り付け／申請・届いている申請・フレンド行カード、学習記録の対戦アクション（`StudyRecordBattleActions`）、リスニングホーム＆補助学習モーダル、書斎・学習机ナビ、復習メダルの棚、マナラッシュ、単元ポイントモーダル、通報・規約ダイアログ、アプリ内 PDF ビュー、使い方ガイドの質感と押下レスポンスを統一。
- 演習カタログ・単元一覧・復習ノート・英単語4択／英文解釈・学習記録・ガチャ・ランキング・マイページ・設定（通知テスト含む）・公開プロフィール・とびら君吹き出し（`ChapterSelection.tsx` / `studyCatalog.ts` / `study-catalog.css` / `unit-card.css` / `unit-select.css` / `review-note.css` / `foundation.css` / `studylog.css` / `study-record.css` / `gacha.css` / `ranking.css` / `growth-hub.css` / `profile-settings.css` / `public-profile.css` / `tobira-buddy.css` / `game-dashboard.css`）：
  - 単元選択（`ChapterSelection.tsx`）のタブパネル・復習用音源閉じるボタン（44px化）・説明テキスト、英単語4択／英文解釈（`.vq-*` / `.rq-*`）の回選択・次へCTA・全訳ボックス、設定の通知トグル行＆テスト通知ボタン（`.ps-test-notify`）、ガチャの無料プレビューボタン（`.gacha-pickup-free-btn`）、科目・教材カード、マイページ舞台・着せ替えタイル・公開プロフィール5タブ・とびら君吹き出し（`.tb-bubble`）の立体縁と押下レスポンスを統一。
  - 不要な `!important` 指定も整理・削減し、プロジェクト全体の冷たいグレークラス（`bg-gray-*` / `border-gray-*`）残存ゼロ、`cssTokens`（色トークン直書きゼロ・`!important`／`style={{ }}` 上限以下）・`battleLobbyUi`（`battle-lobby-room.css` 生16進数ゼロ）・`lowSpecMotion`（無限アニメはコンポジタ専用のみ）・`uiLegibilityGuard`（文字12px以上・タップ44px以上）をすべてクリア。
- 対象：全76ファイル（`src/styles/*`、`src/components/*`、`src/components/explanation/*`、`src/components/teacher/*`、`src/components/classroom/*`、`src/components/toeic/*`、`src/battle/ui/*`、`src/features/*`、`src/data/studyCatalog.ts`、`src/index.css`）。
- 戻し方：この変更を revert。

## 2026-11-12 英単語再生時のBGM維持・全国対戦AIバリエーション拡充・TOEIC リスニング全15回追加

- 英単語音源の再生中に BGM を止めない対応（`pauseAllAudio` / `sayWord` / `say`）：
  - `App.tsx` の BGM 用 `<audio>` に `data-bgm-audio` 属性を付与し、`pauseAllAudio(..., { keepBgm: true })` を新設。
  - 英単語帳・英単語4択・リスニング単語読み上げで単語音声を鳴らしても BGM は継続し、リスニング本編プレーヤーでは従来どおり BGM を一時停止する。
- 全国対戦 AI（ゴースト）の強さ・手筋バリエーション拡充（`aiOpponent.ts` / `functions/core.mjs`）：
  - レート幅を `±320` から `±480`（3段階混合分布）へ拡大し、8種類のプレイスタイル（標準・早押し特化・慎重高精度・波あり・かな入力巧者・ルーキー・格上チャレンジャー・ベテラン）と設問ごとのリズムゆらぎを追加。
- TOEIC リスニング（`tpl_1`：Part 2 応答6問・Part 3 会話3問・Part 4 説明文3問＝1回12問×全15回＝180問・120トラック）：
  - TOEIC の単元選択タブ先頭に「リスニング」を追加し、`ToeicPageQuiz` 上部に音声再生バー（`ToeicListeningAudioBar`：0.85x/1.0x/1.15x 速度切替・採点後スクリプト＆全訳表示）を統合。
  - ElevenLabs 収録 MP3（`public/audio/toeic_listening/<trackId>.mp3`）優先＋未収録時は Web Speech API 対話読み上げへ自動フォールバック。
  - ElevenLabs 収録用スクリプト PDF（全31ページ・120トラック分の非合字コピー枠つき）と一括取込スクリプト（`scripts/toeic-listening-audio/`）を追加。
- 対象：`src/utils/audioElements.ts`、`src/App.tsx`、`src/components/foundationShared.tsx`、`src/components/ListeningSupport.tsx`、`src/battle/core/aiOpponent.ts`、`functions/core.mjs`、`src/data/toeic/toeicListening*.ts`、`src/utils/toeicListeningAudio.ts`、`src/components/toeic/ToeicListeningAudioBar.tsx`、`src/components/toeic/ToeicPageQuiz.tsx`、`src/components/toeic/toeicPageModel.ts`、`src/components/toeic/toeicTimeBudget.ts`、`src/components/toeic/toeic-page.css`、`src/data/toeic/toeicData.ts`、`src/data/subjects.ts`、`src/components/ChapterSelection.tsx`、`src/data/studyCatalog.ts`、`scripts/toeic-listening-audio/`、`docs/elevenlabs_toeic_listening/`。
- 戻し方：この変更を revert。

## 2026-11-12 フレンド一覧「…」メニューからのプロフィール表示と大学選択ガチャ（1回500枚）の新設

- フレンド一覧（`FriendPanel` / `UserSafetyMenu` / `UserProfileDialog`）：
  - `UserSafetyMenu` に `triggerVariant?: 'detail' | 'dots'` を追加し、フレンド一覧および届いている申請の「…」ボタンの見た目を維持したまま、メニュー最上段に「プロフィールを見る」を表示して `UserProfileDialog` を開けるようにした（ランキングの「詳細」表記は従来どおり）。
  - フレンド一覧の名前タップでも全行でプロフィール画面を開けるようにし、公開プロフィール未設定のフレンドでも対戦記録・フレンド共有記録があれば閲覧できるようにした。
- 大学選択ガチャ（`GachaPoolId: 'univ'`、1回500マナコイン／10＋1連5,000マナコイン）：
  - ガチャ切替タブ・左右スワイプに「大学選択」を新設。地方の棚（北海道・東北／関東・中部／近畿／中国・四国／九州・沖縄）＋名前検索で大学（学部・系統別）を選べる `GachaUniversityModal` を追加。
  - 選んだ大学の英語予想問題（第1〜3回）だけが LR 枠に入り、他大学の予想問題は一切混ざらない。1回500マナコイン（動画無料抽選の対象外）。1画面収まりのレイアウトは全画面サイズで維持。
- 対象：`src/features/safety/UserSafetyMenu.tsx`、`src/components/FriendPanel.tsx`、`src/features/profile/UserProfileDialog.tsx`、`src/battle/core/gachaPools.ts`、`src/battle/core/arenaEconomy.ts`、`src/battle/core/gachaFeatured.ts`、`src/battle/data/growthStore.ts`、`src/components/GachaRoom.tsx`、`src/components/gacha/GachaPoolCarousel.tsx`、`src/components/gacha/GachaUniversityModal.tsx`、`src/components/gacha/GachaCollectionModal.tsx`、`src/components/gacha/GachaPickupModal.tsx`、`src/components/gacha/GachaItemDetail.tsx`、`src/components/gacha/GachaResultStage.tsx`、`src/components/gacha.css`、`tests/nijiGacha.test.ts`、`tests/univGachaAndFriendProfile.test.ts`。
- 戻し方：この変更を revert。

## 2026-11-12 TOEIC 回答中の時間カウントバーで現在の経過時間を可視化

- 回全体のタイマー（`ToeicTimer`）：回答中に「経過 m:ss」と「残り m:ss ／ 目安」を並べて表示し、バーを 4px（25%ごとの目盛り＋現在位置マーカーつき）にして進み具合を見やすくした。
- ページ別の時間ガイドバー（`ToeicPageQuiz` の `.tp-budget`）：見出しに「経過 m:ss／限界 m:ss」を追加し、バー上に経過時間の塗り（`.tp-budget-progress`）と現在位置マーカー（`.tp-budget-now`）を表示。目標以内は紺、余白帯は琥珀、限界超過は落ち着いたスレートグレーで変化させ（赤や点滅は使わない）、採点済みのページではそのページにかかった時間で固定表示する。
- 対象：`src/components/toeic/ToeicTimer.tsx`、`src/components/toeic/ToeicPageQuiz.tsx`、`src/components/toeic/toeicTimeBudget.ts`、`src/components/toeic/toeic-page.css`、`tests/toeicTimeBudget.test.ts`。
- 戻し方：この変更を revert。

---

## 2026-11-07 リスニング絵問題7図をカラー版へ差し替え

- 第1問B・第1回/9回/12回/14回/15回と第2問・第1回/12回の絵問題をカラー図版へ差し替え。バッグ問題を含む対象7画像のみ変更し、その他の図版や英文法音声UIは変更しない。
- 正方形図版に合わせて、対戦・復習用の4分割境界と第1問B第9回の表示比率を更新。
- 対象：`public/listening_q1b/` の5画像、`public/listening_q2/` の2画像、`src/battle/data/pictureGrid.generated.ts`、`src/data/listeningPictureAspect.ts`、`tests/battlePictureListening.test.ts`。
- 戻し方：この変更を revert。

## 2026-11-06 TOEIC®対策のApp Store掲載と起動時の免責表示

- App Store掲載文にTOEIC® L&R TEST対策（Part 5〜7）のオリジナル問題を明記し、ETSの登録商標・非承認の英文注記を長文・短文の両方に追加。
- アプリ起動時のエンブレム画面に読みやすい日本語注記を表示。TOEIC学習画面の注記と同じ文言を軽量な共有ファイルから読み込む。
- 対象：`docs/APP_STORE_WHATS_NEW_2026-11.md`、`src/components/LaunchScreen.tsx`、`src/components/launch-screen.css`、`src/utils/toeicDisclaimer.ts`。
- 戻し方：この変更を revert。

## 2026-11-06 起動画面のBGMボタン削除と起動音の安定化

- 起動画面のBGM ON/OFFボタンを削除し、起動演出の効果音は常時有効にする（音量は設定値を使用）。
- 音源の読み込み後にAudioContextの再開と起動演出を始め、初回読み込み中に効果音の再生時刻を過ぎてしまう問題を防止。音源読み込みには1.2秒のタイムアウトを設ける。
- 対象：`src/components/LaunchScreen.tsx`、`src/components/launch-screen.css`、`src/battle/audio/launchSfx.ts`。
- 戻し方：この変更を revert。

## 2026-11-06 学習記録の対戦問題を復習・演習へつなぐ

- 「解いた問題」にある対戦問題から、問題文・選択肢・正解を確認できるようにした。本文が記録に無いときは対戦プールと教材データから補う。
- 誤答には「復習ノートに追加」を設置。追加後は復習ノートの表示も更新する。
- 各対戦小問に「解きなおす」「まちがえた問題だけ解く」を設置。前者は大問全体、後者は該当する誤答小問だけを通常の演習画面で開始する。誤答が無い小問では後者を無効にする。演習画面の無い対戦専用教科では行き先のない操作を出さない。
- 対象：`src/components/StudyRecord.tsx`、`src/components/StudyRecordBattleActions.tsx`、`src/components/study-record.css`。
- 戻し方：この変更を revert。

## 2026-11-05 2次試験ガチャ LR に群馬大学 情報学部 前期 英語予想問題3回分を追加（PR: feat/niji-gunma）

- LR（2次試験ガチャ）の予想問題に群馬大学（情報学部）を追加（3冊・24〜25ページ：問題12＋解答・解説12〜13を1冊に統合）。情報学部の個別試験「英語」（120分・400点）の形式に沿った書き下ろし。
  - 大問1・2 長文読解（語の選択・語の組み合わせ・下線部和訳・内容説明・内容一致〇×）／大問3 日本語の会話を英語で表現。
- 表紙と奥付に「群馬大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。
- 画面の変更はなし（ガチャの排出リスト・サムネイル・プレビュー画像が増えるだけ）。LR の説明文の大学名に群馬大学を追加。PDF の棚は「2次 関東・中部」。
- 戻し方：`src/data/nijiMockPrints.ts` の `gunmaj` の3行と大学一覧の1行、`printShelves.ts` の `gunmaj` を消す。

## 2026-11-05 全国対戦：マッチしたら「対戦の部屋」で2人が単元をえらび、どちらかで対戦（F10）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 対戦メニュー「全国対戦」 | 押すと教科選びを飛ばして、そのまま相手さがしへ。見つかったら「対戦の部屋」に入る | `src/battle/ui/BattleMode.tsx` |
| 2 | 相手さがし | 対戦の部屋用の待機列（`lobby:v1`）でマッチ。見出しは「全国対戦 ／ 対戦の部屋」、説明は「相手が見つかると対戦の部屋に入り、2人で単元をえらびます。」。従来の教科ごとのマッチはそのまま残る | `src/battle/ui/BattleMatching.tsx` |
| 3 | 対戦の部屋（新規） | 2人の席・それぞれの希望の単元（教科と単元名・問題数）を表示。「単元をえらぶ」→教科・単元・5/10/15問を選ぶ→「えらび直す」も可。2人ともえらぶと、2つから1つをランダムで決めて（部屋主の端末）試合を作る。決まった単元を1.8秒見せてから試合へ。下は「単元をえらぶ（えらび直す）」「部屋を出る」の2つ | 新規 `src/battle/ui/BattleLobbyRoom.tsx`・`src/battle/ui/battle-lobby-room.css`・`src/battle/ui/lobbyPickTitle.ts` |
| 4 | 対戦の結果 | 対戦の部屋から始めた試合は、「対戦の部屋に戻る（同じ相手ともう1回）」を押すと同じ部屋に戻る（教科選びには戻らない）。戻るとまた単元をえらんで再戦 | `src/battle/ui/BattleRoomScreen.tsx`・`src/battle/ui/BattleMode.tsx` |
| 5 | 相手が出たとき | 部屋は閉じ、「相手が部屋を出ました。」と「ちがう相手と全国対戦」「対戦メニューにもどる」を出す | `src/battle/ui/BattleLobbyRoom.tsx` |
| 6 | 人がいないとき（AI プレイヤー） | これまでどおり AI が相手になるが、単元は対戦の部屋と同じく自分でえらんでから始める（タイトルは「対戦の部屋 ／ 希望の単元をえらぶ」） | `src/battle/ui/BattleMode.tsx` |

- 見た目は既存の対戦画面と同じ材料（`BattleShell`・`BattleTitle`・`BattleButton`・`PlayerBadge`・`OpponentCard` と同じ札）。色は `tokens.css` の `--mt-*` だけを使い、新しい色は足していない。文字は12px以上、押せるところは44px以上。
- 320×568・375×667・390×844・1280×800 で、対戦の部屋の4つの状態（えらぶ前／自分だけ／2人とも／相手が出た）と抽選の結果が、スクロールなしで1画面に収まることを確認。
- ルール（`battle_lobbies`）と、試合作成時の部屋の検査（`battleLobbyStartOk`）は別コミット（0da9ae90）。**反映には `firebase deploy --only firestore:rules` が必要**。

**戻し方**：このPRを revert。全国対戦は従来どおり「教科をえらぶ → 同じ教科の人とマッチ → すぐ試合」に戻る（`battle_lobbies` のコレクションは残るが、誰も読み書きしない）。ルールだけ先に戻すときは `firestore.rules` の `match /battle_lobbies` と `battleLobbyStartOk` の呼び出しを消して deploy する。

---

## 2026-11-05 修正F（F1〜F9・F11）結果の不具合報告・共通テスト予想の音声とQR・第1回全文・アイテム増量・タイトルの演出 ほか（PR: feat/revision-f-batch）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| F1 | 問題を解いた後の結果画面 | 下のバーに「この問題の不具合を報告する」（Googleフォームを開く） | `ResultSummary.tsx` `step-explanation.css` `legalText.ts` |
| F2 | 共通テスト予想リスニング 第2〜5回 | 音声を問題ごとに切って追加（96本）。第5問のグラフ問題の音声は今のPDFのスクリプトと一致していたので、PDFの問題は変えていない | `kyotsuMockAudio.ts` `public/prints/kyotsu_assets/audio/` |
| F8 | 同 PDF の表紙 | 日本語の案内つきの「通し音声」（第1〜5回）を作り、表紙にQRコード。マイPDFに「通しで聞く（本番と同じ流れ）」 | `build.py` `render.py` `make_full_audio.py` `KyotsuAudioPlayer.tsx` `public/prints/kyotsu_assets/full/` |
| F11 | ショップ「セット収集」 | スマホで右にはみ出していたのを1列に | `gacha.css` |
| F3 | 正解のマナコイン | 1問2〜5枚（速く・れんぞく正解で多め）。結果画面の説明も変更 | `growth.ts` `quizScoring.ts` `ResultSummary.tsx` |
| F9 | 復習ノート・解いた問題 | あとで正解した問題は「正解した」表示（○） | `reviewList.ts` `StudyHub.tsx` `StudyRecord.tsx` `study-record.css` |
| F5 | 共通テストガチャのピックアップ | 第1回（R・L）を一番上に固定し「全文を見る」。アプリ内のPDFで全ページ。「‹ もどる」で元の画面へ。バナーのピックアップも第1回が先頭 | `GachaPickupModal.tsx` `GachaItemDetail.tsx` `openFullPrint.ts` `kyotsuMockPrints.ts` `gacha.css` |
| F7 | アイテム | ショップにどの種類も並ぶように大増量（お供は26種・帽子/メガネ/ほっぺ/オーラ/壁紙/ホーム背景も追加）。絵は今ある物の色ちがい | `growthItems.ts` `tobiraParts.ts` `companion.css` `home-stage.css` |
| F6 | タイトル画面 | 動画が終わっても雲・星・紙飛行機が残り、とびら君だけ静止画に切り替わる（最後のコマからとびら君を消した背景）。星のまたたき・呼吸、ロゴ→コピー→ボタンが順にふわっと出る、「これ1本」にマーカー、「はじめる」に光。ボタンの位置は変えていない | `LaunchScreen.tsx` `launch-screen.css` `public/cinematics/title-plate.webp` |

**戻し方**：
- 丸ごと戻す：このPRを revert。
- F1：`ResultSummary.tsx` の `data-practice-report` の `<a>` を消す。
- F5：`GachaPickupModal.tsx` の `data-gacha-free-full` の `<section>`、`GachaItemDetail.tsx` の `gacha-detail-full` のボタンを消し、`weeklyPickup` の `pinned` を外す。
- F6：`launch-screen.css` の末尾2つの「F6」のかたまりを消し、`LaunchScreen.tsx` の `.launch-plate` / `.launch-sparkles` を `.launch-halo` / `.launch-ground` に戻す。
- F7：`growthItems.ts` の「F7（2026-11-04）アイテムの大増量」のかたまりを消す（持っている人がいる場合は表示されなくなるだけ）。

---

## 2026-11-04 2次試験ガチャ LR に公立鳥取環境大学（前期・英語）予想問題3回分を追加（PR: feat/niji-kankyo）

| 何を | どう変えた | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 公立鳥取環境大学 前期（英語・全学部共通）の予想問題を3冊追加（各回 問題11ページ＋解答・解説8〜9ページ）。ピックアップ一覧・LR の説明にも大学名が出る | `public/prints/print_lr_niji_kankyo_en_{1,2,3}.pdf`・`src/data/nijiMockPrints.ts`・`src/battle/core/gachaPools.ts` |
| ショップの PDF の棚 | 公立鳥取環境大学を「2次 中国・四国」の棚に入れる | `src/battle/core/printShelves.ts` |

**戻し方**：このPRを revert（PDF・サムネ・プレビューも消える）。

---

## 2026-11-05 2次試験ガチャ LR に茨城大学 前期 英語予想問題3回分を追加（PR: feat/niji-ibaraki）

茨城大学前期の予想問題を問題・解答解説の各回1冊、計3冊追加。大学一覧・LRピックアップ・関東／中部のPDF棚にも反映。

---

## 2026-11-04 2次試験ガチャ LR に和歌山県立医科大学 前期 英語予想問題3回分を追加（PR: feat/niji-wakayamamed）

和歌山県立医科大学前期の予想問題3回分（各回1冊）を追加し、大学一覧・LR説明・近畿のPDF棚へ反映。

---

# UI 変更記録（元に戻すとき用）

見た目を変えたら、ここに **いつ・どの画面・どのファイル・どう戻すか** を追記します（新しいものを上に）。
「イメージと違った」ときは、この記録の項目名を添えて「○○を戻して」と伝えてください。

# UI 変更記録（元に戻すとき用）

見た目を変えたら、ここに **いつ・どの画面・どのファイル・どう戻すか** を追記します（新しいものを上に）。
「イメージと違った」ときは、この記録の項目名を添えて「○○を戻して」と伝えてください。

---

## 2026-11-05 2次試験ガチャの大当たりに宮崎大学 前期対策（学部別3系統）を追加（PR: feat/niji-miyazaki）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 宮崎大学 3系統×3回＝9冊を追加。教育・農（獣医）／医学科／工学部で問題が分かれるため系統別に作成 | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_{miyae,miyam,miyat}_en_{1,2,3}.pdf`・thumbs・previews |
| 2 | ピックアップの説明文 | 収録大学に宮崎大学を追加し、学部別の文にも宮崎大学を追加 | `src/battle/core/gachaPools.ts` |
| 3 | PDF の棚 | `miyae`・`miyam`・`miyat` を「2次 九州・沖縄」に追加 | `src/battle/core/printShelves.ts` |

- 画面のレイアウトは変えていない（排出リスト・サムネイル・ちら見せ画像が増えるだけ）。表紙と奥付に「宮崎大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。

**戻し方**：`nijiMockPrints.ts` の `miyae`・`miyam`・`miyat`（`NIJI_UNIVERSITIES` の3行・ヘルパー3行・台帳9行・先頭コメントの宮崎の項目）を消し、`gachaPools.ts` の lrNote から「宮崎大学」を2か所消し、`printShelves.ts` の `miyae`・`miyam`・`miyat` の行を消す。`tests/nijiGacha.test.ts` の冊数を 123 に戻し、宮崎の4行を消す。PDF・thumbs・previews の `miyae`/`miyam`/`miyat` を削除し、`gachaPreviews.generated.ts` の末尾9項目を消す。

---

## 2026-11-04 2次試験ガチャの大当たりに鹿児島大学 前期対策（学部別2系統）を追加（PR: feat/niji-kagoshima）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 鹿児島大学 2系統×3回＝6冊を追加。1〜4 は全学部共通、5 は 5−1（自由英作文：法文・教育・医・歯・共同獣医〈獣医〉）／5−2（長文読解：理・工・農・水産・共同獣医〈畜産〉）で分けた | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_{kagoa,kagob}_en_{1,2,3}.pdf`・thumbs・previews |
| 2 | ピックアップの説明文 | 収録大学に鹿児島大学を追加し、学部別の文にも鹿児島大学を追加 | `src/battle/core/gachaPools.ts` |
| 3 | PDF の棚 | `kagoa`・`kagob` を「2次 九州・沖縄」に追加 | `src/battle/core/printShelves.ts` |

- 画面のレイアウトは変えていない（排出リスト・サムネイル・ちら見せ画像が増えるだけ）。表紙と奥付に「鹿児島大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。

**戻し方**：`nijiMockPrints.ts` の `kagoa`・`kagob`（`NIJI_UNIVERSITIES` の2行・ヘルパー2行・台帳6行・先頭コメントの鹿児島の項目）を消し、`gachaPools.ts` の lrNote から「鹿児島大学」を2か所消し、`printShelves.ts` の `kagoa`・`kagob` の行を消す。`tests/nijiGacha.test.ts` の冊数を 117 に戻し、鹿児島の3行を消す。PDF・thumbs・previews の `kagoa`/`kagob` を削除し、`gachaPreviews.generated.ts` の末尾6項目を消す。

---

## 2026-11-04 2次試験ガチャの大当たりに東海の国公立（岐阜・三重・名古屋工業・名古屋市立・愛知県立・愛知教育）を追加（PR: feat/niji-tokai）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 東海7系統×3回＝21冊を追加。岐阜大学／三重大学／名古屋工業大学／名古屋市立大学（前期）／愛知県立大学（外国語学部、日本文化・教育福祉・看護学部）／愛知教育大学。愛知県立大学は解く大問が学部で分かれるため系統別に各3回 | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_{gifu,mie,nit,ncu,apua,apub,aue}_en_{1,2,3}.pdf`・thumbs・previews・`src/data/gachaPreviews.generated.ts` |
| 2 | ピックアップの説明文 | 収録大学に6大学を追加（短い書き方「〇〇・〇〇大学」のまま） | `src/battle/core/gachaPools.ts`（`NIJI_DISCLAIMER` は自動で6大学を含む） |

- 画面のレイアウトは変えていない（排出リスト・サムネイル・ちら見せ画像が増えるだけ）。表紙と奥付に「〇〇大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。

**戻し方**：`nijiMockPrints.ts` の東海7系統の行（`NIJI_UNIVERSITIES` の7行・ヘルパー7行・台帳21行・先頭コメントの東海の項目）を消し、`gachaPools.ts` の lrNote・`build-previews.py` の正規表現・`tests/nijiGacha.test.ts` の件数（75→54）と東海の確認行を元に戻す。`gachaPreviews.generated.ts` から東海21件を消す。PDF・画像は消してよい。
## 2026-11-04 ガチャ「ピックアップ一覧」「提供割合」の窓を整理（PR: feat/gacha-pickup-shelves）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | ピックアップ一覧 | 上に **LR／UR のタブ**。LR は「◯大学・◯冊」の短い説明と **地方の棚ボタン**（九州・沖縄／中国・四国／近畿／関東・中部／北海道・東北など。件数つき）を出し、選んだ地方のプリントを **大学ごとの見出し** でまとめて並べる。予想問題の注意書きは畳める（▸ を押すと開く） | `src/components/gacha/GachaPickupModal.tsx`・`src/components/gacha.css` |
| 2 | 提供割合 | 上に **「割合・ルール」「コレクション」のタブ**。重複・入手条件は畳める。コレクションで学習プリントを選ぶと **地方の棚ボタン** → #176 の **レア度ボタン** → 持っているものだけ、の順で絞れる | `src/components/gacha/GachaCollectionModal.tsx`・`src/components/gacha.css` |
| 3 | 文字・ボタンの大きさ | 新しいボタンは高さ44px・文字12px以上。コレクション一覧の小さい文字（カテゴリ表示）は隠し、名前を12pxに。レア度ボタンも44pxに | `gacha.css`・`src/styles/game-dashboard.css` |

- 新しい大学を足したら `printShelves.ts` の `UNIV_REGION` に1行（足し忘れると「その他」の棚に入ってしまい、`tests/gachaPickup.test.ts` が落ちる）。

**戻し方**：
- 丸ごと戻す：このPRを revert。
- ピックアップだけ戻す：`git checkout <この PR の前のコミット> -- src/components/gacha/GachaPickupModal.tsx tests/gachaPickup.test.ts`。
- 提供割合だけ戻す：`GachaCollectionModal.tsx` を同様に戻す（#176 のレア度ボタンは残す）。

---

## 2026-11-04 2次試験ガチャ LR に尾道市立大学（経済情報学部）の英語 予想問題 3回分（PR: feat/niji-onomichi）

| 何を | どう変えた | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 尾道市立大学 前期（経済情報学部）英語の予想問題を3冊追加（各22ページ・問題＋解答解説・白黒）。LR の説明の大学一覧に「尾道市立大学」 | `src/data/nijiMockPrints.ts`・`src/battle/core/gachaPools.ts` |
| ショップの PDF の棚 | 尾道市立大学を「2次 中国・四国」の棚に入れた | `src/battle/core/printShelves.ts` |

**戻し方**：このPRを revert（PDF・サムネ・プレビューと台帳の3行・LR 説明の大学名・棚の1語がまとめて戻る）。
## 2026-11-04 2次試験ガチャの大当たりに大分大学 前期対策 英語 予想問題（教育・経済・医 各第1〜3回）（PR: feat/niji-oita）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャ LR の中身 | 大分大学の予想問題 9冊（教育学部・経済学部・医学部〈医学科・先進医療科学科〉× 第1〜3回、問題＋解答・解説）を追加。ラベルに系統名が出る | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_oita{e,k,m}_en_{1,2,3}.pdf` |
| 2 | ガチャのサムネ・ちら見せ画像 | 表紙のサムネと、ピックアップの「中身を少しだけ」画像を9冊分追加 | `public/prints/thumbs/`・`public/prints/previews/`・`src/data/gachaPreviews.generated.ts` |
| 3 | ガチャの説明文（LR の注意書き） | 対象大学の一覧に「大分大学」、系統別の説明に大分大学を追加 | `src/battle/core/gachaPools.ts` |
| 4 | ショップの PDF の棚 | 大分大学の9冊を「2次 九州・沖縄」の棚に入れる | `src/battle/core/printShelves.ts` |

**戻し方**：
- 丸ごと戻す：このPRを revert。
- 大分大学だけ外す：`nijiMockPrints.ts` の `oitae`/`oitak`/`oitam` の3行（NIJI_UNIVERSITIES）・helper 3行・9冊の行を消し、`gachaPools.ts` の「大分大学」2か所、`printShelves.ts` の `oita*` の1行、`build-previews.py` の `|oitae|oitak|oitam` を消して、`tests/nijiGacha.test.ts` の冊数を 84→75 に戻す。

## 2026-11-04 塾クラスの生徒は広告なし・ショップの PDF を棚（地方・教科）で整理（PR: feat/juku-noads-pdf-shelf）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | 塾クラスの生徒の広告 | 塾クラス（plan == 'juku'）に入っている生徒は、下のバナー（と、その場所の余白）・ガチャ「動画で1回」の広告を出さない。動画で1回は今までどおりアプリ内の応援動画で引ける。判定は端末に覚えた在籍（クラス画面・ログイン時に読み直し）。ゲスト・塾以外のクラス・クラスなしは今までどおり | `src/ads/adFree.ts`（新）・`src/hooks/useJukuAdFree.ts`（新）・`src/ads/AdBannerSlot.tsx`・`src/ads/rewardedAd.ts`・`src/App.tsx` |
| 2 | ショップの PDF | 種類「PDF」を選ぶと、その下に **棚のチップ**（共通テスト予想／2次 北海道・東北／関東・中部／近畿／中国・四国／九州・沖縄／完全版の本／英語／化学／数学／情報／生物・理科／出題傾向。件数つき）。マイPDF でも、持っている PDF が2つ以上の棚にまたがると出る。見た目は種類のチップと同じ | `src/battle/core/printShelves.ts`（新）・`src/components/MyCollection.tsx`・`src/components/growth-hub.css`（末尾） |
| 3 | 低い画面（高さ600px以下） | 棚が出ている間だけ、下の「所有アイテム・コインは…」の注意書きを畳んで一覧の場所を空ける | `growth-hub.css` |

- 新しい大学の予想問題を足したら `printShelves.ts` の `UNIV_REGION` に1行（`tests/printShelves.test.ts` が見張る）。

**戻し方**：
- 丸ごと戻す：このPRを revert。
- 広告だけ戻す：`App.tsx` の `useJukuAdFree();` の1行を消す（全員に今までどおり広告）。
- 棚だけ消す：`MyCollection.tsx` の `data-print-shelves` の `<nav>` を消し、`inShelf(i) &&` を外す。

---

## 2026-11-04 タイトル画面のとびら君の動画を、もう1本の動画に差し替え（PR: feat/title-video-e6）

| 何を | どう変えた | ファイル |
|---|---|---|
| タイトル画面（起動時）のとびら君の動画 | E4（11/03）で作った動画から、送られた2本のうちもう1本（「…heartwarming 200121 Aoq.mp4」）に差し替え。手に鉛筆と三角定規を持って、その場で体をゆらす動き（2.7秒）。目が白く崩れるコマは使っていない。背景はほかの動画と同じクリーム色 | `public/cinematics/title.mp4`・`title-poster.webp`・`scripts/firefly-kit/title_e6.py` |

- 動画の最後のコマと、そのあと残る静止画（装備したポーズ）の位置はほぼ同じなので、配置（CSS）は変えていない。

**戻し方**：`git checkout <この PR の前のコミット> -- public/cinematics/title.mp4 public/cinematics/title-poster.webp`（または、元動画を置いて `scripts/firefly-kit/title_e4.py` を実行して public/cinematics/ にコピー）。

## 2026-11-03 英単語・英文法に ElevenLabs の音源、単語帳に読み方の表示（PR: feat/elevenlabs-audio）

| 何を | どう変えた | ファイル |
|---|---|---|
| 英単語の音声 | ElevenLabs Studio の1本（全5713語）を1語ずつに切って配置（5684語。録音が前後の語とずれていた19語と、録音に無かった10語は配置せず、今までどおり端末の読み上げ） | `public/audio/vocab/<レベル>/<番号>.mp3`・`index.json` |
| 英文法の音声 | ElevenLabs Studio の1本（全1163文）を1文ずつに切って配置。英文法の解説の読み上げが端末の音声合成から録音に変わる | `public/grammar_audio/<問題ID>.mp3`・`src/data/grammarAudioIds.ts`（自動生成） |
| 英単語4択の解説 | 答えたあと、判定の右に「🔊 見出し語」ボタン（英→日・日→英どちらも）。幅 374px 以下はアイコンだけ（44×44px） | `VocabQuiz.tsx`・`foundation.css`（`.vq-say`） |
| 単語帳の一覧 | 見出し語の強く読む音節にオレンジの下線（音読モードの「アクセント」と同じ印） | `FoundationWords.tsx`（`HeadWord`）・`foundation.css`（`.fd-acc`） |
| 単語帳の詳細 | 語を開くと、意味の上に小さく「音節の区切り（強い所をオレンジ）・発音記号・◯音節・◯つ目を強く」 | `FoundationWords.tsx`（`PronLine`）・`foundation.css`（`.fd-pron*`）・`public/data/vocabPron.json` |

**戻し方**
- 下線と読み方の表示だけ消す：`FoundationWords.tsx` の `<HeadWord …/>` を `{w.word}` に、`{pron && <PronLine pron={pron} />}` を削除。
- 解説の 🔊 だけ消す：`VocabQuiz.tsx` の `className="vq-say"` のボタンを削除。
- 英文法を音声合成に戻す：`src/data/grammarAudioManifest.ts` の `GRAMMAR_AUDIO_IDS` を `new Set<string>([])` に。
- 英単語を端末の読み上げに戻す：`public/audio/vocab/index.json` を削除（または `ids` を空に）。

## 2026-11-03 2次試験ガチャの大当たりに山口大学 前期対策 英語 予想問題 第1〜3回（PR: feat/niji-yamaguchi）

- LR（2次試験ガチャ）の予想問題に山口大学を追加（3冊・25〜26ページ：問題12〜13＋解答・解説12〜13）。全学部共通の前期英語（120分・200点）の形式に沿った書き下ろし。
- 表紙と奥付に「山口大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。
- 画面の変更はなし（ガチャの排出リスト・サムネイル・プレビュー画像が増えるだけ）。LR の説明文の大学名に山口大学を追加。
- 戻し方：`src/data/nijiMockPrints.ts` の `yamaguchi` の3行と大学一覧の1行を消し、`tests/nijiGacha.test.ts` の冊数を 72 に戻す。

## 2026-11-03 2次試験ガチャの大当たりに東京外国語大学 前期対策 英語 予想問題 第1〜3回（PR: feat/niji-tufs）

- LR（2次試験ガチャ）の予想問題に東京外国語大学を追加（3冊・34〜35ページ：問題15〜16＋解答・解説19）。3学部共通の前期「英語」の型（長文2題・リスニング3題、120分・250点）に沿った書き下ろし。
- リスニングの音声はなし。解答・解説編の最後の「読み上げ原稿」を人に読んでもらう。
- 表紙と奥付に「東京外国語大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。人物・地名・調査はすべて架空。
- 画面の変更はなし（ガチャの排出リスト・サムネイル・プレビュー画像が増えるだけ）。

## 2026-11-02 2次試験ガチャの大当たりに福岡女子大学 前期対策 英語 予想問題 第1〜3回（PR: feat/niji-fwu）

- LR（2次試験ガチャ）の予想問題に福岡女子大学を追加（3冊・22〜23ページ：問題10〜11＋解答・解説12）。3学科共通の前期英語の型（約700語の長文2題・和文英訳2問、90分）に沿った書き下ろし。配点（100点：40・40・20）は編集部の想定。
- 表紙と奥付に「福岡女子大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。人物・地名・調査はすべて架空。
- 画面の変更はなし（ガチャの排出リスト・サムネイル・プレビュー画像が増えるだけ）。

## 2026-11-01 2次試験ガチャの大当たりに九州大学 前期対策 英語 予想問題 第1〜3回（PR: feat/niji-kyushu）

- LR（2次試験ガチャ）の予想問題に九州大学を追加（3冊・各30ページ：問題15＋解答・解説15）。全学部共通の前期英語の型（長文3題・約100語の自由英作文・グラフを約80語で説明、120分・200点）に沿った書き下ろし。小問の配点は編集部の想定。
- 表紙と奥付に「九州大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。図の数値・人物・地名はすべて架空。
- 画面の変更はなし（ガチャの排出リスト・サムネイル・プレビュー画像が増えるだけ）。

## 2026-11-01 2次試験ガチャの大当たりに佐賀大学 前期対策 英語 予想問題 第1〜3回（PR: feat/niji-saga）

- LR（2次試験ガチャ）の予想問題に佐賀大学を追加（3冊・各20ページ：問題11＋解答・解説9）。教育・経済・医・農学部共通の前期英語の型（要旨の日本語まとめ・会話文の空所・図つき長文と約60語の記述・100語の英作文、100分・100点）に沿った書き下ろし。
- 表紙と奥付に「佐賀大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を明記。図の数値・人物・地名はすべて架空。
- 画面の変更はなし（ガチャの排出リスト・サムネイル・プレビュー画像が増えるだけ）。

## 2026-11-01 2次試験ガチャの大当たりに熊本大学 前期対策 英語 予想問題 第1〜3回（PR: feat/niji-kumamoto）

| 何を | どう変えた | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 熊本大学の予想問題3冊（各25ページ：問題13＋解答・解説12）を追加。ほかの大学と同じ白黒の試験冊子・解答用紙3枚つき | `public/prints/print_lr_niji_kumamoto_en_{1,2,3}.pdf`・`thumbs/`・`previews/`・`src/data/nijiMockPrints.ts`・`src/data/gachaPreviews.generated.ts` |
| 注意書き | 大学ごとの注意書き・ピックアップの注意書きに「熊本大学」が自動で加わる（`NIJI_UNIVERSITIES` に1行） | `src/data/nijiMockPrints.ts` |

- 戻すとき：`nijiMockPrints.ts` の `kumamoto` の行（大学1行・`kumamoto(…)` 3行）を消し、`build-previews.py` の正規表現から `kumamoto` を外して作り直す。テストの冊数（30）も 27 に戻す。

## 2026-10-31 2次試験ガチャの大当たりに琉球大学 前期対策 英語 予想問題 第1〜3回（PR: feat/gakugei-yoso）

| 何を | どう変えた | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 琉球大学の予想問題3冊（25・27・25ページ：問題＋解答・解説）を追加。ほかの大学と同じ白黒の試験冊子・解答用紙3枚つき。大問4はグラフ（架空の数値）つき | `public/prints/print_lr_niji_ryukyu_en_{1,2,3}.pdf`・`thumbs/`・`previews/`・`src/data/nijiMockPrints.ts`・`src/data/gachaPreviews.generated.ts` |
| 注意書き | 大学ごとの注意書き・ピックアップの注意書きに「琉球大学」が自動で加わる（`NIJI_UNIVERSITIES` に1行） | `src/data/nijiMockPrints.ts` |

- 戻すとき：`nijiMockPrints.ts` の `ryukyu` の行（大学1行・`ryukyu(…)` 3行）を消し、`build-previews.py` の正規表現から `ryukyu` を外して作り直す。テストの冊数（12）も 9 に戻す。

## 2026-10-31 2次試験ガチャの大当たりに東京学芸大学 前期対策（英語コース）英語 予想問題 第1〜3回（PR: feat/gakugei-yoso）

| 何を | どう変えた | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 東京学芸大学の予想問題3冊（各22ページ：問題11＋解答・解説11）を追加。名古屋大学・静岡大学と同じ紙面（白黒の試験冊子・解答用紙つき） | `public/prints/print_lr_niji_gakugei_en_{1,2,3}.pdf`・`thumbs/`・`previews/`・`src/data/nijiMockPrints.ts`・`src/data/gachaPreviews.generated.ts` |
| 注意書き | 大学ごとの注意書き・ピックアップの注意書きに「東京学芸大学」が自動で加わる（`NIJI_UNIVERSITIES` に1行） | `src/data/nijiMockPrints.ts` |

- 戻すとき：`nijiMockPrints.ts` の `gakugei` の行（大学1行・`gakugei(…)` 3行）を消し、`build-previews.py` の正規表現から `gakugei` を外して作り直す。PDF などのファイルは消さなくても出なくなる。

---

## 2026-10-30 ご指摘D1〜D11：結果画面の作り直し・英文法の回の選び方・カレンダー・公開マイページ・ホーム背景ガチャ・季節・コイン演出（PR: fix/revision-d）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| D1 | 英文法の単元カード | 「続きから／最初から／回を選ぶ」を整理。次にやる回が一目で分かる回の一覧（`.grammar-rounds`） | `UnitCard.tsx`・`ChapterSelection.tsx`・`unit-select.css` |
| D2 | 結果画面 | 切れていたトビラを横並びに。次の回へ／単元選択／ホーム／ご意見を外し、正答率の輪・前回・最高・目標・回ごとの棒グラフを動きつきで表示。「詳しい解説を見る」1つで詳細へ。詳細の下に 次の回へ／単元選択に戻る／ホームに戻る | `explanation/ResultInsight.tsx`（新規）・`result-insight.css`（新規）・`ResultSummary.tsx`・`Explanation.tsx`・`BottomBars.tsx`・`step-explanation.css` |
| D3 | カレンダー | マス・棒グラフ・教材の行を詰めて、全部の教科が見えるように（押せる大きさは残す） | `studylog.css` |
| D4 | 使い方 | 「対戦ロビーへ」「さっそく始める」を削除 | `Intro.tsx`・`intro.css`・`App.tsx` |
| D5 | 学びの扉／ふくしゅう | 学びの扉ではバナー広告を出さない。ふくしゅうの「今日なおした」帯を削除 | `utils/adSuppress.ts`（新規）・`PhilosophyPage.tsx`・`ads/adConfig.ts`・`StudyHub.tsx`・`review-record.css` |
| D6 | 公開プロフィール | 公開中は マイページ・カレンダー・きせかえ・称号・マイPDF の5タブを他の人も見られる | `features/profile/PublicProfileTabs.tsx`（新規）・`PublicProfileView.tsx`・`public-profile.css`・`utils/publicProfileCore.ts`・`publicStudyProfile.ts`・`firestore.rules` |
| D7 | ホームの背景 | 宇宙だけ → ガチャで「ホーム背景」8種（朝焼け・森・海・夜桜・図書館・おかしの国・オーロラ・ネオン）。きせかえ・持ち物で付け外し、外すと宇宙 | `battle/core/growthItems.ts`・`growth.ts`・`growthTypes.ts`・`tobiraParts.ts`・`Home.tsx`・`GachaParts.tsx`・`MyCollection.tsx`・`BattleProfileTabs.tsx`・`styles/home-stage.css`（新規）・`styles/world.css`（星と文字の色を変数で受ける） |
| D8 | マイページのグラフ | 今日〜累計が0から数え上がる・7日の棒が順に伸びる・一番長い日に印・教材の行が順に出る（動きを減らす設定／軽量モードでは止まる） | `MyStudyCard.tsx`・`studylog.css` |
| D9 | ホームに降るもの | 季節で切り替え（春＝桜・夏＝若葉・秋＝紅葉・冬＝雪） | `SakuraPetals.tsx`・`styles/surfaces.css` |
| D10 | マナコイン | 増えたらどの画面でも「＋N マナコイン」の演出（10枚以上は光の輪とコインがはじける） | `CoinCelebration.tsx`（新規）・`coin-celebration.css`（新規）・`battle/data/growthStore.ts`・`App.tsx` |
| D11 | マイページの表 | 自分で記録したマスを押すと直す・消す（カレンダーと同じ）。アプリで計った時間は押せない | `MyStudyCard.tsx`・`studylog.css` |

**戻し方**：D1〜D11 はそれぞれ別コミット（D7 は背景とグラフの2コミット）なので、その1コミットを revert すれば戻る。D6 を戻すときは `firestore.rules` も戻して再デプロイ。

---

## 2026-10-29 2次試験ガチャを追加・ガチャは左右スワイプで切りかえ（PR: feat/niji-gacha）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | ガチャの種類 | 「共通テストガチャ」に加えて「2次試験ガチャ」を追加。上のタブ（共通テスト／2次試験）か、目玉の帯を**左右にスワイプ**して切りかえ（上下スクロールはしない）。下の点と「左右にスワイプで切りかえ」で今どちらかを表示。←→キーでも切りかえ。最後に見ていた方を覚える（`mntb:gachaPool`） | `src/components/gacha/GachaPoolCarousel.tsx`（新）・`GachaRoom.tsx`・`gacha.css` |
| 2 | 2次試験ガチャの中身 | 大当たり（LR）＝国公立2次 英語 予想問題 名古屋大学 前期対策 第1〜3回（問題＋解答・解説 PDF）。ほかは新作12点（はちまき3色・えんぴつオーラ2種・壁紙4種・2次用フレーム3種）＋既存の単語帳・熟語・文法プリントやポーズ・帽子などを使い回し。共通テストガチャの中身と確率は変えていない | `src/battle/core/gachaPools.ts`（新）・`src/data/nijiMockPrints.ts`（新）・`growthItems.ts`・`tobiraParts.ts`・`TobiraAccessories.tsx`・`arenaEconomy.ts`・`growthStore.ts` |
| 3 | 色 | 2次試験ガチャは紺、共通テストは今までの金色 | `gacha.css` |
| 4 | 詳細・ピックアップ・提供割合 | 選んでいるガチャ名を見出しに出し、確率もそのガチャの分を表示。2次の予想問題には「名古屋大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を表示 | `GachaItemDetail.tsx`・`GachaPickupModal.tsx`・`GachaCollectionModal.tsx` |
| 5 | 小さい文字 | 帯の中の「提供割合」（11px）を12pxに、サムネの帯ラベル（8px）は題名が横にあるので帯の中では出さない | `gacha.css`（末尾） |

**戻し方**：このPRのコミットを revert すれば元の1種類のガチャに戻る（引いた2次のアイテムは持ちものに残る）。
---

## 2026-10-29 ご指摘C7〜C14：英文法の回の終わり方・2列の選択肢・解くカギ/大問の流れを外す・セットで覚える・章の称号・お知らせ（PR: feat/grammar-c7-c14、#132 を取り込み済み）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| C7 | 英文法の回の終わり | #132 の結果画面（次の回へ／単元選択に戻る／ホームに戻る・詳しい結果は控えめ）を採用。回の一覧に「回を選んで始める」見出し、「第N回」が二重にならないように | `ChapterSelection.tsx`・`unit-select.css` |
| C8 | 選択肢 | 4択でどれも16文字以下なら2列×2。英文法・TOEIC の選択肢を問題文と同じ英文の書体（prose）に | `MultipleChoiceControl.tsx`・`hooks/useQuestionDerived.ts` |
| C9 | 英文法の解説 | 問題にできなかった仲間の表現を【セットで覚える】（太字・紫）で1行。解説で触れていないものだけ | `data/grammarMemorizeSets.ts`・`data/englishGrammarKit.ts`・`utils/listeningExplanation.ts` |
| C10 | 英文法・TOEIC の解説 | 「解くカギ」の一覧と英文の番号を外す（黄色いマーカーは残す） | `utils/listeningExplanation.ts`・`data/listeningPostProcess.ts`・`englishGrammarData.ts`・`toeicPart5Data.ts` |
| C11 | 解説の右側 | 「大問全体の流れ・共通ポイント」を出さない（`SharedExplanation.tsx` を削除） | `explanation/ExplanationAnswerItem.tsx` |
| C12 | 章の称号 | 英文法の章を全部の回で満点 →「○○マスター」を画面全体のお祝いで渡す。その場で称号をつけられる | `battle/core/chapterTitles.ts`・`growthBadges.ts`・`growthStore.ts`・`utils/chapterTitleAward.ts`・`ChapterTitleCelebration.tsx` |
| C13 | 起動 | 「学ぶ入口を、もっと快適に。」のお知らせ画面を削除（はじめる → ホーム） | `LaunchScreen.tsx`・`launch-screen.css` |
| C14 | お知らせ | 各お知らせに「✓ 反映しました」。C7〜C13 をお知らせに追加 | `UpdateNoticeModal.tsx`・`data/updateNotices.ts` |
| ほか | ガチャの目玉の枠の光 | box-shadow のアニメ → ::after の opacity（見た目同じ・軽い） | `gacha.css` |

**戻し方**：C7〜C14 はそれぞれ別コミットなので、その1コミットを revert すれば戻る。C11 を戻すときは `SharedExplanation.tsx` も戻る。

---

## 2026-10-29 ご指摘C1〜C7：アイテム詳細の拡大・マイPDFの保存・設定を短く・公開の赤い印・カレンダーの「何を何分」・ミッションの←・英文法の回の終わり（PR: fix/mypage-c）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| C1 | マイPDFの詳細 | 消えていた「保存する」を詳細の窓に戻した（音声つきは再生ボタンも） | `src/components/MyCollection.tsx` |
| C2 | アイテムの詳細 | 上に大きな絵（きせかえ＝拡大した姿・PDF＝表紙ページ）、レア度/種類/状態のチップ、名前と短い説明 | `MyCollection.tsx`・`growth-hub.css` |
| C3 | 設定 | 空の列を削除、「通知・記録」を1枚に、「切り替え／ログアウト」を横並び、余白を詰め行は44px、560px以上は2列。見出し「その他・データ」→「安全・データ」 | `src/components/ProfileModal.tsx`・`profile-settings.css`・`legalText.ts`・`docs/APP_STORE.md`・`docs/app_review/BLOCK_FEATURE_FOR_APPLE.md` |
| C4 | マイページの「編集」の赤い点 | サーバーに保存された公開状態を見て、非公開のときだけ出す。編集画面の「プロフィールを公開」の行にも赤い印と「いまは非公開です」 | `src/features/studylog/MyStudyCard.tsx`・`src/components/MyProfileCard.tsx`・`growth-hub.css` |
| C5 | カレンダーの下 | マイページと同じ「教材ごとの色の棒」＋「教材×選んだ日」の何分の表。自分の記録のマスは押すと直せる。改訂前の記録リストは削除 | `src/features/studylog/CalendarTab.tsx`・`manualLogCore.ts`・`studylog.css` |
| C6 | きょうのミッション | 上に ←（ホームのミッション・ガチャの「コインをためる」から来ても戻れる）。「マナラッシュ／対戦／復習でミッションを進める」と下のもどるを削除 | `src/battle/ui/BattleMissions.tsx`・`growth-hub.css` |
| C7 | 英文法の演習 | 5問（1回）終わると結果のまとめに「次の回へ（第N回）」「単元選択に戻る」「ホームに戻る」をはっきり出す（「詳しい結果を確認する」は下に控えめに）。一覧から選んだ回もその回だけで終わる。「続きから」は前にやっていた回のNo.1から。一覧は「第N回 …」と「達成」の印 | `src/components/explanation/ResultSummary.tsx`・`Explanation.tsx`・`step-explanation.css`・`ChapterSelection.tsx`・`unit-select.css` |

**戻し方**：C6・C1/C2/C4・C5・C3・C7 は別コミットなので、その1コミットを revert すれば戻る。

---

## 2026-10-29 ご指摘B1〜B10：ミッション単独画面・プロフィール1画面・称号/持ちものタイル・カレンダーで7日比較・対戦レート ほか（PR: fix/mypage-b10）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| B1 | ミッション | それだけの画面に（マイページの見出し・5つのタブを出さない）。もどるは来た画面へ（ガチャから来たらガチャ） | `src/components/GrowthHub.tsx`・`src/App.tsx`・`growth-hub.css` |
| B2 | マイページのカード | 「連続・解いた大問・バッジ・対戦」の行を削除、上を詰めて教材の表を広く | `src/features/studylog/MyStudyCard.tsx`・`studylog.css` |
| B3 | プロフィールを編集 | 1画面に。項目名を枠の中に出して枠を大きく（56px）、連続/学習時間/バッジ（重複）を削除、公開と保存を下にそろえた。非公開ならマイページの「編集」に赤い点 | `src/components/MyProfileCard.tsx`・`MyStudyCard.tsx`・`growth-hub.css` |
| B4 | 称号・もっているもの・マイPDF・ショップ | 小さなタイルの一覧に（押すと詳細の窓・装備/保存/購入は窓の中）。種類はアプリ風のチップ、所有状況は3つの切替（ネイティブの select をやめた）。称号は達成を色と「達成」の印でひと目で、つけている称号は太い枠 | `src/components/MyCollection.tsx`・`src/battle/ui/BattleProfileTabs.tsx`・`growth-hub.css` |
| B5 | ガチャの目玉 | 光の帯・キラキラ・枠の光・絵がふわっと動く。下の余白にとびら君のひとこと（動きを減らす設定では止める） | `src/components/GachaRoom.tsx`・`gacha.css` |
| B5 | とびらバトル／ランキングの切替 | ガチャの「装飾ガチャ／ショップ」と同じ形の共通部品にして、両画面で同じ位置・同じ並び（押されている方だけ変わる）。ランキング上の ← を削除 | `src/components/BattleRankSwitch.tsx`（新）・`battle-rank-switch.css`（新）・`Leaderboard.tsx`・`src/battle/ui/BattleHome.tsx` |
| B6 | フレンド戦のレート | 結果画面からすぐ「部屋に戻る」を押すと、相手の申告を待つ処理が消えてレートが動かなかった。画面を閉じても裏で最大2分待って反映する | `src/battle/data/pendingRating.ts`（新）・`src/battle/hooks/useBattlePostMatch.ts` |
| B7 | 全国対戦のボット戦 | レートが動く（サーバー関数 ghostMatch：1試合1回・1日30試合まで・K=16）。強さの幅を ±90 → ±320 に（近い相手が多い）。答える間を人間らしく（即答・長考・考えるテンポ） | `src/battle/core/aiOpponent.ts`・`src/battle/data/ghostRating.ts`（新）・`BattleAiRoomScreen.tsx`・`functions/index.mjs`・`functions/core.mjs`・`firestore.rules` |
| B8 | カレンダー | 日付を押すと黒くなり、すぐ下のグラフに加わる（最大7日・もう一度押すと外す）。教科色の積み上げ棒＋合計・平均・最長 | `src/features/studylog/CalendarTab.tsx`・`studylog.css` |
| B9 | タブ名 | 「記録」→「カレンダー」。5つのタブにアイコン | `src/components/GrowthHub.tsx`・`growth-hub.css` |
| B10 | 7日のグラフ | 左右の矢印で前の週へ（最大12週前・前の週は日付と合計） | `MyStudyCard.tsx`・`studylog.css` |

**戻し方**：B1・B2/B10・B3・B8/B9・B5（切替）・B5（ガチャ）・B6/B7・B4 は別コミットなので、その1コミットを revert すれば戻る。
**B7 の反映**：サーバー関数とルールの反映（`firebase deploy --only functions:ghostMatch,firestore:rules`）が要る。反映前はボット戦の結果に「レートに反映されませんでした」と出るだけ（対戦はできる）。

---

## 2026-10-28 TOEIC Part 5 の演習を「1ページ6問・マーク式」に・回の一覧の内訳行を外す（PR: feat/toeic-part5）

| 何を | どう変えた | ファイル |
|---|---|---|
| 回の一覧 | 各「第N回演習」カードの「語彙10・品詞6・文法14」の行を出さない。達成・満点の表示、上の説明・注意書きはそのまま。データの分野ラベルと結果画面の分野別正答率は変えていない | `ChapterSelection.tsx`（`!isToeic`） |
| 演習画面 | 1問ずつ → **1ページ6問（30問＝5ページ）**。問題番号（太字）・英文・(A)〜(D) を2×2で並べ、長い選択肢（18文字超）の問題だけ1列。幅1024px以上は2列×3問。「問題文」の枠・「たたむ」「全画面で読む」は出さない | 新規 `src/components/toeic/ToeicPageQuiz.tsx`・`toeic-page.css`・`toeicPageModel.ts`（`QUESTIONS_PER_PAGE`） |
| 選び方 | 選択肢の頭の丸（マーク）を塗る。丸でも文字でも押せる（44px以上）。もう一度押すと外れる。PC は A〜D／1〜4 で選択、↑↓で問題を移動。ラジオボタンとして読み上げ | 同上 |
| 採点 | 「解答と解説を見る」（1問ごと）→「**このページを採点する**」。未回答があれば確認。採点後は○/×と文言、各問の下に解説（正解の理由・他の選択肢・和訳・重要語句）を開閉。採点後は答えを変えられない。点数の演出はページごとに1回 | 同上（採点・記録・XP・結果画面は既存の関数をそのまま使う） |
| 上と下の帯 | 上：戻る・演習・ページ位置（2/5）・回答済み（12/30）・残り時間（10分）。下：前のページ・未回答数・採点する／次のページ／結果を見る | 同上 |
| 中断と再開 | ページ位置・選んだ答え・採点済みのページを復元（保存先は今までと同じキー）。TOEIC だけ、途中で戻っても採点前の答えを消さない | 同上 |
| ご指摘5点（同日） | ①開いた直後は「未回答」の印もオレンジの左線も出さない（中立の灰色）。印は採点ボタンを押したあとだけ未回答の問に出す。答えた問は左線を紺に ②番号を小さな丸にして英文の先頭へ（右のバッジも外し、問題文の幅を広げた。390px で6問中5問が2行） ③空所 ______ を太い下線の枠にし、選んだ語を空所に入れて見せる（採点後は正解=緑・誤り=赤の取り消し線） ④上の帯を「📄 1/5ページ」「☑ 0/30問」とアイコン＋単位で区別 ⑤選んだ選択肢は丸を塗る＋行全体を淡い紺で塗る＋紺の枠＋チェック印（色だけに頼らない） | `ToeicPageQuiz.tsx`、`toeic-page.css` |
| ご指摘3点（同日） | ①採点後に長い選択肢が「hav/e/rec/eiv/ed」と1文字ずつ折れて縦に伸びた → 単語の途中では折らない（`overflow-wrap: break-word`）、「正解」「あなたの答え」は選択肢の横でなく下の行へ ②回の一覧（単元選択）は見出しを「TOEIC」だけにし、「1章 Part 5」のタブ1枚と「TOEIC Part 5 短文穴埋め」の小見出しを出さない ③採点後、一覧の上に「このページの正解 3/6問」、下の帯に「正解 3/6問」を出す（全問正解なら緑） | `ToeicPageQuiz.tsx`、`toeic-page.css`、`ChapterSelection.tsx`（`isToeic` の分岐3か所） |
| 確認・満点表示を外す（10/29） | ①「このページを採点する」を押したとき、未回答があっても「未回答が◯問あります。採点しますか？」の確認を出さずに採点する（未回答は不正解として数えるのは同じ） ②回の一覧で TOEIC だけ「満点 0/3」を出さない（達成の表示・リスニングは同じ） | `ToeicPageQuiz.tsx`（`confirmAction` の1行）、`ChapterSelection.tsx`（`tried && !isToeic`） |
| 採点後の解説を英文法と同じ水準に（10/29） | ①解説の見出しを役割ごとの札に（正解の理由＝紺・いちばん目立つ／着眼点 #2F7C74／ポイント #B0464F／選択肢 #5A6573／TOEICでのコツ #1F5FA8＝英文法と同じ色。アイコン＋文言つき） ②各問に正誤・分野タグ・「ノートに保存」（1問ずつ、同じ問題は1件だけ） ③「正解」「あなたの答え」を英文法と同じ「あなた・正解」バッジに ④ページ上部に結果の帯（このページ n/6問正解・6問の ○× を押すとその問題へ・分野別）。下の帯の「正解 n/6問」は外した ⑤誤答・未回答の解説は最初から開く、正解は閉じる。解説の先頭に問題文を再掲 ⑥PC は採点後だけ1列（右列の下の空白をなくす）。入れ子の枠を減らした ⑦時間の線を 2px の紺に。目安を過ぎても赤・点滅は出さず灰色で「目安を過ぎました」（続けて解ける仕様はそのまま） ⑧手がかりの黄色いマーカー（データがある問題だけ） | `ToeicPageQuiz.tsx`、新規 `ToeicExplanationPanel.tsx`・`ToeicTimer.tsx`・`toeicNote.ts`、`toeic-page.css`。英文法・リスニングの部品（`QuizTimerBar`・`SubQuestionCard` など）は変えていない |

リスニング・英文法の演習画面と共有部品（`ProblemPane`・`AnswerPane`・`MultipleChoiceControl`・`QuizHeader`）は変えていない。`Quiz.tsx` は入口で TOEIC のときだけ専用画面に渡す分岐を足しただけ（本体は `QuizBody` に名前を変えただけで中身は同じ）。
**戻し方**：`Quiz.tsx` の `Quiz` を元の1関数に戻す（`isToeicPageChapter` の分岐と2行の import を消し、`QuizBody` を `export function Quiz` に戻す）。一覧の内訳行は `ChapterSelection.tsx` の `&& !isToeic` を2か所消す。解説の札・結果の帯・時間の表示は、`ToeicPageQuiz.tsx` を `git revert` で1つ前に戻す（新規3ファイルは読まれなくなる）。タブ・小見出しは `ChapterSelection.tsx` の `!isToeic &&` と `isToeic ? 'TOEIC'`・`aria-label` の分岐を消す。

## 2026-10-28 TOEIC Part 5（短文穴埋め・全15回×30問）を追加（PR: feat/toeic-part5）

| 何を | どう変えた | ファイル |
|---|---|---|
| 演習する（英語） | とびら君の吹き出し「今日はどれからやる？」の右に **TOEIC** の小さな入口ボタン（NEW）を置いた。下のカードの列（リスニング〜英単語帳）は動かしていない。高さ600px以下ではとびら君を隠し、ボタンだけ右に残す | `StudyCatalog.tsx`、`study-catalog.css`（`.sc-buddy-row`・`.sc-spot`）、`studyCatalog.ts`（`section: 'spotlight'`） |
| TOEIC の回の一覧 | リスニングと同じ「第N回演習」のカード（進み具合・正答率・満点3回で達成）。上に商標の注意書き | `ChapterSelection.tsx`（`isToeic`・`data-toeic-disclaimer`） |
| 出題・解説 | 英文法と同じ1問ずつ。音声の部品は出ない。選択肢は (A)〜(D) | 既存の `Quiz` をそのまま使う |
| 解説の選択肢（全教科） | 選択肢が (A)〜(D) で始まるときは丸数字を付けない（「①(A)」の二重を防ぐ）。丸数字なしの既存教科は今までどおり | `src/utils/questionDisplay.ts` |
| 結果画面の弱点 | 小問に `skill`（分野）があるときは分野ごとにまとめる。無い教科は今までどおり | `explanationLogic.ts` |

ホーム画面・ストア掲載物は変えていない。
**戻し方**：`studyCatalog.ts` の `english_toeic` の行を消せば入口ボタンが消える（`.sc-buddy-row` だけ残っても見た目は元と同じ）。教科ごと消すなら `subjects.ts` の `toeic_part5`・`allChapters.ts`・`gen-chapter-index.mts` の該当行と `src/data/toeic/` を消して `npx tsx scripts/gen-chapter-index.mts`。

---

## 2026-10-28 ご指摘10点：マイページ＝今日の勉強記録・記録はカレンダーだけ・ガチャをモンスト風に ほか（PR: fix/mypage-gacha-10）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| A1 | マイページの記録 | 「マイページ」タブ＝今日の勉強記録（今日・今週・今月・累計、7日の棒グラフ、教材ごとの7日の表＝スタディプラスの表記を参考）。「記録」タブはカレンダーだけ（日付を押すとその日の記録）。集計・教材・フレンドのタブと「＋記録」ボタンは撤去（記録を書くのはマイページの「学習を記録」1か所） | `src/features/studylog/MyStudyCard.tsx`・`CalendarTab.tsx`・`StudyLogPage.tsx`・`manualLogCore.ts`（weekByMaterial）・`studylog.css`、`SummaryTab.tsx`/`MaterialsTab.tsx` は削除 |
| A2 | きせかえタブの青い枠 | 「マナクランの集計サーバー…」の文言を出さない（プレゼントは届いたときだけ表示） | `src/components/MyCollection.tsx` |
| A3 | とびら君・Lv・コインのカード | 別カードをやめ、A1のカードの上段にまとめた | `src/components/GrowthHub.tsx`・`MyStudyCard.tsx` |
| A4 | 設定の「対戦で相手に見えるカード」 | 削除 | `src/components/ProfileModal.tsx` |
| A5 | 通知が鳴らない | iOS は予約に音（notify_chime.wav）を付ける、Android は重要度「高」の専用チャンネル（res/raw/notify_chime.wav）、Web はチャイムを鳴らす。設定に「テスト通知を送る」 | `src/utils/studyRemindersRuntime.ts`・`ReminderSettings.tsx`・`capacitor.config.ts`・`public/notify_chime.wav`・`android/app/src/main/res/raw/notify_chime.wav` |
| A6 | とびらバトル／ランキングの切替 | 両画面とも 左＝とびらバトル・右＝ランキング に固定 | `src/components/Leaderboard.tsx`・`src/battle/ui/BattleHome.tsx` |
| A7 | ランキングの「…」 | 「詳細」ボタンに。窓は ①プロフィールを見る ②運営に通報する ③ブロックする の3段、見出しに名前を出さない | `src/features/safety/UserSafetyMenu.tsx`・`Leaderboard.tsx`・`src/styles/game-extras.css` |
| A8 | セリフ・志望校・夢 | ホームの吹き出しを装飾より手前・不透明に。ランキングの志望校・志は2行まで表示 | `src/styles/world.css`・`src/components/ranking.css` |
| A9 | 称号タブの← | 削除（ほかのタブとそろえる） | `src/battle/ui/BattleProfile.tsx` |
| A10 | ガチャ画面 | モンスト風：週がわりの目玉バナー＋今週のピックアップ5つ（LR2・UR3を週ごとに入れ替え）。絵を押すと「アイテムの詳細」（中身の一部・試し聞き）。ピックアップ一覧・提供割合・コインをためるは小さいボタン。動画で1回・1回・10＋1連はそのまま。セット収集・かけら交換はショップの「種類」へ（ボタンは増やさない） | `src/components/GachaRoom.tsx`・`gacha/GachaItemDetail.tsx`（新）・`gacha/GachaSetsPanel.tsx`（旧 GachaSetsModal）・`MyCollection.tsx`・`gacha.css` |

**戻し方**：各項目は別コミット（A1/A3・A2/A4・A9・A6・A7・A8・A5・A10）なので、その1コミットを revert すれば戻る。

## 2026-10-28 「記録」の住み分け：ホームは「復習」、記録はマイページだけ（PR: feat/study-community）

| 何を | どう変えた | ファイル |
|---|---|---|
| ホームの横長ボタン | 「復習・記録」→「復習」（小さい字「苦手をなくす」はそのまま） | `Home.tsx` |
| 復習の画面 | 見出し「復習・記録」→「復習」。上の切替「復習ノート／学習記録 3日分」→「復習ノート／解いた問題 3日分」。中身（解きなおし・まちがえた問題だけ）は同じ | `StudyHub.tsx`、`StudyRecord.tsx` |
| マイページ | 「記録」タブ（学習時間・自分で書いた勉強・集計・カレンダー・フレンド）はそのまま。**「記録」という言葉はここだけ** | 変更なし |

住み分け：**ホーム「復習」＝まちがえた問題を解きなおす場所**、**マイページ「記録」＝どれだけ勉強したかを残して見る場所**。見た目・配置・色は変えていない（文字だけ）。
**戻し方**：上の3か所の文字を元に戻す（`tests/recordNaming.test.ts` も消す）。
## 2026-10-28 Web 版の広告の場所を元に戻す・クラス機能を確認用アカウントだけ開く（PR: fix/ad-space-classroom-preview）

| 何を | どう変えた | ファイル |
|---|---|---|
| 下の広告の場所（Web 版） | #114 で Web 版だけ枠（50px）が消え、画面の下が詰まっていた。2026-10-14 の決まり（Web もアプリと同じ場所を空ける・広告を出すのはアプリだけ）に戻した | `src/ads/adConfig.ts`、`AdBannerSlot.tsx`（説明だけ）、`tests/rewarded-ad.test.ts` |
| 演習する（リスニング・英文法・英単語・英熟語・英文解釈・英単語帳） | 上の枠が戻ったことで、広告ありの詰めた形（説明1行／なし）に戻り、375×667・390×844 でも一覧がスクロールせず1画面に入る（CSS は変えていない） | なし（`study-catalog.css` の既存の広告ありブロックがそのまま効く） |
| 設定 › クラス | 公開前（`SOCIAL_FEATURES.classroom` は false のまま）でも、hirokingz0927@gmail.com と mntobira@gmail.com でログインしたときだけ「準備中」を外して中に入れる（教師役の確認用）。ほかの人は今までどおり「準備中」 | `src/config/features.ts`（`CLASSROOM_PREVIEW_EMAILS`）、`ProfileModal.tsx`、`ReasonBox.tsx` |

**戻し方**：広告の場所は `adConfig.ts` の `enabled` の頭に `Capacitor.isNativePlatform() &&` を付ける（Web で枠を消したいだけなら `?no_ads=1`）。クラスは `CLASSROOM_PREVIEW_EMAILS` を空にする。

---

## 2026-10-28 マイページを「自分の学習ページ」に・手動の学習記録・教材・集計・フレンドの記録フィード（PR: feat/study-community）

| 何を | どう変えた | ファイル |
|---|---|---|
| マイページ | 上のタブに「記録」を追加（マイページ／記録／きせかえ／称号／マイPDF）。最初の画面は学習カード（名前・学年・志望校・志、今日／今週／今月／累計、連続日数・解いた大問・バッジ・対戦成績、「学習を記録」「記録・集計を見る」「編集」）。プロフィールの編集は「編集」から別画面（もどるで戻る）。幅360px以下は4つの数字を2×2に | `MyStudyCard.tsx`、`GrowthHub.tsx`、`growth-hub.css`、`studylog.css`（`.mystudy*`） |
| 記録ページ | 「カレンダー／集計／教材／フレンド」の4タブ＋「＋記録」。カレンダーは見るだけ（濃さ4段階・自己申告の日は点）で、下の一覧（スクロール）から日の記録を直す。集計は今日・今週・今月、アプリ計測と自己申告を分けた累計、目標メーター、7日間グラフ、教科別（演習・復習へ） | `StudyLogPage.tsx`、`CalendarTab.tsx`、`SummaryTab.tsx`、`studylog.css`（`.slog-*`） |
| 記録の窓 | 日付・分（15/30/60/90分の札）・教科（3つの札＋他教科）・教材。学習量・コメントは「も書く」で開く。フレンドに共有は既定オフ（ログイン時のみ）。窓の中はスクロールしない | `RecordDialog.tsx` |
| 教材・目標 | 教材の検索・教科で絞る・登録・編集・削除（記録は残る）、目標時間 | `MaterialsTab.tsx`、`MaterialDialogs.tsx` |
| フレンドのフィード | フレンドが共有した記録だけ。リアクションは「ファイト」「いいね」の2つ（チャットなし）。名前から公開プロフィール、…から報告・ブロック | `FriendFeed.tsx` |
| 公開プロフィール | 対戦成績の札と「共有した記録」（最新3件、フレンドのみ） | `PublicProfileView.tsx`、`public-profile.css`、`UserProfileDialog.tsx` |

新しい色は足していない（tokens.css のトークンと既存の #f3d9a4 だけ）。ボタン44px以上・文字12px以上、320×568／375×667／390×844／1280×800 で一覧以外スクロールなし。
**戻し方**：見た目だけ戻すなら `GrowthHub.tsx` の概要を `MyProfileCard` に戻し、「記録」タブを消す。全部戻すならこのPRを `git revert`（共有された記録 `study_posts` はルールを戻すと読めなくなるだけで、端末の記録は残る）。
## 2026-10-27 ガチャに「ピックアップ」（LR・厳選URの中身を少し見る）＋ LR リスニング第1回の音声（PR: feat/kyotsu-mock-lr）

| 何を | どう変えた | ファイル |
|---|---|---|
| ガチャ画面の下のボタン | 「ピックアップ」を追加（セット・提供割合の左）。下のボタンは1行に並べ、文字はボタン内で折り返す（画面の高さは増やさない） | `src/components/GachaRoom.tsx`、`src/components/gacha.css` |
| ピックアップのダイアログ | LR 10種 → 厳選UR 10種の順に並べ、各行の「少し見る」で **2ページ分の上半分だけ**（下はぼかして白く消す）を表示。リスニング第1回は問1の試聴つき | `src/components/gacha/GachaPickupModal.tsx`、`public/prints/previews/`（40枚・計324KB）、`src/data/gachaPreviews.generated.ts`、`scripts/gacha-prints/build-previews.py` |
| マイPDF | LR リスニング第1回を持っている人だけ「音声を聞く（24トラック）」。問題ごとのボタン（44px）で再生・もう一度押すと停止。第1・2問は本番どおり2回流れる | `src/components/gacha/KyotsuAudioPlayer.tsx`、`src/components/MyCollection.tsx`、`src/data/kyotsuMockAudio.ts`、`public/prints/kyotsu_assets/audio/` |
| 音声の元ファイル | 受け取った ElevenLabs v4 の6本を保存、区切り位置と sha256 を記録 | `audio_sources/commercial/elevenlabs_2026-10-26_kyotsu_l1/` |

**A案とB案の統合（integrate/gacha-pickup）**：同じ依頼を2つのやり方で作ってしまったので、PR を2本立てて比べ、A案を採用した。
- 採用 A（下のボタン → ダイアログで一覧）：ガチャは1画面に収める決まり。B（画面に横並びの欄）は背の低い端末で隠すしかなく、隠すと見つからない。
- 採用 A のマイPDF音声（問題ごとのボタン）：B の「選ぶ → 再生」より1タップ少ない。
- B から取り込んだもの：ピックアップを閉じたら試聴を止める（A は閉じても鳴り続けていた）。
- 直したもの：A のコミットで `kyotsuMockAudio.ts` が別版に上書きされ、テスト3件が落ちていた → `q`・`part`・`kyotsuAudioLabel` を戻した。使われていない `GachaPreviewModal.tsx` は削除。

**main（#110〜#114）との統合（2026-10-28）**：main で UR が「完全版の本」15冊だけになり、厳選URの旧10種は SR になっていた → 厳選UR（ショーケースとピックアップ）を完全版の本10冊に入れ替え、ちら見せ画像を作り直した（40枚・320KB）。予想問題の PDF・生成スクリプトはこちらの新しい版（図29枚・英文増量）、レア度・提供割合（LR1/UR3/SR6/R16/N74）は main の版。

**戻し方**：ピックアップだけ消すなら `GachaRoom.tsx` の `data-gacha-pickup-open` のボタンと `<GachaPickupModal>` の2か所を削除（gacha.css の「ピックアップ」節は残っても無害）。音声だけ消すなら `MyCollection.tsx` の `<KyotsuAudioPlayer printId={item.id}/>` を削除。

## 2026-10-26 LR 共通テスト予想問題：図・イラストを組み込み、リーディングを本番並みの分量に（PR: feat/kyotsu-mock-lr）

| 何を | どう変えた | ファイル |
|---|---|---|
| リスニングの絵・地図 | 受け取った画像34枚＋地図4枚を問題冊子に。4枚組は横一列で各絵の下中央に①〜④（本番と同じ）。地図は元の丸を消して同じ位置に丸数字 | `scripts/gacha-prints/kyotsu_mock/figs.py`、`render.py`、`assets/img/` |
| リーディングの図 | チラシ・ブログ・地図・図解など24枚を各枠に。未着の5枚（藍染め・ヒートアイランド・ソーラー充電器・書道・振動で感じる音楽）は白黒線画で生成して追加＝全29枚 | 同上 |
| 台本の微修正 | 絵と合わない6問（第1回問8、第2回問5・8、第3回第4問A、第4回問8・11）を絵に合わせて書き直し | `set1_l.py`〜`set4_l.py` |
| 難易度（分量） | リーディング各回 約3,200〜4,400語 → **約5,100〜5,400語**（本番 約5,600語）。資料・段落・意見を追加、正解と図の内容は不変 | `set{1..5}_r1.py`・`_r2.py` |
| 台帳 | ページ数・KB を更新（画像入りで1冊 1.1〜1.6MB） |
| レビューの★ | 第5回 第2問の ★☆ が空白になっていたのを表示されるように | `render.py` | `src/data/kyotsuMockPrints.ts` |

**戻し方**：`figs.py` の `apply_reading` / `apply_listening` の呼び出し（`build.py`）を外すと図なしの版に戻る。分量の増量はこの PR のコミット「英文量を本番並みに増量」を `git revert`。## 2026-10-28 英単語の演習：「この範囲を全部」ボタンを追加（PR: fix/vocab-start-all）

| 何を | どう変えた | ファイル |
|---|---|---|
| 出題の設定の下 | 青いボタン（まだ ✓ がない語から○問）の下に「この範囲を全部（○語）」を追加。✓ 済みの語も含めて範囲の全語を出す（順番・向きは設定どおり）。「間違えた語から」と両方あるときは横に2つ並べる。設定が「すべて×全部」で青いボタンが既に全部のときは出さない | `src/components/VocabQuiz.tsx`、`src/components/foundation.css` |

戻すとき：`VocabQuiz.tsx` の `startAll`・`showAll`・`vq-start-sub` を消し、間違えた語のボタンを元の1行に戻す。`foundation.css` の「2026-10-28」の4行を消す。

---

## 2026-10-27 公開プロフィールの充実・ランキングをガチャ画面の見た目に（PR: feat/public-profile-rich）

| 何を | どう変えた | ファイル |
|---|---|---|
| 公開プロフィール | 名前を押すと窓で開く（ランキング・フレンド）。とびら君・称号・学年・志望校・志・自己紹介・学習時間・7日間グラフ・連続・解いた大問・達成ステージ・称号数。低い画面（高さ820px以下）は「プロフィール／学習の記録」の2枚に分け、窓の中はスクロールしない | `src/features/profile/*`、`UserProfileDialog.tsx` |
| マイページのプロフィール | 学年は選択式、自己紹介は窓で編集、「見え方」で公開時の見た目を確認 | `MyProfileCard.tsx`、`growth-hub.css` |
| ランキング | 背景・字・切替・タブをガチャと同じ共通部品の形に。自分のカードはガチャの目玉カードの作り（白い縁＋下の厚み）で、次のリーグまでのバーをカードの中へ（1段へらして一覧を広く）。行は共通カード、1〜3位は金・銀・銅のメダル。シーズンの帯は44pxで1行 | `ranking.css`（末尾の 2026-10-27 ブロック）、`Leaderboard.tsx`（`is-in-card`・`data-rank`） |

新しい色は足していない（tokens.css のトークンとリーグ色だけ）。
**戻し方**：ランキングだけ戻すなら `ranking.css` 末尾の「2026-10-27」以降を消し、`Leaderboard.tsx` のバーをカードの外へ戻す。全部戻すならこのPRを `git revert`。

---

## 2026-10-27 ガチャの UR（完全版）に B4 プリント6冊を追加（PR #112: feat/idiom-reading-quiz）

| 何を | どう変えた | ファイル |
|---|---|---|
| ガチャの UR | 9冊 → 15冊。熟語＋英文解釈 小テスト（基礎・標準・発展）、英文法4択（文法編 第1〜16章・語法編 第17〜19章・会話表現編 第20章）を追加。UR 枠の確率 3% は変えていない（1冊あたり約0.33% → 約0.2%） | `src/data/gachaPrints.generated.ts`、`public/prints/print_book_{idiom_reading_*,grammar_b4_*}.pdf`、`public/prints/thumbs/` |

戻すとき：`gachaPrints.generated.ts` の「2026-10-27 UR に追加」以降の6件を消し、`tests/gachaDeluxe.test.ts` の冊数リストを9冊に戻す。

---

## 2026-10-26 とびら君の演出動画 C01〜C16 を全部差し替え・新しい場面に追加（PR: feat/cinematics-c-all）

| 何を | どう変えた | ファイル |
|---|---|---|
| 動画16本 | Adobe Firefly で作り直し。背景はすべてクリーム色 #FBF5E8 に統一（緑・肌色を塗り替え）、参照画像が貼られた前後のコマを除去、長さを 1.6〜4.0 秒に | `public/cinematics/*.mp4`、`docs/CINEMATICS.md` |
| ガチャの確定演出 | 丸窓の動画を引いたレア度ごとに（N・R・SR・UR、LR は ため→大当たり の2本） | `GachaReveal.tsx`、`CinematicClip.tsx`（`GACHA_REVEAL_CLIPS`） |
| 対戦の負け | 勝ちと同じ場所に「はげまし」動画（最後のコマを残す） | `BattleResult.tsx` |
| 段位アップ・レベルアップ | 対戦結果が出て約4秒後に、お祝い動画を画面の上に1回（段位を優先） | `BattleResult.tsx`、`CelebrationClip` |
| ログインボーナス | プレゼントを差し出す動画（7日目は連続学習の動画）をその日1回 | `GrowthFx.tsx` |
| ガチャのセット完成 | お祝い動画を1回 | `GachaResultStage.tsx` |
| 全問正解 | 結果のとびら君がトロフィーを掲げる動画に（最後のコマを残す） | `ResultSummary.tsx`、`cinematic-celebration.css` |
| 応援動画で1回 | 流す動画を起動画面の動画からガチャ開封の動画に | `RewardVideo.tsx` |

お祝い動画は再生が始まってから表示し、タップ・「演出をスキップ」・終了で消える。動きを減らす設定・データセーバーでは出ない。
**戻し方**：このPRを `git revert`。お祝いだけ止めるなら各ファイルの `<CelebrationClip … />` を消す。

---

## 2026-10-26 UR に2冊追加（リスニング大問別・リーディング第3回）／ガチャの目玉にリスニング（PR: feat/firefly-kit-ur-deluxe）

| 何を | どう変えた | ファイル |
|---|---|---|
| UR（完全版） | 7冊 → **9冊**：共通テスト英語リスニング 大問別演習（全6大問・3回分・79ページ・各問題に QR でアプリの音声）、リーディング大問別演習 第3回 | `src/data/gachaPrints.generated.ts` |
| ガチャ部屋の目玉（今週の UR） | 優先する科目の先頭に `english_listening` を追加（リスニングの本が目玉に出やすい） | `src/components/GachaRoom.tsx` |
| 動画プロンプト | 英文解釈用の動画 R01〜R07・扉絵60枚・本の図12枚を追加。PDF はコピペ用の文字ページつき | `scripts/firefly-kit/reading_media.py`、`build_reading_media.py`、`build_kit.py` |

**戻し方**：目玉は `preferSubjects` から `'english_listening'` を外す。本は台帳の該当2件を消す（PDF は残っていても出ない）。

## 2026-10-24 ガチャ：はずれ多め・UR は「完全版の本」だけ／Firefly 動画キット（PR: feat/firefly-kit-ur-deluxe）

| 何を | どう変えた | ファイル |
|---|---|---|
| 抽選の割合 | N 65→**75%**・R 25→16%・SR 5→6%・UR 5→**3%** | `src/battle/core/arenaEconomy.ts` |
| UR（大当たり） | 「その一冊で完成する本」（完全版）7冊だけに：英単語 Lv1／Lv2／Lv3・4、英熟語 全1885、共通テスト英語リーディング大問別演習 第1回・第2回、共通テスト全科目 出題分析 | `src/data/gachaPrints.generated.ts`（category: '完全版'）、`growthItems.ts`（`printRarity`） |
| これまでの学習プリント（単元・100語テスト等 50種） | UR → **SR** に移動（中身は同じ） | `growthItems.ts` |
| 提供割合の説明・空のときの文言 | 「URは完全版の本」「SRで学習プリント」に | `GachaCollectionModal.tsx`、`MyCollection.tsx` |
| 動画 | Adobe Firefly 用キット（40本：撮り直し4＋新規36）の元データと PDF・画像の作り方 | `scripts/firefly-kit/*`、`docs/FIREFLY_KIT.md` |

本の作り方：`python3 scripts/gacha-prints/build-vocab-book.py`／`build-reading-mock.py`／`build-analysis-book.py`（共通部品 `book_common.py`）。

**戻し方**：割合だけ戻すなら `GACHA_RARITY_RATES` を `{ UR: 0.05, SR: 0.05, R: 0.25, N: 0.65 }` に、旧プリントを UR に戻すなら `printRarity` を常に 'UR' に。

## 2026-10-24 ガチャに LR（レジェンドレア）を追加＝共通テスト英語 予想問題 5回分（PR: feat/kyotsu-mock-lr）

| 何を | どう変えた | ファイル |
|---|---|---|
| レア度 | UR の上に **LR** を新設。提供割合 LR 1%（UR 5% は据え置き、N を 65→64%）。重複は100枚返還・かけら10 | `growthItems.ts`、`arenaEconomy.ts`、`gachaSets.ts`、`gachaFeatured.ts` |
| 確定演出 | 青→金→虹→UR の後に **深紅×金の「伝説降臨」段階**（星6つ）。演出全体は約5.9秒（安全装置8秒未満） | `gachaRevealSteps.ts`、`src/index.css` |
| レア度の札・結果画面 | LR の札（深紅の地・金の縁・王冠）、結果に「レジェンドレア！」、提供割合の表に LR 行 | `ui/index.tsx`、`system.css`、`tokens.css`、`game-extras.css`、`gacha.css`、`gacha/GachaResultStage.tsx`、`gacha/GachaCollectionModal.tsx`、`gacha/GachaSetsModal.tsx` |
| LR の景品 | 共通テスト 英語リーディング（80分・100点・大問8・44解答）／リスニング（30分・100点・大問6・37問）の**予想問題 各5回＝10冊**。本番と同じ白黒の問題冊子レイアウト（表紙の注意事項・四角囲みの解答番号・マークシート型解答欄）＋正解と配点＋全問解説。リスニングは全スクリプト＋全訳つき | `public/prints/print_lr_kyotsu_*.pdf`、`src/data/kyotsuMockPrints.ts`、`scripts/gacha-prints/kyotsu_mock/` |

**戻し方**：このPRを `git revert`。LR を引いた人の所持データ（`owned` の id）は残るが、古い版では該当アイテムが無いので表示されないだけで壊れない。

---

## 2026-10-24 ご指摘4点（PR: fix/battle-choice-shift-and-q6b-carousel）

| 何を | どう変えた | ファイル |
|---|---|---|
| 対戦：相手／自分が答えると 🔵🔴 の札・相手の確定回答・「相手は回答ずみ！」が出て、4択ボタンが上下に揺れて押し間違える | 3つとも「高さを先に決めた枠」にして中身だけ入れ替える（実況は最新1行・28px、相手の確定回答は答え合わせのときだけ・34px、お知らせ行18px）。低い画面で進捗行が出たり消えたりしていたのも常時表示に | `src/battle/ui/BattleLiveParts.tsx`、`BattleLiveStage.tsx`、`BattleQuestionView.tsx`、`battle-question.css` |
| 正解/不正解が出たあとに解答画面へ戻れる | 「問題に戻る」（上部・スマホ下部）を撤去、← キーと「前へ」も解説表示中は無効 | `src/components/explanation/ExplanationHeader.tsx`、`BottomBars.tsx`、`src/utils/quizNavigationActions.ts`、`src/components/Quiz.tsx` |
| 第6問B のグラフ4枚が並んで小さい | 1枚ずつ大きく表示。‹ › ボタン（44px）・①〜④ボタン・左右スワイプ・← → キーで切り替え（端で反対へ回る） | `src/components/ListeningMaterials.tsx`（`FigureCarousel`） |
| 選択肢の下の操作説明「ア 選ぶ → ア 斜線 → ア 戻す／閉じる」「?操作説明」 | 全問題で表示しない（操作そのもの＝タップで選択→もう一度で斜線→戻す は残す） | `src/components/MultipleChoiceControl.tsx` |

**戻し方**：このPRを `git revert`。操作説明だけ戻すなら `MultipleChoiceControl.tsx` に `renderEliminationHint({ elimHintOpen, dismissElimHint, setElimHintOpen })` を戻す。

---

## 2026-10-24 英文解釈：本文の全訳を解説に（PR: feat/reading-translation）

| 何を | どう変えた | ファイル |
|---|---|---|
| 解説（答えたあと） | 根拠の英文＋和訳の下に「第N段落の全訳」（タップで開く）。根拠の部分は太字＋黄色マーカー。ふだんは閉じているので1画面に収まる | `src/components/ReadingQuiz.tsx`、`src/components/foundation.css` |
| 結果画面 | 「本文と全訳を見る」（タップで開く）。段落ごとに英文→和訳 | 同上 |
| データ | 全60題・208段落の全訳。設問の根拠の和訳と同じ言い回し | `src/data/reading/ja/level1〜5.ts` |

**戻し方**：`ReadingQuiz.tsx` の `data-reading-translation` と `data-reading-translation-all` の `<details>` を消す（データは残しても害なし）。

---

## 2026-10-23 Web ログインの「連携中…」と Apple の失敗（PR: fix/web-login-stuck）

見た目の変更はほぼ無し。
| 何を | どう変えた | ファイル |
|---|---|---|
| ポップアップを閉じたとき | 画面全体の遷移に切り替えず「ログインをキャンセルしました。もう一度ボタンを押すとやり直せます。」 | `src/utils/webSignInCore.ts` |
| Google と Apple のボタン | 片方の処理中はもう片方も押せない | `src/hooks/useSignInGuard.ts` ほか4画面 |
| ログイン済みなのにログイン画面のまま | 自動でプロフィール確認・ホームへ | `Onboarding.tsx`、`useAuthRouting.ts` |
| Apple が Invalid web redirect url | 同じドメイン化を二重スイッチに（`VITE_AUTH_SAME_ORIGIN_APPLE_READY`） | `src/authDomainPolicy.ts` |

詳細は `docs/WEB_LOGIN_SAME_ORIGIN.md` の冒頭。

**戻し方**：このPRを `git revert`。

---

## 2026-10-23 とびら君の背景なしモーション（準備）＋ガチャのやり込み強化（PR: feat/tobira-motion-gacha-depth）

| 何を | どう変えた | ファイル |
|---|---|---|
| とびら君の動き | 静止画の位置で短く動く「背景なし動画」の再生部品を追加。**動画ファイルが届くまで見た目は変わらない**（`ready: false`） | `src/components/TobiraMotion.tsx`、`tobira-motion.css` |
| 置き場所 | ホーム（1日1回のあいさつ／3日ぶりは起きる）、ミッション達成、対戦の負け、全国対戦の相手さがし | `Home.tsx`、`MissionToast.tsx`、`BattleResult.tsx`、`BattleMatchingRadar.tsx` |
| 動画の作り方 | Adobe Firefly（Firefly Video モデル）用プロンプト・緑背景の参照画像・取り込みスクリプト | `docs/TOBIRA_MOTION*.md`、`docs/tobira_motion_refs/`、`scripts/tobira-motion/import.sh` |
| ガチャ景品 | 11種追加（ヘッドホン・ふたば・ドットのサングラス・きらりほっぺ・こなゆき・アルファベット・イナズマ・壁紙4種） | `growthItems.ts`、`tobiraParts.ts`、`TobiraAccessories.tsx` |
| セット収集 | 6セット（各4つ）。そろうと称号＋限定フレーム。3セットで「コレクター」虹フレーム | `src/battle/core/gachaSets.ts`、`growthBadges.ts` |
| かけら交換 | ダブりで「とびらのかけら」が貯まり、未所持の装飾を選んで交換（学習プリントは対象外）。アカウント同期対応 | `arenaEconomy.ts`、`growthStore.ts`、`userDataSyncCore.ts`、`gacha/GachaSetsModal.tsx` |
| ガチャ画面 | 下のリンクに「セット n/6・かけら n」を追加（ダイアログで開く＝画面は1画面のまま）。結果に「かけら +n」「セット完成！」 | `GachaRoom.tsx`、`gacha/GachaResultStage.tsx` |

**戻し方**：このPRを `git revert`。かけら（`shards`）は保存データに残るが、古い版は読み飛ばすだけで壊れない。

---

## 2026-10-22 Web ログインが「連携中…」で止まる件（PR: fix/web-login-same-origin）

見た目の変更はほぼ無し。
| 何を | どう変えた | ファイル |
|---|---|---|
| ポップアップの結果が届かず「連携中…」のまま | 裏でログインが済んでいたらその時点で成功扱い。90秒たっても何も無ければ止めて「ログインの結果を受け取れませんでした。ページを再読み込みして…」と案内（ボタンをもう一度押せる） | `src/utils/googleAuth.ts`（`popupWithWatchdog`） |
| ログインの往復が別ドメイン（firebaseapp.com）で、ブラウザの保護で結果が戻らない | `/__/auth/*` を自分のドメインから中継。`VITE_AUTH_SAME_ORIGIN=true` を入れると authDomain が今のドメインになる（アプリ版は変わらない） | `vercel.json`、`src/firebase.ts` |

管理画面での設定手順は `docs/WEB_LOGIN_SAME_ORIGIN.md`。

**戻し方**：まず Vercel の `VITE_AUTH_SAME_ORIGIN` を消して Redeploy。コードごと戻すならこのPRを `git revert`。

---

## 2026-10-21 Web ログインのエラー文（PR: fix/coin-sync-and-web-login）

見た目の変更はほぼ無し。Web 版でログインの準備に失敗したとき（`auth/argument-error`）の文を
「Firebase: Error (auth/argument-error).」→「ログインの準備に失敗しました。ページを再読み込みしてから、もう一度お試しください。」に。
原因の修正と、マナコイン・XP（レベル）の同期の修正の詳細は `docs/archive/FIX_2026-10-21_coin_sync_web_login.md`。

**戻し方**：`src/utils/googleAuth.ts` の `describeAuthError` の `argument-error` の3行を消す。

---

## 2026-10-21 ホーム：とびら君に待機モーション（PR: feat/home-mascot-idle）

| 何を | どう変えた | ファイル |
|---|---|---|
| ホームのとびら君が止まったまま | **6秒に1回、約0.6秒**だけ「ちょっとしゃがむ → ぴょこっと跳ねる（体の高さの4%）→ 着地でむにっ」。足元の影も跳ねに合わせて小さく・うすく | `src/components/home-mascot-idle.css`（新規）、`src/components/Home.tsx`（読み込み1行） |
| ドラッグで回している間 | 待機モーションは止まる（回転とけんかしない） | 同上（`:not([data-spinning]):not([data-settling])`） |
| 動きを減らす設定 | 動かさない | 同上 |

**戻し方**：`home-mascot-idle.css` を消し、`Home.tsx` の `import './home-mascot-idle.css';` の1行を消す。
頻度を変えたいときは `6s`（間隔）を、跳ねの高さは `translate: 0 -4%` を変える。

---

## 2026-10-21（仕上げ）復習・記録：機能と配置はそのまま、見た目と手ざわりを上げる

| 何を | どう変えた | ファイル |
|---|---|---|
| 達成の帯の文字がばらばら | 「あと3問」「🔥3日」を小さな札に。連続日数は「🔥数字＋日」で短く（読み上げは「N日連続」）。完了したらリングが緑一色＋チェック。帯に光のにじみと浮き影 | `StudyHub.tsx`（`rr-streak`）、`review-record.css`（末尾「2026-10-21 c」） |
| 今週の扉が地に溶ける | 白い小箱に入れ、今日の棒の下に金の点 | `review-record.css` |
| 主ボタンがのっぺり | つや（上半分に明るいグラデ）と押した感触。PCでは2行（「復習を始める」／1問目） | `review-record.css` |
| 「復習ノート｜学習記録」が別々の大きなボタン | 1本の切替にして、青い下地がすべって移る（transform だけ） | `StudyHub.tsx`（`data-active`）、`review-record.css` |
| 小タブも箱型で、上の切替と見分けにくい | 下線タブに（選んだタブに青い線、数字は青いバッジ） | `review-record.css` |
| 一覧の続きがあるか分かりにくい | 一覧だけのスクロール枠に、上の影（スクロール済み）と下のフェード（続きあり） | `StudyHub.tsx`（`ScrollArea`）、`review-record.css` |
| 見出し右のメダル数 | 押すと「習得」タブへ | `StudyHub.tsx`（`rr-medal-pill`） |
| 今日の分が無いときの帯が高い | 「次の復習は…／演習する」を1行に | `StudyHub.tsx`、`review-record.css` |

**戻し方**：この仕上げのコミットだけを `git revert` する（作り直し・一覧を広くした分は残る）。

## 2026-10-21（追加）復習・記録：上の帯を小さくして、一覧を広く・一覧だけスクロール

| 何を | どう変えた | ファイル |
|---|---|---|
| 達成の帯（リング＋大きな7日グラフ＋2行の主ボタン）が画面の半分近く（一覧は上から約470pxで始まっていた） | 1段にまとめた：小さいリング（92→56px）｜「今日なおした N問」・あと何問・連続日数｜**小さな7本の扉**＋「今週 N問」。主ボタンは1行（PCでは同じ行の右端）。一覧は約314pxから始まる（390×844） | `src/components/StudyHub.tsx`（`TodayRing` の大きさ、`WeekDoors` は曜日の文字をやめて棒だけ、帯の中身）、`src/components/review-record.css`（①の帯・PCのブロック） |
| 画面全体がスクロールして、一覧の場所が狭く感じる | 見出し・帯・切替・タブは固定し、**一覧（`.rr-scroll`）だけがスクロール**。学習記録の側も同じ | `StudyHub.tsx`（`<div className="rr-scroll" data-rr-scroll>` で一覧を囲む）、`review-record.css`（末尾「2026-10-21 b」） |
| タブを変えても一覧が途中のまま | タブ・科目を変えたら一覧を先頭に戻す | `StudyHub.tsx`（`rr-scroll` に `key`） |
| 切替ボタンが高い（52px） | 46px（押す所は44px以上を守る） | `review-record.css` |

**戻し方**：この追加分のコミットだけを `git revert` する（①の作り直しは残る）。

## 2026-10-21 復習・記録の画面を作り直し ＋ 見出しの位置をそろえる（PR: feat/review-record-redesign）

### ① 復習・記録：画面の組み立てを作り直し
| 何を | どう変えた | ファイル |
|---|---|---|
| タブが5つ（今日／苦手リスト／ノート／重要／記録）で窮屈。「記録」の中にまた「学習記録」の見出しが出ていた | 上に **達成の帯**、その下に大きな2択 **「復習ノート」｜「学習記録」**。復習ノートの中だけ小タブ **今日／苦手／習得／ノート** の4つ（「重要」は「ノート」にまとめた） | `src/components/StudyHub.tsx`（本体の `StudyHub` を作り直し。カード部品 `ReviewCard` などはそのまま） |
| 達成感がない | 達成の帯：今日のリング（直した数／今日の分。全部終わると緑＋チェック）、「今日なおした N問」、🔥連続日数、今週の合計、**7日分の「扉」の棒**（直した日ほど高い・今日は金色）。「できた」を押すと **＋1** がふわっと出る | `StudyHub.tsx`（`TodayRing`・`WeekDoors`）、`src/components/review-record.css`（新規） |
| 覚えた問題が見えない | 「習得」タブに **メダル棚**（6回なおした問題）。見出しの右にもメダル数 | `StudyHub.tsx`（`MasteredShelf`） |
| 「今日直した数・連続日数」の元データがなかった | 復習で正解したときに小さな日誌を端末に残す（60日・最大600件）。同じ問題を同じ日に2回直しても1と数える | `src/utils/reviewProgress.ts`（新規）、`src/utils/reviewList.ts`（`markReviewedCorrect` の最後で `recordReviewDone`） |
| 学習記録の「まちがえた問題だけ解く（1問）」がはみ出す | この画面の中ではボタンを2行まで折り返し、430px以下は「（1問）」を省く | `review-record.css`（末尾） |

**戻し方**：`git revert` でこの PR を戻すのがいちばん確実。手で戻す場合は `StudyHub.tsx` の本体を前の版に戻し、`review-record.css`・`reviewProgress.ts` を消し、`reviewList.ts` の `recordReviewDone` の2行（import と呼び出し）を消す。日誌のデータ `review_done_v1_*` は残っても害はない。

### ② 見出しを「中央・23px・太字900」にそろえる（マイページに合わせた）
| 画面 | 前 | 今 | ファイル |
|---|---|---|---|
| 学習（演習する） | 左寄せ・22px・800 | 中央・23px・900（PC 28px）。「演習する › 英語」の道しるべも中央 | `src/components/study-catalog.css`（末尾のブロック） |
| 設定 | 左寄せ、上に英字「MY ACCOUNT」。PCでは見出しとタブが横並び | 中央・23px・900、「MY ACCOUNT」は外した。とびら君は右端。PCも見出し→タブの2段 | `src/components/ProfileModal.tsx`（header）、`src/components/profile-settings.css`（末尾2ブロック） |
| 復習・記録 | 戻るボタンの横に左寄せ | 中央（戻るは左、メダル数は右） | `review-record.css`（末尾） |

**戻し方**：上の各 CSS の「2026-10-21」ブロックを消す。設定は `ProfileModal.tsx` の header を `<div className="mt-app-header-title"><p className="mt-kicker">MY ACCOUNT</p><h2>設定</h2></div><DoorMascot … className="w-auto ml-auto -my-2" />` に戻す。

---

## 2026-10-20 ホーム・対戦・ランキングの手直し（PR: fix/home-battle-ranking-polish）

前提：#55 で UI 刷新はいったん戻され、その後 #56〜#58 でホームの導線が整理された。今回はその **今の main の上に、指定の項目だけ** を入れた（ほかの見た目は今のまま）。

### ① ホーム：とびら君の足元の札
| 何を | どう変えた | ファイル |
|---|---|---|
| 「MY TOBIRA」 | 「マイとびら」に | `src/components/Home.tsx`（札の `<span className="my-tobira-tag">`）、`src/battle/ui/GrowthHomeStrip.tsx`（マイページ側の小見出し） |
| 名前とレベルの色が同化 | 名前＝紺の文字・クリーム地、レベル＝金のメダル（濃い茶の文字）に分けた。札の左右に小さな金の星 | `src/components/my-tobira-tag.css`（新規）／`Home.tsx` の先頭で読み込み |

**戻し方**：`Home.tsx` の札を `<span>MY TOBIRA <b>Lv.{…}</b></span>` に戻し、`import './my-tobira-tag.css';` の1行と `my-tobira-tag.css` を消す。`GrowthHomeStrip.tsx` の「マイとびら」を「MY TOBIRA」に戻す。

### ② 対戦：自分の名前
| 何を | どう変えた | ファイル |
|---|---|---|
| 自分のとびら君の名前がアカウント名（Google の名前＝本名のことが多い） | 設定したニックネームを出す | `src/battle/ui/BattleHome.tsx`（`resolveNickname()` を使う） |
| ニックネーム未設定のとき、対戦・ランキング・フレンドでアカウント名が送られていた | アカウント名には落とさず「名無しの化学者」に | `src/utils/leaderboard.ts` の `resolveNickname()` |

**戻し方**：`BattleHome.tsx` の `resolveNickname()` を `user.displayName || 'あなた'` に戻す。`leaderboard.ts` の最後の `return '名無しの化学者';` を `return sanitizeNickname(user.displayName || '', '名無しの化学者');` に戻す。
※ プライバシーのため、② は戻さないことをおすすめします。

### ③ 対戦：「正解で60点」などのタグ
| 何を | どう変えた | ファイル |
|---|---|---|
| 対戦画面の「正解で60点・速いほどボーナス・勝てば+10枚」 | 対戦画面から削除 | `src/battle/ui/BattleHome.tsx`（`arena-rule-chips` を削除） |
| 同じ3つ | 試合前のカウントダウン画面（紙と筆記用具を用意…）に小さな札で表示 | `src/battle/ui/BattleLiveParts.tsx`（`battle-ready-rules`）、`src/styles/game-dashboard.css`（末尾の札の見た目） |

**戻し方**：`BattleHome.tsx` に `<ul className="arena-rule-chips">…</ul>` を戻し（`Target`・`Coins` の import も）、`BattleLiveParts.tsx` の `battle-ready-rules` の1行と `game-dashboard.css` 末尾のブロックを消す。

### ④ ランキング（スマホの一覧を広く）
| 何を | どう変えた | ファイル |
|---|---|---|
| 下の「この範囲で○位・対戦へ」バー | 削除（対戦へは上の切替から行ける） | `src/components/Leaderboard.tsx`（`league-footer` を削除） |
| 見出しの「BATTLE LEAGUES」 | 削除 | `Leaderboard.tsx` |
| スマホの上の部品 | 見出し行と「ランキング／とびらバトル」の切替を1行に。自分のカード・シーズンの帯を低く。一覧の行も低く | `src/components/ranking.css`（末尾の「2026-10-20」のブロック） |
| 「もらえるもの」が左右に2回 | 右端の1回だけに | `Leaderboard.tsx`（`season-mine` はログイン時だけ）、`ranking.css` |

実測（一覧の高さ）：390×844 で約430px（約7人分）、320×568 で約180px（約3人分）。

### ⑤ ランキング：「ゴールドまで○○」のバー
| 何を | どう変えた | ファイル |
|---|---|---|
| 細い灰色のバー＋文字だけ | いまのリーグ色→次のリーグ色のグラデーション、両端にリーグ名の札、「あと○」を大きな数字で。つやの帯がゆっくり流れる（動きを減らす設定では止まる） | `Leaderboard.tsx`（`league-progress-rich` と `BAR_COLORS`）、`ranking.css` |

**④⑤の戻し方**：`ranking.css` の「2026-10-20」以降のブロックを消す。`Leaderboard.tsx` の `league-progress-rich` の部分を元の `<div className="league-progress"><progress …/><span>…まであと…</span></div>` に戻し、`BAR_COLORS` を消す。下のバーが必要なら `league-footer` を戻す。

### テスト
- `tests/homeBattleRankingPolish.test.ts`（新規）で上の①〜⑤が崩れていないかを確認。戻すときはこのテストも消す。
- `tests/revision.test.ts`：main で1件落ちていた（#58 でホームの「ランキングを見る」を外したのに、テストがホームにあることを求めていた）。入口が対戦画面の切替（`onRanking`）にあることを確かめる形に直した。
 前期対策（英語コース）英語 予想問題 第1〜3回（PR: feat/gakugei-yoso）

| 何を | どう変えた | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 東京学芸大学の予想問題3冊（各22ページ：問題11＋解答・解説11）を追加。名古屋大学・静岡大学と同じ紙面（白黒の試験冊子・解答用紙つき） | `public/prints/print_lr_niji_gakugei_en_{1,2,3}.pdf`・`thumbs/`・`previews/`・`src/data/nijiMockPrints.ts`・`src/data/gachaPreviews.generated.ts` |
| 注意書き | 大学ごとの注意書き・ピックアップの注意書きに「東京学芸大学」が自動で加わる（`NIJI_UNIVERSITIES` に1行） | `src/data/nijiMockPrints.ts` |

- 戻すとき：`nijiMockPrints.ts` の `gakugei` の行（大学1行・`gakugei(…)` 3行）を消し、`build-previews.py` の正規表現から `gakugei` を外して作り直す。PDF などのファイルは消さなくても出なくなる。

---

## 2026-11-04 2次試験ガチャの大当たりに長崎大学を追加（PR: feat/niji-nagasaki）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 長崎大学 前期対策を6冊追加（A・B・D：多文化社会・経済・医・歯・薬・工・環境科学部ほか／A・B・C：教育学部〈文系以外〉・情報データ科学部〈理系受験〉 各3回）。ラベルに学部名を出す | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_nagasaki{d,c}_en_{1,2,3}.pdf`・thumbs・previews・`src/data/gachaPreviews.generated.ts` |
| 2 | ピックアップの説明文 | 収録大学に長崎大学を追加（学部別に各3回の大学に並べる） | `src/battle/core/gachaPools.ts`・`nijiMockPrints.ts`（`NIJI_DISCLAIMER` は自動で長崎大学を含む） |

**戻し方**：`nijiMockPrints.ts` の `nagasakid`・`nagasakic` の行（`NIJI_UNIVERSITIES` の2行・ヘルパー2行・台帳6行）を消し、`gachaPools.ts` の lrNote・`build-previews.py` の正規表現・`tests/nijiGacha.test.ts` の件数（87→81）を元に戻す。PDF・画像は消してよい。

---

## 2026-11-04 2次試験ガチャの大当たりに島根大学を追加（PR: feat/niji-shimane）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 島根大学 前期対策を6冊追加（法文・人間科学・総合理工・生物資源科学部／医学部医学科 各3回）。ラベルに学部名を出す | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_shimane{h,m}_en_{1,2,3}.pdf`・thumbs・previews・`src/data/gachaPreviews.generated.ts` |
| 2 | ピックアップの説明文 | 収録大学に島根大学を追加（学部別に各3回の大学に並べる） | `src/battle/core/gachaPools.ts`・`nijiMockPrints.ts`（`NIJI_DISCLAIMER` は自動で島根大学を含む） |

**戻し方**：`nijiMockPrints.ts` の `shimaneh`・`shimanem` の行（`NIJI_UNIVERSITIES` の2行・ヘルパー2行・台帳6行）を消し、`gachaPools.ts` の lrNote・`build-previews.py` の正規表現・`tests/nijiGacha.test.ts` の件数（81→75）を元に戻す。PDF・画像は消してよい。

---

## 2026-11-03 2次試験ガチャの大当たりに北陸の国公立（金沢・富山・福井・福井県立）を追加（PR: feat/niji-hokuriku）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 北陸7系統×3回＝21冊を追加。金沢大学（全学域・学類共通）／富山大学（人文・教育・経済・看護の共通問題、医学部医学科）／福井大学（教育学部、医学部医学科、国際地域学部）／福井県立大学（英語を課す学部の共通問題）。学部で問題が分かれる大学は系統別に各3回 | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_{kanazawa,toyama,toyamamed,fukuie,fukuim,fukuig,fpu}_en_{1,2,3}.pdf`・thumbs・previews・`src/data/gachaPreviews.generated.ts` |
| 2 | ピックアップの説明文 | 収録大学に4大学を追加。長くなるので大学名は「〇〇・〇〇大学」の短い書き方にまとめた | `src/battle/core/gachaPools.ts`（`NIJI_DISCLAIMER` は自動で4大学を含む） |
| 3 | 既存の予想問題の言い回し | 和歌山2・岡山1/3・広島1 の一部の言い回しを修正（金沢・福井の過去問を照合元に加えても一致0件にするため。見た目の変更なし） | `public/prints/print_lr_niji_{wakayama_en_2,okayama_en_1,okayama_en_3,hiroshima_en_1}.pdf` ほか |

**戻し方**：`nijiMockPrints.ts` の北陸7系統の行（`NIJI_UNIVERSITIES` の7行・ヘルパー7行・台帳21行）を消し、`gachaPools.ts` の lrNote・`build-previews.py` の正規表現・`tests/nijiGacha.test.ts` の件数（54→33）を元に戻す。PDF・画像は消してよい。#3 は別コミットなので、そのコミットだけ revert すれば戻る。
## 2026-11-03 2次試験ガチャの大当たりに鳥取大学を追加（PR: feat/niji-tottori）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 鳥取大学 前期対策を3回分追加（英語を課す全学部の共通問題） | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_tottori_en_{1,2,3}.pdf`・thumbs・previews・`src/data/gachaPreviews.generated.ts` |
| 2 | ピックアップの説明文 | 収録大学に鳥取大学を追加 | `src/battle/core/gachaPools.ts`・`nijiMockPrints.ts`（`NIJI_DISCLAIMER` は自動で鳥取大学を含む） |

**戻し方**：`nijiMockPrints.ts` の `tottori` の行（`NIJI_UNIVERSITIES` の1行・ヘルパー1行・台帳3行）を消し、`gachaPools.ts` の lrNote・`build-previews.py` の正規表現・`tests/nijiGacha.test.ts` の件数（63→60）を元に戻す。PDF・画像は消してよい。

---

## 2026-11-02 2次試験ガチャの大当たりに四国の大学（香川・徳島・愛媛・高知）を追加（PR: feat/niji-shikoku）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題を27冊追加。香川大学・徳島大学（全学部共通）各3回、愛媛大学（法文学部・工学部〈文理型〉／教育学部／医学部医学科 総合問題）各3回、高知大学（人文社会科学部 人文科学コース／同 国際社会コース／教育学部／医学部医学科）各3回。ラベルに学部・コース名を出す | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_{kagawa,tokushima,ehimeh,ehimee,ehimem,kochij,kochik,kochie,kochim}_en_{1,2,3}.pdf`・thumbs・previews・`src/data/gachaPreviews.generated.ts` |
| 2 | ピックアップの説明文 | 収録大学に4大学を追加 | `src/battle/core/gachaPools.ts`・`nijiMockPrints.ts`（`NIJI_DISCLAIMER` は自動で4大学を含む） |

**戻し方**：`nijiMockPrints.ts` の四国9系統の行（`NIJI_UNIVERSITIES` の9行・ヘルパー9行・台帳27行）を消し、`gachaPools.ts` の lrNote と `build-previews.py` の正規表現、`tests/nijiGacha.test.ts` の件数（48→21）を元に戻す。PDF・画像は消してよい。

---

## 2026-11-03 TOEIC Part 6・7 のスマホ：「文書」と「設問・選択肢」を切り替えて見る（PR: feat/toeic-mobile-view-switch）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | Part 6・7 の演習画面（1024px 未満） | 時間ガイドの下に **「文書」／「設問・選択肢」の切り替えボタン**（2つ並び・高さ48px）。押した方だけを表示する。文書ボタンの添え書きは Part 6「空所 4つ」・Part 7「1つの文書／2つの文書／3つの文書」、設問ボタンは「未回答 n問」→採点後「n/m問正解」 | `src/components/toeic/ToeicPageQuiz.tsx`・`toeic-page.css`（末尾に段を追加） |
| 2 | 文書の最後 | 「**設問・選択肢へ進む**」のボタン（高さ48px） | 同上 |
| 3 | 切り替えの動き | ページを開いたときは「文書」から。文書と設問で読みかけの位置をそれぞれ覚えておき、戻ると続きから。採点すると結果と解説が見えるよう「設問」に切り替わる。結果の印（問番号）を押すと設問に切り替えてその問題へ移動。次のページでは「文書」に戻る | `ToeicPageQuiz.tsx`（`pane`・`switchPane`・`resetPane`） |
| 4 | 採点後の「文書で根拠を見る」（Part 7）／「文書で空所を見る」（Part 6） | 解説の上の行（正誤・分野の横）にボタン（高さ44px）。押すと文書に切り替えて（スマホ）、**根拠の英文に黄色いマーカー**（段落・吹き出しは語句、見出しの行・表は行ごと）・Part 6 は該当の空所に枠を付け、そこまで動かす。2つ以上の文書のセットは根拠のある文書のタブに自動で切り替え、タブに「根拠」の印。上に「問n の根拠を文書に表示中／解説に戻る／×（マーカーを消す）」の帯。PC でも同じ（2列のまま左の文書にマーカー） | `ToeicPageQuiz.tsx`（`showEvidence`・`evFor`・`docTab`）・`ToeicP7Passage.tsx`（`evidence`・タブの選択を親に移した）・`ToeicP6Passage.tsx`（`focusBlank`）・`toeic-page.css`（末尾に段） |

- PC（1024px 以上）は今までどおり左に文書・右に設問の2列で、切り替えのボタンは出さない（Part 6 の PC 表示はピクセル比較で同じ）。Part 5 の画面は変えていない（ピクセル比較で同じ）。
- 確認した幅：320・360・390・768・1280。文字12px未満・44px未満のボタン・横はみ出しは0件。

- #4 の戻し方：`toeic-page.css` の末尾「採点後『文書で根拠を見る』…」の段を消し、`ToeicPageQuiz.tsx` の `tp-evbtn`・`tp-ev-bar`・`showEvidence` と、`ToeicP7Passage` の `evidence`／`ToeicP6Passage` の `focusBlank` を外す。

**戻し方**：`toeic-page.css` の末尾「Part 6・7 のスマホ：『文書』と『設問・選択肢』を切り替えて…」の段を消し、`ToeicPageQuiz.tsx` の `tp-pane-switch`（切り替えボタン）・`paneNext`（設問へ進む）・`data-pane` を外す（文書の下に設問が続く元の縦並びに戻る）。

---

## 2026-11-02 TOEIC に Part 7（読解）を追加・単元選択のタブに Part 7（PR: feat/toeic-part7）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | 学習カタログの TOEIC カード | 説明「Part 5・Part 6」→「**Part 5・6・7**」（「Part 5・Part 6・Part 7」は 390px で末尾が切れたため短くした）。件数は「Part 5 全15回・Part 6 全15回・Part 7 全15回」 | `src/data/studyCatalog.ts` |
| 2 | TOEIC の単元選択 | タブを3つに（短文穴埋め Part 5／長文穴埋め Part 6／**読解 Part 7**）。Part 7 の説明は「Part 7 読解・1回7セット24問・4択」 | `src/components/ChapterSelection.tsx` |
| 3 | Part 7 の演習画面 | **1ページ＝1セット**（文書1〜3つ＋設問2〜5問、1回7ページ）。スマホ・タブレットは文書が2つ以上ならタブ（文書1／文書2／文書3・高さ44px）で切り替え、PC（1024px 以上）は左に文書を全部・右に設問の2列。見出し行（To / From など）は表、チャットは吹き出し（最初に話した人が左）、注文書・予定表は表、文挿入の位置は [1]〜[4] の札。上の進み具合の印はセットの数（7つ） | `src/components/toeic/ToeicP7Passage.tsx`（新）・`ToeicPageQuiz.tsx`・`toeicPageModel.ts`・`toeic-page.css`（末尾に Part 7 の段） |
| 4 | Part 7 の解説 | Part 5・6 と同じ解説に「**根拠（文書の英文）**」の札を足した（複数文書は（文書n）つき）。手がかりのマーカーは根拠と正解の理由に引く。和訳は「設問：…／根拠：…」 | `ToeicExplanationPanel.tsx`・`toeicPageModel.ts`（`toeicP7ExplanationFor`）・`toeicNote.ts` |
| 5 | Part 7 の時間の目安 | 1問あたり 標準50秒・ゆっくり60秒・速め40秒で、セットの設問の数に比例 | `src/components/toeic/toeicTimeBudget.ts`（`buildToeicP7PageBudgets`） |
| 6 | TOEIC の英文の金額 | 「$100 … $15」のように $ が2つある文で、その間が数式（KaTeX）として組まれて文字が崩れていたのを直した。TOEIC の部品だけ `formatText` に `noMath: true` を渡す（Part 6 の3段落も同じ症状だったので一緒に直る。ほかの教科は変えていない） | `src/utils/textFormatter.tsx`（`noMath` を追加）・`src/components/toeic/*.tsx` |

- 確認した幅：320・360・390・768・1280。文字12px未満・44px未満のボタン・横はみ出しはどの画面も0件（単元選択・チャット・2文書のタブ・3文書・採点後の解説）。
- 変えていない画面（feat/toeic-part6 と凍結した撮影でピクセル比較・52組）：英文法・英語リスニングの問題と結果（16組）・Part 5 の演習（8組）は同じ。Part 6 の演習（8組）は 1280 の2枚で明るさ1〜2の差（文字の描き方の揺れ・目では見分けられない）。英文法・英語リスニングの単元選択は 360 で明るさ12〜18の差が数十画素（同じく描き方の揺れ・並びと文字は同じ）。差が出たのは TOEIC の単元選択（タブが3つ）と学習カタログ（TOEIC カードの説明）だけ。

**戻し方**：
- Part 7 を丸ごと戻す：このPRを revert。
- Part 7 の画面だけ外す：`toeicData.ts` で `toeicPart7Data.parts` を足さない（単元・タブから Part 7 が消える）。`subjects.ts` の章ID の型を `/^tp[56]_\d+$/` に戻す。
- カードの説明だけ戻す：`studyCatalog.ts` の `description` を `'Part 5・Part 6'` に。
- 金額の直しだけ戻す：`src/components/toeic/*.tsx` の `formatText(…, { prose: true, noMath: true })` から `noMath: true` を外す（`textFormatter.tsx` の `noMath` は使われなくなるだけで害はない）。

---

## 2026-11-03 お供（カギノスケ）を追加・ガチャのはずれ（N）を増やした（PR: feat/companion-gacha）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | 新キャラ「カギノスケ」 | 金のカギのお供。画像は1枚（`public/mascots/companion_key.webp`）、色違い6色は CSS の filter | `src/battle/core/tobiraParts.ts`（`COMPANIONS`）・`src/battle/ui/CompanionArt.tsx`（新）・`src/battle/ui/companion.css`（新） |
| 2 | お供の枠 | 装備に「お供」を追加。全員がはじめから金のカギノスケを持っていて連れている（古い記録も同じ）。きせかえで外せる | `growthTypes.ts`・`growthItems.ts`（`DEFAULT_COMPANION`・`equippedCompanion`）・`growth.ts` |
| 3 | ホーム | ステージの右下、とびら君のとなりにお供が立つ（ゆっくり上下。動きを減らす設定では止まる）。押すときせかえへ。ボタンには重ならず、スクロールも出ない（320/375/390/1280 で確認） | `src/components/Home.tsx`・`src/components/home-companion.css`（新） |
| 4 | きせかえ・持ちもの・ガチャの図鑑 | 「お供」の種類を追加（きせかえは先頭） | `BattleProfileTabs.tsx`・`MyCollection.tsx`・`GachaParts.tsx`・`PublicProfileTabs.tsx` |
| 5 | ガチャのはずれ（N） | 共通テストガチャの N を 40 → 68 種（色違いのアクセ・フレーム25種＋カギノスケ3色）。R に2色、SR に1色。**レア度ごとの確率（LR1%・UR3%・SR6%・R16%・N74%）は変えていない**。2次試験ガチャは変えていない | `growthItems.ts` |

**戻し方**：
- 丸ごと戻す：このPRを revert。
- ホームの表示だけ消す：`Home.tsx` の `.home-companion` のボタンと `home-companion.css` の import を消す。
- はずれだけ戻す：`growthItems.ts` の「2026-11-03 はずれ（N）追加」の25行を消す。

---

## 2026-11-01 TOEIC に Part 6（長文穴埋め）を追加・単元選択に Part 5／Part 6 のタブ（PR: feat/toeic-part6）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | TOEIC の名前 | 教科の表示名「TOEIC Part 5」→「TOEIC」（学習カタログの入口は「Part 5・Part 6」、件数は「Part 5 全15回・Part 6 全15回」） | `src/data/subjects.ts`・`src/data/studyCatalog.ts` |
| 2 | TOEIC の単元選択 | Part が2つになったので、上に **Part 5（短文穴埋め）／Part 6（長文穴埋め）のタブ**。見出しの下の説明はタブに合わせて切り替え。英文法・英語リスニングの単元選択は変えていない（ピクセル比較で同じ） | `src/components/ChapterSelection.tsx` |
| 3 | Part 6 の演習画面 | **1ページ＝文書1つ＋その4問**（1回4ページ）。文書は上（PC は左に追従・右に問題の2列）、空所 (1)〜(4) に選んだ答えが入り、採点後は正誤の色。問題カードは空所のある文だけを出す。採点後の結果の印は4問なので4列 | `src/components/toeic/ToeicP6Passage.tsx`（新）・`ToeicPageQuiz.tsx`・`toeicPageModel.ts`・`toeic-page.css`（末尾に Part 6 の段） |
| 4 | Part 6 の解説 | Part 5 と同じ解説（着眼点・正解の理由・ポイント・選択肢・TOEICでのコツ・和訳・重要語句・手がかりのマーカー）。文脈は空所のある段落 | `toeicPageModel.ts`（`toeicP6ExplanationFor`）・`src/data/toeic/toeicPart6Kit.ts` |

- Part 5 の演習画面・英文法・英語リスニングの画面は変えていない（凍結した撮影でピクセル比較：文法/リスニング 16/16、Part 5 演習 8/8、英文法・英語リスニングの単元選択 10/10 が同じ）。

**戻し方**：
- Part 6 を丸ごと戻す：このPRを revert。
- 名前とタブだけ戻す：`subjects.ts` の `label`／`theme.label` を `'TOEIC Part 5'` に、`ChapterSelection.tsx` の `toeicTabs` を `false` に（タブが消え、Part 5 だけの見た目に戻る。Part 6 の回は選べなくなる）。
- Part 6 の画面だけ外す：`toeicPageModel.ts` の `isToeicPageChapter` から `tp6_1` を外し、`toeicData.ts` で `toeicPart6Data.parts` を足さない。

---

## 2026-10-31 ご指摘E1〜E12：ガチャ演出・ピックアップ切替・フレンド申請・公開マイページ・英文法/リスニング復習・書き込み削減・音読PDF・英文解釈・解き方テクニック（PR: fix/revision-e）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| E1 | ガチャの演出 | 2本のゲージでSRが分かってしまう → 5段のメーター＋「じらし」の間（全体2秒以上）。上のレア度ほど長く光る | `gachaRevealSteps.ts`・`GachaReveal.tsx`・`gacha.css` |
| E2 | ガチャのピックアップ枠 | LRなどの目玉を、フェードアウト → 次の目玉をフェードインで順に切り替え。下に点（どれを表示中か） | `gacha/GachaPoolCarousel.tsx`・`gacha.css` |
| E3 | 設定のフレンド申請 | ランキングと同じ詳しい行（アバター・レベル・称号など）＋「プロフィール」ボタン | `FriendPanel.tsx` |
| E4 | ランキングから開くプロフィール | 簡略版をやめ、マイページと同じ部品（レベル・目標・今日/今週/4週間/累計・7日の棒）。カレンダーは今日で終わるように | `features/profile/PublicProfileView.tsx`・`PublicProfileTabs.tsx`・`public-profile.css`・`utils/publicProfileCore.ts` |
| E5/E6 | 英文法の1問だけの回／リスニング「間違えた問題だけ解き直す」 | 問題文・図・音源ボタンが出なかった（小問1つの回が1問ずつ表示の扱いにならず、何も描かれなかった）→ 小問1つでも1問ずつ表示。解き直しで音源も残す小問に絞る | `utils/listeningSteps.ts`・`utils/reviewFocus.ts` |
| E7 | ふくしゅうノート | 「対応する問題が見つけられませんでした」→ ID → 同じ章の小問 → 問題文で探す。それでも無い（作り直しで消えた問題）なら、ノートから外すか確認 | `utils/reviewTarget.ts`・`hooks/useQuizLaunch.ts`・`StudyHub.tsx` |
| E8 | 書き込み回数 | 見た目は変えず、誰も読んでいないオンライン表示の定期書き込みを停止・同期の間隔を広げた | `utils/friendPresence.ts`・`userDataSync.ts`・`studySync.ts`・`publicStudyProfile.ts` |
| E9 | 英文法の音声 | 画面は変更なし。音源が届いた問題だけ音声に合わせた表示になる下準備（名簿 `grammarAudioManifest.ts`。いまは空＝今までどおり音声合成） | `data/grammarAudioManifest.ts`（新規）・`data/englishGrammarKit.ts`・`scripts/readalong/dump_tracks.ts` |
| E10 | 英文解釈の和訳 | 段落まるごとの全訳 → 英文→和訳→英文→和訳 の1文ずつ。入試頻出の構文（not A but B・so ~ that・非制限用法など）に札と読み方。根拠の文は黄色 | `utils/readingAlign.ts`（新規）・`ReadingQuiz.tsx`・`foundation.css` |
| E11 | リスニングの回の一覧 | 第1回の上に、青系の「読み方・解き方のテクニック」（開閉式。どこを見る／先読み／できる人がやっていること／よくある悩み） | `data/listeningTechniques.ts`（新規）・`ListeningTechniqueCard.tsx`（新規）・`ChapterSelection.tsx`・`unit-select.css` |
| E12 | 英文解釈の重要表現 | 単語帳にある表現（84件）に、単語帳と同じ番号の札（例「熟語6割 No.693」）を添える。語の並びが完全に同じものだけ | `data/reading/vocabLink.ts`（新規）・`data/reading/vocabLinks.generated.ts`（新規）・`scripts/reading/match_vocab.py`（新規）・`ReadingQuiz.tsx`・`foundation.css` |
| E13 | マイページの7日の棒グラフ | 一番長い日の ♦ が上の時間（1時間39分など）と重なっていた → 棒に重ねず、時間の数字のすぐ下に置く（♦ の場所は全部の日で同じだけ空けるので、棒の高さの比べ方は変わらない） | `features/studylog/studylog.css` |

**戻し方**：E1〜E12 はそれぞれ別コミット（E5/E6 は1コミット）なので、その1コミットを revert すれば戻る。firestore.rules の変更はなし（再デプロイ不要）。

---

## 2026-10-31 2次試験ガチャの大当たりに和歌山大学・岡山大学・広島大学を追加（PR: feat/niji-wakayama-okayama-hiroshima）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 和歌山大学・岡山大学・広島大学 前期対策を各3回、計9冊追加（3大学とも全学部共通の問題なので学部別の出し分けなし） | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_{wakayama,okayama,hiroshima}_en_{1,2,3}.pdf`・thumbs・previews・`src/data/gachaPreviews.generated.ts` |
| 2 | ピックアップの説明文 | 収録大学に3大学を追加 | `src/battle/core/gachaPools.ts`・`nijiMockPrints.ts`（`NIJI_DISCLAIMER` は自動で3大学を含む） |

**戻し方**：`nijiMockPrints.ts` の `wakayama`/`okayama`/`hiroshima` の行（`NIJI_UNIVERSITIES` の3行・ヘルパー3行・台帳9行）を消し、`gachaPools.ts` の lrNote と `build-previews.py` の正規表現を元に戻す。PDF・画像は消してよい。

---

## 2026-10-30 2次試験ガチャの大当たりに大阪公立大学（A・Bグループ）を追加（PR: feat/niji-osaka）

| # | どこ | 変更 | ファイル |
|---|---|---|---|
| 1 | 2次試験ガチャの LR | 国公立2次 英語 予想問題 大阪公立大学 前期対策を追加。第3問（和文英訳）が学部・学域で2系統に分かれるため、Aグループ用（文・法・経済・商・獣医・医学科・生活科学）・Bグループ用（現代システム科学域・理・工・農・リハビリ・看護）を各3回、計6冊。ラベルにグループ名を出す | `src/data/nijiMockPrints.ts`・`public/prints/print_lr_niji_omu{a,b}_en_{1,2,3}.pdf`・thumbs・previews |
| 2 | ピックアップの説明文 | 収録大学に大阪公立大学を追加（同じ大学名は1回だけ表示） | `src/battle/core/gachaPools.ts`・`nijiMockPrints.ts`（`NIJI_DISCLAIMER`） |

**戻し方**：`nijiMockPrints.ts` の `omua`/`omub` の行と `NIJI_UNIVERSITIES` の2行を消し、`gachaPools.ts` の lrNote を元に戻す。PDF・画像は消してよい。
---

## 2026-10-30 ご指摘D1〜D11：結果画面の作り直し・英文法の回の選び方・カレンダー・公開マイページ・ホーム背景ガチャ・季節・コイン演出（PR: fix/revision-d）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| D1 | 英文法の単元カード | 「続きから／最初から／回を選ぶ」を整理。次にやる回が一目で分かる回の一覧（`.grammar-rounds`） | `UnitCard.tsx`・`ChapterSelection.tsx`・`unit-select.css` |
| D2 | 結果画面 | 切れていたトビラを横並びに。次の回へ／単元選択／ホーム／ご意見を外し、正答率の輪・前回・最高・目標・回ごとの棒グラフを動きつきで表示。「詳しい解説を見る」1つで詳細へ。詳細の下に 次の回へ／単元選択に戻る／ホームに戻る | `explanation/ResultInsight.tsx`（新規）・`result-insight.css`（新規）・`ResultSummary.tsx`・`Explanation.tsx`・`BottomBars.tsx`・`step-explanation.css` |
| D3 | カレンダー | マス・棒グラフ・教材の行を詰めて、全部の教科が見えるように（押せる大きさは残す） | `studylog.css` |
| D4 | 使い方 | 「対戦ロビーへ」「さっそく始める」を削除 | `Intro.tsx`・`intro.css`・`App.tsx` |
| D5 | 学びの扉／ふくしゅう | 学びの扉ではバナー広告を出さない。ふくしゅうの「今日なおした」帯を削除 | `utils/adSuppress.ts`（新規）・`PhilosophyPage.tsx`・`ads/adConfig.ts`・`StudyHub.tsx`・`review-record.css` |
| D6 | 公開プロフィール | 公開中は マイページ・カレンダー・きせかえ・称号・マイPDF の5タブを他の人も見られる | `features/profile/PublicProfileTabs.tsx`（新規）・`PublicProfileView.tsx`・`public-profile.css`・`utils/publicProfileCore.ts`・`publicStudyProfile.ts`・`firestore.rules` |
| D7 | ホームの背景 | 宇宙だけ → ガチャで「ホーム背景」8種（朝焼け・森・海・夜桜・図書館・おかしの国・オーロラ・ネオン）。きせかえ・持ち物で付け外し、外すと宇宙 | `battle/core/growthItems.ts`・`growth.ts`・`growthTypes.ts`・`tobiraParts.ts`・`Home.tsx`・`GachaParts.tsx`・`MyCollection.tsx`・`BattleProfileTabs.tsx`・`styles/home-stage.css`（新規）・`styles/world.css`（星と文字の色を変数で受ける） |
| D8 | マイページのグラフ | 今日〜累計が0から数え上がる・7日の棒が順に伸びる・一番長い日に印・教材の行が順に出る（動きを減らす設定／軽量モードでは止まる） | `MyStudyCard.tsx`・`studylog.css` |
| D9 | ホームに降るもの | 季節で切り替え（春＝桜・夏＝若葉・秋＝紅葉・冬＝雪） | `SakuraPetals.tsx`・`styles/surfaces.css` |
| D10 | マナコイン | 増えたらどの画面でも「＋N マナコイン」の演出（10枚以上は光の輪とコインがはじける） | `CoinCelebration.tsx`（新規）・`coin-celebration.css`（新規）・`battle/data/growthStore.ts`・`App.tsx` |
| D11 | マイページの表 | 自分で記録したマスを押すと直す・消す（カレンダーと同じ）。アプリで計った時間は押せない | `MyStudyCard.tsx`・`studylog.css` |

**戻し方**：D1〜D11 はそれぞれ別コミット（D7 は背景とグラフの2コミット）なので、その1コミットを revert すれば戻る。D6 を戻すときは `firestore.rules` も戻して再デプロイ。

---

## 2026-10-29 2次試験ガチャを追加・ガチャは左右スワイプで切りかえ（PR: feat/niji-gacha）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| 1 | ガチャの種類 | 「共通テストガチャ」に加えて「2次試験ガチャ」を追加。上のタブ（共通テスト／2次試験）か、目玉の帯を**左右にスワイプ**して切りかえ（上下スクロールはしない）。下の点と「左右にスワイプで切りかえ」で今どちらかを表示。←→キーでも切りかえ。最後に見ていた方を覚える（`mntb:gachaPool`） | `src/components/gacha/GachaPoolCarousel.tsx`（新）・`GachaRoom.tsx`・`gacha.css` |
| 2 | 2次試験ガチャの中身 | 大当たり（LR）＝国公立2次 英語 予想問題 名古屋大学 前期対策 第1〜3回（問題＋解答・解説 PDF）。ほかは新作12点（はちまき3色・えんぴつオーラ2種・壁紙4種・2次用フレーム3種）＋既存の単語帳・熟語・文法プリントやポーズ・帽子などを使い回し。共通テストガチャの中身と確率は変えていない | `src/battle/core/gachaPools.ts`（新）・`src/data/nijiMockPrints.ts`（新）・`growthItems.ts`・`tobiraParts.ts`・`TobiraAccessories.tsx`・`arenaEconomy.ts`・`growthStore.ts` |
| 3 | 色 | 2次試験ガチャは紺、共通テストは今までの金色 | `gacha.css` |
| 4 | 詳細・ピックアップ・提供割合 | 選んでいるガチャ名を見出しに出し、確率もそのガチャの分を表示。2次の予想問題には「名古屋大学の過去問・公式問題ではありません。予想問題であり、大学とは関係がありません。」を表示 | `GachaItemDetail.tsx`・`GachaPickupModal.tsx`・`GachaCollectionModal.tsx` |
| 5 | 小さい文字 | 帯の中の「提供割合」（11px）を12pxに、サムネの帯ラベル（8px）は題名が横にあるので帯の中では出さない | `gacha.css`（末尾） |

**戻し方**：このPRのコミットを revert すれば元の1種類のガチャに戻る（引いた2次のアイテムは持ちものに残る）。
---

## 2026-10-29 ご指摘C7〜C14：英文法の回の終わり方・2列の選択肢・解くカギ/大問の流れを外す・セットで覚える・章の称号・お知らせ（PR: feat/grammar-c7-c14、#132 を取り込み済み）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| C7 | 英文法の回の終わり | #132 の結果画面（次の回へ／単元選択に戻る／ホームに戻る・詳しい結果は控えめ）を採用。回の一覧に「回を選んで始める」見出し、「第N回」が二重にならないように | `ChapterSelection.tsx`・`unit-select.css` |
| C8 | 選択肢 | 4択でどれも16文字以下なら2列×2。英文法・TOEIC の選択肢を問題文と同じ英文の書体（prose）に | `MultipleChoiceControl.tsx`・`hooks/useQuestionDerived.ts` |
| C9 | 英文法の解説 | 問題にできなかった仲間の表現を【セットで覚える】（太字・紫）で1行。解説で触れていないものだけ | `data/grammarMemorizeSets.ts`・`data/englishGrammarKit.ts`・`utils/listeningExplanation.ts` |
| C10 | 英文法・TOEIC の解説 | 「解くカギ」の一覧と英文の番号を外す（黄色いマーカーは残す） | `utils/listeningExplanation.ts`・`data/listeningPostProcess.ts`・`englishGrammarData.ts`・`toeicPart5Data.ts` |
| C11 | 解説の右側 | 「大問全体の流れ・共通ポイント」を出さない（`SharedExplanation.tsx` を削除） | `explanation/ExplanationAnswerItem.tsx` |
| C12 | 章の称号 | 英文法の章を全部の回で満点 →「○○マスター」を画面全体のお祝いで渡す。その場で称号をつけられる | `battle/core/chapterTitles.ts`・`growthBadges.ts`・`growthStore.ts`・`utils/chapterTitleAward.ts`・`ChapterTitleCelebration.tsx` |
| C13 | 起動 | 「学ぶ入口を、もっと快適に。」のお知らせ画面を削除（はじめる → ホーム） | `LaunchScreen.tsx`・`launch-screen.css` |
| C14 | お知らせ | 各お知らせに「✓ 反映しました」。C7〜C13 をお知らせに追加 | `UpdateNoticeModal.tsx`・`data/updateNotices.ts` |
| ほか | ガチャの目玉の枠の光 | box-shadow のアニメ → ::after の opacity（見た目同じ・軽い） | `gacha.css` |

**戻し方**：C7〜C14 はそれぞれ別コミットなので、その1コミットを revert すれば戻る。C11 を戻すときは `SharedExplanation.tsx` も戻る。

---

## 2026-10-29 ご指摘C1〜C7：アイテム詳細の拡大・マイPDFの保存・設定を短く・公開の赤い印・カレンダーの「何を何分」・ミッションの←・英文法の回の終わり（PR: fix/mypage-c）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| C1 | マイPDFの詳細 | 消えていた「保存する」を詳細の窓に戻した（音声つきは再生ボタンも） | `src/components/MyCollection.tsx` |
| C2 | アイテムの詳細 | 上に大きな絵（きせかえ＝拡大した姿・PDF＝表紙ページ）、レア度/種類/状態のチップ、名前と短い説明 | `MyCollection.tsx`・`growth-hub.css` |
| C3 | 設定 | 空の列を削除、「通知・記録」を1枚に、「切り替え／ログアウト」を横並び、余白を詰め行は44px、560px以上は2列。見出し「その他・データ」→「安全・データ」 | `src/components/ProfileModal.tsx`・`profile-settings.css`・`legalText.ts`・`docs/APP_STORE.md`・`docs/app_review/BLOCK_FEATURE_FOR_APPLE.md` |
| C4 | マイページの「編集」の赤い点 | サーバーに保存された公開状態を見て、非公開のときだけ出す。編集画面の「プロフィールを公開」の行にも赤い印と「いまは非公開です」 | `src/features/studylog/MyStudyCard.tsx`・`src/components/MyProfileCard.tsx`・`growth-hub.css` |
| C5 | カレンダーの下 | マイページと同じ「教材ごとの色の棒」＋「教材×選んだ日」の何分の表。自分の記録のマスは押すと直せる。改訂前の記録リストは削除 | `src/features/studylog/CalendarTab.tsx`・`manualLogCore.ts`・`studylog.css` |
| C6 | きょうのミッション | 上に ←（ホームのミッション・ガチャの「コインをためる」から来ても戻れる）。「マナラッシュ／対戦／復習でミッションを進める」と下のもどるを削除 | `src/battle/ui/BattleMissions.tsx`・`growth-hub.css` |
| C7 | 英文法の演習 | 5問（1回）終わると結果のまとめに「次の回へ（第N回）」「単元選択に戻る」「ホームに戻る」をはっきり出す（「詳しい結果を確認する」は下に控えめに）。一覧から選んだ回もその回だけで終わる。「続きから」は前にやっていた回のNo.1から。一覧は「第N回 …」と「達成」の印 | `src/components/explanation/ResultSummary.tsx`・`Explanation.tsx`・`step-explanation.css`・`ChapterSelection.tsx`・`unit-select.css` |

**戻し方**：C6・C1/C2/C4・C5・C3・C7 は別コミットなので、その1コミットを revert すれば戻る。

---

## 2026-10-29 ご指摘B1〜B10：ミッション単独画面・プロフィール1画面・称号/持ちものタイル・カレンダーで7日比較・対戦レート ほか（PR: fix/mypage-b10）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| B1 | ミッション | それだけの画面に（マイページの見出し・5つのタブを出さない）。もどるは来た画面へ（ガチャから来たらガチャ） | `src/components/GrowthHub.tsx`・`src/App.tsx`・`growth-hub.css` |
| B2 | マイページのカード | 「連続・解いた大問・バッジ・対戦」の行を削除、上を詰めて教材の表を広く | `src/features/studylog/MyStudyCard.tsx`・`studylog.css` |
| B3 | プロフィールを編集 | 1画面に。項目名を枠の中に出して枠を大きく（56px）、連続/学習時間/バッジ（重複）を削除、公開と保存を下にそろえた。非公開ならマイページの「編集」に赤い点 | `src/components/MyProfileCard.tsx`・`MyStudyCard.tsx`・`growth-hub.css` |
| B4 | 称号・もっているもの・マイPDF・ショップ | 小さなタイルの一覧に（押すと詳細の窓・装備/保存/購入は窓の中）。種類はアプリ風のチップ、所有状況は3つの切替（ネイティブの select をやめた）。称号は達成を色と「達成」の印でひと目で、つけている称号は太い枠 | `src/components/MyCollection.tsx`・`src/battle/ui/BattleProfileTabs.tsx`・`growth-hub.css` |
| B5 | ガチャの目玉 | 光の帯・キラキラ・枠の光・絵がふわっと動く。下の余白にとびら君のひとこと（動きを減らす設定では止める） | `src/components/GachaRoom.tsx`・`gacha.css` |
| B5 | とびらバトル／ランキングの切替 | ガチャの「装飾ガチャ／ショップ」と同じ形の共通部品にして、両画面で同じ位置・同じ並び（押されている方だけ変わる）。ランキング上の ← を削除 | `src/components/BattleRankSwitch.tsx`（新）・`battle-rank-switch.css`（新）・`Leaderboard.tsx`・`src/battle/ui/BattleHome.tsx` |
| B6 | フレンド戦のレート | 結果画面からすぐ「部屋に戻る」を押すと、相手の申告を待つ処理が消えてレートが動かなかった。画面を閉じても裏で最大2分待って反映する | `src/battle/data/pendingRating.ts`（新）・`src/battle/hooks/useBattlePostMatch.ts` |
| B7 | 全国対戦のボット戦 | レートが動く（サーバー関数 ghostMatch：1試合1回・1日30試合まで・K=16）。強さの幅を ±90 → ±320 に（近い相手が多い）。答える間を人間らしく（即答・長考・考えるテンポ） | `src/battle/core/aiOpponent.ts`・`src/battle/data/ghostRating.ts`（新）・`BattleAiRoomScreen.tsx`・`functions/index.mjs`・`functions/core.mjs`・`firestore.rules` |
| B8 | カレンダー | 日付を押すと黒くなり、すぐ下のグラフに加わる（最大7日・もう一度押すと外す）。教科色の積み上げ棒＋合計・平均・最長 | `src/features/studylog/CalendarTab.tsx`・`studylog.css` |
| B9 | タブ名 | 「記録」→「カレンダー」。5つのタブにアイコン | `src/components/GrowthHub.tsx`・`growth-hub.css` |
| B10 | 7日のグラフ | 左右の矢印で前の週へ（最大12週前・前の週は日付と合計） | `MyStudyCard.tsx`・`studylog.css` |

**戻し方**：B1・B2/B10・B3・B8/B9・B5（切替）・B5（ガチャ）・B6/B7・B4 は別コミットなので、その1コミットを revert すれば戻る。
**B7 の反映**：サーバー関数とルールの反映（`firebase deploy --only functions:ghostMatch,firestore:rules`）が要る。反映前はボット戦の結果に「レートに反映されませんでした」と出るだけ（対戦はできる）。

---

## 2026-10-28 TOEIC Part 5 の演習を「1ページ6問・マーク式」に・回の一覧の内訳行を外す（PR: feat/toeic-part5）

| 何を | どう変えた | ファイル |
|---|---|---|
| 回の一覧 | 各「第N回演習」カードの「語彙10・品詞6・文法14」の行を出さない。達成・満点の表示、上の説明・注意書きはそのまま。データの分野ラベルと結果画面の分野別正答率は変えていない | `ChapterSelection.tsx`（`!isToeic`） |
| 演習画面 | 1問ずつ → **1ページ6問（30問＝5ページ）**。問題番号（太字）・英文・(A)〜(D) を2×2で並べ、長い選択肢（18文字超）の問題だけ1列。幅1024px以上は2列×3問。「問題文」の枠・「たたむ」「全画面で読む」は出さない | 新規 `src/components/toeic/ToeicPageQuiz.tsx`・`toeic-page.css`・`toeicPageModel.ts`（`QUESTIONS_PER_PAGE`） |
| 選び方 | 選択肢の頭の丸（マーク）を塗る。丸でも文字でも押せる（44px以上）。もう一度押すと外れる。PC は A〜D／1〜4 で選択、↑↓で問題を移動。ラジオボタンとして読み上げ | 同上 |
| 採点 | 「解答と解説を見る」（1問ごと）→「**このページを採点する**」。未回答があれば確認。採点後は○/×と文言、各問の下に解説（正解の理由・他の選択肢・和訳・重要語句）を開閉。採点後は答えを変えられない。点数の演出はページごとに1回 | 同上（採点・記録・XP・結果画面は既存の関数をそのまま使う） |
| 上と下の帯 | 上：戻る・演習・ページ位置（2/5）・回答済み（12/30）・残り時間（10分）。下：前のページ・未回答数・採点する／次のページ／結果を見る | 同上 |
| 中断と再開 | ページ位置・選んだ答え・採点済みのページを復元（保存先は今までと同じキー）。TOEIC だけ、途中で戻っても採点前の答えを消さない | 同上 |
| ご指摘5点（同日） | ①開いた直後は「未回答」の印もオレンジの左線も出さない（中立の灰色）。印は採点ボタンを押したあとだけ未回答の問に出す。答えた問は左線を紺に ②番号を小さな丸にして英文の先頭へ（右のバッジも外し、問題文の幅を広げた。390px で6問中5問が2行） ③空所 ______ を太い下線の枠にし、選んだ語を空所に入れて見せる（採点後は正解=緑・誤り=赤の取り消し線） ④上の帯を「📄 1/5ページ」「☑ 0/30問」とアイコン＋単位で区別 ⑤選んだ選択肢は丸を塗る＋行全体を淡い紺で塗る＋紺の枠＋チェック印（色だけに頼らない） | `ToeicPageQuiz.tsx`、`toeic-page.css` |
| ご指摘3点（同日） | ①採点後に長い選択肢が「hav/e/rec/eiv/ed」と1文字ずつ折れて縦に伸びた → 単語の途中では折らない（`overflow-wrap: break-word`）、「正解」「あなたの答え」は選択肢の横でなく下の行へ ②回の一覧（単元選択）は見出しを「TOEIC」だけにし、「1章 Part 5」のタブ1枚と「TOEIC Part 5 短文穴埋め」の小見出しを出さない ③採点後、一覧の上に「このページの正解 3/6問」、下の帯に「正解 3/6問」を出す（全問正解なら緑） | `ToeicPageQuiz.tsx`、`toeic-page.css`、`ChapterSelection.tsx`（`isToeic` の分岐3か所） |
| 確認・満点表示を外す（10/29） | ①「このページを採点する」を押したとき、未回答があっても「未回答が◯問あります。採点しますか？」の確認を出さずに採点する（未回答は不正解として数えるのは同じ） ②回の一覧で TOEIC だけ「満点 0/3」を出さない（達成の表示・リスニングは同じ） | `ToeicPageQuiz.tsx`（`confirmAction` の1行）、`ChapterSelection.tsx`（`tried && !isToeic`） |
| 採点後の解説を英文法と同じ水準に（10/29） | ①解説の見出しを役割ごとの札に（正解の理由＝紺・いちばん目立つ／着眼点 #2F7C74／ポイント #B0464F／選択肢 #5A6573／TOEICでのコツ #1F5FA8＝英文法と同じ色。アイコン＋文言つき） ②各問に正誤・分野タグ・「ノートに保存」（1問ずつ、同じ問題は1件だけ） ③「正解」「あなたの答え」を英文法と同じ「あなた・正解」バッジに ④ページ上部に結果の帯（このページ n/6問正解・6問の ○× を押すとその問題へ・分野別）。下の帯の「正解 n/6問」は外した ⑤誤答・未回答の解説は最初から開く、正解は閉じる。解説の先頭に問題文を再掲 ⑥PC は採点後だけ1列（右列の下の空白をなくす）。入れ子の枠を減らした ⑦時間の線を 2px の紺に。目安を過ぎても赤・点滅は出さず灰色で「目安を過ぎました」（続けて解ける仕様はそのまま） ⑧手がかりの黄色いマーカー（データがある問題だけ） | `ToeicPageQuiz.tsx`、新規 `ToeicExplanationPanel.tsx`・`ToeicTimer.tsx`・`toeicNote.ts`、`toeic-page.css`。英文法・リスニングの部品（`QuizTimerBar`・`SubQuestionCard` など）は変えていない |

リスニング・英文法の演習画面と共有部品（`ProblemPane`・`AnswerPane`・`MultipleChoiceControl`・`QuizHeader`）は変えていない。`Quiz.tsx` は入口で TOEIC のときだけ専用画面に渡す分岐を足しただけ（本体は `QuizBody` に名前を変えただけで中身は同じ）。
**戻し方**：`Quiz.tsx` の `Quiz` を元の1関数に戻す（`isToeicPageChapter` の分岐と2行の import を消し、`QuizBody` を `export function Quiz` に戻す）。一覧の内訳行は `ChapterSelection.tsx` の `&& !isToeic` を2か所消す。解説の札・結果の帯・時間の表示は、`ToeicPageQuiz.tsx` を `git revert` で1つ前に戻す（新規3ファイルは読まれなくなる）。タブ・小見出しは `ChapterSelection.tsx` の `!isToeic &&` と `isToeic ? 'TOEIC'`・`aria-label` の分岐を消す。

## 2026-10-28 TOEIC Part 5（短文穴埋め・全15回×30問）を追加（PR: feat/toeic-part5）

| 何を | どう変えた | ファイル |
|---|---|---|
| 演習する（英語） | とびら君の吹き出し「今日はどれからやる？」の右に **TOEIC** の小さな入口ボタン（NEW）を置いた。下のカードの列（リスニング〜英単語帳）は動かしていない。高さ600px以下ではとびら君を隠し、ボタンだけ右に残す | `StudyCatalog.tsx`、`study-catalog.css`（`.sc-buddy-row`・`.sc-spot`）、`studyCatalog.ts`（`section: 'spotlight'`） |
| TOEIC の回の一覧 | リスニングと同じ「第N回演習」のカード（進み具合・正答率・満点3回で達成）。上に商標の注意書き | `ChapterSelection.tsx`（`isToeic`・`data-toeic-disclaimer`） |
| 出題・解説 | 英文法と同じ1問ずつ。音声の部品は出ない。選択肢は (A)〜(D) | 既存の `Quiz` をそのまま使う |
| 解説の選択肢（全教科） | 選択肢が (A)〜(D) で始まるときは丸数字を付けない（「①(A)」の二重を防ぐ）。丸数字なしの既存教科は今までどおり | `src/utils/questionDisplay.ts` |
| 結果画面の弱点 | 小問に `skill`（分野）があるときは分野ごとにまとめる。無い教科は今までどおり | `explanationLogic.ts` |

ホーム画面・ストア掲載物は変えていない。
**戻し方**：`studyCatalog.ts` の `english_toeic` の行を消せば入口ボタンが消える（`.sc-buddy-row` だけ残っても見た目は元と同じ）。教科ごと消すなら `subjects.ts` の `toeic_part5`・`allChapters.ts`・`gen-chapter-index.mts` の該当行と `src/data/toeic/` を消して `npx tsx scripts/gen-chapter-index.mts`。

---

## 2026-10-28 ご指摘10点：マイページ＝今日の勉強記録・記録はカレンダーだけ・ガチャをモンスト風に ほか（PR: fix/mypage-gacha-10）

| # | 何を | どう変えた | ファイル |
|---|---|---|---|
| A1 | マイページの記録 | 「マイページ」タブ＝今日の勉強記録（今日・今週・今月・累計、7日の棒グラフ、教材ごとの7日の表＝スタディプラスの表記を参考）。「記録」タブはカレンダーだけ（日付を押すとその日の記録）。集計・教材・フレンドのタブと「＋記録」ボタンは撤去（記録を書くのはマイページの「学習を記録」1か所） | `src/features/studylog/MyStudyCard.tsx`・`CalendarTab.tsx`・`StudyLogPage.tsx`・`manualLogCore.ts`（weekByMaterial）・`studylog.css`、`SummaryTab.tsx`/`MaterialsTab.tsx` は削除 |
| A2 | きせかえタブの青い枠 | 「マナクランの集計サーバー…」の文言を出さない（プレゼントは届いたときだけ表示） | `src/components/MyCollection.tsx` |
| A3 | とびら君・Lv・コインのカード | 別カードをやめ、A1のカードの上段にまとめた | `src/components/GrowthHub.tsx`・`MyStudyCard.tsx` |
| A4 | 設定の「対戦で相手に見えるカード」 | 削除 | `src/components/ProfileModal.tsx` |
| A5 | 通知が鳴らない | iOS は予約に音（notify_chime.wav）を付ける、Android は重要度「高」の専用チャンネル（res/raw/notify_chime.wav）、Web はチャイムを鳴らす。設定に「テスト通知を送る」 | `src/utils/studyRemindersRuntime.ts`・`ReminderSettings.tsx`・`capacitor.config.ts`・`public/notify_chime.wav`・`android/app/src/main/res/raw/notify_chime.wav` |
| A6 | とびらバトル／ランキングの切替 | 両画面とも 左＝とびらバトル・右＝ランキング に固定 | `src/components/Leaderboard.tsx`・`src/battle/ui/BattleHome.tsx` |
| A7 | ランキングの「…」 | 「詳細」ボタンに。窓は ①プロフィールを見る ②運営に通報する ③ブロックする の3段、見出しに名前を出さない | `src/features/safety/UserSafetyMenu.tsx`・`Leaderboard.tsx`・`src/styles/game-extras.css` |
| A8 | セリフ・志望校・夢 | ホームの吹き出しを装飾より手前・不透明に。ランキングの志望校・志は2行まで表示 | `src/styles/world.css`・`src/components/ranking.css` |
| A9 | 称号タブの← | 削除（ほかのタブとそろえる） | `src/battle/ui/BattleProfile.tsx` |
| A10 | ガチャ画面 | モンスト風：週がわりの目玉バナー＋今週のピックアップ5つ（LR2・UR3を週ごとに入れ替え）。絵を押すと「アイテムの詳細」（中身の一部・試し聞き）。ピックアップ一覧・提供割合・コインをためるは小さいボタン。動画で1回・1回・10＋1連はそのまま。セット収集・かけら交換はショップの「種類」へ（ボタンは増やさない） | `src/components/GachaRoom.tsx`・`gacha/GachaItemDetail.tsx`（新）・`gacha/GachaSetsPanel.tsx`（旧 GachaSetsModal）・`MyCollection.tsx`・`gacha.css` |

**戻し方**：各項目は別コミット（A1/A3・A2/A4・A9・A6・A7・A8・A5・A10）なので、その1コミットを revert すれば戻る。

## 2026-10-28 「記録」の住み分け：ホームは「復習」、記録はマイページだけ（PR: feat/study-community）

| 何を | どう変えた | ファイル |
|---|---|---|
| ホームの横長ボタン | 「復習・記録」→「復習」（小さい字「苦手をなくす」はそのまま） | `Home.tsx` |
| 復習の画面 | 見出し「復習・記録」→「復習」。上の切替「復習ノート／学習記録 3日分」→「復習ノート／解いた問題 3日分」。中身（解きなおし・まちがえた問題だけ）は同じ | `StudyHub.tsx`、`StudyRecord.tsx` |
| マイページ | 「記録」タブ（学習時間・自分で書いた勉強・集計・カレンダー・フレンド）はそのまま。**「記録」という言葉はここだけ** | 変更なし |

住み分け：**ホーム「復習」＝まちがえた問題を解きなおす場所**、**マイページ「記録」＝どれだけ勉強したかを残して見る場所**。見た目・配置・色は変えていない（文字だけ）。
**戻し方**：上の3か所の文字を元に戻す（`tests/recordNaming.test.ts` も消す）。
## 2026-10-28 Web 版の広告の場所を元に戻す・クラス機能を確認用アカウントだけ開く（PR: fix/ad-space-classroom-preview）

| 何を | どう変えた | ファイル |
|---|---|---|
| 下の広告の場所（Web 版） | #114 で Web 版だけ枠（50px）が消え、画面の下が詰まっていた。2026-10-14 の決まり（Web もアプリと同じ場所を空ける・広告を出すのはアプリだけ）に戻した | `src/ads/adConfig.ts`、`AdBannerSlot.tsx`（説明だけ）、`tests/rewarded-ad.test.ts` |
| 演習する（リスニング・英文法・英単語・英熟語・英文解釈・英単語帳） | 上の枠が戻ったことで、広告ありの詰めた形（説明1行／なし）に戻り、375×667・390×844 でも一覧がスクロールせず1画面に入る（CSS は変えていない） | なし（`study-catalog.css` の既存の広告ありブロックがそのまま効く） |
| 設定 › クラス | 公開前（`SOCIAL_FEATURES.classroom` は false のまま）でも、hirokingz0927@gmail.com と mntobira@gmail.com でログインしたときだけ「準備中」を外して中に入れる（教師役の確認用）。ほかの人は今までどおり「準備中」 | `src/config/features.ts`（`CLASSROOM_PREVIEW_EMAILS`）、`ProfileModal.tsx`、`ReasonBox.tsx` |

**戻し方**：広告の場所は `adConfig.ts` の `enabled` の頭に `Capacitor.isNativePlatform() &&` を付ける（Web で枠を消したいだけなら `?no_ads=1`）。クラスは `CLASSROOM_PREVIEW_EMAILS` を空にする。

---

## 2026-10-28 マイページを「自分の学習ページ」に・手動の学習記録・教材・集計・フレンドの記録フィード（PR: feat/study-community）

| 何を | どう変えた | ファイル |
|---|---|---|
| マイページ | 上のタブに「記録」を追加（マイページ／記録／きせかえ／称号／マイPDF）。最初の画面は学習カード（名前・学年・志望校・志、今日／今週／今月／累計、連続日数・解いた大問・バッジ・対戦成績、「学習を記録」「記録・集計を見る」「編集」）。プロフィールの編集は「編集」から別画面（もどるで戻る）。幅360px以下は4つの数字を2×2に | `MyStudyCard.tsx`、`GrowthHub.tsx`、`growth-hub.css`、`studylog.css`（`.mystudy*`） |
| 記録ページ | 「カレンダー／集計／教材／フレンド」の4タブ＋「＋記録」。カレンダーは見るだけ（濃さ4段階・自己申告の日は点）で、下の一覧（スクロール）から日の記録を直す。集計は今日・今週・今月、アプリ計測と自己申告を分けた累計、目標メーター、7日間グラフ、教科別（演習・復習へ） | `StudyLogPage.tsx`、`CalendarTab.tsx`、`SummaryTab.tsx`、`studylog.css`（`.slog-*`） |
| 記録の窓 | 日付・分（15/30/60/90分の札）・教科（3つの札＋他教科）・教材。学習量・コメントは「も書く」で開く。フレンドに共有は既定オフ（ログイン時のみ）。窓の中はスクロールしない | `RecordDialog.tsx` |
| 教材・目標 | 教材の検索・教科で絞る・登録・編集・削除（記録は残る）、目標時間 | `MaterialsTab.tsx`、`MaterialDialogs.tsx` |
| フレンドのフィード | フレンドが共有した記録だけ。リアクションは「ファイト」「いいね」の2つ（チャットなし）。名前から公開プロフィール、…から報告・ブロック | `FriendFeed.tsx` |
| 公開プロフィール | 対戦成績の札と「共有した記録」（最新3件、フレンドのみ） | `PublicProfileView.tsx`、`public-profile.css`、`UserProfileDialog.tsx` |

新しい色は足していない（tokens.css のトークンと既存の #f3d9a4 だけ）。ボタン44px以上・文字12px以上、320×568／375×667／390×844／1280×800 で一覧以外スクロールなし。
**戻し方**：見た目だけ戻すなら `GrowthHub.tsx` の概要を `MyProfileCard` に戻し、「記録」タブを消す。全部戻すならこのPRを `git revert`（共有された記録 `study_posts` はルールを戻すと読めなくなるだけで、端末の記録は残る）。
## 2026-10-27 ガチャに「ピックアップ」（LR・厳選URの中身を少し見る）＋ LR リスニング第1回の音声（PR: feat/kyotsu-mock-lr）

| 何を | どう変えた | ファイル |
|---|---|---|
| ガチャ画面の下のボタン | 「ピックアップ」を追加（セット・提供割合の左）。下のボタンは1行に並べ、文字はボタン内で折り返す（画面の高さは増やさない） | `src/components/GachaRoom.tsx`、`src/components/gacha.css` |
| ピックアップのダイアログ | LR 10種 → 厳選UR 10種の順に並べ、各行の「少し見る」で **2ページ分の上半分だけ**（下はぼかして白く消す）を表示。リスニング第1回は問1の試聴つき | `src/components/gacha/GachaPickupModal.tsx`、`public/prints/previews/`（40枚・計324KB）、`src/data/gachaPreviews.generated.ts`、`scripts/gacha-prints/build-previews.py` |
| マイPDF | LR リスニング第1回を持っている人だけ「音声を聞く（24トラック）」。問題ごとのボタン（44px）で再生・もう一度押すと停止。第1・2問は本番どおり2回流れる | `src/components/gacha/KyotsuAudioPlayer.tsx`、`src/components/MyCollection.tsx`、`src/data/kyotsuMockAudio.ts`、`public/prints/kyotsu_assets/audio/` |
| 音声の元ファイル | 受け取った ElevenLabs v4 の6本を保存、区切り位置と sha256 を記録 | `audio_sources/commercial/elevenlabs_2026-10-26_kyotsu_l1/` |

**A案とB案の統合（integrate/gacha-pickup）**：同じ依頼を2つのやり方で作ってしまったので、PR を2本立てて比べ、A案を採用した。
- 採用 A（下のボタン → ダイアログで一覧）：ガチャは1画面に収める決まり。B（画面に横並びの欄）は背の低い端末で隠すしかなく、隠すと見つからない。
- 採用 A のマイPDF音声（問題ごとのボタン）：B の「選ぶ → 再生」より1タップ少ない。
- B から取り込んだもの：ピックアップを閉じたら試聴を止める（A は閉じても鳴り続けていた）。
- 直したもの：A のコミットで `kyotsuMockAudio.ts` が別版に上書きされ、テスト3件が落ちていた → `q`・`part`・`kyotsuAudioLabel` を戻した。使われていない `GachaPreviewModal.tsx` は削除。

**main（#110〜#114）との統合（2026-10-28）**：main で UR が「完全版の本」15冊だけになり、厳選URの旧10種は SR になっていた → 厳選UR（ショーケースとピックアップ）を完全版の本10冊に入れ替え、ちら見せ画像を作り直した（40枚・320KB）。予想問題の PDF・生成スクリプトはこちらの新しい版（図29枚・英文増量）、レア度・提供割合（LR1/UR3/SR6/R16/N74）は main の版。

**戻し方**：ピックアップだけ消すなら `GachaRoom.tsx` の `data-gacha-pickup-open` のボタンと `<GachaPickupModal>` の2か所を削除（gacha.css の「ピックアップ」節は残っても無害）。音声だけ消すなら `MyCollection.tsx` の `<KyotsuAudioPlayer printId={item.id}/>` を削除。

## 2026-10-26 LR 共通テスト予想問題：図・イラストを組み込み、リーディングを本番並みの分量に（PR: feat/kyotsu-mock-lr）

| 何を | どう変えた | ファイル |
|---|---|---|
| リスニングの絵・地図 | 受け取った画像34枚＋地図4枚を問題冊子に。4枚組は横一列で各絵の下中央に①〜④（本番と同じ）。地図は元の丸を消して同じ位置に丸数字 | `scripts/gacha-prints/kyotsu_mock/figs.py`、`render.py`、`assets/img/` |
| リーディングの図 | チラシ・ブログ・地図・図解など24枚を各枠に。未着の5枚（藍染め・ヒートアイランド・ソーラー充電器・書道・振動で感じる音楽）は白黒線画で生成して追加＝全29枚 | 同上 |
| 台本の微修正 | 絵と合わない6問（第1回問8、第2回問5・8、第3回第4問A、第4回問8・11）を絵に合わせて書き直し | `set1_l.py`〜`set4_l.py` |
| 難易度（分量） | リーディング各回 約3,200〜4,400語 → **約5,100〜5,400語**（本番 約5,600語）。資料・段落・意見を追加、正解と図の内容は不変 | `set{1..5}_r1.py`・`_r2.py` |
| 台帳 | ページ数・KB を更新（画像入りで1冊 1.1〜1.6MB） |
| レビューの★ | 第5回 第2問の ★☆ が空白になっていたのを表示されるように | `render.py` | `src/data/kyotsuMockPrints.ts` |

**戻し方**：`figs.py` の `apply_reading` / `apply_listening` の呼び出し（`build.py`）を外すと図なしの版に戻る。分量の増量はこの PR のコミット「英文量を本番並みに増量」を `git revert`。## 2026-10-28 英単語の演習：「この範囲を全部」ボタンを追加（PR: fix/vocab-start-all）

| 何を | どう変えた | ファイル |
|---|---|---|
| 出題の設定の下 | 青いボタン（まだ ✓ がない語から○問）の下に「この範囲を全部（○語）」を追加。✓ 済みの語も含めて範囲の全語を出す（順番・向きは設定どおり）。「間違えた語から」と両方あるときは横に2つ並べる。設定が「すべて×全部」で青いボタンが既に全部のときは出さない | `src/components/VocabQuiz.tsx`、`src/components/foundation.css` |

戻すとき：`VocabQuiz.tsx` の `startAll`・`showAll`・`vq-start-sub` を消し、間違えた語のボタンを元の1行に戻す。`foundation.css` の「2026-10-28」の4行を消す。

---

## 2026-10-27 公開プロフィールの充実・ランキングをガチャ画面の見た目に（PR: feat/public-profile-rich）

| 何を | どう変えた | ファイル |
|---|---|---|
| 公開プロフィール | 名前を押すと窓で開く（ランキング・フレンド）。とびら君・称号・学年・志望校・志・自己紹介・学習時間・7日間グラフ・連続・解いた大問・達成ステージ・称号数。低い画面（高さ820px以下）は「プロフィール／学習の記録」の2枚に分け、窓の中はスクロールしない | `src/features/profile/*`、`UserProfileDialog.tsx` |
| マイページのプロフィール | 学年は選択式、自己紹介は窓で編集、「見え方」で公開時の見た目を確認 | `MyProfileCard.tsx`、`growth-hub.css` |
| ランキング | 背景・字・切替・タブをガチャと同じ共通部品の形に。自分のカードはガチャの目玉カードの作り（白い縁＋下の厚み）で、次のリーグまでのバーをカードの中へ（1段へらして一覧を広く）。行は共通カード、1〜3位は金・銀・銅のメダル。シーズンの帯は44pxで1行 | `ranking.css`（末尾の 2026-10-27 ブロック）、`Leaderboard.tsx`（`is-in-card`・`data-rank`） |

新しい色は足していない（tokens.css のトークンとリーグ色だけ）。
**戻し方**：ランキングだけ戻すなら `ranking.css` 末尾の「2026-10-27」以降を消し、`Leaderboard.tsx` のバーをカードの外へ戻す。全部戻すならこのPRを `git revert`。

---

## 2026-10-27 ガチャの UR（完全版）に B4 プリント6冊を追加（PR #112: feat/idiom-reading-quiz）

| 何を | どう変えた | ファイル |
|---|---|---|
| ガチャの UR | 9冊 → 15冊。熟語＋英文解釈 小テスト（基礎・標準・発展）、英文法4択（文法編 第1〜16章・語法編 第17〜19章・会話表現編 第20章）を追加。UR 枠の確率 3% は変えていない（1冊あたり約0.33% → 約0.2%） | `src/data/gachaPrints.generated.ts`、`public/prints/print_book_{idiom_reading_*,grammar_b4_*}.pdf`、`public/prints/thumbs/` |

戻すとき：`gachaPrints.generated.ts` の「2026-10-27 UR に追加」以降の6件を消し、`tests/gachaDeluxe.test.ts` の冊数リストを9冊に戻す。

---

## 2026-10-26 とびら君の演出動画 C01〜C16 を全部差し替え・新しい場面に追加（PR: feat/cinematics-c-all）

| 何を | どう変えた | ファイル |
|---|---|---|
| 動画16本 | Adobe Firefly で作り直し。背景はすべてクリーム色 #FBF5E8 に統一（緑・肌色を塗り替え）、参照画像が貼られた前後のコマを除去、長さを 1.6〜4.0 秒に | `public/cinematics/*.mp4`、`docs/CINEMATICS.md` |
| ガチャの確定演出 | 丸窓の動画を引いたレア度ごとに（N・R・SR・UR、LR は ため→大当たり の2本） | `GachaReveal.tsx`、`CinematicClip.tsx`（`GACHA_REVEAL_CLIPS`） |
| 対戦の負け | 勝ちと同じ場所に「はげまし」動画（最後のコマを残す） | `BattleResult.tsx` |
| 段位アップ・レベルアップ | 対戦結果が出て約4秒後に、お祝い動画を画面の上に1回（段位を優先） | `BattleResult.tsx`、`CelebrationClip` |
| ログインボーナス | プレゼントを差し出す動画（7日目は連続学習の動画）をその日1回 | `GrowthFx.tsx` |
| ガチャのセット完成 | お祝い動画を1回 | `GachaResultStage.tsx` |
| 全問正解 | 結果のとびら君がトロフィーを掲げる動画に（最後のコマを残す） | `ResultSummary.tsx`、`cinematic-celebration.css` |
| 応援動画で1回 | 流す動画を起動画面の動画からガチャ開封の動画に | `RewardVideo.tsx` |

お祝い動画は再生が始まってから表示し、タップ・「演出をスキップ」・終了で消える。動きを減らす設定・データセーバーでは出ない。
**戻し方**：このPRを `git revert`。お祝いだけ止めるなら各ファイルの `<CelebrationClip … />` を消す。

---

## 2026-10-26 UR に2冊追加（リスニング大問別・リーディング第3回）／ガチャの目玉にリスニング（PR: feat/firefly-kit-ur-deluxe）

| 何を | どう変えた | ファイル |
|---|---|---|
| UR（完全版） | 7冊 → **9冊**：共通テスト英語リスニング 大問別演習（全6大問・3回分・79ページ・各問題に QR でアプリの音声）、リーディング大問別演習 第3回 | `src/data/gachaPrints.generated.ts` |
| ガチャ部屋の目玉（今週の UR） | 優先する科目の先頭に `english_listening` を追加（リスニングの本が目玉に出やすい） | `src/components/GachaRoom.tsx` |
| 動画プロンプト | 英文解釈用の動画 R01〜R07・扉絵60枚・本の図12枚を追加。PDF はコピペ用の文字ページつき | `scripts/firefly-kit/reading_media.py`、`build_reading_media.py`、`build_kit.py` |

**戻し方**：目玉は `preferSubjects` から `'english_listening'` を外す。本は台帳の該当2件を消す（PDF は残っていても出ない）。

## 2026-10-24 ガチャ：はずれ多め・UR は「完全版の本」だけ／Firefly 動画キット（PR: feat/firefly-kit-ur-deluxe）

| 何を | どう変えた | ファイル |
|---|---|---|
| 抽選の割合 | N 65→**75%**・R 25→16%・SR 5→6%・UR 5→**3%** | `src/battle/core/arenaEconomy.ts` |
| UR（大当たり） | 「その一冊で完成する本」（完全版）7冊だけに：英単語 Lv1／Lv2／Lv3・4、英熟語 全1885、共通テスト英語リーディング大問別演習 第1回・第2回、共通テスト全科目 出題分析 | `src/data/gachaPrints.generated.ts`（category: '完全版'）、`growthItems.ts`（`printRarity`） |
| これまでの学習プリント（単元・100語テスト等 50種） | UR → **SR** に移動（中身は同じ） | `growthItems.ts` |
| 提供割合の説明・空のときの文言 | 「URは完全版の本」「SRで学習プリント」に | `GachaCollectionModal.tsx`、`MyCollection.tsx` |
| 動画 | Adobe Firefly 用キット（40本：撮り直し4＋新規36）の元データと PDF・画像の作り方 | `scripts/firefly-kit/*`、`docs/FIREFLY_KIT.md` |

本の作り方：`python3 scripts/gacha-prints/build-vocab-book.py`／`build-reading-mock.py`／`build-analysis-book.py`（共通部品 `book_common.py`）。

**戻し方**：割合だけ戻すなら `GACHA_RARITY_RATES` を `{ UR: 0.05, SR: 0.05, R: 0.25, N: 0.65 }` に、旧プリントを UR に戻すなら `printRarity` を常に 'UR' に。

## 2026-10-24 ガチャに LR（レジェンドレア）を追加＝共通テスト英語 予想問題 5回分（PR: feat/kyotsu-mock-lr）

| 何を | どう変えた | ファイル |
|---|---|---|
| レア度 | UR の上に **LR** を新設。提供割合 LR 1%（UR 5% は据え置き、N を 65→64%）。重複は100枚返還・かけら10 | `growthItems.ts`、`arenaEconomy.ts`、`gachaSets.ts`、`gachaFeatured.ts` |
| 確定演出 | 青→金→虹→UR の後に **深紅×金の「伝説降臨」段階**（星6つ）。演出全体は約5.9秒（安全装置8秒未満） | `gachaRevealSteps.ts`、`src/index.css` |
| レア度の札・結果画面 | LR の札（深紅の地・金の縁・王冠）、結果に「レジェンドレア！」、提供割合の表に LR 行 | `ui/index.tsx`、`system.css`、`tokens.css`、`game-extras.css`、`gacha.css`、`gacha/GachaResultStage.tsx`、`gacha/GachaCollectionModal.tsx`、`gacha/GachaSetsModal.tsx` |
| LR の景品 | 共通テスト 英語リーディング（80分・100点・大問8・44解答）／リスニング（30分・100点・大問6・37問）の**予想問題 各5回＝10冊**。本番と同じ白黒の問題冊子レイアウト（表紙の注意事項・四角囲みの解答番号・マークシート型解答欄）＋正解と配点＋全問解説。リスニングは全スクリプト＋全訳つき | `public/prints/print_lr_kyotsu_*.pdf`、`src/data/kyotsuMockPrints.ts`、`scripts/gacha-prints/kyotsu_mock/` |

**戻し方**：このPRを `git revert`。LR を引いた人の所持データ（`owned` の id）は残るが、古い版では該当アイテムが無いので表示されないだけで壊れない。

---

## 2026-10-24 ご指摘4点（PR: fix/battle-choice-shift-and-q6b-carousel）

| 何を | どう変えた | ファイル |
|---|---|---|
| 対戦：相手／自分が答えると 🔵🔴 の札・相手の確定回答・「相手は回答ずみ！」が出て、4択ボタンが上下に揺れて押し間違える | 3つとも「高さを先に決めた枠」にして中身だけ入れ替える（実況は最新1行・28px、相手の確定回答は答え合わせのときだけ・34px、お知らせ行18px）。低い画面で進捗行が出たり消えたりしていたのも常時表示に | `src/battle/ui/BattleLiveParts.tsx`、`BattleLiveStage.tsx`、`BattleQuestionView.tsx`、`battle-question.css` |
| 正解/不正解が出たあとに解答画面へ戻れる | 「問題に戻る」（上部・スマホ下部）を撤去、← キーと「前へ」も解説表示中は無効 | `src/components/explanation/ExplanationHeader.tsx`、`BottomBars.tsx`、`src/utils/quizNavigationActions.ts`、`src/components/Quiz.tsx` |
| 第6問B のグラフ4枚が並んで小さい | 1枚ずつ大きく表示。‹ › ボタン（44px）・①〜④ボタン・左右スワイプ・← → キーで切り替え（端で反対へ回る） | `src/components/ListeningMaterials.tsx`（`FigureCarousel`） |
| 選択肢の下の操作説明「ア 選ぶ → ア 斜線 → ア 戻す／閉じる」「?操作説明」 | 全問題で表示しない（操作そのもの＝タップで選択→もう一度で斜線→戻す は残す） | `src/components/MultipleChoiceControl.tsx` |

**戻し方**：このPRを `git revert`。操作説明だけ戻すなら `MultipleChoiceControl.tsx` に `renderEliminationHint({ elimHintOpen, dismissElimHint, setElimHintOpen })` を戻す。

---

## 2026-10-24 英文解釈：本文の全訳を解説に（PR: feat/reading-translation）

| 何を | どう変えた | ファイル |
|---|---|---|
| 解説（答えたあと） | 根拠の英文＋和訳の下に「第N段落の全訳」（タップで開く）。根拠の部分は太字＋黄色マーカー。ふだんは閉じているので1画面に収まる | `src/components/ReadingQuiz.tsx`、`src/components/foundation.css` |
| 結果画面 | 「本文と全訳を見る」（タップで開く）。段落ごとに英文→和訳 | 同上 |
| データ | 全60題・208段落の全訳。設問の根拠の和訳と同じ言い回し | `src/data/reading/ja/level1〜5.ts` |

**戻し方**：`ReadingQuiz.tsx` の `data-reading-translation` と `data-reading-translation-all` の `<details>` を消す（データは残しても害なし）。

---

## 2026-10-23 Web ログインの「連携中…」と Apple の失敗（PR: fix/web-login-stuck）

見た目の変更はほぼ無し。
| 何を | どう変えた | ファイル |
|---|---|---|
| ポップアップを閉じたとき | 画面全体の遷移に切り替えず「ログインをキャンセルしました。もう一度ボタンを押すとやり直せます。」 | `src/utils/webSignInCore.ts` |
| Google と Apple のボタン | 片方の処理中はもう片方も押せない | `src/hooks/useSignInGuard.ts` ほか4画面 |
| ログイン済みなのにログイン画面のまま | 自動でプロフィール確認・ホームへ | `Onboarding.tsx`、`useAuthRouting.ts` |
| Apple が Invalid web redirect url | 同じドメイン化を二重スイッチに（`VITE_AUTH_SAME_ORIGIN_APPLE_READY`） | `src/authDomainPolicy.ts` |

詳細は `docs/WEB_LOGIN_SAME_ORIGIN.md` の冒頭。

**戻し方**：このPRを `git revert`。

---

## 2026-10-23 とびら君の背景なしモーション（準備）＋ガチャのやり込み強化（PR: feat/tobira-motion-gacha-depth）

| 何を | どう変えた | ファイル |
|---|---|---|
| とびら君の動き | 静止画の位置で短く動く「背景なし動画」の再生部品を追加。**動画ファイルが届くまで見た目は変わらない**（`ready: false`） | `src/components/TobiraMotion.tsx`、`tobira-motion.css` |
| 置き場所 | ホーム（1日1回のあいさつ／3日ぶりは起きる）、ミッション達成、対戦の負け、全国対戦の相手さがし | `Home.tsx`、`MissionToast.tsx`、`BattleResult.tsx`、`BattleMatchingRadar.tsx` |
| 動画の作り方 | Adobe Firefly（Firefly Video モデル）用プロンプト・緑背景の参照画像・取り込みスクリプト | `docs/TOBIRA_MOTION*.md`、`docs/tobira_motion_refs/`、`scripts/tobira-motion/import.sh` |
| ガチャ景品 | 11種追加（ヘッドホン・ふたば・ドットのサングラス・きらりほっぺ・こなゆき・アルファベット・イナズマ・壁紙4種） | `growthItems.ts`、`tobiraParts.ts`、`TobiraAccessories.tsx` |
| セット収集 | 6セット（各4つ）。そろうと称号＋限定フレーム。3セットで「コレクター」虹フレーム | `src/battle/core/gachaSets.ts`、`growthBadges.ts` |
| かけら交換 | ダブりで「とびらのかけら」が貯まり、未所持の装飾を選んで交換（学習プリントは対象外）。アカウント同期対応 | `arenaEconomy.ts`、`growthStore.ts`、`userDataSyncCore.ts`、`gacha/GachaSetsModal.tsx` |
| ガチャ画面 | 下のリンクに「セット n/6・かけら n」を追加（ダイアログで開く＝画面は1画面のまま）。結果に「かけら +n」「セット完成！」 | `GachaRoom.tsx`、`gacha/GachaResultStage.tsx` |

**戻し方**：このPRを `git revert`。かけら（`shards`）は保存データに残るが、古い版は読み飛ばすだけで壊れない。

---

## 2026-10-22 Web ログインが「連携中…」で止まる件（PR: fix/web-login-same-origin）

見た目の変更はほぼ無し。
| 何を | どう変えた | ファイル |
|---|---|---|
| ポップアップの結果が届かず「連携中…」のまま | 裏でログインが済んでいたらその時点で成功扱い。90秒たっても何も無ければ止めて「ログインの結果を受け取れませんでした。ページを再読み込みして…」と案内（ボタンをもう一度押せる） | `src/utils/googleAuth.ts`（`popupWithWatchdog`） |
| ログインの往復が別ドメイン（firebaseapp.com）で、ブラウザの保護で結果が戻らない | `/__/auth/*` を自分のドメインから中継。`VITE_AUTH_SAME_ORIGIN=true` を入れると authDomain が今のドメインになる（アプリ版は変わらない） | `vercel.json`、`src/firebase.ts` |

管理画面での設定手順は `docs/WEB_LOGIN_SAME_ORIGIN.md`。

**戻し方**：まず Vercel の `VITE_AUTH_SAME_ORIGIN` を消して Redeploy。コードごと戻すならこのPRを `git revert`。

---

## 2026-10-21 Web ログインのエラー文（PR: fix/coin-sync-and-web-login）

見た目の変更はほぼ無し。Web 版でログインの準備に失敗したとき（`auth/argument-error`）の文を
「Firebase: Error (auth/argument-error).」→「ログインの準備に失敗しました。ページを再読み込みしてから、もう一度お試しください。」に。
原因の修正と、マナコイン・XP（レベル）の同期の修正の詳細は `docs/archive/FIX_2026-10-21_coin_sync_web_login.md`。

**戻し方**：`src/utils/googleAuth.ts` の `describeAuthError` の `argument-error` の3行を消す。

---

## 2026-10-21 ホーム：とびら君に待機モーション（PR: feat/home-mascot-idle）

| 何を | どう変えた | ファイル |
|---|---|---|
| ホームのとびら君が止まったまま | **6秒に1回、約0.6秒**だけ「ちょっとしゃがむ → ぴょこっと跳ねる（体の高さの4%）→ 着地でむにっ」。足元の影も跳ねに合わせて小さく・うすく | `src/components/home-mascot-idle.css`（新規）、`src/components/Home.tsx`（読み込み1行） |
| ドラッグで回している間 | 待機モーションは止まる（回転とけんかしない） | 同上（`:not([data-spinning]):not([data-settling])`） |
| 動きを減らす設定 | 動かさない | 同上 |

**戻し方**：`home-mascot-idle.css` を消し、`Home.tsx` の `import './home-mascot-idle.css';` の1行を消す。
頻度を変えたいときは `6s`（間隔）を、跳ねの高さは `translate: 0 -4%` を変える。

---

## 2026-10-21（仕上げ）復習・記録：機能と配置はそのまま、見た目と手ざわりを上げる

| 何を | どう変えた | ファイル |
|---|---|---|
| 達成の帯の文字がばらばら | 「あと3問」「🔥3日」を小さな札に。連続日数は「🔥数字＋日」で短く（読み上げは「N日連続」）。完了したらリングが緑一色＋チェック。帯に光のにじみと浮き影 | `StudyHub.tsx`（`rr-streak`）、`review-record.css`（末尾「2026-10-21 c」） |
| 今週の扉が地に溶ける | 白い小箱に入れ、今日の棒の下に金の点 | `review-record.css` |
| 主ボタンがのっぺり | つや（上半分に明るいグラデ）と押した感触。PCでは2行（「復習を始める」／1問目） | `review-record.css` |
| 「復習ノート｜学習記録」が別々の大きなボタン | 1本の切替にして、青い下地がすべって移る（transform だけ） | `StudyHub.tsx`（`data-active`）、`review-record.css` |
| 小タブも箱型で、上の切替と見分けにくい | 下線タブに（選んだタブに青い線、数字は青いバッジ） | `review-record.css` |
| 一覧の続きがあるか分かりにくい | 一覧だけのスクロール枠に、上の影（スクロール済み）と下のフェード（続きあり） | `StudyHub.tsx`（`ScrollArea`）、`review-record.css` |
| 見出し右のメダル数 | 押すと「習得」タブへ | `StudyHub.tsx`（`rr-medal-pill`） |
| 今日の分が無いときの帯が高い | 「次の復習は…／演習する」を1行に | `StudyHub.tsx`、`review-record.css` |

**戻し方**：この仕上げのコミットだけを `git revert` する（作り直し・一覧を広くした分は残る）。

## 2026-10-21（追加）復習・記録：上の帯を小さくして、一覧を広く・一覧だけスクロール

| 何を | どう変えた | ファイル |
|---|---|---|
| 達成の帯（リング＋大きな7日グラフ＋2行の主ボタン）が画面の半分近く（一覧は上から約470pxで始まっていた） | 1段にまとめた：小さいリング（92→56px）｜「今日なおした N問」・あと何問・連続日数｜**小さな7本の扉**＋「今週 N問」。主ボタンは1行（PCでは同じ行の右端）。一覧は約314pxから始まる（390×844） | `src/components/StudyHub.tsx`（`TodayRing` の大きさ、`WeekDoors` は曜日の文字をやめて棒だけ、帯の中身）、`src/components/review-record.css`（①の帯・PCのブロック） |
| 画面全体がスクロールして、一覧の場所が狭く感じる | 見出し・帯・切替・タブは固定し、**一覧（`.rr-scroll`）だけがスクロール**。学習記録の側も同じ | `StudyHub.tsx`（`<div className="rr-scroll" data-rr-scroll>` で一覧を囲む）、`review-record.css`（末尾「2026-10-21 b」） |
| タブを変えても一覧が途中のまま | タブ・科目を変えたら一覧を先頭に戻す | `StudyHub.tsx`（`rr-scroll` に `key`） |
| 切替ボタンが高い（52px） | 46px（押す所は44px以上を守る） | `review-record.css` |

**戻し方**：この追加分のコミットだけを `git revert` する（①の作り直しは残る）。

## 2026-10-21 復習・記録の画面を作り直し ＋ 見出しの位置をそろえる（PR: feat/review-record-redesign）

### ① 復習・記録：画面の組み立てを作り直し
| 何を | どう変えた | ファイル |
|---|---|---|
| タブが5つ（今日／苦手リスト／ノート／重要／記録）で窮屈。「記録」の中にまた「学習記録」の見出しが出ていた | 上に **達成の帯**、その下に大きな2択 **「復習ノート」｜「学習記録」**。復習ノートの中だけ小タブ **今日／苦手／習得／ノート** の4つ（「重要」は「ノート」にまとめた） | `src/components/StudyHub.tsx`（本体の `StudyHub` を作り直し。カード部品 `ReviewCard` などはそのまま） |
| 達成感がない | 達成の帯：今日のリング（直した数／今日の分。全部終わると緑＋チェック）、「今日なおした N問」、🔥連続日数、今週の合計、**7日分の「扉」の棒**（直した日ほど高い・今日は金色）。「できた」を押すと **＋1** がふわっと出る | `StudyHub.tsx`（`TodayRing`・`WeekDoors`）、`src/components/review-record.css`（新規） |
| 覚えた問題が見えない | 「習得」タブに **メダル棚**（6回なおした問題）。見出しの右にもメダル数 | `StudyHub.tsx`（`MasteredShelf`） |
| 「今日直した数・連続日数」の元データがなかった | 復習で正解したときに小さな日誌を端末に残す（60日・最大600件）。同じ問題を同じ日に2回直しても1と数える | `src/utils/reviewProgress.ts`（新規）、`src/utils/reviewList.ts`（`markReviewedCorrect` の最後で `recordReviewDone`） |
| 学習記録の「まちがえた問題だけ解く（1問）」がはみ出す | この画面の中ではボタンを2行まで折り返し、430px以下は「（1問）」を省く | `review-record.css`（末尾） |

**戻し方**：`git revert` でこの PR を戻すのがいちばん確実。手で戻す場合は `StudyHub.tsx` の本体を前の版に戻し、`review-record.css`・`reviewProgress.ts` を消し、`reviewList.ts` の `recordReviewDone` の2行（import と呼び出し）を消す。日誌のデータ `review_done_v1_*` は残っても害はない。

### ② 見出しを「中央・23px・太字900」にそろえる（マイページに合わせた）
| 画面 | 前 | 今 | ファイル |
|---|---|---|---|
| 学習（演習する） | 左寄せ・22px・800 | 中央・23px・900（PC 28px）。「演習する › 英語」の道しるべも中央 | `src/components/study-catalog.css`（末尾のブロック） |
| 設定 | 左寄せ、上に英字「MY ACCOUNT」。PCでは見出しとタブが横並び | 中央・23px・900、「MY ACCOUNT」は外した。とびら君は右端。PCも見出し→タブの2段 | `src/components/ProfileModal.tsx`（header）、`src/components/profile-settings.css`（末尾2ブロック） |
| 復習・記録 | 戻るボタンの横に左寄せ | 中央（戻るは左、メダル数は右） | `review-record.css`（末尾） |

**戻し方**：上の各 CSS の「2026-10-21」ブロックを消す。設定は `ProfileModal.tsx` の header を `<div className="mt-app-header-title"><p className="mt-kicker">MY ACCOUNT</p><h2>設定</h2></div><DoorMascot … className="w-auto ml-auto -my-2" />` に戻す。

---

## 2026-10-20 ホーム・対戦・ランキングの手直し（PR: fix/home-battle-ranking-polish）

前提：#55 で UI 刷新はいったん戻され、その後 #56〜#58 でホームの導線が整理された。今回はその **今の main の上に、指定の項目だけ** を入れた（ほかの見た目は今のまま）。

### ① ホーム：とびら君の足元の札
| 何を | どう変えた | ファイル |
|---|---|---|
| 「MY TOBIRA」 | 「マイとびら」に | `src/components/Home.tsx`（札の `<span className="my-tobira-tag">`）、`src/battle/ui/GrowthHomeStrip.tsx`（マイページ側の小見出し） |
| 名前とレベルの色が同化 | 名前＝紺の文字・クリーム地、レベル＝金のメダル（濃い茶の文字）に分けた。札の左右に小さな金の星 | `src/components/my-tobira-tag.css`（新規）／`Home.tsx` の先頭で読み込み |

**戻し方**：`Home.tsx` の札を `<span>MY TOBIRA <b>Lv.{…}</b></span>` に戻し、`import './my-tobira-tag.css';` の1行と `my-tobira-tag.css` を消す。`GrowthHomeStrip.tsx` の「マイとびら」を「MY TOBIRA」に戻す。

### ② 対戦：自分の名前
| 何を | どう変えた | ファイル |
|---|---|---|
| 自分のとびら君の名前がアカウント名（Google の名前＝本名のことが多い） | 設定したニックネームを出す | `src/battle/ui/BattleHome.tsx`（`resolveNickname()` を使う） |
| ニックネーム未設定のとき、対戦・ランキング・フレンドでアカウント名が送られていた | アカウント名には落とさず「名無しの化学者」に | `src/utils/leaderboard.ts` の `resolveNickname()` |

**戻し方**：`BattleHome.tsx` の `resolveNickname()` を `user.displayName || 'あなた'` に戻す。`leaderboard.ts` の最後の `return '名無しの化学者';` を `return sanitizeNickname(user.displayName || '', '名無しの化学者');` に戻す。
※ プライバシーのため、② は戻さないことをおすすめします。

### ③ 対戦：「正解で60点」などのタグ
| 何を | どう変えた | ファイル |
|---|---|---|
| 対戦画面の「正解で60点・速いほどボーナス・勝てば+10枚」 | 対戦画面から削除 | `src/battle/ui/BattleHome.tsx`（`arena-rule-chips` を削除） |
| 同じ3つ | 試合前のカウントダウン画面（紙と筆記用具を用意…）に小さな札で表示 | `src/battle/ui/BattleLiveParts.tsx`（`battle-ready-rules`）、`src/styles/game-dashboard.css`（末尾の札の見た目） |

**戻し方**：`BattleHome.tsx` に `<ul className="arena-rule-chips">…</ul>` を戻し（`Target`・`Coins` の import も）、`BattleLiveParts.tsx` の `battle-ready-rules` の1行と `game-dashboard.css` 末尾のブロックを消す。

### ④ ランキング（スマホの一覧を広く）
| 何を | どう変えた | ファイル |
|---|---|---|
| 下の「この範囲で○位・対戦へ」バー | 削除（対戦へは上の切替から行ける） | `src/components/Leaderboard.tsx`（`league-footer` を削除） |
| 見出しの「BATTLE LEAGUES」 | 削除 | `Leaderboard.tsx` |
| スマホの上の部品 | 見出し行と「ランキング／とびらバトル」の切替を1行に。自分のカード・シーズンの帯を低く。一覧の行も低く | `src/components/ranking.css`（末尾の「2026-10-20」のブロック） |
| 「もらえるもの」が左右に2回 | 右端の1回だけに | `Leaderboard.tsx`（`season-mine` はログイン時だけ）、`ranking.css` |

実測（一覧の高さ）：390×844 で約430px（約7人分）、320×568 で約180px（約3人分）。

### ⑤ ランキング：「ゴールドまで○○」のバー
| 何を | どう変えた | ファイル |
|---|---|---|
| 細い灰色のバー＋文字だけ | いまのリーグ色→次のリーグ色のグラデーション、両端にリーグ名の札、「あと○」を大きな数字で。つやの帯がゆっくり流れる（動きを減らす設定では止まる） | `Leaderboard.tsx`（`league-progress-rich` と `BAR_COLORS`）、`ranking.css` |

**④⑤の戻し方**：`ranking.css` の「2026-10-20」以降のブロックを消す。`Leaderboard.tsx` の `league-progress-rich` の部分を元の `<div className="league-progress"><progress …/><span>…まであと…</span></div>` に戻し、`BAR_COLORS` を消す。下のバーが必要なら `league-footer` を戻す。

### テスト
- `tests/homeBattleRankingPolish.test.ts`（新規）で上の①〜⑤が崩れていないかを確認。戻すときはこのテストも消す。
- `tests/revision.test.ts`：main で1件落ちていた（#58 でホームの「ランキングを見る」を外したのに、テストがホームにあることを求めていた）。入口が対戦画面の切替（`onRanking`）にあることを確かめる形に直した。

## 2026-11-03 E1〜E5（フレンド対戦の戻り先・負け動画・マナラッシュ・タイトル動画・ショップのPDF）

### E1 フレンド対戦の結果 →「部屋に戻って科目などを選ぶ」
| 何を | どう変えた | ファイル |
|---|---|---|
| 戻り先 | フレンド部屋（合言葉あり）は、いつも合言葉の待機ロビー（「対戦の設定（科目・モード・問題数）かえる」がある画面）へ。部屋主は同じ設定で次の部屋を作って移り、相手は自動でついてくる。**教科選び（subject-friend）へは落とさない**（以前は落ちると合言葉を入れ直す必要があった） | `src/battle/ui/BattleRoomScreen.tsx`（`isFriendRoom`・`backToRoom`・`backToRoomLabel`） |
| 失敗したとき | 結果画面のボタンの上に理由を赤字で出す。もう一度押せばやり直せる | `BattleRoomScreen.tsx`（`backToRoomNote={moveError}`）、`src/battle/ui/BattleResult.tsx`（`backToRoomNote`・`data-result-back-room-note`） |
| 文言 | 部屋主：「部屋に戻って科目などを選ぶ（同じ相手と再戦）」 | `BattleRoomScreen.tsx` |

**戻し方**：`BattleRoomScreen.tsx` の E1 のブロックを消し、`onBackToRoom`／`backToRoomLabel` を元の三項演算子に戻す。`BattleResult.tsx` の `backToRoomNote` を消す。

### E2 負けたときの動画
| 何を | どう変えた | ファイル |
|---|---|---|
| 動画 | 旧 `lose.mp4`・`lose-poster.webp` を削除。ウインク＋グッドの `gacha_r.mp4`（アプリ内の既存動画）を「はげまし」に使う | `src/components/CinematicClip.tsx`（`CINEMATIC_CLIPS.lose`）、`public/cinematics/` |
| 再生後 | 流し終わったら動画の枠ごと外す（以前は `hold`＋背景ポスターで、ぼやけた最後のコマが止まって残っていた） | `src/battle/ui/BattleResult.tsx`（`loseClipDone`） |

### E3 マナラッシュの最初の画面
| 何を | どう変えた | ファイル |
|---|---|---|
| 上の「←もどる」 | 文字だけのボタンをやめ、プロフィール編集などと同じ「← 44px ボタン＋見出し＋一言」の1行に | `src/components/ManaRush.tsx`（`mana-rush-head`）、`src/components/growth-hub.css`（末尾の E3 ブロック） |
| 英字の見出し・大きな手書きタイトル | 削除（見出しの1行にまとめた） | `ManaRush.tsx` |
| ルール4枚 | 1枚のカードに 2×2 で短く | `ManaRush.tsx`、`growth-hub.css` |
| 並び | 見出し → ルール → 科目 → 自己ベスト → スタート をスクロールなしで。文字12px以上・ボタン44px以上 | `growth-hub.css` |

**戻し方**：`growth-hub.css` の E3 ブロックを消し、`ManaRush.tsx` の menu の上部を `arena-back`・`mana-eyebrow`・`mana-rush-title` の形に戻す。

### E4 タイトル画面の動画
- 送っていただいた2本のうち、動きの良い「…3D ani 389900 OFW.mp4」から作り直し（もう1本は 1.75〜2.3秒で目が白く崩れ、ほかはほぼ止まっているので不採用）。
- 顔が崩れるコマ（0〜0.29秒・1.75〜2.12秒・4.65秒〜）を外し、同じ姿勢のコマどうしを2コマのクロスフェードでつないだ3.1秒。背景はほかの動画と同じクリーム色。720×720・249KB。
- 道具：`scripts/firefly-kit/title_e4.py`。台帳：`docs/CINEMATICS.md`。

### E5 ショップで PDF を交換
| 何を | どう変えた | ファイル |
|---|---|---|
| 値段 | ガチャから出る PDF に、レア度ごとの値段を付けた：**LR 5,000／UR 3,000／SR 2,000 マナコイン**（ガチャからも今までどおり出る。Lv.15 の PDF はレベル報酬なので出さない） | `src/battle/core/growthItems.ts`（`PRINT_SHOP_PRICES`・`shopPriceOf`・`purchaseItem`） |
| ショップの表示 | 種類に「PDF」を追加。値段・購入ボタン・確認文を `shopPriceOf` で出す。買ったら「マイPDFから保存できます」 | `src/components/MyCollection.tsx` |

**戻し方**：`growthItems.ts` の `PRINT_SHOP_PRICES`・`shopPriceOf` を消して `purchaseItem` を `item.unlock.coins` に戻す。`MyCollection.tsx` の `shopPriceOf` を `'coins' in item.unlock` に戻し、`['print','PDF']` を消す。

### テスト
- `tests/revisionF.test.ts`（新規）で E1〜E5 を確認。`tests/cinematicClips.test.ts` など既存のテストも通る。

---

## 2026-10-29 ガチャ LR に「神戸大学 前期 英語 予想問題」6種を追加

| 何を | どう変えた | ファイル |
|---|---|---|
| ガチャの LR | 2次試験ガチャの LR に、神戸大学 前期 英語 予想問題（第1〜3回 × 問題／解答・解説）の6種を追加（共通テストガチャには出ない）。LR の出る割合（1%）は同じ | `src/data/kobeMockPrints.ts`（新規）、`src/battle/core/growthItems.ts` |
| ピックアップの「中身を少し見る」 | 6種のちら見せ画像を追加 | `public/prints/previews/print_lr_kobe_*`、`src/data/gachaPreviews.generated.ts`、`scripts/gacha-prints/build-previews.py` |
| PDF | 白黒・A4縦。解説は太字・下線・波下線で強調。表紙と奥付に「神戸大学の過去問・公式問題ではありません。予想問題であり，大学とは関係がありません」 | `public/prints/print_lr_kobe_{q,a}_{1,2,3}.pdf`、`scripts/gacha-prints/kobe_mock/` |

**戻し方**：`growthItems.ts` の `KOBE_MOCK_PRINTS` の2か所（import・ITEMS・printOf）を消し、`kobeMockPrints.ts`・`public/prints/*kobe*`・`tests/kobeMockPrints.test.ts` を消して `build-previews.py` を流し直す。`tests/kyotsuMockPrints.test.ts` の LR の一覧も共通テストだけに戻す。
- 同日追記：神戸大 予想問題 PDF の2ページ目以降の上の注記（「マナトビ 予想問題 ／ 神戸大学の過去問・公式問題ではありません（大学とは無関係）」）を削除（表紙と奥付には残す）。表紙右上の「MANATOBI MOCK EXAM SERIES」も削除。`scripts/gacha-prints/kobe_mock/render.py`
- 同日追記（品質）：神戸大 予想問題の問題データを見直し。過去問・解答との一致（英語4語・日本語13字）を0に、設問文の言い回しも独自のものへ。過去問と同じだった登場人物名（第2回 III）を変更。正解位置を（あ）〜（え）に均等化し、正解だけが長い選択肢を減らした。難語の割合を過去問の平均に近づけ、第3回 III の語数を範囲内に。検査スクリプトは `scripts/gacha-prints/kobe_mock/check_orig.py`・`check_quality.py`・`verify.py`。

## 2026-10-30 ガチャ LR に「大阪大学 前期 英語 予想問題」6種を追加

| 何を | どう変えた | ファイル |
|---|---|---|
| ガチャの LR | 2次試験ガチャの LR に、大阪大学 前期 英語 予想問題（第1〜3回 × 問題／解答・解説）の6種を追加（共通テストガチャには出ない）。LR の出る割合（1%）は同じ | `src/data/osakaMockPrints.ts`（新規）、`src/battle/core/growthItems.ts` |
| ピックアップの「中身を少し見る」 | 6種のちら見せ画像を追加 | `public/prints/previews/print_lr_osaka_*`、`src/data/gachaPreviews.generated.ts`、`scripts/gacha-prints/build-previews.py` |
| PDF | 白黒・A4縦・フォント埋め込み。解説は太字・下線・波下線で強調。表紙と奥付に「大阪大学の過去問・公式問題ではありません。予想問題であり，大学とは関係がありません」。過去問・解答との一致（英語4語・日本語13字）0、難易度は 2022〜2026年度の範囲内 | `public/prints/print_lr_osaka_{q,a}_{1,2,3}.pdf`、`scripts/gacha-prints/osaka_mock/` |

**戻し方**：`growthItems.ts` の `OSAKA_MOCK_PRINTS`（import・ITEMS・printOf の3か所）を消し、`osakaMockPrints.ts`・`public/prints/*osaka*`・`tests/osakaMockPrints.test.ts` を消して `build-previews.py` を流し直す。`tests/kyotsuMockPrints.test.ts` の LR の一覧から `OSAKA_MOCK_PRINTS` を外す。

## 2026-10-30 ガチャ LR に「立命館大学 全学統一（文系） 英語 予想問題」6種を追加

| 何を | どう変えた | ファイル |
|---|---|---|
| ガチャの LR | 2次試験ガチャの LR に、立命館大学 全学統一方式（文系）英語 予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。2次試験ガチャの LR は 名古屋大6・静岡大6・神戸大6・阪大6・立命館6 の30種に等分（LR の割合 1% は同じ）。共通テストガチャの LR は共通テスト予想問題だけのまま | `src/data/ritsuMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の見出しを「大学別 英語 予想問題（2次・個別試験）」に、説明文とピックアップの注意書きに神戸大学・大阪大学・立命館大学を追加。神戸大・阪大・立命館の景品の詳細にも、その大学の名前入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts`、`src/components/gacha/GachaItemDetail.tsx` |
| ピックアップの「中身を少し見る」 | 6種のちら見せ画像を追加 | `public/prints/previews/print_lr_ritsu_*`、`src/data/gachaPreviews.generated.ts`、`scripts/gacha-prints/build-previews.py` |
| PDF | 白黒・A4縦・フォント埋め込み・マーク式解答用紙つき。解説は太字・下線・波下線で強調。表紙と奥付に「立命館大学の過去問・公式問題ではありません。予想問題であり，大学とは関係がありません」。過去問・解答との一致（英語4語・日本語13字）0、登場人物名の重複0、難易度は 2022〜2026年度の範囲内 | `public/prints/print_lr_ritsu_{q,a}_{1,2,3}.pdf`、`scripts/gacha-prints/ritsu_mock/` |

**戻し方**：`growthItems.ts` の `RITSU_MOCK_PRINTS`（import・ITEMS・printOf の3か所）を消し、`ritsuMockPrints.ts`・`public/prints/*ritsu*`・`tests/ritsuMockPrints.test.ts` を消して `build-previews.py` を流し直す。`tests/kyotsuMockPrints.test.ts` の LR の一覧から `RITSU_MOCK_PRINTS` を外す。

### 2026-10-31 2次試験ガチャ LR に北海道大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 北海道大学 前期日程 英語（全学部共通）予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。2次試験ガチャの LR は36種に等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/hokudaiMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに北海道大学を追加。北大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |

### 2026-11-01 2次試験ガチャ LR に東北大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 東北大学 前期日程 英語（全学部共通）予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。2次試験ガチャの LR は42種に等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/tohokuMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに東北大学を追加。東北大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |

**戻し方**：`growthItems.ts` の `TOHOKU_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES` から tohoku を消す。`tohokuMockPrints.ts`・`public/prints/*tohoku*`・`tests/tohokuMockPrints.test.ts` を消して `build-previews.py` を流し直す。

### 2026-11-02 2次試験ガチャ LR に弘前大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 弘前大学 前期日程 英語（英語を課す学部で共通）予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。main で増えた大阪公立・和歌山・岡山・広島を取り込んだ結果、2次試験ガチャの LR は57種に等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/hirosakiMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに弘前大学を追加。弘前大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |

**戻し方**：`growthItems.ts` の `HIROSAKI_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES` から hirosaki を消す。`hirosakiMockPrints.ts`・`public/prints/*hirosaki*`・`tests/hirosakiMockPrints.test.ts` を消して `build-previews.py` を流し直す。

### 2026-11-03 2次試験ガチャ LR に岩手大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 岩手大学 前期日程 英語（人文社会科学部・教育学部 共通問題）予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。2次試験ガチャの LR は63種に等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/iwateMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに岩手大学を追加。岩手大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |

**戻し方**：`growthItems.ts` の `IWATE_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES` から iwate を消す。`iwateMockPrints.ts`・`public/prints/*iwate*`・`tests/iwateMockPrints.test.ts` を消して `build-previews.py` を流し直す。

### 2026-11-03 2次試験ガチャ LR に秋田大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 秋田大学 前期日程 英語（国際資源学部・教育文化学部・医学部保健学科・情報データ科学部 共通問題）予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。2次試験ガチャの LR は69種に等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/akitaMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに秋田大学を追加。秋田大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |

**戻し方**：`growthItems.ts` の `AKITA_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES` から akita を消す。`akitaMockPrints.ts`・`public/prints/*akita*`・`tests/akitaMockPrints.test.ts` を消して `build-previews.py` を流し直す。

### 2026-11-03 2次試験ガチャ LR に山形大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 山形大学 前期日程 英語（人文社会科学部・医学部ほか 英語を課す学部の共通問題）予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。2次試験ガチャの LR は75種に等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/yamagataMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに山形大学を追加。山形大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |

**戻し方**：`growthItems.ts` の `YAMAGATA_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES` から yamagata を消す。`yamagataMockPrints.ts`・`public/prints/*yamagata*`・`tests/yamagataMockPrints.test.ts` を消して `build-previews.py` を流し直す。

### 2026-11-04 2次試験ガチャ LR に福島大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 福島大学 前期日程 英語（経済経営学類〔令和9年度から政経学部（仮称）〕 英語・小論文選択の「英語」）予想問題（第1〜3回 × 問題／解答・解説）の6種を追加。2次試験ガチャの LR はこの6種を加えた数で等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/fukushimaMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに福島大学を追加。福島大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |

**戻し方**：`growthItems.ts` の `FUKUSHIMA_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES` から fukushima を消す。`fukushimaMockPrints.ts`・`public/prints/*fukushima*`・`tests/fukushimaMockPrints.test.ts` を消して `build-previews.py` を流し直す。

### 2026-11-04 2次試験ガチャ LR に宇都宮大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 宇都宮大学 前期日程 英語（データサイエンス経営学部・国際学部・工学部・農学部 共通）予想問題（第1〜3回。各回「問題＋解答・解説」を1冊に統合）の3種を追加。2次試験ガチャの LR はこの3種を加えた数で等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/utsunomiyaMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts`、`src/battle/core/growth.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに宇都宮大学を追加。宇都宮大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |
| PDF の棚 | 宇都宮大の予想問題は「2次 関東・中部」の棚に並ぶ | `src/battle/core/printShelves.ts` |

**戻し方**：`growthItems.ts` の `UTSUNOMIYA_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES`・`growth.ts` の旧ID正規化・`printShelves.ts` の `UNIV_REGION`・`tests/mockPrintPairs.test.ts` から utsunomiya を消す。`utsunomiyaMockPrints.ts`・`public/prints/*utsunomiya*`・`tests/utsunomiyaMockPrints.test.ts` を消して `build-previews.py` を流し直す。

### 2026-11-05 2次試験ガチャ LR に群馬大学 前期 英語 予想問題を追加

| 場所 | 変更 | ファイル |
|---|---|---|
| 2次試験ガチャの LR | 群馬大学 前期日程 英語（理工学部・医学部保健学科 共通）予想問題（第1〜3回。各回「問題＋解答・解説」を1冊に統合）の3種を追加。2次試験ガチャの LR はこの3種を加えた数で等分（LR の割合 1% は同じ）。共通テストガチャには出ない | `src/data/gunmaMockPrints.ts`（新規）、`src/battle/core/growthItems.ts`、`src/battle/core/gachaPools.ts`、`src/battle/core/growth.ts` |
| 2次試験ガチャの表示 | LR の説明文とピックアップの注意書きに群馬大学を追加。群馬大の景品の詳細にも大学名入りの「過去問・公式問題ではありません」の注意書きを出す | `src/battle/core/gachaPools.ts`、`src/data/nijiMockPrints.ts` |
| PDF の棚 | 群馬大の予想問題は「2次 関東・中部」の棚に並ぶ | `src/battle/core/printShelves.ts` |

**戻し方**：`growthItems.ts` の `GUNMA_MOCK_PRINTS`（import・ITEMS・printOf の3か所）と `gachaPools.ts` の import・`UNIV_MOCK_PRINT_IDS` から外し、`nijiMockPrints.ts` の `OTHER_MOCK_UNIVERSITIES`・`growth.ts` の旧ID正規化・`printShelves.ts` の `UNIV_REGION`・`tests/mockPrintPairs.test.ts` から gunma を消す。`gunmaMockPrints.ts`・`public/prints/*gunma*`・`tests/gunmaMockPrints.test.ts` を消して `build-previews.py` を流し直す。
