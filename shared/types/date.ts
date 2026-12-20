/** A Solar Hijri (Jalali) calendar date. Month is 1–12. */
export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

/** One cell of a Jalali month grid. `null` values belong to adjacent months. */
export interface CalendarCell {
  /** Jalali day number, or `null` for leading/trailing blanks. */
  day: number | null;
  /** Gregorian day-of-month for cross-calendar reference. */
  gregorianDay: number | null;
  isToday: boolean;
  /** Friday in the Persian week (weekend day). */
  isFriday: boolean;
}

export interface DayOccasion {
  title: string;
  kind: "persian" | "international" | "religious";
}

/** Prayer-time rows; `time` stays `null` until real location data exists. */
export interface PrayerTime {
  key: string;
  label: string;
  time: string | null;
}
