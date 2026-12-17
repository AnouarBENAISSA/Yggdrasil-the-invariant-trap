// Télécommande : le téléphone (#/unlock) pilote la page de présentation.
// Transport : ntfy.sh (pub/sub public, sans compte) + BroadcastChannel (même navigateur).
// Le "secret" k n'est PAS dans le code : il est passé dans l'URL (?k=...) puis mémorisé.
const STORE = "ygg_key";

export function getKey() {
  try {
    let k = new URL(location.href).searchParams.get("k");
    if (!k) {
      const q = location.hash.split("?")[1];
      if (q) k = new URLSearchParams(q).get("k");
    }
    if (k) {
      localStorage.setItem(STORE, k);
      return k;
    }
    return localStorage.getItem(STORE) || "";
  } catch {
    return "";
  }
}

export function openChannel(onMsg) {
  const key = getKey();
  const topic = key ? "ygg-" + encodeURIComponent(key) : null;
  const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("ygg-remote") : null;
  if (bc) bc.onmessage = (e) => onMsg(e.data);
  let es = null;
  if (topic) {
    es = new EventSource(`https://ntfy.sh/${topic}/sse`);
    es.onmessage = (e) => {
      try {
        const d = JSON.parse(e.data);
        if (d.event === "message") onMsg(JSON.parse(d.message));
      } catch {
        /* message ignoré */
      }
    };
  }
  return {
    hasKey: !!key,
    send(m) {
      if (bc) bc.postMessage(m);
      if (topic)
        fetch(`https://ntfy.sh/${topic}`, { method: "POST", body: JSON.stringify(m) }).catch(() => {});
    },
    close() {
      if (bc) bc.close();
      if (es) es.close();
    },
  };
}
