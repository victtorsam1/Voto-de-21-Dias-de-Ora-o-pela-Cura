export interface Testimony {
  id: string;
  text: string;
  name: string;
  location: string;
  date: string;
}

export interface DayDevotional {
  day: number;
  title: string;
  verse: string;
  focus: string;
  unlocked: boolean;
  audioDuration: string;
}

export interface PrayerRequest {
  id: string;
  name: string;
  intent: string;
  category: string;
  timestamp: string;
  likes: number;
}
