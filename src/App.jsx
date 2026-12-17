import { useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Header from "./components/Header";
import Board from "./components/Board";
import Proof from "./components/Proof";
import Reveal from "./components/Reveal";
import FirstBlood from "./components/FirstBlood";
import Remote from "./components/Remote";
import { ac, SFX, setDrone, isDroneOn, setMuted } from "./audio";

const SCENES = ["play", "par", "rev", "fb"];

export default function App() {
  const [scene, setScene] = useState("play");
  const [remote, setRemote] = useState(() => location.hash.startsWith("#/unlock"));
  useEffect(() => {
    const h = () => setRemote(location.hash.startsWith("#/unlock"));
    addEventListener("hashchange", h);
    return () => removeEventListener("hashchange", h);
  }, []);
  const [muted, setMutedState] = useState(false);
  const sceneRef = useRef(scene);
  const mutedRef = useRef(muted);
  sceneRef.current = scene;
  mutedRef.current = muted;

  const show = (s) => {
    if (s !== sceneRef.current) SFX.swoosh();
    setScene(s);
  };
  const toggleMute = () => {
    const m = !mutedRef.current;
    setMuted(m);
    setMutedState(m);
  };

  useEffect(() => {
    const unlock = () => ac();
    addEventListener("pointerdown", unlock, { once: true });
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (["1", "2", "3", "4"].includes(k)) show(SCENES[+k - 1]);
      else if (k === "m") toggleMute();
      else if (k === "d") setDrone(!isDroneOn());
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
      <Header scene={scene} onScene={show} muted={muted} onMute={toggleMute} />
      <Board active={scene === "play"} />
      <Proof active={scene === "par"} />
      <Reveal active={scene === "rev"} />
      <FirstBlood active={scene === "fb"} />
      <div className="fixed right-0 bottom-2.5 left-0 z-6 text-center text-xs tracking-[0.12em] text-[#3b5f42]">
        1-4 switch scene &nbsp; U undo &nbsp; R reset &nbsp; M mute &nbsp; D ambience &nbsp; Space step &nbsp; H hint &nbsp; S solution &nbsp; F fullscreen
      </div>
    </>
  );
}
