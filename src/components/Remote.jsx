import { useEffect, useRef, useState } from "react";
import { openChannel } from "../remote";

function Switch({ label, on, onClick }) {
  return (
    <button
      onClick={onClick}
      className={
        "w-full cursor-pointer rounded-sm border-2 px-6 py-8 text-2xl tracking-[0.12em] transition-all duration-200 active:scale-[0.98] " +
        (on
          ? "border-g1 bg-[#3ddc5a30] text-g1 shadow-[0_0_30px_#7dff6a55]"
          : "border-g3 bg-[#04100680] text-tx")
      }
    >
      <div className="text-sm tracking-[0.25em] text-dim">{label}</div>
      <div className="mt-2">{on ? "UNLOCKED · tap to lock" : "LOCKED · tap to unlock"}</div>
    </button>
  );
}

export default function Remote() {
  const [st, setSt] = useState({ hint: false, solution: false });
  const [hasKey, setHasKey] = useState(true);
  const ch = useRef(null);

  useEffect(() => {
    const c = openChannel((m) => {
      if (m && m.t === "state") setSt({ hint: !!m.hint, solution: !!m.solution });
    });
    ch.current = c;
    setHasKey(c.hasKey);
    return () => c.close();
  }, []);

  const set = (k, on) => {
    setSt((s) => ({ ...s, [k]: on }));
    ch.current?.send({ t: "set", k, on });
  };

  return (
    <div className="fixed inset-0 overflow-y-auto bg-bg p-5">
      <div className="mx-auto flex max-w-md flex-col gap-4">
        <h1 className="mt-4 text-center text-xl font-normal tracking-[0.3em] text-g1">
          YGGDRASIL // REMOTE
        </h1>
        {!hasKey && (
          <p className="rounded-xs border border-amb p-3 text-center text-sm text-amb">
            No key found. Open this page once with <code>#/unlock?k=YOUR_SECRET</code> at the end of the URL.
          </p>
        )}
        <Switch label="HINT" on={st.hint} onClick={() => set("hint", !st.hint)} />
        <Switch label="SOLUTION" on={st.solution} onClick={() => set("solution", !st.solution)} />
        <button
          onClick={() => {
            set("hint", false);
            set("solution", false);
          }}
          className="cursor-pointer rounded-sm border border-red/60 bg-transparent px-4 py-4 text-lg tracking-[0.12em] text-red"
        >
          LOCK ALL
        </button>
      </div>
    </div>
  );
}
