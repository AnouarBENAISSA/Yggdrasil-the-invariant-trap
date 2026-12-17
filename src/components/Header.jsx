import { LOGO_URL } from "../config";

const SCENES = [
  ["play", "The Turn"],
  ["par", "The Proof"],
  ["rev", "The Reveal"],
  ["fb", "First Blood"],
];

export default function Header({ scene, onScene, open, muted, onMute }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-5 flex items-center justify-between px-7 py-2">
      <div>
        <img
          src={LOGO_URL}
          alt="Yggdrasil"
          className="block h-[clamp(90px,15vh,150px)] drop-shadow-[0_0_10px_#3ddc5a88]"
        />
      </div>
      <nav className="flex gap-1.5">
        {SCENES.map(([id, label]) => {
          const locked = id !== "play" && !open[id];
          return (
            <button
              key={id}
              onClick={() => onScene(id)}
              className={
                "rounded-xs border bg-transparent px-4 py-[7px] text-sm tracking-[0.08em] transition-all duration-250 " +
                (locked
                  ? "cursor-not-allowed border-g4 text-[#3b5f42]"
                  : "cursor-pointer hover:border-g2 hover:text-g1 hover:shadow-[0_0_16px_#3ddc5a44] " +
                    (scene === id
                      ? "border-g2 text-g1 shadow-[0_0_16px_#3ddc5a44]"
                      : "border-g4 text-dim"))
              }
            >
              {locked ? "🔒 " : ""}
              {label}
            </button>
          );
        })}
      </nav>
      <button
        onClick={onMute}
        className="cursor-pointer rounded-xs border border-g3 bg-[#04100680] px-[18px] py-[9px] text-[15px] tracking-[0.08em] text-tx transition-all duration-250 hover:border-g1 hover:text-g1"
      >
        {muted ? "Sound off (M)" : "Sound on (M)"}
      </button>
    </header>
  );
}
