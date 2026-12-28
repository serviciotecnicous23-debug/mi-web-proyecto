/** Los sonidos de los juegos de palabras y mente: suaves, de madera, papel, arpa y campana (se hacen en el momento, sin archivos). */
import { audio, golpe, nota, salida, sonidoMesaApagado } from "@/games/templo/mesa/mesa-sonido";

const GRADOS = [0, 2, 4, 7, 9];
/** La escala de cinco notas: la `n` sube sin parar y siempre suena bien. */
const f = (n: number, base = 392) => base * 2 ** ((GRADOS[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
const vibra = (x: number | number[]) => {
  try {
    navigator.vibrate?.(x);
  } catch {
    /* no todos los teléfonos dejan */
  }
};
export const suena = {
  /** El dedo que pasa por una letra. */
  pasa: (n: number) => nota(f(n, 523), 0, 0.09, "sine", 0.07),
  /** Una letra que se escribe: una ficha de marfil sobre la mesa. */
  letra: () => (golpe(0, 0.035, 2100, 0.2, 2.4), nota(920, 0, 0.05, "sine", 0.05)),
  borra: () => golpe(0, 0.05, 900, 0.16, 1.4),
  /** Algo salió bien: un arpegio de arpa, más alto mientras más seguidas. */
  bien(n = 0) {
    [0, 1, 2, 4].forEach((k, i) => nota(f(Math.min(n, 8) + k), i * 0.055, 0.42, "triangle", 0.15));
    vibra(14);
  },
  /** No era: dos golpes de madera, sin regaño. */
  no: () => (golpe(0, 0.07, 420, 0.24), golpe(0.1, 0.09, 330, 0.24), vibra([18, 40, 18])),
  toca: () => golpe(0, 0.03, 1500, 0.15, 2),
  ayuda: () => [0, 2, 4].forEach((k, i) => nota(f(k, 659), i * 0.08, 0.3, "sine", 0.1)),
  papel: () => golpe(0, 0.16, 3600, 0.13, 0.7),
  piedra: () => (golpe(0, 0.08, 700, 0.34, 1), nota(140, 0, 0.09, "sine", 0.22, 80)),
  agua: () => (golpe(0, 0.22, 1200, 0.16, 0.8), nota(420, 0.02, 0.16, "sine", 0.08, 860)),
  /** Una lámpara que se apaga, y otra que se enciende. */
  apaga: () => (golpe(0, 0.3, 1700, 0.2, 0.5), nota(330, 0.02, 0.4, "sine", 0.1, 150), vibra(30)),
  enciende: () => (golpe(0, 0.18, 2600, 0.12, 0.6), nota(520, 0.03, 0.35, "sine", 0.1, 1040)),
  /** Las letras que sobran, al encenderse de una en una. */
  luz: (n: number) => nota(f(n % 11, 523), 0, 0.26, "sine", 0.05),
  gana: () => [0, 2, 4, 5, 7, 9].forEach((k, i) => (nota(f(k), i * 0.1, i === 5 ? 1.1 : 0.34, "triangle", 0.17), nota(f(k) / 2, i * 0.1, 0.4, "sine", 0.08))),
  /** Los pasos en la tierra seca, y en el agua del vado. */
  paso: (agua = false) => golpe(0, agua ? 0.12 : 0.055, agua ? 1100 : 720 + Math.random() * 260, agua ? 0.12 : 0.09, agua ? 0.8 : 0.7),
  /** El cayado contra las piedras. */
  vara: () => ([0, 0.16, 0.3].forEach((t, i) => (golpe(t, 0.07, 620 + i * 90, 0.42, 1.6), nota(190 + i * 24, t, 0.1, "triangle", 0.2))), vibra([22, 60, 22])),
  /** Un balido: `cerca` de 0 a 1, y de qué lado viene (−1 a 1). */
  balido(cerca = 1, lado = 0) {
    const c = audio(), m = salida();
    if (!c || !m || sonidoMesaApagado()) return;
    const o = c.createOscillator(), tiembla = c.createOscillator(), hondo = c.createGain(), g = c.createGain(), boca = c.createBiquadFilter(), eco = c.createBiquadFilter(), p = c.createStereoPanner?.(), t = c.currentTime + 0.01, tono = 330 + Math.random() * 60, dura = 0.62 + Math.random() * 0.2, vol = 0.035 + 0.16 * cerca * cerca;
    o.type = "sawtooth";
    o.frequency.setValueAtTime(tono * 0.86, t);
    o.frequency.linearRampToValueAtTime(tono, t + 0.09);
    o.frequency.linearRampToValueAtTime(tono * 0.84, t + dura);
    tiembla.frequency.value = 8.5;
    hondo.gain.value = vol * 0.55;
    boca.type = "bandpass";
    boca.frequency.setValueAtTime(700, t);
    boca.frequency.linearRampToValueAtTime(1150, t + 0.12);
    boca.Q.value = 1.6;
    eco.type = "lowpass";
    eco.frequency.value = 900 + 3200 * cerca;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol, t + dura * 0.6);
    g.gain.linearRampToValueAtTime(0, t + dura);
    tiembla.connect(hondo).connect(g.gain);
    const fin = o.connect(boca).connect(eco).connect(g);
    if (p) ((p.pan.value = Math.max(-1, Math.min(1, lado))), fin.connect(p).connect(m));
    else fin.connect(m);
    for (const x of [o, tiembla]) (x.start(t), x.stop(t + dura + 0.05));
  },
  /** Un lobo, lejos. */
  aullido: () => (nota(280, 0, 0.5, "sine", 0.1, 520), nota(520, 0.42, 1.1, "sine", 0.12, 500), nota(500, 1.4, 0.7, "sine", 0.08, 300), vibra(26)),
  /** Quien llama a sus ovejas: dos notas largas. */
  llama: () => (nota(392, 0, 0.26, "triangle", 0.2, 523), nota(523, 0.26, 0.5, "triangle", 0.18, 440)),
  pierde: () => [4, 3, 1, 0].forEach((k, i) => nota(f(k, 330), i * 0.17, 0.42, "triangle", 0.13)),
};
export { vibra };

/** Los grillos de la noche, bajito. Devuelve cómo callarlos. */
export function grillos(vol = 0.02): () => void {
  const id = setInterval(() => {
    if (document.hidden) return;
    const f0 = 3900 + Math.random() * 500, n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) nota(f0, i * 0.055, 0.035, "sine", vol * (0.5 + Math.random() * 0.5));
  }, 720);
  return () => clearInterval(id);
}
