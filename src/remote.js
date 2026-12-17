// Connexion WebSocket au serveur Express (voir /server).
// La clé (?k=...) n'est pas dans le code : elle est passée dans l'URL puis mémorisée.
const KEY = "ygg_key";
const WS = "ygg_ws";

function param(name) {
  try {
    let v = new URL(location.href).searchParams.get(name);
    if (!v) {
      const q = location.hash.split("?")[1];
      if (q) v = new URLSearchParams(q).get(name);
    }
    if (v) localStorage.setItem("ygg_" + name, v);
    return v || localStorage.getItem("ygg_" + name) || "";
  } catch {
    return "";
  }
}

export const getKey = () => param("k");
// URL du serveur : fixée au build (VITE_WS_URL) ou passée une fois avec ?ws=wss://...
const getBase = () => import.meta.env.VITE_WS_URL || param("ws");

/** role: "display" | "remote". onStatus: "online" | "offline" | "denied" | "nokey" */
export function connect(role, onMsg, onStatus = () => {}) {
  const key = getKey();
  const base = getBase();
  let ws = null,
    closed = false,
    retry = 1000,
    hb = null,
    timer = null;

  const open = () => {
    if (!key || !base) return onStatus("nokey");
    ws = new WebSocket(base.replace(/\/$/, "") + "/ws");
    ws.onopen = () => {
      retry = 1000;
      ws.send(JSON.stringify({ t: "hello", role, key }));
      hb = setInterval(() => ws.readyState === 1 && ws.send('{"t":"ping"}'), 25000);
    };
    ws.onmessage = (e) => {
      try {
        const m = JSON.parse(e.data);
        if (m.t === "error") {
          closed = true;
          onStatus("denied");
        } else if (m.t === "state") {
          onStatus("online");
          onMsg(m);
        }
      } catch {
        /* ignoré */
      }
    };
    ws.onclose = () => {
      clearInterval(hb);
      if (closed) return;
      onStatus("offline");
      timer = setTimeout(open, retry);
      retry = Math.min(retry * 2, 10000);
    };
  };
  open();

  return {
    send: (m) => ws && ws.readyState === 1 && ws.send(JSON.stringify(m)),
    close() {
      closed = true;
      clearInterval(hb);
      clearTimeout(timer);
      if (ws) ws.close();
    },
  };
}
