/**
 * Lo propio de cada juego (pedido de Luis, 26-dic-2026: «que no sean juegos muertos»): su historia bíblica por capítulos, sus
 * misiones del día, sus medallas, sus puntos y su clasificación. El motor está en shared/mesa/avance.ts; lo de cada juego, en
 * shared/mesa/caminos.ts. Los retratos son pinturas propias (docs/camino-de-los-juegos.md).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as Ventana from "@radix-ui/react-dialog";
import { Link } from "wouter";
import { Check, ChevronRight, Loader2, Lock, Play, Star, X } from "lucide-react";
import { NIVELES_BOT } from "@shared/mesa";
import { MESAS } from "@shared/mesa/index";
import { PUNTOS_ESTRELLA, PUNTOS_LOGRO, PUNTOS_MISION, RANGO_DESDE, abierto, defHecho, estrellasDe, misionesDe, rangoDe, textoMeta, type Avance, type Camino, type Ganancia, type Meta } from "@shared/mesa/avance";
import { CAMINOS, NARRADORES } from "@shared/mesa/caminos";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { textosDeOpciones } from "@shared/mente/temas";
import { esPreguntas, textosDePreguntas } from "@shared/preguntas-local";
import { t, tf } from "@/idioma/contexto";
import { loginUrl } from "@/lib/login-redirect";
import { Cara } from "@/games/templo/mesa/vida";
import { anotarPartida, hoy, useAvance, useMiCuenta, type Jugada } from "./avance-red";
import "./camino.css";

const ARTE = "/arte-juegos/v1/";
export const retrato = (id: string) => `${ARTE}retratos/${id}.webp`;
const MEDALLA = ["", "bronce", "plata", "oro"] as const;
const NOMBRE_MEDALLA = ["", "Medalla de bronce", "Medalla de plata", "Medalla de oro"] as const;
const num = (n: number) => n.toLocaleString("es-419");
const meta = (c: Camino, m: Meta) => tf(...textoMeta(c, m));

export function Estrellas({ bits = 0, grandes }: { bits?: number; grandes?: boolean }) {
  const n = [1, 2, 4].filter((b) => bits & b).length;
  return <span className="cj-estrellas" data-grandes={grandes || undefined} role="img" aria-label={tf("{0} de 3 estrellas", n)}>{[0, 1, 2].map((k) => <Star key={k} aria-hidden="true" data-si={k < n || undefined} />)}</span>;
}
function Barra({ v, de }: { v: number; de: number }) {
  return <span className="cj-barra" aria-hidden="true"><i style={{ width: `${Math.max(v > 0 ? 4 : 0, Math.min(100, (v / de) * 100))}%` }} /></span>;
}

// ---------------------------------------------------------------- mi rango
export function Progreso({ juego }: { juego: string }) {
  const a = useAvance(juego), c = CAMINOS[juego];
  const r = rangoDe(a.puntos), sigue = RANGO_DESDE[r + 1], total = (c.historia?.capitulos.length ?? 0) * 3;
  return (
    <div className="cj-rango" data-testid="juego-rango">
      <img src={`${ARTE}medallas/rango${r + 1}.webp`} alt="" width={72} height={72} />
      <div>
        <b>{c.rangos[r]}</b>
        <Barra v={sigue ? a.puntos - RANGO_DESDE[r] : 1} de={sigue ? sigue - RANGO_DESDE[r] : 1} />
        <small>{sigue ? tf("{0} puntos · faltan {1} para {2}", num(a.puntos), num(sigue - a.puntos), t(c.rangos[r + 1])) : tf("{0} puntos · el rango más alto", num(a.puntos))}</small>
      </div>
      {total > 0 && <span className="cj-cuantas"><Star aria-hidden="true" /> {estrellasDe(a)}<small>/{total}</small></span>}
    </div>
  );
}

// ---------------------------------------------------------------- la historia
/** El capítulo que sigue (para la tarjeta de «Jugar»). */
export function SigueLaHistoria({ juego, abrir }: { juego: string; abrir: (k: number) => void }) {
  const a = useAvance(juego), h = CAMINOS[juego].historia;
  if (!h) return null;
  const k = h.capitulos.findIndex((_, i) => !((a.historia[i] ?? 0) & 1));
  const cap = h.capitulos[k];
  if (!cap) return null;
  return (
    <button type="button" className="cj-sigue" onClick={() => abrir(k)} data-testid="juego-historia-sigue">
      <img src={retrato(cap.quien)} alt="" width={84} height={84} />
      <span><small>{k ? "Sigue la historia" : "Empieza la historia"}</small><b>{h.titulo}</b><i>{tf("Capítulo {0}: {1}", k + 1, t(cap.titulo))}</i></span>
      <ChevronRight aria-hidden="true" />
    </button>
  );
}
export function Historia({ juego, abrir }: { juego: string; abrir: (k: number) => void }) {
  const a = useAvance(juego), h = CAMINOS[juego].historia!;
  return (
    <section className="cj-historia" aria-labelledby="cj-h">
      <h2 id="cj-h">{h.titulo}</h2>
      <p>{h.texto}</p>
      <ol>
        {h.capitulos.map((cap, k) => {
          const si = abierto(a, k), bits = a.historia[k] ?? 0;
          return (
            <li key={k}>
              <button type="button" disabled={!si} onClick={() => abrir(k)} data-testid={`juego-capitulo-${k}`}>
                <img src={retrato(cap.quien)} alt="" width={320} height={320} loading="lazy" />
                <span><small>{tf("Capítulo {0}", k + 1)}</small><b>{cap.titulo}</b>{si ? <Estrellas bits={bits} /> : <i><Lock aria-hidden="true" /> Gana el capítulo anterior</i>}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
/** El capítulo abierto: quien lo cuenta, sus tres metas y el versículo. */
export function VentanaDeCapitulo({ juego, k, cerrar, jugar }: { juego: string; k: number; cerrar: () => void; jugar: (k: number) => void }) {
  const a = useAvance(juego), c = CAMINOS[juego], cap = c.historia!.capitulos[k];
  const bits = a.historia[k] ?? 0, rivales = cap.rivales ?? 1;
  const op = MESAS[juego] ? Object.entries(cap.opciones ?? {}).map(([id, v]) => { const o = MESAS[juego].opciones?.find((x) => x.id === id); return o ? `${t(o.nombre)}: ${t(o.valores.find((x) => x.id === v)!.nombre)}` : ""; }) : (esPreguntas(juego) ? textosDePreguntas(juego, cap.opciones ?? {}) : textosDeOpciones(juego, cap.opciones ?? {})).map(([o, v]) => `${t(o)}: ${t(v)}`);
  return (
    <Ventana.Root open onOpenChange={(si) => !si && cerrar()}>
      <Ventana.Portal>
        <Ventana.Overlay className="cj-fondo" />
        <Ventana.Content className="cj-hoja" aria-describedby={undefined} data-testid="juego-capitulo">
          <div className="cj-desliza">
          <div className="cj-pinta">
            <img src={retrato(cap.quien)} alt="" width={640} height={640} />
            <div><small>{tf("Capítulo {0} · {1}", k + 1, t(cap.como ?? NARRADORES[cap.quien]))}</small><Ventana.Title className="font-serif italic">{cap.titulo}</Ventana.Title></div>
          </div>
          <div className="cj-cuerpo">
            <p className="cj-cuenta">{cap.texto}</p>
            <blockquote data-no-traducir>{t(VERSOS_CAMINO[cap.ref])}<cite>{t(cap.ref)}</cite></blockquote>
            <h3>Tus tres estrellas</h3>
            <ul className="cj-metas">
              <li data-si={bits & 1 || undefined}><Star aria-hidden="true" />{juego === "tres-en-raya" && cap.nivel === "dificil" ? "No pierdas" : cap.gana ?? c.gana ? t((cap.gana ?? c.gana)!) : "Gana la partida"}</li>
              {cap.metas.map((m, i) => <li key={i} data-si={bits & (2 << i) || undefined}><Star aria-hidden="true" />{meta(c, m)}</li>)}
            </ul>
            <p className="cj-contra">{[tf("Nivel {0}", t(NIVELES_BOT[cap.nivel].nombre)), rivales > 1 ? tf("{0} rivales", rivales) : "", ...op].filter(Boolean).join(" · ")}</p>
          </div>
          </div>
          <div className="cj-pega"><button type="button" className="jg-jugar jm-ya" onClick={() => jugar(k)} data-testid="juego-capitulo-jugar"><Play aria-hidden="true" /> {bits & 1 ? "Jugar otra vez" : "Jugar"}</button></div>
          <Ventana.Close className="cj-cerrar" aria-label="Cerrar"><X aria-hidden="true" /></Ventana.Close>
        </Ventana.Content>
      </Ventana.Portal>
    </Ventana.Root>
  );
}

// ---------------------------------------------------------------- las misiones de hoy y las medallas
function lleva(c: Camino, [id, n]: Meta, x: Record<string, number>): string {
  const v = x[id];
  return defHecho(c, id).tipo === "menor" ? (v === undefined ? "" : tf("Tu mejor marca: {0}", num(v))) : `${num(Math.min(v ?? 0, n))} / ${num(n)}`;
}
function avanza(c: Camino, m: Meta, x: Record<string, number>) {
  const v = x[m[0]];
  return defHecho(c, m[0]).tipo === "menor" ? (v ? Math.min(1, Math.max(0.05, m[1] / v)) : 0) : Math.min(1, (v ?? 0) / m[1]);
}
export function Misiones({ juego }: { juego: string }) {
  const a = useAvance(juego), c = CAMINOS[juego], dia = hoy();
  const x = a.dia === dia ? a : ({ hoy: {}, hechas: [] } as unknown as Avance);
  return (
    <section className="cj-misiones">
      <h2>Misiones de hoy</h2>
      <p>Cambian cada día. Cada una da {PUNTOS_MISION} puntos, y las tres juntas, {PUNTOS_MISION} más.</p>
      <ul>
        {misionesDe(juego, c, dia).map((m) => {
          const si = x.hechas.includes(m), mm = c.misiones[m];
          return <li key={m} data-si={si || undefined}><span className="cj-hecha">{si && <Check aria-hidden="true" />}</span><div><b>{meta(c, mm)}</b><Barra v={si ? 1 : avanza(c, mm, x.hoy)} de={1} /></div><small>{si ? "Lista" : lleva(c, mm, x.hoy)}</small></li>;
        })}
      </ul>
      <h2>Medallas</h2>
      <ul className="cj-medallas">
        {c.logros.map((l) => {
          const m = a.logros[l.id] ?? 0, sig: Meta = [l.id, l.metas[Math.min(m, 2)]];
          return (
            <li key={l.id} data-m={m || undefined}>
              <img src={`${ARTE}medallas/${MEDALLA[m || 1]}.webp`} alt={m ? NOMBRE_MEDALLA[m] : "Todavía no la tienes"} width={72} height={72} loading="lazy" />
              <b>{l.nombre}</b>
              <span>{meta(c, sig)}</span>
              {m < 3 ? <><Barra v={avanza(c, sig, a.total)} de={1} /><small>{lleva(c, sig, a.total) || tf("Da {0} puntos", PUNTOS_LOGRO[m])}</small></> : <small>Completa</small>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------- la clasificación
type Fila = { puesto: number; nombre: string; foto: string | null; puntos: number; esYo: boolean };
const PLAZOS = [{ id: "semana", nombre: "Esta semana" }, { id: "siempre", nombre: "Siempre" }, { id: "amigos", nombre: "Amistades" }] as const;
function Foto({ f, n, tam }: { f: Fila; n: number; tam: number }) {
  const [mal, setMal] = useState(false);
  return f.foto && !mal ? <img src={f.foto} alt="" width={tam} height={tam} className="cj-foto" onError={() => setMal(true)} /> : <Cara nombre="" n={n} tam={tam} className="cj-foto" />;
}
/** `marcas`: el juego lleva récord (los de acción), y esa es su primera tabla. */
export function Tabla({ juego, titulo = "Clasificación", marcas }: { juego: string; titulo?: string; marcas?: boolean }) {
  const uid = useMiCuenta();
  const [de, setDe] = useState<(typeof PLAZOS)[number]["id"] | "marca">(marcas ? "marca" : "semana");
  const [filas, setFilas] = useState<Fila[] | "cargando" | "no">("cargando");
  useEffect(() => {
    if (!uid) return;
    let viva = true;
    setFilas("cargando");
    void fetch(`/api/mesa/avance/${juego}/tabla?de=${de}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => viva && setFilas(d.filas))
      .catch(() => viva && setFilas("no"));
    return () => {
      viva = false;
    };
  }, [uid, juego, de]);
  const l = Array.isArray(filas) ? filas : [];
  return (
    <section className="cj-tabla" aria-labelledby="cj-t" data-testid="juego-tabla">
      <h2 id="cj-t">{titulo}</h2>
      {uid === null ? (
        <div className="cj-vacia"><p>Entra con tu cuenta para ver quién va primero y aparecer aquí. Lo que ya jugaste en este aparato se suma a tu cuenta.</p><Link className="jg-jugar" href={loginUrl()}>Entrar</Link></div>
      ) : (
        <>
          <div className="cj-plazos" role="radiogroup" aria-label="Qué clasificación ver">{[...(marcas ? [{ id: "marca" as const, nombre: "Récords" }] : []), ...PLAZOS].map((p) => <button key={p.id} type="button" role="radio" aria-checked={p.id === de} onClick={() => setDe(p.id)}>{p.nombre}</button>)}</div>
          {filas === "cargando" ? <p className="cj-vacia"><Loader2 className="animate-spin" aria-label="Cargando" /></p>
            : filas === "no" ? <p className="cj-vacia">No pudimos traer la clasificación. Revisa tu conexión.</p>
            : !l.length ? <p className="cj-vacia">{de === "amigos" ? "Esta semana todavía no ha jugado ninguna de tus amistades." : "Todavía no hay nadie. Gana una partida y estrena la tabla."}</p>
            : (
              <>
                <ol className="cj-podio">{l.slice(0, 3).map((f, i) => <li key={i} data-n={i + 1} data-yo={f.esYo || undefined}><Foto f={f} n={i} tam={i ? 64 : 80} /><img className="cj-puesto" src={`${ARTE}medallas/${["oro", "plata", "bronce"][i]}.webp`} alt={tf("Puesto {0}", f.puesto)} width={38} height={38} /><b translate="no">{f.nombre}</b><small>{tf("{0} puntos", num(f.puntos))}</small></li>)}</ol>
                {l.length > 3 && <ol className="cj-filas">{l.slice(3).map((f, i) => <li key={i} data-yo={f.esYo || undefined} data-salto={i > 0 && f.puesto > l[i + 2].puesto + 1 && i === l.length - 4 || undefined}><i>{f.puesto}</i><Foto f={f} n={i + 3} tam={40} /><b translate="no">{f.nombre}</b><small>{num(f.puntos)}</small></li>)}</ol>}
              </>
            )}
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- lo que dejó la partida (en la ventana del final)
export function LoGanado({ juego, partida, capitulo, alSaber }: { juego: string; partida: Jugada | null; capitulo?: number; alSaber?: (g: Ganancia | null) => void }) {
  const uid = useMiCuenta();
  const [g, setG] = useState<Ganancia | null | undefined>(undefined);
  const pedida = useRef(false);
  useEffect(() => {
    if (pedida.current || uid === undefined) return;
    pedida.current = true;
    void anotarPartida(uid, juego, partida, capitulo).then((x) => (setG(x), alSaber?.(x)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);
  return <Contado juego={juego} g={g} capitulo={capitulo} />;
}
/** Lo mismo, para quien ya anotó la partida por su cuenta (undefined: todavía se está contando; null: no cuenta). */
export function Contado({ juego, g, capitulo }: { juego: string; g: Ganancia | null | undefined; capitulo?: number }) {
  if (g === null) return null;
  if (!g) return <p className="cj-ganado cj-contando"><Loader2 className="animate-spin" aria-hidden="true" /> Contando los puntos…</p>;
  return <Ganado juego={juego} g={g} capitulo={capitulo} />;
}
/** Lo que se ganó, ya contado. `metas`: cómo se dicen las tres estrellas, si no son las de siempre. */
export function Ganado({ juego, g, capitulo, metas }: { juego: string; g: Ganancia; capitulo?: number; metas?: string[] }) {
  const c = CAMINOS[juego];
  const r = rangoDe(g.ahora), sigue = RANGO_DESDE[r + 1], cap = capitulo !== undefined ? c.historia?.capitulos[capitulo] : undefined;
  const lineas: ReactNode[] = [
    ...g.misiones.map((m) => <li key={`m${m}`}><span className="cj-hecha" data-si><Check aria-hidden="true" /></span><span>{meta(c, c.misiones[m])}</span><b>+{PUNTOS_MISION}</b></li>),
    ...(g.todas ? [<li key="t"><span className="cj-hecha" data-si><Check aria-hidden="true" /></span><span>Las tres misiones de hoy</span><b>+{PUNTOS_MISION}</b></li>] : []),
    ...g.logros.map((l) => <li key={`l${l.id}`}><img src={`${ARTE}medallas/${MEDALLA[l.medalla]}.webp`} alt={NOMBRE_MEDALLA[l.medalla]} width={38} height={38} /><span>{c.logros.find((x) => x.id === l.id)!.nombre}</span><b>+{PUNTOS_LOGRO[l.medalla - 1]}</b></li>),
  ];
  return (
    <div className="cj-ganado" data-testid="juego-ganado">
      {cap && (
        <ul className="cj-metas">
          {(metas ?? [juego === "tres-en-raya" && cap.nivel === "dificil" ? "No pierdas" : cap.gana ?? c.gana ? t((cap.gana ?? c.gana)!) : "Gana la partida", ...cap.metas.map((m) => meta(c, m))]).map((x, i) => <li key={i} data-si={g.estrellas & (1 << i) || undefined}><Star aria-hidden="true" /><span>{x}</span>{!!(g.nuevas & (1 << i)) && <b>+{PUNTOS_ESTRELLA}</b>}</li>)}
        </ul>
      )}
      {lineas.length > 0 && <ul className="cj-lineas">{lineas}</ul>}
      <div className="cj-suma" data-sube={r > rangoDe(g.antes) || undefined}>
        <img src={`${ARTE}medallas/rango${r + 1}.webp`} alt="" width={56} height={56} />
        <div><b>{tf("+{0} puntos", num(g.puntos))}</b><Barra v={sigue ? g.ahora - RANGO_DESDE[r] : 1} de={sigue ? sigue - RANGO_DESDE[r] : 1} /><small>{r > rangoDe(g.antes) ? tf("¡Subiste de rango! Ahora eres {0}", t(c.rangos[r])) : sigue ? tf("{0} · faltan {1} para {2}", t(c.rangos[r]), num(sigue - g.ahora), t(c.rangos[r + 1])) : c.rangos[r]}</small></div>
      </div>
      {g.tope && <small className="cj-tope">Ya sumaste lo máximo de hoy por partidas. Las misiones, las medallas y la historia siguen dando puntos.</small>}
    </div>
  );
}
