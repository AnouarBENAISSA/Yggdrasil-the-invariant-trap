import { useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Header from "./components/Header";
import Board from "./components/Board";
import Proof from "./components/Proof";
import Reveal from "./components/Reveal";
import FirstBlood from "./components/FirstBlood";
import { ac, SFX, setDrone, isDroneOn, setMuted } from "./audio";

const INITIAL = { par: false, rev: false, fb: false, hint: false, solution: false };
const CODE_STORE = "ygg_emergency_code_v1";

export default function App() {
  const [scene, setScene] = useState("play");
  const [locks, setLocks] = useState(INITIAL);
  const [muted, setMutedState] = useState(false);
  const sceneRef = useRef(scene);
  const mutedRef = useRef(muted);
  const locksRef = useRef(locks);
  sceneRef.current = scene;
  mutedRef.current = muted;
  locksRef.current = locks;

  // Le fichier public/page-locks.json est la source de configuration publiée sur GitHub.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}page-locks.json`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((config) => {
        const isOpen = (key) => config[key] === 1 || config[key] === true;
        setLocks({
          par: isOpen("proof"),
          rev: isOpen("reveal"),
          fb: isOpen("firstblood"),
          hint: isOpen("hint"),
          solution: isOpen("solution"),
        });
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Impossible de charger page-locks.json :", error);
        }
      });
    return () => controller.abort();
  }, []);

  const show = (s) => {
    if (s !== "play" && !locksRef.current[s]) {
      SFX.error?.();
      return;
    }
    if (s !== sceneRef.current) SFX.swoosh();
    setScene(s);
  };

  const toggleMute = () => {
    const m = !mutedRef.current;
    setMuted(m);
    setMutedState(m);
  };

  useEffect(() => {
    if (sceneRef.current !== "play" && !locks[sceneRef.current]) setScene("play");
  }, [locks]);

  useEffect(() => {
    const unlockEmergency = () => {
      let saved = localStorage.getItem(CODE_STORE);
      if (!saved) {
        const first = prompt("Configuration du code de secours : choisissez un code organisateur.");
        if (!first) return;
        const confirm = prompt("Confirmez le code de secours.");
        if (first !== confirm) {
          alert("Les codes ne correspondent pas.");
          return;
        }
        localStorage.setItem(CODE_STORE, first);
        saved = first;
      }
      const entered = prompt("Code organisateur — déverrouillage local de secours");
      if (entered !== saved) {
        alert("Code incorrect.");
        return;
      }
      const target = prompt("Élément à basculer : proof, reveal, firstblood, hint, solution, all-lock ou all-open");
      const map = { proof: "par", reveal: "rev", firstblood: "fb", hint: "hint", solution: "solution" };
      if (target?.toLowerCase() === "all-lock") {
        setLocks({ ...INITIAL });
      } else if (target?.toLowerCase() === "all-open") {
        setLocks({ par: true, rev: true, fb: true, hint: true, solution: true });
      } else if (map[target?.toLowerCase()]) {
        const key = map[target.toLowerCase()];
        setLocks((old) => ({ ...old, [key]: !old[key] }));
      } else {
        alert("Commande inconnue.");
      }
    };

    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (e.ctrlKey && e.shiftKey && k === "u") {
        e.preventDefault();
        unlockEmergency();
        return;
      }
      if (["1", "2", "3", "4"].includes(k)) show(["play", "par", "rev", "fb"][+k - 1]);
      else if (k === "m") toggleMute();
      else if (k === "d") setDrone(!isDroneOn());
      else if (k === "f") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      }
    };

    const unlockAudio = () => ac();
    addEventListener("pointerdown", unlockAudio, { once: true });
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("pointerdown", unlockAudio);
      removeEventListener("keydown", onKey);
    };
  }, []);

  const access = (key) => !!locks[key];
  return <>
    <Background />
    <div className="pointer-events-none fixed inset-0 z-1 bg-[radial-gradient(ellipse_at_50%_45%,transparent_30%,#000_100%)]" />
    <Header scene={scene} onScene={show} muted={muted} onMute={toggleMute} locks={locks} />
    <Board active={scene === "play"} />
    <Proof active={scene === "par" && access("par")} />
    <Reveal active={scene === "rev" && access("rev")} />
    <FirstBlood active={scene === "fb" && access("fb")} unlocks={locks} />
    <div className="fixed right-0 bottom-2.5 left-0 z-6 text-center text-xs tracking-[0.12em] text-[#3b5f42]">1-4 switch scene &nbsp; Ctrl+Shift+U emergency unlock &nbsp; M mute &nbsp; D ambience &nbsp; F fullscreen</div>
  </>;
}
