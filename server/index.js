// Serveur Yggdrasil : Express + WebSocket + state.json
// - Les pages "display" (ordinateur de présentation) et "remote" (téléphone) s'authentifient avec ADMIN_KEY.
// - Seule la télécommande peut modifier les verrous. Les visiteurs sans clé ne reçoivent rien.
import express from "express";
import { WebSocketServer } from "ws";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || ""; // ex: https://monuser.github.io (optionnel)
const FILE = process.env.STATE_FILE || path.join(__dirname, "state.json");

if (!ADMIN_KEY) {
  console.error("ADMIN_KEY manquant (variable d'environnement).");
  process.exit(1);
}

const KEYS = ["par", "rev", "fb", "hint", "solution"]; // true = déverrouillé
const empty = () => Object.fromEntries(KEYS.map((k) => [k, false]));

function load() {
  try {
    const j = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return Object.fromEntries(KEYS.map((k) => [k, !!j[k]]));
  } catch {
    return empty();
  }
}
function save() {
  const tmp = FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, FILE);
}
let state = load();

const same = (a, b) => {
  const x = Buffer.from(String(a)),
    y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

const app = express();
app.get("/health", (_req, res) => res.send("ok"));
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 1024 });

const fails = new Map(); // ip -> nb d'échecs d'authentification
setInterval(() => fails.clear(), 60_000);

const send = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
const broadcast = () => {
  for (const c of wss.clients) if (c.role) send(c, { t: "state", ...state });
};

wss.on("connection", (ws, req) => {
  const ip = req.headers["x-forwarded-for"]?.split(",")[0].trim() || req.socket.remoteAddress;
  if (ALLOWED_ORIGIN && req.headers.origin !== ALLOWED_ORIGIN) return ws.close(4403);
  ws.role = null;
  const timer = setTimeout(() => !ws.role && ws.close(4401), 5000); // doit s'authentifier vite
  ws.on("close", () => clearTimeout(timer));

  ws.on("message", (raw) => {
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (m.t === "ping") return send(ws, { t: "pong" });

    if (m.t === "hello") {
      if ((fails.get(ip) || 0) >= 10 || !same(m.key, ADMIN_KEY)) {
        fails.set(ip, (fails.get(ip) || 0) + 1);
        send(ws, { t: "error" });
        return ws.close(4401);
      }
      ws.role = m.role === "remote" ? "remote" : "display";
      return send(ws, { t: "state", ...state });
    }

    if (ws.role !== "remote") return; // seule la télécommande modifie les verrous
    if (m.t === "set" && KEYS.includes(m.k)) {
      state[m.k] = !!m.on;
    } else if (m.t === "all") {
      KEYS.forEach((k) => (state[k] = !!m.on));
    } else return;
    save();
    broadcast();
  });
});

server.listen(PORT, () => console.log(`Yggdrasil server on :${PORT}`));
