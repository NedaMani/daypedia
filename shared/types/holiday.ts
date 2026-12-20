export const calendars = ["jalali", "hijri", "gregorian"] as const;
export type Calendar = (typeof calendars)[number];
export const sources = [
  "UN",
  "WHO",
  "UNESCO",
  "FAO",
  "ILO",
  "UNEP",
  "ICAO",
  "UNFPA",
  "cultural",
] as const;
export type Source = (typeof sources)[number];
export type Localized = { fa: string; en: string };

export interface Holiday {
  id: string;
  title: Localized;
  description?: Localized;
  categories: string[];
  isHolidayInIran: boolean;
  type: "fixed" | "relative";
  day?: number;
  month?: number;
  rule?: {
    base: "fixed-date" | "month-weekday" | "nth-weekday-of-month" | "computus";
    month?: number;
    day?: number;
    weekday?: number;
    occurrence?: "first" | "second" | "third" | "fourth" | "last";
    durationDays?: number;
    offsetDays?: number;
  };
}

export interface Observance {
  raw: Holiday;
  calendar: Calendar;
  sources: Source[];
  date: Date;
  end: Date;
  yaml: string;
  url: string;
  description?: Localized;
}
