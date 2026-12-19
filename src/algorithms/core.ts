import type { Step, Trace } from './types';

/** 收集不可变快照；UI 只选择快照，不参与算法计算。 */
function recorder(pattern: string) {
  const steps: Step[] = [];
  const state: Step = { kind: 'start', i: 0, j: 0, line: 2, next: Array(pattern.length).fill(null), comparisons: 0, matches: [], alignment: 0, visited: [], repeated: 0, note: '' };
  const push = (patch: Partial<Step>) => {
    Object.assign(state, { equal: undefined, from: undefined, lookup: undefined }, patch);
    steps.push({ ...state, next: [...state.next], matches: [...state.matches], visited: [...state.visited] });
  };
  return { steps, state, push };
}

export function buildNext(pattern: string): Trace {
  const { steps, state, push } = recorder(pattern);
  const next = Array<number>(pattern.length).fill(0);
  push({ note: pattern.length ? '创建 next 数组。尚未计算的位置显示为 ·，不是 0。' : '空模式串没有 next 元素，直接返回空数组。' });
  if (!pattern.length) { push({ kind: 'done', line: 16, note: '返回空数组 []。' }); return { steps, next, matches: [], comparisons: 0, preprocessing: 0 }; }
  state.next[0] = 0;
  push({ kind: 'write', line: 3, note: 'next[0] = 0：一个字符没有非空的相等真前后缀。' });
  let j = 0;
  push({ kind: 'start', line: 4, j, matchedEnd: 1, note: '初始化 j = 0。从长度为 0 的候选开始。' });
  for (let i = 1; i < pattern.length; i++) {
    push({ kind: 'move', line: 5, i, j, matchedEnd: i, note: `i 前进到 ${i}。沿用 next[${i - 1}] = ${j}，尝试扩展已知前后缀。` });
    let equal = pattern[i] === pattern[j];
    push({ kind: 'compare', line: 6, i, j, equal, comparisons: state.comparisons + 1, note: `比较 pattern[${i}] = ${pattern[i]} 与 pattern[${j}] = ${pattern[j]}：${equal ? '相等，可以扩展。' : '不相等，当前候选无法扩展。'}` });
    push({ kind: 'check', line: 7, note: j > 0 && !equal ? 'j > 0 且扩展失败，进入 while 继续寻找候选。' : 'while 条件不成立：候选已空或扩展成功，跳过回退。' });
    while (j > 0 && !equal) {
      const from = j;
      j = next[j - 1];
      push({ kind: 'fallback', line: 8, j, from, lookup: from - 1, note: `j：${from} → ${j}。查询 next[${from - 1}] = ${j}，保留已匹配部分自身的最长相等真前后缀。i = ${i} 保持不动。` });
      equal = pattern[i] === pattern[j];
      push({ kind: 'compare', line: 9, equal, comparisons: state.comparisons + 1, note: `回退后比较 pattern[${i}] = ${pattern[i]} 与 pattern[${j}] = ${pattern[j]}：${equal ? '相等。' : '仍不相等。'}` });
      push({ kind: 'check', line: 7, note: j > 0 && !equal ? '仍有候选且仍然失配，while 再执行一次。' : 'while 条件不再成立，结束回退循环。' });
    }
    push({ kind: 'check', line: 11, note: equal ? 'equal 为 true，接下来执行 j++。' : 'equal 为 false，不扩展，保持 j = 0。' });
    if (equal) { j++; push({ kind: 'advance', line: 12, j, matchedEnd: i + 1, note: `两个字符相等，j++，候选长度扩展到 ${j}。` }); }
    next[i] = j;
    state.next[i] = j;
    push({ kind: 'write', line: 14, matchedEnd: i + 1, note: `写入 next[${i}] = ${j}。${j ? `最长相等真前后缀是「${pattern.slice(0, j)}」。` : '没有非空的相等真前后缀。'}` });
  }
  push({ kind: 'done', line: 16, note: `构建完成：[${next.join(', ')}]，共 ${state.comparisons} 次字符比较。` });
  return { steps, next, matches: [], comparisons: state.comparisons, preprocessing: state.comparisons };
}

export function fallbackChain(next: number[], length: number): number[] {
  const chain = [length];
  while (length > 0) { length = next[length - 1]; chain.push(length); }
  return chain;
}

/** 返回与 Java charAt 相同的 UTF-16 下标；所有匹配允许重叠。 */
export function kmp(text: string, pattern: string, all = false): Trace {
  const prep = buildNext(pattern);
  const { steps, state, push } = recorder(pattern);
  state.next = prep.next;
  push({ line: 3, note: `预处理完成，next = [${prep.next.join(', ')}]。预处理进行了 ${prep.comparisons} 次比较，下面单独统计匹配阶段。` });
  if (!pattern.length) {
    state.matches = all ? Array.from({ length: text.length + 1 }, (_, i) => i) : [0];
    push({ kind: 'done', line: 4, note: `约定空模式串${all ? '在每个字符边界匹配' : '首次出现在下标 0'}。匹配阶段无需比较。` });
    return { steps, next: prep.next, matches: state.matches, comparisons: 0, preprocessing: prep.comparisons };
  }
  let j = 0;
  push({ kind: 'start', line: 5, note: '初始化 j = 0，还没有匹配任何模式字符。' });
  for (let i = 0; i < text.length; i++) {
    push({ kind: 'move', line: 6, i, j, alignment: i - j, note: `主串 i = ${i}，模式串 j = ${j}。本轮从这两个字符开始比较。` });
    let equal = text[i] === pattern[j];
    state.repeated += state.visited.includes(i) ? 1 : 0;
    state.visited.push(i);
    push({ kind: 'compare', line: 7, equal, comparisons: state.comparisons + 1, note: `text[${i}] = ${text[i]} 与 pattern[${j}] = ${pattern[j]} ${equal ? '相等。' : '失配。主串指针保持在这里。'}` });
    push({ kind: 'check', line: 8, note: j > 0 && !equal ? 'j > 0 且失配，进入 while 回退。' : '候选已空或字符相等，无需进入回退循环。' });
    while (j > 0 && !equal) {
      const from = j;
      j = prep.next[j - 1];
      push({ kind: 'fallback', line: 9, j, from, lookup: from - 1, alignment: i - j, note: `j：${from} → ${j}，使用 next[${from - 1}] = ${j}。主串 i = ${i} 不回退；左边 ${j} 个字符的匹配信息仍然有效。` });
      equal = text[i] === pattern[j];
      state.repeated++;
      state.visited.push(i);
      push({ kind: 'compare', line: 10, equal, comparisons: state.comparisons + 1, note: `i 仍为 ${i}。改用 pattern[${j}] = ${pattern[j]} 与 text[${i}] = ${text[i]} 比较：${equal ? '相等。' : '仍失配。'}` });
      push({ kind: 'check', line: 8, note: j > 0 && !equal ? '仍有可保留的匹配，while 继续回退。' : 'while 条件不成立，退出回退循环。' });
    }
    push({ kind: 'check', line: 12, note: equal ? 'equal 为 true，接下来增加已匹配长度。' : 'equal 为 false，不增加 j，接下来处理匹配完成条件。' });
    if (equal) { j++; push({ kind: 'advance', line: 13, j, note: `j++ → ${j}，已经连续匹配 ${j} 个字符。` }); }
    push({ kind: 'check', line: 15, note: j === pattern.length ? `j = ${j} 等于模式串长度，找到完整匹配。` : `j = ${j} 尚未达到模式串长度 ${pattern.length}，下一轮继续扫描。` });
    if (j === pattern.length) {
      const start = i - pattern.length + 1;
      state.matches.push(start);
      push({ kind: 'match', line: 16, note: `找到匹配：末尾下标 ${i} − 长度 ${pattern.length} + 1 = 起点 ${start}。` });
      if (!all) { push({ kind: 'done', line: 17, note: `首次匹配在下标 ${start}。匹配阶段共 ${state.comparisons} 次比较。` }); return { steps, next: prep.next, matches: [...state.matches], comparisons: state.comparisons, preprocessing: prep.comparisons }; }
      const from = j;
      j = prep.next[j - 1];
      push({ kind: 'fallback', line: 18, j, from, lookup: from - 1, alignment: i + 1 - j, note: `保留长度 ${j} 的相等前后缀，下一轮 i 前进。这样可以继续找到重叠匹配。` });
    }
  }
  push({ kind: 'done', line: 21, note: state.matches.length ? `全部匹配位置：[${state.matches.join(', ')}]。` : '已扫描完主串，没有找到匹配。首次查找的结果为 -1。' });
  return { steps, next: prep.next, matches: [...state.matches], comparisons: state.comparisons, preprocessing: prep.comparisons };
}

export function bruteForce(text: string, pattern: string, all = false): Trace {
  const { steps, state, push } = recorder(pattern);
  state.next = [];
  push({ line: 2, note: '从主串起点开始尝试，失配后将起点右移一位，再从模式串开头比较。' });
  if (!pattern.length) {
    state.matches = all ? Array.from({ length: text.length + 1 }, (_, i) => i) : [0];
    push({ kind: 'done', line: 3, note: '空模式串在字符边界匹配，无需字符比较。' });
    return { steps, next: [], matches: state.matches, comparisons: 0, preprocessing: 0 };
  }
  for (let start = 0; start <= text.length - pattern.length; start++) {
    push({ kind: 'move', line: 4, i: start, j: 0, alignment: start, note: `模式串起点移到 ${start}，j 重新从 0 开始。` });
    let j = 0;
    while (j < pattern.length) {
      const i = start + j;
      const equal = text[i] === pattern[j];
      const repeated = state.visited.includes(i);
      state.visited.push(i);
      push({ kind: 'compare', line: 7, i, j, equal, repeated: state.repeated + (repeated ? 1 : 0), comparisons: state.comparisons + 1, note: `比较 text[${i}] = ${text[i]} 与 pattern[${j}] = ${pattern[j]}：${equal ? '相等。' : '失配，下个起点重新比较。'}${repeated ? ' 这个主串位置已经被比较过。' : ''}` });
      if (!equal) break;
      j++;
      push({ kind: 'advance', line: 8, j, note: `j++ → ${j}，继续检查下一个字符。` });
    }
    if (j === pattern.length) {
      state.matches.push(start);
      push({ kind: 'match', line: 11, note: `在下标 ${start} 找到完整匹配。` });
      if (!all) break;
    }
  }
  push({ kind: 'done', line: 15, note: state.matches.length ? `匹配位置：[${state.matches.join(', ')}]，共 ${state.comparisons} 次比较。` : `没有匹配，返回 -1。共 ${state.comparisons} 次比较。` });
  return { steps, next: [], matches: [...state.matches], comparisons: state.comparisons, preprocessing: 0 };
}

/** 枚举定义，供手工探索和独立测试基准使用。 */
export function borders(s: string) {
  return Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => {
    const length = i + 1;
    const prefix = s.slice(0, length), suffix = s.slice(s.length - length);
    return { length, prefix, suffix, equal: prefix === suffix };
  });
}
