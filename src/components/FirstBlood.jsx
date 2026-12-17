import { useEffect, useRef, useState } from "react";
import { CFG } from "../config";
import { SFX } from "../audio";

const START = 180;
const btn =
  "cursor-pointer rounded-xs border border-g3 bg-[#04100680] px-[18px] py-[9px] text-[15px] tracking-[0.08em] text-tx transition-all duration-250 hover:border-g1 hover:text-g1";

export default function FirstBlood({ active }) {
  const [left, setLeft] = useState(START);
  const [running, setRunning] = useState(false);
  const [showAns, setShowAns] = useState(false);
  const leftRef = useRef(START);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      leftRef.current -= 1;
      const l = leftRef.current;
      setLeft(l);
      if (l <= 0) {
        setRunning(false);
        SFX.alarm();
      } else if (l <= 10) SFX.tickHi();
      else SFX.tick();
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const toggle = () => {
    if (running) {
      setRunning(false);
      SFX.pause();
      return;
    }
    if (leftRef.current === 0) return;
    SFX.go();
    setRunning(true);
  };
  const reset = () => {
    setRunning(false);
    leftRef.current = START;
    setLeft(START);
  };
  const toggleAns = () => {
    if (!showAns) SFX.ding();
    setShowAns(!showAns);
  };

  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (k === "a") toggleAns();
      else if (k === " " && active) {
        e.preventDefault();
        toggle();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const state = left === 0 ? "end" : left <= 30 ? "warn" : "ok";
  const timerCls = {
    ok: "text-g1 [text-shadow:0_0_40px_#3ddc5a]",
    warn: "text-amb [text-shadow:0_0_40px_var(--color-amb)]",
    end: "text-red animate-pulse2 [text-shadow:0_0_50px_var(--color-red)]",
  }[state];

  return (
    <main
      className={
        "fixed inset-0 z-3 items-center justify-center px-[30px] pt-[clamp(100px,17vh,160px)] pb-9 " +
        (active ? "flex" : "hidden")
      }
    >
      <div className="flex max-w-[900px] flex-col items-center gap-[22px] text-center">
        <h2 className="text-[clamp(20px,2.6vw,34px)] font-normal tracking-[0.18em] text-g1">
          First Blood
        </h2>
        <div className="max-w-[820px] border border-g3 bg-[#04100690] px-[30px] py-[22px] text-[clamp(18px,2.4vw,32px)] leading-normal">
          {CFG.firstBlood.q}
        </div>
        <div
          className={
            "text-[clamp(70px,16vh,190px)] leading-none tracking-[0.06em] " + timerCls
          }
        >
          {Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0")}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button className={btn} onClick={toggle}>
            Start / Pause (Space)
          </button>
          <button className={btn} onClick={reset}>
            Reset timer
          </button>
          <button className={btn} onClick={toggleAns}>
            Show answer (A)
          </button>
        </div>
        <p
          className={
            "min-h-[4em] text-dim transition-opacity duration-600 " +
            (showAns ? "opacity-100" : "opacity-0")
          }
        >
          {CFG.firstBlood.a} &nbsp;|&nbsp; {CFG.firstBlood.why}
        </p>
      </div>
    </main>
  );
}
