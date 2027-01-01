/**
 * «Restaurador de calzadas», sobre la mesa (docs/calzadas.md). Se juega con un dedo: brillan los lugares donde se puede trabajar y, al
 * tocar uno, la ficha de abajo dice qué se puede hacer ahí, cuánto cuesta y qué da. La ficha mide siempre lo mismo, para que el mapa no
 * brinque. Lo que pasa se cuenta en el mapa, una cosa detrás de otra (`MS_C`), y los bienes vuelan de su lugar a quien los recibe.
 */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { Check, CloudRain, Droplets, Footprints, Handshake, Houses, Landmark, Lock, Map as Mapita, MapPin, MapPinHouse, Route, Sun, TreePine, Trophy, Waypoints, Wheat, X, type LucideIcon } from "lucide-react";
import { DESIERTO, ETAPAS, FUENTE, REGIONES, TERRENOS, cuanto, mapaPara } from "@shared/mesa/calzadas-mapa";
import { CALZADAS, CUENTA, ENCARGOS, MS_C, REGLAS, cupo, etapaDe, fiestaDe, llega, loQueFalta, presencia, previa, puedeAyudar, puntosDe, quienJuega, recoge, rinde, type EstadoCalzadas, type EvCalzadas, type Mesa, type VistaCalzadas } from "@shared/mesa/calzadas";
import type { PantallaMesaProps } from "../templo/mesa";
import { Cara, useMiTurno } from "../templo/mesa/vida";
import { golpe, mesaSonido } from "../templo/mesa/mesa-sonido";
import { Sube } from "../Sube";
import { ORO, anillo, brasas, chispas, chispasDe, hojas, quieto, vibra } from "../chispa";
import { Nombre } from "./comun3d";
import { avanzaFoto, fotoDe, lugarDe } from "./calzadas-foto";
import { ALTO_LOSA, BAJA, CUADROS, Calzada, Casa, CasaDeDios, Ciudad, FAMILIAS, Flores, Fuego, GRUESO, Icono, Insignia, LADOS, Losa, Medalla, Moldes, dondeFuego, hexa, maneraDe } from "./calzadas-dibujos";
import "./mesa3d.css";
import "./jubileo.css";
import "./calzadas.css";

type Props = PantallaMesaProps<VistaCalzadas, string>;
type Ev = EvCalzadas & { n: number };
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
const suyo = (a: number) => ({ "--suyo": FAMILIAS[a].color, "--hondo": FAMILIAS[a].hondo }) as CSSProperties;
const LLUVIA = ["#bfe9ff", "#e9fbff", "#7cc7ee"], POLVO = ["#e9d5ae", "#cbb088", "#f6e8c9"];

// ---------------------------------------------------------------- el mapa
/** Dónde va cada lugar en el dibujo y qué vecino tiene de cada lado (−1, la orilla de la mesa). */
function planoDe(personas: number) {
  const M = mapaPara(personas), x = M.x.map((v) => 54 + 100 * v), y = M.y.map((v) => ALTO_LOSA + 13 + BAJA * v);
  const lados = x.map((_, h) => LADOS.map(([dx, dy]) => M.vecinos[h].find((v) => Math.abs(x[v] - x[h] - dx * 2) < 2 && Math.abs(y[v] - y[h] - dy * 2) < 2) ?? -1));
  const limite = lados.map((l, h) => (h === M.centro ? [] : l.flatMap((v, i) => (v >= 0 && v !== M.centro && M.region[v] !== M.region[h] ? [i] : []))));
  return { M, x, y, lados, limite, ancho: Math.max(...x) + 54, alto: Math.max(...y) + ALTO_LOSA + 3 };
}
type Plano = ReturnType<typeof planoDe>;
const de = (bits: number) => [0, 1, 2, 3, 4, 5].filter((i) => bits & (1 << i));

/** Un lugar con todo lo que tiene encima. Solo se vuelve a dibujar cuando algo suyo cambió. */
const Lugar = memo(function Lugar({ x, y, k, v, casa, alto, via, hacia, limite, etapa, orden }: { x: number; y: number; k: number; v: number; casa: number; alto: number; via: number; hacia: number; limite: number[]; etapa: number; orden: number }) {
  const centro = k === 9, sube = k < 0 ? 4 : GRUESO, primero = useRef(k);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={k === primero.current ? "cz-pone" : "cz-sale"} key={k} style={{ "--o": orden } as CSSProperties}>
        <Losa k={k < 0 ? 5 : k} v={v} sube={sube} suyo={casa < 0 ? undefined : casa} llena={casa < 0 && !centro} limite={limite}>
          {k === DESIERTO && casa >= 0 && <g className="cz-brota"><Flores /></g>}
          {(via >= 0 || centro) && <g className="cz-via"><Calzada a={centro ? null : via} hacia={de(hacia)} y0={centro ? 24 : undefined} /></g>}
        </Losa>
        <g transform={`translate(0 ${-sube})`}>
          {centro && <><Ciudad parte="atras" /><g transform="translate(0 3) scale(1.24)"><g className="cz-obra" key={etapa}><CasaDeDios n={etapa} /></g></g><Ciudad parte="delante" /></>}
          {casa >= 0 && <g className="cz-casa" key={alto}><Casa a={casa} alto={alto} /></g>}
        </g>
      </g>
    </g>
  );
});
/** Cuál dibujo de la casa de Dios toca: el de la última etapa hecha (en la partida corta se saltan algunas). */
const obraVista = (e: Mesa) => (e.etapa ? REGLAS.obra[e.cosechas][e.etapa - 1][0] + 1 : 0);

function Tierra({ f, p }: { f: Mesa; p: Plano }) {
  const { M } = p;
  return (
    <svg viewBox={`0 0 ${p.ancho} ${p.alto}`} className="cz-tierra" aria-hidden="true">
      {M.x.map((_, h) => {
        const k = f.terreno[h], hay = f.via[h] >= 0 || h === M.centro;
        const hacia = hay ? p.lados[h].reduce((s, v, i) => s | (v >= 0 && (f.via[v] >= 0 || (v === M.centro && h !== M.centro)) ? 1 << i : 0), 0) : 0;
        return <Lugar key={h} x={p.x[h]} y={p.y[h]} k={k} v={k < 0 ? h % 3 : k > 4 ? 0 : maneraDe(h, k)} casa={f.casa[h]} alto={f.alto[h]} via={f.via[h]} hacia={hacia} limite={p.limite[h]} etapa={h === M.centro ? obraVista(f) : 0} orden={M.y[h] + M.x[h] / 3} />;
      })}
    </svg>
  );
}

// ---------------------------------------------------------------- las piezas de los botones
/** Lo que cuesta algo, con sus bienes. Con `hay`, queda en rojo lo que no alcanza. */
const Costo = ({ b, hay }: { b: readonly number[]; hay?: readonly number[] }) => <span className="cz-costo" role="img" aria-label={b.flatMap((n, i) => (n ? [cuanto(n, i)] : [])).join(" · ")}>{b.map((n, i) => n > 0 && <i key={i} data-falta={(hay && hay[i] < n) || undefined}>{n}<Icono i={i} tam={17} /></i>)}</span>;
const Mas = ({ n }: { n: number }) => <em className="cz-mas">+{n}</em>;
/** Lo que se levanta con cada trabajo, del color de la familia. */
function Pieza({ que, a }: { que: Trabajo; a: number }) {
  return (
    <svg viewBox={que === "x" ? "-50 -56 100 104" : que === "c" ? "-52 -26 104 54" : que === "k" ? "-30 -42 68 54" : "-46 -48 88 62"} className="cz-pieza" aria-hidden="true">
      {que === "x" ? <Losa k={5} v={0} sube={7} llena={false} /> : que === "c" ? <Calzada a={a} hacia={[0, 1]} y0={0} /> : <Casa a={a} alto={que === "k" ? 1 : 2} />}
    </svg>
  );
}
const Losita = ({ k, tam = 26 }: { k: number; tam?: number }) => <svg viewBox="-50 -56 100 104" width={tam} height={tam * 1.04} aria-hidden="true" className="cz-losita"><Losa k={k < 0 ? 5 : k} v={0} sube={7} llena={k < 5}>{null}</Losa></svg>;
/** El brillo de un lugar donde se puede trabajar. */
const Brillo = ({ en }: { en: string }) => <g transform={en}><path d={hexa(0.94, 6)} /><path d={hexa(0.94, 6)} /></g>;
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

export function CalzadasPlana({ vista, jugadas, miAsiento, juegan, asientos, jugar, ocupado }: Props) {
  const raiz = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLDivElement>(null), rollo = useRef<HTMLDivElement>(null);
  const p = useMemo(() => planoDe(asientos.length), [asientos.length]), { M } = p;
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
  const cuenta = useRef({ foto, cola: [] as Ev[], visto: vista.ev, reloj: 0 });
  const verdad = useRef(vista);
  verdad.current = vista;
  const punto = (h: number): [number, number] => {
    const r = lienzo.current!.getBoundingClientRect();
    return [r.left + (p.x[h] / p.ancho) * r.width, r.top + ((p.y[h] - 14) / p.alto) * r.height];
  };
  /** En la ventana chica de la ciudad el mapa no cabe entero y se arrastra: aquí se corre hasta un lugar. */
  const muestra = (h: number, behavior: ScrollBehavior) => {
    const r = rollo.current!;
    if (r.scrollHeight > r.clientHeight + 4) r.scrollTo({ top: (p.y[h] / p.alto) * r.scrollHeight - r.clientHeight / 2, behavior });
  };
  useLayoutEffect(() => muestra(M.centro, "instant"), [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const placa = (a: number) => raiz.current?.querySelector(`[data-de="${a}"]`);
  const medio = (el: Element | null | undefined): [number, number] | null => {
    const r = el?.getBoundingClientRect();
    return r ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  /** Dónde guarda sus bienes: los míos, abajo; los de los demás, en su placa. */
  const guarda = (a: number, i: number) => medio((a === miAsiento && raiz.current?.querySelector(`[data-bien="${i}"]`)) || placa(a));
  const vuela = (i: number, desde: [number, number] | null, hasta: [number, number] | null, n = 1, espera = 0) => {
    const r = raiz.current;
    if (!r || !desde || !hasta || quieto()) return;
    const m = r.getBoundingClientRect(), [x0, y0, x1, y1] = [desde[0] - m.left, desde[1] - m.top, hasta[0] - m.left, hasta[1] - m.top];
    for (let k = 0; k < Math.min(n, 5); k++) {
      const o = document.createElement("i"), lado = (k % 2 ? 1 : -1) * (14 + k * 6);
      o.className = "cz-vuela";
      o.innerHTML = `<svg viewBox="0 0 24 24"><use href="#cz-b${i}"/></svg>`;
      r.append(o);
      o.animate(
        [{ transform: `translate(${x0}px,${y0}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x0 + lado}px,${y0 - 30}px) scale(1.25)`, opacity: 1, offset: 0.28 }, { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1, offset: 0.93 }, { transform: `translate(${x1}px,${y1}px) scale(.2)`, opacity: 0 }],
        { duration: 760 + k * 50, delay: espera + k * 70, easing: "cubic-bezier(.5,0,.35,1)", fill: "backwards" },
      ).onfinish = () => o.remove();
    }
  };
  /** Lo que se oye y se ve con cada cosa. */
  const celebra = (ev: Ev, antes: Mesa, f: Mesa) => {
    const h = lugarDe(ev), mia = "a" in ev && ev.a === miAsiento;
    if (h !== null && !mia) muestra(h, quieto() ? "instant" : "smooth");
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
      setSaltos((s) => [...s.slice(-8), ...l]);
      const ids = new Set(l.map((x) => x.id));
      setTimeout(() => setSaltos((s) => s.filter((x) => !ids.has(x.id))), 1500);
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
      avanza(ev, true);
      c.reloj = window.setTimeout(sigue, MS_C[ev.t]);
      return;
    }
    c.reloj = 0;
    setFoto((c.foto = fotoDe(verdad.current)));
    setPasa(null);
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
  /** La cosecha y la cuenta del final se miran con calma: toman la ficha entera, y un toque en el mapa las salta. */
  const sale = pasa?.t === "cosecha" || pasa?.t === "sobra" || pasa?.t === "region" || pasa?.t === "fiesta" ? pasa : null;
  /** Me toca cuando lo que se ve ya llegó a mi turno: no antes de contar la cosecha ni lo que hizo la computadora. */
  const mio = miAsiento !== null && juegan.includes(miAsiento) && quienJuega(vista) === miAsiento && foto.cosecha === vista.cosecha && foto.van === vista.van && !foto.fin && !sale;
  const yo = miAsiento ?? juega ?? 0, v: Mesa = mio ? vista : foto;
  /** En la última ronda ya no se recoge: lo que sobra va a la casa de Dios, y la lluvia decide cuánto vale la fiesta. */
  const ultima = v.cosecha >= v.cosechas;
  useMiTurno(mio);
  useEffect(() => {
    setTrabajo(null);
    setLugar(null);
    setCierre(false);
    if (!mio) return;
    setHoja(null);
    setDicho({ t: "turno", a: miAsiento!, c: vista.cosecha, n: vista.ev });
  }, [mio, miAsiento]); // eslint-disable-line react-hooks/exhaustive-deps
  const puede = (j: string) => mio && jugadas.includes(j);
  const donde = (t: Trabajo) => (mio ? jugadas.flatMap((j) => (j[0] === t ? [+j.slice(1)] : [])) : []);
  /** Lo que se podría hacer en un lugar, aunque todavía no alcance (con el porqué). */
  const enLugar = (h: number): { j: string; t: Trabajo; no: string | null }[] => {
    if (h === M.centro) return [];
    const l: Trabajo[] = v.terreno[h] < 0 ? ["x"] : [...(v.via[h] < 0 ? ["c" as const] : []), ...(v.casa[h] < 0 && v.terreno[h] !== FUENTE ? ["k" as const] : []), ...(v.casa[h] === yo && v.alto[h] === 1 ? ["a" as const] : [])];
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
  const tocaMapa = (ev: MouseEvent) => {
    if (sale) return apura(), setFoto((cuenta.current.foto = fotoDe(verdad.current)));
    const r = lienzo.current!.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * p.ancho, y = ((ev.clientY - r.top) / r.height) * p.alto + 7;
    const d = (h: number) => Math.hypot(p.x[h] - x, (p.y[h] - y) * 1.1), h = M.x.reduce((m, _, i) => (d(i) < d(m) ? i : m), 0);
    if (d(h) < 58) toca(h);
    else (setLugar(null), setTrabajo(null));
  };
  /** Con el teclado: enfocar un lugar lo elige; Entrar hace lo único que se puede ahí o pasa a los botones de la ficha. */
  const enfoca = (h: number) => {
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
  const texto = (ev: Ev): ReactNode => {
    const soy = "a" in ev && ev.a === miAsiento;
    switch (ev.t) {
      case "explora": return <>{soy ? <span>Hallaste:</span> : <>{nom(ev.a)} <span>halló:</span></>} <b>{TERRENOS[ev.k].nombre}</b>{ev.b !== null && <Costo b={[0, 1, 2].map((i) => +(i === ev.b))} />}</>;
      case "calzada": return soy ? <span>Abriste una calzada</span> : <>{nom(ev.a)} <span>abrió una calzada</span></>;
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
  const quienes = (r: number) => <span className="cz-pesos">{pesos[r].map((n, a) => n > 0 && <i key={a} style={suyo(a)}><Insignia a={a} tam={17} />{n}</i>)}</span>;
  const boton = ({ j, t, no }: { j: string; t: Trabajo; no: string | null }) => {
    const q = no === null ? previa(vista, j) : null, h = +j.slice(1), da = t === "k" && v.terreno[h] === DESIERTO ? HACE.k.da + REGLAS.deDesierto : HACE[t].da;
    return (
      <button key={t} type="button" className="cz-hace" data-que={t} data-elige={elige?.j === j || undefined} disabled={no !== null || ocupado} onClick={() => haz(j)} title={no || undefined} data-testid={`calzadas-${j}`}>
        <Pieza que={t} a={yo} />
        <span><b>{HACE[t].nombre}</b>{t === "x" ? <small>Da un bien o un punto</small> : t === "c" ? <small>Gratis</small> : <Costo b={q?.paga ?? HACE[t].costo} hay={no === null ? undefined : v.bienes[yo]} />}</span>
        {(da > 0 || !!q?.encargos.length) && <span className="cz-gana">{da > 0 && <Mas n={da} />}{q?.encargos.map((i) => <em key={i} className="cz-mas" data-encargo-si=""><Check aria-hidden="true" />+{REGLAS.encargo[vista.cumplidos[i].length ? 1 : 0]}</em>)}</span>}
      </button>
    );
  };
  /** Lo que conviene saber del lugar elegido: primero lo que se pagaría de más, después lo que da. */
  const nota = (h: number): ReactNode => {
    const q = elige ? previa(vista, elige.j) : vale.map((x) => previa(vista, x.j)).find((x) => x.cambios.length || x.vecino !== null);
    if (q?.cambios.length) return <span>{q.cambios[0]}</span>;
    if (q && q.vecino !== null) return <>{nom(q.vecino)} <span>recibe 1 bien por su calzada</span></>;
    const k = v.terreno[h], d = v.casa[h], via = v.via[h], solo = (n: number) => <Costo b={[0, 1, 2].map((i) => (i === k ? n : 0))} />;
    if (k < 0) return vale.length ? <span className="cz-bolsa"><span>Puede salir</span>{v.bolsa.map((n, i) => n > 0 && <i key={i} title={TERRENOS[i].nombre}><Losita k={i} tam={17} />{n}</i>)}</span> : <span>Hasta aquí no llega ninguna calzada</span>;
    const nuevos = M.vecinos[h].filter((x) => x !== M.centro && !llega(v, x)).length;
    if (vale.length === 1 && vale[0].t === "c" && nuevos) return <span>{nuevos === 1 ? "Abre paso a 1 lugar más" : `Abre paso a ${nuevos} lugares más`}</span>;
    if (k === FUENTE) return <span>Las casas de al lado cosechan 1 más</span>;
    if (k === DESIERTO && d < 0) return <span>Sin cosecha, pero vale el doble</span>;
    if (d >= 0) {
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
        <p className="cz-titulo">{sale.t === "cosecha" ? <><b>{sale.llueve ? "¡Llovió! Se recoge todo" : "No llovió: se recoge la mitad"}</b> <cite>{sale.llueve ? "Mateo 5:45" : "Hageo 1:6"}</cite></> : sale.t === "sobra" ? <b>Lo que sobró va a la casa de Dios</b> : sale.t === "region" ? <><span>Más casas en</span> <b>{REGIONES[sale.r].nombre}</b></> : <><b>La fiesta</b> <span>Las casas con calzada</span></>}</p>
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
              <Icono i={i} tam={26} /><span><b>{["Madera", "Piedra", "Trigo"][i]}</b><small>{`Tienes ${vista.bienes[yo][i]}`}{!vista.ayudo[yo] && vista.bienes[yo][i] > 0 && <Mas n={REGLAS.deAyuda} />}</small></span>
            </button>
          ))}
        </div>
      </>
    );
  } else if (lugar !== null) {
    tipo = "lugar";
    const k = v.terreno[lugar], t = TERRENOS[k], r = M.region[lugar];
    ficha = (
      <>
        <header className="cz-donde">
          <Losita k={k} tam={42} />
          <span>
            <b>{k < 0 ? "Lugar cubierto" : t.nombre}</b> <small><MapPin aria-hidden="true" />{REGIONES[r].nombre}</small>{quienes(r)}
            <span className="cz-nota">{nota(lugar)}</span>
          </span>
          <button type="button" className="cz-cierra" onClick={() => setLugar(null)} aria-label="Cerrar"><X aria-hidden="true" /></button>
        </header>
        {mio && aqui.length ? <div className="cz-acciones" data-son={aqui.length}>{aqui.map(boton)}</div> : <p className="cz-cuento">{k < 0 ? "Para llegar, abre una calzada en un lugar de al lado. Junto a Jerusalén siempre se puede." : t.texto} {k >= 0 && <cite>{t.ref}</cite>}</p>}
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
        <p role="status">{dicho && texto(dicho)}</p>
      </div>
    );
  }

  // ---------------------------------------------------------------- lo que se marca en el mapa
  const activos = !mio || enObra ? [] : trabajo && trabajo !== "o" ? donde(trabajo) : lugar === null ? [...new Set(TRABAJOS.flatMap(donde))] : [];
  const fuerte = mio && !!trabajo && trabajo !== "o", hondo = pasa ? lugarDe(pasa) : null, region = pasa?.t === "region" ? pasa : null;
  const en = (h: number, k = 0) => `translate(${p.x[h]} ${p.y[h] - (foto.terreno[h] < 0 ? 4 : GRUESO) - k})`;
  const gana = region && region.p.indexOf(Math.max(...region.p)), sigueEtapa = etapaDe(foto), luz = obraVista(foto);
  const gana1 = ultima ? [0, 0, 0] : recoge(v, yo, v.llueve);
  const dichoYa = dicho && texto(dicho);
  return (
    <div ref={raiz} className="m3" data-juego="calzadas" data-lista="" data-testid="mesa-calzadas" data-contando={contando || undefined} data-llueve={foto.llueve || undefined}>
      <Moldes />
      <div className="cz">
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
              <b>{ultima ? "Última ronda" : `Cosecha ${foto.cosecha} de ${foto.cosechas}`}</b>
              <span aria-hidden="true">{foto.orden.map((a, i) => <i key={a} data-va={i < foto.van ? "ya" : i === foto.van ? "si" : undefined}><Insignia a={a} tam={16} /></i>)}{ultima ? <Trophy /> : <Wheat />}</span>
            </button>
            <button type="button" className="cz-etapa" data-llueve={foto.llueve || undefined} onClick={() => setHoja({ t: "obra" })} data-testid="calzadas-obra">
              <b>{sigueEtapa === null ? "La dedicación" : ETAPAS[foto.llueve ? Math.max(0, luz - 1) : sigueEtapa].nombre}</b>
              <span>{foto.llueve ? <><CloudRain aria-hidden="true" /> <small>¡Llueve!</small></> : sigueEtapa === null ? <small>Terminada</small> : <><Puntitos n={foto.obra} de={cupo(foto)} clase="cz-piedras" /><i className="sr-only">{`${foto.obra} de ${cupo(foto)}`}</i></>}</span>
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

        <div className="cz-mapa">
          <div ref={rollo} className="cz-rollo">
            <div ref={lienzo} className="cz-lienzo" style={{ "--prop": p.ancho / p.alto } as CSSProperties} onClick={tocaMapa} data-testid="calzadas-mapa">
              <Tierra f={foto} p={p} />
              <svg viewBox={`0 0 ${p.ancho} ${p.alto}`} className="cz-marcas" aria-hidden="true">
                {luz > 0 && <g transform={`translate(${p.x[M.centro]} ${p.y[M.centro] - GRUESO + 3}) scale(1.24)`}><g transform={`translate(${dondeFuego(luz)})`}><g className="cz-fuego"><Fuego /></g></g></g>}
                {fuerte && M.x.map((_, h) => !activos.includes(h) && h !== lugar && <path key={h} d={hexa(0.98)} transform={en(h)} className="cz-apaga" />)}
                {activos.length > 0 && <g className="cz-brilla" data-fuerte={fuerte || undefined}>{activos.map((h) => <Brillo key={h} en={en(h)} />)}</g>}
                {enObra && <g className="cz-brilla" data-fuerte="" data-centro=""><Brillo en={en(M.centro)} /></g>}
                {region && M.region.map((r, h) => r === region.r && <path key={h} d={hexa(0.97)} transform={en(h)} className="cz-region" style={suyo(gana!)} />)}
                {pasa?.t === "fiesta" && foto.casa.map((d, h) => d >= 0 && foto.via[h] >= 0 && <path key={h} d={hexa(0.93, 6)} transform={en(h)} className="cz-region" style={suyo(d)} />)}
                {lugar !== null && <g transform={en(lugar)} className="cz-elegido" data-no={(!aqui.length && mio) || undefined}><path d={hexa(0.95, 6)} /></g>}
                {elige && elige.t !== "x" && <g transform={en(lugar!)} className="cz-sombra">{elige.t === "c" ? <Calzada a={yo} hacia={p.lados[lugar!].flatMap((q, i) => (q >= 0 && (foto.via[q] >= 0 || q === M.centro) ? [i] : []))} /> : <Casa a={yo} alto={elige.t === "k" ? 1 : 2} />}</g>}
                {hondo !== null && "a" in pasa! && pasa!.a !== null && !Array.isArray(pasa!.a) && <g key={pasa!.n} transform={en(hondo)} className="cz-pasa" style={suyo(pasa!.a as number)}><path d={hexa(0.95, 6)} />{pasa!.a !== miAsiento && <g className="cz-cae"><Medalla a={pasa!.a as number} r={17} /></g>}</g>}
              </svg>
              {region && <p className="cz-letrero" key={region.r} style={{ ...suyo(gana!), left: `${(M.region.reduce((s, r, h) => s + (r === region.r ? p.x[h] : 0), 0) / M.region.filter((r) => r === region.r).length / p.ancho) * 100}%`, top: `${(M.region.reduce((s, r, h) => s + (r === region.r ? p.y[h] : 0), 0) / M.region.filter((r) => r === region.r).length / p.alto) * 100}%` }}>{REGIONES[region.r].nombre}</p>}
            </div>
          </div>
          <i className="cz-lluvia" aria-hidden="true" />
          {pasa?.t === "etapa" && (
            <div className="cz-tarjeta" key={`etapa${pasa.n}`} role="status">
              <svg viewBox={CUADROS[pasa.k + 1]} aria-hidden="true"><CasaDeDios n={pasa.k + 1} /><g transform={`translate(${dondeFuego(pasa.k + 1)})`}><g className="cz-fuego"><Fuego /></g></g></svg>
              <h3>{ETAPAS[pasa.k].nombre}</h3>
              <p>{pasa.k === 4 ? "¡La casa de Dios está terminada!" : "Etapa completa: va a llover para todos."}</p>
              <cite>{ETAPAS[pasa.k].ref}</cite>
            </div>
          )}
          <p className="m3-pista cz-dicho" role="status" data-vacia={!dichoYa || tipo === "espera" || undefined} data-turno={dicho?.t === "turno" || undefined} key={`dicho${dicho?.n}`}>{dichoYa}</p>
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
      </div>

      {hoja?.t === "cosecha" && (
        <Marco titulo={ultima ? "La última ronda" : "La cosecha"} cierra={() => setHoja(null)}>
          <h3>{ultima ? "La última ronda" : "La cosecha"}</h3>
          <p className="cz-explica">{ultima ? "Ya no se recoge. Cuando todos jueguen, lo que sobre va a la casa de Dios, y se cuentan las regiones y la fiesta de las casas con calzada." : "Cuando todos jugaron su turno, cada casa da lo de su tierra. La aldea da el doble, y una fuente al lado da 1 más."}</p>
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
          <p className="cz-explica">{ultima ? "Cada quien puede ayudar con un bien en su turno. Si entre todos completan la etapa, llueve y la fiesta del final da todos sus puntos; si no, da la mitad." : "Cada quien puede ayudar con un bien en su turno. Si entre todos completan la etapa, llueve y en la cosecha todos recogen todo; si no, se recoge la mitad."}</p>
          <ol className="cz-etapas">
            {REGLAS.obra[foto.cosechas].map(([k, mas], i) => (
              <li key={k} data-va={i < foto.etapa ? "ya" : i === foto.etapa ? "si" : undefined}>
                <svg viewBox={CUADROS[k + 1]} aria-hidden="true"><CasaDeDios n={k + 1} /></svg>
                <span><b>{ETAPAS[k].nombre}</b><cite>{ETAPAS[k].ref}</cite></span>
                {i < foto.etapa ? <Check aria-label="Terminada" /> : i === foto.etapa ? <em>{foto.obra}/{asientos.length + mas}</em> : <Lock aria-label="Todavía no" />}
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
          <ul className="cz-lista">{REGIONES.map((r, i) => <li key={r.id}><MapPinHouse aria-hidden="true" /><span><b>{r.nombre}</b><cite>{r.ref}</cite></span>{pesos[i].some((n) => n) ? quienes(i) : <small>Sin casas</small>}</li>)}</ul>
        </Marco>
      )}
      {hoja?.t === "quien" && (
        <Marco titulo="Puntos" cierra={() => setHoja(null)}>
          <header className="jb-quien" style={suyo(hoja.a)}><Cara nombre={asientos[hoja.a].nombre} n={hoja.a} color={FAMILIAS[hoja.a].color} tam={48} /><span><b><Nombre de={asientos[hoja.a].nombre} /></b><small><Insignia a={hoja.a} tam={20} /> {FAMILIAS[hoja.a].nombre}</small></span></header>
          <div className="cz-tiene">
            <div><small>Tiene</small><span>{foto.bienes[hoja.a].map((n, i) => <i key={i}>{n}<Icono i={i} tam={26} /></i>)}</span></div>
            {!ultima && <div><small>En la cosecha recoge</small><span>{recoge(foto, hoja.a, foto.llueve).map((n, i) => <i key={i}>{n}<Icono i={i} tam={26} /></i>)}</span></div>}
          </div>
          <dl className="cz-cuentas">
            {CUENTA.map((nombre, i) => <div key={nombre} data-nada={!foto.cuenta[hoja.a][i] || undefined}><dt>{nombre}</dt><dd>{foto.cuenta[hoja.a][i] || (i === 7 && !foto.fin ? <small>{`+${fiestaDe(foto, hoja.a)} al final`}</small> : 0)}</dd></div>)}
            <div className="cz-suma"><dt>Puntos</dt><dd>{puntosDe(foto, hoja.a)}</dd></div>
          </dl>
        </Marco>
      )}
      <div className="m3-teclas m3-lista" role="group" aria-label="Los lugares">
        {M.x.map((_, h) => <button key={h} type="button" onFocus={() => enfoca(h)} onClick={() => teclea(h)} data-testid={`calzadas-lugar-${h}`}>{h === M.centro ? "Jerusalén" : <>{REGIONES[M.region[h]].nombre} · {foto.terreno[h] < 0 ? "Lugar cubierto" : TERRENOS[foto.terreno[h]].nombre}{(foto.casa[h] >= 0 || foto.via[h] >= 0) && <i className="sr-only"> · {foto.casa[h] < 0 ? "Calzada" : foto.alto[h] === 2 ? "Aldea" : "Casa"} · <Nombre de={asientos[foto.casa[h] < 0 ? foto.via[h] : foto.casa[h]].nombre} /></i>}</>}</button>)}
      </div>
    </div>
  );
}
