import { useMemo, useState } from 'react';
import { ArrowRight, Flag, Timer, Trophy } from 'lucide-react';
import { bruteForce, kmp } from '../algorithms/core';
import type { Step, Trace } from '../algorithms/types';
import { Controls } from '../components/Controls';
import { StringInputs } from '../components/StringInputs';
import { Insight, Legend, LessonTitle, MatchVisual, StepNote } from '../components/Visuals';
import { usePlayback } from '../hooks/usePlayback';

const cases = [
  { name: '普通匹配', text: 'abababc', pattern: 'ababc', note: '在部分匹配后遇到失配，观察保留的信息。' },
  { name: '大量重复', text: 'aaaaaaaaaaaaab', pattern: 'aaaaab', note: '暴力匹配不断重查相同的 a；KMP 保留已确认的前缀。' },
  { name: '连续失配', text: 'abababaxababac', pattern: 'ababac', note: '字符 x 会让 KMP 沿边界链连续回退。' },
  { name: '最终失败', text: 'abcabcabcabc', pattern: 'abcabd', note: '没有结果也会完成扫描，比较次数仍然如实统计。' },
  { name: '优势明显', text: 'a'.repeat(36) + 'b', pattern: 'a'.repeat(10) + 'b', note: '长段重复前缀，让重复工作更加明显。' },
  { name: '表现接近', text: 'abcdef', pattern: 'abc', note: '一次就找到模式，预处理开销可能让 KMP 的总比较次数更多。' },
];
function comparisonFrames(trace: Trace): Step[] {
  let lastIndex = 0;
  const frames = [trace.steps[0]];
  trace.steps.forEach((s, i) => {
    if (s.kind !== 'compare') return;
    const fallbacks = trace.steps.slice(lastIndex, i).filter(p => p.kind === 'fallback');
    frames.push({ ...s, note: fallbacks.length ? `${fallbacks.map(p => p.note).join(' ')} ${s.note}` : s.note });
    lastIndex = i + 1;
  });
  frames.push(trace.steps.at(-1)!);
  return frames;
}
export function AlgorithmRace({ text, pattern, onInput }: { text: string; pattern: string; onInput: (pattern: string, text?: string) => void }) {
  const [mode, setMode] = useState('compare');
  const [all, setAll] = useState(false);
  const [selectedCase, setSelectedCase] = useState(() => cases.findIndex(c => c.text === text && c.pattern === pattern));
  const brute = useMemo(() => bruteForce(text, pattern, all), [text, pattern, all]);
  const fast = useMemo(() => kmp(text, pattern, all), [text, pattern, all]);
  const left = useMemo(() => mode === 'compare' ? comparisonFrames(brute) : brute.steps, [brute, mode]);
  const right = useMemo(() => mode === 'compare' ? comparisonFrames(fast) : fast.steps, [fast, mode]);
  const length = Math.max(left.length, right.length);
  const p = usePlayback(length, `${text}/${pattern}/${mode}/${all}`);
  const l = left[Math.min(p.index, left.length - 1)], r = right[Math.min(p.index, right.length - 1)];
  const done = p.index === length - 1;
  const total = fast.comparisons + fast.preprocessing;
  const max = Math.max(1, brute.comparisons, total);
  return <>
    <LessonTitle title="同样的输入，不同的比较路径" tag="真实统计" caption="统计的是字符相等性判断次数；再次比较同一主串位置记作一次重复。动画耗时不代表算法真实运行时间。" />
    <div className="panel race"><StringInputs pattern={pattern} text={text} onApply={(v, t) => { setSelectedCase(-1); onInput(v, t); }} /><div className="race-presets">{cases.map((c, n) => <button className={selectedCase === n ? 'active' : ''} key={n} onClick={() => { setSelectedCase(n); onInput(c.pattern, c.text); }}>{c.name}</button>)}</div><div className="case-note"><Flag size={14} />{selectedCase >= 0 ? cases[selectedCase].note : '自定义案例：两边采用同一输入和同一查找规则。'}</div><div className="race-toolbar"><div className="segmented"><button className={mode === 'compare' ? 'active' : ''} onClick={() => setMode('compare')}>同步单步比较</button><button className={mode === 'auto' ? 'active' : ''} onClick={() => setMode('auto')}>自动竞赛</button></div><label><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> 查找全部（含重叠）</label></div>
      <div className="race-grid">{[{ title: '暴力匹配', label: '从头重来', step: l, className: 'brute', frames: left }, { title: 'KMP', label: '复用已知', step: r, className: 'fast', frames: right }].map(({ title, label, step, className, frames }) => <div key={title} className={`racer ${className}`}><header><div><span>{className === 'fast' ? <Trophy size={18} /> : <Timer size={18} />}</span><h3>{title}<small>{label}</small></h3></div><span className="racer-status">{p.index >= frames.length - 1 ? '已完成' : p.playing ? '运行中' : '待继续'}</span></header><div className="race-metrics"><div><span>匹配阶段比较</span><strong>{step.comparisons}<small> 次</small></strong></div><div><span>重复比较主串位置</span><strong>{step.repeated}<small> 次</small></strong></div></div><div className="race-pointers"><code>i = {step.i}</code><code>j = {step.j}</code></div><MatchVisual text={text} pattern={pattern} step={step} /><StepNote step={step} /><div className="race-result"><span>匹配位置</span><code>{step.matches.length ? `[${step.matches.join(', ')}]` : step.kind === 'done' ? '−1（未找到）' : '等待结果…'}</code></div></div>)}</div>
      <Legend /><Controls playback={p} length={length} compare /><div className="race-statistics"><div className="statistics-title"><h3>{done ? '这一轮，实际发生了什么？' : '比较计数 · 跟随执行状态'}</h3><span>{mode === 'compare' ? '每一步两边各比较一个字符' : '各自执行完整语句轨迹，先结束的一侧停留在结果'}</span></div><div className="comparison-bar"><span>暴力匹配</span><div><i style={{ width: `${l.comparisons / max * 100}%` }} /></div><code>{l.comparisons}</code></div><div className="comparison-bar fast"><span>KMP 总比较</span><div><i style={{ width: `${(r.comparisons + fast.preprocessing) / max * 100}%` }} /></div><code>{r.comparisons + fast.preprocessing}</code></div><div className="stat-footnote"><span>KMP 预处理 <b>{fast.preprocessing}</b> + 匹配 <b>{r.comparisons}</b> = 总比较 <b>{fast.preprocessing + r.comparisons}</b></span><strong>{done ? total < brute.comparisons ? `本例总计减少 ${brute.comparisons - total} 次比较` : total === brute.comparisons ? '本例总比较次数相同' : `本例 KMP 总计多 ${total - brute.comparisons} 次比较` : '运行到末尾后显示完整结论'}</strong></div></div>
    </div>
    <LessonTitle number="02" title="嵌套 while，为什么仍然是线性时间？" caption="看总移动次数，而不是只数循环的层数。" />
    <div className="complexity-strip"><div><small>暴力匹配 · 最坏</small><strong>O(n × m)</strong><p>每个起点可能重查 m 个字符。</p></div><ArrowRight size={20} /><div><small>next 预处理</small><strong>O(m)</strong><p>i 前进，j 的总回退受扩展次数限制。</p></div><span>+</span><div><small>KMP 匹配</small><strong>O(n)</strong><p>i 最多前进 n 次，j 总增长不超过 n。</p></div></div>
    <Insight title="每一次回退，都花掉之前一次扩展的“额度”"><p>j 不能为负；每处理一个新字符最多增长 1。因此总回退次数不会超过总增长次数，即使单轮 while 很长，全部轮次加起来仍是 O(n)。预处理同理为 O(m)，合计 O(n + m)。边界非常短或一次找到时，预处理不一定省下比较。</p></Insight>
  </>;
}
