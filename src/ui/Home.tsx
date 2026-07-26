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
