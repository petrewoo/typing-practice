# Typing Practice — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a deployable, local-only bilingual typing trainer (English touch-typing + Chinese full-pinyin IME) that runs on iPad Safari with an external keyboard, so the whole loop — including the Chinese IME path — can be verified on the real device.

**Architecture:** Static single-page app built with Vite + React + TypeScript. A pure `engine` layer computes typing correctness/speed/accuracy; a `content` layer holds lesson data; a `store` layer persists progress to `localStorage`; a thin `ui` layer renders practice screens. No network, no accounts in Phase 1 — progress lives on the device only.

**Tech Stack:** Vite, React 18, TypeScript, Vitest + @testing-library/react (jsdom), gh-pages for GitHub Pages deploy.

## Phase Boundary

- **Phase 1 (this plan):** local-only, two starter lessons, deployed to GitHub Pages, verified on iPad. Proves the IME risk is handled.
- **Phase 2 (separate plan, later):** Firebase Auth (single fixed account, remember-me) + Firestore cross-device sync, offline-then-sync caching, full curriculum, richer feedback (progress curves, stars, Chinese accuracy tracking).

## Global Constraints

- **Node:** 20+ (the `npm create vite` scaffold pulled Vite 8 / Vitest 4, which require Node ≥20; the dev machine runs Node 26). Superseded the original "18+" assumption after Task 1 scaffolding.
- **Deploy base path:** GitHub Pages project site — Vite `base` MUST be `'/typing-practice/'`. All in-page asset refs use relative paths (no leading `/`).
- **No data leaves the device in Phase 1.** No network calls, no analytics, no accounts.
- **Target device:** iPad Safari + external physical keyboard (primary); desktop browser (secondary). Never iPhone.
- **Chinese correctness rule:** the engine compares only the *final characters* in the input (produced via the system pinyin IME) against the target — it never inspects keystrokes.
- **Test command:** `npm test` (runs `vitest run`). Every task ends green.
- **TDD:** write the failing test first for every `engine`/`content`/`store` unit and every UI component.

---

### Task 1: Scaffold project & test harness

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json` (via template), `index.html` (via template)
- Create: `src/test/setup.ts`
- Create: `src/test/sanity.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: a working `npm run dev`, `npm run build`, and `npm test` toolchain that later tasks rely on.

- [ ] **Step 1: Scaffold with Vite**

Run in the repo root (`typing-practice/`, which already contains `.git` and `docs/`):

```bash
npm create vite@latest . -- --template react-ts
npm install
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

When prompted that the directory is not empty, choose to keep existing files (do NOT overwrite `docs/`, `.git`, `.gitignore`).

- [ ] **Step 2: Configure Vitest + base path in `vite.config.ts`**

Replace `vite.config.ts` with:

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/typing-practice/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
```

- [ ] **Step 3: Create the test setup file**

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom';
```

- [ ] **Step 4: Add the test script**

In `package.json`, ensure the `scripts` block contains:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  }
}
```

- [ ] **Step 5: Write a sanity test**

Create `src/test/sanity.test.ts`:

```ts
import { describe, it, expect } from 'vitest';

describe('toolchain', () => {
  it('runs tests', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 6: Run the test to verify the harness works**

Run: `npm test`
Expected: PASS — 1 passed.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold vite+react+ts with vitest harness"
```

---

### Task 2: Engine — English typing evaluation

**Files:**
- Create: `src/engine/typing.ts`
- Test: `src/engine/typing.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `type CharStatus = 'correct' | 'incorrect' | 'pending'`
  - `interface TypingResult { statuses: CharStatus[]; cursor: number; isComplete: boolean }`
  - `function evaluateTyping(target: string, typed: string): TypingResult`

- [ ] **Step 1: Write the failing test**

Create `src/engine/typing.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { evaluateTyping } from './typing';

describe('evaluateTyping', () => {
  it('marks pending chars beyond what is typed', () => {
    const r = evaluateTyping('asdf', 'as');
    expect(r.statuses).toEqual(['correct', 'correct', 'pending', 'pending']);
    expect(r.cursor).toBe(2);
    expect(r.isComplete).toBe(false);
  });

  it('marks a wrong char incorrect', () => {
    const r = evaluateTyping('asdf', 'axdf');
    expect(r.statuses).toEqual(['correct', 'incorrect', 'correct', 'correct']);
    expect(r.isComplete).toBe(false);
  });

  it('is complete only when fully and correctly typed', () => {
    const r = evaluateTyping('asdf', 'asdf');
    expect(r.isComplete).toBe(true);
    expect(r.cursor).toBe(4);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/engine/typing.test.ts`
Expected: FAIL — cannot find module `./typing`.

- [ ] **Step 3: Write minimal implementation**

Create `src/engine/typing.ts`:

```ts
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
  return { statuses, cursor: typedChars.length, isComplete };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test src/engine/typing.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/engine/typing.ts src/engine/typing.test.ts
git commit -m "feat(engine): english per-character typing evaluation"
```

---

### Task 3: Engine — speed & accuracy stats

**Files:**
- Create: `src/engine/stats.ts`
- Test: `src/engine/stats.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `interface SessionStats { wpm: number; accuracy: number }`
  - `function computeStats(input: { correctChars: number; totalKeystrokes: number; elapsedMs: number }): SessionStats`
  - `function computeCpm(charCount: number, elapsedMs: number): number`

- [ ] **Step 1: Write the failing test**

Create `src/engine/stats.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { computeStats, computeCpm } from './stats';

describe('computeStats', () => {
  it('computes WPM as (correctChars / 5) per minute', () => {
    const s = computeStats({ correctChars: 25, totalKeystrokes: 25, elapsedMs: 60000 });
    expect(s.wpm).toBe(5);
    expect(s.accuracy).toBe(1);
  });

  it('computes accuracy from correct vs total keystrokes', () => {
    const s = computeStats({ correctChars: 20, totalKeystrokes: 25, elapsedMs: 60000 });
    expect(s.accuracy).toBe(0.8);
  });

  it('returns zero wpm when no time has elapsed', () => {
    const s = computeStats({ correctChars: 10, totalKeystrokes: 10, elapsedMs: 0 });
    expect(s.wpm).toBe(0);
  });

  it('returns zero accuracy when no keystrokes', () => {
    const s = computeStats({ correctChars: 0, totalKeystrokes: 0, elapsedMs: 1000 });
    expect(s.accuracy).toBe(0);
  });
});

describe('computeCpm', () => {
  it('computes characters per minute', () => {
    expect(computeCpm(30, 60000)).toBe(30);
  });

  it('returns zero when no time has elapsed', () => {
    expect(computeCpm(30, 0)).toBe(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/engine/stats.test.ts`
Expected: FAIL — cannot find module `./stats`.

- [ ] **Step 3: Write minimal implementation**

Create `src/engine/stats.ts`:

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test src/engine/stats.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/engine/stats.ts src/engine/stats.test.ts
git commit -m "feat(engine): wpm/accuracy/cpm stats"
```

---

### Task 4: Engine — Chinese (final-character) evaluation

**Files:**
- Create: `src/engine/chinese.ts`
- Test: `src/engine/chinese.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `interface ChineseResult { matchedCount: number; isComplete: boolean; isPrefix: boolean }`
  - `function evaluateChinese(target: string, typed: string): ChineseResult`

- [ ] **Step 1: Write the failing test**

Create `src/engine/chinese.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { evaluateChinese } from './chinese';

describe('evaluateChinese', () => {
  it('counts leading matched characters and stays a prefix', () => {
    const r = evaluateChinese('你好', '你');
    expect(r.matchedCount).toBe(1);
    expect(r.isPrefix).toBe(true);
    expect(r.isComplete).toBe(false);
  });

  it('is complete when the full target is produced', () => {
    const r = evaluateChinese('你好', '你好');
    expect(r.matchedCount).toBe(2);
    expect(r.isComplete).toBe(true);
  });

  it('flags a wrong character as not a prefix', () => {
    const r = evaluateChinese('你好', '你们');
    expect(r.matchedCount).toBe(1);
    expect(r.isPrefix).toBe(false);
    expect(r.isComplete).toBe(false);
  });

  it('treats empty input as a valid prefix', () => {
    const r = evaluateChinese('你好', '');
    expect(r.matchedCount).toBe(0);
    expect(r.isPrefix).toBe(true);
    expect(r.isComplete).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/engine/chinese.test.ts`
Expected: FAIL — cannot find module `./chinese`.

- [ ] **Step 3: Write minimal implementation**

Create `src/engine/chinese.ts`:

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test src/engine/chinese.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/engine/chinese.ts src/engine/chinese.test.ts
git commit -m "feat(engine): chinese final-character evaluation"
```

---

### Task 5: Content — lesson data

**Files:**
- Create: `src/content/types.ts`
- Create: `src/content/lessons.ts`
- Test: `src/content/lessons.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `type Track = 'english' | 'chinese'`
  - `interface Lesson { id: string; track: Track; title: string; prompts: string[] }`
  - `const lessons: Lesson[]`
  - `function getLesson(id: string): Lesson | undefined`
  - `function lessonsByTrack(track: Track): Lesson[]`

- [ ] **Step 1: Write the failing test**

Create `src/content/lessons.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { lessons, getLesson, lessonsByTrack } from './lessons';

describe('content', () => {
  it('has one english and one chinese starter lesson', () => {
    expect(lessonsByTrack('english')).toHaveLength(1);
    expect(lessonsByTrack('chinese')).toHaveLength(1);
  });

  it('looks up a lesson by id', () => {
    const l = getLesson('en-homerow-1');
    expect(l?.track).toBe('english');
    expect(l?.prompts.length).toBeGreaterThan(0);
  });

  it('returns undefined for an unknown id', () => {
    expect(getLesson('nope')).toBeUndefined();
  });

  it('exposes every lesson in the flat list', () => {
    expect(lessons.length).toBe(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/content/lessons.test.ts`
Expected: FAIL — cannot find module `./lessons`.

- [ ] **Step 3: Write the types**

Create `src/content/types.ts`:

```ts
export type Track = 'english' | 'chinese';

export interface Lesson {
  id: string;
  track: Track;
  title: string;
  prompts: string[];
}
```

- [ ] **Step 4: Write the lesson data**

Create `src/content/lessons.ts`:

```ts
import type { Lesson, Track } from './types';

export const lessons: Lesson[] = [
  {
    id: 'en-homerow-1',
    track: 'english',
    title: 'Home Row Words',
    prompts: ['asdf', 'jkl', 'sad', 'ask', 'fall', 'dash', 'flask', 'salad'],
  },
  {
    id: 'zh-chars-1',
    track: 'chinese',
    title: '常用单字',
    prompts: ['你', '好', '我', '是', '他', '她', '的', '在', '有', '了'],
  },
];

export function getLesson(id: string): Lesson | undefined {
  return lessons.find((l) => l.id === id);
}

export function lessonsByTrack(track: Track): Lesson[] {
  return lessons.filter((l) => l.track === track);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test src/content/lessons.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/content/
git commit -m "feat(content): starter english + chinese lessons"
```

---

### Task 6: Store — progress logic (pure)

**Files:**
- Create: `src/store/progress.ts`
- Test: `src/store/progress.test.ts`

**Interfaces:**
- Consumes: `Track` from `src/content/types.ts`.
- Produces:
  - `interface LessonProgress { completed: boolean; bestSpeed: number; accuracy: number }`
  - `interface HistoryEntry { date: string; track: Track; lesson: string; speed: number; accuracy: number }`
  - `interface Progress { english: Record<string, LessonProgress>; chinese: Record<string, LessonProgress>; history: HistoryEntry[]; streak: number; lastPracticed: string }`
  - `function emptyProgress(): Progress`
  - `function nextStreak(prevLast: string, prevStreak: number, today: string): number`
  - `function recordResult(prev: Progress, entry: HistoryEntry, today: string): Progress`
  - `function mergeProgress(a: Progress, b: Progress): Progress`

- [ ] **Step 1: Write the failing test**

Create `src/store/progress.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import {
  emptyProgress,
  nextStreak,
  recordResult,
  mergeProgress,
  type HistoryEntry,
} from './progress';

const entry: HistoryEntry = {
  date: '2026-07-26',
  track: 'english',
  lesson: 'en-homerow-1',
  speed: 20,
  accuracy: 0.9,
};

describe('nextStreak', () => {
  it('starts at 1 with no prior practice', () => {
    expect(nextStreak('', 0, '2026-07-26')).toBe(1);
  });
  it('increments on a consecutive day', () => {
    expect(nextStreak('2026-07-25', 3, '2026-07-26')).toBe(4);
  });
  it('is unchanged for the same day', () => {
    expect(nextStreak('2026-07-26', 3, '2026-07-26')).toBe(3);
  });
  it('resets after a gap', () => {
    expect(nextStreak('2026-07-20', 3, '2026-07-26')).toBe(1);
  });
});

describe('recordResult', () => {
  it('records completion, history, streak, and lastPracticed', () => {
    const p = recordResult(emptyProgress(), entry, '2026-07-26');
    expect(p.english['en-homerow-1'].completed).toBe(true);
    expect(p.english['en-homerow-1'].bestSpeed).toBe(20);
    expect(p.history).toHaveLength(1);
    expect(p.streak).toBe(1);
    expect(p.lastPracticed).toBe('2026-07-26');
  });

  it('keeps the best speed across attempts', () => {
    const first = recordResult(emptyProgress(), { ...entry, speed: 30 }, '2026-07-26');
    const second = recordResult(first, { ...entry, speed: 25 }, '2026-07-27');
    expect(second.english['en-homerow-1'].bestSpeed).toBe(30);
  });
});

describe('mergeProgress', () => {
  it('keeps the record with the later lastPracticed', () => {
    const older = { ...emptyProgress(), lastPracticed: '2026-07-25' };
    const newer = { ...emptyProgress(), lastPracticed: '2026-07-26' };
    expect(mergeProgress(older, newer)).toBe(newer);
    expect(mergeProgress(newer, older)).toBe(newer);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/store/progress.test.ts`
Expected: FAIL — cannot find module `./progress`.

- [ ] **Step 3: Write minimal implementation**

Create `src/store/progress.ts`:

```ts
import type { Track } from '../content/types';

export interface LessonProgress {
  completed: boolean;
  bestSpeed: number;
  accuracy: number;
}

export interface HistoryEntry {
  date: string; // YYYY-MM-DD
  track: Track;
  lesson: string;
  speed: number;
  accuracy: number;
}

export interface Progress {
  english: Record<string, LessonProgress>;
  chinese: Record<string, LessonProgress>;
  history: HistoryEntry[];
  streak: number;
  lastPracticed: string; // YYYY-MM-DD or ''
}

export function emptyProgress(): Progress {
  return { english: {}, chinese: {}, history: [], streak: 0, lastPracticed: '' };
}

function dayDiff(from: string, to: string): number {
  const a = new Date(from + 'T00:00:00Z').getTime();
  const b = new Date(to + 'T00:00:00Z').getTime();
  return Math.round((b - a) / 86400000);
}

export function nextStreak(prevLast: string, prevStreak: number, today: string): number {
  if (!prevLast) return 1;
  const diff = dayDiff(prevLast, today);
  if (diff === 0) return prevStreak === 0 ? 1 : prevStreak;
  if (diff === 1) return prevStreak + 1;
  return 1;
}

export function recordResult(prev: Progress, entry: HistoryEntry, today: string): Progress {
  const track = entry.track;
  const existing = prev[track][entry.lesson];
  const bestSpeed = existing ? Math.max(existing.bestSpeed, entry.speed) : entry.speed;
  const updatedLesson: LessonProgress = {
    completed: true,
    bestSpeed,
    accuracy: entry.accuracy,
  };
  return {
    ...prev,
    [track]: { ...prev[track], [entry.lesson]: updatedLesson },
    history: [...prev.history, entry],
    streak: nextStreak(prev.lastPracticed, prev.streak, today),
    lastPracticed: today,
  };
}

export function mergeProgress(a: Progress, b: Progress): Progress {
  return a.lastPracticed >= b.lastPracticed ? a : b;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test src/store/progress.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/store/progress.ts src/store/progress.test.ts
git commit -m "feat(store): pure progress/streak/merge logic"
```

---

### Task 7: Store — localStorage persistence

**Files:**
- Create: `src/store/localStore.ts`
- Test: `src/store/localStore.test.ts`

**Interfaces:**
- Consumes: `emptyProgress`, `Progress` from `src/store/progress.ts`.
- Produces:
  - `function loadLocal(): Progress`
  - `function saveLocal(p: Progress): void`

- [ ] **Step 1: Write the failing test**

Create `src/store/localStore.test.ts`:

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { loadLocal, saveLocal } from './localStore';
import { emptyProgress } from './progress';

describe('localStore', () => {
  beforeEach(() => localStorage.clear());

  it('returns empty progress when nothing is stored', () => {
    expect(loadLocal()).toEqual(emptyProgress());
  });

  it('round-trips saved progress', () => {
    const p = { ...emptyProgress(), streak: 5, lastPracticed: '2026-07-26' };
    saveLocal(p);
    expect(loadLocal()).toEqual(p);
  });

  it('recovers from corrupt storage', () => {
    localStorage.setItem('typing-practice-progress', '{not json');
    expect(loadLocal()).toEqual(emptyProgress());
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/store/localStore.test.ts`
Expected: FAIL — cannot find module `./localStore`.

- [ ] **Step 3: Write minimal implementation**

Create `src/store/localStore.ts`:

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test src/store/localStore.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/store/localStore.ts src/store/localStore.test.ts
git commit -m "feat(store): localStorage persistence with corrupt-data recovery"
```

---

### Task 8: UI — English practice component

**Files:**
- Create: `src/util/date.ts`
- Create: `src/ui/EnglishPractice.tsx`
- Test: `src/ui/EnglishPractice.test.tsx`

**Interfaces:**
- Consumes: `Lesson` (`src/content/types.ts`), `evaluateTyping` (`src/engine/typing.ts`), `computeStats` (`src/engine/stats.ts`).
- Produces:
  - `function today(): string` (`src/util/date.ts`) — returns `YYYY-MM-DD`.
  - `function EnglishPractice(props: { lesson: Lesson; onComplete: (speed: number, accuracy: number) => void; onExit: () => void }): JSX.Element`

- [ ] **Step 1: Write the date util (no test needed — one-liner wrapper)**

Create `src/util/date.ts`:

```ts
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}
```

- [ ] **Step 2: Write the failing component test**

Create `src/ui/EnglishPractice.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EnglishPractice } from './EnglishPractice';
import type { Lesson } from '../content/types';

const lesson: Lesson = {
  id: 'test-en',
  track: 'english',
  title: 'Test',
  prompts: ['as', 'ask'],
};

describe('EnglishPractice', () => {
  it('calls onComplete with accuracy 1 after all prompts typed correctly', () => {
    const onComplete = vi.fn();
    render(<EnglishPractice lesson={lesson} onComplete={onComplete} onExit={() => {}} />);
    const input = screen.getByLabelText('typing-input');
    fireEvent.change(input, { target: { value: 'as' } });
    fireEvent.change(input, { target: { value: 'ask' } });
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][1]).toBe(1);
  });

  it('calls onExit when the back button is clicked', () => {
    const onExit = vi.fn();
    render(<EnglishPractice lesson={lesson} onComplete={() => {}} onExit={onExit} />);
    fireEvent.click(screen.getByText('← 返回'));
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test src/ui/EnglishPractice.test.tsx`
Expected: FAIL — cannot find module `./EnglishPractice`.

- [ ] **Step 4: Write the component**

Create `src/ui/EnglishPractice.tsx`:

```tsx
import { useRef, useState } from 'react';
import type { Lesson } from '../content/types';
import { evaluateTyping } from '../engine/typing';
import { computeStats } from '../engine/stats';

interface Props {
  lesson: Lesson;
  onComplete: (speed: number, accuracy: number) => void;
  onExit: () => void;
}

export function EnglishPractice({ lesson, onComplete, onExit }: Props) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const start = useRef<number | null>(null);
  const keystrokes = useRef(0);
  const correct = useRef(0);

  const target = lesson.prompts[index];
  const result = evaluateTyping(target, typed);

  function handleChange(value: string) {
    if (start.current === null) start.current = Date.now();
    if (value.length > typed.length) {
      keystrokes.current += value.length - typed.length;
    }
    setTyped(value);
    const r = evaluateTyping(target, value);
    if (!r.isComplete) return;

    correct.current += Array.from(target).length;
    if (index + 1 < lesson.prompts.length) {
      setIndex(index + 1);
      setTyped('');
    } else {
      const elapsed = Date.now() - (start.current ?? Date.now());
      const stats = computeStats({
        correctChars: correct.current,
        totalKeystrokes: keystrokes.current,
        elapsedMs: elapsed,
      });
      onComplete(stats.wpm, stats.accuracy);
    }
  }

  return (
    <div className="practice">
      <button onClick={onExit}>← 返回</button>
      <h2>{lesson.title}</h2>
      <p className="progress-text">
        {index + 1} / {lesson.prompts.length}
      </p>
      <div className="target">
        {Array.from(target).map((ch, i) => (
          <span key={i} className={`ch ${result.statuses[i]}`}>
            {ch}
          </span>
        ))}
      </div>
      <input
        autoFocus
        className="typing-input"
        aria-label="typing-input"
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
      />
    </div>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test src/ui/EnglishPractice.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/util/date.ts src/ui/EnglishPractice.tsx src/ui/EnglishPractice.test.tsx
git commit -m "feat(ui): english practice screen"
```

---

### Task 9: UI — Chinese practice component

**Files:**
- Create: `src/ui/ChinesePractice.tsx`
- Test: `src/ui/ChinesePractice.test.tsx`

**Interfaces:**
- Consumes: `Lesson` (`src/content/types.ts`), `evaluateChinese` (`src/engine/chinese.ts`), `computeCpm` (`src/engine/stats.ts`).
- Produces:
  - `function ChinesePractice(props: { lesson: Lesson; onComplete: (speed: number, accuracy: number) => void; onExit: () => void }): JSX.Element`

Note: real IME composition can't be simulated in jsdom; the test sets the input's final value directly, which is exactly what the engine consumes. Phase 1 reports Chinese accuracy as `1` (refined in Phase 2).

- [ ] **Step 1: Write the failing component test**

Create `src/ui/ChinesePractice.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChinesePractice } from './ChinesePractice';
import type { Lesson } from '../content/types';

const lesson: Lesson = {
  id: 'test-zh',
  track: 'chinese',
  title: '测试',
  prompts: ['你', '好'],
};

describe('ChinesePractice', () => {
  it('advances through prompts and completes when final chars match', () => {
    const onComplete = vi.fn();
    render(<ChinesePractice lesson={lesson} onComplete={onComplete} onExit={() => {}} />);
    const input = screen.getByLabelText('typing-input');
    fireEvent.change(input, { target: { value: '你' } });
    fireEvent.change(input, { target: { value: '好' } });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/ui/ChinesePractice.test.tsx`
Expected: FAIL — cannot find module `./ChinesePractice`.

- [ ] **Step 3: Write the component**

Create `src/ui/ChinesePractice.tsx`:

```tsx
import { useRef, useState } from 'react';
import type { Lesson } from '../content/types';
import { evaluateChinese } from '../engine/chinese';
import { computeCpm } from '../engine/stats';

interface Props {
  lesson: Lesson;
  onComplete: (speed: number, accuracy: number) => void;
  onExit: () => void;
}

export function ChinesePractice({ lesson, onComplete, onExit }: Props) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const start = useRef<number | null>(null);
  const chars = useRef(0);

  const target = lesson.prompts[index];
  const result = evaluateChinese(target, typed);
  const targetChars = Array.from(target);

  function statusFor(i: number): string {
    if (i < result.matchedCount) return 'correct';
    if (i === result.matchedCount && !result.isPrefix) return 'incorrect';
    return 'pending';
  }

  function handleChange(value: string) {
    if (start.current === null) start.current = Date.now();
    setTyped(value);
    const r = evaluateChinese(target, value);
    if (!r.isComplete) return;

    chars.current += targetChars.length;
    if (index + 1 < lesson.prompts.length) {
      setIndex(index + 1);
      setTyped('');
    } else {
      const elapsed = Date.now() - (start.current ?? Date.now());
      onComplete(computeCpm(chars.current, elapsed), 1);
    }
  }

  return (
    <div className="practice">
      <button onClick={onExit}>← 返回</button>
      <h2>{lesson.title}</h2>
      <p className="progress-text">
        {index + 1} / {lesson.prompts.length}
      </p>
      <p className="hint">用拼音输入法打出下面的字：</p>
      <div className="target">
        {targetChars.map((ch, i) => (
          <span key={i} className={`ch ${statusFor(i)}`}>
            {ch}
          </span>
        ))}
      </div>
      <input
        autoFocus
        className="typing-input"
        aria-label="typing-input"
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
      />
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test src/ui/ChinesePractice.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/ChinesePractice.tsx src/ui/ChinesePractice.test.tsx
git commit -m "feat(ui): chinese IME practice screen"
```

---

### Task 10: UI — Home screen + App wiring + persistence

**Files:**
- Create: `src/ui/Home.tsx`
- Create: `src/styles.css`
- Modify: `src/App.tsx` (replace template content)
- Modify: `src/main.tsx` (ensure it imports styles and default `App`)
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: `lessons` (`src/content/lessons.ts`), `Lesson`/`Track` (`src/content/types.ts`), `EnglishPractice`, `ChinesePractice`, `Home`, `loadLocal`/`saveLocal` (`src/store/localStore.ts`), `recordResult`/`Progress` (`src/store/progress.ts`), `today` (`src/util/date.ts`).
- Produces:
  - `function Home(props: { lessons: Lesson[]; progress: Progress; onSelect: (lesson: Lesson) => void }): JSX.Element`
  - `export default function App(): JSX.Element`

- [ ] **Step 1: Write the failing integration test**

Create `src/App.test.tsx`:

```tsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App', () => {
  beforeEach(() => localStorage.clear());

  it('shows the home screen with both tracks', () => {
    render(<App />);
    expect(screen.getByText('打字练习')).toBeInTheDocument();
    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('中文')).toBeInTheDocument();
  });

  it('opens a lesson and returns home', () => {
    render(<App />);
    fireEvent.click(screen.getByText(/Home Row Words/));
    expect(screen.getByText('← 返回')).toBeInTheDocument();
    fireEvent.click(screen.getByText('← 返回'));
    expect(screen.getByText('打字练习')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test src/App.test.tsx`
Expected: FAIL — `Home`/updated `App` not present (template App renders Vite boilerplate, so assertions fail).

- [ ] **Step 3: Write the Home component**

Create `src/ui/Home.tsx`:

```tsx
import type { Lesson, Track } from '../content/types';
import type { Progress } from '../store/progress';

interface Props {
  lessons: Lesson[];
  progress: Progress;
  onSelect: (lesson: Lesson) => void;
}

const trackTitles: Record<Track, string> = {
  english: 'English',
  chinese: '中文',
};

export function Home({ lessons, progress, onSelect }: Props) {
  const tracks: Track[] = ['english', 'chinese'];
  return (
    <div className="home">
      <h1>打字练习</h1>
      <p className="streak">🔥 连续练习 {progress.streak} 天</p>
      {tracks.map((track) => (
        <section key={track}>
          <h2>{trackTitles[track]}</h2>
          <ul>
            {lessons
              .filter((l) => l.track === track)
              .map((l) => {
                const done = progress[track][l.id]?.completed;
                return (
                  <li key={l.id}>
                    <button onClick={() => onSelect(l)}>
                      {done ? '✅' : '⬜'} {l.title}
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Write the App component**

Replace the contents of `src/App.tsx` with:

```tsx
import { useEffect, useState } from 'react';
import { lessons } from './content/lessons';
import type { Lesson } from './content/types';
import { Home } from './ui/Home';
import { EnglishPractice } from './ui/EnglishPractice';
import { ChinesePractice } from './ui/ChinesePractice';
import { loadLocal, saveLocal } from './store/localStore';
import { recordResult, type Progress } from './store/progress';
import { today } from './util/date';

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadLocal());
  const [active, setActive] = useState<Lesson | null>(null);

  useEffect(() => {
    saveLocal(progress);
  }, [progress]);

  function finish(lesson: Lesson, speed: number, accuracy: number) {
    setProgress((prev) =>
      recordResult(
        prev,
        { date: today(), track: lesson.track, lesson: lesson.id, speed, accuracy },
        today(),
      ),
    );
    setActive(null);
  }

  if (active && active.track === 'english') {
    return (
      <EnglishPractice
        lesson={active}
        onComplete={(s, a) => finish(active, s, a)}
        onExit={() => setActive(null)}
      />
    );
  }
  if (active && active.track === 'chinese') {
    return (
      <ChinesePractice
        lesson={active}
        onComplete={(s, a) => finish(active, s, a)}
        onExit={() => setActive(null)}
      />
    );
  }
  return <Home lessons={lessons} progress={progress} onSelect={setActive} />;
}
```

- [ ] **Step 5: Ensure `main.tsx` imports styles and default App**

Set `src/main.tsx` to:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Delete the template's `src/App.css` and `src/index.css` if present, and remove any leftover imports of them.

- [ ] **Step 6: Write minimal styles**

Create `src/styles.css`:

```css
:root {
  font-family: system-ui, -apple-system, 'PingFang SC', sans-serif;
  font-size: 20px;
}
body {
  margin: 0;
  padding: 1.5rem;
  background: #f8fafc;
  color: #0f172a;
}
button {
  font-size: 1rem;
  padding: 0.6rem 1rem;
  margin: 0.3rem 0;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
}
.home ul {
  list-style: none;
  padding: 0;
}
.streak {
  font-size: 1.1rem;
}
.practice .target {
  font-size: 2.5rem;
  letter-spacing: 0.15em;
  margin: 1.5rem 0;
}
.ch.correct {
  color: #16a34a;
}
.ch.incorrect {
  color: #dc2626;
  text-decoration: underline;
}
.ch.pending {
  color: #94a3b8;
}
.typing-input {
  font-size: 1.6rem;
  padding: 0.6rem;
  width: 100%;
  max-width: 480px;
  box-sizing: border-box;
  border: 2px solid #2563eb;
  border-radius: 10px;
}
.hint {
  color: #475569;
}
```

- [ ] **Step 7: Run the integration test**

Run: `npm test src/App.test.tsx`
Expected: PASS.

- [ ] **Step 8: Run the full suite and typecheck build**

Run: `npm test`
Expected: PASS — all suites green.

Run: `npm run build`
Expected: build succeeds (tsc + vite) with no type errors.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(ui): home screen, app wiring, local persistence, styles"
```

---

### Task 11: Deploy to GitHub Pages + Add-to-Home-Screen

**Files:**
- Create: `public/manifest.webmanifest`
- Modify: `index.html` (head tags)
- Modify: `package.json` (add `deploy` script + `gh-pages` dev dep)

**Interfaces:**
- Consumes: the built `dist/` from `npm run build`.
- Produces: a public URL served from the `gh-pages` branch.

- [ ] **Step 1: Add the web app manifest**

Create `public/manifest.webmanifest`:

```json
{
  "name": "打字练习",
  "short_name": "打字练习",
  "start_url": ".",
  "scope": ".",
  "display": "standalone",
  "background_color": "#f8fafc",
  "theme_color": "#2563eb"
}
```

- [ ] **Step 2: Add head tags to `index.html`**

Inside `<head>` of `index.html`, set the title and add these tags (use relative `href`, no leading slash, so the Pages base path resolves correctly):

```html
<title>打字练习</title>
<link rel="manifest" href="manifest.webmanifest" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-title" content="打字练习" />
<meta name="theme-color" content="#2563eb" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

- [ ] **Step 3: Install gh-pages and add deploy script**

Run:

```bash
npm install -D gh-pages
```

In `package.json` `scripts`, add:

```json
"deploy": "npm run build && gh-pages -d dist"
```

- [ ] **Step 4: Verify the production build locally**

Run:

```bash
npm run build && npm run preview
```

Expected: preview serves the app; open the printed local URL and confirm the home screen and a lesson work in a desktop browser.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: pages manifest, head tags, and gh-pages deploy script"
```

- [ ] **Step 6: Create the GitHub repo and push (manual — needs the user's GitHub account)**

```bash
gh repo create typing-practice --private --source=. --remote=origin --push
```

(If `gh` is not authenticated, the user runs `! gh auth login` in the session first. The repo name `typing-practice` MUST match the Vite `base` `/typing-practice/`.)

- [ ] **Step 7: Deploy and enable Pages**

```bash
npm run deploy
```

Then in the GitHub repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `gh-pages` / `root` → Save.** After ~1 minute the site is live at `https://<user>.github.io/typing-practice/`.

- [ ] **Step 8: 🚨 REAL-DEVICE VERIFICATION (the point of Phase 1)**

On the actual **iPad with the external keyboard**:
1. Open the Pages URL in Safari.
2. English lesson: type each prompt on the physical keyboard — confirm green/red highlighting and advancing work.
3. Chinese lesson: switch to the **system pinyin (全拼) input method**, type pinyin, select the character — confirm the target completes and advances. This is the risk the whole phase exists to de-risk.
4. Tap Share → **Add to Home Screen** — confirm the icon appears and launches the app.
5. Complete a lesson, close the app, reopen — confirm the streak/completion persisted (localStorage survives).

Record any IME quirks (e.g. input not registering final characters, composition leftovers). If issues appear, that is Phase-2 input-handling work — capture it, don't patch blindly here.

---

## Self-Review

**Spec coverage:**
- Two tracks, basic→advanced, EN/ZH → Tasks 5, 8, 9 (starter lessons; full ladder is Phase 2). ✅
- Chinese via real full-pinyin IME, compare final chars → Task 4 + Task 9. ✅
- Curriculum-led + feedback (per-char highlight, streak, completion) → Tasks 8, 9, 10. ✅
- iPad + external keyboard + desktop, never iPhone → Task 11 Step 8 verification; responsive input styling Task 10. ✅
- Progress storage → Tasks 6, 7, 10 (local). Cloud sync (Firebase) is **explicitly deferred to Phase 2** per the Phase Boundary. ✅ (documented gap, not an oversight)
- Static frontend on GitHub Pages, add-to-home-screen → Task 11. ✅
- Data model (english/chinese/history/streak/lastPracticed) → Task 6 matches spec §5. ✅
- Typing engine as pure testable unit → Tasks 2–4. ✅
- Early IME real-device verification → Task 11 Step 8. ✅

**Deferred to Phase 2 (intentional):** Firebase Auth (email/password + remember-me), Firestore sync + offline-then-sync, full curriculum, Chinese accuracy tracking, progress curves/stars.

**Placeholder scan:** No TBD/TODO; every code step contains complete code. ✅

**Type consistency:** `Lesson`, `Track`, `Progress`, `HistoryEntry`, `LessonProgress`, `evaluateTyping`/`TypingResult`, `evaluateChinese`/`ChineseResult`, `computeStats`/`SessionStats`, `computeCpm`, `recordResult`, `nextStreak`, `mergeProgress`, `loadLocal`/`saveLocal`, `today`, `EnglishPractice`/`ChinesePractice`/`Home` props — all defined once and consumed with matching signatures across tasks. ✅
