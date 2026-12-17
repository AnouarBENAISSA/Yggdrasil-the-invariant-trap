// Canal partagé entre l’écran principal et le téléphone via ntfy.sh.
import { REMOTE_CHANNEL_KEY } from "./config";

function getRemoteUrlKey() {
  try {
    const url = new URL(location.href);
    let key = url.searchParams.get("k");
    if (!key && location.hash.includes("?")) {
      key = new URLSearchParams(location.hash.split("?").slice(1).join("?")).get("k");
    }
    return key || "";
  } catch { return ""; }
}

export function openChannel(onMsg) {
  const key = REMOTE_CHANNEL_KEY;
  const topic = "ygg-" + key;
  const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("ygg-remote") : null;
  if (bc) bc.onmessage = (e) => onMsg(e.data);
  let es = null;
  let closed = false;
  const connect = () => {
    if (closed) return;
    es = new EventSource(`https://ntfy.sh/${topic}/sse`);
    es.onmessage = (e) => {
      try {
        const d = JSON.parse(e.data);
        if (d.event === "message" && typeof d.message === "string") onMsg(JSON.parse(d.message));
      } catch { /* événement non pertinent */ }
    };
  };
  connect();
  const isRemotePage = location.hash.startsWith("#/unlock");
  const authorized = !isRemotePage || getRemoteUrlKey() === key;
  return {
    hasKey: authorized,
    send(m) {
      if (!authorized) return;
      if (bc) bc.postMessage(m);
      fetch(`https://ntfy.sh/${topic}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(m),
        keepalive: true
      }).catch((err) => console.error("Échec d’envoi Remote/ntfy :", err));
    },
    close() { closed = true; if (bc) bc.close(); if (es) es.close(); }
  };
}
