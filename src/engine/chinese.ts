export interface ChineseResult {
  matchedCount: number;
  isComplete: boolean;
  isPrefix: boolean;
}

export function evaluateChinese(target: string, typed: string): ChineseResult {
  const t = Array.from(target);
  const u = Array.from(typed);
  let matched = 0;
  while (matched < u.length && matched < t.length && u[matched] === t[matched]) {
    matched++;
  }
  const isPrefix = matched === u.length;
  const isComplete = isPrefix && u.length === t.length;
  return { matchedCount: matched, isComplete, isPrefix };
}
