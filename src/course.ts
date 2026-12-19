export const chapters = [
  { title: '为什么需要 KMP？', short: '从重复比较开始', eyebrow: '发现问题', description: '已经比较过的字符，真的需要再比较一次吗？从最直观的字符串查找开始，发现藏在重复工作里的线索。' },
  { title: '前缀与后缀', short: '找到字符串的边界', eyebrow: '建立直觉', description: '一段从开头出发，一段在结尾结束。亲手改变长度，找到它们相等的那一刻。' },
  { title: '认识 next 数组', short: '把规律记录下来', eyebrow: '定义状态', description: '把每个子串的最长相等真前后缀长度记下来。先用眼睛发现规律，再让算法接手。' },
  { title: '历史状态与回退', short: '理解最重要的一次跳转', eyebrow: '核心原理', description: '新的字符到来时，我们已经知道很多。沿着历史答案，找到下一个值得尝试的候选。' },
  { title: '逐行构建 next', short: '让代码与直觉相遇', eyebrow: '算法实验台', description: '像调试 Java 程序一样，亲自控制每一次比较、扩展、回退和写入。每一个画面都有真实的算法依据。' },
  { title: '完整 KMP 匹配', short: '主串指针不再回头', eyebrow: '算法实验台', description: '把 next 带进真正的字符串查找。观察模式串如何移动，以及已经确认的匹配如何被保留下来。' },
  { title: '暴力匹配 vs KMP', short: '在同一条起跑线上', eyebrow: '算法竞赛', description: '同样的输入，不同的路径。用真实字符比较次数，看见信息复用带来的变化。' },
  { title: '练习与易错点', short: '检验你的算法直觉', eyebrow: '学以致用', description: '预测下一步，解释一次回退，修复一行代码。把“看懂了”变成“我能解释清楚”。' },
];
