/**
 * Lo que se lee y se toca alrededor del mapa de «Restaurador de calzadas» (docs/calzadas.md), y el hilo del juego: es lo mismo con el
 * mapa plano (`CalzadasPlana`) y con la mesa en 3D (`Calzadas3D`). Se juega con un dedo: brillan los lugares donde se puede trabajar y,
 * al tocar uno, la ficha de abajo dice qué se puede hacer ahí, cuánto cuesta y qué da. La ficha mide siempre lo mismo, para que el mapa
 * no brinque. Lo que pasa se cuenta en el mapa, una cosa detrás de otra (`MS_C`), y los bienes vuelan de su lugar a quien los recibe.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Box, Check, CloudRain, Droplets, FastForward, Footprints, Handshake, Houses, Landmark, Lock, Map as Mapita, MapPin, MapPinHouse, Route, Sun, TreePine, Trophy, Waypoints, Wheat, X, type LucideIcon } from "lucide-react";
import { DESIERTO, ETAPAS, FUENTE, PUEBLO, REGIONES, TERRENOS, cuanto, mapaPara, type Mapa } from "@shared/mesa/calzadas-mapa";
import { CALZADAS, CUENTA, ENCARGOS, FIESTA, MS_C, REGLAS, caminoA, cupo, etapaDe, fiestaDe, llega, loQueFalta, presencia, previa, puedeAyudar, puntosDe, quienJuega, recoge, rinde, seConstruye, type EstadoCalzadas, type EvCalzadas, type Mesa, type VistaCalzadas } from "@shared/mesa/calzadas";
import type { PantallaMesaProps } from "../templo/mesa";
import { Cara, useMiTurno } from "../templo/mesa/vida";
import { golpe, mesaSonido } from "../templo/mesa/mesa-sonido";
import { Sube } from "../Sube";
import { ORO, anillo, brasas, chispas, chispasDe, hojas, quieto, vibra } from "../chispa";
import { Nombre } from "./comun3d";
import { avanzaFoto, fotoDe, lugarDe } from "./calzadas-foto";
import { CUADROS, CUBIERTO, Calzada, Casa, CasaDeDios, FAMILIAS, Faltan, Fuego, Icono, Insignia, Losa, Moldes, Pueblo, dondeFuego } from "./calzadas-dibujos";
import "./mesa3d.css";
import "./jubileo.css";
import "./calzadas.css";

/** `cambia` pasa del mapa plano a la mesa en 3D y al revés (no está si el aparato no puede con el 3D). */
export type Props = PantallaMesaProps<VistaCalzadas, string> & { cambia?: () => void };
/** Lo que cada tablero le presta a lo de alrededor: dónde se ve un lugar en la ventana, y traerlo a la vista si el mapa no cabe entero. */
export type Tablero = { punto: (h: number) => [number, number]; muestra: (h: number, suave: boolean) => void };
export type Ev = EvCalzadas & { n: number };
/** El pueblo de una región: dónde está, quién lo unió (−1, nadie todavía) y el camino más fácil desde Jerusalén, con de quién es cada calzada (−1, la que falta). */
export type DePueblo = { h: number; r: number; a: number; l: number[]; pasos: number[] };
/** Lo que se marca en el mapa: dónde se puede trabajar (`fuerte`, con un trabajo ya escogido), el lugar elegido (`nada`: ahí no hay qué hacer), lo que se levantaría ahí y lo que está pasando; y los pueblos, con el camino del que se eligió o del que queda cerca con lo que se abriría. */
export type Marcas = { pueblos: DePueblo[]; camino: number[] | null; activos: number[]; fuerte: boolean; enObra: boolean; lugar: number | null; nada: boolean; sombra: "c" | "k" | "a" | null; yo: number; pasa: Ev | null; hondo: number | null; region: Extract<Ev, { t: "region" }> | null };
type Trabajo = "x" | "c" | "k" | "a";
type Hoja = { t: "cosecha" } | { t: "obra" } | { t: "encargos" } | { t: "quien"; a: number } | null;

const TRABAJOS: Trabajo[] = ["x", "c", "k", "a"];
const HACE: Record<Trabajo, { nombre: string; donde: string; costo: readonly number[]; da: number }> = {
  x: { nombre: "Explorar", donde: "¿Qué lugar exploras?", costo: [0, 0, 0], da: 0 },
  c: { nombre: "Calzada", donde: "¿Dónde abres la calzada?", costo: [0, 0, 0], da: REGLAS.deCalzada },
  k: { nombre: "Casa", donde: "¿Dónde levantas la casa?", costo: REGLAS.casa, da: REGLAS.deCasa },
  a: { nombre: "Aldea", donde: "¿Qué casa haces aldea?", costo: REGLAS.aldea, da: REGLAS.deAldea },
};
const DE_ENCARGO: Record<string, LucideIcon> = { monte: TreePine, campo: Wheat, explora: Footprints, calzadas: Route, vecinos: Handshake, region: MapPinHouse, aldeas: Houses, desierto: Sun, jerusalen: Landmark, unidas: Waypoints, fuente: Droplets, regiones: Mapita };
export const suyo = (a: number) => ({ "--suyo": FAMILIAS[a].color, "--hondo": FAMILIAS[a].hondo }) as CSSProperties;
const LLUVIA = ["#bfe9ff", "#e9fbff", "#7cc7ee"], POLVO = ["#e9d5ae", "#cbb088", "#f6e8c9"];
/** Cuál dibujo de la casa de Dios toca: el de la última etapa hecha (en la partida corta se saltan algunas). */
export const obraVista = (e: Mesa) => (e.etapa ? REGLAS.obra[e.cosechas][e.etapa - 1][0] + 1 : 0);

// ---------------------------------------------------------------- las piezas de los botones
/** Lo que cuesta algo, con sus bienes. Con `hay`, queda en rojo lo que no alcanza. */
const Costo = ({ b, hay }: { b: readonly number[]; hay?: readonly number[] }) => <span className="cz-costo" role="img" aria-label={b.flatMap((n, i) => (n ? [cuanto(n, i)] : [])).join(" · ")}>{b.map((n, i) => n > 0 && <i key={i} data-falta={(hay && hay[i] < n) || undefined}>{n}<Icono i={i} tam={17} /></i>)}</span>;
const Mas = ({ n }: { n: number }) => <em className="cz-mas">+{n}</em>;
/** Lo que se levanta con cada trabajo, del color de la familia. */
function Pieza({ que, a }: { que: Trabajo; a: number }) {
  return (
    <svg viewBox={que === "x" ? "-50 -56 100 104" : que === "c" ? "-52 -26 104 54" : que === "k" ? "-30 -42 68 54" : "-46 -48 88 62"} className="cz-pieza" aria-hidden="true">
      {que === "x" ? <Losa k={CUBIERTO} v={0} sube={7} llena={false} /> : que === "c" ? <Calzada a={a} hacia={[0, 1]} y0={0} /> : <Casa a={a} alto={que === "k" ? 1 : 2} />}
    </svg>
  );
}
/** El nombre de la región que se cuenta, en medio de sus lugares. */
function Letrero({ r, a, M, tablero }: { r: number; a: number; M: Mapa; tablero: RefObject<Tablero | null> }) {
  const yo = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const p = yo.current!, c = p.parentElement!.getBoundingClientRect(), l = M.region.flatMap((x, h) => (x === r && tablero.current ? [tablero.current.punto(h)] : []));
    p.style.left = `${l.reduce((s, [x]) => s + x, 0) / l.length - c.left}px`;
    p.style.top = `${l.reduce((s, [, y]) => s + y, 0) / l.length - c.top}px`;
  }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  return <p ref={yo} className="cz-letrero" style={suyo(a)}>{REGIONES[r].nombre}</p>;
}
/** `pueblo`: el de ese lugar, si tiene. */
const Losita = ({ k, tam = 26, pueblo }: { k: number; tam?: number; pueblo?: DePueblo }) => <svg viewBox="-50 -56 100 104" width={tam} height={tam * 1.04} aria-hidden="true" className="cz-losita"><Losa k={k < 0 ? CUBIERTO : k} v={pueblo && k < 0 ? 3 : 0} sube={7} llena={k < PUEBLO}>{null}</Losa>{pueblo && <g transform="translate(0 2)"><Pueblo a={pueblo.a} enterrado={k < 0} /></g>}</svg>;
/** Un punto por cada cosa: los trabajos que quedan o los bienes que llevan a la obra. */
const Puntitos = ({ n, de: d, clase }: { n: number; de: number; clase: string }) => <i className={`cz-puntitos ${clase}`} aria-hidden="true">{Array.from({ length: d }, (_, i) => <i key={i} data-si={i < n || undefined} />)}</i>;

function Marco({ titulo, cierra, children }: { titulo: string; cierra: () => void; children: ReactNode }) {
  return (
    <>
      <button type="button" className="cz-telon" onClick={cierra} aria-hidden="true" tabIndex={-1} data-sin-chispa="" />
      <section className="jb-hoja cz-hoja" role="dialog" aria-label={titulo}>
        <button type="button" className="jb-x" onClick={cierra} aria-label="Cerrar"><X aria-hidden="true" /></button>
        {children}
      </section>
    </>
  );
}

export function useCalzadas({ vista, jugadas, miAsiento, juegan, asientos, jugar, ocupado, apura: yaSigue, cambia }: Props, tablero: RefObject<Tablero | null>, plano = false) {
  const raiz = useRef<HTMLDivElement>(null);
  const M = useMemo(() => mapaPara(asientos.length), [asientos.length]);
  const [foto, setFoto] = useState<Mesa>(() => fotoDe(vista));
  /** Lo que se está contando, lo último que se dijo, los puntos que saltan y lo que la persona eligió. */
  const [pasa, setPasa] = useState<Ev | null>(null);
  const [dicho, setDicho] = useState<Ev | null>(null);
  const [saltos, setSaltos] = useState<{ id: number; a: number; q: number }[]>([]);
  const [trabajo, setTrabajo] = useState<Trabajo | "o" | null>(null);
  const [lugar, setLugar] = useState<number | null>(null);
  const [cierre, setCierre] = useState(false);
  const [hoja, setHoja] = useState<Hoja>(null);
  const elegido = useRef(0);

  // ---------------------------------------------------------------- contar lo que pasa
  const cuenta = useRef({ foto, cola: [] as Ev[], visto: vista.ev, reloj: 0, prisa: false });
  const verdad = useRef(vista);
  verdad.current = vista;
  const punto = (h: number): [number, number] => tablero.current?.punto(h) ?? [0, 0];
  const placa = (a: number) => raiz.current?.querySelector(`[data-de="${a}"]`);
  const medio = (el: Element | null | undefined): [number, number] | null => {
    const r = el?.getBoundingClientRect();
    return r ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  /** Dónde guarda sus bienes: los míos, abajo; los de los demás, en su placa. */
  const guarda = (a: number, i: number) => medio((a === miAsiento && raiz.current?.querySelector(`[data-bien="${i}"]`)) || placa(a));
  /** Un bien (0 a 2) o unos puntos van por el aire de un lado a otro. */
  const vuela = (que: number | { mas: number; a: number }, desde: [number, number] | null, hasta: [number, number] | null, n = 1, espera = 0) => {
    const r = raiz.current;
    if (!r || !desde || !hasta || quieto()) return;
    const m = r.getBoundingClientRect(), [x0, y0, x1, y1] = [desde[0] - m.left, desde[1] - m.top, hasta[0] - m.left, hasta[1] - m.top];
    for (let k = 0; k < Math.min(n, 5); k++) {
      const o = document.createElement("i"), lado = (k % 2 ? 1 : -1) * (14 + k * 6);
      o.className = "cz-vuela";
      if (typeof que === "number") o.innerHTML = `<svg viewBox="0 0 24 24"><use href="#cz-b${que}"/></svg>`;
      else (o.textContent = `+${que.mas}`), (o.dataset.mas = ""), o.style.setProperty("--suyo", FAMILIAS[que.a].hondo);
      r.append(o);
      o.animate(
        [{ transform: `translate(${x0}px,${y0}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x0 + lado}px,${y0 - 30}px) scale(1.25)`, opacity: 1, offset: 0.28 }, { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1, offset: 0.93 }, { transform: `translate(${x1}px,${y1}px) scale(.2)`, opacity: 0 }],
        { duration: (typeof que === "number" ? 760 : 1000) + k * 50, delay: espera + k * 70, easing: "cubic-bezier(.5,0,.35,1)", fill: "backwards" },
      ).onfinish = () => o.remove();
    }
  };
  /** Lo que se oye y se ve con cada cosa. */
  const celebra = (ev: Ev, antes: Mesa, f: Mesa) => {
    const h = lugarDe(ev), mia = "a" in ev && ev.a === miAsiento;
    if (h !== null && !mia) tablero.current?.muestra(h, !quieto());
    const en = h === null ? null : punto(h), casa = punto(M.centro);
    switch (ev.t) {
      case "turno": if (mia) chispasDe(placa(ev.a), { n: 18 }); break;
      case "explora":
        mesaSonido.carta();
        brasas(en![0], en![1], { n: 12, colores: POLVO, ancho: 60 });
        if (ev.k >= FUENTE) setTimeout(() => mesaSonido.bien(), 160);
        if (ev.b !== null) vuela(ev.b, en, guarda(ev.a, ev.b), 1, 240);
        break;
      case "calzada":
        for (const t of [0, 0.09, 0.18]) golpe(t, 0.05, 700 + t * 2400, 0.24, 2.6);
        brasas(en![0], en![1] + 12, { n: 6, colores: POLVO, ancho: 50, fuerza: 0.6 });
        break;
      case "pueblo":
        // la luz sube por el camino; cada calzada manda lo suyo a quien la abrió y, al final, el pueblo, a quien lo unió
        ev.l.forEach((x, i) => {
          const ya = i === ev.l.length - 1, de = ya ? ev.a : antes.via[x], espera = quieto() ? 0 : (i + 1) * (700 / ev.l.length);
          setTimeout(() => (ya ? mesaSonido.campana() : mesaSonido.lampara(i + 1)), espera);
          vuela({ mas: REGLAS.pueblo[ya ? 0 : 1], a: de }, punto(x), medio(placa(de)), 1, espera);
        });
        anillo(...en!, 64, FAMILIAS[ev.a].claro);
        chispas(...en!, { n: 26, colores: [FAMILIAS[ev.a].claro, ...ORO], espera: 700 });
        if (mia) vibra(20);
        break;
      case "casa":
        mesaSonido.martillo();
        chispas(...en!, { n: 14, fuerza: 0.7, espera: 220 });
        if (antes.terreno[h!] > FUENTE) hojas(...en!, { n: 12, colores: ["#ff7f93", "#ffb3c4", "#fff0f3"], ancho: 60, espera: 260 });
        if (ev.q !== null && ev.b !== null) vuela(ev.b, en, guarda(ev.q, ev.b), 1, 200);
        break;
      case "aldea":
        mesaSonido.martillo();
        setTimeout(() => mesaSonido.bien(), 260);
        anillo(...en!, 60, FAMILIAS[ev.a].claro);
        chispas(...en!, { n: 20, colores: [FAMILIAS[ev.a].claro, ...ORO], espera: 180 });
        break;
      case "ayuda":
        mesaSonido.lampara(antes.obra + 1);
        vuela(ev.b, guarda(ev.a, ev.b), casa);
        brasas(casa[0], casa[1], { n: 8, ancho: 26, espera: 620 });
        break;
      case "etapa":
        mesaSonido.campana();
        golpe(0.2, 1.3, 2600, 0.07, 0.5);
        brasas(casa[0], casa[1], { n: 26, ancho: 70 });
        chispas(...casa, { n: 26, colores: [...ORO, ...LLUVIA] });
        vibra(20);
        break;
      case "encargo":
        mesaSonido.sube();
        chispasDe(raiz.current?.querySelector(`[data-encargo="${ev.i}"]`), { n: 20 });
        break;
      case "cosecha":
        if (ev.llueve) mesaSonido.sube();
        else mesaSonido.carta();
        // cada casa manda lo suyo; si no llovió, sale de la primera que tenga de ese bien
        ev.g.forEach((g, a) => g.forEach((n, i) => {
          const l = M.x.flatMap((_, q) => (antes.casa[q] === a && antes.terreno[q] === i && rinde(antes, q) ? [q] : []));
          for (let k = 0; k < n; k++) if (l.length) vuela(i, punto(l[k % l.length]), guarda(a, i), 1, 250 + k * 80);
        }));
        break;
      case "sobra":
        mesaSonido.lampara(4);
        ev.g.forEach((n, a) => n && vuela(a % 3, medio(placa(a)), casa, n));
        break;
      case "region": mesaSonido.lampara(ev.r + 2); break;
      case "fiesta": mesaSonido.sube(); break;
    }
    const l = f.orden.flatMap((_, a) => {
      const q = puntosDe(f, a) - puntosDe(antes, a);
      return q > 0 ? [{ id: ev.n * 10 + a, a, q }] : [];
    });
    if (l.length) {
      // los del pueblo se dicen cuando llegan volando
      const ids = new Set(l.map((x) => x.id)), espera = ev.t === "pueblo" && !quieto() ? 1250 : 0;
      setTimeout(() => setSaltos((s) => [...s.slice(-8), ...l]), espera);
      setTimeout(() => setSaltos((s) => s.filter((x) => !ids.has(x.id))), espera + 1500);
    }
  };
  const avanza = (ev: Ev, seVe: boolean) => {
    const c = cuenta.current, antes = c.foto;
    c.foto = avanzaFoto(antes, ev);
    setFoto(c.foto);
    if (!seVe) return;
    setPasa(ev);
    if (ev.t !== "turno" || ev.a === miAsiento) setDicho(ev);
    celebra(ev, antes, c.foto);
  };
  const sigue = () => {
    const c = cuenta.current, ev = c.cola.shift();
    if (ev) {
      // la prisa dura hasta la cosecha o hasta que me toca; una etapa terminada, de todos modos, se ve entera
      if (ev.t === "cosecha" || ev.t === "sobra" || (ev.t === "turno" && ev.a === miAsiento)) c.prisa = false;
      avanza(ev, true);
      c.reloj = window.setTimeout(sigue, MS_C[ev.t] / (c.prisa && ev.t !== "etapa" ? 4 : 1));
      return;
    }
    c.reloj = 0;
    setFoto((c.foto = fotoDe(verdad.current)));
    setPasa(null);
    if (c.prisa) yaSigue?.();
  };
  /** Con prisa: lo que se está contando termina ya, y lo que sigue pasa volando. */
  const corre = () => {
    cuenta.current.prisa = true;
    clearTimeout(cuenta.current.reloj);
    sigue();
  };
  /** Lo que falta por contar se pone de una vez: mi jugada no espera a que termine la anterior. */
  const apura = () => {
    const c = cuenta.current;
    clearTimeout(c.reloj);
    for (const ev of c.cola.splice(0)) avanza(ev, false);
    c.reloj = 0;
    setPasa(null);
  };
  useEffect(() => {
    const c = cuenta.current, nuevos = vista.eventos.filter((x) => x.n > c.visto), salto = !nuevos.length || nuevos[0].n > c.visto + 1;
    c.visto = vista.ev;
    if (salto || document.hidden) {
      // se abrió la mesa, se volvió de otra aplicación o se perdieron eventos: se pone todo como está
      apura();
      setFoto((c.foto = fotoDe(vista)));
      return;
    }
    c.cola.push(...nuevos);
    if (!c.reloj) sigue();
  }, [vista.ev]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const vuelve = () => document.hidden || (apura(), setFoto((cuenta.current.foto = fotoDe(verdad.current))));
    document.addEventListener("visibilitychange", vuelve);
    return () => {
      document.removeEventListener("visibilitychange", vuelve);
      clearTimeout(cuenta.current.reloj);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!dicho) return;
    const t = setTimeout(() => setDicho(null), dicho.t === "encargo" ? 3600 : 2600);
    return () => clearTimeout(t);
  }, [dicho]);

  // ---------------------------------------------------------------- lo que puedo hacer
  const juega = quienJuega(foto), contando = vista.fin && !foto.fin;
  /** La cosecha y la cuenta del final se miran con calma: toman la ficha entera. */
  const sale = pasa?.t === "cosecha" || pasa?.t === "sobra" || pasa?.t === "region" || pasa?.t === "fiesta" ? pasa : null;
  /** Me toca cuando lo que se ve ya llegó a mi turno: no antes de contar la cosecha ni lo que hizo la computadora. */
  const mio = miAsiento !== null && juegan.includes(miAsiento) && quienJuega(vista) === miAsiento && foto.cosecha === vista.cosecha && foto.van === vista.van && !foto.fin && !sale;
  const yo = miAsiento ?? juega ?? 0, v: Mesa = mio ? vista : foto;
  /** La última cosecha es fiesta: no da bienes, sino puntos por las casas con calzada, y la lluvia decide cuántos. */
  const ultima = v.cosecha >= v.cosechas;
  useMiTurno(mio);
  useEffect(() => {
    setTrabajo(null);
    setLugar(null);
    setCierre(false);
    if (!mio) return;
    cuenta.current.prisa = false;
    setHoja(null);
    setDicho({ t: "turno", a: miAsiento!, c: vista.cosecha, n: vista.ev });
  }, [mio, miAsiento]); // eslint-disable-line react-hooks/exhaustive-deps
  const puede = (j: string) => mio && jugadas.includes(j);
  const donde = (t: Trabajo) => (mio ? jugadas.flatMap((j) => (j[0] === t ? [+j.slice(1)] : [])) : []);
  /** Lo que se podría hacer en un lugar, aunque todavía no alcance (con el porqué). */
  const enLugar = (h: number): { j: string; t: Trabajo; no: string | null }[] => {
    if (h === M.centro) return [];
    const l: Trabajo[] = v.terreno[h] < 0 ? ["x"] : [...(v.via[h] < 0 ? ["c" as const] : []), ...(v.casa[h] < 0 && seConstruye(v, h) ? ["k" as const] : []), ...(v.casa[h] === yo && v.alto[h] === 1 ? ["a" as const] : [])];
    return l.filter((t) => t === "a" || llega(v, h)).map((t) => ({ j: t + h, t, no: puede(t + h) ? null : mio ? CALZADAS.porQueNo!(v as EstadoCalzadas, yo, t + h, 0) : "" }));
  };
  const aqui = lugar === null ? [] : enLugar(lugar), vale = aqui.filter((x) => x.no === null);
  const elige = trabajo && trabajo !== "o" ? vale.find((x) => x.t === trabajo) : vale.length === 1 ? vale[0] : undefined;
  const tecla = (h: number) => raiz.current?.querySelector<HTMLElement>(`[data-testid="calzadas-lugar-${h}"]`);
  const haz = (j: string) => {
    if (!puede(j) || ocupado) return;
    apura();
    // el botón desaparece al usarlo: quien juega con el teclado vuelve a la lista, al mismo lugar
    if (raiz.current?.querySelector(".cz-ficha :focus-visible")) tecla(lugar ?? M.centro)?.focus();
    setTrabajo(null);
    setCierre(false);
    // donde se acaba de explorar o de abrir calzada, lo más seguro es que siga trabajando ahí
    setLugar(j[0] === "x" || (j[0] === "c" && vale.length > 1) ? +j.slice(1) : null);
    jugar(j);
  };
  const toca = (h: number) => {
    setCierre(false);
    if (h === M.centro) {
      setLugar(null);
      return mio && puedeAyudar(vista, yo) ? setTrabajo(trabajo === "o" ? null : "o") : setHoja({ t: "obra" });
    }
    if (h === lugar) {
      if (performance.now() - elegido.current < 260) return;
      return elige ? haz(elige.j) : setLugar(null);
    }
    mesaSonido.tic();
    elegido.current = performance.now();
    if (trabajo === "o" || (trabajo && !donde(trabajo).includes(h))) setTrabajo(null);
    setLugar(h);
  };
  /** Un toque en el mapa: en un lugar, o fuera de todos (`null`). Mientras juegan los demás, los apura. */
  const tocaLugar = (h: number | null) => {
    if (!mio && !foto.fin && (yaSigue || cuenta.current.reloj)) return corre();
    if (h !== null) toca(h);
    else (setLugar(null), setTrabajo(null));
  };
  /** Con el teclado: enfocar un lugar lo elige (y lo trae a la vista, si el mapa no cabe entero); Entrar hace lo único que se puede ahí o pasa a los botones de la ficha. */
  const enfoca = (h: number) => {
    tablero.current?.muestra(h, !quieto());
    if (h === M.centro || h === lugar) return;
    elegido.current = performance.now();
    setTrabajo(null);
    setLugar(h);
  };
  const teclea = (h: number) => {
    if (h !== lugar || elige) return toca(h);
    if (performance.now() - elegido.current > 260) raiz.current?.querySelector<HTMLElement>(".cz-acciones button:not(:disabled)")?.focus();
  };
  const ayudar = mio && puedeAyudar(vista, yo), sinTrabajos = mio && !TRABAJOS.some((t) => donde(t).length);
  const enObra = ayudar && (trabajo === "o" || (sinTrabajos && lugar === null));
  const termina = () => (!sinTrabajos && !cierre ? (setCierre(true), setLugar(null), setTrabajo(null)) : haz("f"));
  // con los trabajos hechos ya no hay nada que escoger en el mapa; si tampoco se puede ayudar, el turno se termina solo
  useEffect(() => {
    if (!mio || vista.trabajos) return;
    setLugar(null);
    if (ayudar || ocupado) return;
    const t = setTimeout(() => haz("f"), 1300);
    return () => clearTimeout(t);
  }, [mio, vista.ev, ocupado]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------------- las palabras
  const nom = (a: number) => <b className="cz-nom" style={suyo(a)}><Nombre de={asientos[a].nombre} /></b>;
  /** Cuánto gana cada quien. */
  const ganan = (p: readonly number[]) => <span className="cz-pesos">{p.map((n, a) => n > 0 && <i key={a} style={suyo(a)}><Insignia a={a} tam={17} />+{n}</i>)}</span>;
  const texto = (ev: Ev): ReactNode => {
    const soy = "a" in ev && ev.a === miAsiento;
    switch (ev.t) {
      case "explora": return <>{soy ? <span>Hallaste:</span> : <>{nom(ev.a)} <span>halló:</span></>} <b>{TERRENOS[ev.k].nombre}</b>{ev.b !== null && <Costo b={[0, 1, 2].map((i) => +(i === ev.b))} />}</>;
      case "calzada": return soy ? <span>Abriste una calzada</span> : <>{nom(ev.a)} <span>abrió una calzada</span></>;
      case "pueblo": return <>{soy ? <span>Uniste con Jerusalén:</span> : <>{nom(ev.a)} <span>unió con Jerusalén:</span></>} <b>{REGIONES[ev.r].nombre}</b> {ganan(ev.p)}</>;
      case "casa":
        if (ev.q !== null && ev.b !== null) return ev.q === miAsiento ? <><span>Recibes por tu calzada:</span> <Costo b={[0, 1, 2].map((i) => +(i === ev.b))} /></> : <>{nom(ev.q)} <span>recibe por su calzada:</span> <Costo b={[0, 1, 2].map((i) => +(i === ev.b))} /></>;
        return soy ? <span>Levantaste una casa</span> : <>{nom(ev.a)} <span>levantó una casa</span></>;
      case "aldea": return soy ? <span>Hiciste una aldea</span> : <>{nom(ev.a)} <span>hizo una aldea</span></>;
      case "ayuda": return soy ? <><span>Ayudaste con</span> <Costo b={[0, 1, 2].map((i) => +(i === ev.b))} /></> : <>{nom(ev.a)} <span>ayudó con</span> <Costo b={[0, 1, 2].map((i) => +(i === ev.b))} /></>;
      case "encargo": return <>{soy ? <span>Cumpliste el encargo:</span> : <>{nom(ev.a)} <span>cumplió el encargo:</span></>} <b>{ENCARGOS[foto.encargos[ev.i]].texto}</b></>;
      case "etapa": return <><b>{ETAPAS[ev.k].nombre}</b> <span>Etapa completa</span></>;
      case "turno": return ev.a === miAsiento && mio ? <><Insignia a={ev.a} tam={22} /><b>Te toca</b>{asientos[ev.a].nombre !== "Tú" && nom(ev.a)}{ultima && <span>Es tu último turno</span>}</> : null;
      default: return null;
    }
  };

  // ---------------------------------------------------------------- la ficha de abajo
  const pesos = useMemo(() => presencia(foto), [foto]);
  const pueblos = useMemo(() => M.pueblos.map((h, r): DePueblo => { const { l } = caminoA(foto, h, yo); return { h, r, a: foto.via[h], l, pasos: l.map((x) => foto.via[x]) }; }), [foto, yo]); // eslint-disable-line react-hooks/exhaustive-deps
  const sinAbrir = (p: DePueblo) => p.pasos.filter((a) => a < 0).length;
  const quienes = (r: number) => <span className="cz-pesos">{pesos[r].map((n, a) => n > 0 && <i key={a} style={suyo(a)}><Insignia a={a} tam={17} />{n}</i>)}</span>;
  const boton = ({ j, t, no }: { j: string; t: Trabajo; no: string | null }) => {
    const q = no === null ? previa(vista, j) : null, h = +j.slice(1), pueblo = M.pueblos.includes(h), da = t === "k" && v.terreno[h] === DESIERTO ? HACE.k.da + REGLAS.deDesierto : t === "c" && pueblo ? (q?.puntos ?? HACE.c.da + REGLAS.pueblo[0]) : HACE[t].da;
    return (
      <button key={t} type="button" className="cz-hace" data-que={t} data-elige={elige?.j === j || undefined} disabled={no !== null || ocupado} onClick={() => haz(j)} title={no || undefined} data-testid={`calzadas-${j}`}>
        <Pieza que={t} a={yo} />
        <span><b>{HACE[t].nombre}</b>{t === "x" ? <small>{pueblo ? "Da una piedra" : "Da un bien o un punto"}</small> : t === "c" ? <small>Gratis</small> : <Costo b={q?.paga ?? HACE[t].costo} hay={no === null ? undefined : v.bienes[yo]} />}</span>
        {(da > 0 || !!q?.encargos.length) && <span className="cz-gana">{da > 0 && <Mas n={da} />}{q?.encargos.map((i) => <em key={i} className="cz-mas" data-encargo-si=""><Check aria-hidden="true" />+{REGLAS.encargo[vista.cumplidos[i].length ? 1 : 0]}</em>)}</span>}
      </button>
    );
  };
  /** Una calzada que acerca a un pueblo lo dice, y se dibuja por dónde: quizá la última la abra quien juega después. */
  const abre = vale.some((x) => x.t === "c") && elige?.t !== "k" ? { ...v, via: v.via.map((a, h) => (h === lugar ? yo : a)) } : null;
  const cerca = abre && !M.pueblos.includes(lugar!) ? pueblos.flatMap((x) => { const { l } = caminoA(abre, x.h, yo), n = l.filter((h) => abre.via[h] < 0).length; return x.a < 0 && n < sinAbrir(x) && n < 3 ? [{ n, l, r: x.r }] : []; }).sort((a, b) => a.n - b.n)[0] : undefined;
  /** Lo que conviene saber del lugar elegido: primero lo que se pagaría de más, después lo que da. */
  const nota = (h: number): ReactNode => {
    const p = pueblos.find((x) => x.h === h);
    if (p) {
      if (p.a >= 0) return p.a === miAsiento ? <span>Lo uniste con Jerusalén</span> : <>{nom(p.a)} <span>lo unió con Jerusalén</span></>;
      const une = puede("c" + h) ? previa(vista, "c" + h).une : null;
      return une ? <><span>Si lo unes, ganan</span> {ganan(une.map((n, a) => n + (a === yo ? REGLAS.deCalzada : 0)))}</> : <span>{sinAbrir(p) === 1 ? "Falta 1 calzada para unirlo" : `Faltan ${sinAbrir(p)} calzadas para unirlo`}</span>;
    }
    const q = elige ? previa(vista, elige.j) : vale.map((x) => previa(vista, x.j)).find((x) => x.cambios.length || x.vecino !== null);
    if (q?.cambios.length) return <span>{q.cambios[0]}</span>;
    if (q && q.vecino !== null) return <>{nom(q.vecino)} <span>recibe 1 bien por su calzada</span></>;
    const k = v.terreno[h], d = v.casa[h], via = v.via[h], solo = (n: number) => <Costo b={[0, 1, 2].map((i) => (i === k ? n : 0))} />;
    if (k < 0) return aqui.length ? <span className="cz-bolsa"><span>Puede salir</span>{v.bolsa.map((n, i) => n > 0 && <i key={i} title={TERRENOS[i].nombre}><Losita k={i} tam={17} />{n}</i>)}</span> : <span>Hasta aquí no llega ninguna calzada</span>;
    const nuevos = M.vecinos[h].filter((x) => x !== M.centro && !llega(v, x)).length;
    if (cerca) return <><b>{REGIONES[cerca.r].nombre}</b> <span>{cerca.n === 1 ? "quedará a 1 calzada" : `quedará a ${cerca.n} calzadas`}</span></>;
    if (vale.length === 1 && vale[0].t === "c" && nuevos) return <span>{nuevos === 1 ? "Abre paso a 1 lugar más" : `Abre paso a ${nuevos} lugares más`}</span>;
    // si no hay qué hacer ahí, esto ya lo cuenta su texto
    if (k === FUENTE) return aqui.length > 0 && <span>Las casas de al lado cosechan 1 más</span>;
    if (k === DESIERTO && d < 0) return <span>Sin cosecha, pero vale el doble</span>;
    if (d >= 0) {
      if (ultima && d === miAsiento) return <span>{via < 0 ? "Sin calzada, no suma en la fiesta" : `Suma ${v.alto[h]} en la fiesta`}</span>;
      if (k === DESIERTO || ultima) return d === miAsiento ? <span>{v.alto[h] === 2 ? "Tienes aquí una aldea" : "Tienes aquí una casa"}</span> : <>{nom(d)} <span>{v.alto[h] === 2 ? "tiene aquí una aldea" : "tiene aquí una casa"}</span></>;
      return <>{d === miAsiento ? <span>Cosechas aquí</span> : <>{nom(d)} <span>cosecha aquí</span></>} {solo(rinde(v, h))}</>;
    }
    if (aqui.length) return ultima ? <span>Al final cuenta en su región</span> : <><span>Una casa aquí cosecha</span> {solo(1 + M.vecinos[h].filter((x) => v.terreno[x] === FUENTE).length)}</>;
    return via >= 0 ? via === miAsiento ? <span>Abriste esta calzada</span> : <>{nom(via)} <span>abrió esta calzada</span></> : <span>{llega(v, h) ? "Aquí todavía no hay nada" : "Hasta aquí no llega ninguna calzada"}</span>;
  };
  let ficha: ReactNode, tipo = "";
  if (sale) {
    tipo = "cuenta";
    const filas = sale.t === "cosecha" ? sale.g.map((g, a) => ({ a, q: g.some((n) => n) ? <Costo b={g} /> : <small>Nada</small> })) : sale.t === "sobra" ? [] : sale.p.flatMap((n, a) => (n ? [{ a, n, q: <Mas n={n} /> }] : [])).sort((x, y) => y.n - x.n);
    ficha = (
      <>
        <p className="cz-titulo">{sale.t === "cosecha" ? <><b>{sale.llueve ? "¡Llovió! Se recoge todo" : "No llovió: se recoge la mitad"}</b> <cite>{sale.llueve ? "Mateo 5:45" : "Hageo 1:6"}</cite></> : sale.t === "sobra" ? <b>Lo que sobró va a la casa de Dios</b> : sale.t === "region" ? <><span>Más casas en</span> <b>{REGIONES[sale.r].nombre}</b></> : <><b>La fiesta de la cosecha</b> <cite>Éxodo 23:16</cite> <span>{sale.entera ? "¡Llovió! Suman las casas con calzada" : "No llovió: las casas con calzada suman la mitad"}</span></>}</p>
        <ul className="cz-reparto" data-son={filas.length} data-que={sale.t}>{filas.map(({ a, q }) => <li key={a} style={suyo(a)}><Insignia a={a} tam={24} /><Nombre de={asientos[a].nombre} />{q}</li>)}</ul>
      </>
    );
  } else if (mio && cierre) {
    tipo = "cierre";
    ficha = (
      <>
        <p className="cz-titulo"><b>{vista.trabajos === 1 ? "Te queda 1 trabajo" : `Te quedan ${vista.trabajos} trabajos`}</b> <span>¿Terminas tu turno?</span></p>
        <div className="jb-dos"><button type="button" className="m3-boton" onClick={() => setCierre(false)}>Sigo jugando</button><button type="button" className="m3-boton claro" onClick={() => haz("f")} data-testid="calzadas-terminar-si"><Check aria-hidden="true" /> Terminar</button></div>
      </>
    );
  } else if (enObra) {
    tipo = "obra";
    const k = etapaDe(vista), faltan = cupo(vista) - vista.obra;
    ficha = (
      <>
        <p className="cz-titulo">{vista.llueve ? <><b>¡La etapa está completa!</b> <span>Va a llover para todos</span></> : <><b>{k === null ? "La casa de Dios" : ETAPAS[k].nombre}</b> <span>{faltan === 1 ? "Falta 1 bien para que llueva" : `Faltan ${faltan} bienes para que llueva`}</span></>}</p>
        <p className="cz-nota">{vista.ayudo[yo] ? "Ya ayudaste. Puedes dar más, sin más puntos" : `Tu primera ayuda de esta cosecha da ${REGLAS.deAyuda} puntos`}</p>
        <div className="cz-dones">
          {[0, 1, 2].map((i) => (
            <button key={i} type="button" className="cz-hace" data-que="o" disabled={!puede("o" + i) || ocupado} onClick={() => haz("o" + i)} data-testid={`calzadas-o${i}`}>
              <Icono i={i} tam={26} /><span><b>{["Madera", "Piedra", "Trigo"][i]}</b><small><i className="cz-hay" data-n={vista.bienes[yo][i]}>{`Tienes ${vista.bienes[yo][i]}`}</i>{!vista.ayudo[yo] && vista.bienes[yo][i] > 0 && <Mas n={REGLAS.deAyuda} />}</small></span>
            </button>
          ))}
        </div>
      </>
    );
  } else if (lugar !== null) {
    tipo = "lugar";
    const pueblo = pueblos.find((x) => x.h === lugar), k = v.terreno[lugar], t = TERRENOS[pueblo ? PUEBLO : k], r = M.region[lugar];
    ficha = (
      <>
        <header className="cz-donde">
          <Losita k={k} tam={42} pueblo={pueblo} />
          <span>
            <b>{pueblo && pueblo.a >= 0 ? "Pueblo unido" : t ? t.nombre : "Lugar cubierto"}</b> <small><MapPin aria-hidden="true" />{REGIONES[r].nombre}</small>{!pueblo && quienes(r)}
            <span className="cz-nota">{nota(lugar)}</span>
          </span>
          <button type="button" className="cz-cierra" onClick={() => setLugar(null)} aria-label="Cerrar"><X aria-hidden="true" /></button>
        </header>
        {mio && aqui.length ? <div className="cz-acciones" data-son={aqui.length}>{aqui.map(boton)}</div> : <p className="cz-cuento">{!t ? "Para llegar, abre una calzada en un lugar de al lado. Junto a Jerusalén siempre se puede." : t.texto} {t && <cite>{t.ref}</cite>}</p>}
      </>
    );
  } else if (mio) {
    tipo = "trabajos";
    ficha = (
      <>
        <p className="cz-titulo">{trabajo && trabajo !== "o" ? <><b>{HACE[trabajo].donde}</b> <span>Toca un lugar con brillo</span></> : <>{asientos[yo].nombre !== "Tú" && nom(yo)} <b>{!vista.trabajos ? "Ya hiciste tus trabajos" : sinTrabajos ? "No queda nada que puedas hacer" : vista.trabajos === REGLAS.trabajos && vista.cosecha === 1 ? "Toca un lugar con brillo" : vista.trabajos === 1 ? "Te queda 1 trabajo" : `Te quedan ${vista.trabajos} trabajos`}</b> <Puntitos n={vista.trabajos} de={REGLAS.trabajos} clase="cz-hechos" /></>}</p>
        <div className="cz-trabajos">
          {TRABAJOS.map((t) => {
            const hay = donde(t).length > 0, falta = loQueFalta(vista.bienes[yo], HACE[t].costo);
            return (
              <button key={t} type="button" className="cz-trabajo" aria-pressed={trabajo === t} disabled={!hay || ocupado} onClick={() => setTrabajo(trabajo === t ? null : t)} data-testid={`calzadas-trabajo-${t}`} aria-label={HACE[t].nombre}>
                <Pieza que={t} a={yo} />
                <b>{HACE[t].nombre}</b>
                {t === "x" ? <small>Un bien</small> : t === "c" ? <small>Gratis</small> : hay || falta ? <Costo b={HACE[t].costo} hay={falta ? vista.bienes[yo] : undefined} /> : <small>{t === "a" ? "Sin casas" : "Sin lugar"}</small>}
                {HACE[t].da > 0 && <Mas n={HACE[t].da} />}
              </button>
            );
          })}
        </div>
      </>
    );
  } else if (foto.fin) {
    tipo = "fin";
    ficha = (
      <>
        <p className="cz-titulo">{asientos[yo].nombre === "Tú" ? <b>De dónde salieron tus puntos</b> : <><b>De dónde salieron los puntos</b> {nom(yo)}</>}</p>
        <ul className="cz-salieron">{CUENTA.map((nombre, i) => foto.cuenta[yo][i] > 0 && <li key={nombre}><span>{nombre}</span> <b>{foto.cuenta[yo][i]}</b></li>)}</ul>
      </>
    );
  } else if (contando || !asientos[juega]) {
    tipo = "espera";
    ficha = <p className="cz-titulo cz-solo" role="status"><b>Se cuenta el final</b>{dicho && texto(dicho)}</p>;
  } else {
    tipo = "espera";
    const q = asientos[juega];
    ficha = (
      <div className="cz-espera" style={suyo(q.n)}>
        <Cara nombre={q.nombre} n={q.n} color={FAMILIAS[q.n].color} tam={58} />
        <span><small>{miAsiento === juega ? "Terminaste tu turno" : "Ahora juega"}</small><strong><Nombre de={q.nombre} /></strong><Puntitos n={foto.trabajos} de={REGLAS.trabajos} clase="cz-hechos" /></span>
        {yaSigue && <button type="button" className="cz-apura" onClick={corre} aria-label="Apurar" data-testid="calzadas-apura"><FastForward aria-hidden="true" /></button>}
        <p role="status">{dicho && texto(dicho)}</p>
      </div>
    );
  }

  // ---------------------------------------------------------------- lo que se marca en el mapa
  const activos = !mio || enObra ? [] : trabajo && trabajo !== "o" ? donde(trabajo) : lugar === null ? [...new Set(TRABAJOS.flatMap(donde))] : [];
  const sigueEtapa = etapaDe(foto), luz = obraVista(foto);
  const marcas: Marcas = {
    pueblos, camino: (pueblos.find((x) => x.h === lugar && x.a < 0) ?? cerca)?.l ?? null, activos, fuerte: mio && !!trabajo && trabajo !== "o", enObra, lugar, nada: !aqui.length && mio, sombra: elige && elige.t !== "x" ? elige.t : null, yo, pasa,
    hondo: pasa ? lugarDe(pasa) : null, region: pasa?.t === "region" ? pasa : null,
  };
  const gana1 = ultima ? [0, 0, 0] : recoge(v, yo, v.llueve);
  const dichoYa = dicho && texto(dicho);
  /** Todo lo de alrededor, con el mapa plano en medio (la mesa en 3D va detrás de todo). */
  const interfaz = (mapa?: ReactNode) => (
    <>
      <Moldes />
      <div ref={raiz} className="cz" data-contando={contando || undefined} data-llueve={foto.llueve || undefined}>
        <div className="m3-arriba">
          <div className="cz-gente" data-son={asientos.length}>
            {asientos.map((x) => (
              <button key={x.n} type="button" className="cz-persona" data-de={x.n} data-juega={(juega === x.n && !foto.fin) || undefined} style={suyo(x.n)} onClick={() => setHoja({ t: "quien", a: x.n })} data-testid={`mesa-asiento-${x.n}`}>
                <span className="cz-cara"><Cara nombre={x.nombre} n={x.n} color={FAMILIAS[x.n].color} tam={36} /><Insignia a={x.n} tam={19} /></span>
                <span><b><Nombre de={x.nombre} /></b><strong><Sube n={puntosDe(foto, x.n)} /></strong></span>
                {!foto.fin && foto.orden.indexOf(x.n) < foto.van && <Check className="cz-ya" aria-label="Ya jugó en esta cosecha" />}
                {saltos.filter((y) => y.a === x.n).map((y) => <em key={y.id}>+{y.q}</em>)}
              </button>
            ))}
          </div>
          <div className="cz-marcador">
            <button type="button" className="cz-cosecha" onClick={() => setHoja({ t: "cosecha" })} data-testid="calzadas-cosecha">
              <b>{ultima ? "Última cosecha" : `Cosecha ${foto.cosecha} de ${foto.cosechas}`}</b>
              <span aria-hidden="true">{foto.orden.map((a, i) => <i key={a} data-va={i < foto.van ? "ya" : i === foto.van ? "si" : undefined}><Insignia a={a} tam={16} /></i>)}{ultima ? <Trophy /> : <Wheat />}</span>
            </button>
            <button type="button" className="cz-etapa" data-llueve={foto.llueve || undefined} onClick={() => setHoja({ t: "obra" })} data-testid="calzadas-obra">
              <b>{sigueEtapa === null ? "La dedicación" : ETAPAS[foto.llueve ? Math.max(0, luz - 1) : sigueEtapa].nombre}</b>
              <span>{foto.llueve ? <><CloudRain aria-hidden="true" /> <small>¡Llueve!</small></> : sigueEtapa === null ? <small>¡Terminada!</small> : <><Puntitos n={foto.obra} de={cupo(foto)} clase="cz-piedras" /><i className="sr-only">{`${foto.obra} de ${cupo(foto)}`}</i></>}</span>
            </button>
            <button type="button" className="cz-encargos" onClick={() => setHoja({ t: "encargos" })} data-testid="calzadas-encargos">
              {foto.encargos.map((id, i) => {
                const Ico = DE_ENCARGO[id], x = ENCARGOS[id], n = Math.min(x.meta, x.lleva(foto, yo)), hecho = foto.cumplidos[i].includes(yo), otro = foto.cumplidos[i][0];
                return (
                  <span key={id} className="cz-encargo" data-encargo={i} data-hecho={hecho || undefined} style={{ "--va": n / x.meta } as CSSProperties} title={x.texto}>
                    {hecho ? <Check aria-hidden="true" /> : <Ico aria-hidden="true" />}<small>{n}/{x.meta}</small><i className="sr-only">{x.texto}</i>{otro !== undefined && !hecho && <Insignia a={otro} tam={16} />}
                  </span>
                );
              })}
            </button>
          </div>
        </div>

        <div className="cz-mapa" data-hueco="">
          {mapa}
          {marcas.region && <Letrero key={marcas.region.r} r={marcas.region.r} a={marcas.region.p.indexOf(Math.max(...marcas.region.p))} M={M} tablero={tablero} />}
          {pasa?.t === "etapa" && (
            <div className="cz-tarjeta" data-abajo={!plano || undefined} key={`etapa${pasa.n}`} role="status">
              <svg viewBox={CUADROS[pasa.k + 1]} aria-hidden="true"><CasaDeDios n={pasa.k + 1} /><g transform={`translate(${dondeFuego(pasa.k + 1)})`}><g className="cz-fuego"><Fuego /></g></g></svg>
              <h3>{ETAPAS[pasa.k].nombre}</h3>
              <p>{pasa.k === 4 ? "¡La casa de Dios está terminada!" : "Etapa completa: va a llover para todos."}</p>
              <cite>{ETAPAS[pasa.k].ref}</cite>
            </div>
          )}
          <p className="m3-pista cz-dicho" role="status" data-vacia={!dichoYa || tipo === "espera" || undefined} data-turno={dicho?.t === "turno" || undefined} data-sube={(dicho?.t === "pueblo" && M.y[dicho.h] > M.y[M.centro]) || undefined} key={`dicho${dicho?.n}`}>{dichoYa}</p>
          {cambia && <button type="button" className="cz-vista" style={{ "--fila": M.n > 31 ? "19.5%" : "20px" } as CSSProperties} onClick={cambia} aria-label={plano ? "Ver el mapa en 3D" : "Ver el mapa plano"} data-testid="calzadas-vista">{plano ? <Box aria-hidden="true" /> : <Mapita aria-hidden="true" />}</button>}
        </div>

        <div className="m3-abajo">
          <div className="cz-ficha" data-tipo={tipo} data-testid="calzadas-ficha">{ficha}</div>
          <div className="cz-fila">
            <button type="button" className="cz-bienes" onClick={() => setHoja({ t: "quien", a: yo })} aria-label="Lo que tienes">
              {v.bienes[yo].map((n, i) => <span key={i} data-bien={i} role="img" aria-label={cuanto(n, i)}><Icono i={i} tam={25} /><b><Sube n={n} /></b>{gana1[i] > 0 && <small>+{gana1[i]}</small>}</span>)}
            </button>
            <button type="button" className="m3-boton cz-ayudar" aria-pressed={enObra} disabled={!ayudar || ocupado} onClick={() => (setLugar(null), setCierre(false), setTrabajo(trabajo === "o" ? null : "o"))} data-testid="calzadas-ayudar"><svg viewBox="-11 -17 22 20" aria-hidden="true"><Fuego /></svg> Ayudar</button>
            <button type="button" className={`m3-boton${sinTrabajos ? " claro" : ""}`} disabled={!mio || ocupado} onClick={termina} data-testid="calzadas-terminar">Terminar</button>
          </div>
        </div>
        <div className="m3-teclas m3-lista" role="group" aria-label="Los lugares">
          {M.x.map((_, h) => <button key={h} type="button" onFocus={() => enfoca(h)} onClick={() => teclea(h)} data-testid={`calzadas-lugar-${h}`}>{h === M.centro ? "Jerusalén" : <>{REGIONES[M.region[h]].nombre} · {M.pueblos.includes(h) ? (foto.via[h] < 0 ? TERRENOS[PUEBLO].nombre : "Pueblo unido") : foto.terreno[h] < 0 ? "Lugar cubierto" : TERRENOS[foto.terreno[h]].nombre}{(foto.casa[h] >= 0 || foto.via[h] >= 0) && <i className="sr-only"> · {foto.casa[h] < 0 ? "Calzada" : foto.alto[h] === 2 ? "Aldea" : "Casa"} · <Nombre de={asientos[foto.casa[h] < 0 ? foto.via[h] : foto.casa[h]].nombre} /></i>}</>}</button>)}
        </div>
      </div>

      {hoja?.t === "cosecha" && (
        <Marco titulo={ultima ? "La última cosecha" : "La cosecha"} cierra={() => setHoja(null)}>
          <h3>{ultima ? "La última cosecha" : "La cosecha"}</h3>
          <p className="cz-explica">{ultima ? "Es la fiesta: en vez de bienes, da puntos. Cada casa con calzada suma 1, y cada aldea, 2. Los bienes que sobren van a la casa de Dios. Después se cuentan las regiones." : "Cuando todos jugaron su turno, cada casa da lo de su tierra. La aldea da el doble, y una fuente al lado da 1 más."}</p>
          <ul className="cz-lista">
            {foto.orden.map((a, i) => (
              <li key={a} style={suyo(a)} data-va={i === foto.van || undefined}>
                <Insignia a={a} tam={30} /><span><b><Nombre de={asientos[a].nombre} /></b><cite>{i < foto.van ? "Ya jugó" : i === foto.van ? "Está jugando" : "Le falta jugar"}</cite></span>{ultima ? <small>{`+${fiestaDe(foto, a)} en la fiesta`}</small> : <Costo b={recoge(foto, a, foto.llueve)} />}
              </li>
            ))}
          </ul>
          <p className="cz-explica">{ultima ? (foto.llueve ? "Va a llover: la fiesta da todos sus puntos." : "Así como va, no llueve: la fiesta da la mitad.") : foto.llueve ? "Va a llover: todos recogen todo." : "Así como va, no llueve: cada quien recoge la mitad."}</p>
        </Marco>
      )}
      {hoja?.t === "obra" && (
        <Marco titulo="La casa de Dios" cierra={() => setHoja(null)}>
          <h3>La casa de Dios</h3>
          <p className="cz-explica">{ultima ? "Cada quien puede ayudar con un bien en su turno. Si entre todos completan la etapa, llueve y la fiesta da todos sus puntos; si no, la mitad." : "Cada quien puede ayudar con un bien en su turno. Si entre todos completan la etapa, llueve y en la cosecha todos recogen todo; si no, se recoge la mitad."}</p>
          <ol className="cz-etapas">
            {REGLAS.obra[foto.cosechas].map(([k, mas], i) => (
              <li key={k} data-va={i < foto.etapa ? "ya" : i === foto.etapa ? "si" : undefined}>
                <svg viewBox={CUADROS[k + 1]} aria-hidden="true"><CasaDeDios n={k + 1} /></svg>
                <span><b>{ETAPAS[k].nombre}</b><cite>{ETAPAS[k].ref}</cite></span>
                {i < foto.etapa ? <Check aria-label="¡Terminada!" /> : i === foto.etapa ? <em>{foto.obra}/{asientos.length + mas}</em> : <Lock aria-label="Todavía no" />}
              </li>
            ))}
          </ol>
        </Marco>
      )}
      {hoja?.t === "encargos" && (
        <Marco titulo="Encargos y regiones" cierra={() => setHoja(null)}>
          <h3>Encargos</h3>
          <p className="cz-explica">{`Quien cumple un encargo de primero gana ${REGLAS.encargo[0]} puntos; los demás, ${REGLAS.encargo[1]}.`}</p>
          <ul className="cz-lista">
            {foto.encargos.map((id, i) => {
              const Ico = DE_ENCARGO[id], x = ENCARGOS[id];
              return <li key={id}><Ico aria-hidden="true" /><span><b>{x.texto}</b><cite>{x.ref}</cite></span><span className="cz-pesos">{asientos.map(({ n: a }) => <i key={a} style={suyo(a)} data-hecho={foto.cumplidos[i].includes(a) || undefined}><Insignia a={a} tam={20} />{foto.cumplidos[i].includes(a) ? <Check aria-label="Cumplido" /> : `${Math.min(x.meta, x.lleva(foto, a))}/${x.meta}`}</i>)}</span></li>;
            })}
          </ul>
          <h3>Regiones</h3>
          <p className="cz-explica">{`Al final, quien más casas tiene en una región gana ${REGLAS.region[0]} puntos, y el segundo, ${REGLAS.region[1]}. Una aldea cuenta por dos.`}</p>
          <p className="cz-explica">{`Quien une su pueblo con Jerusalén gana ${REGLAS.pueblo[0]} puntos, y cada una de las otras calzadas del camino da ${REGLAS.pueblo[1]} a quien la abrió.`}</p>
          <ul className="cz-lista">{REGIONES.map((r, i) => { const p = pueblos[i]; return <li key={r.id}><Losita k={foto.terreno[p.h]} tam={40} pueblo={p} /><span><b>{r.nombre}</b><cite>{r.ref}</cite><small className="cz-falta">{p.a < 0 ? (sinAbrir(p) === 1 ? "Falta 1 calzada" : `Faltan ${sinAbrir(p)} calzadas`) : <>Pueblo unido <Insignia a={p.a} tam={17} /></>}</small></span>{pesos[i].some((n) => n) ? quienes(i) : <small>Sin casas</small>}</li>; })}</ul>
        </Marco>
      )}
      {hoja?.t === "quien" && (
        <Marco titulo="Puntos" cierra={() => setHoja(null)}>
          <header className="jb-quien" style={suyo(hoja.a)}><Cara nombre={asientos[hoja.a].nombre} n={hoja.a} color={FAMILIAS[hoja.a].color} tam={48} /><span><b><Nombre de={asientos[hoja.a].nombre} /></b><small><Insignia a={hoja.a} tam={20} /> {FAMILIAS[hoja.a].nombre}</small></span></header>
          <div className="cz-tiene">
            <div><small>Bienes</small><span>{foto.bienes[hoja.a].map((n, i) => <i key={i}>{n}<Icono i={i} tam={26} /></i>)}</span></div>
            {!ultima && <div><small>En la cosecha recoge</small><span>{recoge(foto, hoja.a, foto.llueve).map((n, i) => <i key={i}>{n}<Icono i={i} tam={26} /></i>)}</span></div>}
          </div>
          <dl className="cz-cuentas">
            {CUENTA.map((nombre, i) => <div key={nombre} data-nada={!foto.cuenta[hoja.a][i] || undefined}><dt>{nombre}</dt><dd>{foto.cuenta[hoja.a][i] || (i === FIESTA && !foto.fin ? <small>{`+${fiestaDe(foto, hoja.a)} al final`}</small> : 0)}</dd></div>)}
            <div className="cz-suma"><dt>Puntos</dt><dd>{puntosDe(foto, hoja.a)}</dd></div>
          </dl>
        </Marco>
      )}
    </>
  );
  return { M, foto, marcas, luz, tocaLugar, interfaz };
}
