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

const EXTRA_DETAILS = `
  <h2>Examples</h2>
  <p><strong>Example 1:</strong></p>
  <pre>Input: nums = [2,2,1]
Output: 1</pre>
  <p><strong>Example 2:</strong></p>
  <pre>Input: nums = [4,1,2,1,2]
Output: 4</pre>
  <p><strong>Example 3:</strong></p>
  <pre>Input: nums = [1]
Output: 1</pre>
  <h2>Constraints</h2>
  <ul>
    <li>1 &lt;= nums.length &lt;= 30,000</li>
    <li>-30,000 &lt;= nums[i] &lt;= 30,000</li>
    <li>Every element appears twice except for exactly one element, which appears once.</li>
  </ul>
`;

function useProblem() {
  const { api, titleSlug } = CFG.firstBlood;
  const [state, setState] = useState({ status: "loading" });
  useEffect(() => {
    const ctrl = new AbortController();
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
          tags: (j.topicTags || []).map((tag) => tag.name),
          html: (() => {
            const html = clean(j.question);
            const hasExamples = /<h[1-6][^>]*>\s*examples?\s*<\/h[1-6]>/i.test(html) || /Example 1/i.test(html);
            const hasConstraints = /<h[1-6][^>]*>\s*constraints\s*<\/h[1-6]>/i.test(html) || /nums\.length/i.test(html);
            return html + (!hasExamples || !hasConstraints ? EXTRA_DETAILS : "");
          })(),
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
  if (p.status === "loading") {
    return <div className="animate-pulse py-10 text-center text-dim">Loading problem… (the server may take a minute to wake up)</div>;
  }
  if (p.status === "error") return (
    <div
      className="w-full text-left text-[clamp(15px,1.3vw,20px)] leading-[1.55]
        [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:border-b [&_h2]:border-g3/60 [&_h2]:pb-2 [&_h2]:text-[clamp(20px,2vw,28px)] [&_h2]:text-g1
        [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:border-b [&_h2]:border-g3/60 [&_h2]:pb-2 [&_h2]:text-[clamp(20px,2vw,28px)] [&_h2]:text-g1 [&_p]:mb-3 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:whitespace-pre-wrap [&_pre]:rounded-xs [&_pre]:bg-[#0e3a1a66] [&_pre]:p-4
        [&_code]:rounded-xs [&_code]:bg-[#0e3a1a99] [&_code]:px-1 [&_code]:text-g1 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-7 [&_li]:mb-2 [&_strong]:text-g1"
      dangerouslySetInnerHTML={{ __html: clean(CFG.firstBlood.q) }}
    />
  );
  return (
    <div className="w-full text-left">
      <div className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-g3/60 pb-4">
        <span className="text-[clamp(24px,3vw,42px)] text-g1">{p.id}. {p.title}</span>
        <span className={"text-base tracking-[0.1em] " + (diffColor[p.difficulty] || "")}>{p.difficulty}</span>
        {p.tags.map((tag) => (
          <span key={tag} className="rounded-xs border border-g4 px-2 py-1 text-xs tracking-[0.08em] text-dim">{tag}</span>
        ))}
      </div>
      <div
        className="w-full text-[clamp(15px,1.3vw,20px)] leading-[1.55]
          [&_p]:mb-3 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:whitespace-pre-wrap [&_pre]:rounded-xs [&_pre]:bg-[#0e3a1a66] [&_pre]:p-4 [&_pre]:text-[0.9em]
          [&_code]:rounded-xs [&_code]:bg-[#0e3a1a99] [&_code]:px-1 [&_code]:text-g1 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-7
          [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-7 [&_li]:mb-2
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
    i % 2 ? <span key={i} className="text-g1">{part}</span> : part
  );
}

export default function FirstBlood({ active, unlocks = {} }) {
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [shown, setShown] = useState(0);
  const problem = useProblem();
  const lines = CFG.firstBlood.solution;

  // L'affichage de la solution est déclenché par le bouton Solution.
  useEffect(() => {
    if (!showSolution) {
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
  }, [showSolution, lines.length]);

  // Repartir de l'état masqué lorsqu'on quitte la scène.
  useEffect(() => {
    if (!active) {
      setShowHint(false);
      setShowSolution(false);
    }
  }, [active]);

  return (
    <main className={"fixed inset-0 z-3 flex flex-col overflow-hidden px-[clamp(10px,2vw,30px)] pt-[clamp(118px,15vh,155px)] pb-3 " + (active ? "block" : "hidden")}>
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-end gap-2 border-b border-g3/60 pb-2">
        <div className="flex flex-wrap justify-end gap-2">
          {unlocks.hint && (
            <button
              type="button"
              onClick={() => { setShowHint((v) => !v); if (!showHint) SFX.ding(); }}
              className={"border px-5 py-2 text-xs tracking-[0.12em] transition cursor-pointer " + (showHint ? "border-amb bg-amb/15 text-amb" : "border-g3 bg-[#04100690] text-tx hover:border-amb hover:text-amb")}
            >
              {showHint ? "HIDE HINT" : "SHOW HINT"}
            </button>
          )}
          {unlocks.solution && (
            <button
              type="button"
              onClick={() => { setShowSolution((v) => !v); if (!showSolution) SFX.ding(); }}
              className={"border px-5 py-2 text-xs tracking-[0.12em] transition cursor-pointer " + (showSolution ? "border-g2 bg-g2/15 text-g1" : "border-g3 bg-[#04100690] text-tx hover:border-g2 hover:text-g1")}
            >
              {showSolution ? "HIDE SOLUTION" : "SHOW SOLUTION"}
            </button>
          )}
        </div>
      </div>

      <section className="min-h-0 flex-1 w-full overflow-y-auto px-[clamp(4px,1vw,16px)] py-1">
        <Problem p={problem} />
        {showHint && unlocks.hint && (
          <div className="mt-8 border-l-4 border-amb bg-[#ffc85712] px-6 py-5 text-left text-[clamp(17px,1.7vw,25px)] text-amb animate-fin">
            <div className="mb-2 text-sm tracking-[0.18em]">HINT</div>
            {CFG.firstBlood.hint}
          </div>
        )}
        {showSolution && unlocks.solution && (
          <div className="mt-8 border border-g3 bg-[#04100690] p-5 text-left animate-fin">
            <div className="mb-4 text-sm tracking-[0.18em] text-g1">SOLUTION</div>
            <pre className="overflow-x-auto font-mono text-[clamp(13px,1.5vw,18px)] leading-relaxed">
              {lines.slice(0, shown).map(([code, comment], i) => (
                <div key={i} className="animate-fin whitespace-pre">
                  <Code text={code} />
                  {comment && <span className="ml-4 text-dim italic">{comment}</span>}
                </div>
              ))}
            </pre>
          </div>
        )}
      </section>
    </main>
  );
}
