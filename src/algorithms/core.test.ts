import { describe, expect, it } from 'vitest';
import { borders, bruteForce, buildNext, fallbackChain, kmp } from './core';

function naiveNext(pattern: string) {
  return Array.from({ length: pattern.length }, (_, i) => borders(pattern.slice(0, i + 1)).filter(b => b.equal).at(-1)?.length ?? 0);
}
function naiveHits(text: string, pattern: string) {
  return Array.from({ length: Math.max(0, text.length - pattern.length + 1) }, (_, i) => i).filter(i => text.slice(i, i + pattern.length) === pattern);
}
describe('前缀函数与连续回退', () => {
  it.each(['', 'a', 'ababac', 'aaaaab', 'abcdef', 'ababa', 'aabaaab', 'abcabcabx', 'aaaaaa'])('%s 与定义枚举一致', p => {
    const trace = buildNext(p);
    expect(trace.next).toEqual(naiveNext(p));
    expect(trace.comparisons).toBe(trace.steps.filter(s => s.kind === 'compare').length);
    expect(trace.steps.at(-1)?.next).toEqual(trace.next);
  });
  it('ababac 在最后一位复用 next[2] 和 next[0]', () => {
    const steps = buildNext('ababac').steps.filter(s => s.kind === 'fallback');
    expect(steps.map(s => [s.i, s.from, s.j, s.lookup])).toEqual([[5, 3, 1, 2], [5, 1, 0, 0]]);
  });
  it('aaaaab 连续四次回退，必须使用 while', () => {
    expect(buildNext('aaaaab').steps.filter(s => s.kind === 'fallback').map(s => [s.from, s.j])).toEqual([[4, 3], [3, 2], [2, 1], [1, 0]]);
  });
  it('回退链精确等于所有有效边界，从长到短', () => {
    for (const p of ['ababac', 'aaaaab', 'abcabcabc', 'aabaaab']) {
      const n = buildNext(p).next;
      for (let j = 1; j <= p.length; j++) {
        const valid = borders(p.slice(0, j)).filter(b => b.equal).map(b => b.length).reverse();
        expect(fallbackChain(n, j)).toEqual([j, ...valid, 0]);
      }
    }
  });
  it('快照数组独立，跳转与反向访问不改变状态', () => {
    const trace = buildNext('ababac');
    const serialized = JSON.stringify(trace.steps);
    for (const s of [...trace.steps].reverse()) expect(s.next).toHaveLength(6);
    expect(JSON.stringify(trace.steps)).toBe(serialized);
    expect(trace.steps[0].next).toEqual(Array(6).fill(null));
    expect(trace.steps[1].next).toEqual([0, null, null, null, null, null]);
    expect(new Set(trace.steps.map(s => s.next)).size).toBe(trace.steps.length);
  });
  it('每个构建状态的候选前缀与已确认后缀一致', () => {
    for (const p of ['ababac', 'aaaaab', 'aabaaab', 'ababa']) {
      for (const s of buildNext(p).steps) {
        if (s.j) expect(p.slice(0, s.j)).toBe(p.slice(s.matchedEnd! - s.j, s.matchedEnd));
      }
    }
  });
  it('关键条件读取缓存，不额外增加字符比较次数', () => {
    const t = buildNext('ababac');
    for (let i = 1; i < t.steps.length; i++) {
      const s = t.steps[i];
      expect(s.comparisons - t.steps[i - 1].comparisons).toBe(s.kind === 'compare' ? 1 : 0);
    }
    expect(t.steps.some(s => s.kind === 'check' && s.line === 7)).toBe(true);
    expect(t.steps.some(s => s.kind === 'check' && s.line === 11)).toBe(true);
  });
});
describe('匹配结果、统计与指针', () => {
  const cases = [['abababc', 'ababc'], ['aaaaaa', 'aaa'], ['abc', 'd'], ['', ''], ['a', ''], ['', 'a'], ['ab', 'abc'], ['aaaaab', 'aaab'], ['abcabc', 'abc'], ['a', 'a'], ['😀a😀', '😀']];
  it.each(cases)('text=%s pattern=%s 与 indexOf 等价', (text, pattern) => {
    for (const algorithm of [kmp, bruteForce]) {
      const first = algorithm(text, pattern);
      expect(first.matches[0] ?? -1).toBe(text.indexOf(pattern));
      expect(algorithm(text, pattern, true).matches).toEqual(naiveHits(text, pattern));
      expect(first.comparisons).toBe(first.steps.filter(s => s.kind === 'compare').length);
      expect(first.steps.at(-1)?.comparisons).toBe(first.comparisons);
    }
  });
  it('匹配失败时 i 保持不动且主串指针从不倒退', () => {
    const steps = kmp('ababababac', 'ababac').steps;
    for (let s = 1; s < steps.length; s++) {
      expect(steps[s].i).toBeGreaterThanOrEqual(steps[s - 1].i);
      if (steps[s].kind === 'fallback') {
        expect(steps[s].i).toBe(steps[s - 1].i);
        expect(steps[s].j).toBeLessThan(steps[s].from!);
      }
    }
  });
  it('正确找到重叠匹配', () => expect(kmp('aaaaa', 'aaa', true).matches).toEqual([0, 1, 2]));
  it('重复比较口径为再次比较同一主串位置', () => {
    for (const algorithm of [kmp, bruteForce]) {
      const t = algorithm('aaaaaaaaab', 'aaaab');
      const seen = new Set<number>();
      let repeated = 0;
      for (const s of t.steps.filter(s => s.kind === 'compare')) { if (seen.has(s.i)) repeated++; seen.add(s.i); expect(s.repeated).toBe(repeated); }
    }
  });
  it('确定种子的 1000 组随机输入同时校验算法、统计、线性比较上界', () => {
    let seed = 1729;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
    const str = (n: number) => Array.from({ length: n }, () => 'abc'[Math.floor(random() * 3)]).join('');
    for (let run = 0; run < 1000; run++) {
      const text = str(Math.floor(random() * 35)), p = str(Math.floor(random() * 13));
      const next = buildNext(p);
      expect(next.next).toEqual(naiveNext(p));
      expect(next.comparisons).toBeLessThanOrEqual(2 * p.length);
      const a = kmp(text, p, true), b = bruteForce(text, p, true);
      expect(a.matches).toEqual(naiveHits(text, p));
      expect(b.matches).toEqual(a.matches);
      expect(a.comparisons).toBeLessThanOrEqual(2 * text.length);
      for (const trace of [a, b]) expect(trace.comparisons).toBe(trace.steps.filter(s => s.kind === 'compare').length);
      next.next.forEach((n, i) => { expect(n).toBeLessThanOrEqual(i); if (i) expect(n).toBeLessThanOrEqual(next.next[i - 1] + 1); });
    }
  });
});
