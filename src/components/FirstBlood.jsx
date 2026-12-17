import { useEffect, useRef, useState } from "react";
import { CFG } from "../config";
import { SFX } from "../audio";
import { openChannel } from "../remote";

// Nettoie le HTML venant de l'API (pas de scripts, iframes, handlers on*)
function clean(html) {
  const d = new DOMParser().parseFromString(html, "text/html");
  d.querySelectorAll("script,iframe,object,embed,style,link").forEach((n) => n.remove());
  d.body.querySelectorAll("*").forEach((el) =>
    [...el.attributes].forEach((a) => {
      if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name);
    })
  );
  return d.body.innerHTML;
}

const diffColor = { Easy: "text-g1", Medium: "text-amb", Hard: "text-red" };

function useProblem() {
  const { api, titleSlug } = CFG.firstBlood;
  const [state, setState] = useState({ status: "loading" });
  useEffect(() => {
    const ctrl = new AbortController();
    // Render (offre gratuite) peut mettre ~1 min à se réveiller
    const t = setTimeout(() => ctrl.abort(), 90000);
    fetch(`${api}?titleSlug=${encodeURIComponent(titleSlug)}`, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then((j) => {
        if (!j.question) throw new Error("no question");
        setState({
          status: "ok",
          title: j.questionTitle,
          id: j.questionFrontendId,
          difficulty: j.difficulty,
          tags: (j.topicTags || []).map((t) => t.name),
          html: clean(j.question),
        });
      })
      .catch(() => setState({ status: "error" }))
      .finally(() => clearTimeout(t));
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [api, titleSlug]);
  return state;
}

function Problem({ p }) {
  if (p.status === "loading")
    return <div className="animate-pulse text-dim">Loading problem… (the server may take a minute to wake up)</div>;
  if (p.status === "error") return <div className="text-left">{CFG.firstBlood.q}</div>;
  return (
    <div className="text-left">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="text-[clamp(20px,2.4vw,32px)] text-g1">
          {p.id}. {p.title}
        </span>
        <span className={"text-base tracking-[0.1em] " + (diffColor[p.difficulty] || "")}>
          {p.difficulty}
        </span>
        {p.tags.map((t) => (
          <span key={t} className="rounded-xs border border-g4 px-2 text-xs tracking-[0.08em] text-dim">
            {t}
          </span>
        ))}
      </div>
      <div
        className="max-h-[22vh] overflow-y-auto pr-2 text-[clamp(14px,1.5vw,20px)] leading-relaxed
          [&_p]:mb-3 [&_p]:text-[1em] [&_pre]:my-2 [&_pre]:whitespace-pre-wrap [&_pre]:rounded-xs [&_pre]:bg-[#0e3a1a66] [&_pre]:p-3 [&_pre]:text-[0.85em]
          [&_code]:rounded-xs [&_code]:bg-[#0e3a1a99] [&_code]:px-1 [&_code]:text-g1 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6
          [&_strong]:text-g1 [&_img]:max-w-full [&_sup]:text-[0.7em]"
        dangerouslySetInnerHTML={{ __html: p.html }}
      />
    </div>
  );
}

// Coloration minimale des mots-clés C++
const KW = /\b(class|public|int|long|for|return|vector)\b/;
function Code({ text }) {
  return text.split(KW).map((part, i) =>
    i % 2 ? (
      <span key={i} className="text-g1">
        {part}
      </span>
    ) : (
      part
    )
  );
}

const btn =
  "cursor-pointer rounded-xs border px-6 py-2.5 text-[15px] tracking-[0.12em] transition-all duration-250 hover:border-g1 hover:text-g1 ";

export default function FirstBlood({ active }) {
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  const [shown, setShown] = useState(0); // nb de lignes de solution visibles
  const problem = useProblem();
  const lines = CFG.firstBlood.solution;
  const ch = useRef(null);

  const toggleHint = () => {
    setHint((h) => {
      if (!h) SFX.ding();
      return !h;
    });
  };
  const toggleSol = () => setSol((s) => !s);

  // Télécommande (téléphone sur #/unlock) : le téléphone envoie "set", on répond par "state"
  useEffect(() => {
    const c = openChannel((m) => {
      if (m && m.t === "set") {
        if (m.k === "hint") setHint(!!m.on);
        else if (m.k === "solution") setSol(!!m.on);
      }
    });
    ch.current = c;
    return () => c.close();
  }, []);
  useEffect(() => {
    ch.current?.send({ t: "state", hint, solution: sol });
  }, [hint, sol]);

  // Solution : une ligne toutes les 800 ms
  useEffect(() => {
    if (!sol) {
      setShown(0);
      return;
    }
    SFX.ding();
    setShown(1);
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= lines.length) {
          clearInterval(id);
          return n;
        }
        SFX.step(n);
        return n + 1;
      });
    }, 800);
    return () => clearInterval(id);
  }, [sol, lines.length]);

  // Raccourcis H / S (comme les boutons)
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (k === "h") toggleHint();
      else if (k === "s") toggleSol();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  return (
    <main
      className={
        "fixed inset-0 z-3 overflow-y-auto px-[30px] pt-[clamp(100px,14vh,130px)] pb-9 " +
        (active ? "block" : "hidden")
      }
    >
      <div className="mx-auto flex w-full max-w-[900px] flex-col items-center gap-4 text-center">
        <div className="w-full border border-g3 bg-[#04100690] px-[30px] py-[18px]">
          <Problem p={problem} />
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={toggleHint}
            className={
              btn + (hint ? "border-g1 bg-[#3ddc5a30] text-g1" : "border-g3 bg-[#04100680] text-tx")
            }
          >
            {hint ? "Hint (H) · open" : "Hint (H) · locked"}
          </button>
          <button
            onClick={toggleSol}
            className={
              btn + (sol ? "border-g1 bg-[#3ddc5a30] text-g1" : "border-g3 bg-[#04100680] text-tx")
            }
          >
            {sol ? "Solution (S) · open" : "Solution (S) · locked"}
          </button>
        </div>

        {hint && (
          <p className="animate-fin text-[clamp(16px,1.8vw,24px)] text-amb">{CFG.firstBlood.hint}</p>
        )}

        {sol && (
          <pre className="w-full overflow-x-auto border border-g3 bg-[#04100690] px-6 py-4 text-left font-mono text-[clamp(13px,1.7vh,18px)] leading-relaxed">
            {lines.slice(0, shown).map(([code, comment], i) => (
              <div key={i} className="animate-fin whitespace-pre">
                <Code text={code} />
                {comment && <span className="ml-4 text-dim italic">{comment}</span>}
              </div>
            ))}
          </pre>
        )}
      </div>
    </main>
  );
}
