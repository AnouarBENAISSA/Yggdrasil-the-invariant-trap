// Sons synthétisés avec Web Audio (aucun fichier audio, fonctionne hors-ligne)
let AC = null,
  master = null,
  muted = false,
  drone = null;

export function ac() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain();
    master.gain.value = muted ? 0 : 0.55;
    const comp = AC.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(AC.destination);
  }
  if (AC.state === "suspended") AC.resume();
  return AC;
}

function tone(f, d = 0.15, type = "sine", v = 0.22, t0 = 0, f2) {
  const a = ac(),
    t = a.currentTime + t0,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + d + 0.05);
}

function noise(d = 0.3, v = 0.15, t0 = 0, f = 1200, q = 1, f2) {
  const a = ac(),
    t = a.currentTime + t0,
    n = (a.sampleRate * d) | 0,
    b = a.createBuffer(1, n, a.sampleRate),
    c = b.getChannelData(0);
  for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(),
    fl = a.createBiquadFilter(),
    g = a.createGain();
  s.buffer = b;
  fl.type = "bandpass";
  fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl);
  fl.connect(g);
  g.connect(master);
  s.start(t);
}

// Gamme pentatonique de do majeur
const N = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];

export const SFX = {
  start() {
    tone(196, 0.5, "sine", 0.3);
    tone(392, 0.4, "triangle", 0.12, 0.05);
    noise(0.35, 0.06, 0, 3000, 3, 800);
  },
  step(k) {
    const f = N[Math.min(k, N.length - 1)];
    tone(f, 0.22, "triangle", 0.22);
    tone(f * 2, 0.12, "sine", 0.08, 0.02);
    noise(0.08, 0.05, 0, 5000, 4);
  },
  bad() {
    tone(110, 0.18, "sawtooth", 0.12, 0, 70);
  },
  undo() {
    tone(520, 0.14, "triangle", 0.15, 0, 260);
  },
  reset() {
    noise(0.5, 0.12, 0, 4000, 1.5, 300);
    tone(300, 0.4, "sine", 0.1, 0, 80);
  },
  seal() {
    [0, 2, 4, 5, 7].forEach((i, k) => tone(N[i], 0.6, "triangle", 0.16, k * 0.09));
    tone(98, 1.2, "sine", 0.3, 0);
    noise(0.9, 0.08, 0.35, 6000, 2, 500);
  },
  swoosh() {
    noise(0.35, 0.1, 0, 400, 2, 3500);
  },
  proof(k) {
    tone(N[k % N.length] * 2, 0.5, "sine", 0.16);
    tone(N[k % N.length], 0.9, "triangle", 0.1, 0.04);
  },
  tick() {
    tone(1000, 0.04, "square", 0.05);
  },
  tickHi() {
    tone(1500, 0.07, "square", 0.09);
  },
  go() {
    tone(440, 0.1, "square", 0.08);
    tone(660, 0.2, "square", 0.08, 0.09);
  },
  pause() {
    tone(330, 0.15, "square", 0.07, 0, 220);
  },
  alarm() {
    for (let i = 0; i < 6; i++) {
      tone(880, 0.18, "sawtooth", 0.14, i * 0.28);
      tone(660, 0.18, "sawtooth", 0.1, i * 0.28 + 0.14);
    }
  },
  ding() {
    tone(1047, 1.2, "sine", 0.2);
    tone(1568, 1.4, "sine", 0.1, 0.06);
  },
  reveal() {
    tone(40, 3.2, "sine", 0.6);
    tone(55, 3, "sawtooth", 0.08, 0.1, 30);
    noise(1.6, 0.2, 0, 300, 0.8, 9000);
    [0.62, 0.74, 0.82, 0.9].forEach((t) => {
      noise(0.09, 0.3, t, 2500, 1);
      tone(90 + Math.random() * 400, 0.08, "square", 0.1, t);
    });
    tone(1760, 2.2, "sine", 0.14, 1.0, 880);
    noise(0.5, 0.18, 1.0, 500, 1, 60);
  },
};

export const isDroneOn = () => !!drone;

export function setDrone(on) {
  const a = ac();
  if (on && !drone) {
    const g = a.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.07, a.currentTime + 3);
    const os = [55, 82.41, 110.5].map((f) => {
      const o = a.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.connect(g);
      o.start();
      return o;
    });
    const l = a.createOscillator(),
      lg = a.createGain();
    l.frequency.value = 0.12;
    lg.gain.value = 0.03;
    l.connect(lg);
    lg.connect(g.gain);
    l.start();
    g.connect(master);
    drone = { g, os, l };
  } else if (!on && drone) {
    drone.g.gain.linearRampToValueAtTime(0, a.currentTime + 1);
    const d = drone;
    setTimeout(() => {
      d.os.forEach((o) => o.stop());
      d.l.stop();
    }, 1200);
    drone = null;
  }
}

export function setMuted(m) {
  muted = m;
  ac();
  master.gain.value = m ? 0 : 0.55;
}
