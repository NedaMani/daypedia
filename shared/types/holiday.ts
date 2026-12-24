import type { CategoryType } from "persian-holidays";

export const calendars = ["jalali", "hijri", "gregorian"] as const;
export type Calendar = (typeof calendars)[number];
export type Localized = { fa: string; en: string };

export interface Holiday {
  id: string;
  title: Localized;
  description?: Localized;
  categories: CategoryType[];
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
  date: Date;
  end: Date;
  description?: Localized;
}
