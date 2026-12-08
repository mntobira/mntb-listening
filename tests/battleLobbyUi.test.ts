/**
 * F10（2026-11-05）対戦の部屋の画面のつなぎ（ソースの見張り＋単元名の作り方）。
 *   全国対戦 → 教科を決めずにマッチ → 対戦の部屋（2人が単元をえらぶ → どちらかで試合）
 *   → 結果の「対戦の部屋に戻る」で同じ部屋（同じ相手）に戻ってもう1回。
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lobbyPickTitle, lobbyUnitTitle } from '../src/battle/ui/lobbyPickTitle';

const mode = readFileSync('src/battle/ui/BattleMode.tsx', 'utf8');
const room = readFileSync('src/battle/ui/BattleRoomScreen.tsx', 'utf8');
const lobby = readFileSync('src/battle/ui/BattleLobbyRoom.tsx', 'utf8');
const matching = readFileSync('src/battle/ui/BattleMatching.tsx', 'utf8');
const css = readFileSync('src/battle/ui/battle-lobby-room.css', 'utf8');
const friendData = readFileSync('src/battle/data/battleFriendRoom.ts', 'utf8');
const subjectSelect = readFileSync('src/battle/ui/BattleSubjectSelect.tsx', 'utf8');
const aiHook = readFileSync('src/battle/hooks/useAiBattle.ts', 'utf8');
const aiRoom = readFileSync('src/battle/ui/BattleAiRoomScreen.tsx', 'utf8');
const aiSelect = readFileSync('src/battle/ui/BattleAiSelect.tsx', 'utf8');
const battleUiCss = readFileSync('src/battle/ui/battle-lobby.css', 'utf8');

describe('F10 対戦の部屋：画面のつなぎ', () => {
  it('全国対戦ボタンは教科選びを飛ばして、対戦の部屋へのマッチに進む', () => {
    expect(mode).toMatch(/case 'national':[\s\S]{0,200}setScreen\('matching'\)/);
    expect(mode).toMatch(/<BattleMatching\s+subject=""\s+lobby/);
    expect(mode).toMatch(/setLobbyId\(id\);[\s\S]{0,60}setScreen\('lobby'\)/);
  });
  it('マッチング画面は対戦の部屋の待機列（findOrEnqueueLobby / watchLobbyCreated）を使う', () => {
    expect(matching).toContain('findOrEnqueueLobby(searchId, controller.signal)');
    expect(matching).toContain('watchLobbyCreated(searchId');
    // 画面を離れたら待機票を消す（従来どおり）
    expect(matching).toMatch(/if \(lobby\) \{[\s\S]*?if \(!doneRef\.current\) void leaveQueue\(searchId\);/);
  });
  it('部屋では各自が単元と問題数をえらび、えらんだ名前を相手にも見せる', () => {
    expect(lobby).toContain('allowQuestionCount');
    expect(lobby).toContain('setLobbyPick(lobbyId, pick)');
    expect(lobby).toContain('title: lobbyPickTitle(subject, chapterId)');
    expect(lobby).toContain('data-lobby-seat="opponent"');
  });
  it('2人ともえらんだら部屋主の端末だけが抽選して試合を作る', () => {
    expect(lobby).toMatch(/if \(!isHost \|\| !ready/);
    expect(lobby).toContain('startLobbyRound(snapshot)');
  });
  it('試合に入る合図は「開いたときより round が進んだこと」（戻った瞬間にさっきの試合へ入り直さない）', () => {
    expect(lobby).toMatch(/lobby\.round <= entryRound\.current/);
    expect(lobby).toMatch(/onEnterRef\.current\(roomId\)/);
  });
  it('部屋を出ると部屋を閉じ、相手には「相手が部屋を出ました」と出る', () => {
    expect(lobby).toContain('void leaveLobby(lobbyId)');
    expect(lobby).toContain('相手が部屋を出ました。');
    expect(mode).toMatch(/const leaveRoom = useCallback\(\(message\?: string\) => \{\s*closeLobby\(\);/);
  });
  it('単元選択と部屋を出る操作を1行にまとめ、広告下に隠れにくくする', () => {
    expect(lobby).toContain('className="lobby-footer-actions"');
    expect(lobby).toContain('data-lobby-pick');
    expect(lobby).toContain('data-lobby-leave');
    expect(css).toMatch(/\.lobby-room \.lobby-footer-actions\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
    expect(css).toMatch(/\.lobby-room \.lobby-footer-actions > button\s*\{[^}]*min-height:\s*48px/s);
    expect(css).toMatch(/@media \(max-width:\s*359px\)[\s\S]*font-size:\s*12px/);
    expect(css).toMatch(/#battle-shell\.lobby-room\s*\{\s*min-height:\s*calc\(100dvh - var\(--app-safe-top, 0px\) - var\(--app-nav-h, 76px\)\)/);
    expect(css).toMatch(/#battle-shell\.lobby-room > footer\s*\{[^}]*position:\s*fixed[^}]*bottom:\s*var\(--app-nav-h, 76px\)/s);
    expect(css).toContain('padding-bottom: calc(16px + 72px);');
  });
  it('結果の「対戦の部屋に戻る」は教科選びではなく、同じ対戦の部屋へ戻る', () => {
    expect(room).toMatch(/lobbyOfRoom \? \(\) => onBackToLobby\?\.\(lobbyOfRoom\)/);
    expect(room).toContain("'対戦の部屋に戻る（同じ相手ともう1回）'");
    expect(mode).toMatch(/onBackToLobby=\{\(id\) => \{ setRoomId\(null\); setLobbyId\(id\); setScreen\('lobby'\); \}\}/);
  });
  it('人が見つからず AI プレイヤーになったときも、希望の単元をえらんでから始める', () => {
    expect(mode).toMatch(/onGhostMatch=\{\(g\) => \{[\s\S]{0,120}setScreen\('subject-national'\)/);
  });
  it('部屋の見た目は色トークンだけ（新しい色の直書きなし）・文字は12px以上', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    for (const m of css.matchAll(/font-size:\s*(\d+)px/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(12);
    expect(lobby).not.toContain('style={{');
  });
  it('フレンドは4文字コードで同じ選択ロビーに入り、両者が選んだ後に抽選する', () => {
    expect(mode).toMatch(/case 'friend-create':[\s\S]{0,100}createFriendLobbyRoom/);
    expect(mode).toContain('kind={lobbyKind}');
    expect(friendData).toContain('export async function createFriendLobby');
    expect(friendData).toContain('export async function joinFriendLobbyByCode');
    expect(lobby).toContain('data-friend-code={lobby.joinCode}');
    expect(lobby).toContain('フレンドに伝える4文字コード');
    expect(lobby).toContain('startLobbyRound(snapshot)');
  });
  it('AIの通常選択では具体的な単元が必須で、全単元・全単元履歴から開始できない', () => {
    expect(mode).toContain('requireSpecificUnit');
    expect(subjectSelect).toMatch(/!requireSpecificUnit && <button[^>]*data-battle-unit="all"/);
    expect(subjectSelect).toContain('recent.filter((r) => !!r.chapterId)');
    expect(aiRoom).toContain('useAiBattle(subject, level, matchNo, questionCount, chapterId');
    expect(aiHook).toContain('drawQuestionIds(subject, rules, seedRef.current, chapterId)');
    expect(aiHook).toContain('questionInScope(q, chapterId)');
    expect(aiHook).toContain('if (fixedKey && !chapterId)');
    expect(mode).toMatch(/setRetryIds\(ids\.slice\(0, 30\)\);[\s\S]{0,80}setScreen\('subject-ai'\)/);
  });
});

describe('短いスマホのAI強さ選択', () => {
  it('4種類のボットを縦1列のまま、選択説明・正解率・速さ・レート目安を残して圧縮する', () => {
    expect(aiSelect).toContain('AI_LEVELS.map');
    expect(aiSelect).toContain('id={`battle-ai-${level}`}');
    expect(aiSelect).toContain('battle-ai-grid');
    expect(aiSelect).toContain('正解率');
    expect(aiSelect).toContain('SPEED_LABEL[level]');
    expect(aiSelect).toContain('レート目安');
    expect(aiSelect).toContain('もどる');
    expect(battleUiCss).toMatch(/@media \(max-height: 760px\) and \(max-width: 600px\)[\s\S]*?#battle-shell\.battle-ai-select \.battle-ai-grid \{ grid-template-columns: minmax\(0, 1fr\)/);
    expect(battleUiCss).toContain('#battle-shell.battle-ai-select .battle-ai-card { min-height: 54px; padding: 6px 8px !important;');
    expect(battleUiCss).toContain('#battle-shell.battle-ai-select #battle-title > div[aria-hidden="true"] { display: none; }');
    expect(battleUiCss).not.toContain('#battle-shell.battle-ai-select #battle-title > div { display: none; }');
    expect(battleUiCss).not.toContain('#battle-shell.battle-ai-select .battle-ai-grid { grid-template-columns: repeat(2');
  });
});

describe('F10 対戦の部屋：えらんだ単元の名前', () => {
  it('単元を決めていなければ「全単元」', () => {
    expect(lobbyUnitTitle('english_grammar')).toBe('全単元');
    expect(lobbyPickTitle('english_grammar', '')).toMatch(/・全単元$/);
  });
  it('英単語の範囲は「教材名 N〜M語」', () => {
    expect(lobbyUnitTitle('english_vocab', 'vocab:lv1:1:100')).toBe('単語　共通テスト6割〜 1〜100語');
    expect(lobbyPickTitle('english_vocab', 'lv2')).toBe('英単語・英熟語・単語　共通テスト8割〜');
  });
  it('名前は部屋に保存できる長さ（80文字以内）に収める', () => {
    expect(lobbyPickTitle('english_vocab', `x${'あ'.repeat(200)}`).length).toBeLessThanOrEqual(80);
  });
});
