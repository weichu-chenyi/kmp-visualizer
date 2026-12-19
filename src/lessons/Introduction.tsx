import { useMemo } from 'react';
import { ArrowRight, Eye, Lightbulb, Repeat2 } from 'lucide-react';
import { bruteForce } from '../algorithms/core';
import { usePlayback } from '../hooks/usePlayback';
import { Controls } from '../components/Controls';
import { Insight, Legend, LessonTitle, MatchVisual, StepNote } from '../components/Visuals';

export function Introduction({ onNext }: { onNext: () => void }) {
  const trace = useMemo(() => bruteForce('abababc', 'ababc'), []);
  const p = usePlayback(trace.steps.length, 'intro');
  const step = trace.steps[p.index];
  return <>
    <LessonTitle number="01" title="先试试最直观的方法" caption="在 abababc 中寻找 ababc：从左向右比较，遇到不一样的字符，就移到下一个起点重试。" tag="暴力匹配" />
    <div className="panel intro-lab"><header className="intro-lab-header"><span><Eye size={16} /> 观察一次查找</span><div><span>字符比较 <strong>{step.comparisons}</strong></span><span>重复比较 <strong>{step.repeated}</strong></span></div></header><MatchVisual text="abababc" pattern="ababc" step={step} /><Legend /><StepNote step={step} /><Controls playback={p} length={trace.steps.length} /></div>
    <div className="observation-cards"><div><span><Repeat2 size={20} /></span><h3>有些工作，做了两次</h3><p>失配后 j 回到 0，模式串右移。主串中已经比较过的位置，又被重新检查。</p></div><div><span><Lightbulb size={20} /></span><h3>已经知道的，能否留下？</h3><p>相等的前缀和后缀，藏着可复用的信息。KMP 正是利用这条线索，减少重来。</p></div><button onClick={onNext}><small>下一步 · 建立直觉</small><h3>去两端寻找规律</h3><p>从前缀与后缀开始理解。</p><ArrowRight size={21} /></button></div>
    <Insight title="先记住问题，不急着记公式"><p>暴力匹配最坏需要 O(n × m) 时间；KMP 的目标是利用已经确认的信息，让预处理和匹配整体达到 O(n + m)。但它并非在每种输入上都比较得更少，后面的竞赛会如实验证。</p></Insight>
  </>;
}
