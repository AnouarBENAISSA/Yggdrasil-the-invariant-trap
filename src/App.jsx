import { useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Header from "./components/Header";
import Board from "./components/Board";
import Proof from "./components/Proof";
import Reveal from "./components/Reveal";
import FirstBlood from "./components/FirstBlood";
import Remote from "./components/Remote";
import { ac, SFX, setDrone, isDroneOn, setMuted } from "./audio";
import { openChannel } from "./remote";

const INITIAL = { par: false, rev: false, fb: false, hint: false, solution: false };
const STORE = "ygg_access_state_v2";
const CODE_STORE = "ygg_emergency_code_v1";

export default function App() {
  const [scene, setScene] = useState("play");
  const [remote, setRemote] = useState(() => location.hash.startsWith("#/unlock"));
  const [locks, setLocks] = useState(() => {
    try { return { ...INITIAL, ...JSON.parse(localStorage.getItem(STORE) || "{}") }; }
    catch { return INITIAL; }
  });
  const [muted, setMutedState] = useState(false);
  const sceneRef = useRef(scene);
  const mutedRef = useRef(muted);
  const locksRef = useRef(locks);
  const channelRef = useRef(null);
  sceneRef.current = scene; mutedRef.current = muted; locksRef.current = locks;

  useEffect(() => {
    const h = () => setRemote(location.hash.startsWith("#/unlock"));
    addEventListener("hashchange", h);
    return () => removeEventListener("hashchange", h);
  }, []);

  const show = (s) => {
    if (s !== "play" && !locksRef.current[s]) { SFX.error?.(); return; }
    if (s !== sceneRef.current) SFX.swoosh();
    setScene(s);
  };
  const toggleMute = () => { const m = !mutedRef.current; setMuted(m); setMutedState(m); };

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(locks));
  }, [locks]);

  useEffect(() => {
    if (sceneRef.current !== "play" && !locks[sceneRef.current]) setScene("play");
  }, [locks]);

  useEffect(() => {
    const channel = openChannel((m) => {
      if (!m) return;
      if (m.t === "get-state") {
        channelRef.current?.send({ t: "state", state: locksRef.current });
        return;
      }
      if (m.t === "set" && ["par", "rev", "fb", "hint", "solution"].includes(m.k)) {
        setLocks((old) => ({ ...old, [m.k]: !!m.on }));
        if (m.id) channelRef.current?.send({ t: "ack", id: m.id });
      } else if (m.t === "lock-all") {
        setLocks({ ...INITIAL });
        if (m.id) channelRef.current?.send({ t: "ack", id: m.id });
      }
    });
    channelRef.current = channel;
    return () => { channel.close(); channelRef.current = null; };
  }, []);

  useEffect(() => { channelRef.current?.send({ t: "state", state: locks }); }, [locks]);

  useEffect(() => {
    const unlockEmergency = () => {
      let saved = localStorage.getItem(CODE_STORE);
      if (!saved) {
        const first = prompt("Configuration du code de secours : choisissez un code organisateur.");
        if (!first) return;
        const confirm = prompt("Confirmez le code de secours.");
        if (first !== confirm) { alert("Les codes ne correspondent pas."); return; }
        localStorage.setItem(CODE_STORE, first);
        saved = first;
      }
      const entered = prompt("Code organisateur — déverrouillage local de secours");
      if (entered !== saved) { alert("Code incorrect."); return; }
      const target = prompt("Élément à ouvrir : proof, reveal, firstblood, hint, solution ou all-lock");
      const map = { proof: "par", reveal: "rev", firstblood: "fb", hint: "hint", solution: "solution" };
      if (target === "all-lock") setLocks({ ...INITIAL });
      else if (map[target?.toLowerCase()]) setLocks((old) => ({ ...old, [map[target.toLowerCase()]]: !old[map[target.toLowerCase()]] }));
      else alert("Commande inconnue.");
    };
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (e.ctrlKey && e.shiftKey && k === "u") { e.preventDefault(); unlockEmergency(); return; }
      if (["1", "2", "3", "4"].includes(k)) show(["play", "par", "rev", "fb"][+k - 1]);
      else if (k === "m") toggleMute();
      else if (k === "d") setDrone(!isDroneOn());
      else if (k === "f") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); }
    };
    const unlockAudio = () => ac();
    addEventListener("pointerdown", unlockAudio, { once: true });
    addEventListener("keydown", onKey);
    return () => { removeEventListener("pointerdown", unlockAudio); removeEventListener("keydown", onKey); };
  }, []);

  if (remote) return <Remote />;
  const access = (key) => !!locks[key];
  return <>
    <Background />
    <div className="pointer-events-none fixed inset-0 z-1 bg-[radial-gradient(ellipse_at_50%_45%,transparent_30%,#000_100%)]" />
    <Header scene={scene} onScene={show} muted={muted} onMute={toggleMute} locks={locks} />
    <Board active={scene === "play"} />
    <Proof active={scene === "par" && access("par")} />
    <Reveal active={scene === "rev" && access("rev")} />
    <FirstBlood active={scene === "fb" && access("fb")} remoteLocks={locks} />
    <div className="fixed right-0 bottom-2.5 left-0 z-6 text-center text-xs tracking-[0.12em] text-[#3b5f42]">1-4 switch scene &nbsp; Ctrl+Shift+U emergency unlock &nbsp; M mute &nbsp; D ambience &nbsp; F fullscreen</div>
  </>;
}
