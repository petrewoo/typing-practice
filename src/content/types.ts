export type Track = 'english' | 'chinese';

export interface Lesson {
  id: string;
  track: Track;
  title: string;
  prompts: string[];
}
