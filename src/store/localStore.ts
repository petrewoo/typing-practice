import { emptyProgress, type Progress } from './progress';

const KEY = 'typing-practice-progress';

export function loadLocal(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    return { ...emptyProgress(), ...(JSON.parse(raw) as Progress) };
  } catch {
    return emptyProgress();
  }
}

export function saveLocal(p: Progress): void {
  localStorage.setItem(KEY, JSON.stringify(p));
}
