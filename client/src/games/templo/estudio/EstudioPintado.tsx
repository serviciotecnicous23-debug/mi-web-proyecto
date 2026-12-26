/**
 * El estudio de «¿Quién es sabio?», pintado (docs/arte-de-los-juegos.md): cada momento del programa es una pintura que se mueve.
 * La pintura se ve al instante y el clip entra encima cuando ya bajó; con «menos movimiento», con ahorro de datos o si el
 * teléfono no deja reproducir (batería baja), queda la pintura con un acercamiento suave. El guion de tomas está en estudio.ts.
 * Mientras se ve, la ciudad duerme (no se dibuja dos veces).
 */
import { useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { Phone } from "lucide-react";
import { GRADAS, GRADAS_SEGURAS, PUNTOS_GRADA, canticoGrada, dificultadGrada } from "@shared/sabio";
import { CiudadCtx } from "../ciudad-ctx";
import { LETRAS, LogoSabio, miles, sinRobot } from "../sabio-comun";
import { Cara, Confeti } from "../mesa/vida";
import { LUEGO, tomaDe, type EnElPodio, type Escena, type Estudio, type FaseEstudio } from "./estudio";

// ---------------------------------------------------------------- los clips: se bajan una vez y quedan en el teléfono
const BASE = "/arte-juegos/v1/sabio/";
const bajados = new Map<string, string>();
const enCurso = new Set<string>();
const cola: string[] = [];
const oyentes = new Set<() => void>();

/** Si conviene quedarse con las pinturas quietas (menos movimiento, ahorro de datos o una conexión lenta). */
function sinClips(): boolean {
  const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c?.saveData || /2g|3g/.test(c?.effectiveType ?? "") || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
function pedirClip(url: string, primero = false) {
  if (bajados.has(url) || enCurso.has(url)) return;
  const i = cola.indexOf(url);
  if (i >= 0) {
    if (!primero) return;
    cola.splice(i, 1);
  }
  if (primero) cola.unshift(url);
  else cola.push(url);
  void bajar();
}
async function bajar() {
  if (enCurso.size >= 2) return;
  const url = cola.shift();
  if (!url) return;
  enCurso.add(url);
  try {
    const r = await fetch(url);
    if (r.ok) bajados.set(url, URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "video/mp4" })));
  } catch {
    // sin conexión: se queda la pintura
  }
  enCurso.delete(url);
  oyentes.forEach((f) => f());
  void bajar();
}
const oir = (f: () => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

// ---------------------------------------------------------------- una toma
function TomaPintada({ escena, ancha, quieta, lista, onLista, children }: { escena: Escena; ancha: boolean; quieta: boolean; lista: boolean; onLista: () => void; children?: ReactNode }) {
  const forma = ancha ? "ancho" : "alto";
  const archivo = `${BASE}${escena}-${forma}.mp4`;
  const clip = useSyncExternalStore(oir, () => bajados.get(archivo) ?? null, () => null);
  const video = useRef<HTMLVideoElement>(null);
  const [anda, setAnda] = useState(false);
  useEffect(() => {
    if (!quieta) pedirClip(archivo, true);
  }, [archivo, quieta]);
  useEffect(() => {
    const v = video.current;
    if (!v || !clip) return;
    const seguir = () => {
      if (document.visibilityState !== "visible") return;
      v.muted = true;
      void v.play().catch(() => undefined);
    };
    seguir();
    document.addEventListener("visibilitychange", seguir);
    return () => document.removeEventListener("visibilitychange", seguir);
  }, [clip]);
  return (
    <div className="es-toma" data-escena={escena} data-lista={lista || undefined}>
      <div className="es-marco" style={{ "--r": ancha ? 1280 / 704 : 640 / 704 } as CSSProperties}>
        {/* la toma se ve recién cuando su pintura llegó (si no llega, igual se sigue) */}
        <img src={`${BASE}${escena}-${forma}.webp`} alt="" draggable={false} decoding="async" onLoad={onLista} onError={onLista} />
        {!quieta && clip && (
          <video ref={video} src={clip} data-anda={anda || undefined} onPlaying={() => setAnda(true)} muted playsInline loop autoPlay disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" />
        )}
        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- los letreros de la pantalla
type Letrero =
  | { de: "logo" }
  | { de: "grada"; n: number }
  | { de: "mensaje"; titulo: string; sub?: string }
  | { de: "llamada"; nombre: string; restan: number }
  | { de: "ancianos"; pct: number[]; quitadas: number[] }
  | { de: "podio"; lista: EnElPodio[] }
  | null;

function LetreroGrada({ n }: { n: number }) {
  const g = Math.min(GRADAS, n);
  const nivel = dificultadGrada(g);
  const segura = (GRADAS_SEGURAS as readonly number[]).includes(g);
  return (
    <div className="es-letrero" key={`g${g}`}>
      <p className="es-sobre">Grada {g} de {GRADAS} · {canticoGrada(g)}</p>
      <p className="es-numero font-serif">{miles(PUNTOS_GRADA[g])}</p>
      <p className="es-bajo"><span style={{ background: nivel.color }}>{nivel.nombre}</span>{segura ? "puntos, y ya no se pierden" : "puntos de sabiduría"}</p>
    </div>
  );
}

/** Los tres primeros, sobre las piedras del podio (los lugares están medidos en la pintura). */
const PIEDRAS: Record<number, { x: number; y: number; tam: number }> = { 1: { x: 50.3, y: 59, tam: 19 }, 2: { x: 34, y: 73, tam: 16 }, 3: { x: 68, y: 73, tam: 16 } };
function EnPodio({ lista, ancha }: { lista: EnElPodio[]; ancha: boolean }) {
  return (
    <>
      {lista.filter((p) => PIEDRAS[p.puesto]).map((p) => {
        const l = PIEDRAS[p.puesto];
        // la pintura del teléfono es el centro de la ancha
        const x = ancha ? l.x : (l.x - 25) * 2;
        return (
          <div key={`${p.puesto}-${p.nombre}`} className="es-ganador" data-puesto={p.puesto} style={{ left: `${x}%`, bottom: `${100 - l.y}%`, "--t": l.tam / 100 } as CSSProperties}>
            <span><Cara nombre={p.nombre.includes("🤖") ? p.nombre : ""} n={p.cara} tam={64} color={["#f2c14e", "#cfd6df", "#d9955b"][p.puesto - 1]} /></span>
            <b translate="no">{sinRobot(p.nombre)}</b>
          </div>
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------- el estudio
export function EstudioPintado({ onListo }: { onListo: (e: Estudio | null) => void }) {
  const { city } = useContext(CiudadCtx);
  const caja = useRef<HTMLDivElement>(null);
  const [fase, setFase] = useState<FaseEstudio>("portada");
  const [i, setI] = useState(0);
  const [letrero, setLetrero] = useState<Letrero>({ de: "logo" });
  const [mirando, setMirando] = useState<string[]>([]);
  const [conGente, setConGente] = useState(false);
  const [ancha, setAncha] = useState(() => window.innerWidth >= 700);
  const [quieta] = useState(sinClips);
  const [golpe, setGolpe] = useState(0);
  const faseRef = useRef(fase);

  // mientras se ve el estudio, la ciudad duerme
  useEffect(() => {
    if (!city?.despierta) return;
    city.dormir(true);
    return () => city.dormir(false);
  }, [city]);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAncha(el.clientWidth >= 700 || el.clientWidth > el.clientHeight * 1.5));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mando = useMemo<Estudio>(
    () => ({
      setFase(f) {
        if (f === faseRef.current && f !== "bien" && f !== "segura") return;
        faseRef.current = f;
        setFase(f);
        setI(0);
        setConGente(false);
        if (f === "bien" || f === "segura" || f === "gano" || f === "podio") setGolpe((x) => x + 1);
      },
      sinLetrero: () => setLetrero(null),
      mostrarLogo: () => setLetrero({ de: "logo" }),
      mostrarGrada: (n) => setLetrero({ de: "grada", n }),
      mostrarMensaje: (titulo, sub) => setLetrero({ de: "mensaje", titulo, sub }),
      mostrarLlamada: (nombre, restan) => setLetrero({ de: "llamada", nombre, restan }),
      mostrarAncianos: (pct, quitadas) => setLetrero({ de: "ancianos", pct, quitadas }),
      mostrarPodio(lista) {
        faseRef.current = "podio";
        setFase("podio");
        setI(0);
        setLetrero({ de: "podio", lista });
        setGolpe((x) => x + 1);
      },
      setMirando: (n) => setMirando((a) => (a.join() === n.join() ? a : n)),
      aplauso: () => setConGente(true),
    }),
    [],
  );
  const listo = useRef(onListo);
  listo.current = onListo;
  useEffect(() => {
    listo.current(mando);
    if (import.meta.env.DEV) (window as unknown as { __estudio?: Estudio }).__estudio = mando;
    return () => listo.current(null);
  }, [mando]);

  // la toma que toca: la de un momento especial (la llamada, los ancianos, un aplauso) o la del guion
  const calmada = fase === "pregunta" || fase === "mirando" || fase === "entre";
  const escena: Escena = letrero?.de === "llamada" ? "llamada" : letrero?.de === "ancianos" ? "ancianos" : conGente && calmada ? "publico" : tomaDe(fase, i)[0];
  useEffect(() => {
    const t = setTimeout(() => setI((x) => x + 1), tomaDe(fase, i)[1] * 1000);
    return () => clearTimeout(t);
  }, [fase, i]);
  useEffect(() => {
    if (!conGente) return;
    const t = setTimeout(() => setConGente(false), 3200);
    return () => clearTimeout(t);
  }, [conGente]);
  // lo que viene después se va bajando desde ya
  useEffect(() => {
    if (quieta) return;
    const forma = ancha ? "ancho" : "alto";
    for (const e of LUEGO[fase] ?? []) pedirClip(`${BASE}${e}-${forma}.mp4`);
    for (const e of LUEGO[fase] ?? []) new Image().src = `${BASE}${e}-${forma}.webp`;
  }, [fase, ancha, quieta]);

  // la toma nueva entra encima de la anterior cuando su pintura ya llegó, y recién entonces se quita la de abajo
  const [capas, setCapas] = useState<{ k: number; e: Escena; lista: boolean }[]>([{ k: 0, e: escena, lista: false }]);
  useEffect(() => {
    setCapas((c) => (c[c.length - 1].e === escena ? c : [...c.slice(-2), { k: c[c.length - 1].k + 1, e: escena, lista: false }]));
  }, [escena]);
  const llego = (k: number) => setCapas((c) => (c.find((x) => x.k === k)?.lista === false ? c.map((x) => (x.k === k ? { ...x, lista: true } : x)) : c));
  const arriba = [...capas].reverse().find((c) => c.lista)?.k ?? -1;
  useEffect(() => {
    if (arriba < 0) return;
    const t = setTimeout(() => setCapas((c) => (c.some((x) => x.k < arriba) ? c.filter((x) => x.k >= arriba) : c)), 800);
    return () => clearTimeout(t);
  }, [arriba]);

  return (
    <div ref={caja} className="es" data-fase={fase} data-escena={escena} data-testid="sabio-estudio">
      <div className="es-tomas" aria-hidden={letrero?.de !== "podio"}>
        {capas.map((c) => (
          <TomaPintada key={c.k} escena={c.e} ancha={ancha} quieta={quieta} lista={c.lista} onLista={() => llego(c.k)}>
            {c.e === "podio" && letrero?.de === "podio" && <EnPodio lista={letrero.lista} ancha={ancha} />}
          </TomaPintada>
        ))}
      </div>
      <div className="es-luz" key={`luz${golpe}-${fase}`} aria-hidden="true" />
      {golpe > 0 && <Confeti disparo={golpe} duracion={fase === "gano" || fase === "podio" ? 5200 : 2600} />}
      {letrero?.de === "logo" && <div className="es-letrero es-logo" aria-hidden="true"><LogoSabio /></div>}
      {letrero?.de === "grada" && <LetreroGrada n={letrero.n} />}
      {letrero?.de === "mensaje" && (
        <div className="es-letrero" key={letrero.titulo}>
          <p className="es-titulo font-serif">{letrero.titulo}</p>
          {letrero.sub && <p className="es-bajo">{letrero.sub}</p>}
        </div>
      )}
      {letrero?.de === "llamada" && (
        <div className="es-letrero">
          <p className="es-sobre"><Phone aria-hidden="true" /> Llamando a</p>
          <p className="es-titulo font-serif" translate="no">{letrero.nombre}</p>
          <p className="es-bajo">{letrero.restan} segundos</p>
        </div>
      )}
      {letrero?.de === "ancianos" && (
        <div className="es-letrero es-barras" data-testid="sabio-barras">
          {letrero.pct.map((p, k) => (
            <div key={k} data-fuera={letrero.quitadas.includes(k) || undefined} style={{ "--p": p / 100 } as CSSProperties}><b>{p}%</b><i /><span>{LETRAS[k]}</span></div>
          ))}
        </div>
      )}
      {escena === "publico" && mirando.length > 0 && <p className="es-miran">En el público: <span translate="no">{mirando.slice(0, 3).join(", ")}</span>{mirando.length > 3 ? ` y ${mirando.length - 3} más` : ""}</p>}
    </div>
  );
}
