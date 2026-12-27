/**
 * 学習データの確認画面（運営専用・FeedbackAdminPanel 内）
 *
 * ボタンを押したときだけ usage_sessions（継続・画面・エラー）と solve_sessions（解き方）を
 * それぞれ最新500件ずつ取得し、端末の中で集計して表示する（通信は2クエリだけ）。
 * 読めるのは運営メールだけ（firestore.rules の isFeedbackAdmin）。個人は特定できない（匿名の端末ID）。
 * 集計は utils/adminAnalytics.ts、グラフ部品は AdminCharts.tsx、各タブの中身は AdminTabs.tsx。
 */
import { useMemo, useState } from 'react';
import { BarChart3, Clock, Gauge, Headphones, HeartPulse, Puzzle, RefreshCw, Sparkles, TrendingUp, UsersRound } from 'lucide-react';
import { collection, getDocs, limit, orderBy, query } from '../utils/firestoreMetered';
import { db } from '../firebase';
import { USAGE_COLLECTION } from '../utils/analytics';
import { SOLVE_COLLECTION } from '../utils/solveStats';
import type { SolveRow } from '../utils/solveStatsAnalytics';
import { isCurrentMeasure, sanitizeSolveRow, sanitizeUsageRow } from '../utils/measureRev';
import { buildAdminAnalysis, DEFAULT_FILTER, FETCH_LIMIT, type AdminFilter, type AdminPlatform, type UsageInput } from '../utils/adminAnalytics';
import { DISPLAY_FONT, Mascot, Segmented } from './AdminCharts';
import { TendencyTab } from './AdminTendencyTab';
import { buildLearningTendency } from '../utils/learningTendency';
import { FormatTab, KeepTab, ListenTab, QuestionTab, ScreenTab, SummaryTab, TimeTab } from './AdminTabs';

type Tab = 'summary' | 'tendency' | 'keep' | 'time' | 'format' | 'question' | 'listen' | 'screen';
const TABS: Array<{ id: Tab; label: string; icon: typeof Gauge }> = [
  { id: 'summary', label: 'まとめ', icon: Sparkles }, { id: 'tendency', label: '学習傾向', icon: UsersRound }, { id: 'keep', label: '継続', icon: TrendingUp }, { id: 'time', label: '時間帯', icon: Clock },
  { id: 'format', label: '形式', icon: Gauge }, { id: 'question', label: '問題', icon: Puzzle }, { id: 'listen', label: '聞き方', icon: Headphones }, { id: 'screen', label: '画面・端末', icon: HeartPulse },
];

export function LearningDataAdminPanel() {
  const [usage, setUsage] = useState<UsageInput[] | null>(null);
  const [solve, setSolve] = useState<SolveRow[] | null>(null);
  const [tab, setTab] = useState<Tab>('summary');
  const [filter, setFilter] = useState<AdminFilter>(DEFAULT_FILTER);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadedAt, setLoadedAt] = useState<number | null>(null);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [u, s] = await Promise.all([
        getDocs(query(collection(db, USAGE_COLLECTION), orderBy('createdAt', 'desc'), limit(FETCH_LIMIT))),
        getDocs(query(collection(db, SOLVE_COLLECTION), orderBy('createdAt', 'desc'), limit(FETCH_LIMIT))),
      ]);
      const atOf = (x: { createdAt?: { toMillis?: () => number } }) => (typeof x.createdAt?.toMillis === 'function' ? Number(x.createdAt.toMillis()) : undefined);
      setUsage(u.docs.map((d) => {
        const x = d.data() || {};
        return { at: atOf(x), appVersion: String(x.appVersion || ''), day: String(x.day || ''), install: String(x.install || ''), platform: String(x.platform || ''), signedIn: Boolean(x.signedIn),
          durationSec: Number(x.durationSec) || 0, screens: x.screens || {}, screenSec: x.screenSec || {}, errors: x.errors || {}, events: x.events || {} } as UsageInput;
      }).map(sanitizeUsageRow));
      setSolve(s.docs.map((d) => {
        const x = d.data() || {};
        return { at: atOf(x), appVersion: String(x.appVersion || ''), day: String(x.day || ''), install: String(x.install || ''), platform: String(x.platform || ''), m: x.m || {}, qn: x.qn || {}, qok: x.qok || {}, qt: x.qt || {}, qw: x.qw || {} };
      }).map(sanitizeSolveRow));
      setLoadedAt(Date.now());
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました（運営アカウントか・firestore.rules を反映したか確認）');
    } finally { setLoading(false); }
  };

  const a = useMemo(() => (usage && solve ? buildAdminAnalysis(usage, solve, filter) : null), [usage, solve, filter]);
  const tend = useMemo(() => (usage && solve ? buildLearningTendency(usage, solve, filter) : null), [usage, solve, filter]);
  const oldRows = [...(usage || []), ...(solve || [])].filter((r) => !isCurrentMeasure(r.appVersion)).length;
  const time = loadedAt ? new Date(loadedAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <section aria-label="学習データの確認" className="space-y-3 rounded-[28px] border border-[#E3D9C8] bg-gradient-to-b from-[#FFF8EA] to-[#FCF5E9] p-3.5 shadow-[0_4px_0_#E6DCCB]">
      <div className="flex items-center gap-3">
        <Mascot pose={a ? 'happy' : 'thinking'} className="h-20 w-20" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5"><BarChart3 size={16} className="text-[#2458A6]" aria-hidden="true" /><h2 className="text-base font-extrabold text-[#1C2A39]" style={DISPLAY_FONT}>まなとびの みんなの学び</h2></div>
          <p className="mt-0.5 text-xs leading-relaxed text-[#3E4C5B]">{a ? `${time} に集計しました。数字は匿名の端末ごとです。` : 'ボタンを押すと、最新のデータを集めて分析します。'}</p>
        </div>
      </div>
      <button type="button" onClick={() => void load()} disabled={loading}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#2458A6] px-4 text-sm font-bold text-white shadow-[0_3px_0_#1C4687] transition active:translate-y-[2px] active:shadow-none disabled:opacity-60">
        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} aria-hidden="true" />{loading ? '集めています…' : a ? '最新データで集計し直す' : '最新データを集計する'}
      </button>
      {error && <p role="alert" className="rounded-2xl bg-[#FDEEDB] px-3 py-2 text-xs font-bold text-[#7A4100]">{error}</p>}
      <p className="text-xs leading-relaxed text-[#5A6573]">直近の利用（使われ方・解き方それぞれ最大{FETCH_LIMIT}件）を端末の中で集計します。名前・メール・入力した文章は集めていません。「使われ方の記録」をオフにした人は含まれません。</p>

      {a && (
        <>
          {oldRows > 0 && <p className="rounded-2xl bg-[#FDEEDB] px-3 py-2 text-xs leading-relaxed text-[#7A4100]">読み込んだうち {oldRows}件は、数え方を直す前の記録です。利用時間と完走率には入れていません。1問の秒数と時間切れは、正しいと分かる分だけ使っています（回数と正答数はすべて使っています）。エラーは、直す前の記録ではログインの失敗だけです。</p>}
          <div className="space-y-2 rounded-3xl bg-white/70 p-2.5">
            <p className="text-xs font-bold text-[#3E4C5B]">期間</p>
            <Segmented<number> label="期間" value={filter.range} onChange={(v) => setFilter({ ...filter, range: v as AdminFilter['range'] })}
              options={[{ value: 7, label: '7日' }, { value: 14, label: '14日' }, { value: 30, label: '30日' }, { value: 0, label: '全部' }]} />
            <p className="text-xs font-bold text-[#3E4C5B]">端末</p>
            <Segmented<AdminPlatform> label="端末" value={filter.platform} onChange={(v) => setFilter({ ...filter, platform: v })}
              options={[{ value: 'all', label: 'すべて' }, { value: 'ios', label: 'iPhone' }, { value: 'android', label: 'Android' }, { value: 'web', label: 'Web' }]} />
            <p className="text-xs text-[#5A6573]">この条件の利用 {a.usageCount}回・解き方 {a.solveCount}回ぶん。</p>
          </div>

          <div role="tablist" aria-label="データの種類" className="-mx-1 grid grid-cols-4 gap-1.5 px-1">
            {TABS.map((t) => {
              const Icon = t.icon; const on = tab === t.id;
              return (
                <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
                  className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl border px-1 text-xs font-bold transition-colors ${on ? 'border-[#2458A6] bg-[#E7EEF8] text-[#1C4687] shadow-[0_2px_0_#C9D8EE]' : 'border-[#DDD0B8] bg-white text-[#3E4C5B]'}`}>
                  <Icon size={16} aria-hidden="true" /><span className="leading-tight">{t.label}</span>
                </button>
              );
            })}
          </div>

          {tab === 'summary' && <SummaryTab a={a} />}
          {tab === 'tendency' && tend && <TendencyTab t={tend} />}
          {tab === 'keep' && <KeepTab a={a} />}
          {tab === 'time' && <TimeTab a={a} />}
          {tab === 'format' && <FormatTab a={a} />}
          {tab === 'question' && <QuestionTab a={a} />}
          {tab === 'listen' && <ListenTab a={a} />}
          {tab === 'screen' && <ScreenTab a={a} />}
        </>
      )}
    </section>
  );
}
