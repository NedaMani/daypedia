import * as m from "../../shared/paraglide/messages.js";
import type { Holiday, Localized } from "#shared/types/holiday";

export const repository = "https://github.com/karfekr/persian-holidays";
// Editorial metadata stays separate from the original JSON copied in the developer tab.
function localized(message: typeof m.nowruz_description): Localized {
  return { fa: message({}, { locale: "fa" }), en: message({}, { locale: "en" }) };
}

const features: Record<string, { description?: Localized }> = {
  "jalali-01-01-3imwl2": {
    description: localized(m.nowruz_description),
  },
  "jalali-09-30-1i92kfe": {
    description: localized(m.yalda_description),
  },
  "hijri-10-01-hum8ft": {
    description: localized(m.eid_al_fitr_description),
  },
  "gregorian-05-20-3baba613": {
    description: localized(m.bees_description),
  },
  "gregorian-06-08-ll5hz7": {
    description: localized(m.oceans_description),
  },
};

export function metadata(raw: Holiday) {
  const feature = features[raw.id];
  return {
    description: raw.description ?? feature?.description,
  };
}
