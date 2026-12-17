import { useEffect, useState } from "react";
import { CFG, V, col, nb } from "../config";
import { SFX } from "../audio";

// Toutes les sommes possibles (énumération récursive)
const sums = (() => {
  const o = [];
  (function f(p) {
    if (p.length > CFG.moves) {
      o.push(p.reduce((t, i) => t + V[i], 0));
      return;
    }
    nb(p[p.length - 1]).forEach((n) => f(p.concat(n)));
  })([0]);
  return o;
})();

const steps = [
  [
    "Every step moves to a neighbour.",
    "The path always runs from the top-left to the bottom-right: each move goes right or down. Never diagonal, never back.",
  ],
  [
    "Colour the board like a checkerboard.",
    "Corners and centre become light. Edges stay dark. A step always switches colour.",
  ],
  [
    "So the colours must alternate.",
    "The top-left is light, so the path is light, dark, light, dark, light. Five cells, and the pattern is fixed before anyone moves.",
  ],
  [
    "Look at the numbers on each colour.",
    "Light cells hold " +
      [0, 2, 4, 6, 8].map((i) => V[i]).join(", ") +
      ": every one is even. Dark cells hold " +
      [1, 3, 5, 7].map((i) => V[i]).join(", ") +
      ": every one is odd.",
  ],
  [
    "The sum only cares about how many odds you touch.",
    "The path touches 3 light cells (all even) and 2 dark cells (odd), so exactly 2 odd numbers. Two odds always make an even total: the sum is always EVEN.",
  ],
  [
    "Your moves never mattered.",
    "All " +
      sums.length +
      " possible paths end on: " +
      sums.join(", ") +
      ". Every single one is even. That never-changing property is the invariant.",
  ],
];

const btn =
  "cursor-pointer rounded-xs border border-g3 bg-[#04100680] px-[18px] py-[9px] text-[15px] tracking-[0.08em] text-tx transition-all duration-250 hover:border-g1 hover:text-g1";

export default function Proof({ active }) {
  const [ps, setPs] = useState(0);

  const next = () => {
    const n = Math.min(steps.length - 1, ps + 1);
    setPs(n);
    SFX.proof(n);
  };
  const prev = () => {
    setPs(Math.max(0, ps - 1));
    SFX.undo();
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.target.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      if (k === " ") {
        e.preventDefault();
        next();
      } else if (k === "arrowright") next();
      else if (k === "arrowleft") prev();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  return (
    <main
      className={
        "fixed inset-0 z-3 items-center justify-center px-[30px] pt-[clamp(100px,17vh,160px)] pb-9 " +
        (active ? "flex" : "hidden")
      }
    >
      <div className="flex max-w-[900px] flex-col items-center gap-[22px] text-center">
        <h2 className="text-[clamp(20px,2.6vw,34px)] font-normal tracking-[0.18em] text-g1">
          {steps[ps][0]}
        </h2>
        <div className="grid aspect-square w-[min(32vh,70vw)] grid-cols-3 gap-2.5">
          {V.map((v, i) => (
            <div
              key={i}
              className={
                "flex items-center justify-center rounded border text-[clamp(28px,6vh,60px)] transition-all duration-400 select-none " +
                (ps >= 1
                  ? col(i)
                    ? "border-g4 bg-[#02060300] text-dim"
                    : "border-g3 bg-[#3ddc5a30] text-tx"
                  : "border-g3 bg-[#04100620] text-tx")
              }
            >
              {v}
            </div>
          ))}
        </div>
        <p key={ps} className="min-h-[5.5em] animate-fin text-dim">
          {steps[ps][1]}
        </p>
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={prev}>
            Back
          </button>
          <button className={btn} onClick={next}>
            Next (Space)
          </button>
        </div>
      </div>
    </main>
  );
}
