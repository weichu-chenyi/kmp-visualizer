import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
export function StringInputs({ pattern, text, onApply, maxPattern = 32 }: { pattern: string; text?: string; maxPattern?: number; onApply: (pattern: string, text?: string) => void }) {
  const [draftP, setP] = useState(pattern), [draftT, setT] = useState(text ?? '');
  const [error, setError] = useState('');
  useEffect(() => { setP(pattern); setT(text ?? ''); setError(''); }, [pattern, text]);
  return <form className="string-inputs" onSubmit={e => {
    e.preventDefault();
    if (!/^[a-zA-Z]*$/.test(draftP) || (text !== undefined && !/^[a-zA-Z]*$/.test(draftT))) { setError('请输入英文字母 a–z / A–Z（区分大小写）；空字符串也可以实验。'); return; }
    if (draftP.length > maxPattern || draftT.length > 80) { setError(`模式串最多 ${maxPattern} 个字符，主串最多 80 个字符。`); return; }
    onApply(draftP, text === undefined ? undefined : draftT); setError('');
  }}>
    {text !== undefined && <label>主串 <code>text</code><input aria-label="主串 text" value={draftT} onChange={e => setT(e.target.value)} maxLength={80} spellCheck={false} autoComplete="off" /></label>}
    <label>{text === undefined ? '探索字符串' : '模式串'} <code>pattern</code><input aria-label="模式串 pattern" value={draftP} onChange={e => setP(e.target.value)} maxLength={maxPattern} spellCheck={false} autoComplete="off" /></label>
    <button className="apply-button" type="submit">更新实验 <ArrowRight size={14} /></button>
    <div className={`input-hint ${error ? 'error' : ''}`} role={error ? 'alert' : undefined}>{error || `仅英文字母 · 区分大小写 · ${text !== undefined ? '主串 ≤ 80，' : ''}模式串 ≤ ${maxPattern} · 允许空串`}</div>
  </form>;
}
