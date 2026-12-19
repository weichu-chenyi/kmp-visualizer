import { mkdir, writeFile } from 'node:fs/promises';
import { NEXT_JAVA, KMP_JAVA, BRUTE_JAVA } from '../src/algorithms/java.ts';
await mkdir(new URL('../public/', import.meta.url), { recursive: true });
await writeFile(new URL('../public/KmpAlgorithms.java', import.meta.url), `/** KMP Visual Lab：与网页实验台一致的完整 Java 示例。 */
public class KmpAlgorithms {
${NEXT_JAVA}

${KMP_JAVA}

${BRUTE_JAVA}

    public static void main(String[] args) {
        String text = args.length > 0 ? args[0] : "abababc";
        String pattern = args.length > 1 ? args[1] : "ababc";
        System.out.println("next: " + java.util.Arrays.toString(buildNext(pattern)));
        System.out.println("KMP first: " + kmp(text, pattern, false));
        System.out.println("KMP all: " + kmp(text, pattern, true));
        System.out.println("Brute all: " + brute(text, pattern, true));
    }
}
`, 'utf8');
console.log('完整 Java 示例已从教学代码导出。');
