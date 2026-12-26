# まなとび アプリ版（Capacitor）キット — はじめに

このキットは **Web 版（GitHub main と同じコード）をそのまま iPhone / Android アプリにする** ための一式です。
画面のコードは作り直していません。Web 版と **同じ画面・同じ操作・同じデータ（Firebase）** で動きます。

- 元にしたコード：GitHub `mntobira/mntb-listening` main（PR #22 の内容まで）
- **GitHub のコードは変えていません。** アプリ用の追加分は、このキットの中にだけ入っています。
- 画面の見本：`docs/reference_screens/`（iPhone 13 サイズ・Safari と同じ描画エンジンで撮影）

---

## 1. Flutter 版との違い（判断材料）

| | Flutter 版 | Capacitor 版（このキット） |
|---|---|---|
| 画面の作り方 | Dart で全画面を作り直す | Web 版の画面をそのまま使う |
| Web 版との見た目の一致 | 作り直した分だけずれる（今のテスト版で差が大きい） | 同じ（`docs/reference_screens/11_app_vs_web_same.png`） |
| 新機能・修正の反映 | Web と Flutter の **2回** 作る | Web を直せば `npm run app:build` で **アプリにも入る** |
| 問題・音声・採点・対戦ロジック | Dart に移植が必要（ズレ・不具合の元） | Web 版と同じものがそのまま動く |
| Firebase のデータ | 作り方しだい（ルールの作り直しが要る場合も） | Web 版と完全に同じ（uid・ルールも同じ） |
| アプリ特有の作業 | 全部 | ログイン・アイコン・申請まわりだけ |

Flutter 自体が悪いわけではありません。**Web 版が完成しているアプリを「同じ見た目」で出す** なら、Capacitor が一番ズレません。

---

## 2. このキットで足したもの（Web 版の動きは変わりません）

| ファイル | 内容 |
|---|---|
| `capacitor.config.ts` | アプリID `com.manatobi.listening`、アプリ名「まなとび」、表示するのは `dist/`（Web 版のビルド） |
| `ios/` `android/` | Xcode / Android Studio のプロジェクト（`npx cap add` で作成済み・`dist` 同期済み） |
| `src/native/platform.ts` | 「アプリの中か」を判定（Web では常に false） |
| `src/native/nativeAuth.ts` | **アプリ版のログイン**。Google はアプリ内の画面でのログインを禁止しているため、端末のログイン画面で認証してから Web 版と同じ Firebase にログインする（uid は Web と同じ） |
| `src/native/nativeShell.ts` | ステータスバー・起動画面・Android の戻るボタン |
| `src/utils/googleAuth.ts` | アプリの中のときだけ `nativeAuth` を使う分岐（Web は従来どおり） |
| `src/firebase.ts` | アプリの中のときだけ、ログイン情報の保存先を明示（iPhone で固まる対策） |
| `src/main.tsx` | アプリの中では Service Worker を使わない（古い画面が残る原因になるため） |
| `vite.config.ts` | Capacitor の部品を firebase と同じファイルにまとめる（分けるとビルドが止まる） |
| `package.json` | `@capacitor/*`・`@capacitor-firebase/authentication` と、`app:build` / `app:ios` / `app:android` |

確認済み（このキットの状態で）：
- `npx tsc --noEmit` 0件、`vite build` 成功、`npx cap sync` 成功（iOS・Android 両方）
- アプリの中を想定した表示（Safari エンジン・iPhone 13 サイズ）で、Web 版と同じ画面が出て、エラー 0、Service Worker なし
- Web として開いたときは今までどおり（Service Worker あり・同じ画面）

**まだ実機では動かしていません**（Mac / Xcode がこちらに無いため）。下の手順で実機確認してください。

---

## 2-2. 広告（AdMob）

| 広告 | どこに出るか | 状態 |
|---|---|---|
| リワード | ガチャの「動画で1回」。最後まで見ると1回引ける（途中で閉じたら回数は減らない） | 実装済み（AdMob） |
| インタースティシャル（全画面） | 有効にした場合、対戦・演習の結果から次へ進むときの**区切りだけ** | 実装済み・現在は OFF（`ENABLE_INTERSTITIAL_AD`） |
| バナー | iOS の対象画面では下部（320×50）。Web は画面確認用の予約枠のみ | **Android は広告も枠も全画面で無効**。`VITE_ADS_BANNER=1` でも復活しない |

出しすぎないための決まり（`.env` で変えられる）：インストール直後の2回は出さない／3回の区切りに1回／前回から3分以上あける／読み込めていなければ待たずに進む。
広告はアプリ版だけで、Web 版には出ません。利用規約・プライバシーポリシーの文面も、アプリ版のときだけ広告ありの文に切り替わります。

追加・変更したファイル：`src/ads/interstitialAd.ts`（新）、`src/ads/breakpoint.ts`（新）、`src/native/admob.ts`（新）、`src/ads/adConfig.ts`、`src/App.tsx`（演習の結果の次の行動）、`src/battle/ui/BattleResult.tsx`（対戦の結果のボタン）、`src/features/legal/legalText.ts`、`Info.plist`／`AndroidManifest.xml`（AdMob アプリID・ATT の説明文）。

<a id="android-admob-banner-fix"></a>

### Android：バナー重なりの修正版を公開・再審査する

AdMob の指摘対象は Android 版 `1.0.7`（通知の修正期限：2027-01-07）。バナーが WebView の前面に描画されるため、ガチャの「コレクション・提供割合」などの HTML ダイアログだけを調整しても重なりを防げません。この修正では Android のネイティブバナーを読み込まず、広告用の余白も空けません。ガチャで利用者が選ぶリワード広告は別の表示経路で、変更していません。

1. Play Console の全トラックで使用済みの最大 `versionCode` を確認し、`android/app/build.gradle` でそれより大きい未使用の値を設定します。`versionName` も修正版（例：公開版が `1.0.7` で、それより新しい版がなければ `1.0.8`）にします。リポジトリの既定値は公開版の番号を示していません。アプリIDや署名鍵は変えません。
2. リスニング専用 Firebase の本番設定、既存の Android 用 `google-services.json` と署名設定を使い、`npm ci` → `npm run build` → `npx cap sync android` を実行します。Android Studio または `cd android && ./gradlew bundleRelease` で署名済み AAB を作ります。古い `assets/public` や検証用 `build:demo` の出力は提出しません。
3. Android 実機の内部テストで、ホーム → ガチャ →「提供割合」を開き、下までスクロールし、タブ変更・閉じる・再表示・バックグラウンドからの復帰を確認します。ホームや演習にもバナーや空の広告帯が出ないことを確認します。「動画で1回」を確認する場合はテスト広告を使います。
4. 修正版を Google Play で公開し、ストアから更新できることを確認します。その後 [AdMob ポリシー センター](https://support.google.com/admob/answer/10448709?hl=ja) → 該当の Android アプリの「修正」→「審査プロセスを開始」で「修正を含むアプリの新しいバージョンをアップロードしました」を選びます。内部テストへのアップロードだけで再審査を申請しません。旧版 `1.0.7` はこの変更だけでは更新されません。

### 広告ID管理一覧（本番用）
- **iOS App ID**: `ca-app-pub-9838177330528377~3742078035`
- **iOS バナー広告ID**: `ca-app-pub-9838177330528377/8564913897`
- **iOS インタースティシャル広告ID**: `ca-app-pub-9838177330528377/7060260538`
- **iOS リワード広告ID**: `ca-app-pub-9838177330528377/1014650376`（Phase 2予定）
- **Android**：設定は `capacitor.config.ts` と `src/utils/adConfig.ts` を参照。既存バナーのユニットIDがあっても Android からはバナーをリクエストしません。

**本番の前に必ず**：AdMob でアプリとユニットを作り、`Info.plist` の `GADApplicationIdentifier`・`AndroidManifest.xml` の `APPLICATION_ID`・`.env` の各 `UNIT_ID` を本番の値に、`VITE_ADS_TESTING=false` にする。


---

## 3. 手順（Mac で）

### 必要なもの
- Mac（Xcode 16.3 以上）、Node.js 20 以上
- Android は Android Studio
- Firebase プロジェクト（Web 版と同じもの）、Apple Developer アカウント

### ★前のバージョンが出るとき（古い画面・クレジットが無い など）
アプリの中身は `ios/App/App/public`（Android は `android/app/src/main/assets/public`）にコピーされたものが使われます。
前のキットのフォルダに上書きしたり、ビルドせずに Xcode を開くと、**前の画面のまま**になります。
1. 前のキットのフォルダは使わず、新しい ZIP を**別のフォルダ**に展開する
2. `npm install` → **`npm run app:ios`**（＝ビルド → iOS へコピー → Xcode が開く）
3. Xcode で **Product → Clean Build Folder**（⇧⌘K）
4. 端末（またはシミュレータ）から**前のアプリを削除**してから ▶
5. アプリの「使い方」を一番下までスクロール →「クレジット」の下に **ビルド 日時** が出る。ZIP と同じ日時なら最新です
   （この ZIP には、ビルド済みの `ios/App/App/public` も入れてあります。日時：2026-10-06 15:48 JST）

### 手順
1. このフォルダで `npm install`
2. `.env` を作る（Web 版と同じ `VITE_FIREBASE_*`。`.env.example` 参照）
3. **Firebase コンソールで iOS アプリを追加**（バンドルID `com.manatobi.listening`）
   - `GoogleService-Info.plist` を `ios/App/App/` に置き、Xcode で App フォルダにドラッグして追加
   - `ios/App/App/Info.plist` の URL スキーム（`com.googleusercontent.apps.…`）が、plist の `REVERSED_CLIENT_ID` と同じか確かめる
4. **Firebase コンソールで Android アプリを追加**（パッケージ名 `com.manatobi.listening`。`jp.` ではない）
   - `google-services.json` を `android/app/` に置く（SHA を登録したあとで**ダウンロードし直したもの**）
   - SHA-1 と SHA-256 を**3種類とも**登録する（どれか1つでも欠けると、その配り方のアプリだけ Google ログインが失敗する）
     | 種類 | どこで見るか | 使われる場面 |
     |---|---|---|
     | デバッグ鍵 | `cd android && ./gradlew signingReport` の `debug` | Android Studio から実機に入れたとき |
     | アップロード鍵 | 同じく `release`（または `keytool -list -v -keystore <upload.jks>`） | 自分で署名した APK |
     | **Play のアプリ署名鍵** | Play Console → アプリの完全性 → アプリの署名 | **Play ストア・内部テストから入れたとき（ここが漏れやすい）** |
   - 失敗したときの画面の `[NA-SHA1]` は「SHA が未登録」、`[NA-PROVIDER]` `[NA-SDK]` は「アプリ側の設定」、`[NA-CONFIG]` は「json / plist が無い」（`src/native/nativeAuthError.ts`）
5. Firebase の Authentication で Google と Apple を有効にする（Web 版で済んでいれば不要）
6. Apple でサインイン：Xcode の Signing & Capabilities で「Sign in with Apple」を追加
7. `npm run app:ios` → Xcode が開く → 実機を選んで ▶（Android は `npm run app:android`）
8. TestFlight：Xcode の Product → Archive → Distribute App

### Web 版を直したあとの反映
Web 版のコードを更新したら、このキットの `src/` などを差し替えて **`npm run app:build`** を実行するだけです（`src/native/` と上の表のファイルは残す）。

---

## 4. 実機で確認すること
- [ ] 「使い方」の一番下に「クレジット（夕凪・風の列車・カナリアスキップ）」と「ビルド 日時」が出る
- [ ] 起動してタイトル→ホームが Web 版と同じ（`docs/reference_screens/` と見比べる）
- [ ] 画面の上（時計・ノッチ）と下（ホームバー）に、ボタンが隠れない
- [ ] Google ログイン → 端末のログイン画面が出て、戻るとログイン済み
- [ ] Apple でサインイン
- [ ] リスニングの音声が鳴る（最初の1回は画面をタップしてから鳴る仕様）
- [ ] 対戦（AI・フレンド・全国）、フレンドコードの長押しペースト
- [ ] アプリを閉じて開き直してもログインが残る
- [ ] Android の戻るボタンで前の画面に戻る
- [ ] 装備を付けて「外す」で外せる（マイページの部位一覧・持ちもの）
- [ ] ガチャの「動画で1回」でテスト広告が出て、最後まで見ると1回引ける／途中で閉じると回数が減らない
- [ ] 対戦・演習の結果から進むときに、たまにテスト広告（全画面）が出る。問題を解いている最中には出ない
- [ ] iPhone で最初に「トラッキングの許可」が出る（断っても使える）

---

## 5. 注意
- **AI の作業でこのキットを「Flutter に変換」しないでください。** 変換すると Web 版と別物になります。
- `ios/App/App/public` と `android/app/src/main/assets/public` は `npm run app:build` で毎回作り直されるので、直接いじらない。
- アプリIDを変える場合は `capacitor.config.ts` の `appId` と、Xcode / Android の ID、Firebase の登録を全部そろえる。
