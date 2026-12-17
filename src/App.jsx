import { useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Header from "./components/Header";
import Board from "./components/Board";
import Proof from "./components/Proof";
import Reveal from "./components/Reveal";
import FirstBlood from "./components/FirstBlood";
import Remote from "./components/Remote";
import Emergency from "./components/Emergency";
import { connect } from "./remote";
import { ac, SFX, setDrone, isDroneOn, setMuted } from "./audio";

const SCENES = ["play", "par", "rev", "fb"];
const LOCKS = ["par", "rev", "fb", "hint", "solution"];
const ALL_LOCKED = { par: false, rev: false, fb: false, hint: false, solution: false };
const ALL_OPEN = { par: true, rev: true, fb: true, hint: true, solution: true };

export default function App() {
  const [scene, setScene] = useState("play");
  const [remote, setRemote] = useState(() => location.hash.startsWith("#/unlock"));
  const [open, setOpen] = useState(ALL_LOCKED); // true = déverrouillé
  const [muted, setMutedState] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [status, setStatus] = useState("offline");
  const sceneRef = useRef(scene);
  const mutedRef = useRef(muted);
  const openRef = useRef(open);
  sceneRef.current = scene;
  mutedRef.current = muted;
  openRef.current = open;

  useEffect(() => {
    const h = () => setRemote(location.hash.startsWith("#/unlock"));
    addEventListener("hashchange", h);
    return () => removeEventListener("hashchange", h);
  }, []);

  const show = (s) => {
    if (s !== "play" && !openRef.current[s]) return SFX.bad();
    if (s !== sceneRef.current) SFX.swoosh();
    setScene(s);
  };
  const toggleMute = () => {
    const m = !mutedRef.current;
    setMuted(m);
    setMutedState(m);
  };

  // Le serveur (WebSocket) envoie l'état des verrous ; seul le téléphone peut le modifier
  useEffect(() => {
    if (remote) return;
    const c = connect(
      "display",
      (m) => setOpen(Object.fromEntries(LOCKS.map((k) => [k, !!m[k]]))),
      setStatus
    );
    return () => c.close();
  }, [remote]);
  useEffect(() => {
    if (scene !== "play" && !open[scene]) setScene("play");
  }, [open]);

  useEffect(() => {
    const unlock = () => ac();
    addEventListener("pointerdown", unlock, { once: true });
    const onKey = (e) => {
      if (e.target.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      if (["1", "2", "3", "4"].includes(k)) show(SCENES[+k - 1]);
      else if (k === "m") toggleMute();
      else if (k === "d") setDrone(!isDroneOn());
      else if (k === "l") setEmergency(true);
      else if (k === "f") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("pointerdown", unlock);
      removeEventListener("keydown", onKey);
    };
  }, []);

  // Page télécommande pour le téléphone : https://.../#/unlock?k=SECRET
  if (remote) return <Remote />;

  return (
    <>
      <Background />
      <div className="pointer-events-none fixed inset-0 z-1 bg-[radial-gradient(ellipse_at_50%_45%,transparent_30%,#000_100%)]" />
      <Header scene={scene} onScene={show} open={open} muted={muted} onMute={toggleMute} />
      <Board active={scene === "play"} />
      <Proof active={scene === "par"} />
      <Reveal active={scene === "rev"} />
      <FirstBlood active={scene === "fb"} hint={open.hint} sol={open.solution} />
      <div className="fixed right-0 bottom-2.5 left-0 z-6 text-center text-xs tracking-[0.12em] text-[#3b5f42]">
        1-4 switch scene &nbsp; U undo &nbsp; R reset &nbsp; M mute &nbsp; D ambience &nbsp; Space step &nbsp; F fullscreen
        &nbsp;
        <span className={status === "online" ? "text-g2" : status === "denied" ? "text-red" : "text-amb"}>
          ● {status === "online" ? "remote on" : status === "denied" ? "bad key" : status === "nokey" ? "no key" : "remote off"}
        </span>
      </div>
      {emergency && (
        <Emergency
          onClose={() => setEmergency(false)}
          onUnlock={() => {
            setOpen(ALL_OPEN);
            setEmergency(false);
            SFX.seal();
          }}
        />
      )}
    </>
  );
}
