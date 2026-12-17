import { useEffect, useRef, useState } from "react";
import { LOGO_URL } from "../config";
import { SFX } from "../audio";

export default function Reveal({ active }) {
  const [fired, setFired] = useState(0); // compteur pour relancer l'animation
  const [logoOn, setLogoOn] = useState(false);
  const timer = useRef(null);

  const fire = () => {
    SFX.reveal();
    setLogoOn(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLogoOn(true), 2600);
    setFired((n) => n + 1);
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === " ") {
        e.preventDefault();
        fire();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <main
      className={
        "fixed inset-0 z-3 flex-col items-center justify-center gap-6 px-[30px] pt-[clamp(100px,17vh,160px)] pb-9 text-center " +
        (active ? "flex" : "hidden")
      }
    >
      <img
        src={LOGO_URL}
        alt="Yggdrasil emblem"
        className={
          "h-[36vh] max-h-[420px] drop-shadow-[0_0_40px_#3ddc5aaa] transition-all duration-[1600ms] " +
          (logoOn ? "scale-100 opacity-100" : "scale-[.85] opacity-0")
        }
      />
      <div className="text-[clamp(13px,1.6vw,20px)] tracking-[0.35em] text-dim">
        YGGDRASIL // SYSTEM NOTE
      </div>
      <h1
        key={fired}
        className={
          "relative text-[clamp(34px,7.5vw,120px)] leading-[1.05] font-normal tracking-[0.12em] text-g1 " +
          (fired ? "animate-glitch" : "[text-shadow:0_0_30px_#3ddc5a99]")
        }
      >
        THE ODD DOES NOT EXIST.
      </h1>
      <p className="min-h-[1.55em] text-dim">
        {fired ? "" : "Press Space to trigger the reveal."}
      </p>
    </main>
  );
}
