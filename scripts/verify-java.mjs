import { mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { NEXT_JAVA, KMP_JAVA, BRUTE_JAVA } from '../src/algorithms/java.ts';
import { buildNext, kmp, bruteForce } from '../src/algorithms/core.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'qa', '.java');
await mkdir(output, { recursive: true });
let seed = 42;
const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
const str = n => Array.from({ length: n }, () => 'abc'[Math.floor(random() * 3)]).join('');
const cases = [['abababc', 'ababc'], ['aaaaa', 'aaa'], ['a', ''], ['', ''], ['', 'ab'], ['ab', 'abc'], ['abc', 'd'], ['aaaaab', 'aaaaab']];
for (let i = 0; i < 200; i++) cases.push([str(Math.floor(random() * 35)), str(Math.floor(random() * 13))]);
const statements = cases.flatMap(([text, pattern]) => {
  const t = JSON.stringify(text), p = JSON.stringify(pattern);
  const next = buildNext(pattern);
  const lines = [`count=0; check(java.util.Arrays.toString(buildNext(${p})), ${JSON.stringify(`[${next.next.join(', ')}]`)}); check(count, ${next.comparisons});`];
  for (const all of [false, true]) {
    const fast = kmp(text, pattern, all), brute = bruteForce(text, pattern, all);
    lines.push(`count=0; check(kmp(${t}, ${p}, ${all}).toString(), ${JSON.stringify(`[${fast.matches.join(', ')}]`)}); check(count, ${fast.preprocessing + fast.comparisons});`);
    lines.push(`count=0; check(brute(${t}, ${p}, ${all}).toString(), ${JSON.stringify(`[${brute.matches.join(', ')}]`)}); check(count, ${brute.comparisons});`);
  }
  return lines;
});
const instrument = code => code.replace(/(pattern|text)\.charAt\(([^)]+)\) == pattern\.charAt\(([^)]+)\)/g, 'eq($1.charAt($2), pattern.charAt($3))').replace('text.charAt(start + j) != pattern.charAt(j)', '!eq(text.charAt(start + j), pattern.charAt(j))');
await writeFile(path.join(output, 'KmpVerification.java'), `public class KmpVerification {
static int count=0;
static boolean eq(char a, char b) { count++; return a==b; }
static void check(Object actual, Object expected) { if (!actual.equals(expected)) throw new AssertionError(actual+" != "+expected); }
${instrument(NEXT_JAVA)}
${instrument(KMP_JAVA)}
${instrument(BRUTE_JAVA)}
public static void main(String[] args) {
${statements.join('\n')}
}}
`, 'utf8');
for (const [command, args] of [['javac', ['-encoding', 'UTF-8', 'KmpVerification.java']], ['java', ['KmpVerification']]]) {
  const result = spawnSync(command, args, { cwd: output, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`Java 校验通过：${cases.length} 组输入，next 数组、首次及全部匹配结果、比较次数均一致。`);
