export interface SessionStats {
  wpm: number;
  accuracy: number;
}

export function computeStats(input: {
  correctChars: number;
  totalKeystrokes: number;
  elapsedMs: number;
}): SessionStats {
  const minutes = input.elapsedMs / 60000;
  const wpm = minutes > 0 ? input.correctChars / 5 / minutes : 0;
  const accuracy =
    input.totalKeystrokes > 0 ? input.correctChars / input.totalKeystrokes : 0;
  return { wpm: Math.round(wpm), accuracy };
}

export function computeCpm(charCount: number, elapsedMs: number): number {
  const minutes = elapsedMs / 60000;
  return minutes > 0 ? Math.round(charCount / minutes) : 0;
}
