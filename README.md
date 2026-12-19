# KMP Visual Lab

用一组可以暂停和回放的实验，理解 KMP 字符串匹配中的指针回退。每次字符比较、候选长度变化和数组写入都能在图示中追踪，实验台同步高亮对应的 Java 代码。

![构建 next 数组时，实验台显示失配位置、候选长度和 Java 回退条件](docs/preview.png)

## 先试一次连续回退

打开「逐行构建 next」，使用模式串 `ababac`。前五个字符 `ababa` 的最长相等真前后缀是 `aba`，长度为 3。最后一个字符 `c` 无法扩展已有前缀，候选长度按 `3 → 1 → 0` 回退。单步执行后应该得到 `[0, 0, 1, 2, 3, 0]`。

再到「完整 KMP 匹配」输入主串 `aaaaa` 和模式串 `aaa`，切换到全部匹配，就能观察下标 `0、1、2` 三次重叠匹配。「暴力匹配 vs KMP」会分开统计预处理和匹配阶段的比较次数，方便判断不同输入下的实际差异。

## 本地启动

推荐 Node.js 24 和 npm。仅运行 Java 对照测试或独立 Java 示例时需要 JDK。

```sh
npm ci
npm run dev
```

打开终端显示的本机地址。开发和构建前会自动从教学代码生成 `public/KmpAlgorithms.java`，可在代码面板点击「完整示例」下载。

### 播放与课堂演示

- 空格播放或暂停，方向键左右单步回放，Home 重置。在输入框或按钮上操作时优先保留控件的键盘行为。
- 用进度条跳到任意步骤，以 0.5 至 4 倍速回放。教师演示模式可以隐藏侧栏，按 Esc 退出。
- 八章内容可自由跳转，涵盖暴力匹配、前后缀、next 定义、回退链、构建与匹配、算法对照和练习。进度保存在浏览器本地。

## 验证和部署

```sh
npm test
npm run verify:java
npm run build
npm run preview
```

[Vitest 测试](src/algorithms/core.test.ts) 覆盖算法结果与轨迹。[Java 对照脚本](scripts/verify-java.mjs) 使用 208 组固定和可复现的随机输入，对比 Java 与 TypeScript 的 next 数组、首次和全部匹配结果及字符比较次数。请确保 `javac` 和 `java` 在 PATH 中，临时文件位于 `qa/.java/`。

生产构建会生成 `dist/`，请通过 HTTP 静态服务器打开。部署到子目录时，在 [Vite 配置](vite.config.ts) 中将 `base` 设为相应路径后重新构建。

## 代码与算法约定

- [算法核心](src/algorithms/core.ts) 以纯函数生成执行轨迹。[Java 示例](src/algorithms/java.ts) 提供高亮和导出的代码。
- [播放控制](src/hooks/usePlayback.ts) 管理进度和键盘操作。[课程组件](src/lessons/) 将算法状态映射到交互实验。
- `next[i]` 表示模式串从 0 到 i 的最长相等真前后缀长度，非空模式串的 `next[0] = 0`。失配时，已匹配的长度 j 按 `j = next[j - 1]` 更新。
- 演示输入为区分大小写的英文字母。空模式串首次匹配位置为 0，全部匹配包含主串的每个边界。算法下标与 Java 的 UTF-16 代码单元一致。
