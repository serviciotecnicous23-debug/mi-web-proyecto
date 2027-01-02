/** Los sonidos del pool (docs/pool.md), hechos aquí: el taco, el choque seco de las bolas, la banda, la tronera y el rodar sobre el paño. */
import { audio, golpe, nota, salida, soplo } from "../templo/mesa/mesa-sonido";

const entre = (a: number, b: number) => a + Math.random() * (b - a);
const acota = (v: number) => Math.min(1, Math.max(0, v));
let ultimo = 0, van = 0;

/** El choque de dos bolas: dos timbres muy cortos y el «clac». `v` en metros por segundo. */
function clac(v: number) {
  const c = audio(), s = salida();
  if (!c || !s) return;
  // en el saque chocan todas a la vez: se oyen las ocho primeras, muy seguidas, y retumba la mesa
  const ya = performance.now();
  if (ya - ultimo < 7) {
    if (++van > 7 || v < 0.5) return;
  } else (van = 0), (ultimo = ya);
  const k = acota(v / 5) ** 0.62 * (van ? 0.28 : 0.5), t = c.currentTime + van * entre(0.003, 0.0055);
  if (k < 0.015) return;
  if (!van && v > 4) nota(118, 0, 0.17, "sine", 0.4 * acota((v - 3) / 6), 52);
  for (const [f, vol, dur] of [[entre(2350, 2600), 0.5, 0.05], [entre(4100, 4600), 0.34, 0.03], [entre(6900, 7400), 0.16, 0.018]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(vol * k, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (0.7 + 0.5 * k));
    o.connect(g);
    g.connect(s);
    o.start(t);
    o.stop(t + 0.09);
  }
  golpe(t - c.currentTime, 0.012, 3600, 0.5 * k, 0.9);
}

/** El ruido de rodar: uno solo mientras algo se mueva, más fuerte cuanto más rápido van. */
let rueda: { g: GainNode; f: BiquadFilterNode; s: AudioBufferSourceNode } | null = null;
function rodar(v: number) {
  const c = audio(), s = salida();
  if (!c || !s || v <= 0) {
    // (con los sonidos apagados `audio()` no da nada: se para con la hora del suyo)
    if (rueda) {
      const { g, s: ruido } = rueda, ya = g.context.currentTime;
      rueda = null;
      g.gain.setTargetAtTime(0, ya, 0.05);
      ruido.stop(ya + 0.4);
    }
    return;
  }
  if (!rueda) {
    const n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0);
    let x = 0;
    for (let i = 0; i < n; i++) d[i] = x = x * 0.86 + (Math.random() * 2 - 1) * 0.14;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = b;
    src.loop = true;
    f.type = "lowpass";
    f.frequency.value = 500;
    g.gain.value = 0;
    src.connect(f);
    f.connect(g);
    g.connect(s);
    src.start();
    rueda = { g, f, s: src };
  }
  rueda.g.gain.setTargetAtTime(acota(v / 9) * 0.15, c.currentTime, 0.04);
  rueda.f.frequency.setTargetAtTime(260 + acota(v / 9) * 900, c.currentTime, 0.05);
}

export const poolSonido = {
  taco(v: number) {
    const k = acota(v / 8) ** 0.6;
    golpe(0, 0.016, 1900, 0.16 + 0.26 * k, 1.4);
    nota(210, 0, 0.06, "sine", 0.06 + 0.14 * k, 120);
  },
  choque: clac,
  banda(v: number) {
    const k = acota(v / 5) ** 0.8;
    if (k < 0.04) return;
    nota(entre(120, 145), 0, 0.11, "sine", 0.2 * k, 78);
    golpe(0, 0.05, 420, 0.2 * k, 0.8);
  },
  cae(v: number) {
    const k = 0.45 + 0.55 * acota(v / 4);
    nota(165, 0, 0.12, "triangle", 0.3 * k, 85);
    golpe(0, 0.05, 700, 0.4 * k, 1);
    // y baja rodando a juntarse con las demás
    golpe(0.17, 0.03, 1250, 0.2 * k, 2);
    golpe(0.27, 0.025, 1500, 0.12 * k, 2);
    soplo(0.2, 0.5, 300, 180, { vol: 0.07 * k, q: 0.8, sube: 0.2 });
  },
  rodar,
  /** Ponerle tiza a la punta. */
  tiza() {
    for (let i = 0; i < 3; i++) soplo(i * 0.11, 0.09, 3200, 2500, { vol: 0.035, q: 2.5 });
  },
  pone: () => (nota(300, 0, 0.05, "sine", 0.12, 190), golpe(0, 0.03, 900, 0.16, 1)),
};
