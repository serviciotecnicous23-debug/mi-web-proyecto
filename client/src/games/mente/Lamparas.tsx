/** Diez lámparas: la palabra, letra por letra, antes de que se apaguen. Las reglas están en shared/mente/lamparas.ts. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BookOpen } from "lucide-react";
import { lenguaDeOpciones } from "@shared/mente/base";
import { LAMPARAS, type EstadoLamparas } from "@shared/mente/lamparas";
import { t, tf } from "@/idioma/contexto";
import { ORO, brasas, chispas, hojas } from "@/games/chispa";
import { pum, son, useLuego, vuelaFicha } from "./letras1-comun";
import { Teclado, quieto, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-letras1.css";

export const motor = LAMPARAS;
const ARTE = "/arte-juegos/v1/";

export default function Lamparas({ e, inicio, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoLamparas>) {
  const fila = useRef<HTMLDivElement>(null), letras = useRef<HTMLDivElement>(null);
  /** La palabra recién terminada se queda un momento a la vista antes de pasar a la que sigue. */
  const [vista, setVista] = useState<number | null>(null);
  const acabo = e.fin !== null, k = Math.min(vista ?? e.k, e.palabras.length - 1), p = e.palabras[k], parada = quieta || vista !== null;
  const dichas = vista === null ? e.dichas : "";
  const noche = useRef<HTMLDivElement>(null), puesta = useRef(0), luego = useLuego();
  /** Todas las palabras adivinadas: se abre la puerta. Si se apagaron todas, la palabra se dice despacio. */
  const gano = e.fin === 1, perdio = acabo && !gano;
  useEffect(() => {
    if (vista === null || acabo) return;
    const x = setTimeout(() => setVista(null), quieto() ? 900 : 2300);
    return () => clearTimeout(x);
  }, [vista, acabo]);

  const lampara = (i: number) => fila.current?.children[i];
  const ranura = (i: number) => letras.current?.children[i];
  /** Todas las llamas encendidas crecen de golpe. */
  const crecen = (tarda: number) => {
    if (!quieto()) fila.current?.querySelectorAll("span[data-si] .mn-fuego").forEach((x, i) => x.animate([{ scale: "1" }, { scale: "1.25 1.6", offset: 0.25 }, { scale: "1.2 1.45", offset: 0.5 }, { scale: "1" }], { duration: 460, delay: tarda + i * 25 }));
  };
  /** La letra sale de su tecla, cae tallada en cada uno de sus lugares y levanta polvo. */
  const talla = (l: string, palabra: string) => {
    const tecla = [...(noche.current?.querySelectorAll(".mn-teclado button") ?? [])].find((x) => x.textContent === l)?.getBoundingClientRect();
    [...palabra].flatMap((x, i) => (x === l ? [i] : [])).forEach((i, k) => {
      const tarda = k * 80;
      luego(0, () => vuelaFicha(l, "mn-l1-talla", tecla, ranura(i)?.getBoundingClientRect(), { ms: 340, tarda, arco: 70, giro: k % 2 ? -12 : 12 }));
      luego(quieto() ? 0 : tarda + 340, () => {
        son.talla(k);
        const x = ranura(i), r = x?.getBoundingClientRect();
        pum(x, 1.18, 260);
        if (r) (chispas(r.left + r.width / 2, r.bottom - 4, { n: 8, fuerza: 0.5, arriba: 0.1, colores: ["#f3e3c0", "#c9ab7b", "#fff6e0"] }));
      });
    });
    crecen(360);
  };
  /** Un soplo de viento cruza el patio, se lleva la letra que no era y apaga una lámpara. */
  const sopla = (l: string, cual: number) => {
    son.viento();
    const x = lampara(cual), r = x?.getBoundingClientRect(), caja = letras.current?.getBoundingClientRect();
    if (quieto() || !x || !r || !caja) return;
    x.querySelector(".mn-fuego")?.animate([
      { opacity: 1, scale: "1", transform: "none" },
      { opacity: 1, scale: "1.3 .9", transform: "skewX(-38deg) translateX(6px)", offset: 0.2 },
      { opacity: 1, scale: ".9 1.2", transform: "skewX(-14deg)", offset: 0.35 },
      { opacity: 1, scale: "1.5 .6", transform: "skewX(-55deg) translateX(12px)", offset: 0.62 },
      { opacity: 0.8, scale: ".7 .5", transform: "skewX(-40deg) translateX(20px)", offset: 0.8 },
      { opacity: 0, scale: ".2", transform: "skewX(-20deg) translateX(30px)" },
    ], { duration: 620, delay: 120, fill: "backwards" });
    x.animate([{ rotate: "0deg" }, { rotate: "9deg" }, { rotate: "-5deg" }, { rotate: "2deg" }, { rotate: "0deg" }], { duration: 480, delay: 260 });
    const capa = noche.current!;
    for (let i = 0; i < 6; i++) {
      const v = document.createElement("i");
      v.className = "mn-l1-viento";
      v.setAttribute("aria-hidden", "true");
      v.style.top = `${r.top + r.height * 0.15 + ((i * 37) % 60) - 22}px`;
      v.style.width = `${90 + ((i * 53) % 80)}px`;
      capa.append(v);
      v.animate([{ translate: "-180px 0", opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { translate: `${innerWidth + 60}px ${(i % 3) * 9 - 9}px`, opacity: 0 }], { duration: 520, delay: i * 45, fill: "both", easing: "cubic-bezier(.3,.2,.7,1)" }).onfinish = () => v.remove();
    }
    hojas(r.left - 60, r.top + r.height / 2, { n: 5, ancho: 60, fuerza: 1.3, colores: ["#8f9a66", "#b7a57a", "#6f7c52"] });
    // la letra que no era aparece, tiembla y el viento se la lleva
    const w = 46, y = caja.top - 4, en = new DOMRect(caja.left + caja.width / 2 - w / 2, y, w, 52);
    vuelaFicha(l, "mn-l1-no", en, new DOMRect(en.left, en.top - 8, w, 52), { ms: 420, arco: 14 });
    luego(420, () => vuelaFicha(l, "mn-l1-no", new DOMRect(en.left, en.top - 8, w, 52), new DOMRect(innerWidth + 20, y - 90, w, 52), { ms: 520, arco: 30, giro: 420 }));
    // el patio se queda un poco más oscuro, con un parpadeo
    capa.querySelector(".mn-l1-oscuro")?.animate([{ background: "#04020acc" }, { background: "#04020acc", offset: 0.3 }, {}], { duration: 700, delay: 280 });
  };
  const tras = (antes: { k: number; lamparas: number; puntos: number }, l: string) => {
    const gana = e.puntos - antes.puntos, palabra = e.palabras[antes.k].w, limpia = e.palabras[antes.k].l;
    if (e.k > antes.k) {
      puesta.current = performance.now();
      setVista(antes.k);
      talla(l, limpia);
      luego(420, () => suena.bien(e.hilo));
      di(tf("La palabra era {0}", palabra));
      luego(520, () => vuela(`+${gana}`, letras.current, e.hilo > 1 ? "mn-mucho" : ""));
      // una brasa viaja de la palabra a la lámpara que se vuelve a encender
      if (e.lamparas > antes.lamparas) {
        const nueva = e.lamparas - 1, x = lampara(nueva);
        x?.querySelector(".mn-fuego")?.animate([{ opacity: 0, scale: ".2" }, { opacity: 0, scale: ".2" }], { duration: 1500 });
        /** Una cajita de 26 px en medio de algo, a `baja` de su orilla de arriba. */
        const en = (r: DOMRect | undefined, baja: number) => r && new DOMRect(r.left + r.width / 2 - 13, r.top + baja, 26, 26);
        luego(780, () => vuelaFicha("", "mn-l1-brasa", en(letras.current?.getBoundingClientRect(), 0), en(x?.getBoundingClientRect(), 16), { ms: 640, arco: 60 }));
        luego(quieto() ? 0 : 1420, () => {
          son.llama();
          x?.querySelector(".mn-fuego")?.getAnimations().forEach((a) => a.effect?.getTiming().duration === 1500 && a.cancel());
          if (!quieto()) x?.querySelector(".mn-fuego")?.animate([{ scale: ".3" }, { scale: "1.5 2", offset: 0.35 }, { scale: "1.3 1.7", offset: 0.6 }, { scale: "1" }], { duration: 600 });
          const r = x?.getBoundingClientRect();
          if (r) brasas(r.left + r.width / 2, r.top + r.height * 0.4, { n: 14, ancho: 24, colores: ORO });
        });
      }
    } else if (e.lamparas < antes.lamparas) {
      sopla(l, e.lamparas);
      luego(500, () => (suena.apaga(), vuela(t("Se apagó una"), lampara(e.lamparas))));
      di(tf("Esa letra no está. Quedan {0} lámparas", e.lamparas));
    } else {
      talla(l, limpia);
      if (gana > 0) vuela(`+${gana}`, letras.current);
    }
  };
  // el final: las llamas suben y la puerta se abre, o la palabra se va diciendo con las brasas
  useEffect(() => {
    if (!acabo || quieto()) return;
    if (gano) {
      luego(900, () => {
        fila.current?.querySelectorAll("span[data-si]").forEach((x, i) => luego(i * 75, () => {
          son.voltea(i);
          const r = x.getBoundingClientRect();
          brasas(r.left + r.width / 2, r.top + r.height * 0.3, { n: 6, ancho: 20, fuerza: 1.5 });
        }));
      });
      luego(1700, son.puerta);
      luego(2300, () => {
        const r = noche.current?.querySelector(".mn-l1-puerta")?.getBoundingClientRect();
        if (r) (chispas(r.left + r.width / 2, r.top + r.height * 0.4, { n: 40, fuerza: 1.5 }), hojas(r.left + r.width / 2, r.top + 30, { n: 22, ancho: r.width, colores: ["#fff1c2", "#ffd66b", "#f7a8b8", "#ffffff"] }));
      });
    } else e.palabras[k] && [...e.palabras[k].l].forEach((_, i) => luego(900 + i * 260, () => son.talla(i % 5)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e.fin]);
  const dice = (l: string) => {
    if (parada || e.dichas.includes(l)) return;
    const antes = { k: e.k, lamparas: e.lamparas, puntos: e.puntos };
    if (juega({ l })) tras(antes, l);
  };
  useEffect(() => {
    ponPista(vista === null && !acabo ? () => {
      const antes = { k: e.k, lamparas: e.lamparas, puntos: e.puntos };
      // la letra que da la pista es la primera que faltaba
      const l = [...e.palabras[e.k].l].find((x) => !e.dichas.includes(x))!;
      if (juega({ p: 1 })) (suena.ayuda(), tras(antes, l));
    } : null);
  });
  useTeclas(parada, { letra: dice });
  return (
    <div className="mn-noche" ref={noche} data-fin={e.fin ?? undefined} style={{ "--oscuro": Math.max(0, 10 - e.lamparas) / 10 } as CSSProperties} onPointerDown={() => vista !== null && !acabo && performance.now() - puesta.current > 700 && setVista(null)}>
      <i className="mn-l1-oscuro" aria-hidden="true" />
      <div className="mn-lamparas" ref={fila} role="img" aria-label={tf("{0} lámparas encendidas de 10", e.lamparas)}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} data-si={i < e.lamparas || undefined} style={{ "--d": `${(i * 137) % 900}ms`, "--i": i } as CSSProperties}>
            <img className="mn-fuego" src={`${ARTE}llama.webp`} alt="" /><img className="mn-humo" src={`${ARTE}humo.webp`} alt="" /><img src={`${ARTE}lampara.webp`} alt="" />
          </span>
        ))}
      </div>
      <div className="mn-puerta">
        <ol className="mn-cuenta" aria-label={tf("Palabra {0} de {1}", k + 1, e.palabras.length)}>{e.palabras.map((x, i) => <li key={i} data-si={x.hecha || undefined} data-va={i === k || undefined} />)}</ol>
        {perdio && <p className="mn-l1-era">{t("Era…")}</p>}
        <p className="mn-carta" data-no-traducir>{p.pista}{(p.hecha || (acabo && e.fin !== 1)) && <small><BookOpen aria-hidden="true" /> {p.ref}</small>}</p>
        <div className="mn-ranuras" ref={letras} style={{ "--n": p.l.length } as CSSProperties} data-hecha={p.hecha || undefined} translate="no" aria-label={p.hecha ? p.w : [...p.l].map((x) => (dichas.includes(x) ? x : "_")).join(" ")} role="img">
          {[...p.l].map((x, i) => { const si = p.hecha || dichas.includes(x); return <span key={`${k}-${i}`} data-si={si || undefined} data-falto={(acabo && !si) || undefined} style={{ "--i": i } as CSSProperties}>{si || acabo ? x : ""}</span>; })}
        </div>
      </div>
      {gano && (
        <div className="mn-l1-puerta" aria-hidden="true">
          <div className="mn-l1-arco">
            <ul data-no-traducir translate="no">{e.palabras.map((x, i) => <li key={i} style={{ "--i": i } as CSSProperties}>{x.w}</li>)}</ul>
            <i /><i />
          </div>
        </div>
      )}
      <div className="mn-abajo"><Teclado lengua={lenguaDeOpciones(inicio)} pulsa={dice} quieta={parada} como={(l) => (dichas.includes(l) ? (p.l.includes(l) ? "si" : "no") : undefined)} /></div>
    </div>
  );
}
