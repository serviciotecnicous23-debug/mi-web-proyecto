/**
 * La cortina de «¿Quién soy?»: dos paños de tela dibujados fila por fila sobre un lienzo. Arriba cuelgan del riel y responden pronto;
 * abajo pesan y llegan tarde, así que se mecen. Al abrirse se fruncen y los pliegues se hondan. Solo se dibuja mientras algo se mueve
 * (y de vez en cuando, una brisa). Con «reducir movimiento» queda puesta donde toca.
 */
import { useEffect, useRef } from "react";
import { quieto } from "@/games/chispa";

const FILAS = 44;
let tela: HTMLImageElement | null = null;
/** Un resorte: dónde está y a qué velocidad va. */
type Resorte = { x: number; v: number };
const tira = (r: Resorte, a: number, k: number, d: number, s: number) => {
  r.v += ((a - r.x) * k - r.v * d) * s;
  r.x += r.v * s;
};

/** `abierta`: cuánto del medio paño se ha recogido (0 cerrada, 1 del todo). `pistas`: con cada una se mece; `golpes`: cada vez que sube, la tela se sacude. */
export function Cortina({ abierta, pistas, golpes }: { abierta: number; pistas: number; golpes: number }) {
  const lienzo = useRef<HTMLCanvasElement>(null), meta = useRef(abierta), mueve = useRef<(fuerza: number) => void>(() => {});
  meta.current = abierta;
  useEffect(() => {
    const c = lienzo.current!, g = c.getContext("2d")!, arriba: Resorte = { x: quieto() ? meta.current : 0, v: 0 }, abajo: Resorte = { ...arriba };
    let id = 0, antes = 0, t = 0, energia = quieto() ? 0 : 0.5, viva = true;
    if (!tela) ((tela = new Image()), (tela.src = "/arte-juegos/v1/mente/velo.webp"));
    const img = tela;
    const dibuja = () => {
      const W = c.width, H = c.height, medio = W / 2, u = W / (c.clientWidth || 1);
      if (!W || !img.complete || !img.naturalWidth) return;
      g.clearRect(0, 0, W, H);
      for (const lado of [0, 1]) {
        const anchos: number[] = [];
        for (let f = 0; f <= FILAS; f++) {
          const y = f / FILAS, ab = arriba.x + (abajo.x - arriba.x) * y ** 1.4;
          // recogida, la tela hace cintura como si la atara un cordón
          const cintura = 1 - Math.max(0, ab - 0.3) * 0.75 * Math.exp(-(((y - 0.62) / 0.2) ** 2));
          const onda = energia * Math.sin(y * 6.5 - t * 10 + lado * 2.4) * 15 * u * (0.25 + y);
          anchos.push(Math.max(8 * u, Math.min(medio + 4 * u, medio * (1.012 - ab) * cintura + onda)));
        }
        const x = (a: number) => (lado ? W - a : 0);
        const sw = img.naturalWidth / 2, alto = H / FILAS;
        for (let f = 0; f < FILAS; f++) {
          const a = (anchos[f] + anchos[f + 1]) / 2;
          g.drawImage(img, lado * sw, (f / FILAS) * img.naturalHeight, sw, img.naturalHeight / FILAS, x(a), f * alto, a, alto + 1);
        }
        // los pliegues: más hondos mientras más fruncida
        const fruncida = 1 - anchos[FILAS] / medio;
        for (let p = 1; p < 7; p++) {
          g.beginPath();
          for (let f = 0; f <= FILAS; f++) {
            const a = anchos[f], en = a * (p / 7) + Math.sin((f / FILAS) * 5 + p * 2 - t * 7) * (2 + energia * 9) * u;
            g.lineTo(lado ? W - en : en, f * alto);
          }
          g.lineWidth = Math.max(2 * u, (anchos[FILAS] / 7) * 0.36);
          g.strokeStyle = p % 2 ? `rgba(8,2,20,${0.16 + fruncida * 0.34 + energia * 0.14})` : `rgba(255,225,240,${0.03 + fruncida * 0.1 + energia * 0.1})`;
          g.stroke();
        }
        // el canto: su sombra hacia adentro y el ribete de oro
        const canto = (mas: number) => {
          g.beginPath();
          for (let f = 0; f <= FILAS; f++) g.lineTo(lado ? W - anchos[f] - mas : anchos[f] + mas, f * alto);
        };
        canto(7 * u);
        g.lineWidth = 13 * u;
        g.strokeStyle = "rgba(6,2,4,.34)";
        g.stroke();
        canto(-1.5 * u);
        g.lineWidth = 3.5 * u;
        g.strokeStyle = "#e9bd6a";
        g.stroke();
        g.fillStyle = "#c98f2bcc";
        g.fillRect(x(anchos[FILAS]), H - 11 * u, anchos[FILAS], 3 * u);
        for (let a = 5 * u; a < anchos[FILAS]; a += 7 * u) g.fillRect(lado ? W - a : a, H - 8 * u, 2 * u, 8 * u);
      }
    };
    const paso = (ya: number) => {
      const s = Math.min(0.033, (ya - antes) / 1000 || 0.016);
      antes = ya;
      t += s;
      tira(arriba, meta.current, 110, 13, s);
      tira(abajo, meta.current, 52, 7, s);
      energia *= Math.exp(-2.6 * s);
      dibuja();
      const quieta = energia < 0.025 && Math.abs(arriba.v) + Math.abs(abajo.v) < 0.012 && Math.abs(abajo.x - meta.current) < 0.004;
      if (quieta) energia = 0;
      id = quieta || !viva ? 0 : requestAnimationFrame(paso);
    };
    mueve.current = (fuerza) => {
      if (quieto()) {
        arriba.x = abajo.x = meta.current;
        return dibuja();
      }
      energia = Math.min(1.25, energia + fuerza);
      if (!id) ((antes = performance.now()), (id = requestAnimationFrame(paso)));
    };
    const mide = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      c.width = c.clientWidth * d;
      c.height = c.clientHeight * d;
      dibuja();
      mueve.current(0);
    };
    const o = new ResizeObserver(mide);
    o.observe(c);
    mide();
    img.addEventListener("load", mide);
    const brisa = setInterval(() => !id && !document.hidden && !quieto() && mueve.current(0.2), 4200);
    return () => {
      viva = false;
      cancelAnimationFrame(id);
      clearInterval(brisa);
      o.disconnect();
      img.removeEventListener("load", mide);
    };
  }, []);
  const primera = useRef(true);
  useEffect(() => {
    if (!primera.current) mueve.current(0.55);
    primera.current = false;
  }, [abierta, pistas]);
  useEffect(() => void (golpes && mueve.current(1.25)), [golpes]);
  return <canvas ref={lienzo} aria-hidden="true" />;
}
