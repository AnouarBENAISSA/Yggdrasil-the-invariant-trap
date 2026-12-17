import { useEffect, useRef, useState } from "react";
import { openChannel } from "../remote";

const KEYS = [["par", "THE PROOF"], ["rev", "THE REVEAL"], ["fb", "FIRST BLOOD"], ["hint", "HINT"], ["solution", "SOLUTION"]];

function Switch({ label, on, onClick }) {
  return <button onClick={onClick} className={"w-full cursor-pointer rounded-sm border-2 px-5 py-5 text-xl tracking-[0.12em] transition-all active:scale-[0.98] " + (on ? "border-g1 bg-[#3ddc5a30] text-g1 shadow-[0_0_20px_#7dff6a33]" : "border-g3 bg-[#04100680] text-tx")}>
    <div className="text-xs tracking-[0.25em] text-dim">{label}</div>
    <div className="mt-2">{on ? "UNLOCKED · tap to lock" : "LOCKED · tap to unlock"}</div>
  </button>;
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Remote() {
  const [st, setSt] = useState({ par: false, rev: false, fb: false, hint: false, solution: false });
  const [hasKey, setHasKey] = useState(false);
  const [connection, setConnection] = useState("connecting");
  const [delivery, setDelivery] = useState("");
  const pending = useRef(new Set());
  const ch = useRef(null);

  useEffect(() => {
    const c = openChannel((m) => {
      if (!m) return;
      if (m.t === "state") setSt((s) => ({ ...s, ...m.state }));
      if (m.t === "ack" && pending.current.has(m.id)) {
        pending.current.delete(m.id);
        setDelivery("Commande reçue par l’écran principal ✓");
      }
    }, setConnection);
    ch.current = c;
    setHasKey(c.hasKey);
    return () => c.close();
  }, []);

  const transmit = async (message) => {
    const id = makeId();
    pending.current.add(id);
    setDelivery("Envoi de la commande…");
    const result = await ch.current?.send({ ...message, id });
    if (!result?.ok) {
      pending.current.delete(id);
      setDelivery(`Échec de l’envoi : ${result?.error || "canal indisponible"}`);
    } else {
      setDelivery("Message publié · attente de l’écran principal…");
      // Évite de laisser un ancien identifiant en attente indéfiniment.
      window.setTimeout(() => pending.current.delete(id), 12000);
    }
  };

  const set = (k, on) => {
    setSt((s) => ({ ...s, [k]: on }));
    void transmit({ t: "set", k, on });
  };
  const lockAll = () => {
    setSt({ par: false, rev: false, fb: false, hint: false, solution: false });
    void transmit({ t: "lock-all" });
  };

  const connectionLabel = connection === "connected" ? "Canal ntfy connecté" : connection === "disconnected" ? "Connexion ntfy interrompue — reconnexion automatique…" : "Connexion au canal ntfy…";
  return <div className="fixed inset-0 overflow-y-auto bg-bg p-5"><div className="mx-auto flex max-w-md flex-col gap-3">
    <h1 className="mt-4 mb-2 text-center text-xl font-normal tracking-[0.3em] text-g1">YGGDRASIL // REMOTE</h1>
    <p className="rounded-xs border border-g3 p-2 text-center text-xs text-dim">{connectionLabel}</p>
    {!hasKey && <p className="rounded-xs border border-amb p-3 text-center text-sm text-amb">Accès organisateur absent ou invalide. Utilisez le lien privé Remote avec ?k=…</p>}
    {KEYS.map(([k, label]) => <Switch key={k} label={label} on={!!st[k]} onClick={() => hasKey && set(k, !st[k])} />)}
    <button disabled={!hasKey} onClick={lockAll} className="mt-2 cursor-pointer rounded-sm border border-red/60 bg-transparent px-4 py-5 text-lg tracking-[0.12em] text-red disabled:cursor-not-allowed disabled:opacity-40">🔒 LOCK ALL</button>
    {delivery && <p className="rounded-xs border border-g3 p-3 text-center text-sm text-tx">{delivery}</p>}
    <p className="mt-2 text-center text-xs text-dim">Les états sont sauvegardés sur l’écran de présentation. Hint et Solution sont indépendants de First Blood.</p>
  </div></div>;
}
