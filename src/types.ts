export interface Alarm {
  id: string;
  time: string; // "HH:MM"
  label: string;
  days: number[]; // 0-6, 0 = вс
  enabled: boolean;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
}

export interface CalendarEvent {
  id: string;
  date: string; // "YYYY-MM-DD"
  title: string;
}
