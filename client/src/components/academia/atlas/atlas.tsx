// El atlas bíblico dentro de una lección (26-dic-2026): un mapa dibujado por nosotros que va de lugar en lugar. Arriba, el
// dibujo; abajo, lo que pasó allí con su cita, y dos botones para seguir. En grande se puede mover y acercar con los
// dedos. El contenido llega del servidor (server/academia/atlas/); las costas están en tierra.ts y los estilos en atlas.css.
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as Puntero, type ReactNode, type Ref } from "react";
import { Link } from "wouter";
import { useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, Info, Map as IconoMapa, Maximize2, Minimize2, Route } from "lucide-react";
import { aLat, aX, aY, dentroDe, encuadrar, encuadreDe, GRADO, type Camara, type CapaVista, type Coordenada, type Encuadre, type MapaVista, type ParadaVista, type PlanoVista, type RotuloVista } from "@shared/academia-atlas";
import { MANCHAS } from "./tierra";
import { camino, curva, enPantalla, escala, lienzo, medir, montesPara, olvidarMedidas, piezasDe, recta, repartir, type Nombre, type Puesto } from "./dibujo";
import "./atlas.css";

const MARGEN = { arriba: 30, derecha: 30, abajo: 34, izquierda: 30 };

/** El tamaño de una caja, al día. */
export function useMedida(ref: React.RefObject<HTMLElement | null>) {
  const [m, setM] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medirla = () => setM((x) => (x.w === el.clientWidth && x.h === el.clientHeight ? x : { w: el.clientWidth, h: el.clientHeight }));
    medirla();
    const ojo = new ResizeObserver(medirla);
    ojo.observe(el);
    return () => ojo.disconnect();
  }, [ref]);
  return m;
}

/** Las letras de la página, para medir cada nombre antes de dibujarlo (y otra vez cuando terminan de bajar). */
export function useLetras(ref: React.RefObject<HTMLElement | null>) {
  const [f, setF] = useState({ ui: "Inter, sans-serif", serif: "Georgia, serif", v: 0 });
  useEffect(() => {
    if (!ref.current) return;
    const s = getComputedStyle(ref.current);
    const ui = s.getPropertyValue("--sa-ui").trim() || "Inter, sans-serif", serif = s.getPropertyValue("--font-ac-lectura").trim() || "Georgia, serif";
    let sigue = true;
    const poner = () => { if (sigue) { olvidarMedidas(); setF((x) => ({ ui, serif, v: x.v + 1 })); } };
    poner();
    void Promise.all([`700 12px ${ui}`, `800 13px ${ui}`, `italic 500 13px ${serif}`].map((l) => document.fonts?.load(l).catch(() => null))).then(poner);
    return () => { sigue = false; };
  }, [ref]);
  return useMemo(() => ({ v: f.v, lugar: `700 12.5px ${f.ui}`, letrero: `700 13px ${f.ui}`, aqui: `800 13.5px ${f.ui}`, region: `800 11px ${f.ui}`, mar: `italic 500 13px ${f.serif}` }), [f]);
}

/** La cámara va de un lugar a otro sin saltos (o salta, si la persona pidió menos movimiento o cambió el tamaño). */
function useCamara(meta: Camara, w: number, h: number, quieto: boolean): Camara {
  const [cam, setCam] = useState(meta);
  const actual = useRef(meta);
  const antes = useRef({ w, h });
  useLayoutEffect(() => {
    const de = actual.current;
    const otroTamano = antes.current.w !== w || antes.current.h !== h;
    antes.current = { w, h };
    const poner = (c: Camara) => { actual.current = c; setCam(c); };
    if (quieto || otroTamano || document.visibilityState !== "visible" || !Number.isFinite(de.k) || de.k <= 0) { poner(meta); return; }
    const centro = (c: Camara) => [(w / 2 - c.dx) / c.k, (h / 2 - c.dy) / c.k];
    const [x0, y0] = centro(de), [x1, y1] = centro(meta);
    let cuadro = 0;
    let inicio = 0;
    const mover = (t: number) => {
      inicio ||= t;
      const u = Math.min(1, (t - inicio) / 720);
      const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
      if (u >= 1) return poner(meta);
      const k = Math.exp(Math.log(de.k) + (Math.log(meta.k) - Math.log(de.k)) * e);
      poner({ k, dx: w / 2 - (x0 + (x1 - x0) * e) * k, dy: h / 2 - (y0 + (y1 - y0) * e) * k });
      cuadro = requestAnimationFrame(mover);
    };
    cuadro = requestAnimationFrame(mover);
    return () => cancelAnimationFrame(cuadro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.k, meta.dx, meta.dy, w, h, quieto]);
  return cam;
}

/** Tres formas de monte, para que una cordillera no parezca una fila de pirámides: la silueta y su lado en sombra. */
const MONTES = [
  ["M-10 5C-7.6 3.8-6.2.4-3.9-2.8-2.7-4.5-1.2-6.3 0-6.1 1.5-5.9 2.1-3.9 3.5-2.4 5.4-.3 7 3.7 10 5Z", "M0-6.1C1.5-5.9 2.1-3.9 3.5-2.4 5.4-.3 7 3.7 10 5H3C3.6 3.2 1.4 2.4 2 .5 2.5-1 .5-2.6 0-6.1Z"],
  ["M-10.5 5C-8.6 4.2-7.6 1.6-5.8-.4-4.7-1.6-3.8-1.2-2.9-2.4-1.7-4-.4-5.4.9-5.1 2.6-4.7 3-2.6 4.6-1 6.6 1 7.8 4 10.5 5Z", "M.9-5.1C2.6-4.7 3-2.6 4.6-1 6.6 1 7.8 4 10.5 5H4C4.2 3.4 2.2 2.6 2.6.9 2.9-.6 1.2-2 .9-5.1Z"],
  ["M-9.5 5C-7.2 3.9-6-.2-4.2-3-3.2-4.5-1.9-4.9-1-3.7-.3-2.8.2-2.4 1-3 2.2-3.9 3.4-3.1 4.3-1.6 5.7.7 6.8 4.1 9.5 5Z", "M-2.4-4.6C-1.9-4.7-1.4-4.3-1-3.7-.3-2.8.2-2.4 1-3 2.2-3.9 3.4-3.1 4.3-1.6 5.7.7 6.8 4.1 9.5 5H3.4C4 3 2 2.2 2.2.7 1.4 1.4.4 1.3-.4.2-1.3-1-2.4-2.4-2.4-4.6Z"],
] as const;

/** Lo que no cambia al moverse: el agua, la tierra con sus tonos, los ríos y los montes. */
export const Tierra = memo(function Tierra({ id, cerca, k }: { id: string; cerca: number; k: number }) {
  const l = lienzo();
  const montes = useMemo(() => montesPara(k), [k]);
  return (
    <>
      <g className="atl-orillas">
        <path d={l.tierra + l.islas} data-a="3" />
        <path d={l.tierra + l.islas} data-a="2" />
        <path d={l.tierra + l.islas} data-a="1" />
      </g>
      <path className="atl-suelo" d={l.tierra} fillRule="evenodd" />
      <g clipPath={`url(#${id}t)`}>
        {MANCHAS.map((m, i) => (
          <ellipse key={i} cx={aX(m.centro[0])} cy={aY(m.centro[1])} rx={aX(m.radio[0])} ry={(aY(m.centro[1] - m.radio[1]) - aY(m.centro[1] + m.radio[1])) / 2} fill={`url(#${id}${m.tono})`} opacity={m.fuerza} />
        ))}
      </g>
      <path className="atl-costa" d={l.tierra} />
      <path className="atl-isla" d={l.islas} />
      {l.rios.map((r) => cerca >= r.desde && <path key={r.id} className="atl-rio" d={r.d} strokeWidth={r.peso * (cerca > 90 ? 1.35 : 1)} />)}
      {l.lagos.map((x) => <path key={x.id} className="atl-lago" d={x.d} />)}
      <g className="atl-montes">
        {montes.map((m, i) => {
          const [silueta, sombra] = MONTES[i % 3];
          return (
            <g key={i} transform={`translate(${aX(m.en[0]).toFixed(2)} ${aY(m.en[1]).toFixed(2)}) scale(${((m.alto * 0.5) / k).toFixed(4)})`}>
              <path className="atl-monte" d={silueta} />
              <path className="atl-ladera" d={sombra} />
            </g>
          );
        })}
      </g>
    </>
  );
});

/** El plano de una ciudad o de un edificio, en el mismo sitio donde los mapas llevan la tierra. */
export const Plano = memo(function Plano({ id, plano }: { id: string; plano: PlanoVista }) {
  const { origen, piezas } = useMemo(() => piezasDe(plano), [plano]);
  return (
    <g transform={`translate(${origen[0]} ${origen[1]}) scale(.001)`}>
      <pattern id={`${id}casas`} width="96" height="84" patternUnits="userSpaceOnUse" patternTransform="rotate(9)">
        <path className="atl-casas" d="M6 8h25v19H6zM38 5h21v27H38zM67 11h20v17H67zM11 39h19v28H11zM37 44h29v18H37zM73 38h15v30H73z" />
      </pattern>
      {piezas.map((p, i) => (
        <g key={i} className="atl-pieza" data-clase={p.clase}>
          <path d={p.d} />
          {p.clase === "ciudad" && <path d={p.d} style={{ fill: `url(#${id}casas)` }} />}
          {(p.clase === "muro" || p.clase === "lino") && <path className="atl-postes" d={p.d} />}
        </g>
      ))}
    </g>
  );
});

/** Los recortes y los tonos que usa el dibujo de la tierra. */
export const Tonos = ({ id }: { id: string }) => (
  <defs>
    <clipPath id={`${id}t`}><path d={lienzo().tierra + lienzo().islas} clipRule="evenodd" /></clipPath>
    {(["verde", "seco", "vivo"] as const).map((t) => (
      <radialGradient key={t} id={`${id}${t}`}><stop className={`atl-${t}`} offset="0" stopOpacity="1" /><stop className={`atl-${t}`} offset=".55" stopOpacity=".62" /><stop className={`atl-${t}`} offset="1" stopOpacity="0" /></radialGradient>
    ))}
  </defs>
);
/** La distancia a la que se dibujan los montes: cambia por escalones, para no rehacerlos en cada cuadro. */
export const detalleDe = (k: number) => 2 ** (Math.round(Math.log2(k) * 3) / 3);

type Letras = ReturnType<typeof useLetras>;
/** Lo que ocupa el nombre de una región, de un mar o de un pueblo. */
export function medidaDeRotulo(r: RotuloVista, letra: Letras): { ancho: number; alto: number } {
  const lineas = r.texto.split("\n");
  return { ancho: Math.max(...lineas.map((t) => (r.clase === "mar" ? medir(t, letra.mar) : medir(r.clase === "region" ? t.toUpperCase() : t, letra.region) + t.length * (r.clase === "region" ? 1.6 : 0.2)))), alto: 14 * lineas.length };
}
export function Rotulo({ r, x, y }: { r: RotuloVista; x: number; y: number }) {
  const ls = r.texto.split("\n");
  return <text className="atl-rotulo" data-clase={r.clase} x={x} y={y} textAnchor="middle">{ls.map((t, j) => <tspan key={j} x={x} dy={j === 0 ? `${0.35 - (ls.length - 1) * 0.5}em` : "1.05em"}>{r.clase === "region" ? t.toUpperCase() : t}</tspan>)}</text>;
}

/** Lo que la parada enseña: su recorrido y sus lugares, con el lugar de donde se viene. */
function vistaDeParada(mapa: MapaVista, capa: CapaVista, n: number): Encuadre {
  const p = capa.paradas[n];
  if (p.vista) return p.vista;
  const suyos = [...p.lugares, ...p.depaso];
  const cs: Coordenada[] = [...p.tramos.flatMap((t) => t.linea), ...mapa.lugares.filter((l) => suyos.includes(l.id)).map((l) => l.en)];
  if (!cs.length) return capa.vista;
  const [o, , e] = capa.vista;
  return encuadreDe(cs, 0.22, mapa.plano ? (e - o) * 0.42 : Math.max(0.35, (e - o) * 0.24));
}

type PropsLamina = { mapa: MapaVista; capa: CapaVista; paso: number; libre?: boolean; alElegir: (paso: number) => void; children?: ReactNode };

/** El dibujo. `paso` −1 es el mapa entero. `libre`: se mueve con el dedo o el ratón y se acerca con dos dedos o la rueda. */
export function Lamina({ mapa, capa, paso, libre, alElegir, children }: PropsLamina) {
  const id = useId().replace(/[^\w]/g, "");
  const caja = useRef<HTMLDivElement>(null);
  const { w, h } = useMedida(caja);
  const letra = useLetras(caja);
  const quieto = !!useReducedMotion();
  const parada: ParadaVista | null = paso >= 0 ? capa.paradas[paso] : null;
  const vista = parada ? vistaDeParada(mapa, capa, paso) : capa.vista;
  const clave = `${capa.id}/${paso}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const meta = useMemo(() => encuadrar(vista, w || 1, h || 1, MARGEN), [clave, w, h]);
  const guiada = useCamara(meta, w, h, quieto);

  // en grande: lo que la persona movió manda hasta que cambie de parada
  const [suelta, setSuelta] = useState<Camara | null>(null);
  useEffect(() => setSuelta(null), [clave, w, h]);
  const cam = suelta ?? guiada;
  const [arrastra, setArrastra] = useState<Camara | null>(null); // (mientras el dedo mueve el mapa, los nombres no cambian de lado)
  const fija = arrastra ?? suelta ?? meta;
  const vuela = !suelta && (cam.k !== meta.k || cam.dx !== meta.dx || cam.dy !== meta.dy);
  const toda = useMemo(() => encuadrar(capa.vista, w || 1, h || 1, MARGEN), [capa.vista, w, h]);
  const cerca = toda.k * (mapa.plano ? 6 : 16);
  const limitar = useCallback((c: Camara): Camara => {
    const k = Math.min(cerca, Math.max(toda.k * 0.7, c.k));
    const [o, s, e, n] = capa.vista;
    const x = Math.min(aX(e), Math.max(aX(o), (w / 2 - c.dx) / c.k)), y = Math.min(aY(s), Math.max(aY(n), (h / 2 - c.dy) / c.k));
    return { k, dx: w / 2 - x * k, dy: h / 2 - y * k };
  }, [toda.k, cerca, capa.vista, w, h]);
  const enCaja = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = caja.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h];
  };
  const acercar = useCallback((veces: number, x: number, y: number) => {
    setSuelta((s) => {
      const c = s ?? cam;
      const k = Math.min(cerca, Math.max(toda.k * 0.7, c.k * veces));
      return limitar({ k, dx: x - ((x - c.dx) / c.k) * k, dy: y - ((y - c.dy) / c.k) * k });
    });
  }, [cam, limitar, cerca, toda.k]);
  const dedos = useRef(new Map<number, [number, number]>());
  const movio = useRef(false);
  const alBajar = (e: Puntero) => {
    // (tocar «En grande» no es tocar el lugar que queda debajo del botón)
    if ((e.target as Element).closest("button")) return;
    movio.current = false;
    dedos.current.set(e.pointerId, enCaja(e));
    if (!libre) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setArrastra((a) => a ?? fija);
  };
  const alMover = (e: Puntero) => {
    const antes = dedos.current.get(e.pointerId);
    if (!antes) return;
    const ahora = enCaja(e);
    if (!movio.current && Math.hypot(ahora[0] - antes[0], ahora[1] - antes[1]) < 6 && dedos.current.size < 2) return;
    movio.current = true;
    if (!libre) return;
    const otros = [...dedos.current.entries()].filter(([p]) => p !== e.pointerId);
    dedos.current.set(e.pointerId, ahora);
    if (otros.length) {
      const o = otros[0][1];
      const d0 = Math.hypot(antes[0] - o[0], antes[1] - o[1]), d1 = Math.hypot(ahora[0] - o[0], ahora[1] - o[1]);
      if (d0 > 4) acercar(d1 / d0, (ahora[0] + o[0]) / 2, (ahora[1] + o[1]) / 2);
    } else setSuelta((s) => { const c = s ?? cam; return limitar({ k: c.k, dx: c.dx + ahora[0] - antes[0], dy: c.dy + ahora[1] - antes[1] }); });
  };
  const alSoltar = (e: Puntero) => {
    const habia = dedos.current.delete(e.pointerId);
    if (!dedos.current.size) setArrastra(null);
    if (!habia || movio.current || e.type === "pointercancel") return;
    // un toque: el lugar del recorrido que esté más cerca del dedo
    const [x, y] = enCaja(e);
    let mejor = { d: 30, paso: -1 };
    capa.paradas.forEach((p, i) => p.lugares.forEach((lid) => {
      const l = lugares.get(lid);
      if (!l) return;
      const [px, py] = enPantalla(l.en, cam);
      const d = Math.hypot(px - x, py - y) - (i === paso ? 0 : 0.5);
      if (d < mejor.d) mejor = { d, paso: i };
    }));
    if (mejor.paso < 0) { // si no hay un lugar cerca, el territorio que se tocó
      const en: Coordenada = [(x - cam.dx) / cam.k / GRADO, aLat((y - cam.dy) / cam.k)];
      const z = zonas.find((q) => dentroDe(en, q.anillo) && capa.paradas.some((p) => p.zonas?.includes(q.nombre)));
      if (z) mejor.paso = capa.paradas.findIndex((p) => p.zonas?.includes(z.nombre));
    }
    if (mejor.paso >= 0) alElegir(mejor.paso);
  };
  useEffect(() => {
    const el = caja.current;
    if (!libre || !el) return;
    const rueda = (e: WheelEvent) => { e.preventDefault(); acercar(Math.exp(-e.deltaY * 0.0016), ...enCaja(e)); };
    el.addEventListener("wheel", rueda, { passive: false });
    return () => el.removeEventListener("wheel", rueda);
  });

  const lugares = useMemo(() => new Map(mapa.lugares.map((l) => [l.id, l])), [mapa]);
  const aqui = new Set(parada?.lugares ?? []);
  const depaso = new Set(parada?.depaso ?? []);
  const deParadas = (ps: ParadaVista[]) => new Set(ps.flatMap((p) => [...p.lugares, ...p.depaso]));
  const vistos = deParadas(capa.paradas.slice(0, Math.max(0, paso + 1)));
  const principales = new Set(capa.paradas.flatMap((p) => p.lugares));
  const delRecorrido = deParadas(capa.paradas);
  /** De un recorrido, de dónde sale y a dónde llega: sus nombres no pueden faltar en la vista completa. */
  const extremos = new Set(capa.ruta ? [...capa.paradas[0].lugares, ...capa.paradas[capa.paradas.length - 1].lugares] : []);
  /** Lo que ocupa la marca de un lugar. Las piezas de un plano ya tienen su dibujo: el nombre va por fuera de ellas, y cuando toca verlas llevan un aro que las rodea. */
  const airePara = (l: (typeof mapa.lugares)[number], si: boolean, c: Camara): { aire: number; airey?: number } => {
    if (l.clase !== "mueble") return { aire: si ? 10 : 5.5 };
    const [x0, y0] = enPantalla(l.en, c), [x1, y1] = enPantalla([l.en[0] + (l.medio?.[0] ?? 0), l.en[1] + (l.medio?.[1] ?? 0)], c);
    const [mx, my] = [x1 - x0, y0 - y1];
    if (!si) return { aire: Math.max(9, mx + 2), airey: Math.max(9, my + 2) };
    const aro = Math.min(mx, my) < 4 ? 17 : Math.max(17, Math.hypot(mx, my) + 5); // (una cortina es una línea: el aro va en su centro)
    return { aire: aro, airey: aro };
  };
  // en un mapa de territorios mandan sus nombres: de los lugares, solo los de la parada y las anclas
  const deTerritorios = capa.paradas.some((p) => p.zonas?.length);
  const salen = mapa.lugares.filter((l) => l.ancla || (deTerritorios ? aqui.has(l.id) || depaso.has(l.id) : delRecorrido.has(l.id)));
  const zonas = mapa.zonas.filter((z) => !z.capa || z.capa === capa.id);
  const estadoZona = (nombre: string) => (!parada?.zonas?.length ? undefined : parada.zonas.includes(nombre) ? "aqui" : "lejos");
  const trazos = mapa.trazos.filter((z) => !z.capa || z.capa === capa.id);
  const rotulos = mapa.rotulos.filter((r) => !r.capa || r.capa === capa.id);

  // los nombres se reparten para donde va a quedar la cámara: así no brincan mientras se mueve
  const reparto = useMemo(() => {
    if (!w || !h) return new Map<string, Puesto>();
    const peso = (l: (typeof salen)[number]) => (aqui.has(l.id) ? 16 : 0) + (depaso.has(l.id) ? 8 : 0) + (l.ancla ? 4 : 0) + (extremos.has(l.id) ? 3 : 0) + (principales.has(l.id) ? 2 : 0) + (vistos.has(l.id) ? 1 : 0);
    const orden = [...salen].sort((a, b) => peso(b) - peso(a));
    const nombres: Nombre[] = orden.map((l) => {
      const [x, y] = enPantalla(l.en, fija);
      const si = aqui.has(l.id);
      return { id: l.id, x, y, ancho: medir(l.nombre, si ? letra.aqui : letra.lugar) + (si ? 16 : 2), alto: si ? 24 : 15, ...airePara(l, si, fija), lados: ["e", "o", "n", "s", "ne", "se", "no", "so"], fijo: si };
    });
    zonas.map((z, i) => ({ z, i, si: estadoZona(z.nombre) === "aqui" })).sort((a, b) => Number(b.si) - Number(a.si)).forEach(({ z, i }) => {
      if (!z.en) return;
      const [x, y] = enPantalla(z.en, fija);
      const ls = (z.rotulo ?? z.nombre).toUpperCase().split("\n");
      nombres.push({ id: `z${i}`, x, y, ancho: Math.max(...ls.map((t) => medir(t, letra.region) + t.length * 1.1)), alto: 13 * ls.length, aire: 0, lados: ["c"] });
    });
    rotulos.forEach((r, i) => {
      if (fija.k * 100 < (r.desde ?? 0)) return;
      const [x, y] = enPantalla(r.en, fija);
      nombres.push({ id: `r${i}`, x, y, ...medidaDeRotulo(r, letra), aire: 0, lados: ["c"] });
    });
    const rutas = capa.paradas.flatMap((p) => p.tramos.flatMap((t) => camino(t.linea.map((c) => enPantalla(c, fija))).pasos));
    // (en un plano, los nombres tampoco cruzan las cortinas)
    const cortinas = (mapa.plano?.piezas ?? []).filter((p) => p.clase === "cortina").map((p) => { const ps = p.linea.map((c) => enPantalla(c, fija)), xs = ps.map((q) => q[0]), ys = ps.map((q) => q[1]); return [Math.min(...xs) - 2, Math.min(...ys), Math.max(...xs) + 2, Math.max(...ys)] as const; });
    return repartir(nombres, w, h, [[0, h - 30, 160, h], [w - 40, 0, w, 40], ...(libre ? [] : [[w - 122, h - 50, w, h] as const]), ...cortinas], rutas);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, w, h, fija.k, fija.dx, fija.dy, mapa, letra]);

  const regla = escala(cam, aLat((h / 2 - cam.dy) / cam.k), mapa.plano?.unidad);
  const lado = (x: number, y: number, { aire, airey }: { aire: number; airey?: number }, l: string): { x: number; y: number; ancla: "start" | "middle" | "end" } => {
    const g = aire + 3, gy = (airey ?? aire) + 3, ey = airey == null ? gy * 0.7 : gy;
    const vx = l === "e" ? g : l === "o" ? -g : l === "ne" || l === "se" ? g * 0.7 : l === "no" || l === "so" ? -g * 0.7 : 0;
    const vy = l === "n" ? -gy - 6.5 : l === "s" ? gy + 6.5 : l === "ne" || l === "no" ? -ey - 7.5 : l === "se" || l === "so" ? ey + 7.5 : 0;
    return { x: x + vx, y: y + vy, ancla: vx > 0 ? "start" : vx < 0 ? "end" : "middle" };
  };

  return (
    <div
      ref={caja} className="atl-lamina" data-libre={libre || undefined} data-plano={mapa.plano ? "" : undefined} data-vuela={vuela || undefined} onPointerDown={alBajar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar} data-testid="atlas-lamina"
    >
      {w > 0 && h > 0 && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={mapa.alt}>
          {!mapa.plano && <Tonos id={id} />}
          <g transform={`translate(${cam.dx} ${cam.dy}) scale(${cam.k})`}>
            {mapa.plano ? <Plano id={id} plano={mapa.plano} /> : <Tierra id={id} cerca={fija.k * 100} k={detalleDe(fija.k)} />}
            {zonas.length > 0 && <g clipPath={`url(#${id}t)`}>{zonas.map((z, i) => <path key={i} className="atl-zona" data-tono={z.tono} data-estado={estadoZona(z.nombre)} d={curva(z.anillo, true)} />)}</g>}
            {trazos.map((z, i) => <path key={i} className="atl-trazo" data-clase={z.clase} d={z.clase === "muro" ? recta(z.linea) : curva(z.linea)} />)}
          </g>
          {/* los nombres de las regiones y de los mares, debajo de las rutas */}
          {rotulos.map((r, i) => {
            const donde = reparto.get(`r${i}`);
            if (!donde) return null;
            const [x0, y0] = enPantalla(r.en, cam);
            return <Rotulo key={i} r={r} x={x0 + donde.dx} y={y0 + donde.dy} />;
          })}
          {zonas.map((z, i) => {
            const donde = reparto.get(`z${i}`);
            if (!z.en || !donde) return null;
            const ls = (z.rotulo ?? z.nombre).toUpperCase().split("\n");
            const [x0, y0] = enPantalla(z.en, cam);
            const x = x0 + donde.dx, y = y0 + donde.dy;
            return <text key={i} className="atl-rotulo" data-clase="zona" data-tono={z.tono} data-estado={estadoZona(z.nombre)} x={x} y={y} textAnchor="middle">{ls.map((t, j) => <tspan key={j} x={x} dy={j === 0 ? `${0.35 - (ls.length - 1) * 0.55}em` : "1.15em"}>{t}</tspan>)}</text>;
          })}
          {/* el camino: lo que falta, tenue; lo andado, con su color; el tramo de esta parada se va dibujando */}
          <g className="atl-rutas">
            {capa.paradas.map((p, i) => p.tramos.map((t, j) => {
              const estado = paso < 0 ? "todo" : i > paso ? "falta" : i === paso ? "ahora" : "andado";
              const { d, punta } = camino(t.linea.map((c) => enPantalla(c, cam)));
              return (
                <g key={`${i}-${j}-${estado === "ahora" ? clave : ""}`} data-estado={estado} data-aprox={t.aprox || undefined}>
                  {estado !== "falta" && <path className="atl-ruta-borde" d={d} pathLength={1} />}
                  <path className="atl-ruta" d={d} pathLength={t.aprox || estado === "falta" ? undefined : 1} />
                  {capa.ruta && punta && estado !== "falta" && <path className="atl-punta" d="M-6-5.2 6.5 0-6 5.2-3 0Z" transform={`translate(${punta.x.toFixed(1)} ${punta.y.toFixed(1)}) rotate(${punta.giro.toFixed(1)})`} />}
                </g>
              );
            }))}
          </g>
          <g className="atl-lugares">
            {salen.map((l) => {
              const [x, y] = enPantalla(l.en, cam);
              if (x < -30 || y < -30 || x > w + 30 || y > h + 30) return null;
              const estado = aqui.has(l.id) ? "aqui" : vistos.has(l.id) ? "visto" : delRecorrido.has(l.id) ? "parada" : "fondo";
              const menor = !aqui.has(l.id) && !principales.has(l.id);
              const donde = reparto.get(l.id)?.lado;
              const suyo = airePara(l, estado === "aqui", cam);
              const n = donde && lado(x, y, suyo, donde);
              const ancho = estado === "aqui" ? medir(l.nombre, letra.aqui) + 16 : 0;
              return (
                <g key={l.id} data-estado={estado} data-dudoso={l.dudoso || undefined}>
                  {l.clase === "mueble" ? estado === "aqui" && <circle className="atl-aro" cx={x} cy={y} r={suyo.aire} /> : (
                    <>
                      {estado === "aqui" && <circle className="atl-onda" cx={x} cy={y} r="9" style={{ transformOrigin: `${x}px ${y}px` }} />}
                      <circle className="atl-punto" cx={x} cy={y} r={estado === "aqui" ? 7 : estado === "fondo" || menor ? 3 : 4.4} pathLength={30} />
                    </>
                  )}
                  {n && estado === "aqui" && (
                    <rect className="atl-letrero" x={n.ancla === "start" ? n.x : n.ancla === "end" ? n.x - ancho : n.x - ancho / 2} y={n.y - 12 + (donde === "n" ? -4.5 : donde === "s" ? 4.5 : 0)} width={ancho} height="24" rx="12" />
                  )}
                  {n && (
                    <text
                      className="atl-nombre"
                      x={estado === "aqui" ? (n.ancla === "start" ? n.x + 8 : n.ancla === "end" ? n.x - 8 : n.x) : n.x}
                      y={n.y + (estado === "aqui" ? (donde === "n" ? -4.5 : donde === "s" ? 4.5 : 0) : 0)}
                      dy=".35em"
                      textAnchor={n.ancla}
                    >
                      {l.nombre}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
          <g className="atl-regla" transform={`translate(12 ${h - 13})`} aria-hidden="true">
            <path d={`M0-4V0H${regla.ancho.toFixed(1)}V-4`} />
            <text x={regla.ancho + 6} y="1">{regla.texto}</text>
          </g>
          <g className="atl-norte" transform={`translate(${w - 21} 24)`} aria-hidden="true"><path d="M0-13 5 3 0 0-5 3Z" /><text y="14" textAnchor="middle">N</text></g>
        </svg>
      )}
      {children}
    </div>
  );
}

/** Lo que se lee debajo (o al lado) del mapa. Todas las paradas ocupan el mismo sitio: la página no brinca al pasar. */
function Ficha({ capa, paso, grande, alPasar, texto }: { capa: CapaVista; paso: number; grande?: boolean; alPasar: (paso: number) => void; texto?: Ref<HTMLDivElement> }) {
  const total = capa.paradas.length;
  const palabra = capa.ruta ? "Parada" : "Lugar";
  // (en la ventana, el texto que no cabe se desliza: el de cada parada empieza arriba)
  const propio = useRef<HTMLDivElement>(null);
  useEffect(() => { propio.current?.scrollTo(0, 0); }, [capa, paso]);
  return (
    <div className="atl-lado">
      <div ref={grande ? propio : texto} className="atl-fichas" aria-live="polite">
        <div className="atl-ficha" data-ver={paso < 0 || undefined} aria-hidden={paso >= 0}>
          <p>{capa.resumen}</p>
          {capa.aviso && <p className="atl-aviso"><Info aria-hidden="true" /> <span>{capa.aviso}</span></p>}
        </div>
        {capa.paradas.map((p, i) => (
          <div key={i} className="atl-ficha" data-ver={i === paso || undefined} aria-hidden={i !== paso}>
            <p className="atl-cuenta">{`${palabra} ${i + 1} de ${total}`}</p>
            <p className="atl-titulo">{p.titulo}</p>
            <p>{p.texto}</p>
            {p.refs.length > 0 && (
              <p className="atl-refs">
                {p.refs.map((r) => (r.enlace ? <Link key={r.ref} href={r.enlace} tabIndex={i === paso ? 0 : -1}><BookOpen aria-hidden="true" /> <span>{r.ref}</span></Link> : <span key={r.ref}>{r.ref}</span>))}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="atl-avance" aria-hidden="true">{capa.paradas.map((_, i) => <i key={i} data-hecho={i <= paso || undefined} />)}</div>
      <div className="atl-mandos">
        {paso < 0 ? (
          <button type="button" className="atl-boton" data-fuerte onClick={() => alPasar(0)} data-testid="atlas-empezar"><Route aria-hidden="true" /> <span>{capa.ruta ? "Seguir el recorrido" : "Ver lugar por lugar"}</span></button>
        ) : (
          <>
            <button type="button" className="atl-boton" onClick={() => alPasar(paso - 1)}><ArrowLeft aria-hidden="true" /> <span>{paso === 0 ? "Ver todo" : "Anterior"}</span></button>
            <button type="button" className="atl-boton" data-fuerte onClick={() => alPasar(paso + 1 >= total ? -1 : paso + 1)} data-testid="atlas-siguiente">
              <span>{paso + 1 >= total ? "Ver todo" : "Siguiente"}</span> {paso + 1 >= total ? <IconoMapa aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
            </button>
          </>
        )}
      </div>
      {grande && (
        <ol className="atl-lista">
          {capa.paradas.map((p, i) => <li key={i}><button type="button" aria-current={i === paso ? "step" : undefined} data-hecho={i < paso || undefined} onClick={() => alPasar(i)}><i aria-hidden="true">{i + 1}</i> <span>{p.titulo}</span></button></li>)}
        </ol>
      )}
    </div>
  );
}

function Capas({ mapa, capa, alElegir }: { mapa: MapaVista; capa: number; alElegir: (n: number) => void }) {
  if (mapa.capas.length < 2) return null;
  return (
    <div className="atl-capas" role="group" aria-label="Qué ver en el mapa">
      {mapa.capas.map((c, i) => <button key={c.id} type="button" aria-pressed={i === capa} onClick={() => alElegir(i)}>{c.nombre}</button>)}
    </div>
  );
}

export function Atlas({ mapa }: { mapa: MapaVista }) {
  const [capa, setCapa] = useState(0);
  const [paso, setPaso] = useState(-1);
  const [grande, setGrande] = useState(false);
  const ventana = useRef<HTMLDialogElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  const quieto = !!useReducedMotion();
  const c = mapa.capas[capa];
  // al tocar un lugar, la página sube lo justo para que se lea lo suyo debajo del mapa
  const tocar = (n: number) => { setPaso(n); texto.current?.children[n + 1]?.scrollIntoView({ block: "nearest", behavior: quieto ? "auto" : "smooth" }); };
  const otraCapa = (n: number) => { setCapa(n); setPaso(-1); };
  const abrir = () => { setGrande(true); ventana.current?.showModal(); };
  const cerrar = () => ventana.current?.close();
  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" && paso < c.paradas.length - 1) setPaso(paso + 1);
    else if (e.key === "ArrowLeft" && paso >= 0) setPaso(paso - 1);
  };
  return (
    <figure className="sa-tarjeta le-esquema atl" style={{ "--atl-alto": mapa.proporcion } as CSSProperties} data-tono={capa} data-testid={`atlas-${mapa.id}`}>
      <figcaption><i aria-hidden="true"><IconoMapa /></i> <span>{mapa.titulo}</span></figcaption>
      <Capas mapa={mapa} capa={capa} alElegir={otraCapa} />
      <Lamina mapa={mapa} capa={c} paso={paso} alElegir={tocar}>
        <button type="button" className="atl-abrir" onClick={abrir} data-testid="atlas-grande"><Maximize2 aria-hidden="true" /> <span>En grande</span></button>
      </Lamina>
      <Ficha capa={c} paso={paso} alPasar={setPaso} texto={texto} />
      <dialog ref={ventana} className="atl-ventana" aria-label={mapa.titulo} onClose={() => setGrande(false)} onKeyDown={teclas} data-tono={capa}>
        {grande && (
          <>
            <header>
              <strong>{mapa.titulo}</strong>
              <button type="button" className="atl-boton" onClick={cerrar} data-testid="atlas-cerrar"><Minimize2 aria-hidden="true" /> <span>Cerrar</span></button>
            </header>
            <Capas mapa={mapa} capa={capa} alElegir={otraCapa} />
            <Lamina mapa={mapa} capa={c} paso={paso} libre alElegir={setPaso} />
            <Ficha capa={c} paso={paso} grande alPasar={setPaso} />
          </>
        )}
      </dialog>
    </figure>
  );
}
