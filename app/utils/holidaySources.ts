import * as m from "../../shared/paraglide/messages.js";
import type { Holiday, Localized, Source } from "#shared/types/holiday";

export const repository = "https://github.com/karfekr/persian-holidays";
// Editorial metadata stays separate from the original JSON copied in the developer tab.
function localized(message: typeof m.nowruz_description): Localized {
  return { fa: message({}, { locale: "fa" }), en: message({}, { locale: "en" }) };
}

const features: Record<string, { agency?: Source; description?: Localized }> = {
  "jalali-01-01-3imwl2": {
    description: localized(m.nowruz_description),
  },
  "jalali-09-30-1i92kfe": {
    description: localized(m.yalda_description),
  },
  "hijri-10-01-hum8ft": {
    description: localized(m.eid_al_fitr_description),
  },
  "gregorian-04-07-s274rg": { agency: "WHO" },
  "gregorian-04-28-2n44s1": { agency: "ILO" },
  "gregorian-05-05-25a6c2ee": { agency: "UNFPA" },
  "gregorian-05-20-3baba613": {
    agency: "FAO",
    description: localized(m.bees_description),
  },
  "gregorian-06-05-1qed7va": { agency: "UNEP" },
  "gregorian-06-08-ll5hz7": {
    agency: "UN",
    description: localized(m.oceans_description),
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
