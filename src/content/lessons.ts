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
