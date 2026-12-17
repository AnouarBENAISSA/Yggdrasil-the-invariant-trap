import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CFG, V, nb } from "../config";
import { SFX } from "../audio";

const btn =
  "cursor-pointer rounded-xs border border-g3 bg-[#04100680] px-[18px] py-[9px] text-[15px] tracking-[0.08em] text-tx transition-all duration-250 hover:border-g1 hover:text-g1";

export default function Board({ active }) {
  const [path, setPath] = useState([0]);
  const [d, setD] = useState("");
  const gridRef = useRef(null);
  const cellRefs = useRef([]);

  const done = path.length > CFG.moves;
  const m = path.length - 1;
  const sum = path.reduce((s, i) => s + V[i], 0);
  const last = path[path.length - 1];

  const pick = (i) => {
    if (done) return SFX.bad();
    if (!nb(last).includes(i)) return SFX.bad();
    const next = [...path, i];
    setPath(next);
    if (next.length > CFG.moves) SFX.seal();
    else SFX.step(next.length);
  };
  const undo = () => {
    if (path.length > 1) {
      SFX.undo();
      setPath(path.slice(0, -1));
    }
  };
  const reset = () => {
    if (path.length > 1) SFX.reset();
    setPath([0]);
  };

  // Tracé SVG à travers le centre des cases
  const measure = () => {
    const g = gridRef.current?.getBoundingClientRect();
    if (!g || !g.width) return;
    setD(
      path
        .map((i, k) => {
          const c = cellRefs.current[i].getBoundingClientRect();
          return (
            (k ? "L" : "M") +
            [c.left - g.left + c.width / 2, c.top - g.top + c.height / 2].join(" ")
          );
        })
        .join(" ")
    );
  };
  useLayoutEffect(measure, [path, active]);
  useEffect(() => {
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  });

  // Raccourcis U / R
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      if (k === "u") undo();
      else if (k === "r") reset();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  let turnText, turnColor;
  if (done) {
    turnText = "THE PATH IS SEALED";
    turnColor = "var(--color-g1)";
  } else {
    const who = CFG.turns[m % 2];
    turnText = who + " MOVE";
    turnColor = who === "ARCHITECTS" ? "var(--color-g1)" : "var(--color-red)";
  }

  return (
    <main
      className={
        "fixed inset-0 z-3 flex-wrap items-center justify-center gap-[6vw] px-[30px] pt-[clamp(100px,17vh,160px)] pb-9 " +
        (active ? "flex" : "hidden")
      }
    >
      <div
        ref={gridRef}
        className="relative grid aspect-square w-[min(54vh,88vw)] grid-cols-3 gap-3"
      >
        {V.map((v, i) => {
          const k = path.indexOf(i);
          const vis = k >= 0;
          const cur = k === path.length - 1;
          const ok = !done && nb(last).includes(i) && !vis;
          return (
            <div
              key={i}
              ref={(el) => (cellRefs.current[i] = el)}
              onClick={() => pick(i)}
              className={
                "relative flex cursor-pointer items-center justify-center rounded border text-[clamp(34px,8vh,84px)] transition-all duration-300 select-none " +
                (vis
                  ? "border-g1 bg-[#3ddc5a2e] text-g1 [text-shadow:0_0_18px_#7dff6a] "
                  : "border-g3 bg-[#04100620] text-tx ") +
                (cur ? "bg-[#7dff6a55] shadow-[0_0_40px_#7dff6aaa] " : "") +
                (ok
                  ? "animate-pulse-glow border-g1 shadow-[0_0_22px_#7dff6a55_inset,0_0_18px_#7dff6a33] hover:scale-105 "
                  : "")
              }
            >
              {v}
              <span
                className={
                  "absolute top-1.5 left-[9px] text-[13px] text-g1 " +
                  (vis ? "opacity-80" : "opacity-0")
                }
              >
                {vis ? (k === 0 ? "start" : k) : ""}
              </span>
            </div>
          );
        })}
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <path
            d={d}
            className="fill-none stroke-g1 drop-shadow-[0_0_8px_#7dff6a]"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="flex w-[min(40vw,440px)] min-w-[280px] flex-col gap-[18px]">
        <div
          className="min-h-[1.3em] text-[clamp(22px,3vw,40px)] tracking-[0.2em] transition-colors duration-300"
          style={{ color: turnColor }}
        >
          {turnText}
        </div>
        <div className="flex gap-2.5">
          {Array.from({ length: CFG.moves + 1 }, (_, k) => (
            <div
              key={k}
              className={
                "h-1.5 w-10 transition-all duration-300 " +
                (k <= m ? "bg-g1 shadow-[0_0_12px_#7dff6a]" : "bg-g4")
              }
            />
          ))}
        </div>
        <div
          key={path.join(",")}
          className="animate-bump text-[clamp(70px,14vh,150px)] leading-none text-g1 [text-shadow:0_0_40px_#3ddc5a]"
        >
          {sum}
        </div>
        <div className="min-h-[1.5em] text-[clamp(16px,2vw,26px)] tracking-[0.05em] text-dim">
          {path.map((i) => V[i]).join(" + ")}
        </div>
        <div
          className="text-[clamp(16px,1.8vw,24px)] tracking-[0.15em]"
          style={{
            color: done
              ? sum % 2
                ? "var(--color-amb)"
                : "var(--color-g1)"
              : "var(--color-dim)",
          }}
        >
          {done
            ? sum % 2
              ? "FINAL SUM IS ODD"
              : "FINAL SUM IS EVEN"
            : "Move " + (m + 1) + " of " + CFG.moves}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={undo}>
            Undo (U)
          </button>
          <button className={btn} onClick={reset}>
            Reset (R)
          </button>
        </div>
      </div>
    </main>
  );
}
