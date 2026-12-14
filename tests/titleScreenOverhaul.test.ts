import { describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const tsx = readFileSync('src/components/LaunchScreen.tsx', 'utf8')
const css = readFileSync('src/components/launch-screen.css', 'utf8')

/** 2026-12-14 タイトル画面の大改訂。オレンジのボタンととびら君の動画は触らない約束を守っているか。 */
describe('タイトル画面の大改訂', () => {
  it('アイテムのカード4枚が、とびら君のステージの上に浮かぶ', () => {
    for (const k of ['practice', 'exam', 'battle', 'review']) {
      expect(tsx).toContain(`data-float="${k}"`)
    }
    expect(tsx).toContain('className="launch-floaters"')
    expect(css).toMatch(/\.launch-floaters\s*\{[^}]*pointer-events:\s*none/)
  })

  it('古いチップ列と小さな残り日数は無くなった', () => {
    expect(tsx).not.toContain('launch-chips')
    expect(tsx).not.toContain('launch-countdown-mini')
    expect(css).not.toMatch(/\.launch-chips\s*[{,]/)
  })

  it('とびら君の動画まわりは元のまま', () => {
    expect(tsx).toContain('AlphaCinematicClip')
    expect(tsx).toContain('keepLastFrame')
    expect(tsx).toContain('fadeInMs={280}')
    expect(tsx).toContain('className="launch-box"')
    expect(tsx).toContain('className="launch-plate"')
    expect(tsx).toContain('/cinematics/title-plate.webp')
  })

  it('オレンジの「はじめる」ボタンのマークアップとCSSは元のまま', () => {
    expect(tsx).toContain('launch-start mt-btn mt-btn-accent')
    const before = execFileSync('git', ['show', 'HEAD:src/components/launch-screen.css'], { encoding: 'utf8' })
    const pick = (s: string) => s.split('\n').filter((l) => /^\s*\.launch-start\b[^,]*\{/.test(l) || /^\s*\.launch-start:/.test(l))
    const a = pick(before)
    expect(a.length).toBeGreaterThan(4)
    for (const line of a) expect(css).toContain(line)
  })

  it('動きは transform / opacity だけ、reduced-motion と低スペックで止まる', () => {
    const block = css.slice(css.indexOf('launch-atmos-rise'))
    expect(block).not.toMatch(/filter\s*:\s*blur|backdrop-filter/)
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)[\s\S]*launch-float-bob/)
    expect(css).toContain('html[data-perf=lite] .launch-atmos')
  })

  it('背の低い画面とPCでは小見出しを畳む（1画面に収める）', () => {
    expect(css).toMatch(/max-height: 700px\), \(min-width: 1024px\) and \(min-height: 560px\) \{ \.launch-eyebrow \{ display: none/)
  })
})
