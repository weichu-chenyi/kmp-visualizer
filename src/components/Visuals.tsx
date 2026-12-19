import { motion, useReducedMotion } from 'motion/react';
import { Check, Circle, GitBranch, Info, X } from 'lucide-react';
import type { Step } from '../algorithms/types';

export function CharRow({ value, label, focus, confirmed = [], marked = [], secondary, onSelect, selected, offset = 0 }: { value: string; label: string; focus?: number; secondary?: number; confirmed?: number[]; marked?: number[]; onSelect?: (n: number) => void; selected?: number; offset?: number }) {
  const reduced = useReducedMotion();
  return <div className="char-row"><div className="row-label">{label}</div><div className="char-track"><motion.div className="cells" animate={{ x: `calc(var(--pitch) * ${offset})` }} transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 28 }}>
    {value.length ? value.split('').map((c, n) => <button key={n} type="button" disabled={!onSelect} aria-label={`${label} 下标 ${n}，字符 ${c}`} onClick={() => onSelect?.(n)} className={`cell ${focus === n ? 'focused' : ''} ${secondary === n ? 'secondary' : ''} ${confirmed.includes(n) ? 'confirmed' : ''} ${marked.includes(n) ? 'repeated' : ''} ${selected === n ? 'selected' : ''}`}><span className="cell-index">{n}</span>{c}</button>) : <span className="empty-string">∅ 空字符串</span>}
  </motion.div></div></div>;
}
export function Pointer({ at, name, offset = 0 }: { at: number; name: 'i' | 'j'; offset?: number }) {
  const reduced = useReducedMotion();
  return <div className={`pointer-track pointer-${name}`}><motion.div animate={{ x: `calc(var(--pitch) * ${Math.max(0, at + offset)})` }} transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 28 }}><span>↑</span><b>{name} = {at}</b></motion.div></div>;
}
export function NextRow({ values, active, lookup, onSelect }: { values: (number | null)[]; active?: number; lookup?: number; onSelect?: (n: number) => void }) {
  return <div className="char-row next-row"><div className="row-label">next</div><div className="cells">{values.map((n, i) => <button aria-label={`next[${i}] = ${n ?? '未计算'}`} disabled={!onSelect || n === null} className={`next-cell ${i === active ? 'written' : ''} ${i === lookup ? 'lookup' : ''}`} key={i} onClick={() => onSelect?.(i)}>{n ?? '·'}</button>)}</div></div>;
}
export function BuildVisual({ pattern, step }: { pattern: string; step: Step }) {
  const confirmed = Array.from({ length: step.j }, (_, i) => i);
  const suffix = Array.from({ length: step.j }, (_, n) => (step.matchedEnd ?? 0) - step.j + n);
  return <div className={`array-viewport ${step.kind === 'compare' && !step.equal ? 'mismatch' : step.kind === 'compare' ? 'equal-compare' : ''}`}><div className="array-canvas">
    <CharRow value={pattern} label="模式串" focus={step.i} confirmed={suffix} secondary={step.j < pattern.length ? step.j : undefined} />
    {pattern.length > 0 && <><Pointer at={step.i} name="i" /><Pointer at={step.j} name="j" /><NextRow values={step.next} active={step.kind === 'write' ? step.i : undefined} lookup={step.lookup} /></>}
    <div className="candidate-preview"><span>候选前缀</span><code>{pattern.slice(0, step.j) || '∅'}</code><span>长度</span><strong>{confirmed.length}</strong>{step.kind === 'fallback' && <b className="fallback-badge"><GitBranch size={12} /> {step.from} → {step.j}</b>}</div>
  </div></div>;
}
export function MatchVisual({ text, pattern, step }: { text: string; pattern: string; step: Step }) {
  const counts = new Map<number, number>(); step.visited.forEach(i => counts.set(i, (counts.get(i) ?? 0) + 1));
  const repeated = [...counts].filter(([, n]) => n > 1).map(([i]) => i);
  const confirmed = Array.from({ length: step.j }, (_, n) => step.alignment + n);
  return <div className={`array-viewport ${step.kind === 'compare' && !step.equal ? 'mismatch' : step.kind === 'compare' ? 'equal-compare' : ''}`}><div className="array-canvas" style={{ minWidth: `calc(var(--pitch) * ${Math.max(text.length + 1, step.alignment + pattern.length + 1)} + 65px)` }}>
    <CharRow label="主串" value={text} focus={step.kind === 'compare' ? step.i : undefined} confirmed={confirmed} marked={repeated} />
    {text.length > 0 && <Pointer at={step.i} name="i" />}
    <CharRow label="模式串" value={pattern} offset={step.alignment} focus={step.kind === 'compare' ? step.j : undefined} confirmed={Array.from({ length: step.j }, (_, n) => n)} />
    {pattern.length > 0 && <Pointer at={step.j} name="j" offset={step.alignment} />}
    <div className="alignment-caption"><span>模式串起点 <code>{step.alignment}</code></span><span>已经匹配 <code>{step.j}</code> 个字符</span>{step.kind === 'fallback' && <b className="fallback-badge">j：{step.from} → {step.j}</b>}</div>
  </div></div>;
}
const kindLabels: Record<Step['kind'], string> = { start: '初始化', compare: '字符比较', check: '条件判断', fallback: '失配回退', advance: '扩展匹配', write: '写入答案', move: '指针前进', match: '找到匹配', done: '执行完成' };
export function StepNote({ step, onFallback }: { step: Step; onFallback?: () => void }) {
  return <div className={`step-note ${step.kind}`} aria-live="polite"><div className="step-note-icon">{step.kind === 'fallback' ? <GitBranch size={18} /> : step.kind === 'compare' && !step.equal ? <X size={18} /> : ['write', 'match', 'done'].includes(step.kind) ? <Check size={18} /> : <Info size={18} />}</div><div><strong>{kindLabels[step.kind]}</strong><p>{step.note}</p>{onFallback && step.kind === 'fallback' && <button className="inline-link" onClick={onFallback}>这次回退为什么成立？ →</button>}</div></div>;
}
export function Legend() {
  return <div className="legend"><span><Circle size={7} fill="#376ec5" color="#376ec5" /> 当前比较</span><span><Check size={10} /> 已确认匹配</span><span><X size={10} /> 失配</span><span className="repeat-legend">↻ 再次比较的位置</span></div>;
}
export function LessonTitle({ number, title, caption, tag }: { number?: string; title: string; caption?: string; tag?: string }) {
  return <div className="lesson-title"><div>{number && <span className="section-number">{number}</span>}<h2>{title}</h2>{tag && <span className="tag">{tag}</span>}</div>{caption && <p>{caption}</p>}</div>;
}
export function Insight({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="insight"><span className="insight-icon"><Info size={17} /></span><div><h3>{title}</h3><div>{children}</div></div></div>;
}
