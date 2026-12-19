import { useEffect, useState } from 'react';
import { ArrowRight, Check, GitBranch, Lightbulb, X } from 'lucide-react';
import { borders, buildNext, fallbackChain } from '../algorithms/core';
import { CharRow, Insight, LessonTitle, NextRow } from '../components/Visuals';
import { StringInputs } from '../components/StringInputs';

export interface FallbackContext { pattern: string; from: number; i: number; source: 'next' | 'kmp' }
export function FallbackExplorer({ context, onReturn }: { context?: FallbackContext; onReturn: (source: 'next' | 'kmp') => void }) {
  const [pattern, setPattern] = useState(context?.pattern ?? 'ababac');
  const [selected, setSelected] = useState(context ? context.from - 1 : 4);
  const [historyMode, setHistoryMode] = useState(!context);
  const [useContext, setUseContext] = useState(!!context);
  const [edge, setEdge] = useState(0);
  const [expanded, setExpanded] = useState(1);
  const next = buildNext(pattern).next;
  const index = Math.max(0, Math.min(selected, pattern.length - 1));
  const root = useContext && context && context.pattern === pattern && !historyMode ? context.from : historyMode ? next[index] ?? 0 : pattern.length ? index + 1 : 0;
  const chain = fallbackChain(next, root);
  const actualEdge = Math.max(0, Math.min(edge, Math.max(0, chain.length - 2)));
  const from = chain[actualEdge], to = chain[actualEdge + 1] ?? 0;
  const candidate = pattern.slice(0, from);
  const pairs = borders(candidate).reverse();
  const skipped = pairs.filter(p => p.length > to);
  const i = historyMode ? index + 1 : useContext ? context?.i : undefined;
  const knownLength = historyMode ? Math.min(index + 1, pattern.length) : root;
  const knownBorder = historyMode ? root : next[root - 1] ?? 0;
  useEffect(() => { setEdge(0); setExpanded(1); }, [pattern, selected, historyMode]);
  const select = (n: number) => { setSelected(n); setUseContext(false); };
  return <>
    {context && <button className="context-return" onClick={() => onReturn(context.source)}>← 返回{context.source === 'kmp' ? '匹配' : '构建'}实验，保留执行位置</button>}
    <LessonTitle title="不是从头找，而是沿着答案找" caption="先尝试最长候选；扩展失败，就去问这个候选：你自身还有多长的相等前后缀？" tag="核心难点" />
    <div className="panel fallback-explorer"><StringInputs pattern={pattern} onApply={p => { setPattern(p); setSelected(Math.max(0, p.length - 2)); setHistoryMode(true); setUseContext(false); }} />
      <div className="fallback-toolbar"><div className="segmented"><button className={historyMode ? 'active' : ''} onClick={() => setHistoryMode(true)}>历史状态复用</button><button className={!historyMode ? 'active' : ''} onClick={() => setHistoryMode(false)}>边界回退关系</button></div><div className="presets"><button onClick={() => { setPattern('ababac'); setSelected(4); setHistoryMode(true); }}>ababac</button><button onClick={() => { setPattern('aaaaab'); setSelected(4); setHistoryMode(true); }}>aaaaab</button><button onClick={() => { setPattern('ababa'); setSelected(3); setHistoryMode(true); }}>成功扩展</button></div></div>
      <div className="fallback-array array-viewport"><div className="array-canvas"><CharRow label="模式串" value={pattern} onSelect={select} selected={index} confirmed={Array.from({ length: knownBorder }, (_, n) => n)} /><CharRow label="后缀" value={pattern} confirmed={Array.from({ length: knownBorder }, (_, n) => knownLength - knownBorder + n)} /><NextRow values={next} active={index} onSelect={select} /><p className="visual-help">{pattern.length ? <>已知段下标 0…{knownLength - 1}，相等边界长度 {knownBorder}。点击 next 值探索其他历史状态。</> : <>空字符串：没有字符下标，也没有 next 元素。</>}</p></div></div>
      <div className="history-caption"><Lightbulb size={17} />{!pattern.length ? <span>空字符串没有 next 元素，也没有非空边界。请更新一个模式串继续探索。</span> : historyMode ? <span>已知 <code>next[{index}] = {root}</code>，它是计算 <code>next[{index + 1}]</code> 的起点。{index + 1 < pattern.length ? <> 现在尝试比较 <code>pattern[{index + 1}] = {pattern[index + 1]}</code> 与 <code>pattern[{root}] = {pattern[root]}</code>，{pattern[index + 1] === pattern[root] ? `成功扩展，答案为 ${root + 1}。下面的链表示它在未来失配时可以复用的候选。` : '扩展失败，沿下面的候选链继续尝试。'}</> : '当前没有新字符，可探索未来失配时的候选关系。'}</span> : <span>探索已知段 <code>{pattern.slice(0, root) || '∅'}</code> 的边界关系。j 是长度，最后一个已确认字符下标是 j−1；下标 j 对应待比较字符。</span>}</div>
      <div className="chain-section"><div className="chain-heading"><span><GitBranch size={16} /> 有效候选链</span><button onClick={() => setExpanded(chain.length)} className="inline-link">展开全部</button></div><div className="fallback-chain">{chain.slice(0, expanded + 1).map((n, pos) => <div className="chain-item" key={pos}>{pos > 0 && <button className={`edge-arrow ${actualEdge === pos - 1 ? 'active' : ''}`} onClick={() => setEdge(pos - 1)} aria-label={`查看从 ${chain[pos - 1]} 回退到 ${n} 的原因`}><small>next[{chain[pos - 1] - 1}]</small><ArrowRight size={28} /></button>}<button className={`chain-node ${pos === actualEdge || pos === actualEdge + 1 ? 'active' : ''}`} onClick={() => setEdge(Math.max(0, Math.min(pos, chain.length - 2)))}><small>{pos === 0 ? '当前长度' : n === 0 ? '空候选' : '更短边界'}</small><strong>{n}</strong><code>{pattern.slice(0, n) || '∅'}</code></button></div>)}</div>{expanded < chain.length - 1 && <button className="small-button expand-button" onClick={() => { setExpanded(n => n + 1); setEdge(expanded); }}>再展开一次回退 <ArrowRight size={14} /></button>}
      </div>
      {from > 0 ? <div className="fallback-proof"><div><span className="proof-eyebrow">为什么 {from} → {to} 成立？</span><h3>把候选自身，作为一个小问题。</h3><p>已匹配候选是 <code>{candidate}</code>，下标为 0…{from - 1}。如果更短的长度 k 还能保留匹配，它必须同时是这一段的前缀和后缀。</p><div className="proof-positions array-viewport"><CharRow label="前缀" value={candidate} confirmed={Array.from({ length: to }, (_, n) => n)} /><CharRow label="后缀" value={candidate} confirmed={Array.from({ length: to }, (_, n) => from - to + n)} /></div><div className="proof-comparison"><span>前缀</span><code>{candidate.slice(0, to) || '∅'}</code><Check size={16} /><code>{to ? candidate.slice(-to) : '∅'}</code><span>后缀</span></div><p><code>next[{from - 1}] = {to}</code> 已经保存了最大的可用长度。{skipped.length ? `因此 ${skipped.map(s => s.length).join('、')} 可以直接跳过。` : '两个候选之间没有需要跳过的长度。'}{i !== undefined && i >= 0 && i < pattern.length && (historyMode || context?.source !== 'kmp') && <> 接下来比较 <code>pattern[{i}] = {pattern[i]}</code> 和 <code>pattern[{to}] = {pattern[to]}</code>。</>}{useContext && context?.source === 'kmp' && context.i >= 0 && !historyMode && <> 在原实验中，接下来比较 <code>text[{context.i}]</code> 与 <code>pattern[{to}] = {pattern[to]}</code>。</>}</p></div><div className="skip-proof"><h4>逐项检查被跳过的长度</h4>{skipped.length ? skipped.map(s => <div key={s.length}><span>长度 {s.length}</span><code>{s.prefix}</code><X size={14} /><code>{s.suffix}</code><span>不相等</span></div>) : <p className="empty-note">没有被跳过的中间候选。长度 0 是最终保底的空边界。</p>}<div className="proof-conclusion">查询 <code>next[{from - 1}]</code>，而非 next[{from}]<small>失配的字符还未加入已匹配段。</small></div></div></div> : <div className="zero-candidate"><h3>j = 0，已经没有更短的候选。</h3><p>不再访问 next[j−1]。{historyMode && index + 1 < pattern.length ? `直接比较 pattern[${index + 1}] = ${pattern[index + 1]} 和 pattern[0] = ${pattern[0]}；相等则写 1，不等则写 0。` : '空边界长度为 0；在实验台中，当前比较处理完毕后继续下一步。'}</p></div>}
    </div>
    <div className="two-insights"><Insight title="为什么不能简单 j--？"><p>直接 j-- 不能保证剩下的前后缀相等，例如 aba 的长度 2 两端是 ab 和 ba。逐个长度枚举时必须重新验证边界；next 已记录了最长有效边界，跳转不会漏掉答案。</p></Insight><Insight title="像 DP 一样复用状态，仍是前缀函数算法"><p>状态是 next[i]，从 next[i−1] 尝试扩展，失败则沿 next[j−1] 查询更短边界。这与动态规划的递推和历史复用思想相似，但 KMP 更准确地属于字符串匹配算法。</p></Insight></div>
  </>;
}
