/**
 * 運営の管理画面用の部品（カード・数字タイル・グラフ・バッジ）。
 *
 * ★方針★ やわらかい色・丸み・とびら君で「かわいく」、でも
 *   文字は 12px 以上・押せる所は 44px 以上・文字色はコントラスト 4.5:1 以上、グラフの色だけに頼らず数字も必ず出す。
 *   外部のグラフ部品は使わず、SVG と div だけで描く（軽く、320px でも崩れない）。
 */
import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import type { BadgeTone } from '../utils/adminAnalytics';

export const DISPLAY_FONT = { fontFamily: 'var(--mt-font-display)' } as const;
/** 白地で 3:1 以上になる色だけを使う */
export const CHART_COLORS = ['#2458A6', '#2F9461', '#B86A05', '#C93D74', '#6F5CC8', '#5A6573'] as const;

export const TONE: Record<BadgeTone, { bg: string; fg: string; bd: string }> = {
  good: { bg: 'bg-[#E3F3EA]', fg: 'text-[#14573A]', bd: 'border-[#BFE0CC]' },
  warn: { bg: 'bg-[#FDEEDB]', fg: 'text-[#7A4100]', bd: 'border-[#F2D3A8]' },
  info: { bg: 'bg-[#E7EEF8]', fg: 'text-[#1C4687]', bd: 'border-[#C9D8EE]' },
  muted: { bg: 'bg-[#EEF0F2]', fg: 'text-[#4A5563]', bd: 'border-[#D8DCE1]' },
};

const fmt = (n: number) => n.toLocaleString('ja-JP');

export function Mascot({ pose, className = 'h-20 w-20' }: { pose: string; className?: string }) {
  return <img src={`/mascots/${pose}.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" decoding="async" className={`${className} shrink-0 object-contain`} />;
}

export function Card({ title, icon, hint, children, tint = 'info' }: { title: string; icon?: ReactNode; hint?: string; children: ReactNode; tint?: BadgeTone }) {
  const t = TONE[tint];
  return (
    <section className="rounded-3xl border border-[#E3D9C8] bg-white p-3.5 shadow-[0_3px_0_#EADFCB] space-y-2.5">
      <header className="flex items-center gap-2">
        {icon && <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${t.bg} ${t.fg}`}>{icon}</span>}
        <h3 className="text-sm font-bold text-[#1C2A39]" style={DISPLAY_FONT}>{title}</h3>
      </header>
      {hint && <p className="text-xs leading-relaxed text-[#5A6573]">{hint}</p>}
      {children}
    </section>
  );
}

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  const t = TONE[tone];
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${t.bg} ${t.fg} ${t.bd}`}>{children}</span>;
}

/** 前の期間との増減。goodWhen='down' のもの（エラーなど）は減ると良い色になる */
export function DeltaChip({ diff, unit = '', goodWhen = 'up' }: { diff: number | null; unit?: string; goodWhen?: 'up' | 'down' }) {
  if (diff === null) return <span className="text-xs text-[#5A6573]">前と比較なし</span>;
  const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
  const tone: BadgeTone = dir === 'flat' ? 'muted' : dir === goodWhen ? 'good' : 'warn';
  const Icon = dir === 'up' ? ArrowUp : dir === 'down' ? ArrowDown : Minus;
  return (
    <Badge tone={tone}><Icon size={12} aria-hidden="true" className="mr-0.5" />{dir === 'flat' ? '変わらず' : `${diff > 0 ? '+' : ''}${diff}${unit}`}</Badge>
  );
}

export function Kpi({ label, value, unit, icon, sub, delta, tint = 'info' }: { label: string; value: string; unit?: string; icon: ReactNode; sub?: string; delta?: ReactNode; tint?: BadgeTone }) {
  const t = TONE[tint];
  return (
    <div className="rounded-3xl border border-[#E3D9C8] bg-white p-3 shadow-[0_3px_0_#EADFCB] min-w-0">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${t.bg} ${t.fg}`}>{icon}</span>
        <p className="text-xs font-bold text-[#3E4C5B] leading-tight">{label}</p>
      </div>
      <p className="mt-1.5 text-[22px] font-extrabold leading-none tabular-nums text-[#1C2A39]" style={DISPLAY_FONT}>{value}{unit && <span className="ml-0.5 text-xs font-bold text-[#5A6573]">{unit}</span>}</p>
      <div className="mt-1.5 min-h-[24px] flex flex-wrap items-center gap-x-1.5 gap-y-1">{delta}{sub && <span className="text-xs text-[#5A6573]">{sub}</span>}</div>
    </div>
  );
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: Array<{ value: T; label: string }>; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={String(o.value)} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={`min-h-[44px] min-w-[44px] flex-1 rounded-2xl border px-3 text-xs font-bold transition-colors ${on ? 'border-[#2458A6] bg-[#2458A6] text-white shadow-[0_2px_0_#1C4687]' : 'border-[#DDD0B8] bg-white text-[#3E4C5B] hover:bg-[#FCF5E9]'}`}>{o.label}</button>
        );
      })}
    </div>
  );
}

/** 折れ線＋面。軸の文字は SVG の外（HTML）に出して、画面が狭くても 12px を保つ */
export function AreaChart({ values, labels, color = CHART_COLORS[0], ariaLabel, format = fmt }: { values: Array<number | null>; labels: string[]; color?: string; ariaLabel: string; format?: (v: number) => string }) {
  const nums = values.filter((v): v is number => v !== null);
  const max = Math.max(1, ...nums);
  const W = 300; const H = 100; const P = 6;
  const x = (i: number) => (values.length <= 1 ? W / 2 : P + (i * (W - 2 * P)) / (values.length - 1));
  const y = (v: number) => H - P - (v / max) * (H - 2 * P);
  const segs: Array<Array<[number, number]>> = []; let cur: Array<[number, number]> = [];
  values.forEach((v, i) => { if (v === null) { if (cur.length) segs.push(cur); cur = []; } else cur.push([x(i), y(v)]); });
  if (cur.length) segs.push(cur);
  const last = nums.length ? nums[nums.length - 1]! : null;
  const mid = labels[Math.floor((labels.length - 1) / 2)] ?? '';
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs tabular-nums text-[#5A6573]">
        <span>最大 {format(max)}</span><span>最新 <b className="text-[#1C2A39]">{last === null ? '—' : format(last)}</b></span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={ariaLabel} className="mt-1 h-28 w-full overflow-visible">
        {[P, H / 2, H - P].map((gy) => <line key={gy} x1={0} x2={W} y1={gy} y2={gy} stroke="#EADFCB" strokeWidth={1} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />)}
        {segs.map((s, i) => {
          const pts = s.length === 1 ? [s[0]!, s[0]!] : s;
          const line = pts.map((p) => p.join(',')).join(' ');
          return (
            <g key={i}>
              {s.length >= 2 && <polygon points={`${s[0]![0]},${H - P} ${line} ${s[s.length - 1]![0]},${H - P}`} fill={color} opacity={0.14} />}
              <polyline points={line} fill="none" stroke={color} strokeWidth={s.length === 1 ? 7 : 2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between text-xs tabular-nums text-[#5A6573]"><span>{labels[0]}</span><span>{mid}</span><span>{labels[labels.length - 1]}</span></div>
    </div>
  );
}

/** 縦の棒（継続カーブ・分布）。数字は棒の上に必ず出す */
export function Columns({ items, color = CHART_COLORS[0], ariaLabel }: { items: Array<{ label: string; value: number; text?: string }>; color?: string; ariaLabel: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="flex items-end gap-1.5" aria-label={ariaLabel}>
      {items.map((i) => (
        <li key={i.label} className="flex min-w-0 flex-1 flex-col items-center justify-end">
          <span className="text-xs font-bold tabular-nums text-[#1C2A39]">{i.text ?? fmt(i.value)}</span>
          <span className="mt-0.5 w-full max-w-[44px] rounded-t-xl" style={{ background: color, height: `${Math.max(3, Math.round((i.value / max) * 80))}px`, opacity: i.value === 0 ? 0.25 : 1 }} />
          <span className="mt-1 text-center text-xs leading-tight text-[#3E4C5B]">{i.label}</span>
        </li>
      ))}
    </ul>
  );
}

/** 横棒。名前は棒の上に全部出す（長い名前でも切れない） */
export function HBars({ items, color = CHART_COLORS[1], ariaLabel, max }: { items: Array<{ label: string; value: number; text?: string; color?: string; sub?: string }>; color?: string; ariaLabel: string; max?: number }) {
  const m = Math.max(1, max ?? 0, ...items.map((i) => i.value));
  if (items.length === 0) return <p className="text-xs text-[#5A6573]">まだデータがありません。</p>;
  return (
    <ul className="space-y-2" aria-label={ariaLabel}>
      {items.map((i) => (
        <li key={i.label}>
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="min-w-0 break-words font-bold text-[#1C2A39]">{i.label}</span>
            <span className="shrink-0 tabular-nums text-[#3E4C5B]">{i.text ?? fmt(i.value)}</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#E6DAC2]"><div className="h-full rounded-full" style={{ width: `${Math.max(i.value > 0 ? 3 : 0, Math.round((i.value / m) * 100))}%`, background: i.color ?? color }} /></div>
          {i.sub && <p className="mt-0.5 text-xs text-[#5A6573]">{i.sub}</p>}
        </li>
      ))}
    </ul>
  );
}

export function Donut({ items, centerTop, centerBottom, ariaLabel }: { items: Array<{ label: string; value: number }>; centerTop: string; centerBottom: string; ariaLabel: string }) {
  const total = items.reduce((t, i) => t + i.value, 0);
  if (total <= 0) return <p className="text-xs text-[#5A6573]">まだデータがありません。</p>;
  let acc = 0;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative h-32 w-32 shrink-0" role="img" aria-label={ariaLabel}>
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
          <circle cx={21} cy={21} r={15.9155} fill="none" stroke="#E6DAC2" strokeWidth={6} />
          {items.map((i, k) => {
            const p = (i.value / total) * 100; const dash = Math.max(0, p - 0.8); const off = -acc; acc += p;
            return <circle key={i.label} cx={21} cy={21} r={15.9155} fill="none" stroke={CHART_COLORS[k % CHART_COLORS.length]} strokeWidth={6} strokeDasharray={`${dash} ${100 - dash}`} strokeDashoffset={off} />;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div><p className="text-base font-extrabold tabular-nums leading-none text-[#1C2A39]" style={DISPLAY_FONT}>{centerTop}</p><p className="mt-0.5 text-xs text-[#5A6573]">{centerBottom}</p></div>
        </div>
      </div>
      <ul className="min-w-[140px] flex-1 space-y-1.5">
        {items.map((i, k) => (
          <li key={i.label} className="flex items-start gap-2 text-xs">
            <span aria-hidden="true" className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: CHART_COLORS[k % CHART_COLORS.length] }} />
            <span className="min-w-0 flex-1 break-words text-[#1C2A39]">{i.label}</span>
            <span className="shrink-0 tabular-nums font-bold text-[#3E4C5B]">{Math.round((i.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 曜日×時間のヒートマップ。タップ（なぞる）とその時間の回数が下に出る */
export function Heatmap({ grid, max, weekdays }: { grid: number[][]; max: number; weekdays: readonly string[] }) {
  const [sel, setSel] = useState<{ w: number; h: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const pick = (e: RPointerEvent) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const h = Math.min(23, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 24)));
    const w = Math.min(6, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 7)));
    setSel({ w, h });
  };
  return (
    <div>
      <div className="flex gap-1.5">
        <div className="flex w-5 shrink-0 flex-col gap-[2px]" aria-hidden="true">{weekdays.map((d) => <span key={d} className="flex h-5 items-center justify-end text-xs text-[#3E4C5B]">{d}</span>)}</div>
        <div ref={ref} onPointerDown={pick} onPointerMove={pick} role="img" aria-label="曜日と時間ごとの利用回数のヒートマップ" className="grid flex-1 cursor-pointer touch-pan-y select-none grid-cols-[repeat(24,minmax(0,1fr))] gap-[2px]">
          {grid.map((row, w) => row.map((v, h) => (
            <span key={`${w}-${h}`} className={`h-5 rounded-[4px] ${sel && sel.w === w && sel.h === h ? 'outline outline-2 outline-[#1C2A39]' : ''}`}
              style={{ background: v === 0 ? '#E6DAC2' : '#2458A6', opacity: v === 0 ? 1 : 0.2 + 0.8 * (v / Math.max(1, max)) }} />
          )))}
        </div>
      </div>
      <div className="ml-[26px] mt-1 flex justify-between text-xs tabular-nums text-[#5A6573]" aria-hidden="true"><span>0時</span><span>6時</span><span>12時</span><span>18時</span><span>23時</span></div>
      <p role="status" className="mt-1.5 rounded-xl bg-[#FCF5E9] px-3 py-2 text-xs font-bold text-[#3E4C5B]">
        {sel ? `${weekdays[sel.w]}曜日 ${sel.h}時台：${fmt(grid[sel.w]![sel.h]!)}回` : '色が濃いほど多く使われています。マスをタップするとその時間の回数が出ます。'}
      </p>
    </div>
  );
}

export function StatBox({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-[#FCF5E9] px-2.5 py-2">
      <p className="text-xs text-[#5A6573]">{label}</p>
      <p className="text-sm font-bold tabular-nums text-[#1C2A39]">{value}</p>
      {sub && <p className="text-xs text-[#5A6573]">{sub}</p>}
    </div>
  );
}

/** 割合の細い棒（正答率など）。数字の隣に置く */
export function Meter({ pct, color = CHART_COLORS[1], label }: { pct: number | null; color?: string; label: string }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-[#E6DAC2]" role="img" aria-label={`${label} ${pct === null ? 'データなし' : `${pct}%`}`}>
      <div className="h-full rounded-full" style={{ width: `${pct ?? 0}%`, background: color }} />
    </div>
  );
}

export function downloadCsv(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CsvButton({ label, name, make, icon }: { label: string; name: string; make: () => string; icon: ReactNode }) {
  return (
    <button type="button" onClick={() => downloadCsv(`${name}_${new Date().toISOString().slice(0, 10)}.csv`, make())}
      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#DDD0B8] bg-white px-3.5 text-xs font-bold text-[#3E4C5B] shadow-[0_2px_0_#E5D9C4] active:translate-y-[1.5px] active:shadow-none">{icon}{label}</button>
  );
}
