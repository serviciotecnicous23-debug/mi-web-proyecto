/**
 * Una partida en un solo aparato: contra la computadora, o varios alrededor del mismo teléfono (o de una computadora conectada al
 * televisor). La lleva shared/preguntas-local.ts; aquí van el reloj, la pausa, lo que se guarda y el cuadro del final.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, LogOut, Play, RotateCcw } from "lucide-react";
import { andar, avanzarLocal, empezarLocal, esperaBots, horaDe, jugarLocal, parar, paraMandar, pistasLocal, quedaLocal, repartoQuien, responderLocal, resultadoLocal, retratoLocal, rutaReparto, sonVarios, tribuEn, vistaLocal, type JugadaLocal, type PartidaLocal, type Reloj, type Reparto } from "@shared/preguntas-local";
import { CAMINOS, NARRADORES } from "@shared/mesa/caminos";
import { VERSOS_CAMINO } from "@shared/mesa/caminos-versos";
import { JUEGOS } from "@shared/juegos-grupo";
import { t, tf, useIdioma } from "@/idioma/contexto";
import { LoGanado } from "@/games/camino/camino";
import { Final } from "@/games/mesa/pagina";
import { fijarCaras, sinRobot } from "@/games/templo/mesa/vida";
import { suena } from "@/games/mente/sonido";
import { Emblema } from "./Emblema";
import { JuegoDePreguntas, rondaDe } from "./Juego";
import { Marco } from "./Marco";
import { anotaVistas, guarda, leerVistas, type Config, type Guardada } from "./guardado";
import { useTeclas } from "./piezas";
import { suenaPregunta } from "./sonido";

/** Lo que queda detrás del cuadro del final. */
export const MIRAR = { tribus: "El campamento", esgrima: "El libro", quien: null };
const ahora = () => performance.now();

async function reparte(cfg: Config, lengua: string): Promise<Reparto> {
  const semilla = crypto.getRandomValues(new Uint32Array(1))[0], vistas = leerVistas(cfg.juego);
  if (cfg.juego === "quien") {
    const { cargaQuien } = await import("@/games/mente/juegos");
    return repartoQuien(await cargaQuien(lengua), semilla, cfg.opciones.preguntas, vistas);
  }
  const r = await fetch(rutaReparto(cfg.juego, { ...cfg.opciones, semilla, nivel: cfg.nivel, sillas: cfg.sillas.length, vistas }));
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

function usePartida(cfg: Config, guardada: Guardada | null) {
  const { idioma } = useIdioma();
  const [p, pon] = useState<PartidaLocal | null>(guardada?.e ?? null), [mal, setMal] = useState(false), [pausa, setPausa] = useState(false), [pistas, setPistas] = useState(0);
  const ref = useRef(p), reloj = useRef<Reloj>({ va: guardada?.va ?? 0, desde: null }), cambio = useRef({ clave: "", en: 0 }), lista = useRef(false);
  const hora = () => horaDe(reloj.current, ahora());
  const poner = useCallback((x: PartidaLocal) => {
    const clave = `${x.ronda} ${x.fase}`;
    if (cambio.current.clave !== clave) cambio.current = { clave, en: ahora() };
    ref.current = x;
    pon(x);
    guarda(cfg.juego, x.fase === "fin" ? null : { cfg, e: x, va: hora() });
  }, [cfg]);
  const pide = useCallback(() => {
    setMal(false);
    let vivo = true;
    reparte(cfg, idioma).then((r) => {
      if (!vivo || ref.current) return;
      anotaVistas(cfg.juego, r);
      reloj.current = { va: 0, desde: document.hidden ? null : ahora() };
      setPausa(document.hidden);
      poner(empezarLocal(r, cfg.sillas, cfg.nivel, cfg.opciones));
    }, () => vivo && setMal(true));
    return () => void (vivo = false);
  }, [cfg, idioma, poner]);
  useEffect(() => {
    if (!ref.current) return pide();
    reloj.current = andar(reloj.current, ahora());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // el tic: pone la partida al día (se acaba un reloj, contesta la computadora, sale otra pista)
  useEffect(() => {
    const id = setInterval(() => {
      const x = ref.current;
      if (!x || reloj.current.desde === null || x.fase === "fin") return;
      // sin nada que hacer más que esperar a la computadora, el reloj corre tres veces más rápido (dos en el robo, que se vea venir)
      if (esperaBots(x) && (x.fase === "robo" || cfg.juego !== "tribus" || lista.current)) reloj.current.va += x.fase === "robo" ? 100 : 200;
      const y = avanzarLocal(x, hora());
      if (y !== x) poner(y);
      if (cfg.juego === "quien") setPistas(pistasLocal(y, hora()));
    }, 100);
    return () => clearInterval(id);
  }, [cfg, poner]);
  const para = useCallback((si: boolean) => {
    const x = ref.current;
    if (!x || x.fase === "fin") return;
    reloj.current = si ? parar(reloj.current, ahora()) : andar(reloj.current, ahora());
    setPausa(si);
    if (si) guarda(cfg.juego, { cfg, e: x, va: reloj.current.va });
  }, [cfg]);
  // si se va de la página, la partida espera (y nadie gana tiempo para buscar la respuesta: la pausa la tapa)
  useEffect(() => {
    const mira = () => document.hidden && para(true), cierra = () => para(true);
    document.addEventListener("visibilitychange", mira);
    addEventListener("pagehide", cierra);
    return () => {
      document.removeEventListener("visibilitychange", mira);
      removeEventListener("pagehide", cierra);
    };
  }, [para]);
  useEffect(() => () => para(true), [para]);
  /** Lo que se toca por error al cambiar de pregunta (un dedo que venía de antes) no cuenta. */
  const reciente = () => ahora() - cambio.current.en < 350;
  const juega = (n: number, j: JugadaLocal | { o: string }) => {
    const x = ref.current;
    if (!x || reloj.current.desde === null || (reciente() && j !== "ayuda")) return;
    const y = typeof j === "object" ? responderLocal(x, n, j.o, hora()) : jugarLocal(x, n, j, hora());
    if (y) poner(y);
  };
  return { p, mal, pide, pausa, para, pistas, juega, hora, lista: (si: boolean) => void (lista.current = si), queda: () => (ref.current ? quedaLocal(ref.current, hora()) : 0) };
}

/** Quién cuenta el capítulo y cómo se llama, en la lengua de la página. */
export function narrador(cfg: Config): { id: string; nombre: string } | null {
  const c = cfg.capitulo === undefined ? undefined : CAMINOS[cfg.juego]?.historia?.capitulos[cfg.capitulo];
  return c ? { id: c.quien, nombre: t(c.como ?? NARRADORES[c.quien]) } : null;
}

export default function Partida({ cfg, inicial, otra, capitulo, salir }: { cfg: Config; inicial: Guardada | null; otra: () => void; capitulo?: (k: number) => void; salir: () => void }) {
  const k = usePartida(cfg, inicial), { p } = k, quien = narrador(cfg), varios = sonVarios(cfg), tribus = cfg.juego === "tribus", fin = p?.fase === "fin", def = JUEGOS[cfg.juego];
  fijarCaras(cfg.sillas.map((s) => s.nombre), quien && !tribus ? { nombre: `${quien.nombre} 🤖`, id: quien.id } : null);
  useEffect(() => () => fijarCaras([]), []);
  const yo = varios ? null : 0;
  // la vista cambia con la partida y con cada pista que sale
  const v = useMemo(() => p && vistaLocal(p, yo, k.hora()), [p, k.pistas, yo]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = useMemo(() => (fin ? resultadoLocal(p!) : null), [p, fin]), gane = !!r && (varios ? r.ganadores.length > 0 : r.ganadores.includes(0));
  const [cuadro, setCuadro] = useState(false), [paso, setPaso] = useState(false), caps = CAMINOS[cfg.juego]?.historia?.capitulos, cap = cfg.capitulo === undefined ? undefined : caps?.[cfg.capitulo];
  useEffect(() => {
    if (!r) return;
    if (tribus && r.ganadores.length) suenaPregunta.marcha();
    else if (gane) suena.gana();
    else suena.pierde();
    // primero se ve la marcha: la tribu que ganó va delante
    const id = setTimeout(() => setCuadro(true), tribus && r.ganadores.length ? 4200 : 1300);
    return () => clearTimeout(id);
  }, [r, tribus, gane]);

  useTeclas((tecla) => !!p && !fin && (tecla === "Escape" ? (k.para(true), true) : tecla === "Enter" && p.fase === "preparar" && (k.juega(persona, "seguir"), true)));
  const nombres = (n: number) => (tribus ? t(tribuEn(p!, n).nombre) : sinRobot(cfg.sillas[n].nombre));
  const jugada = fin ? paraMandar(p!) : null;
  const persona = cfg.sillas.findIndex((s) => !s.bot);
  return (
    <Marco citas={cfg.opciones.biblia} juego={cfg.juego} nombre={t(def.nombre)} ronda={v && !fin && p!.fase !== "preparar" ? rondaDe(v) : null} salir={salir} pausa={p && !fin ? () => k.para(true) : undefined} suena={!k.pausa && !fin}>
      {!p || !v ? (
        <div className="jm-tapa">
          {k.mal ? <><h2>No pudimos traer las preguntas</h2><p>Revisa tu conexión y vuelve a intentar.</p><button type="button" className="jg-jugar" onClick={k.pide}><RotateCcw aria-hidden="true" /> Intentar otra vez</button></> : <p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Escogiendo las preguntas…</p>}
        </div>
      ) : (
        <JuegoDePreguntas p={v} queda={k.queda} fin={r?.ganadores ?? null} retrato={cfg.juego === "quien" ? retratoLocal(p) : undefined}
          hace={{ responde: (o) => v.local.contesta !== null && k.juega(v.local.contesta, { o }), ayuda: () => k.juega(v.juego === "tribus" ? v.enTurno : 0, "ayuda"), jugada: (j, n) => k.juega(n ?? persona, j), lista: k.lista }} />
      )}
      {k.pausa && !fin && (
        <div className="jq-pausa" onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), k.para(false))} role="dialog" aria-modal="true" aria-labelledby="jq-p" data-testid="preguntas-pausado">
          <h2 id="jq-p" className="font-serif italic">Pausa</h2>
          <p>Tu partida queda guardada.</p>
          <button type="button" className="jg-jugar" autoFocus onClick={() => k.para(false)} data-testid="preguntas-seguir-pausa"><Play aria-hidden="true" /> Seguir jugando</button>
          <button type="button" onClick={otra}><RotateCcw aria-hidden="true" /> Empezar otra</button>
          <button type="button" onClick={salir} data-testid="preguntas-salir"><LogOut aria-hidden="true" /> Salir</button>
        </div>
      )}
      {cuadro && r && (
        <Final gane={gane} mirar={MIRAR[cfg.juego]} verso={cap ? { text: VERSOS_CAMINO[cap.ref], ref: cap.ref } : def.verso}
          titulo={!r.ganadores.length ? t("Nadie sumó esta vez") : r.ganadores.length > 1 ? t("¡Empate!") : tribus ? tf("¡Ganó la tribu de {0}!", nombres(r.ganadores[0])) : gane && !varios ? t("¡Ganaste!") : tf("¡Ganó {0}!", nombres(r.ganadores[0]))}
          filas={r.filas.map((f) => ({ n: f.silla, gano: f.gano, nombre: tribus ? `${nombres(f.silla)}${varios && !cfg.sillas[f.silla].bot && cfg.sillas[f.silla].nombre !== tribuEn(p!, f.silla).nombre ? ` · ${cfg.sillas[f.silla].nombre}` : ""}` : cfg.sillas[f.silla].nombre, cara: tribus ? <Emblema id={tribuEn(p!, f.silla).id} tam={42} /> : undefined, detalle: detalle(p!, f.silla) }))}
          premio={jugada && <LoGanado juego={cfg.juego} partida={jugada} capitulo={cfg.capitulo} alSaber={(g) => setPaso(!!g && !!(g.estrellas & 1))} />}
          sigue={paso && capitulo && caps?.[cfg.capitulo! + 1] ? () => capitulo(cfg.capitulo! + 1) : null} otra={otra} salir={salir} />
      )}
    </Marco>
  );
}

/** «300 puntos · 3 aciertos», y en «¿Quién soy?» solo los puntos. */
function detalle(p: PartidaLocal, n: number): string {
  const puntos = tf(p.puntos[n] === 1 ? "{0} punto" : "{0} puntos", p.puntos[n]);
  if (p.reparto.juego === "quien") return puntos;
  const a = p.notas.filter((x) => ("gano" in x ? x.gano === n : x.aciertos.some(([q]) => q === n))).length;
  return `${puntos} · ${tf(a === 1 ? "{0} acierto" : "{0} aciertos", a)}`;
}
