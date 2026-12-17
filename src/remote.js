// Canal partagé entre l’écran principal et le téléphone via ntfy.sh.
import { REMOTE_CHANNEL_KEY } from "./config";

function getRemoteUrlKey() {
  try {
    const url = new URL(location.href);
    const fromSearch = url.searchParams.get("k");
    if (fromSearch) return fromSearch;
    const hashQuery = location.hash.includes("?")
      ? location.hash.slice(location.hash.indexOf("?") + 1)
      : "";
    return new URLSearchParams(hashQuery).get("k") || "";
  } catch {
    return "";
  }
}

export function openChannel(onMsg, onStatus = () => {}) {
  const key = String(REMOTE_CHANNEL_KEY || "").trim();
  const topic = "ygg-" + key;
  const isRemotePage = location.hash.startsWith("#/unlock");
  const authorized = !isRemotePage || (key.length > 0 && getRemoteUrlKey() === key);
  const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("ygg-remote") : null;
  let es = null;
  let closed = false;

  if (bc) bc.onmessage = (e) => onMsg(e.data);

  const connect = () => {
    if (closed || !key || (isRemotePage && !authorized)) return;
    onStatus("connecting");
    es = new EventSource(`https://ntfy.sh/${encodeURIComponent(topic)}/sse`);
    es.onopen = () => {
      onStatus("connected");
      // Demande l'état réel à l'écran dès que Remote est abonné.
      if (isRemotePage && authorized) send({ t: "get-state" });
    };
    es.onmessage = (e) => {
      try {
        const envelope = JSON.parse(e.data);
        if (envelope.event !== "message" || typeof envelope.message !== "string") return;
        onMsg(JSON.parse(envelope.message));
      } catch {
        // Ignore les keepalive et messages qui ne sont pas des commandes Yggdrasil.
      }
    };
    es.onerror = () => onStatus("disconnected");
  };

  async function send(message) {
    if (!authorized) return { ok: false, error: "Clé Remote absente ou incorrecte." };
    if (bc) bc.postMessage(message);
    try {
      // Important : pas d'en-tête Content-Type personnalisé. Cela évite le preflight
      // CORS OPTIONS qui empêchait certains navigateurs mobiles de publier vers ntfy.
      const response = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
        method: "POST",
        body: JSON.stringify(message),
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`ntfy HTTP ${response.status}`);
      return { ok: true };
    } catch (error) {
      console.error("Échec d’envoi Remote/ntfy :", error);
      return { ok: false, error: error?.message || "Erreur réseau ntfy." };
    }
  }

  connect();
  return {
    hasKey: authorized,
    send,
    close() {
      closed = true;
      if (bc) bc.close();
      if (es) es.close();
    },
  };
}
