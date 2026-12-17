// ===== CONFIG : à modifier librement =====
export const CFG = {
  values: [2, 5, 4, 3, 6, 7, 8, 1, 4], // grille 3x3, ligne par ligne
  moves: 4, // nombre de coups dans la bataille en direct
  turns: ["ARCHITECTS", "BREAKERS"], // qui joue en premier, puis alternance
  firstBlood: {
    // Problème LeetCode chargé depuis l'API (changez juste le slug).
    api: "https://alfa-leetcode-api.onrender.com/select",
    titleSlug: "single-number",
    // Texte de secours si l'API est injoignable
    q: `<p>Given a non-empty array of integers <code>nums</code>, every element appears twice except for one. Find that single number.</p>
      <p>You must solve the problem in <strong>linear runtime complexity</strong> and use only <strong>constant extra space</strong>.</p>
      <h2>Examples</h2>
      <p><strong>Example 1:</strong></p>
      <pre>Input: nums = [2,2,1]
Output: 1</pre>
      <p><strong>Example 2:</strong></p>
      <pre>Input: nums = [4,1,2,1,2]
Output: 4</pre>
      <p><strong>Example 3:</strong></p>
      <pre>Input: nums = [1]
Output: 1</pre>
      <h2>Constraints</h2>
      <ul>
        <li>1 &lt;= nums.length &lt;= 30,000</li>
        <li>-30,000 &lt;= nums[i] &lt;= 30,000</li>
        <li>Every element in the array appears twice except for exactly one element, which appears once.</li>
      </ul>`,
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
