// Los sonidos del motor de prácticas: tonos cortos hechos con el navegador (sin archivos que descargar) y una
// vibración suave en el teléfono. Se apagan con un toque y la elección se recuerda en este equipo.
// (6-dic) Más vivos: el acierto sube de tono con la racha, las rachas tienen su arpegio, cada estrella suena al
// encenderse y la práctica empieza con un soplo que enciende el fuego.
const CLAVE = "practicas:sonido";
let ctx: AudioContext | null = null;

export function sonidoActivo(): boolean {
  try {
    return localStorage.getItem(CLAVE) !== "no";
  } catch {
    return true;
  }
}

export function cambiarSonido(activo: boolean) {
  try {
    localStorage.setItem(CLAVE, activo ? "si" : "no");
  } catch {
    // sin almacenamiento: queda como estaba
  }
}

function contexto(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const C = window.AudioContext || (window as any).webkitAudioContext;
  if (!C) return null;
  if (!ctx) ctx = new C();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tono(frecuencia: number, desde: number, dura: number, tipo: OscillatorType = "sine", volumen = 0.08) {
  const c = contexto();
  if (!c) return;
  const t = c.currentTime + desde;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(frecuencia, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dura + 0.02);
}

/** Un soplo (ruido que sube de grave a agudo): el fuego que se enciende. */
function soplo(desde: number, dura: number, volumen = 0.05) {
  const c = contexto();
  if (!c) return;
  const t = c.currentTime + desde;
  const largo = Math.max(1, Math.floor(c.sampleRate * dura));
  const buf = c.createBuffer(1, largo, c.sampleRate);
  const datos = buf.getChannelData(0);
  for (let i = 0; i < largo; i++) datos[i] = Math.random() * 2 - 1;
  const fuente = c.createBufferSource();
  fuente.buffer = buf;
  const filtro = c.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.Q.value = 1.1;
  filtro.frequency.setValueAtTime(280, t);
  filtro.frequency.exponentialRampToValueAtTime(2600, t + dura);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen, t + dura * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  fuente.connect(filtro).connect(g).connect(c.destination);
  fuente.start(t);
  fuente.stop(t + dura + 0.02);
}

function vibrar(patron: number | number[]) {
  try {
    navigator.vibrate?.(patron);
  } catch {
    // no todos los teléfonos vibran
  }
}

/** Respuesta correcta: dos notas que suben; con cada acierto seguido, un poco más agudas, y desde 3 con una chispa. */
export function sonarBien(seguidas = 1) {
  if (!sonidoActivo()) return;
  const k = Math.pow(2, Math.min(Math.max(0, seguidas - 1), 7) / 12);
  tono(660 * k, 0, 0.12);
  tono(990 * k, 0.09, 0.18);
  if (seguidas >= 3) tono(1980 * k, 0.17, 0.12, "triangle", 0.025);
  vibrar(18);
}

/** A medias: una nota suave. */
export function sonarMedio() {
  if (!sonidoActivo()) return;
  tono(560, 0, 0.16, "triangle", 0.07);
  vibrar(14);
}

/** Respuesta equivocada: una nota grave y corta (sin castigo, solo aviso). */
export function sonarMal() {
  if (!sonidoActivo()) return;
  tono(200, 0, 0.18, "triangle", 0.09);
  vibrar([22, 40, 22]);
}

/** Una racha (3, 5, 10 seguidas): un arpegio que sube, más alto cuanto más larga. */
export function sonarRacha(seguidas: number) {
  if (!sonidoActivo()) return;
  const base = seguidas >= 10 ? 784 : seguidas >= 5 ? 659 : 523;
  [1, 1.26, 1.5, 2].forEach((m, i) => tono(base * m, 0.2 + i * 0.07, 0.22, "triangle", 0.045));
  vibrar([12, 50, 12, 50, 24]);
}

/** Empezar: un soplo que enciende el fuego y dos notas. */
export function sonarInicio() {
  if (!sonidoActivo()) return;
  soplo(0, 0.4, 0.045);
  tono(392, 0.16, 0.28, "triangle", 0.045);
  tono(587, 0.26, 0.34, "sine", 0.05);
}

/** Un toque del conteo 3, 2, 1 (el último, más alto y largo). */
export function sonarCuenta(ultimo: boolean) {
  if (!sonidoActivo()) return;
  tono(ultimo ? 880 : 523, 0, ultimo ? 0.32 : 0.1, "triangle", ultimo ? 0.06 : 0.045);
  vibrar(ultimo ? 24 : 10);
}

/** Cada estrella del resultado, al encenderse: una campanita que sube. */
export function sonarEstrella(i: number) {
  if (!sonidoActivo()) return;
  const f = [784, 988, 1175][Math.min(2, Math.max(0, i))];
  tono(f, 0, 0.26, "sine", 0.065);
  tono(f * 2, 0.02, 0.2, "triangle", 0.022);
  vibrar(12);
}

/** El final de una práctica: un acorde que se arma nota por nota (más completo cuanto mejor salió). */
export function sonarFinal(estrellas: number) {
  if (!sonidoActivo()) return;
  const notas = [523, 659, 784, 1047].slice(0, Math.max(2, estrellas + 1));
  notas.forEach((f, i) => tono(f, i * 0.11, 0.36, "sine", 0.065));
  if (estrellas >= 3) soplo(0.42, 0.5, 0.03);
  vibrar([16, 60, 16, 60, 30]);
}
