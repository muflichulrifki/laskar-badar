// Efek suara dibuat langsung dengan Web Audio (tanpa file).
// Nada lembut dan pendek, supaya tidak mengganggu bacaan Al-Qur'an.
let ctx = null;
let on = true;

function audio() {
  if (!on) return null;
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ctx = new C(); } catch (e) { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, at, dur, { type = 'sine', gain = 0.16, to = null } = {}) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

export const sfx = {
  setEnabled(v) { on = v !== false; },
  // Jawaban benar: tiga nada naik yang ceria.
  correct() {
    tone(1047, 0, 0.16, { type: 'triangle' });
    tone(1319, 0.08, 0.16, { type: 'triangle' });
    tone(1568, 0.16, 0.28, { type: 'triangle', gain: 0.18 });
  },
  // Jawaban salah: nada rendah yang turun pelan, tidak mengagetkan.
  wrong() {
    tone(330, 0, 0.22, { type: 'sine', gain: 0.18, to: 247 });
    tone(247, 0.2, 0.26, { type: 'sine', gain: 0.14, to: 196 });
  },
  // Selesai satu ronde: satu "ting" untuk setiap bintang.
  stars(n) {
    const notes = [784, 988, 1175];
    for (let i = 0; i < n; i++) tone(notes[i], 0.15 + i * 0.15, 0.35, { type: 'triangle', gain: 0.17 });
  },
  // Satu medan selesai: arpeggio naik, akor, lalu kilau.
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, { type: 'square', gain: 0.07 }));
    [523, 659, 784, 1047].forEach(f => tone(f, 0.55, 1.1, { type: 'triangle', gain: 0.1 }));
    [2093, 2637, 3136, 2637, 3136].forEach((f, i) => tone(f, 0.75 + i * 0.09, 0.18, { type: 'sine', gain: 0.05 }));
  },
};
