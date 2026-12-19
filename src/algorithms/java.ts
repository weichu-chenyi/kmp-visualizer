export const NEXT_JAVA = `static int[] buildNext(String pattern) {
    int[] next = new int[pattern.length()];
    if (pattern.isEmpty()) return next; // next[0] 默认为 0
    int j = 0;
    for (int i = 1; i < pattern.length(); i++) {
        boolean equal = pattern.charAt(i) == pattern.charAt(j);
        while (j > 0 && !equal) {
            j = next[j - 1];
            equal = pattern.charAt(i) == pattern.charAt(j);
        }
        if (equal) {
            j++;
        }
        next[i] = j;
    }
    return next;
}`;
export const KMP_JAVA = `static java.util.List<Integer> kmp(String text, String pattern, boolean all) {
    java.util.List<Integer> hits = new java.util.ArrayList<>();
    int[] next = buildNext(pattern);
    if (pattern.isEmpty()) { for (int k = 0; k <= (all ? text.length() : 0); k++) hits.add(k); return hits; }
    int j = 0;
    for (int i = 0; i < text.length(); i++) {
        boolean equal = text.charAt(i) == pattern.charAt(j);
        while (j > 0 && !equal) {
            j = next[j - 1];
            equal = text.charAt(i) == pattern.charAt(j);
        }
        if (equal) {
            j++;
        }
        if (j == pattern.length()) {
            hits.add(i - pattern.length() + 1);
            if (!all) return hits;
            j = next[j - 1];
        }
    }
    return hits;
}`;
export const BRUTE_JAVA = `static java.util.List<Integer> brute(String text, String pattern, boolean all) {
    java.util.List<Integer> hits = new java.util.ArrayList<>();
    if (pattern.isEmpty()) { for (int k = 0; k <= (all ? text.length() : 0); k++) hits.add(k); return hits; }
    for (int start = 0; start <= text.length() - pattern.length(); start++) {
        int j = 0;
        while (j < pattern.length()) {
            if (text.charAt(start + j) != pattern.charAt(j)) break;
            j++;
        }
        if (j == pattern.length()) {
            hits.add(start);
            if (!all) return hits;
        }
    }
    return hits;
}`;
export const LINE_NOTES: Record<string, Record<number, string>> = {
  next: { 2: '创建 int 数组，Java 初值为 0；图示中的 · 表示答案还未确认。', 3: 'Java int 数组初值为 0，所以 next[0] 无需再次赋值；空串提前返回。', 4: '把当前候选长度 j 初始化为 0。', 5: 'i 从 1 开始，因为 next[0] 已确定。j 是上一轮的最长候选长度。', 6: '比较新字符和前缀待扩展的字符；缓存 equal，避免重复字符比较。', 7: '候选非空且扩展失败时循环回退，一次回退可能还不够。', 8: '已匹配部分长度为 j，最后下标为 j−1，所以查询 next[j−1]。', 9: '回退后立即验证更短候选能否扩展，i 保持不动。', 11: '只读取缓存的 equal，不进行额外字符比较。', 12: '相等则增加一个字符，最长长度最多比上一轮增加 1。', 14: '保存答案，之后的步骤可以复用它。', 16: '返回完整的前缀函数数组。' },
  kmp: { 3: '先预处理模式串，匹配阶段复用这个数组。可在上一章逐步构建。', 4: '这里约定空模式串匹配字符边界，与首次 indexOf 返回 0 一致。', 6: '主串指针只向前扫描；在一轮的连续回退里 i 保持不动。', 7: '每一次真实字符比较只统计一次。', 9: '保留已匹配段的相等前后缀，移动模式串而不倒退主串。', 10: '用相同的主串字符重新尝试更短候选。', 13: '已经匹配的长度增加 1。j 也指向下一个待比较的模式字符。', 16: 'i 是匹配末尾下标，所以起点是 i−m+1。', 17: '只找首次出现时立即返回；找全部时继续。', 18: '完整匹配后复用最长边界，以保留可能的重叠匹配。', 21: '返回已找到的位置；空列表表示不存在。' },
  brute: { 4: '每次起点右移 1，重新比较模式串。', 7: '失配即退出本轮，已经匹配过的前缀不会被复用。', 8: '两个字符相等，继续下一位。', 11: '长度等于模式串长度，记录起点。' },
};
