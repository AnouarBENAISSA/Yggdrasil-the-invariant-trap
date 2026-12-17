import { useEffect, useState } from "react";
import { CFG } from "../config";
import { SFX } from "../audio";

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
  if (p.status === "error")
    return <div className="text-[clamp(18px,2.2vw,30px)] leading-relaxed">{CFG.firstBlood.q}</div>;
  return (
    <div className="text-left">
      <div className="mb-5 flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <span className="text-[clamp(26px,3.2vw,46px)] text-g1">
          {p.id}. {p.title}
        </span>
        <span className={"text-lg tracking-[0.1em] " + (diffColor[p.difficulty] || "")}>{p.difficulty}</span>
        {p.tags.map((t) => (
          <span key={t} className="rounded-xs border border-g4 px-2 text-sm tracking-[0.08em] text-dim">
            {t}
          </span>
        ))}
      </div>
      <div
        className="text-[clamp(16px,1.9vw,26px)] leading-relaxed
          [&_p]:mb-4 [&_p]:text-[1em] [&_pre]:my-3 [&_pre]:whitespace-pre-wrap [&_pre]:rounded-xs [&_pre]:bg-[#0e3a1a66] [&_pre]:p-4 [&_pre]:text-[0.85em]
          [&_code]:rounded-xs [&_code]:bg-[#0e3a1a99] [&_code]:px-1 [&_code]:text-g1 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-8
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

export default function FirstBlood({ active, hint, sol }) {
  const [shown, setShown] = useState(0); // nb de lignes de solution visibles
  const problem = useProblem();
  const lines = CFG.firstBlood.solution;

  useEffect(() => {
    if (hint) SFX.ding();
  }, [hint]);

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

  // Pastilles d'état : le déverrouillage se fait uniquement depuis la télécommande
  const badge = (label, on) => (
    <div
      onClick={() => !on && SFX.bad()}
      className={
        "rounded-xs border px-5 py-2 text-[15px] tracking-[0.12em] select-none " +
        (on ? "border-g1 bg-[#3ddc5a30] text-g1" : "cursor-not-allowed border-g4 text-[#3b5f42]")
      }
    >
      {on ? "🔓 " : "🔒 "}
      {label}
    </div>
  );

  return (
    <main
      className={
        "fixed inset-0 z-3 overflow-y-auto px-[6vw] pt-[clamp(100px,16vh,150px)] pb-12 " +
        (active ? "block" : "hidden")
      }
    >
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
        <Problem p={problem} />

        <div className="flex flex-wrap gap-3">
          {badge("Hint", hint)}
          {badge("Solution", sol)}
        </div>

        {hint && (
          <p className="animate-fin text-[clamp(18px,2vw,28px)] text-amb">{CFG.firstBlood.hint}</p>
        )}

        {sol && (
          <pre className="w-full overflow-x-auto border border-g3 bg-[#04100690] px-6 py-4 text-left font-mono text-[clamp(13px,1.9vh,20px)] leading-relaxed">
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
