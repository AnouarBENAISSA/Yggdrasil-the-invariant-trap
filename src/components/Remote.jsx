import { useEffect, useRef, useState } from "react";
import { openChannel } from "../remote";
const KEYS = [["par", "THE PROOF"], ["rev", "THE REVEAL"], ["fb", "FIRST BLOOD"], ["hint", "HINT"], ["solution", "SOLUTION"]];
function Switch({ label, on, onClick }) {
  return <button onClick={onClick} className={"w-full cursor-pointer rounded-sm border-2 px-5 py-5 text-xl tracking-[0.12em] transition-all active:scale-[0.98] " + (on ? "border-g1 bg-[#3ddc5a30] text-g1 shadow-[0_0_20px_#7dff6a33]" : "border-g3 bg-[#04100680] text-tx")}><div className="text-xs tracking-[0.25em] text-dim">{label}</div><div className="mt-2">{on ? "UNLOCKED · tap to lock" : "LOCKED · tap to unlock"}</div></button>;
}
export default function Remote() {
  const [st, setSt] = useState({ par: false, rev: false, fb: false, hint: false, solution: false });
  const [hasKey, setHasKey] = useState(false);
  const ch = useRef(null);
  useEffect(() => { const c = openChannel((m) => { if (m?.t === "state") setSt((s) => ({ ...s, ...m.state })); }); ch.current = c; setHasKey(c.hasKey); return () => c.close(); }, []);
  const set = (k, on) => { setSt((s) => ({ ...s, [k]: on })); ch.current?.send({ t: "set", k, on }); };
  const lockAll = () => { setSt({ par: false, rev: false, fb: false, hint: false, solution: false }); ch.current?.send({ t: "lock-all" }); };
  return <div className="fixed inset-0 overflow-y-auto bg-bg p-5"><div className="mx-auto flex max-w-md flex-col gap-3">
    <h1 className="mt-4 mb-2 text-center text-xl font-normal tracking-[0.3em] text-g1">YGGDRASIL // REMOTE</h1>
    {!hasKey && <p className="rounded-xs border border-amb p-3 text-center text-sm text-amb">Accès organisateur absent ou invalide. Ouvrez le lien Remote privé fourni par l’organisateur, avec sa clé ?k=…</p>}
    {KEYS.map(([k, label]) => <Switch key={k} label={label} on={!!st[k]} onClick={() => hasKey && set(k, !st[k])} />)}
    <button disabled={!hasKey} onClick={lockAll} className="mt-2 cursor-pointer rounded-sm border border-red/60 bg-transparent px-4 py-5 text-lg tracking-[0.12em] text-red disabled:cursor-not-allowed disabled:opacity-40">🔒 LOCK ALL</button>
    <p className="mt-2 text-center text-xs text-dim">Les états sont sauvegardés sur l'écran de présentation. Hint et Solution sont indépendants de First Blood.</p>
  </div></div>;
}
