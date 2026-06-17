// Constellation hunt — stars use equatorial RA (hours) and Dec (degrees).

import * as THREE from "three";

export type Star = {
  ra: number;
  dec: number;
  /** Visual magnitude (lower = brighter). */
  mag?: number;
  name?: string;
};

export type Constellation = {
  id: string;
  name: string;
  blurb: string;
  facts: string[];
  zodiac?: boolean;
  stars: Star[];
  lines: [number, number][];
};

export const CONSTELLATIONS: Constellation[] = [
  {
    id: "ursaMajor",
    name: "Ursa Major",
    blurb: "The Great Bear — the Big Dipper points toward Polaris.",
    facts: [
      "The Big Dipper asterism is part of Ursa Major, not its own constellation.",
      "Merak and Dubhe, the pointer stars, aim toward the North Star.",
      "Visible year-round from most of the northern hemisphere.",
    ],
    stars: [
      { ra: 11.062, dec: 61.75, mag: 1.8, name: "Dubhe" },
      { ra: 11.033, dec: 56.38, mag: 2.4, name: "Merak" },
      { ra: 11.897, dec: 53.69, mag: 2.4, name: "Phecda" },
      { ra: 12.257, dec: 57.03, mag: 3.3, name: "Megrez" },
      { ra: 12.9, dec: 55.96, mag: 1.8, name: "Alioth" },
      { ra: 13.398, dec: 54.92, mag: 2.2, name: "Mizar" },
      { ra: 13.792, dec: 49.31, mag: 1.9, name: "Alkaid" },
    ],
    // Big Dipper: bowl Dubhe–Merak–Phecda–Megrez, handle Megrez–Alioth–Mizar–Alkaid
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6],
    ],
  },
  {
    id: "ursaMinor",
    name: "Ursa Minor",
    blurb: "The Little Bear — the Little Dipper asterism points to Polaris at the north pole.",
    facts: [
      "Polaris marks the end of the Little Dipper's handle, near the north celestial pole.",
      "Kochab and Pherkad form the outer bowl — the Guardians of the Pole.",
      "Find it by extending a line through the Big Dipper's pointer stars (Merak and Dubhe).",
    ],
    stars: [
      { ra: 2.530, dec: 89.26, mag: 2.0, name: "Polaris" },
      { ra: 17.537, dec: 86.59, mag: 4.4, name: "Yildun" },
      { ra: 16.766, dec: 82.04, mag: 4.2, name: "Epsilon UMi" },
      { ra: 15.734, dec: 77.79, mag: 4.3, name: "Zeta UMi" },
      { ra: 16.287, dec: 75.76, mag: 4.9, name: "Eta UMi" },
      { ra: 15.345, dec: 71.83, mag: 3.1, name: "Pherkad" },
      { ra: 14.845, dec: 74.16, mag: 2.1, name: "Kochab" },
    ],
    // Little Dipper: handle Polaris → Yildun → Epsilon → bowl (Zeta, Eta, Pherkad, Kochab)
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3],
    ],
  },
  {
    id: "leo",
    name: "Leo",
    blurb: "The Lion — the sickle forms the lion's head and mane.",
    facts: [
      "Regulus, the lion's heart, is one of the brightest stars in the zodiac.",
      "The sickle asterism curves eastward from Regulus like a lion's mane.",
      "Best seen in spring evenings from the northern hemisphere.",
    ],
    zodiac: true,
    stars: [
      { ra: 10.139, dec: 11.97, mag: 1.4, name: "Regulus" },
      { ra: 10.122, dec: 16.76, mag: 3.5, name: "Eta Leo" },
      { ra: 10.333, dec: 19.84, mag: 2.6, name: "Algieba" },
      { ra: 10.278, dec: 23.42, mag: 3.4, name: "Adhafera" },
      { ra: 10.092, dec: 26.32, mag: 4.1, name: "Rasalas" },
      { ra: 9.764, dec: 23.77, mag: 3.0, name: "Ras Elased" },
      { ra: 11.818, dec: 14.57, mag: 2.1, name: "Denebola" },
    ],
    lines: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 0],
    ],
  },
  {
    id: "scorpius",
    name: "Scorpius",
    blurb: "The Scorpion — Antares is its red heart.",
    facts: [
      "Antares is a red supergiant often called the rival of Mars.",
      "The curved tail stars trace the scorpion's stinger in the summer sky.",
      "Lies near the dense center of the Milky Way.",
    ],
    zodiac: true,
    stars: [
      { ra: 16.49, dec: -26.43, mag: 1.0, name: "Antares" },
      { ra: 16.005, dec: -22.62, mag: 2.3, name: "Graffias" },
      { ra: 16.127, dec: -19.81, mag: 2.7, name: "Dschubba" },
      { ra: 16.353, dec: -18.29, mag: 2.3, name: "Sargas" },
      { ra: 16.836, dec: -28.22, mag: 1.6, name: "Shaula" },
      { ra: 17.202, dec: -37.1, mag: 1.9, name: "Girtab" },
      { ra: 16.598, dec: -34.29, mag: 2.7, name: "Lesath" },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [0, 4], [4, 6], [6, 5]],
  },
  {
    id: "aries",
    name: "Aries",
    blurb: "The Ram — a compact triangle in the zodiac.",
    facts: [
      "Hamal is the brightest star in this small zodiac constellation.",
      "Aries marked the Sun's position at the vernal equinox in antiquity.",
      "Best viewed in autumn and winter evenings.",
    ],
    zodiac: true,
    stars: [
      { ra: 2.097, dec: 23.46, mag: 2.0, name: "Hamal" },
      { ra: 1.911, dec: 19.29, mag: 2.6, name: "Sheratan" },
      { ra: 2.658, dec: 27.26, mag: 3.9, name: "Mesarthim" },
      { ra: 1.726, dec: 20.81, mag: 4.8, name: "Botein" },
    ],
    lines: [[0, 1], [0, 2], [1, 3]],
  },
  {
    id: "taurus",
    name: "Taurus",
    blurb: "The Bull — Aldebaran marks the fiery eye.",
    facts: [
      "Aldebaran is an orange giant star, not part of the Hyades cluster nearby.",
      "The Pleiades star cluster sits on the bull's shoulder.",
      "Prominent in winter skies alongside Orion.",
    ],
    zodiac: true,
    stars: [
      { ra: 4.599, dec: 16.51, mag: 0.9, name: "Aldebaran" },
      { ra: 5.438, dec: 28.61, mag: 1.7, name: "Elnath" },
      { ra: 4.476, dec: 21.14, mag: 3.0, name: "Zeta Tau" },
      { ra: 3.971, dec: 24.11, mag: 3.3, name: "Lambda Tau" },
      { ra: 4.33, dec: 17.54, mag: 3.9, name: "Theta Tau" },
    ],
    lines: [[0, 4], [4, 2], [2, 1], [2, 3], [0, 2]],
  },
  {
    id: "gemini",
    name: "Gemini",
    blurb: "The Twins — Castor and Pollux side by side.",
    facts: [
      "Castor is a famous six-star system; Pollux is the brighter orange twin.",
      "The twins stand above Orion during northern winter nights.",
      "Pollux is the closest giant star to our solar system.",
    ],
    zodiac: true,
    stars: [
      { ra: 7.755, dec: 28.03, mag: 1.6, name: "Pollux" },
      { ra: 7.576, dec: 31.89, mag: 1.6, name: "Castor" },
      { ra: 6.754, dec: 25.13, mag: 2.2, name: "Alhena" },
      { ra: 6.628, dec: 16.4, mag: 2.9, name: "Mebsuta" },
      { ra: 7.335, dec: 21.98, mag: 3.3, name: "Wasat" },
    ],
    lines: [[0, 2], [2, 4], [4, 1], [1, 0], [2, 3]],
  },
  {
    id: "cancer",
    name: "Cancer",
    blurb: "The Crab — a faint inverted-Y near the Beehive.",
    facts: [
      "The Beehive Cluster (M44) lies at the heart of Cancer.",
      "One of the faintest zodiac constellations to the naked eye.",
      "Best spotted between Gemini and Leo in late winter.",
    ],
    zodiac: true,
    stars: [
      { ra: 8.722, dec: 18.15, mag: 4.3, name: "Acubens" },
      { ra: 8.775, dec: 21.47, mag: 4.7, name: "Altarf" },
      { ra: 8.448, dec: 19.68, mag: 4.2, name: "Asellus Borealis" },
      { ra: 8.721, dec: 9.19, mag: 3.9, name: "Decapoda" },
      { ra: 8.984, dec: 11.86, mag: 4.0, name: "Asellus Australis" },
    ],
    lines: [[0, 1], [0, 2], [0, 3], [3, 4]],
  },
  {
    id: "virgo",
    name: "Virgo",
    blurb: "The Maiden — Spica sparkles along the ecliptic.",
    facts: [
      "Spica is a brilliant blue-white binary star system.",
      "Virgo is the second-largest constellation in the sky.",
      "The Virgo Cluster of galaxies lies in this direction.",
    ],
    zodiac: true,
    stars: [
      { ra: 13.42, dec: -11.16, mag: 1.0, name: "Spica" },
      { ra: 12.694, dec: -1.45, mag: 2.7, name: "Porrima" },
      { ra: 12.45, dec: 3.4, mag: 3.4, name: "Vindemiatrix" },
      { ra: 11.845, dec: 1.76, mag: 3.6, name: "Minelauva" },
      { ra: 13.036, dec: -0.67, mag: 3.4, name: "Heze" },
    ],
    lines: [[2, 3], [3, 1], [1, 4], [4, 0]],
  },
  {
    id: "libra",
    name: "Libra",
    blurb: "The Scales — a diamond shape of four stars.",
    facts: [
      "Libra's name means 'the scales' in Latin.",
      "Its two brightest stars mean 'southern claw' and 'northern claw' — relics of Scorpius.",
      "Visible in spring and summer from mid-northern latitudes.",
    ],
    zodiac: true,
    stars: [
      { ra: 14.848, dec: -16.04, mag: 2.6, name: "Zubeneschamali" },
      { ra: 15.283, dec: -9.38, mag: 2.8, name: "Zubenelgenubi" },
      { ra: 15.592, dec: -14.79, mag: 3.9, name: "Brachium" },
      { ra: 15.068, dec: -25.28, mag: 3.3, name: "Sigma Lib" },
      { ra: 14.594, dec: -22.53, mag: 4.9, name: "Tau Lib" },
    ],
    lines: [[1, 0], [0, 2], [2, 3], [3, 4], [4, 1]],
  },
  {
    id: "sagittarius",
    name: "Sagittarius",
    blurb: "The Archer — the Teapot asterism points to the galactic center.",
    facts: [
      "The Teapot asterism is easy to spot on summer nights.",
      "Aim the spout toward the center of the Milky Way galaxy.",
      "Rich in nebulae and star clusters along the galactic plane.",
    ],
    zodiac: true,
    stars: [
      { ra: 18.402, dec: -25.42, mag: 2.0, name: "Kaus Australis" },
      { ra: 18.35, dec: -29.88, mag: 2.8, name: "Nunki" },
      { ra: 18.921, dec: -26.3, mag: 2.0, name: "Ascella" },
      { ra: 19.398, dec: -24.36, mag: 2.6, name: "Kaus Media" },
      { ra: 19.846, dec: -29.88, mag: 2.8, name: "Kaus Borealis" },
    ],
    lines: [[0, 2], [2, 3], [3, 4], [4, 1], [1, 0]],
  },
  {
    id: "capricornus",
    name: "Capricornus",
    blurb: "The Sea-Goat — a wide triangle low in the sky.",
    facts: [
      "Capricornus is one of the faintest zodiac constellations.",
      "Deneb Algedi means 'the tail of the goat' in Arabic.",
      "Best seen in late summer and autumn low on the southern horizon.",
    ],
    zodiac: true,
    stars: [
      { ra: 20.35, dec: -12.51, mag: 3.6, name: "Dabih" },
      { ra: 21.004, dec: -17.23, mag: 3.1, name: "Deneb Algedi" },
      { ra: 20.988, dec: -14.78, mag: 4.5, name: "Nashira" },
      { ra: 21.668, dec: -16.13, mag: 3.7, name: "Iota Cap" },
    ],
    lines: [[0, 2], [2, 1], [1, 3]],
  },
  {
    id: "aquarius",
    name: "Aquarius",
    blurb: "The Water Bearer — a flowing chain of stars.",
    facts: [
      "Sadalsuud means 'luck of lucks' in Arabic star naming.",
      "Home to notable planetary nebulae like the Helix Nebula.",
      "Highest in the sky during autumn evenings.",
    ],
    zodiac: true,
    stars: [
      { ra: 22.096, dec: -0.02, mag: 2.9, name: "Sadalsuud" },
      { ra: 22.876, dec: -7.78, mag: 3.3, name: "Sadalmelik" },
      { ra: 22.831, dec: -15.82, mag: 3.7, name: "Sadachbia" },
      { ra: 23.313, dec: -9.5, mag: 4.0, name: "Ancha" },
      { ra: 22.281, dec: -13.87, mag: 4.0, name: "Eta Aqr" },
    ],
    lines: [[0, 1], [1, 3], [3, 2], [2, 4], [4, 0]],
  },
  {
    id: "pisces",
    name: "Pisces",
    blurb: "The Fish — two arcs joined by a cord.",
    facts: [
      "Pisces represents two fish tied together in Greek mythology.",
      "The Sun currently passes through Pisces at the vernal equinox.",
      "A large but faint constellation best seen in autumn.",
    ],
    zodiac: true,
    stars: [
      { ra: 0.163, dec: 6.86, mag: 4.5, name: "Eta Psc" },
      { ra: 0.475, dec: 3.82, mag: 4.3, name: "Gamma Psc" },
      { ra: 1.26, dec: 7.58, mag: 4.5, name: "Theta Psc" },
      { ra: 1.162, dec: 10.08, mag: 4.7, name: "Iota Psc" },
      { ra: 0.813, dec: 5.49, mag: 4.5, name: "Upsilon Psc" },
    ],
    lines: [[0, 1], [1, 4], [4, 2], [2, 3], [3, 0]],
  },
];

export const STORAGE_KEY = "mg_constellations_found";

export function starKey(cid: string, i: number) {
  return `${cid}:${i}`;
}

/** Equatorial RA/Dec → unit vector (ICRS, Earth-centered observer). */
export function raDecToDirection(
  raHours: number,
  decDeg: number,
  out = { x: 0, y: 0, z: 0 }
) {
  const ra = (raHours / 24) * Math.PI * 2;
  const dec = (decDeg * Math.PI) / 180;
  const cosDec = Math.cos(dec);
  out.x = cosDec * Math.cos(ra);
  out.y = Math.sin(dec);
  out.z = -cosDec * Math.sin(ra);
  return out;
}

export function starToSphere(star: Star, radius: number) {
  const d = raDecToDirection(star.ra, star.dec);
  return { x: d.x * radius, y: d.y * radius, z: d.z * radius };
}

export function constellationCentroid(c: Constellation) {
  const n = c.stars.length;
  const x =
    c.stars.reduce((s, p) => s + raDecToDirection(p.ra, p.dec).x, 0) / n;
  const y =
    c.stars.reduce((s, p) => s + raDecToDirection(p.ra, p.dec).y, 0) / n;
  const z =
    c.stars.reduce((s, p) => s + raDecToDirection(p.ra, p.dec).z, 0) / n;
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}

export function constellationLookDirection(c: Constellation) {
  return constellationCentroid(c);
}

/** Project constellation onto its local tangent plane for 2D figure art. */
export function projectConstellation2D(c: Constellation, radius: number) {
  const center = constellationCentroid(c);
  const cx = center.x * radius;
  const cy = center.y * radius;
  const cz = center.z * radius;
  const centerV = new THREE.Vector3(cx, cy, cz);
  const up = new THREE.Vector3(0, 1, 0);
  const normal = centerV.clone().normalize();
  const east = new THREE.Vector3().crossVectors(up, normal).normalize();
  if (east.lengthSq() < 0.01) east.set(1, 0, 0);
  const north = new THREE.Vector3().crossVectors(normal, east).normalize();

  const pts = c.stars.map((s) => {
    const p = starToSphere(s, radius);
    const v = new THREE.Vector3(p.x, p.y, p.z).sub(centerV);
    return { u: v.dot(east), v: v.dot(north) };
  });

  let minU = Infinity,
    maxU = -Infinity,
    minV = Infinity,
    maxV = -Infinity;
  for (const p of pts) {
    minU = Math.min(minU, p.u);
    maxU = Math.max(maxU, p.u);
    minV = Math.min(minV, p.v);
    maxV = Math.max(maxV, p.v);
  }
  const pad = Math.max(maxU - minU, maxV - minV) * 0.35 || 4;
  minU -= pad;
  maxU += pad;
  minV -= pad;
  maxV += pad;
  const w = maxU - minU;
  const h = maxV - minV;

  const norm = pts.map((p) => ({
    x: ((p.u - minU) / w) * 100,
    y: 100 - ((p.v - minV) / h) * 100,
  }));

  return { norm, centerV, w, h };
}
