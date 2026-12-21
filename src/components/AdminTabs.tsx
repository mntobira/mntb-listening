/**
 * 運営の管理画面：各タブの中身。数字はすべて AdminAnalysis（adminAnalytics.ts）から受け取るだけ。
 */
import { Fragment, useState } from 'react';
import { AlertTriangle, Bug, CalendarDays, Clock, Download, Flame, Headphones, Layers, Lightbulb, Puzzle, Smartphone, Target, Timer, TrendingUp, Users } from 'lucide-react';
import {
  Badge, Card, Columns, CsvButton, DeltaChip, Donut, Heatmap, HBars, Kpi, Meter, Segmented, StatBox, TONE, AreaChart, CHART_COLORS,
} from './AdminCharts';
import { buildAnalysisCsv, buildInsightCards, deltaOf, RETENTION_DAYS, type AdminAnalysis } from '../utils/adminAnalytics';
import { buildFormatCsv, buildListeningCsv, buildQuestionCsv, WEEKDAY_LABELS } from '../utils/solveStatsAnalytics';

const dash = (v: number | null, unit = '') => (v === null ? '—' : `${v}${unit}`);
const fmt = (n: number) => n.toLocaleString('ja-JP');
const dl = <Download key="i" size={14} aria-hidden="true" />;

type Metric = 'installs' | 'answers' | 'acc' | 'min';

export function SummaryTab({ a }: { a: AdminAnalysis }) {
  const [metric, setMetric] = useState<Metric>('installs');
  const { cur, prev } = a.compare;
  const r = a.filter.range;
  const dInst = prev ? deltaOf(cur.installs, prev.installs) : null;
  const dSess = prev ? deltaOf(cur.sessions, prev.sessions) : null;
  const dAns = prev ? deltaOf(cur.answers, prev.answers) : null;
  const dAcc = prev ? deltaOf(cur.accPct, prev.accPct) : null;
  const dMin = prev ? deltaOf(cur.avgMin, prev.avgMin) : null;
  const cards = buildInsightCards(a);
  const series: Record<Metric, { label: string; values: Array<number | null>; color: string; unit: string }> = {
    installs: { label: '使った端末数', values: a.daily.map((d) => d.installs), color: CHART_COLORS[0], unit: '台' },
    answers: { label: '解いた問題数', values: a.daily.map((d) => d.answers), color: CHART_COLORS[1], unit: '問' },
    acc: { label: '正答率', values: a.daily.map((d) => d.accPct), color: CHART_COLORS[3], unit: '%' },
    min: { label: '学習した合計時間', values: a.daily.map((d) => d.minutes), color: CHART_COLORS[2], unit: '分' },
  };
  const s = series[metric];
  const cmp = prev ? undefined : (a.compare.prevReason ?? undefined);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        <Kpi label="使った端末" value={fmt(cur.installs)} unit="台" icon={<Users size={15} />} tint="info" delta={<DeltaChip diff={dInst?.diff ?? null} unit="台" />} sub={r ? `前の${r}日比` : undefined} />
        <Kpi label="利用した回数" value={fmt(cur.sessions)} unit="回" icon={<Flame size={15} />} tint="warn" delta={<DeltaChip diff={dSess?.diff ?? null} unit="回" />} />
        <Kpi label="解いた問題" value={fmt(cur.answers)} unit="問" icon={<Puzzle size={15} />} tint="good" delta={<DeltaChip diff={dAns?.diff ?? null} unit="問" />} />
        <Kpi label="正答率" value={dash(cur.accPct)} unit="%" icon={<Target size={15} />} tint="good" delta={<DeltaChip diff={dAcc?.diff ?? null} unit="pt" />} />
        <Kpi label="1回の利用時間" value={dash(cur.avgMin)} unit="分" icon={<Timer size={15} />} tint="info" delta={<DeltaChip diff={dMin?.diff ?? null} unit="分" />} />
        <Kpi label="はじめての端末" value={fmt(a.newReturning.fresh)} unit="台" icon={<TrendingUp size={15} />} tint="warn" sub={`戻ってきた ${fmt(a.newReturning.returning)}台`} />
      </div>
      {cmp && <p className="text-xs text-[#5A6573]">※ {cmp}。</p>}

      <Card title="気づき（データから自動で出しました）" icon={<Lightbulb size={16} />} tint="warn" hint="件数が少ないものは言い切らず、出していません。">
        <ul className="space-y-2">
          {cards.map((c) => (
            <li key={c.title} className={`rounded-2xl border p-3 ${TONE[c.tone].bg} ${TONE[c.tone].bd}`}>
              <p className={`text-xs font-bold ${TONE[c.tone].fg}`}>{c.tone === 'good' ? '👍 ' : c.tone === 'warn' ? '⚠️ ' : c.tone === 'info' ? '💡 ' : ''}{c.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#1C2A39]">{c.text}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="日ごとの推移" icon={<CalendarDays size={16} />} tint="info">
        <Segmented<Metric> label="見る数字" value={metric} onChange={setMetric}
          options={[{ value: 'installs', label: '端末数' }, { value: 'answers', label: '解答数' }, { value: 'acc', label: '正答率' }, { value: 'min', label: '学習時間' }]} />
        <p className="text-xs font-bold text-[#3E4C5B]">{s.label}（{s.unit}）</p>
        <AreaChart values={s.values} labels={a.daily.map((d) => d.label)} color={s.color} ariaLabel={`日ごとの${s.label}`} format={(v) => `${fmt(v)}${s.unit}`} />
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card title="新しい人と戻ってきた人" icon={<Users size={16} />} tint="good">
          <Donut ariaLabel="新規と戻ってきた端末の割合" centerTop={`${fmt(cur.installs)}台`} centerBottom="合計"
            items={[{ label: `はじめて ${a.newReturning.fresh}台`, value: a.newReturning.fresh }, { label: `戻ってきた ${a.newReturning.returning}台`, value: a.newReturning.returning }]} />
        </Card>
        <Card title="何を解いているか" icon={<Layers size={16} />} tint="warn">
          <Donut ariaLabel="形式ごとの解答数の割合" centerTop={`${fmt(a.formatShare.reduce((t, x) => t + x.value, 0))}問`} centerBottom="解答" items={a.formatShare} />
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        <CsvButton icon={dl} label="分析まとめのCSV" name="analysis" make={() => buildAnalysisCsv(a)} />
        <CsvButton icon={dl} label="形式別CSV" name="format_stats" make={() => buildFormatCsv(a.rep)} />
        <CsvButton icon={dl} label="問題別CSV" name="question_stats" make={() => buildQuestionCsv(a.rep)} />
        <CsvButton icon={dl} label="聞き方のCSV" name="listening_stats" make={() => buildListeningCsv(a.rep)} />
      </div>
    </div>
  );
}

export function KeepTab({ a }: { a: AdminAnalysis }) {
  const ret = a.retention;
  const e = a.engAll;
  return (
    <div className="space-y-3">
      <Card title="戻ってきた人の割合（継続カーブ）" icon={<TrendingUp size={16} />} tint="good"
        hint={`初めて使った日から${RETENTION_DAYS.join('・')}日後の、その日にまた使った端末の割合。読み込めた期間に初めて来た ${fmt(a.retentionCohort)}台が対象です。`}>
        {a.retentionCohort < 10 ? <p className="text-xs text-[#5A6573]">まだ端末数が少なく（10台未満）、割合は出していません。</p> : (
          <Columns ariaLabel="継続カーブ" color={CHART_COLORS[1]} items={ret.map((x) => ({ label: `${x.day}日後`, value: x.pct ?? 0, text: x.pct === null ? '—' : `${x.pct}%` }))} />
        )}
        <ul className="text-xs text-[#5A6573]">{ret.map((x) => <li key={x.day}>{x.day}日後：{x.retained}/{x.eligible}台</li>)}</ul>
        <p className="text-xs text-[#5A6573]">D7 {dash(a.out.d7.ratePct, '%')}／D30 {dash(a.out.d30.ratePct, '%')}（「その日以降に来た」基準の従来の数字）</p>
      </Card>
      <Card title="来た日数ごとの端末数" icon={<CalendarDays size={16} />} tint="info" hint="続けている人の分布（読み込んだ全期間）。">
        <Columns ariaLabel="来た日数ごとの端末数" color={CHART_COLORS[0]} items={e.activeDaysBuckets.map((b) => ({ label: b.label, value: b.installs }))} />
      </Card>
      <Card title="連続して使った日数（ストリーク）" icon={<Flame size={16} />} tint="warn" hint={`端末ごとの最長の連続日数。いちばん長い人は ${e.longestStreak}日。`}>
        <Columns ariaLabel="最長の連続日数ごとの端末数" color={CHART_COLORS[2]} items={e.streakBuckets.map((b) => ({ label: b.label, value: b.installs }))} />
      </Card>
      <Card title="使い方の偏り" icon={<Users size={16} />} tint="info">
        <div className="grid grid-cols-2 gap-2">
          <StatBox label="上位2割の端末の割合" value={a.concentration.top20SharePct === null ? '—（5台未満）' : `${a.concentration.top20SharePct}%`} sub="解答数の占め方" />
          <StatBox label="1台あたり解答（中央値）" value={a.concentration.medianAnswers === null ? '—' : `${Math.round(a.concentration.medianAnswers)}問`} sub={`${fmt(a.concentration.installs)}台`} />
        </div>
        <p className="text-xs font-bold text-[#3E4C5B]">1回の利用時間</p>
        <Columns ariaLabel="1回の利用時間の分布" color={CHART_COLORS[4]} items={a.durationDist.map((b) => ({ label: b.label, value: b.count }))} />
      </Card>
      <CsvButton icon={dl} label="分析まとめのCSV" name="analysis" make={() => buildAnalysisCsv(a)} />
    </div>
  );
}

export function TimeTab({ a }: { a: AdminAnalysis }) {
  const maxPart = Math.max(1, ...a.parts.map((p) => p.sessions));
  return (
    <div className="space-y-3">
      <Card title="いつ使われているか" icon={<Clock size={16} />} tint="info" hint={`日本時間（JST）。記録の時刻が分かる ${fmt(a.timedSessions)}回ぶん。`}>
        {a.timedSessions === 0 ? <p className="text-xs text-[#5A6573]">時刻つきのデータがまだありません。</p> : <Heatmap grid={a.heat} max={a.heatMax} weekdays={WEEKDAY_LABELS} />}
        {a.peak && <p className="text-xs text-[#1C2A39]">いちばん多いのは <b>{WEEKDAY_LABELS[a.peak.weekday]}曜日 {a.peak.hour}時台</b>（{a.peak.count}回）。</p>}
      </Card>
      <Card title="時間帯ごとの利用と正答率" icon={<Target size={16} />} tint="good">
        <ul className="space-y-3">
          {a.parts.map((p) => (
            <li key={p.id}>
              <div className="flex items-baseline justify-between gap-2 text-xs"><span className="font-bold text-[#1C2A39]">{p.label}（{p.hours}）</span><span className="tabular-nums text-[#3E4C5B]">{p.sessions}回・{dash(p.sharePct, '%')}</span></div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#F3ECDD]"><div className="h-full rounded-full" style={{ width: `${Math.round((p.sessions / maxPart) * 100)}%`, background: CHART_COLORS[0] }} /></div>
              <p className="mt-0.5 text-xs text-[#5A6573]">解答 {p.answers}問・正答率 {dash(p.accPct, '%')}{p.answers < 30 && p.answers > 0 ? '（少なめ）' : ''}</p>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="平日と休日" icon={<CalendarDays size={16} />} tint="warn">
        <div className="grid grid-cols-2 gap-2">
          {a.dayTypes.map((d) => <Fragment key={d.label}><StatBox label={d.label} value={`${dash(d.sharePct, '%')}`} sub={`${d.sessions}回・正答率 ${dash(d.accPct, '%')}`} /></Fragment>)}
        </div>
      </Card>
      <CsvButton icon={dl} label="分析まとめのCSV" name="analysis" make={() => buildAnalysisCsv(a)} />
    </div>
  );
}

export function FormatTab({ a }: { a: AdminAnalysis }) {
  const rep = a.rep;
  return (
    <div className="space-y-3">
      <p className="text-xs text-[#5A6573]">解き方の記録 {rep.sessions}回・{rep.installs}台ぶん。全体の正答率は {dash(a.overallAccPct, '%')}。バッジは全体と比べた目安です（解答20問未満は「データ少なめ」）。</p>
      {rep.formats.length === 0 && <p className="text-xs text-[#5A6573]">まだデータがありません。</p>}
      {rep.formats.map((f) => {
        const b = a.formatBadges[f.format]!;
        return (
          <Fragment key={f.format}>
          <Card title={f.label} icon={<Layers size={16} />} tint={b.tone}>
            <div className="flex flex-wrap items-center gap-2"><Badge tone={b.tone}>{b.text}</Badge><span className="text-xs tabular-nums text-[#3E4C5B]">解答 {fmt(f.answered)}問</span></div>
            <div><div className="mb-1 flex justify-between text-xs"><span className="text-[#3E4C5B]">正答率</span><b className="tabular-nums text-[#1C2A39]">{dash(f.accPct, '%')}</b></div>
              <Meter pct={f.accPct} label={`${f.label}の正答率`} color={b.tone === 'warn' ? CHART_COLORS[2] : CHART_COLORS[1]} /></div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <StatBox label="1問の平均" value={f.avgSec === null ? '—' : `${f.avgSec}秒`} />
              <StatBox label="時間切れ" value={dash(f.timeoutPct, '%')} />
              <StatBox label="最後まで解いた" value={f.opened ? `${dash(f.donePct, '%')}` : '—'} sub={f.opened ? `${f.done}/${f.opened}回` : undefined} />
              <StatBox label="選び直し/100問" value={dash(f.changesPer100)} />
              <StatBox label="解説を読んだ秒" value={f.avgExplSec === null ? '—' : `${f.avgExplSec}秒`} sub={`${f.explCount}回`} />
            </div>
          </Card>
          </Fragment>
        );
      })}
      <Card title="モードごとの解答" icon={<Puzzle size={16} />} tint="info">
        <HBars ariaLabel="モードごとの解答数" color={CHART_COLORS[4]} items={rep.modes.map((m) => ({ label: m.label, value: m.answered, text: `${fmt(m.answered)}問・${dash(m.sharePct, '%')}`, sub: `正答率 ${dash(m.accPct, '%')}` }))} />
      </Card>
      <CsvButton icon={dl} label="形式別CSV" name="format_stats" make={() => buildFormatCsv(rep)} />
    </div>
  );
}

export function QuestionTab({ a }: { a: AdminAnalysis }) {
  const q = a.question; const rep = a.rep;
  return (
    <div className="space-y-3">
      <p className="text-xs text-[#5A6573]">5問以上の解答がある問題 {q.total}問が対象。「小問:選んだ選択肢」で間違いを見ます。</p>
      <Card title="問題の難しさの分布" icon={<Puzzle size={16} />} tint="info" hint={`正答率ごとの問題数。95%以上の易しい問題は ${q.easyCount}問。`}>
        {q.total === 0 ? <p className="text-xs text-[#5A6573]">まだデータがありません。</p> : <Columns ariaLabel="問題の正答率の分布" color={CHART_COLORS[0]} items={q.hist.map((b) => ({ label: b.label, value: b.count }))} />}
      </Card>
      <Card title="引っかけになっている問題" icon={<AlertTriangle size={16} />} tint="warn" hint="間違いの6割以上が同じ選択肢に集まっている問題。選択肢や解説の見直し候補です。">
        {q.traps.length === 0 ? <p className="text-xs text-[#5A6573]">該当する問題はまだありません。</p> : (
          <ul className="space-y-2">{q.traps.map((t) => (
            <li key={t.key} className="rounded-2xl bg-[#FCF5E9] p-3">
              <p className="break-all text-xs font-bold text-[#1C2A39]">{t.key}</p>
              <p className="mt-0.5 text-xs text-[#3E4C5B]">正答率 {dash(t.accPct, '%')}・解答 {t.answered}問</p>
              <p className="mt-0.5 text-xs text-[#7A4100]">間違いの {t.topSharePct}% が小問 {t.topWrong[0]!.sub} の「{t.topWrong[0]!.ans}」</p>
            </li>))}</ul>
        )}
      </Card>
      <Card title="時間がかかって間違える問題" icon={<Timer size={16} />} tint="warn" hint={`平均秒が中央値（${q.medianSec ?? '—'}秒）の1.5倍以上で、正答率60%未満。`}>
        {q.slowLow.length === 0 ? <p className="text-xs text-[#5A6573]">該当する問題はまだありません。</p> : (
          <ul className="space-y-2">{q.slowLow.map((t) => (
            <li key={t.key} className="rounded-2xl bg-[#FCF5E9] p-3"><p className="break-all text-xs font-bold text-[#1C2A39]">{t.key}</p><p className="mt-0.5 text-xs text-[#3E4C5B]">平均 {dash(t.avgSec)}秒・正答率 {dash(t.accPct, '%')}・解答 {t.answered}問</p></li>))}</ul>
        )}
      </Card>
      <Card title="正答率が低い問題ベスト10" icon={<Target size={16} />} tint="warn">
        {rep.hardest.length === 0 ? <p className="text-xs text-[#5A6573]">まだデータがありません。</p> : (
          <ul className="space-y-2">{rep.hardest.map((t, i) => (
            <li key={t.key} className="rounded-2xl border border-[#EADFCB] bg-white p-3">
              <p className="break-all text-xs font-bold text-[#1C2A39]"><span className="mr-1.5 tabular-nums text-[#5A6573]">{i + 1}.</span>{t.key}</p>
              <div className="mt-1.5"><Meter pct={t.accPct} label="正答率" color={CHART_COLORS[3]} /></div>
              <p className="mt-1 text-xs tabular-nums text-[#3E4C5B]">正答率 {dash(t.accPct, '%')}・解答 {t.answered}問・平均 {dash(t.avgSec)}秒</p>
              <p className="mt-0.5 break-all text-xs text-[#5A6573]">間違い：{t.topWrong.map((w) => `${w.sub}→${w.ans}（${w.count}回）`).join('、') || '—'}</p>
            </li>))}</ul>
        )}
      </Card>
      <CsvButton icon={dl} label="問題別CSV" name="question_stats" make={() => buildQuestionCsv(rep)} />
    </div>
  );
}

export function ListenTab({ a }: { a: AdminAnalysis }) {
  const l = a.rep.listening;
  return (
    <div className="space-y-3">
      <Card title="リスニングの聞き方" icon={<Headphones size={16} />} tint="info" hint="聞き返しが多い＝聞き取りに自信がない問題・形式のサイン。形式別の正答率と合わせて見ます。">
        <div className="grid grid-cols-2 gap-2">
          <StatBox label="解いている最中の再生" value={`${fmt(l.plays)}回`} />
          <StatBox label="聞き返し" value={`${fmt(l.replays)}回`} sub={`再生の ${dash(l.replayPct, '%')}`} />
          <StatBox label="解説で聞き直し" value={`${fmt(l.reviewPlays + l.reviewReplays)}回`} />
          <StatBox label="5秒戻し" value={`${fmt(l.seekbacks + l.reviewSeekbacks)}回`} />
          <StatBox label="スクリプトを開いた" value={`${fmt(l.scripts + l.reviewScripts)}回`} />
        </div>
        <Donut ariaLabel="聞き返しの割合" centerTop={dash(l.replayPct, '%')} centerBottom="聞き返し"
          items={[{ label: `最初の1回 ${l.plays}`, value: l.plays }, { label: `聞き返し ${l.replays}`, value: l.replays }]} />
      </Card>
      <CsvButton icon={dl} label="聞き方のCSV" name="listening_stats" make={() => buildListeningCsv(a.rep)} />
    </div>
  );
}

export function ScreenTab({ a }: { a: AdminAnalysis }) {
  const e = a.engCur; const err = a.errorStats;
  return (
    <div className="space-y-3">
      <Card title="どの画面にいる時間が長いか" icon={<Clock size={16} />} tint="info">
        <HBars ariaLabel="画面ごとの滞在時間の割合" color={CHART_COLORS[0]} items={a.screenShare.map((s) => ({ label: s.name, value: s.sec, text: `${s.sharePct}%・${fmt(s.sec)}秒` }))} />
      </Card>
      <Card title="よく開かれる画面" icon={<Layers size={16} />} tint="good">
        <ul className="space-y-1.5">{e.topScreens.length === 0 && <li className="text-xs text-[#5A6573]">まだデータがありません。</li>}
          {e.topScreens.map((s) => <li key={s.name} className="flex items-baseline justify-between gap-2 text-xs"><span className="min-w-0 break-all font-bold text-[#1C2A39]">{s.name}</span><span className="shrink-0 tabular-nums text-[#3E4C5B]">{fmt(s.visits)}回・平均{dash(s.avgSec)}秒</span></li>)}</ul>
      </Card>
      <Card title="エラー" icon={<Bug size={16} />} tint="warn">
        <div className="grid grid-cols-3 gap-2">
          <StatBox label="件数" value={fmt(err.total)} />
          <StatBox label="100回あたり" value={dash(err.per100)} />
          <StatBox label="あった利用" value={dash(err.sessionsWithErrorPct, '%')} />
        </div>
        <HBars ariaLabel="エラーの種類" color={CHART_COLORS[3]} items={e.topErrors.map((x) => ({ label: x.code, value: x.count, text: `${x.count}件` }))} />
      </Card>
      <Card title="端末の種類" icon={<Smartphone size={16} />} tint="info">
        <ul className="space-y-2">{a.platformRows.length === 0 && <li className="text-xs text-[#5A6573]">まだデータがありません。</li>}
          {a.platformRows.map((p) => (
            <li key={p.platform} className="rounded-2xl bg-[#FCF5E9] p-3"><p className="text-xs font-bold text-[#1C2A39]">{p.label}</p>
              <p className="mt-0.5 text-xs tabular-nums text-[#3E4C5B]">{p.installs}台・{p.sessions}回・平均{dash(p.avgMin)}分・ログイン{dash(p.signedInPct, '%')}・正答率{dash(p.accPct, '%')}</p></li>))}</ul>
      </Card>
      <Card title="アプリのバージョン別" icon={<Bug size={16} />} tint="muted" hint="利用回数の多い上位5つ。エラー率の違いで、更新を促す相手が分かります。">
        <ul className="space-y-2">{a.versions.length === 0 && <li className="text-xs text-[#5A6573]">まだデータがありません。</li>}
          {a.versions.map((v) => (
            <li key={v.version} className="rounded-2xl bg-[#FCF5E9] p-3"><p className="break-all text-xs font-bold text-[#1C2A39]">{v.version}</p>
              <p className="mt-0.5 text-xs tabular-nums text-[#3E4C5B]">{v.installs}台・{v.sessions}回・平均{dash(v.avgMin)}分・エラー{dash(v.errPer100)}/100回・正答率{dash(v.accPct, '%')}</p></li>))}</ul>
      </Card>
      <CsvButton icon={dl} label="分析まとめのCSV" name="analysis" make={() => buildAnalysisCsv(a)} />
    </div>
  );
}
