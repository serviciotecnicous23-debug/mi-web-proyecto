/**
 * Piezas que comparten la pantalla de «¿Quién es sabio?» (SabioUI.tsx y SabioPortada.tsx), el duelo de sabios (SabioDuelo.tsx),
 * la noche (SabioNoche.tsx) y las llamadas (SabioLlamada.tsx): pedir al servidor, los números, y la mesa del concurso
 * (sabio.css): lo que dice el presentador, el reloj, las gradas, la pregunta en su pergamino y las respuestas de madera.
 */
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, Loader2, Pause, X } from "lucide-react";
import { COMODINES, GRADAS, GRADAS_SEGURAS, PUNTOS_GRADA, canticoGrada, dificultadGrada, type Comodin, type Relacion } from "@shared/sabio";
import type { Verso } from "@shared/calendario";
import { ICONO_CAMINO } from "./barrio-chat";
import { Ico } from "./iconos";
import { Cara } from "./mesa/vida";
import "./sabio.css";

/**
 * El concurso abierto desde su propio juego (games/sabio, /juegos/quien-es-sabio) y no desde Jerusalén en línea: no se habla de
 * lo de la ciudad (gozo, trajes, vecinos, tu casa), al terminar se ven los puntos del juego, y se sale a su portada.
 */
export type ModoDeSabio = "atril" | "duelos" | "noches" | "semana";
export const SabioFuera = createContext<{ inicio: ModoDeSabio; salir: () => void; /** Lo que ganó la partida que acaba de terminar. */ ganado: ReactNode } | null>(null);
export const Dentro = ({ children }: { children: ReactNode }) => (useContext(SabioFuera) ? null : <>{children}</>);
export const Afuera = ({ children }: { children: ReactNode }) => (useContext(SabioFuera) ? <>{children}</> : null);
/** Los puntos que dejó, al terminar (solo afuera: adentro se ve el gozo). */
export const LoQueDejo = () => <>{useContext(SabioFuera)?.ganado}</>;

export const API_SABIO = "/api/jerusalen/sabio";

/** Pedir algo al servidor: GET sin cuerpo, POST con cuerpo (o el método que se diga). */
export async function pedir<T>(path: string, body?: unknown, metodo?: "DELETE"): Promise<{ ok: boolean; status: number; data: (T & { message?: string }) | null }> {
  try {
    const res = await fetch(`${API_SABIO}${path}`, {
      method: metodo ?? (body === undefined ? "GET" : "POST"),
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { ok: res.ok, status: res.status, data: (await res.json().catch(() => null)) as (T & { message?: string }) | null };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

export const miles = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const LETRAS = ["A", "B", "C", "D"];
export const primerNombre = (s: string) => s.split(/[\s,]+/)[0] || s;
export const RELACION: Record<Relacion, string> = { amigo: "tu amigo", vecino: "tu vecino", ambos: "tu amigo y vecino" };
/** Las pinturas del concurso (docs/arte-de-los-juegos.md). */
export const pinturaSabio = (n: string) => `/arte-juegos/v1/sabio/${n}.webp`;

/** El logo del concurso: las siete columnas de la casa de la sabiduría (Proverbios 9:1) y el nombre en oro. */
export function LogoSabio() {
  return (
    <div className="sb-logo" aria-label="¿Quién es sabio? La casa de la sabiduría">
      <svg viewBox="0 0 64 48" aria-hidden="true">
        <defs>
          <linearGradient id="sabio-oro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3c4" />
            <stop offset=".55" stopColor="#f3c95a" />
            <stop offset="1" stopColor="#b9801a" />
          </linearGradient>
        </defs>
        <path d="M6 15 L32 3 L58 15 Z" fill="url(#sabio-oro)" />
        <rect x="6" y="15.5" width="52" height="3" rx="1" fill="url(#sabio-oro)" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i}>
            <rect x={8.4 + i * 7.6} y="20" width="3.6" height="19" rx="1" fill="url(#sabio-oro)" />
            <rect x={7.6 + i * 7.6} y="38.5" width="5.2" height="2" rx=".6" fill="url(#sabio-oro)" />
          </g>
        ))}
        <rect x="4" y="41.5" width="56" height="3.2" rx="1.2" fill="url(#sabio-oro)" />
        <circle cx="32" cy="10.4" r="2.2" fill="#fff8de" />
      </svg>
      <div>
        <p className="font-serif">¿Quién es sabio?</p>
        <small>La casa de la sabiduría</small>
      </div>
    </div>
  );
}

/** Lo que dice Etán: un globo sobre la pintura, en la orilla de la mesa (si solo cambia un número, no vuelve a entrar). */
export function Presentador({ dice }: { dice: string }) {
  if (dice === "…") return null;
  return (
    <p className="sb-dice" data-testid="sabio-presentador" aria-live="polite">
      <span key={dice.replace(/\d+/g, "0")} className="font-serif">{dice}</span>
    </p>
  );
}

/** Lo que dice Etán al abrir una sala (escrito en la mesa, no sobre la pintura). */
export function Saluda({ dice }: { dice: string }) {
  return <p className="sb-saluda font-serif" data-testid="sabio-presentador">{dice}</p>;
}

export function Reloj({ restan, total, detenido = false }: { restan: number; total: number; detenido?: boolean }) {
  const c = 2 * Math.PI * 18;
  const frac = Math.max(0, Math.min(1, restan / Math.max(1, total)));
  const color = restan <= 5 ? "#d8402a" : restan <= 10 ? "#ef9b26" : "#e2a93b";
  return (
    <div className="sb-reloj" data-poco={(restan <= 5 && !detenido) || undefined} role="timer" aria-label={`Quedan ${restan} segundos`} data-testid="sabio-reloj">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="21" fill="#fbf1da" />
        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(122,74,18,.2)" strokeWidth="5" />
        <circle cx="22" cy="22" r="18" fill="none" stroke={color} strokeWidth="5" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} strokeLinecap="round" style={{ transition: "stroke-dashoffset .25s linear" }} />
      </svg>
      <span>{restan}</span>
      {detenido && <i className="sb-pausa" title="Etán detuvo el reloj"><Pause aria-hidden="true" /></i>}
    </div>
  );
}

const esSegura = (g: number) => (GRADAS_SEGURAS as readonly number[]).includes(g) || g === GRADAS;

/** Las quince gradas como una escalera de lado: las subidas en oro y la de ahora encendida. */
export function Pasos({ grada }: { grada: number }) {
  return (
    <div className="sb-pasos" aria-hidden="true">
      {Array.from({ length: GRADAS }, (_, i) => (
        <i key={i} data-es={i < grada ? "subida" : i === grada ? "ahora" : undefined} data-segura={esSegura(i + 1) || undefined} style={{ ["--g" as string]: i }} />
      ))}
    </div>
  );
}

/** Las quince gradas con lo que vale cada una (al lado en la computadora, en su ventana en el teléfono). */
export function Escalera({ grada }: { grada: number }) {
  return (
    <ol className="sb-escalera" data-testid="sabio-escalera">
      {Array.from({ length: GRADAS }, (_, i) => GRADAS - i).map((g) => {
        const nivel = dificultadGrada(g);
        return (
          <li key={g} data-es={g <= grada ? "subida" : g === grada + 1 ? "ahora" : undefined} data-segura={esSegura(g) || undefined} aria-current={g === grada + 1 ? "step" : undefined}>
            <b>{g <= grada ? <Check aria-label="subida" /> : g}</b>
            {/* el nombre del nivel va en la grada más alta de cada tramo de tres */}
            {nivel.hasta === g && <small style={{ background: nivel.color }}>{nivel.nombre}</small>}
            <span>{miles(PUNTOS_GRADA[g])}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** En qué grada va, qué tan difícil es, por cuánto se juega y lo que ya no se pierde. */
export function EnQueGrada({ n, vale, seguro, testid }: { n: number; vale: ReactNode; seguro: number; testid: string }) {
  const g = Math.min(GRADAS, n);
  const nivel = dificultadGrada(g);
  return (
    <div>
      <p className="sb-grada" data-testid={testid} title={canticoGrada(g)}>
        <span>Grada {g} de {GRADAS}</span>
        <span style={{ background: nivel.color }} data-testid="sabio-dificultad">{nivel.nombre}</span>
      </p>
      <p className="sb-vale">{vale} · seguro {miles(seguro)}</p>
    </div>
  );
}

export type EstadoOpcion = "elegida" | "fija" | "bien" | "mal" | "tenue" | "fuera";
/**
 * Las cuatro respuestas en sus tablas de madera. `estado` dice cómo se ve cada una; `nota` es el nombre de quien la
 * aconsejó o la eligió; `pct`, lo que respondió el pueblo (la raya de oro de abajo).
 */
export function Opciones({ opciones, estado, nota, pct, elegir, cerradas, testid }: {
  opciones: string[];
  estado?: (o: string, i: number) => EstadoOpcion | undefined;
  nota?: (o: string, i: number) => ReactNode;
  pct?: number[] | null;
  elegir?: (o: string, i: number) => void;
  cerradas?: boolean;
  testid?: string;
}) {
  return (
    <div className="sb-ops" data-largas={opciones.some((o) => o.length > 40) || undefined}>
      {opciones.map((o, i) => {
        const e = estado?.(o, i);
        const dentro = (
          <>
            <b className="font-serif">{e === "bien" ? <Check aria-label="Correcta" /> : e === "mal" ? <X aria-label="Equivocada" /> : LETRAS[i]}</b>
            <span>
              {o}
              <em>{nota?.(o, i)}{pct && e !== "fuera" && <small>{pct[i]}%</small>}</em>
            </span>
            {pct && e !== "fuera" && <i style={{ ["--p" as string]: pct[i] / 100 }} />}
          </>
        );
        const comunes = { className: "sb-op", "data-es": e, style: { ["--n" as string]: i }, "data-testid": testid ? `${testid}-${i}` : undefined };
        return elegir ? (
          <button key={`${i}-${o}`} type="button" {...comunes} disabled={cerradas || e === "fuera"} aria-hidden={e === "fuera" || undefined} aria-pressed={e === "elegida" || e === "fija"} onClick={() => elegir(o, i)}>
            {dentro}
          </button>
        ) : (
          <div key={`${i}-${o}`} {...comunes}>{dentro}</div>
        );
      })}
    </div>
  );
}

/** La pregunta, en su pergamino que se desenrolla. */
export function Pregunta({ texto, testid }: { texto: string; testid: string }) {
  return <p key={texto} className="sb-hoja sb-pregunta font-serif" data-larga={texto.length > 88 || undefined} data-testid={testid}>{texto}</p>;
}

/** Por qué era esa, con su cita. */
export function Explica({ bien, titulo, texto, cita, testid }: { bien: boolean; titulo?: ReactNode; texto: string; cita: string; testid?: string }) {
  return (
    <div className="sb-explica" data-bien={bien || undefined} data-testid={testid}>
      {titulo && <b>{bien ? <Check aria-hidden="true" /> : <X aria-hidden="true" />} <span>{titulo}</span></b>}
      <p>{texto} <i>({cita})</i></p>
    </div>
  );
}

/** El retrato que le toca a un nombre: siempre el mismo, en la portada, en las tablas y en el atril. */
export function lugarDe(nombre: string): number {
  let h = 7;
  for (const l of nombre) h = (h * 31 + (l.codePointAt(0) ?? 0)) >>> 0;
  return h % 12;
}
/**
 * La cara pintada de quien juega, con el ícono de su camino. En una sala con varios, `lugar` es su asiento (para que no se
 * repita la cara de dos que están juntos).
 */
export function CaraSabio({ nombre, lugar, camino, tam = 42 }: { nombre: string; lugar?: number; camino?: keyof typeof ICONO_CAMINO; tam?: number }) {
  return (
    <span className="sb-cara" style={{ width: tam, height: tam }}>
      <Cara nombre={nombre.includes("🤖") ? nombre : ""} n={lugar ?? lugarDe(nombre)} tam={tam} color="#f0c25a" />
      {camino && <i aria-hidden="true"><Ico e={ICONO_CAMINO[camino]} /></i>}
    </span>
  );
}

/** El puesto en una tabla: los tres primeros en su medalla. */
export const Puesto = ({ p, titulo }: { p: ReactNode; titulo?: string }) => <span className="sb-puesto" data-p={String(p)} title={titulo}>{p}</span>;

/** Los comodines que se usaron, en chiquito. */
export const Usados = ({ usados }: { usados: Comodin[] }) => (
  <>{usados.map((c) => <img key={c} src={pinturaSabio(`co-${c}`)} alt={COMODINES[c].nombre} title={COMODINES[c].nombre} width={19} height={19} />)}</>
);

/** Una ventana encima de todo: a quién llamar, las quince gradas, a quién invitar. Se cierra con Escape o tocando afuera. */
export function Ventana({ titulo, onCerrar, testid, children }: { titulo: string; onCerrar: () => void; testid?: string; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      cerrar.current();
    };
    window.addEventListener("keydown", tecla, true);
    caja.current?.focus({ preventScroll: true });
    return () => window.removeEventListener("keydown", tecla, true);
  }, []);
  // va colgada de la pantalla del concurso, no de la caja que la abre: esa se desplaza y la dejaría fuera de la vista
  return createPortal(
    <div className="sb-velo" onClick={onCerrar}>
      <div ref={caja} className="sb-ventana" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} data-testid={testid} onClick={(e) => e.stopPropagation()}>
        <h2 className="font-serif">{titulo}</h2>
        {children}
      </div>
    </div>,
    document.querySelector(".sb") ?? document.body,
  );
}

export const VersoSabio = ({ v }: { v: Verso }) => <p className="sb-verso font-serif">«{v.text}» <span>{v.ref}</span></p>;
export const Esperando = () => <div className="sb-espera"><Loader2 className="animate-spin" aria-label="Cargando" /></div>;
/** Un nombre sin el robot que lleva el de la computadora (su retrato ya lo dice, y va escrito al lado). */
export const sinRobot = (s: string) => s.replace(/\s*🤖/gu, "");
