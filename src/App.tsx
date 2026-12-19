import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, FlaskConical, GraduationCap, Layers, Menu, Monitor, X } from 'lucide-react';
import { chapters } from './course';
import type { FallbackContext } from './lessons/FallbackExplorer';
const Introduction = lazy(() => import('./lessons/Introduction').then(m => ({ default: m.Introduction })));
const PrefixExplorer = lazy(() => import('./lessons/PrefixExplorer').then(m => ({ default: m.PrefixExplorer })));
const FallbackExplorer = lazy(() => import('./lessons/FallbackExplorer').then(m => ({ default: m.FallbackExplorer })));
const AlgorithmLab = lazy(() => import('./lessons/AlgorithmLab').then(m => ({ default: m.AlgorithmLab })));
const AlgorithmRace = lazy(() => import('./lessons/AlgorithmRace').then(m => ({ default: m.AlgorithmRace })));
const Exercises = lazy(() => import('./lessons/Exercises').then(m => ({ default: m.Exercises })));

export function App() {
  const [chapter, setChapter] = useState(0);
  const [teacher, setTeacher] = useState(false);
  const [menu, setMenu] = useState(false);
  const [buildPattern, setBuildPattern] = useState('ababac');
  const [matching, setMatching] = useState({ text: 'abababc', pattern: 'ababc' });
  const [all, setAll] = useState(false);
  const [context, setContext] = useState<FallbackContext>();
  const [buildIndex, setBuildIndex] = useState(0);
  const [matchIndex, setMatchIndex] = useState(0);
  const rememberBuild = useCallback((n: number) => setBuildIndex(n), []);
  const rememberMatch = useCallback((n: number) => setMatchIndex(n), []);
  const [completed, setCompleted] = useState<number[]>(() => {
    try { const saved: unknown = JSON.parse(localStorage.getItem('kmp-progress') || '[]'); return Array.isArray(saved) ? saved.filter(n => Number.isInteger(n) && n >= 0 && n < 8) : []; } catch { return []; }
  });
  const go = (n: number) => { setChapter(n); setMenu(false); history.replaceState(null, '', `#chapter-${n + 1}`); window.scrollTo({ top: 0, behavior: 'instant' }); };
  useEffect(() => {
    const exit = (e: KeyboardEvent) => { if (e.key === 'Escape') { setTeacher(false); setMenu(false); } };
    window.addEventListener('keydown', exit); return () => window.removeEventListener('keydown', exit);
  }, []);
  useEffect(() => {
    const readHash = () => { const n = Number(location.hash.replace('#chapter-', '')); if (Number.isInteger(n) && n >= 1 && n <= 8) setChapter(n - 1); };
    readHash(); window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);
  const finish = () => { const next = [...new Set([...completed, chapter])]; setCompleted(next); try { localStorage.setItem('kmp-progress', JSON.stringify(next)); } catch { /* 禁用持久化时仍可在本次会话学习 */ } };
  const updateBuild = (pattern: string) => { setBuildPattern(pattern); setBuildIndex(0); };
  const updateMatch = (pattern: string, text?: string) => { setMatching(prev => ({ pattern, text: text ?? prev.text })); setMatchIndex(0); };
  const explore = (c: FallbackContext) => { setContext(c); go(3); };
  return <div className={`app ${teacher ? 'teacher' : ''}`}>
    <a className="skip-link" href="#main">跳到课程内容</a>
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={() => setMenu(!menu)} aria-label="切换课程目录">{menu ? <X size={20} /> : <Menu size={20} />}</button>
      <button className="brand" onClick={() => go(0)} aria-label="KMP Visual Lab 首页"><span className="brand-icon"><Layers size={23} /></span><span>KMP <strong>Visual Lab</strong><small>字符串算法 · 交互式学习</small></span></button>
      <nav className="topnav" aria-label="主导航"><button className={chapter < 4 || chapter === 7 ? 'active' : ''} onClick={() => go(0)}>交互课程</button><button className={chapter === 4 || chapter === 5 ? 'active' : ''} onClick={() => go(4)}>算法实验台</button><button className={chapter === 6 ? 'active' : ''} onClick={() => go(6)}>算法竞赛</button></nav>
      <button className={`teacher-button ${teacher ? 'selected' : ''}`} onClick={e => { setTeacher(!teacher); e.currentTarget.blur(); window.scrollTo({ top: 0, behavior: 'instant' }); }} title="教师演示模式（Esc 退出）"><Monitor size={16} /><span>{teacher ? '退出演示' : '教师演示'}</span></button>
    </header>
    <aside className={`sidebar ${menu ? 'open' : ''}`}>
      <div className="course-label"><BookOpen size={16} /> 学习路线 <span>8 章</span></div>
      <div className="course-progress"><div><span>你的学习进度</span><strong>{completed.length} / 8</strong></div><div className="progress-track"><i style={{ width: `${completed.length / 8 * 100}%` }} /></div></div>
      <nav aria-label="章节目录">{chapters.map((item, n) => <button key={item.title} onClick={() => go(n)} className={`chapter-link ${chapter === n ? 'active' : ''}`} aria-current={chapter === n ? 'step' : undefined}><span className="chapter-number">{completed.includes(n) ? <Check size={15} /> : String(n + 1).padStart(2, '0')}</span><span><strong>{item.title}</strong><small>{item.short}</small></span>{chapter === n && <ChevronRight size={15} />}</button>)}</nav>
      <div className="sidebar-note"><FlaskConical size={21} /><strong>算法，亲手试一试。</strong><p>每一步都可以回放。<br />每个答案都可以验证。</p><span>无需安装 · 本地实时计算</span></div>
      <div className="sidebar-footer">为理解而设计 <span>Java 教学版</span></div>
    </aside>
    <main id="main" key={chapter}>
      <div className="breadcrumb">交互课程 <ChevronRight size={13} /><span>第 {String(chapter + 1).padStart(2, '0')} 章</span><span className="read-time"><GraduationCap size={15} /> 自由探索 · 随时回放</span></div>
      {chapter === 0 ? <section className="hero"><div><div className="eyebrow"><span /> 从一个问题，走进一个算法</div><h1>让每一次比较<br /><em>都有意义。</em></h1><p>理解 KMP，不必从公式开始。<br />观察、尝试、回退，亲手发现字符串里的规律。</p><button className="primary" onClick={() => document.getElementById('lesson')?.scrollIntoView({ behavior: 'smooth' })}>开始探索 <ArrowDown size={17} /></button><div className="hero-meta"><span><Check size={14} /> 真实算法驱动</span><span><Check size={14} /> Java 代码同步</span></div></div><div className="hero-visual"><div className="mini-label"><span className="live-dot" /> 把已经知道的，留给下一步</div><div className="mini-string">{'abababc'.split('').map((c, i) => <span className={i < 4 ? 'known' : i === 4 ? 'focus' : ''} key={i}>{c}</span>)}</div><div className="mini-string shifted">{'ababc'.split('').map((c, i) => <span className={i < 2 ? 'known' : i === 2 ? 'focus' : ''} key={i}>{c}</span>)}</div><svg viewBox="0 0 360 70" aria-label="已确认的字符信息被保留"><path d="M 50 10 C 50 52 170 52 170 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" /><path d="m165 15 5-6 5 6" fill="none" stroke="currentColor" /><text x="112" y="65" textAnchor="middle">保留匹配，继续向前</text></svg><div className="hero-visual-footer"><span>少一点重复</span><ArrowRight size={16} /><strong>多一点理解</strong></div></div></section> : <section className="chapter-heading"><div className="eyebrow"><span /> {chapters[chapter].eyebrow} <b>CHAPTER {String(chapter + 1).padStart(2, '0')}</b></div><h1>{chapters[chapter].title}</h1><p>{chapters[chapter].description}</p></section>}
      <div id="lesson"><Suspense fallback={<div className="panel loading">正在准备交互实验…</div>}>
        {chapter === 0 && <Introduction onNext={() => go(1)} />}
        {chapter === 1 && <PrefixExplorer />}
        {chapter === 2 && <PrefixExplorer manual />}
        {chapter === 3 && <FallbackExplorer context={context} onReturn={source => go(source === 'next' ? 4 : 5)} />}
        {chapter === 4 && <AlgorithmLab type="next" pattern={buildPattern} onInput={updateBuild} onExplore={explore} initialIndex={buildIndex} onProgress={rememberBuild} />}
        {chapter === 5 && <AlgorithmLab type="kmp" pattern={matching.pattern} text={matching.text} onInput={updateMatch} onExplore={explore} initialIndex={matchIndex} onProgress={rememberMatch} all={all} onAll={v => { setAll(v); setMatchIndex(0); }} />}
        {chapter === 6 && <AlgorithmRace pattern={matching.pattern} text={matching.text} onInput={updateMatch} />}
        {chapter === 7 && <Exercises />}
      </Suspense></div>
      <footer className="lesson-footer"><button className="text-button" disabled={chapter === 0} onClick={() => go(chapter - 1)}><ChevronLeft size={16} /> 上一章</button><button className={`completion ${completed.includes(chapter) ? 'done' : ''}`} onClick={finish}><Check size={16} />{completed.includes(chapter) ? '本章已学完' : '标记本章已学完'}</button><button className="text-button" disabled={chapter === 7} onClick={() => go(chapter + 1)}>下一章 <ChevronRight size={16} /></button></footer>
      <div className="bottom-note">KMP Visual Lab <span>理解规律，而不只是记住公式。</span></div>
    </main>
  </div>;
}
