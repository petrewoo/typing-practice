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
