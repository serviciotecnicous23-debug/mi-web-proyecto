// Los sonidos del motor de prácticas: tonos cortos hechos con el navegador (sin archivos que descargar) y una
// vibración suave en el teléfono. Se apagan con un toque y la elección se recuerda en este equipo.
// (6-dic) Más vivos: el acierto sube de tono con la racha, las rachas tienen su arpegio, cada estrella suena al
// encenderse y la práctica empieza con un soplo que enciende el fuego.
// (6-dic, tarde) La nota cuenta con su tic y aterriza con un golpe; las cajas se abren con madera y campanita; la
// última actividad se anuncia; las tarjetas del repaso se voltean con un roce; subir de nivel tiene su fanfarria; el
// micrófono del dictado suena al abrirse y al cerrarse.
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

/** Si ya tocó la página: antes de eso el navegador no deja sonar ni vibrar (y lo anota como error en la consola). */
function yaToco(): boolean {
  if (typeof navigator === "undefined") return false;
  const activo = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return activo ? activo.hasBeenActive : true;
}

function contexto(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx && !yaToco()) return null;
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
  if (!yaToco()) return;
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

/** El tic del número de la nota mientras cuenta (sube de tono a medida que se acerca a la nota). */
export function sonarTic(fraccion: number) {
  if (!sonidoActivo()) return;
  tono(520 + 780 * Math.max(0, Math.min(1, fraccion)), 0, 0.035, "square", 0.012);
}

/** La nota que aterriza: un golpe grave y, si dominó, un brillo que sube. */
export function sonarAterriza(domina: boolean) {
  if (!sonidoActivo()) return;
  tono(98, 0, 0.22, "sine", 0.1);
  tono(196, 0, 0.12, "triangle", 0.04);
  if (domina) {
    soplo(0.02, 0.32, 0.03);
    tono(1568, 0.05, 0.3, "sine", 0.025);
  }
  vibrar(domina ? [24, 40, 18] : 18);
}

/** Abrir una caja: un golpe de madera, el aire que sale y una campanita que brilla. */
export function sonarCaja() {
  if (!sonidoActivo()) return;
  tono(150, 0, 0.08, "square", 0.035);
  soplo(0.03, 0.24, 0.035);
  [1047, 1319, 1568].forEach((f, i) => tono(f, 0.12 + i * 0.06, 0.24, "sine", 0.04));
  vibrar([14, 30, 10]);
}

/** La última actividad: un soplo largo y dos notas que anuncian el final. */
export function sonarUltima() {
  if (!sonidoActivo()) return;
  soplo(0, 0.55, 0.04);
  tono(587, 0.1, 0.18, "triangle", 0.05);
  tono(880, 0.24, 0.34, "triangle", 0.055);
  vibrar([16, 40, 24]);
}

/** Voltear una tarjeta del repaso: un roce corto y una nota suave. */
export function sonarVoltear() {
  if (!sonidoActivo()) return;
  soplo(0, 0.13, 0.028);
  tono(880, 0.07, 0.09, "triangle", 0.022);
  vibrar(8);
}

/** Subir de nivel: tres notas que suben, un acorde que brilla y el fuego que se aviva. */
export function sonarNivel() {
  if (!sonidoActivo()) return;
  soplo(0, 0.5, 0.05);
  [523, 659, 784].forEach((f, i) => tono(f, 0.1 + i * 0.1, 0.16, "triangle", 0.06));
  [1047, 1319, 1568, 2093].forEach((f) => tono(f, 0.42, 0.75, "sine", 0.032));
  vibrar([20, 60, 20, 60, 40, 80, 60]);
}

/** Lo nuevo del personaje que llega: un soplo que sube y una nota que queda en el aire. */
export function sonarLlega() {
  if (!sonidoActivo()) return;
  soplo(0, 0.6, 0.035);
  [392, 523, 659].forEach((f, i) => tono(f, 0.08 + i * 0.12, 0.3, "sine", 0.03));
  vibrar(10);
}

/** Se lo pone: un golpe suave y un acorde que brilla más cuanto más rara es la prenda (1 a 4). */
export function sonarPuesta(rareza: number) {
  if (!sonidoActivo()) return;
  tono(196, 0, 0.12, "triangle", 0.05);
  soplo(0, 0.3, 0.04);
  const acorde = [784, 988, 1175, 1568, 1976].slice(0, 2 + Math.max(1, Math.min(4, rareza)));
  acorde.forEach((f, i) => tono(f, 0.06 + i * 0.05, 0.7, "sine", 0.03));
  vibrar(rareza >= 3 ? [20, 50, 20, 50, 40] : [18, 40, 18]);
}

/** El micrófono del dictado: dos notas que suben al abrirse y bajan al cerrarse. */
export function sonarMicro(abre: boolean) {
  if (!sonidoActivo()) return;
  tono(abre ? 740 : 587, 0, 0.07, "sine", 0.04);
  tono(abre ? 988 : 440, 0.06, 0.09, "sine", 0.035);
}
