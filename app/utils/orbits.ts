import type { Calendar, Observance } from "#shared/types/holiday";

export const rings = {
  jalali: {
    radius: 366,
    height: 174,
    tilt: -20,
    color: "#ffb653",
    angles: [237, 199, 183, 162, 136, 121, 82, 45, 28, 1, 347, 327, 290, 271, 259],
  },
  hijri: {
    radius: 294,
    height: 143,
    tilt: -18,
    color: "#a2cdff",
    angles: [316, 289, 255, 219, 190, 149, 122, 102, 62, 16, 348],
  },
  gregorian: {
    radius: 224,
    height: 110,
    tilt: -16,
    color: "#36edc5",
    angles: [56, 20, 343, 314, 233, 206, 173, 131, 98],
  },
};

export function pickOrbitFeature(calendar: Calendar, events: Observance[]) {
  const key = `daypedia:orbit:${calendar}`;
  let previous: string | null = null;
  try {
    previous = sessionStorage.getItem(key);
  } catch {
    // Private browsing can block storage access.
  }

  const choices = events.filter((event) => event.raw.id !== previous);
  const pool = choices.length ? choices : events;
  const featured = pool[Math.floor(Math.random() * pool.length)];
  if (featured) {
    try {
      sessionStorage.setItem(key, featured.raw.id);
    } catch {
      // The current selection still works without storage.
    }
  }
  return featured?.raw.id;
}

// Project the same point into Three's world space and the accessible DOM overlay.
export function orbitPoint(calendar: Calendar, degrees: number, scale = 1) {
  const ring = rings[calendar];
  const angle = (degrees * Math.PI) / 180;
  const tilt = (ring.tilt * Math.PI) / 180;
  const x = Math.cos(angle) * ring.radius * scale;
  const y = Math.sin(angle) * ring.height * scale;
  return {
    x: x * Math.cos(tilt) - y * Math.sin(tilt),
    y: x * Math.sin(tilt) + y * Math.cos(tilt),
    z: Math.sin(angle) * Math.sqrt(ring.radius ** 2 - ring.height ** 2) * scale,
  };
}
