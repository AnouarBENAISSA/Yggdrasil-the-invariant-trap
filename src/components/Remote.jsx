import { useEffect, useRef, useState } from "react";
import { connect } from "../remote";

const ITEMS = [
  ["par", "THE PROOF"],
  ["rev", "THE REVEAL"],
  ["fb", "FIRST BLOOD"],
  ["hint", "HINT"],
  ["solution", "SOLUTION"],
];

function Switch({ label, on, onClick }) {
  return (
    <button
      onClick={onClick}
      className={
        "w-full cursor-pointer rounded-sm border-2 px-6 py-5 text-left transition-all duration-200 active:scale-[0.98] " +
        (on
          ? "border-g1 bg-[#3ddc5a30] text-g1 shadow-[0_0_30px_#7dff6a55]"
          : "border-g3 bg-[#04100680] text-tx")
      }
    >
      <div className="text-sm tracking-[0.25em] text-dim">{label}</div>
      <div className="mt-1 text-xl tracking-[0.1em]">{on ? "🔓 UNLOCKED · tap to lock" : "🔒 LOCKED · tap to unlock"}</div>
    </button>
  );
}

export default function Remote() {
  const [st, setSt] = useState({});
  const [status, setStatus] = useState("offline");
  const ch = useRef(null);

  useEffect(() => {
    const c = connect("remote", (m) => setSt(m), setStatus);
    ch.current = c;
    return () => c.close();
  }, []);

  const set = (k, on) => {
    setSt((s) => ({ ...s, [k]: on }));
    ch.current?.send({ t: "set", k, on });
  };

  return (
    <div className="fixed inset-0 overflow-y-auto bg-bg p-5">
      <div className="mx-auto flex max-w-md flex-col gap-3">
        <h1 className="mt-4 mb-2 text-center text-xl font-normal tracking-[0.3em] text-g1">
          YGGDRASIL // REMOTE
        </h1>
        <p
          className={
            "text-center text-sm " +
            (status === "online" ? "text-g2" : status === "offline" ? "text-amb" : "text-red")
          }
        >
          {status === "online" && "● connected"}
          {status === "offline" && "● connecting… (the server may take a minute to wake up)"}
          {status === "denied" && "● wrong key: open this page with #/unlock?k=YOUR_KEY"}
          {status === "nokey" && "● missing key or server: open #/unlock?k=KEY (and ?ws=wss://... once if needed)"}
        </p>
        {ITEMS.map(([k, label]) => (
          <Switch key={k} label={label} on={!!st[k]} onClick={() => set(k, !st[k])} />
        ))}
        <button
          onClick={() => {
            setSt({});
            ch.current?.send({ t: "all", on: false });
          }}
          className="mt-2 cursor-pointer rounded-sm border border-red/60 bg-transparent px-4 py-4 text-lg tracking-[0.12em] text-red"
        >
          LOCK ALL
        </button>
      </div>
    </div>
  );
}
