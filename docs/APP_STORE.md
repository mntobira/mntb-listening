# App Store 申請の確認表

（2026-10-02 更新：申請方針に戻したため Appleでサインインを復活）

App Store Review Guidelines で引っかかりやすい所と、このアプリでの対応場所。
申請前に上から順に確認する。

## 1. アプリ内で済んでいるもの（コード対応済み）

| ガイドライン | 内容 | 対応 |
|---|---|---|
| 1.2 ユーザー生成コンテンツ | 不適切な名前のフィルタ | `src/features/safety/nicknameFilter.ts`（保存時に弾く・送信時に既定名へ・表示時に伏せる） |
| 1.2 | 通報 | ランキング／フレンド／対戦結果の「…」→ 運営のフィードバック管理画面に `[通報]` で届く |
| 1.2 | ブロック | 同じメニュー。ランキング・マッチング・フレンド申請から消える（端末保存・相手に通知しない） |
| 1.2 | 運営の連絡先 | 設定 →「安全・データ」→ お問い合わせ（mailto） |
| 1.2 | 志望校（公開プロフィール） | `checkPublicText`（保存時）・`displaySafePublicText`（表示時）。初期は非公開 |
| 1.2 | クラン名 | サーバー関数 `manaClan` の create で長さ・NG語を検査、表示時も `displaySafeNickname` |
| 1.2 | 他人のアイコン画像 | Google の配信元以外は表示しない（`avatarUrl.ts`＋CSP の img-src） |
| 4.8 ログイン | Google ログインがあるので「Appleでサインイン」も必要 | `src/features/auth/AppleSignInButton.tsx`（オンボーディング・設定・ログインボタン） |
| 5.1.1(i) | プライバシーポリシーにアプリ内から行ける | 設定 →「安全・データ」→ プライバシー（`src/features/legal/legalText.ts`） |
| 5.1.1(v) | アプリ内でアカウント削除 | 設定 →「安全・データ」→ アカウントを削除（`accountDeletion.ts`。公開プロフィール削除・クラン脱退も含む） |
| 3.1.1 課金 | 課金なし・ガチャは無料コインのみ・提供割合を表示・「動画で1回」は広告SDKなし（アプリ内動画） | `GachaRoom.tsx`（提供割合ダイアログ）。**課金を足す場合は必ず App 内課金（StoreKit）にする** |
| 2.1 完成度 | 準備中の科目は選べない（フィーチャーフラグ） | `src/config/features.ts` |

## 2. 申請前に運営が行う作業（コードでは済まない）

1. **Firebase コンソール → Authentication → ログイン方法 → Apple を有効化**
   （Apple Developer で Services ID・Key を作成し、Firebase に登録。
   有効化前に Apple ボタンを押すと「準備中です」と表示される）
2. **プライバシーポリシーを公開URLに置く**（`legalText.ts` と同じ内容）→ App Store Connect に登録
3. **App Store Connect の「App のプライバシー」**：
   連絡先（メール・名前）／ユーザーID／使用状況データ（学習記録）／診断（端末情報）＝「アプリの機能」目的・トラッキングなし
   **2026-12-20 追記**：プライバシーポリシーで「個人を特定できない統計情報を第三者に提供することがある」とした。匿名の使われ方・解き方の記録（端末ごとのランダムID）を第三者へ提供する場合は、「使用状況データ」を「ユーザーに紐づかない」で申告しているか、「第三者との共有／分析・その他の目的」に該当しないかを、運営が App Store Connect（と Google Play のデータセーフティ）で確認して更新すること。実際に提供を始める前に必須。
4. **年齢区分**：ユーザー生成コンテンツあり（名前）→ 質問票で「制限なしのWebアクセスなし・UGCあり（フィルタ・通報あり）」
5. **レビュー用アカウント**：審査員がログインできる Google アカウント（または Apple でサインイン）と、
   対戦を試す手順（「AI対戦」ならひとりで試せる）をレビューメモに書く
6. **通報への対応**：フィードバック管理画面で `[通報]` を 24時間以内に確認（利用規約に書いた約束）。
   名前の差し替え・ランキングからの削除は Firebase コンソール（Admin）で行う
7. **アカウント削除依頼**：`[アカウント削除依頼] uid: …` が届いたら、Admin で
   `leaderboard_total/{uid}`・`leaderboard_chapter/*_{uid}`・`leaderboard_events`（uid 一致）・
   `battle_ranking/{uid}`・`app_users/{uid}`・`league_rewards/{uid}`・`battle_history/{uid}`（items 含む）・
   `user_achievements/{uid}`（devices 含む）・`public_study_profiles/{uid}` を 30日以内に削除（ルールでクライアントからは消せないため）

8. **本番デプロイは同時に**：`firestore.rules` と Functions（`achievements` を含む）を一緒に出す
   （ルールが `stagesCleared`/`level` をサーバー専用にしているため、片方だけだと達成数が反映されない）。
   リリースビルド `npm run build` には `VITE_FIREBASE_*` の環境変数が必要。

## 3. ネイティブ化するとき（Capacitor 等で包む場合）の注意

- **4.2 最低限の機能**：Web をそのまま包んだだけだと却下されやすい。オフラインでも学習できること
  （`public/sw.js`）、プッシュ通知や触覚フィードバックなどネイティブの価値を足すと通りやすい。
- WebView 内では Google の popup ログインが使えない → ネイティブの Google / Apple ログインプラグインに差し替える。
- `Info.plist` に使わない権限（カメラ・マイク・位置情報）の説明文を入れない（使っていない）。
- Service Worker は WKWebView では動かないことがある → オフライン対応はプラグイン側で。
