import { useState } from "react";
import { CFG } from "../config";
import { SFX } from "../audio";

// Déverrouillage de secours (touche L) si la télécommande ne répond plus
export default function Emergency({ onUnlock, onClose }) {
  const [v, setV] = useState("");
  const [bad, setBad] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (v === CFG.emergencyCode) onUnlock();
    else {
      SFX.bad();
      setBad(true);
    }
  };
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/80">
      <form onSubmit={submit} className="flex flex-col gap-3 border border-g3 bg-bg p-6">
        <div className="text-sm tracking-[0.25em] text-dim">EMERGENCY CODE</div>
        <input
          autoFocus
          type="password"
          value={v}
          onChange={(e) => {
            setV(e.target.value);
            setBad(false);
          }}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
          className={
            "border bg-transparent px-3 py-2 text-tx outline-none " + (bad ? "border-red" : "border-g3")
          }
        />
        <div className="flex gap-2">
          <button type="submit" className="cursor-pointer border border-g3 px-4 py-2 text-tx hover:border-g1 hover:text-g1">
            Unlock all
          </button>
          <button type="button" onClick={onClose} className="cursor-pointer border border-g4 px-4 py-2 text-dim hover:text-tx">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
