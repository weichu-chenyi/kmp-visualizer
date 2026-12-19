import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, GitBranch } from 'lucide-react';
import { buildNext, kmp } from '../algorithms/core';
import { KMP_JAVA, NEXT_JAVA } from '../algorithms/java';
import { usePlayback } from '../hooks/usePlayback';
import { Controls } from '../components/Controls';
import { CodePanel } from '../components/CodePanel';
import { BuildVisual, Insight, Legend, LessonTitle, MatchVisual, NextRow, StepNote } from '../components/Visuals';
import { StringInputs } from '../components/StringInputs';
import type { FallbackContext } from './FallbackExplorer';

interface Props {
  type: 'next' | 'kmp'; pattern: string; text?: string;
  onInput: (pattern: string, text?: string) => void;
  onExplore: (context: FallbackContext) => void;
  initialIndex: number;
  onProgress: (index: number) => void;
  all?: boolean; onAll?: (all: boolean) => void;
}
export function AlgorithmLab({ type, pattern, text = '', onInput, onExplore, initialIndex, onProgress, all = false, onAll }: Props) {
  const [pauseMismatch, setPauseMismatch] = useState(false);
  const trace = useMemo(() => type === 'next' ? buildNext(pattern) : kmp(text, pattern, all), [type, pattern, text, all]);
  const shouldPause = useCallback((i: number) => pauseMismatch && trace.steps[i].kind === 'compare' && trace.steps[i].equal === false, [trace, pauseMismatch]);
  const playback = usePlayback(trace.steps.length, `${type}/${text}/${pattern}/${all}`, shouldPause, true, initialIndex);
  const step = trace.steps[playback.index];
  useEffect(() => onProgress(playback.index), [playback.index, onProgress]);
  const fallbacks = trace.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.kind === 'fallback');
  const explore = () => onExplore({ pattern, from: step.from ?? step.j, i: step.line === 18 && type === 'kmp' ? step.i + 1 : step.i, source: type });
  return <>
    <LessonTitle title={type === 'next' ? '看见每一个答案的来处' : '不回头，也能找到答案'} tag="实时执行" caption={type === 'next' ? '先从 next[i−1] 尝试扩展，失配时查询 next[j−1]。用下方控制条自由回放。' : '匹配前先计算 next；匹配中只移动模式串，主串指针不会因为失配而倒退。'} />
    <div className="panel algorithm-lab"><div className="lab-input-area"><StringInputs pattern={pattern} text={type === 'kmp' ? text : undefined} onApply={onInput} /><div className="lab-options"><label><input type="checkbox" checked={pauseMismatch} onChange={e => setPauseMismatch(e.target.checked)} /> 失配瞬间暂停</label>{type === 'kmp' && <label><input type="checkbox" checked={all} onChange={e => onAll?.(e.target.checked)} /> 查找全部（含重叠）</label>}{type === 'next' && <div className="presets"><button onClick={() => onInput('ababac')}>ababac</button><button onClick={() => onInput('aaaaab')}>连续回退</button><button onClick={() => onInput('ababa')}>成功扩展</button></div>}</div></div>
      <div className="lab-grid"><div className="visual-panel"><header className="visual-header"><span><i className="live-dot" /> 算法可视化</span><span>状态 {playback.index + 1}</span></header><div className="variable-bar"><div><small>主指针</small><code>i <b>{step.i}</b></code></div><div><small>{type === 'next' ? '候选长度' : '已匹配长度'}</small><code>j <b>{step.j}</b></code></div><div><small>字符比较</small><code><b>{step.comparisons}</b> 次</code></div>{step.lookup !== undefined && <div className="lookup-variable"><small>历史状态</small><code>next[{step.lookup}] <b>{step.next[step.lookup]}</b></code></div>}</div>
        {type === 'next' ? <BuildVisual pattern={pattern} step={step} /> : <><MatchVisual text={text} pattern={pattern} step={step} /><div className="matching-next array-viewport"><NextRow values={trace.next} lookup={step.lookup} onSelect={n => onExplore({ pattern, from: n + 1, i: -1, source: type })} /></div></>}
        <Legend /><StepNote step={step} onFallback={explore} />
        {type === 'kmp' && <div className="match-result"><span>已找到位置</span><code>{step.matches.length ? `[${step.matches.join(', ')}]` : step.kind === 'done' ? '无匹配（−1）' : '等待结果…'}</code><span>预处理比较 <strong>{trace.preprocessing}</strong> 次</span></div>}
      </div><CodePanel code={type === 'next' ? NEXT_JAVA : KMP_JAVA} line={step.line} type={type} /></div>
      <Controls playback={playback} length={trace.steps.length} />
      <div className="keyboard-hint"><span>快捷键 <kbd>Space</kbd> 播放 / 暂停 <kbd>←</kbd><kbd>→</kbd> 单步 <kbd>Home</kbd> 重置</span><span>每个状态均由算法实时生成</span></div>
    </div>
    <div className="event-strip"><span><GitBranch size={15} /> 失配回退索引</span>{fallbacks.length ? fallbacks.map(({ s, i }) => <button key={i} className={playback.index === i ? 'active' : ''} onClick={() => playback.seek(i)} title={`跳到第 ${i + 1} 个状态`}>i={s.i} <strong>{s.from} → {s.j}</strong></button>) : <span className="muted">这个输入没有失配回退，试试 ababac 或 aaaaab。</span>}</div>
    {type === 'next' ? <div className="two-insights"><Insight title="j 指向的字符，还没有匹配成功"><p>j 是已确认长度，最后一位在 j−1。当前 pattern[j] 只是下一位候选；所以失配时查的是 <code>next[j−1]</code>。点击任意回退事件，再进入关系图验证。</p></Insight><Insight title="while，让你沿着链走到底"><p><code>aaaaab</code> 在最后一位回退 <code>4 → 3 → 2 → 1 → 0</code>，每次都要重新比较。只用 if 回退一次，可能把仍然失配的候选写成答案。</p></Insight></div> : <div className="two-insights"><Insight title="保留信息，不等于主串永远不移动"><p>连续回退时 i 不动；当当前字符处理结束，for 才让 i 正常前进。j 调小，使模式串右移；保留的 j 个字符由相等前后缀保证，无需重查。</p></Insight><Insight title="为什么匹配起点是 i − m + 1？"><p>这里 i 指向刚刚匹配成功的末尾，长度 m 包含这一个字符。因此向左走 m−1 位得到起点。查找全部时，使用 <code>j = next[m−1]</code> 保留重叠。</p></Insight></div>}
    <button className="inline-link related-link" onClick={() => onExplore({ pattern, from: type === 'next' ? Math.max(1, step.j) : Math.max(1, step.j), i: step.i, source: type })}>进入回退关系探索器 <ArrowRight size={15} /></button>
  </>;
}
