import { useMemo, useState } from 'react';
import { Check, ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import { borders, buildNext, kmp } from '../algorithms/core';
import { CharRow, Insight, LessonTitle, MatchVisual } from '../components/Visuals';

const tabs = ['填写 next', '判断回退', '预测代码', '找出错误', '模拟匹配'];
const boundaryNotes = [
  ['next 记录长度', '长度 j 对应最后一个已匹配下标 j−1。不要把 next[i] 当作直接的字符下标。'],
  ['next[0] = 0，i 从 1 开始', '一个字符没有非空真前后缀。next[0] 已知，无需重复计算。'],
  ['next[i] 最多增加 1', '新增字符只能让旧边界扩展一个字符；失败则回退，可能下降很多，并不总是 next[i−1]+1。'],
  ['while 不能随意改成 if', '一次回退之后仍可能失配。aaaaab 最后一位需要 4→3→2→1→0。'],
  ['重叠匹配', '找到完整模式后，让 j = next[m−1] 再继续。例如 aaaaa 中的 aaa 在 0、1、2 出现。'],
  ['空模式串', '本实验约定首次出现为 0；查找全部时匹配每个字符边界 0..n。next 为空，比较次数为 0。'],
  ['模式串长于主串', '无法完成匹配，结果为 −1（全部匹配列表为空）。暴力匹配可以直接判断，KMP 仍能线性扫描。'],
  ['单字符与重复字符', 'a 的 next 为 [0]；aaaa 的 next 为 [0,1,2,3]。全部查找时要保留重叠。'],
  ['不同教材的 next', '有些定义以 −1 开始或保存失配位置。本课程统一使用前缀函数 pi / LPS；换定义必须同时更换回退代码。'],
  ['i 不因失配回退', '这不表示 i 永远不动。在当前字符的所有候选处理结束后，i 正常前进。'],
];
export function Exercises() {
  const [tab, setTab] = useState(0);
  const [pattern, setPattern] = useState('ababac');
  const [answers, setAnswers] = useState<string[]>(Array(6).fill(''));
  const [submitted, setSubmitted] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [graded, setGraded] = useState(false);
  const [simulation, setSimulation] = useState(0);
  const [simFeedback, setSimFeedback] = useState('');
  const [simFinished, setSimFinished] = useState(false);
  const next = buildNext(pattern).next;
  const fallback = buildNext(pattern).steps.find(s => s.kind === 'fallback');
  const trace = useMemo(() => kmp('abababc', 'ababc'), []);
  const comparisons = useMemo(() => trace.steps.filter(s => s.kind === 'compare'), [trace]);
  const sim = comparisons[simulation];
  const selectTab = (n: number) => { setTab(n); setChoice(null); setGraded(false); };
  const resetSimulation = () => { setSimulation(0); setSimFeedback(''); setSimFinished(false); };
  const questions = [
    { title: `i = ${fallback?.i}，j = ${fallback?.from}，扩展失败。下一次 j 是多少？`, options: [2, 1, 0, 3], correct: fallback?.j === 3 ? 3 : 1, explanation: `使用 next[j−1]：next[${(fallback?.from ?? 1) - 1}] = ${fallback?.j}。${pattern === 'ababac' ? '长度 2 的 ab 与 ba 不相等，所以直接跳过。' : '在 aaaa 自身中，最长真前后缀是 aaa；仍要继续比较新字符。'}` },
    { title: '构建 ababa：i = 4，j = 2，equal = true。执行 j++ 后是什么状态？', options: ['j = 3，i = 4', 'j = 3，i = 5', 'j = next[2] = 1', 'next[4] 已经写入'], correct: 0, explanation: 'j++ 只扩展候选长度。i 要等 for 的下一轮才前进，next[4] 要等后面的赋值语句才写入。长度 2 的 ab 扩展成长度 3 的 aba。' },
    { title: '下面的 Java 代码无法正确处理连续失配，应该修改哪里？', options: ['把 if 改为 while', '把 next[j−1] 改为 next[j]', '把 i 改为 i−1', '把 j 直接设为 0'], correct: 0, explanation: '连续回退可能超过一次。while 会不断检查新的候选；next[j] 包含尚未匹配的字符，i−1 会重复扫描，直接置 0 则丢掉可复用信息。' },
  ];
  const question = questions[Math.max(0, tab - 1)];
  return <>
    <LessonTitle title="轮到你，让算法向前一步" tag="即时反馈" caption="答案不只是一个数字。解释为什么，才是理解的开始。" />
    <div className="panel exercises"><div className="exercise-tabs">{tabs.map((t, n) => <button key={t} onClick={() => selectTab(n)} className={tab === n ? 'active' : ''}><span>{String(n + 1).padStart(2, '0')}</span>{t}</button>)}</div><div className="exercise-content">
      {tab <= 1 && <div className="exercise-preset"><span>选择案例</span>{['ababac', 'aaaaab'].map(p => <button className={pattern === p ? 'active' : ''} key={p} onClick={() => { setPattern(p); setSubmitted(false); setAnswers(Array(p.length).fill('')); setChoice(null); setGraded(false); }}>{p}</button>)}</div>}
      {tab === 0 && <><h3>为每个子串，填写最长相等真前后缀长度。</h3><form onSubmit={e => { e.preventDefault(); setSubmitted(true); }}><div className="answer-array array-viewport"><div><CharRow value={pattern} label="模式串" /><div className="char-row"><span className="row-label">next</span><div className="cells">{next.map((n, i) => <input key={i} aria-label={`填写 next[${i}]`} type="number" required min={0} max={i} value={answers[i]} onChange={e => { setAnswers(a => a.map((v, j) => j === i ? e.target.value : v)); setSubmitted(false); }} className={submitted ? Number(answers[i]) === n ? 'correct' : 'incorrect' : ''} />)}</div></div></div></div><button className="primary" type="submit">检查我的答案 <Check size={16} /></button></form>{submitted && <div className="answer-feedback" role="status"><h4>{answers.every((a, i) => Number(a) === next[i]) ? '全部正确！你已经掌握了长度的定义。' : '看看哪些位置需要重新观察两端。'}</h4>{next.map((n, i) => <p key={i}><span className={Number(answers[i]) === n ? 'success-text' : 'error-text'}>{Number(answers[i]) === n ? '✓' : '×'} next[{i}] = {n}</span>：<code>{pattern.slice(0, i + 1)}</code> 的最长边界为 <code>{n ? pattern.slice(0, n) : '∅'}</code>{n > 0 ? `（长度 ${n}）` : '，没有非空相等真前后缀'}。{Number(answers[i]) !== n && <> {borders(pattern.slice(0, i + 1)).filter(b => b.equal).length ? '注意取最长长度，并允许前后缀重叠。' : '重复字符出现，不一定意味着两端相等。'}</>}</p>)}</div>}</>}
      {tab > 0 && tab < 4 && <><span className="exercise-eyebrow">{tabs[tab]} · 第 {tab + 1} 个挑战</span><h3>{question.title}</h3>{tab === 3 && <pre className="bug-code"><code>{`if (j > 0 && !equal) {\n    j = next[j - 1];\n    equal = pattern.charAt(i) == pattern.charAt(j);\n}`}</code></pre>}<div className="answer-options">{question.options.map((option, n) => <button key={n} className={`${choice === n ? 'selected' : ''} ${graded && n === question.correct ? 'correct' : graded && choice === n ? 'incorrect' : ''}`} onClick={() => { setChoice(n); setGraded(false); }}><span>{'ABCD'[n]}</span><code>{option}</code>{graded && n === question.correct && <Check size={17} />}</button>)}</div><button className="primary" disabled={choice === null} onClick={() => setGraded(true)}>验证并查看原因 <ChevronRight size={16} /></button>{graded && <div className={`quiz-feedback ${choice === question.correct ? 'correct' : 'incorrect'}`} role="status"><strong>{choice === question.correct ? '判断正确。' : '这也是常见的误解，沿着已确认段重新想一想。'}</strong><p>{question.explanation}</p></div>}</>}
      {tab === 4 && <><div className="simulation-heading"><h3>完整模拟：在 abababc 中寻找 ababc</h3><span>比较 {simulation + 1} / {comparisons.length}</span><button aria-label="重新模拟" onClick={resetSimulation}><RotateCcw size={16} /></button></div><MatchVisual text="abababc" pattern="ababc" step={sim} />{!simFinished ? <><p className="sim-question">现在 <code>i = {sim.i}</code>，<code>j = {sim.j}</code>。你认为应该怎么做？</p><div className="answer-options">{['字符相等，j++ 扩展匹配', '失配且 j > 0，j = next[j−1]', '失配且 j = 0，主串前进'].map((v, n) => <button key={v} onClick={() => {
        const correct = sim.equal ? 0 : sim.j > 0 ? 1 : 2;
        if (correct !== n) { setSimFeedback(`再看一次：text[${sim.i}] = ${'abababc'[sim.i]}，pattern[${sim.j}] = ${'ababc'[sim.j]}。${sim.equal ? '字符相等，可以扩展。' : sim.j > 0 ? '字符不同，仍有已匹配信息，先回退候选而不是移动 i。' : '没有可保留前缀，处理完当前主串字符后前进。'}`); return; }
        setSimFeedback(`✓ ${sim.equal ? `匹配长度扩展到 ${sim.j + 1}。` : sim.j > 0 ? `查询 next[${sim.j - 1}] = ${trace.next[sim.j - 1]}，i 保持在 ${sim.i}。` : 'j 已经为 0，i 前进。'}`);
        if (simulation === comparisons.length - 1) setSimFinished(true); else setSimulation(s => s + 1);
      }}><span>{'ABC'[n]}</span>{v}</button>)}</div></> : <div className="simulation-complete"><Sparkles size={23} /><h3>模拟完成！在下标 2 找到完整匹配。</h3><p>你亲手完成了 {comparisons.length} 次比较，也让主串指针在失配时保持不动。</p></div>}{simFeedback && <p className="sim-feedback" role="status">{simFeedback}</p>}</>}
    </div></div>
    <LessonTitle number="02" title="把最容易混淆的地方，讲清楚" caption="展开一个问题，检查你的解释是否准确。" />
    <div className="boundary-grid">{boundaryNotes.map(([title, note]) => <details key={title}><summary>{title}<ChevronRight size={15} /></summary><p>{note}</p></details>)}</div>
    <Insight title="能够验证，比能够背诵更重要"><p>遇到不确定的输入，回到实验台：预测、单步、观察，再用回退关系图验证你的解释。所有练习采用相同的 next 定义，与 Java 代码和动画一致。</p></Insight>
  </>;
}
