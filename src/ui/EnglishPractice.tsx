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
