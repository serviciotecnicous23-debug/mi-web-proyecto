/**
 * Los sonidos de los juegos de acción, hechos aquí con las mismas piezas que los de mesa (mesa-sonido.ts), y su música de fondo,
 * que se apaga con el mismo botón. Los golpes seguidos suben por una escala: una buena cadena suena como una melodía.
 */
import { audio, golpe, nota, oirSonidoMesa, salida, sonidoMesaApagado } from "@/games/templo/mesa/mesa-sonido";

const ESCALA = [0, 2, 4, 7, 9];
const grado = (n: number) => 2 ** ((ESCALA[n % 5] + 12 * Math.floor(n / 5)) / 12);

/** Ruido que pasa por un filtro que se mueve: el viento, el derrumbe, la multitud. */
function barre(inicio: number, dur: number, de: number, a: number, vol: number, q = 0.7) {
  const c = audio(), m = salida();
  if (!c || !m) return;
  const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + inicio;
  s.buffer = b;
  f.type = "bandpass";
  f.Q.value = q;
  f.frequency.setValueAtTime(de, t);
  f.frequency.exponentialRampToValueAtTime(a, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.12, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(m);
  s.start(t);
}
/** Una bocina de cuerno de carnero: dos notas ásperas, de abajo hacia arriba. */
function bocina(inicio: number, dur: number, base: number, vol: number) {
  const c = audio(), m = salida();
  if (!c || !m) return;
  const t = c.currentTime + inicio, g = c.createGain(), f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = base * 3.2;
  f.Q.value = 0.9;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.09);
  g.gain.setValueAtTime(vol, t + dur * 0.8);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(g).connect(m);
  for (const des of [-5, 0, 6]) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.detune.value = des;
    o.frequency.setValueAtTime(base * 0.96, t);
    o.frequency.linearRampToValueAtTime(base, t + 0.08);
    o.frequency.setValueAtTime(base, t + dur * 0.32);
    o.frequency.linearRampToValueAtTime(base * 1.5, t + dur * 0.38);
    o.connect(f);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

export const suena = {
  toque: () => golpe(0, 0.03, 2100, 0.05),
  pala(n = 0) {
    golpe(0, 0.05, 620, 0.2);
    nota(196 * grado(Math.min(4, n >> 1)), 0, 0.14, "triangle", 0.16);
  },
  piedra(cadena: number, dura = false) {
    golpe(0, 0.09, dura ? 520 : 1150, 0.3, 0.8);
    golpe(0.03, 0.12, 2600, 0.07, 0.6);
    nota(392 * grado(Math.min(14, cadena)), 0, 0.22, "triangle", 0.17);
  },
  grieta: () => (golpe(0, 0.07, 760, 0.26), nota(174, 0, 0.09, "triangle", 0.14)),
  hondo: () => (golpe(0, 0.12, 210, 0.42, 0.8), nota(82, 0, 0.18, "sine", 0.3, 60)),
  metal: () => (nota(1244, 0, 0.3, "sine", 0.09), nota(1864, 0, 0.18, "sine", 0.05), golpe(0, 0.03, 3200, 0.1)),
  cuidado: () => [587, 523].forEach((f, i) => nota(f, i * 0.1, 0.16, "square", 0.07)),
  pena: () => [440, 392, 311].forEach((f, i) => nota(f, i * 0.16, 0.34, "triangle", 0.16)),
  regalo: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.055, 0.2, "sine", 0.15)),
  gong: () => (nota(233, 0, 0.9, "sine", 0.22), nota(351, 0, 0.7, "sine", 0.1), golpe(0, 0.05, 900, 0.18)),
  sale: () => (nota(294, 0, 0.12, "triangle", 0.16, 588), golpe(0, 0.05, 1500, 0.1)),
  cae: () => (nota(330, 0, 0.6, "triangle", 0.2, 82), golpe(0.42, 0.16, 190, 0.35)),
  bocina: (dur = 1.5) => bocina(0, dur, 233, 0.16),
  /** Una de las siete del final: cada una entra un poco más arriba. */
  bocinita: (n: number) => bocina(0, 0.9, [175, 196, 208, 233, 262, 294, 311][Math.min(6, Math.max(0, n - 1))], 0.1),
  /** El grito de Josué 6:20: las siete bocinas, la multitud y el muro que se viene abajo. */
  grito() {
    [0, 0.06, 0.13].forEach((x, i) => bocina(x, 1.7, [233, 175, 262][i], 0.12));
    barre(0.25, 2.1, 500, 1100, 0.34, 0.9);
    barre(0.55, 2.4, 260, 70, 0.75, 0.6);
    nota(55, 0.5, 1.6, "sine", 0.35, 34);
  },
  derrumbe: () => (barre(0, 1.9, 420, 80, 0.6, 0.6), nota(62, 0, 1.2, "sine", 0.3, 38)),
  // ---- el pinball: la paleta, los rebotadores de bronce, el tirador, el agua
  paleta: () => (golpe(0, 0.028, 1500, 0.17), golpe(0.004, 0.05, 240, 0.2)),
  liga: () => (golpe(0, 0.03, 1900, 0.15), nota(147, 0, 0.1, "triangle", 0.2, 98)),
  /** Una campana de bronce; el arpa, en cambio, puntea sus cuerdas. */
  tope(n: number, arpa = false) {
    const f = 392 * grado(Math.min(14, n));
    if (arpa) return [1, 1.5, 2].forEach((x, i) => nota(f * x, i * 0.035, 0.5, "triangle", 0.12));
    nota(f, 0, 0.42, "sine", 0.17);
    nota(f * 2.76, 0, 0.2, "sine", 0.06);
    golpe(0, 0.04, 900, 0.2);
  },
  arma: (n: number) => (nota(330 * grado(n), 0, 0.5, "sine", 0.13), nota(330 * grado(n) * 2.41, 0, 0.3, "sine", 0.07), golpe(0, 0.06, 2300, 0.2)),
  /** Fruta que se corta: una nota por cada una, subiendo, como quien pasa la mano por el arpa. */
  fruta(n: number) {
    golpe(0, 0.05, 1700, 0.16);
    for (let i = 0; i < Math.min(12, n); i++) nota(392 * grado(i), i * 0.042, 0.3, "triangle", 0.14);
  },
  /** La piedra en la frente: seco y hondo a la vez. */
  frente: () => (golpe(0, 0.05, 1500, 0.42), golpe(0.01, 0.13, 430, 0.4), nota(659, 0, 0.3, "triangle", 0.2, 311), nota(1976, 0, 0.24, "sine", 0.06)),
  /** Algo grande que se viene abajo de lo alto. */
  silba: () => nota(988, 0, 0.42, "sine", 0.13, 247),
  /** Una pieza de bronce que rebota en el mármol. */
  pieza: (f = 4) => (nota(1480, 0, 0.16, "sine", Math.min(0.1, f * 0.016)), nota(2217, 0, 0.1, "sine", 0.03), golpe(0, 0.03, 2600, Math.min(0.14, f * 0.022))),
  /** La piedra que casi se pierde y vuelve: un suspiro que sube. */
  alivio: () => (barre(0, 0.5, 600, 1900, 0.1, 1.6), [440, 554, 659, 880].forEach((f, i) => nota(f, 0.04 + i * 0.075, i === 3 ? 0.5 : 0.18, "sine", 0.15))),
  luz: (n: number) => nota(784 * grado(n), 0, 0.12, "sine", 0.09),
  resorte: (c: number) => (golpe(0, 0.07, 340, 0.22 + c * 0.2), nota(110, 0, 0.16, "triangle", 0.16, 220 + c * 200), barre(0.03, 0.4, 700, 2600, 0.05 + c * 0.08)),
  zumba: () => barre(0, 0.42, 500, 1700, 0.13, 2.4),
  agua() {
    barre(0, 1.1, 900, 2400, 0.16, 1.4);
    [523, 659, 587, 784, 659, 880].forEach((f, i) => nota(f, 0.05 + i * 0.09, 0.16, "sine", 0.06, f * 1.12));
  },
  /** Alguien se une: cada uno, una nota más arriba. Los animales llevan su cencerro. */
  junta(n: number, animal = false) {
    nota(330 * grado(n % 11), 0, 0.26, "triangle", 0.17);
    if (animal) nota(1175, 0.02, 0.22, "square", 0.022), nota(1566, 0.02, 0.16, "sine", 0.05);
  },
  chapoteo: (f = 1) => (barre(0, 0.36, 2200, 480, 0.24 * f, 0.6), golpe(0, 0.08, 520, 0.2 * f)),
  fuego: () => (barre(0, 1.3, 180, 1500, 0.4, 0.7), nota(98, 0, 1, "sine", 0.24, 147), [523, 659, 784].forEach((f, i) => nota(f, 0.12 + i * 0.09, 0.5, "triangle", 0.12))),
  pandero: () => [0, 0.14, 0.21, 0.28, 0.42].forEach((d, i) => (golpe(d, 0.05, 6800, 0.13), golpe(d, 0.09, i % 2 ? 420 : 300, 0.22))),
  viento: () => (barre(0, 1.5, 320, 1500, 0.26, 1.6), barre(0.3, 1.6, 700, 2300, 0.12, 2.4)),
  /** La gente que celebra en la orilla. */
  gente: (f = 1) => [0, 0.22, 0.55].forEach((d, i) => (barre(d, 1.7, 520 + i * 170, 1050 + i * 220, 0.46 * f, 0.9), barre(d + 0.05, 1.3, 1500 + i * 260, 2300, 0.16 * f, 1.2))),
  /** Las riendas que chasquean y los caballos que se sueltan (a pie, solo el aire). */
  arre: (pie = false) => (pie || [0, 0.07].forEach((d, i) => golpe(d, 0.04, 2700 - i * 700, 0.4)), barre(0.02, 0.8, 360, 1500, 0.5, 1.1), nota(196, 0.02, 0.36, "triangle", 0.2, 392)),
  /** Las ruedas que se van de lado en la tierra. */
  patinazo: (f = 1) => (barre(0, 0.95, 1500, 420, 0.5 * f, 0.8), barre(0.04, 0.7, 260, 110, 0.7 * f, 0.7)),
  /** Los carros: ruedas y cascos que vienen de lejos. */
  carros: () => (barre(0, 1.3, 90, 160, 0.5, 0.8), Array.from({ length: 9 }, (_, i) => golpe(i * 0.13 + (i % 3) * 0.02, 0.06, 190, 0.2 + i * 0.02))),
  triunfo: () => [392, 523, 659, 784, 1047].forEach((f, i) => (nota(f, i * 0.12, i === 4 ? 0.9 : 0.24, "triangle", 0.2), nota(f / 2, i * 0.12, 0.26, "sawtooth", 0.035))),
  cuenta: (n: number) => nota(n ? 440 : 880, 0, n ? 0.12 : 0.3, "triangle", 0.18),
};

/** El rumor del agua a los dos lados: ruido grave que va y viene. Devuelve cómo pararlo. */
export function rumor(vol = 0.1): () => void {
  const c = audio(), m = salida();
  if (!c || !m || sonidoMesaApagado()) return () => {};
  const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  let a = 0;
  for (let i = 0; i < n; i++) d[i] = (a = a * 0.985 + (Math.random() * 2 - 1) * 0.12) * Math.min(1, i / 4000, (n - i) / 4000);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), h = c.createGain();
  s.buffer = b;
  s.loop = true;
  f.type = "lowpass";
  f.frequency.value = 900;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.8);
  o.frequency.value = 0.23;
  h.gain.value = 380;
  o.connect(h).connect(f.frequency);
  s.connect(f).connect(g).connect(m);
  s.start();
  o.start();
  return () => {
    g.gain.cancelScheduledValues(c.currentTime);
    g.gain.setTargetAtTime(0.0001, c.currentTime, 0.12);
    s.stop(c.currentTime + 0.6);
    o.stop(c.currentTime + 0.6);
  };
}

/**
 * Los cascos y las ruedas de una carrera. Cada casco cae con su pata (`fase`, en zancadas), y las ruedas ronronean más agudo mientras
 * más rápido van; cuando están por patinar (`roza`, de 0 a 1) raspan la tierra: es la señal de soltar. A pie, solo los pasos.
 */
export function marcha(): { va: (fase: number, v: number, pie: boolean, mojado: boolean, roza: number) => void; para: () => void } {
  const c = audio(), m = salida();
  if (!c || !m) return { va: () => {}, para: () => {} };
  // tres cascos distintos, hechos una vez: luego solo se repiten
  const cascos = [0, 1, 2].map((k) => {
    const n = Math.floor(c.sampleRate * 0.11), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    let a = 0;
    for (let i = 0; i < n; i++) {
      const s = i / c.sampleRate;
      a += (Math.random() * 2 - 1 - a) * 0.34;
      d[i] = a * Math.exp(-s * 62) * 1.3 + Math.sin(6.2832 * (132 + k * 17) * s * (1 - s * 2.4)) * Math.exp(-s * 46) * 0.75;
    }
    return b;
  });
  const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  // las ruedas: ruido con el golpeteo de los rayos
  for (let i = 0, a = 0; i < n; i++) d[i] = (a += (Math.random() * 2 - 1 - a) * 0.2) * (0.62 + 0.38 * Math.sin((i / n) * 6.2832 * 22)) * 1.7;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b;
  s.loop = true;
  f.type = "bandpass";
  f.Q.value = 0.7;
  g.gain.value = 0;
  s.connect(f).connect(g).connect(m);
  s.start();
  // en qué parte de la zancada cae cada casco, y qué tan fuerte: el galope va de a cuatro, y el otro caballo apenas detrás
  const CAE = [[0, 1], [0.1, 0.8], [0.28, 0.95], [0.4, 0.7], [0.14, 0.6], [0.44, 0.55]], PASOS = [[0, 1], [0.5, 0.9]];
  let antes = -1;
  return {
    va(fase, v, pie, mojado, roza) {
      const t = c.currentTime;
      g.gain.setTargetAtTime(pie ? 0 : Math.min(0.1, v * 0.011) + roza * 0.14, t, 0.08);
      f.frequency.setTargetAtTime(110 + v * 42 + roza * 900, t, 0.1);
      s.playbackRate.setTargetAtTime(0.35 + v * 0.1, t, 0.1);
      if (antes >= 0 && fase > antes && fase - antes < 0.5 && v > 0.4)
        for (const [en, vol] of pie ? PASOS : CAE) {
          if (Math.floor(fase - en) === Math.floor(antes - en)) continue;
          const q = c.createBufferSource(), h = c.createGain();
          q.buffer = cascos[Math.floor(Math.random() * 3)];
          q.playbackRate.value = (pie ? 1.5 : 1) * (mojado ? 0.8 : 1) * (0.86 + Math.random() * 0.3);
          h.gain.value = vol * (pie ? 0.12 : 0.09 + Math.min(0.08, v * 0.01));
          q.connect(h).connect(m);
          q.start();
        }
      antes = fase;
    },
    para() {
      g.gain.setTargetAtTime(0, c.currentTime, 0.05);
      s.stop(c.currentTime + 0.4);
    },
  };
}

/** La música de fondo, bajita y en vuelta. Devuelve cómo pararla. */
export function musica(nombre: string, vol = 0.3): () => void {
  let a: HTMLAudioElement | null = null, g: GainNode | null = null, viva = true;
  const pon = () => {
    if (!viva) return;
    if (sonidoMesaApagado()) return void a?.pause();
    const c = audio(), m = salida();
    if (!c || !m) return;
    if (!a) {
      a = new Audio(`/musica/${nombre}.m4a`);
      a.loop = true;
      g = c.createGain();
      g.gain.value = vol;
      c.createMediaElementSource(a).connect(g).connect(m);
    }
    void a.play().catch(() => null);
  };
  pon();
  const calla = oirSonidoMesa(pon), ve = () => (document.hidden ? a?.pause() : pon());
  document.addEventListener("visibilitychange", ve);
  return () => {
    viva = false;
    calla();
    document.removeEventListener("visibilitychange", ve);
    a?.pause();
    g?.disconnect();
    if (a) a.src = "";
  };
}
