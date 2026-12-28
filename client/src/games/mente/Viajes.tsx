/** Los viajes de Pablo: el mapa, con las ciudades a donde se puede ir, y lo que se hace en la ciudad donde se está. Las reglas están en shared/mente/viajes.ts y el mapa es el del atlas de la academia. */
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { BookOpen, CalendarDays, CloudLightning, Feather, Flag, Flame, Footprints, Heart, Map as MapaEntero, Moon, TriangleAlert, X } from "lucide-react";
import { GRADO, aX, aY, encuadrar, encuadreDe, type Camara, type Coordenada } from "@shared/academia-atlas";
import { LLENO, OFICIO, VIAJES, alivio, costo, danoDe, destino, esHora, freno, hechas, lejos, peligroEn, puedeContar, siembra, type EstadoViajes, type JugadaViajes, type Lugar } from "@shared/mente/viajes";
import { SITIOS, VIAS } from "@shared/mente/viajes-mapa";
import { Tierra, Tonos, detalleDe, useLetras, useMedida } from "@/components/academia/atlas/atlas";
import { cajaEn, enPantalla, medir, repartir, type Nombre } from "@/components/academia/atlas/dibujo";
import { t, tf } from "@/idioma/contexto";
import { quieto, sacude, useAviso, useUnToque } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "@/components/academia/atlas/atlas.css";
import "./mente-5.css";

export const motor = VIAJES;
const LADOS = ["s", "n", "e", "o", "se", "so", "ne", "no"] as const;
/** Una tienda de tela, un pan y un barco de vela. */
const Tienda = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5 2.5 20h19Z" /><path d="M12 12.5 7.5 20h9Z" /></svg>;
const Pan = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13c0-4.5 4-7 9-7s9 2.5 9 7c0 3-1.5 5-3.5 5h-11C4.5 18 3 16 3 13Z" /><path d="m8 9.5 1.5 3M12 8.8l1.5 3M16 9.5l1.2 2.8" /></svg>;
const Barco = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 15h19c-1 3.6-3.5 5.5-7 5.5h-5c-3.5 0-6-1.9-7-5.5Z" /><path d="M11 12.5V3c5 1.2 7.5 5 7.8 9.5Z" /></svg>;
/** Las semanas de anuncio que le faltan a una ciudad. */
const porAnunciar = (l: Lugar) => Math.ceil((l.pide - l.va) / siembra(l));
const semanas = (n: number) => tf(n === 1 ? "{0} semana" : "{0} semanas", n);
/** La línea de un camino, desde `a`. */
const linea = (v: number, desde?: string): Coordenada[] => { const x = VIAS[v], l = [SITIOS[x.a].en, ...x.por, SITIOS[x.b].en]; return desde === x.b ? l.reverse() : l; };
const trazo = (l: readonly Coordenada[]) => l.map((c, i) => `${i ? "L" : "M"}${aX(c[0]).toFixed(1)} ${aY(c[1]).toFixed(1)}`).join("");
/** El punto que va a la parte `p` de una línea. */
function enLinea(l: readonly Coordenada[], p: number): Coordenada {
  const d = l.slice(1).map((c, i) => Math.hypot(aX(c[0]) - aX(l[i][0]), aY(c[1]) - aY(l[i][1])));
  let q = d.reduce((a, b) => a + b, 0) * p;
  for (let i = 0; i < d.length; i++) {
    if (q <= d[i] || i === d.length - 1) { const f = d[i] ? Math.min(1, q / d[i]) : 1; return [l[i][0] + (l[i + 1][0] - l[i][0]) * f, l[i][1] + (l[i + 1][1] - l[i][1]) * f]; }
    q -= d[i];
  }
  return l[0];
}

export default function Viajes({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoViajes>) {
  const caja = useRef<HTMLDivElement>(null), hoja = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), hueco = useMedida(caja), letra = useLetras(caja), id = useId().replace(/\W/g, "");
  const [aviso, avisa] = useAviso(di), con = useUnToque(), [va, setVa] = useState<number | null>(null), [todo, setTodo] = useState(false);
  const { lugares, consejo } = e, acabo = e.fin !== null, l = lugares[e.en], sitio = (i: number) => SITIOS[lugares[i].id], nombre = (i: number) => t(sitio(i).nombre);
  const quedan = e.tope - e.semana, cuantas = hechas(e), vuelta = lejos(e)[e.en];
  if (import.meta.env.DEV) Object.assign(window, { __viaje: e });
  const cerca = useMemo(() => e.vias.flatMap((v) => { const i = destino(e, v); return i < 0 ? [] : [{ v, i }]; }), [e, e.en]); // eslint-disable-line react-hooks/exhaustive-deps
  const { w, h } = hueco;
  // la cámara: lo que hay alrededor; o el viaje entero
  const cam = useMemo(() => {
    const cs = todo || acabo ? lugares.map((x) => SITIOS[x.id].en) : [SITIOS[l.id].en, ...cerca.flatMap((x) => linea(x.v))];
    return encuadrar(encuadreDe(cs, w > 560 ? 0.3 : 0.06, w > 560 ? 6 : 3), Math.max(1, w), Math.max(1, h), { arriba: 34, derecha: 48, abajo: 40, izquierda: 48 });
  }, [lugares, l.id, cerca, w, h, todo, acabo]);
  // lo que se ve ahora: la cámara y Pablo van de un lugar a otro
  const [ve, setVe] = useState<{ cam: Camara; yo: Coordenada; barco?: true } | null>(null), anda = useRef<{ v: number; de: string } | null>(null), reloj = useRef(0), hoy = useRef(ve), fin = useRef<(() => void) | null>(null);
  hoy.current = ve;
  useEffect(() => {
    const yo = SITIOS[l.id].en, ya = hoy.current, x = anda.current, listo = () => { cancelAnimationFrame(reloj.current); fin.current = null; setVe({ cam, yo }); };
    anda.current = null;
    if (!w) return;
    if (!ya || quieto()) return listo();
    const ruta = x && linea(x.v, x.de), ms = ruta ? 700 + 260 * VIAS[x.v].s : 520, t0 = performance.now(), centro = (c: Camara) => [(w / 2 - c.dx) / c.k, (h / 2 - c.dy) / c.k], [ax, ay] = centro(ya.cam), [bx, by] = centro(cam);
    const paso = (ms0: number) => {
      const p = Math.min(1, Math.max(0, (ms0 - t0) / ms)), f = p * p * (3 - 2 * p), k = ya.cam.k * (cam.k / ya.cam.k) ** f, cx = ax + (bx - ax) * f, cy = ay + (by - ay) * f;
      if (p >= 1) return listo();
      setVe({ cam: { k, dx: w / 2 - cx * k, dy: h / 2 - cy * k }, yo: ruta ? enLinea(ruta, f) : yo, ...(ruta && VIAS[x.v].mar ? { barco: true as const } : {}) });
      reloj.current = requestAnimationFrame(paso);
    };
    fin.current = listo;
    reloj.current = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(reloj.current);
  }, [cam]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    avisa(tf(e.llega === e.en ? "Lleva el evangelio a {0} ciudades y vuelve a {1}" : "Atiende {0} iglesias y termina en {1}", e.meta, nombre(e.llega)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (quieta) setVa(null); }, [quieta]);

  const da = (j: Record<string, unknown>): boolean => {
    const antes = e.puntos, de = l.id, tarde = esHora(e);
    if (quieta || !juega({ ...j, n: e.pasos } as JugadaViajes)) return false;
    fin.current?.();
    if ("v" in j) anda.current = { v: j.v as number, de };
    setVa(null), setTodo(false);
    const dice: string[] = [], mas = e.puntos - antes;
    for (const s of e.sucesos) {
      const i = s.i ?? 0;
      if (s.t === "va") VIAS[s.v!].mar ? suena.agua() : suena.paso();
      else if (s.t === "mal") (suena.no(), sacude(panel.current && [panel.current]), dice.push(t(VIAS[s.v!].mar ? "La tempestad los golpeó en el mar" : "Los ladrones les quitaron provisiones")));
      else if (s.t === "hambre") (suena.no(), dice.push(t("No alcanzaron las provisiones, y el ánimo bajó")));
      else if (s.t === "confirma") (suena.bien(5), dice.push(tf("Los hermanos de {0} se alegran de verte", nombre(i))));
      else if (s.t === "anuncia") suena.bien(2);
      else if (s.t === "nace") (suena.bien(8), dice.push(tf("¡Nació una iglesia en {0}!", nombre(i))));
      else if (s.t === "oficio") (suena.papel(), vuela(`+${OFICIO}`, panel.current, "mn-tinta"));
      else if (s.t === "descansa") suena.luz(3);
      else if (s.t === "carta") (suena.papel(), dice.push(tf("Tu carta anima a los de {0}", nombre(i))));
      else if (s.t === "socorre") (suena.bien(6), dice.push(tf("Llegaste a tiempo: {0} sigue firme", nombre(i))));
      else if (s.t === "apuro") (suena.toca(), dice.unshift(tf("Malas noticias: la iglesia de {0} está en apuros", nombre(i))));
      else if (s.t === "pierde") (suena.no(), dice.unshift(tf("Nadie ayudó a la iglesia de {0}", nombre(i))));
    }
    if (mas > 0 && e.fin === null) vuela(`+${mas}`, hoja.current?.querySelector(".mn-yo") ?? hoja.current, "mn-tinta");
    if (e.fin === null && !tarde && esHora(e)) dice.unshift(tf("Ya es hora de ir hacia {0}", nombre(e.llega)));
    if (dice.length) avisa(dice.slice(0, 2).join(". ").replace(/([.»?!])\. /g, "$1 "));
    return true;
  };
  useEffect(() => ponPista(!acabo && !consejo ? () => {
    if (!da({ p: 1 })) return;
    suena.ayuda();
    const c = e.consejo!;
    if ("v" in c) setVa(c.v);
    avisa("v" in c ? tf("Ve a {0}", nombre(destino(e, c.v))) : "c" in c ? tf("Escribe a los de {0}", nombre(c.c)) : t("a" in c ? "Anuncia aquí" : "t" in c ? "Trabaja: van a hacer falta provisiones" : "d" in c ? "Descansa para recobrar el ánimo" : "Termina el viaje"));
  } : null));

  const elige = (v: number) => (suena.toca(), setVa(v), setTodo(false));
  const toca = (ev: PointerEvent) => {
    if (quieta || acabo || !ve || ev.button) return;
    fin.current?.();
    const r = hoja.current!.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const q = cerca.map((c) => { const [a, b] = enPantalla(sitio(c.i).en, todo ? cam : ve.cam); return { v: c.v, d: Math.hypot(a - x, b - y) }; }).sort((a, b) => a.d - b.d)[0];
    if (q && q.d < 52) elige(q.v);
    else setVa(null);
  };
  // los nombres: primero donde se está y a dónde se puede ir
  const vista = ve?.cam ?? cam, entero = todo || acabo, vecino = new Map(entero ? [] : cerca.map((c) => [c.i, c.v])), quietos = ve?.cam === cam;
  const rotulos = useMemo(() => {
    if (!w) return [];
    const orden = lugares.map((_, i) => i).sort((a, b) => Number(b === e.en) - Number(a === e.en) || Number(vecino.has(b)) - Number(vecino.has(a)) || Number(b === e.llega) - Number(a === e.llega));
    const l2 = orden.map((i): Nombre => { const [x, y] = enPantalla(SITIOS[lugares[i].id].en, cam), v = vecino.get(i); return { id: String(i), ancho: Math.max(medir(nombre(i), letra.aqui) + (i === e.llega ? 18 : 0), v === undefined ? 0 : 84) + 14, alto: v === undefined ? 21 : 38, x, y, aire: (i === e.en ? 25 : v !== undefined ? 19 : lugares[i].puerto ? 9 : 13) - (entero ? 4 : 0), lados: LADOS, ...(v !== undefined || (i === e.en && !entero) ? { fijo: true } : {}) }; });
    const [px, py] = enPantalla(SITIOS[l.id].en, cam), r = entero ? 16 : 22, van = repartir(l2, w, h, [[px - r, py - r - 2, px + r, py + r - 2]]);
    return l2.flatMap((x) => { const q = van.get(x.id); return q ? [{ i: Number(x.id), c: cajaEn(x, q.lado), x }] : []; });
  }, [cam, w, h, letra, e.en, e.pasos]); // eslint-disable-line react-hooks/exhaustive-deps

  const d = va === null ? -1 : destino(e, va), camino = d >= 0 ? VIAS[va!] : null, mal = camino && peligroEn(e, va!), dano = camino && danoDe(va!), gasta = camino && costo(e, va!), no = camino && freno(e, va!), alla = d >= 0 ? lugares[d] : null;
  const apuro = lugares.findIndex((x) => x.apuro !== null), es = (x: string) => (consejo && x in consejo) || undefined, meta = puedeContar(e);
  const faltan = porAnunciar(l), justo = !acabo && esHora(e);
  return (
    <div className="mn-viaje" data-fin={e.fin ?? undefined}>
      <ul className="mn-lleva">
        <li data-poco={justo || undefined}><CalendarDays aria-hidden="true" /><b translate="no">{quedan}</b><span>Semanas</span></li>
        <li data-ya={cuantas >= e.meta || undefined}><Flame aria-hidden="true" /><b translate="no">{cuantas}/{e.meta}</b><span>Iglesias</span></li>
        <li data-poco={e.pan < 2 || undefined}><Pan /><b translate="no">{e.pan}</b><span>Provisiones</span><i style={{ width: `${e.pan * LLENO}%` }} /></li>
        <li data-poco={e.animo < 4 || undefined}><Heart aria-hidden="true" /><b translate="no">{e.animo}</b><span>Ánimo</span><i style={{ width: `${e.animo * LLENO}%` }} /></li>
      </ul>
      <p className="mn-meta" data-poco={justo || undefined}><Flag aria-hidden="true" />{e.en === e.llega ? tf("Aquí termina el viaje: {0}", nombre(e.llega)) : tf(vuelta === 1 ? "Termina en {0}, a {1} semana" : "Termina en {0}, a {1} semanas", nombre(e.llega), vuelta)}</p>
      <div className="mn-hueco" ref={caja}>
        {w > 40 && (
          <div ref={hoja} className="atl-lamina fj-mapa mn-mapa" data-entero={entero || undefined} style={{ width: w, height: h }} onPointerDown={toca} data-testid="viajes-mapa">
            <svg width={w} height={h} role="img" aria-label={t("El mapa del viaje")}>
              <Tonos id={id} />
              <g transform={`translate(${vista.dx} ${vista.dy}) scale(${vista.k})`}>
                <Tierra id={id} cerca={vista.k * 100} k={detalleDe(vista.k)} />
                {e.vias.map((v) => <path key={v} className="mn-via" d={trazo(linea(v))} data-mar={VIAS[v].mar} data-cerca={cerca.some((c) => c.v === v) ? "" : undefined} data-mal={peligroEn(e, v) ? "" : undefined} data-va={va === v ? "" : undefined} />)}
              </g>
            </svg>
            {lugares.map((x, i) => {
              const [a, b] = enPantalla(SITIOS[x.id].en, vista), v = vecino.get(i);
              return (
                <button key={x.id} type="button" className="mn-ciudad-v" style={{ left: a, top: b }} data-cerca={v !== undefined || undefined} data-aqui={i === e.en || undefined} data-hay={x.hay || undefined} data-hecha={x.hecha || undefined} data-puerto={x.puerto || undefined} data-apuro={x.apuro !== null || undefined} data-va={(va !== null && va === v) || undefined}
                  disabled={quieta || v === undefined} tabIndex={v === undefined ? -1 : 0} onClick={(ev) => ev.detail === 0 && v !== undefined && elige(v)} aria-label={v === undefined ? nombre(i) : `${nombre(i)}: ${semanas(VIAS[v].s)}`} data-testid={v === undefined ? undefined : `viajes-a-${x.id}`}>
                  {x.hay ? <Flame aria-hidden="true" /> : x.va > 0 ? <em style={{ "--n": x.va / x.pide } as React.CSSProperties} /> : null}
                </button>
              );
            })}
            {rotulos.map(({ i, c, x }) => {
              const v = vecino.get(i), [a, b] = enPantalla(SITIOS[lugares[i].id].en, vista), m = v === undefined ? undefined : peligroEn(e, v);
              return (
                <span key={i} className="mn-nombre-v" data-cerca={v !== undefined || undefined} data-aqui={i === e.en || undefined} data-lejos={!quietos || undefined} style={{ left: a + c[0] - x.x, top: b + c[1] - x.y, width: x.ancho, height: x.alto }} aria-hidden="true">
                  <b>{i === e.llega && <Flag />}{nombre(i)}</b>
                  {v !== undefined && <small data-mal={m ? "" : undefined}>{m ? VIAS[v].mar ? <CloudLightning /> : <TriangleAlert /> : VIAS[v].mar ? <Barco /> : null}{semanas(VIAS[v].s)}</small>}
                </span>
              );
            })}
            {ve && <span className="mn-yo" data-barco={ve.barco} style={{ left: enPantalla(ve.yo, vista)[0], top: enPantalla(ve.yo, vista)[1] }} aria-hidden="true"><img src="/arte-juegos/v1/retratos/cara/pablo.webp" alt="" />{ve.barco && <Barco />}</span>}
            {!acabo && <button type="button" className="mn-todo" aria-pressed={todo} onPointerDown={(ev) => ev.stopPropagation()} onClick={() => (suena.toca(), setTodo(!todo))} aria-label={t(todo ? "Ver de cerca" : "Ver todo el mapa")} data-testid="viajes-todo"><MapaEntero aria-hidden="true" /></button>}
            <p className="mn-dicen" aria-hidden="true">{aviso && <span key={aviso}>{aviso}</span>}</p>
          </div>
        )}
      </div>
      <div className="mn-panel" ref={panel}>
        {camino && alla ? <>
          <h3>{tf("A {0}", nombre(d))}<small>{camino.mar ? <Barco /> : <Footprints aria-hidden="true" />}{t(camino.mar ? "En barco" : camino.sierra ? "Por los montes" : "Por tierra")}, {semanas(camino.s)}</small></h3>
          <p data-mal={mal || no ? "" : undefined}>{no ? t(no === "semanas" ? "Ya no alcanzan las semanas para ese camino." : "El ánimo no alcanza para ese camino. Antes trabaja o descansa.") : mal ? tf(camino.mar ? "Hay tempestad: perderían {0} de ánimo y {1} de provisiones." : "Hay ladrones: perderían {0} de ánimo y {1} de provisiones.", dano!.animo, dano!.pan) + " " + tf(mal.a - e.semana === 1 ? "Pasa en {0} semana." : "Pasa en {0} semanas.", mal.a - e.semana) : gasta!.falta ? t("Faltan provisiones para el camino, y bajará el ánimo.") : alla.apuro !== null ? t("Esa iglesia está en apuros, y te espera.") : alla.hay ? t(alla.hecha ? "Allí ya hay hermanos." : "Allí hay hermanos que te esperan: te darán ánimo y provisiones.") : alla.puerto ? t("Es un puerto de paso.") : `${t(alla.puerta ? "Hay una puerta abierta: muchos quieren oír." : alla.contra ? "Hay quien se opone: anunciar cuesta ánimo." : "Todavía no han oído el evangelio.")} ${tf(porAnunciar(alla) === 1 ? "Falta {0} semana de anuncio." : "Faltan {0} semanas de anuncio.", porAnunciar(alla))}`}</p>
          <div className="mn-manda">
            <button type="button" className="mn-ir" data-consejo={(consejo && "v" in consejo && consejo.v === va) || undefined} disabled={quieta || !!no} {...con(() => da({ v: va }))} data-testid="viajes-ir"><b>Ir</b>{!no && <em translate="no">{gasta!.pan > 0 && <><Pan />−{gasta!.pan}</>}{gasta!.animo > 0 && <><Heart aria-hidden="true" />−{gasta!.animo}</>}</em>}</button>
            <button type="button" className="mn-no" {...con(() => (suena.borra(), setVa(null)))} aria-label={t("Quedarse aquí")} data-testid="viajes-no"><X aria-hidden="true" /></button>
          </div>
        </> : <>
          <h3>{nombre(e.en)}{l.hay ? <small data-si=""><Flame aria-hidden="true" />Hay iglesia</small> : !l.puerto && <small aria-label={tf("{0} de {1}", l.va, l.pide)}>{Array.from({ length: l.pide }, (_, k) => <i key={k} data-si={k < l.va || undefined} />)}</small>}</h3>
          <p>{e.fin === 1 ? <>{t("Les cuentas a los hermanos, una por una, las cosas que Dios ha hecho")}. <cite>{t("Hechos 21:19")}</cite></> : meta && !acabo ? t("Ya puedes terminar el viaje, o seguir mientras queden semanas.") : l.hay ? SITIOS[l.id].dicho ? <>{t(SITIOS[l.id].dicho!)}. <cite>{t(SITIOS[l.id].ref!)}</cite></> : null : l.puerto ? t("Es un puerto de paso. Toca en el mapa a dónde quieres ir.") : l.contra >= e.animo ? t("Hace falta más ánimo para anunciar aquí. Descansa primero.") : `${l.puerta ? `${t("Hay una puerta abierta: muchos quieren oír.")} ` : l.contra ? `${t("Hay quien se opone: anunciar cuesta ánimo.")} ` : ""}${tf(faltan === 1 ? "Anuncia {0} semana y nacerá una iglesia." : "Anuncia {0} semanas y nacerá una iglesia.", faltan)}`}</p>
          <div className="mn-manda">
            {meta && <button type="button" className="mn-ir" data-consejo={es("f")} disabled={quieta} {...con(() => da({ f: 1 }))} data-testid="viajes-termina"><b>Terminar</b></button>}
            {!l.hay && !l.puerto && <button type="button" className="mn-anuncia" data-consejo={es("a")} disabled={quieta || l.contra >= e.animo} {...con(() => da({ a: 1 }))} data-testid="viajes-anuncia"><BookOpen aria-hidden="true" /><b>Anunciar</b>{l.contra > 0 && <em translate="no"><Heart aria-hidden="true" />−{l.contra}</em>}</button>}
            {apuro >= 0 && <button type="button" className="mn-carta-v" data-consejo={es("c")} disabled={quieta} aria-label={tf("Escribir a los de {0}", nombre(apuro))} {...con(() => da({ c: apuro }))} data-testid="viajes-carta"><Feather aria-hidden="true" /><b>Escribir</b><em>{nombre(apuro)}</em></button>}
            <button type="button" data-consejo={es("t")} disabled={quieta || e.pan >= LLENO} {...con(() => da({ t: 1 }))} data-testid="viajes-trabaja"><Tienda /><b>Trabajar</b><em translate="no"><Pan />+{Math.min(OFICIO, LLENO - e.pan)}</em></button>
            <button type="button" data-consejo={es("d")} disabled={quieta || e.animo >= LLENO} {...con(() => da({ d: 1 }))} data-testid="viajes-descansa"><Moon aria-hidden="true" /><b>Descansar</b><em translate="no"><Heart aria-hidden="true" />+{Math.min(alivio(l), LLENO - e.animo)}</em></button>
          </div>
        </>}
      </div>
    </div>
  );
}
