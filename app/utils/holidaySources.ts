import type { Holiday, Localized, Source } from "#shared/types/holiday";

export const repository = "https://github.com/karfekr/persian-holidays";
// Editorial metadata stays separate from the original JSON copied in the developer tab.
const features: Record<string, { agency?: Source; description?: Localized }> = {
  "jalali-01-01-3imwl2": {
    description: {
      fa: "نوروز نخستین روز بهار و آغاز سال نو در تقویم هجری شمسی است.",
      en: "Nowruz marks the spring equinox and the start of the Solar Hijri year.",
    },
  },
  "jalali-09-30-1i92kfe": {
    description: {
      fa: "در بلندترین شب سال، خانواده‌ها برای خواندن شعر و خوردن انار و هندوانه دور هم جمع می‌شوند.",
      en: "Families gather on the longest night of the year to share pomegranates, watermelon and poetry.",
    },
  },
  "hijri-10-01-hum8ft": {
    description: {
      fa: "عید فطر با پایان ماه رمضان و آغاز ماه شوال فرا می‌رسد.",
      en: "Eid al-Fitr marks the close of Ramadan and the first day of Shawwal.",
    },
  },
  "gregorian-04-07-s274rg": { agency: "WHO" },
  "gregorian-04-28-2n44s1": { agency: "ILO" },
  "gregorian-05-05-25a6c2ee": { agency: "UNFPA" },
  "gregorian-05-20-3baba613": {
    agency: "FAO",
    description: {
      fa: "این روز یادآور نقش زنبورها و دیگر گرده‌افشان‌ها در تولید غذا و حفظ تنوع زیستی است.",
      en: "A day to explore how bees and other pollinators sustain food production and biodiversity.",
    },
  },
  "gregorian-06-05-1qed7va": { agency: "UNEP" },
  "gregorian-06-08-ll5hz7": {
    agency: "UN",
    description: {
      fa: "فرصتی برای شناخت نقش اقیانوس‌ها در زندگی روزمره و راه‌های حفاظت از زیست‌بوم‌های دریایی.",
      en: "An invitation to discover how oceans sustain everyday life and how we can protect marine ecosystems.",
    },
  },
  "gregorian-06-12-crit54": { agency: "ILO" },
  "gregorian-07-11-afb1pb": { agency: "UNFPA" },
  "gregorian-09-07-joskkve": { agency: "UNEP" },
  "gregorian-09-16-11kly1k": { agency: "UNEP" },
  "gregorian-10-16-155u6yd": { agency: "FAO" },
  "gregorian-12-05-189atzb": { agency: "FAO" },
  "gregorian-12-07-cywzq1": { agency: "ICAO" },
};

export function metadata(raw: Holiday) {
  const feature = features[raw.id];
  const labels = new Set<Source>();
  if (feature?.agency) labels.add(feature.agency);
  if (raw.categories.includes("world_health_organization")) labels.add("WHO");
  if (raw.categories.includes("unesco")) labels.add("UNESCO");
  if (raw.categories.includes("united_nations")) labels.add("UN");
  if (!labels.size) labels.add("cultural");
  return {
    sources: [...labels],
    description: raw.description ?? feature?.description,
  };
}
