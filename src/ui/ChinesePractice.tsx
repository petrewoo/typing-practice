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
