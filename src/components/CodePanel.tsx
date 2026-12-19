import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { LINE_NOTES } from '../algorithms/java';
export function CodePanel({ code, line, type }: { code: string; line: number; type: 'next' | 'kmp' | 'brute' }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const codeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = codeRef.current;
    const active = container?.querySelector<HTMLElement>('.executing');
    if (!container || !active) return;
    const y = active.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
    if (y < container.scrollTop || y + active.offsetHeight > container.scrollTop + container.clientHeight) container.scrollTo({ top: Math.max(0, y - container.clientHeight / 2) });
  }, [line]);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setCopyError(true); } };
  const lines = code.split('\n');
  const explanation = LINE_NOTES[type][selected ?? line] ?? '这是当前算法的程序结构。点击比较、回退或赋值所在行，可查看具体解释。';
  return <div className="code-panel"><header><span><FileCode2 size={15} /> {type === 'next' ? 'BuildNext.java' : type === 'kmp' ? 'KMP.java' : 'BruteForce.java'}</span><div className="code-actions"><a href={`${import.meta.env.BASE_URL}KmpAlgorithms.java`} download><Download size={13} />完整示例</a><button aria-label="复制 Java 代码" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}</button></div></header><div className="code-lines" ref={codeRef} aria-label="Java 执行代码">{lines.map((content, i) => <button key={i} className={`code-line ${line === i + 1 ? 'executing' : ''} ${selected === i + 1 ? 'inspected' : ''}`} onClick={() => setSelected(selected === i + 1 ? null : i + 1)} aria-label={`第 ${i + 1} 行：${content}`}><span className="line-no">{i + 1}</span><code>{content.split(/(\b(?:static|int|boolean|if|for|while|return|new|String|true|false)\b)/g).map((token, j) => <span key={j} className={/^(static|int|boolean|if|for|while|return|new|String|true|false)$/.test(token) ? 'keyword' : ''}>{token}</span>)}</code>{line === i + 1 && <span className="execution-arrow">←</span>}</button>)}</div><div className="code-explanation"><span>{selected ? `查看第 ${selected} 行 · 再次点击返回` : `当前执行 · 第 ${line} 行`}</span><p>{explanation}</p>{copyError && <p>复制权限不可用，请选中代码复制。</p>}</div></div>;
}
