// ===== CONFIG : à modifier librement =====
// Identifiant privé du canal entre l’écran principal et Remote.
// Garder cette valeur identique dans la version déployée.
export const REMOTE_CHANNEL_KEY = "bk175DfupTsgi3oyl8nfQEXpZT37YLGg";

export const CFG = {
  values: [2, 5, 4, 3, 6, 7, 8, 1, 4], // grille 3x3, ligne par ligne
  moves: 4, // nombre de coups dans la bataille en direct
  turns: ["ARCHITECTS", "BREAKERS"], // qui joue en premier, puis alternance
  firstBlood: {
    // Problème LeetCode chargé depuis l'API (changez juste le slug).
    api: "https://alfa-leetcode-api.onrender.com/select",
    titleSlug: "single-number",
    // Texte de secours si l'API est injoignable
    q: "Given a non-empty array of integers where every element appears twice except for one, find that single one. Linear runtime, constant extra space.",
    hint: "Think about the XOR (^) operator's property.",
    // Solution affichée ligne par ligne : [code, commentaire]
    solution: [
      ["class Solution {", "// LeetCode entry point"],
      ["public:", ""],
      ["    int singleNumber(vector<int>& nums) {", "// nums: every value appears twice, except one"],
      ["        long long out{0};", "// start at 0, because x ^ 0 = x"],
      ["        for(int n : nums){", "// visit each number exactly once -> O(n) time"],
      ["            out ^= n;", "// equal pairs cancel out: a ^ a = 0"],
      ["        }", ""],
      ["        return out;", "// only the single number survives, O(1) extra space"],
      ["    }", ""],
      ["};", ""],
    ],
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
