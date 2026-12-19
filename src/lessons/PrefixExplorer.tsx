import { useState } from 'react';
import { Check, Equal, X } from 'lucide-react';
import { borders, buildNext } from '../algorithms/core';
import { CharRow, Insight, LessonTitle, NextRow } from '../components/Visuals';
import { StringInputs } from '../components/StringInputs';

export function PrefixExplorer({ manual = false }: { manual?: boolean }) {
  const [pattern, setPattern] = useState(manual ? 'ababac' : 'ababa');
  const [selected, setSelected] = useState(manual ? 4 : 0);
  const [length, setLength] = useState(manual ? 3 : 3);
  const [mode, setMode] = useState('compare');
  const [prediction, setPrediction] = useState('');
  const [feedback, setFeedback] = useState(false);
  const next = buildNext(pattern).next;
  const sub = manual ? pattern.slice(0, selected + 1) : pattern;
  const candidates = borders(sub);
  const longest = candidates.filter(c => c.equal).at(-1)?.length ?? 0;
  const k = Math.min(length, Math.max(0, sub.length - 1));
  const prefix = sub.slice(0, k), suffix = k ? sub.slice(-k) : '';
  const select = (i: number) => { setSelected(i); setLength(Math.min(length, i)); setFeedback(false); setPrediction(''); };
  return <>
    <LessonTitle number={manual ? '01' : undefined} title={manual ? '每一个位置，都有一个边界答案' : '从两端出发，寻找相同的一段'} tag="自由探索" caption={manual ? 'next[i] = pattern[0…i] 的最长相等真前后缀长度。这里采用前缀函数 pi / LPS 的定义。' : '真前缀从开头出发，真后缀在结尾结束；“真”意味着不能取整个字符串。'} />
    <div className="panel explorer"><StringInputs pattern={pattern} onApply={p => { setPattern(p); setSelected(Math.max(0, p.length - 1)); setLength(Math.max(0, p.length - 1)); setFeedback(false); }} />
      {manual && <div className="manual-array array-viewport"><div className="array-canvas"><CharRow label="模式串" value={pattern} onSelect={select} selected={selected} /><NextRow values={next} active={selected} onSelect={select} /><p className="visual-help">点击任意字符或 next 值，探索对应子串。</p></div></div>}
      <div className="explorer-content"><div className="explorer-stage"><div className="stage-heading"><span>{manual ? `当前子串 pattern[0…${selected}]` : '当前字符串'}</span><code>{sub || '∅'}</code></div><div className="segmented" aria-label="探索模式"><button aria-pressed={mode === 'prefix'} className={mode === 'prefix' ? 'active' : ''} onClick={() => setMode('prefix')}>真前缀</button><button aria-pressed={mode === 'suffix'} className={mode === 'suffix' ? 'active' : ''} onClick={() => setMode('suffix')}>真后缀</button><button aria-pressed={mode === 'compare'} className={mode === 'compare' ? 'active' : ''} onClick={() => setMode('compare')}>对比两端</button></div>
        <div className="array-viewport border-diagram"><CharRow label="前缀" value={sub} confirmed={mode !== 'suffix' ? Array.from({ length: k }, (_, i) => i) : []} /><CharRow label="后缀" value={sub} confirmed={mode !== 'prefix' ? Array.from({ length: k }, (_, i) => sub.length - k + i) : []} /></div>
        <div className={`border-result ${prefix === suffix && k > 0 ? 'equal' : ''}`}><code>{prefix || '∅'}</code>{prefix === suffix ? <Equal size={20} /> : <X size={20} />}<code>{suffix || '∅'}</code><span>{k ? prefix === suffix ? '相等，是有效边界' : '不相等，不能作为边界' : '空边界长度为 0'}</span></div>
        <label className="length-slider">候选长度 <strong>{k}</strong><input aria-label="候选前后缀长度" type="range" min={0} max={Math.max(0, sub.length - 1)} value={k} onChange={e => setLength(Number(e.target.value))} /><span>0</span><span>{Math.max(0, sub.length - 1)}（不能取整个字符串）</span></label>
      </div><div className="candidate-list"><h3>所有非空真前后缀 <span>{candidates.length} 组</span></h3><div className="candidate-table"><div className="table-header"><span>长度</span><span>前缀</span><span>后缀</span><span>相等？</span></div>{candidates.map(c => <button key={c.length} className={`candidate-item ${k === c.length ? 'selected' : ''} ${c.equal ? 'valid' : ''}`} onClick={() => setLength(c.length)}><span>{c.length}</span><code>{c.prefix}</code><code>{c.suffix}</code><span>{c.equal ? <Check size={14} /> : '—'}</span></button>)}{!candidates.length && <p className="empty-note">没有非空真前后缀，答案为 0。</p>}</div><div className="longest"><span>最长相等真前后缀</span><code>{sub.slice(0, longest) || '∅'}</code><strong>长度 {longest}</strong></div></div></div>
      {manual && pattern.length > 0 && <form className="prediction" onSubmit={e => { e.preventDefault(); setFeedback(true); }}><label>预测 <code>next[{selected}]</code><input aria-label="预测 next 值" type="number" min={0} max={selected} required value={prediction} onChange={e => { setPrediction(e.target.value); setFeedback(false); }} /></label><button className="small-button" type="submit">验证答案</button>{feedback && <span role="status" className={Number(prediction) === longest ? 'success-text' : 'error-text'}>{Number(prediction) === longest ? '正确！' : '再观察两端：'} 答案是 {longest}，因为最长相等真前后缀{longest ? `「${sub.slice(0, longest)}」包含 ${longest} 个字符。` : '为空。'}</span>}</form>}
    </div>
    <Insight title={manual ? '记录的是长度，不是位置' : '前后缀可以重叠，仍然是有效边界'}>{manual ? <p>例如 <code>ababa</code> 的边界是 <code>aba</code>，所以答案为 <strong>3</strong>，而不是它的末尾下标 2。<code>next[0] = 0</code>，因为一个字符不能拥有非空真前后缀。</p> : <p><code>ababa</code> 的前缀 <code>aba</code> 与后缀 <code>aba</code> 在中间共享一个字符，这不影响相等。重复子串则未必是边界：<code>xababz</code> 中的 <code>ab</code> 重复了，但它既不从开头开始，也不在末尾结束。</p>}</Insight>
  </>;
}
