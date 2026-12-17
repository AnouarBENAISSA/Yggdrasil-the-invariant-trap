// ===== CONFIG : à modifier librement =====
export const CFG = {
  values: [2, 5, 4, 3, 6, 7, 8, 1, 4], // grille 3x3, ligne par ligne
  moves: 4, // nombre de coups dans la bataille en direct
  turns: ["ARCHITECTS", "BREAKERS"], // qui joue en premier, puis alternance
  firstBlood: {
    q: "How many integers from 1 to 100 have an odd number of divisors?",
    a: "10",
    why: "Divisors pair up (d, n/d) unless d = n/d. So only perfect squares have an odd count: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.",
  },
};

export const V = CFG.values;

// 0 = A (coins + centre), 1 = B (bords)
export const col = (i) => ((((i / 3) | 0) + (i % 3)) % 2);

// Voisins : uniquement DROITE ou BAS
export const nb = (i) => {
  const r = (i / 3) | 0,
    c = i % 3,
    o = [];
  if (c < 2) o.push(i + 1);
  if (r < 2) o.push(i + 3);
  return o;
};

export const LOGO_URL = import.meta.env.BASE_URL + "logo.webp";
