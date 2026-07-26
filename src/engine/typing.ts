export type CharStatus = 'correct' | 'incorrect' | 'pending';

export interface TypingResult {
  statuses: CharStatus[];
  cursor: number;
  isComplete: boolean;
}

export function evaluateTyping(target: string, typed: string): TypingResult {
  const targetChars = Array.from(target);
  const typedChars = Array.from(typed);
  const statuses: CharStatus[] = targetChars.map((ch, i) => {
    if (i >= typedChars.length) return 'pending';
    return typedChars[i] === ch ? 'correct' : 'incorrect';
  });
  const isComplete =
    typedChars.length === targetChars.length &&
    statuses.every((s) => s === 'correct');
  const cursor = Math.min(typedChars.length, targetChars.length);
  return { statuses, cursor, isComplete };
}
