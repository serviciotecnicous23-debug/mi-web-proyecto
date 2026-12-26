// El lector de la Biblia: el texto y una barra fija arriba (volver, capítulo anterior y siguiente, libro y versión, la letra). Al
// tocar versículos sale abajo lo que se puede hacer con ellos (versos.tsx). Al terminar, el capítulo se anota solo en la racha y en
// los planes (use-reading-tracker.ts) y se ofrece el que sigue. Pasar de capítulo cambia la dirección sin sumar pasos al botón atrás.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ALargeSmall, ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, Loader2, NotebookPen, Pause, Play, RotateCcw, Square, StickyNote, Volume2, PenLine } from "lucide-react";
import { Link } from "wouter";
import { useApuntesBiblia } from "@/components/cuaderno/api";
import { BarraSeleccionBiblia } from "@/components/cuaderno/seleccion-biblia";
import { useOnOtherPlay } from "@/components/media/player-store";
import { useAuth } from "@/hooks/use-auth";
import { useReadingTracker } from "@/hooks/use-reading-tracker";
import { useVozDelAparato } from "@/lib/voz-aparato";
import { BIBLE_VERSIONS, bibleBookLabel } from "@shared/bible";
import { vecino, verPlan, type Capitulo } from "@shared/lectura";
import { TALLAS, enlacePlan, guardarLugar, hoyAqui, useAdelantar, useAvance, useCapitulo, useLetra, useNotas, usePlan, useResaltados, useVersion, type Letra } from "./datos";
import { Hoja } from "./hoja";
import { VentanaReflexion } from "./club";
import { VentanaCapitulos } from "./libros";
import { HojaVersos } from "./versos";

const nombreDe = (c: Capitulo) => `${bibleBookLabel(c.libro)} ${c.capitulo}`;
const es = (a: Capitulo, b: Capitulo) => a.libro === b.libro && a.capitulo === b.capitulo;

export function Lector({ lugar, versos, plan, alIr, alVolver, alAbrirNota }: {
  lugar: Capitulo; /** Los versículos a los que lleva el enlace. */ versos: [number, number] | null; plan: number | null;
  alIr: (c: Capitulo) => void; alVolver: () => void; alAbrirNota: (id: number) => void;
}) {
  const { user } = useAuth();
  const miembro = !!user?.isActive;
  const [version, setVersion] = useVersion();
  const [letra, setLetra] = useLetra();
  const [ventana, setVentana] = useState<"capitulos" | "letra" | "reflexion" | null>(null);
  const [elegidos, setElegidos] = useState<number[]>([]);
  const caja = useRef<HTMLDivElement | null>(null);
  const cap = useCapitulo(version, lugar);
  const lista = useMemo(() => cap.data?.verses ?? [], [cap.data]);
  const enUso = cap.data?.version ?? version;
  const { data: avance } = useAvance(miembro);
  const { data: resaltados = [] } = useResaltados(lugar, miembro);
  const { data: notas = [] } = useNotas(lugar, miembro);
  const { data: apuntes = [] } = useApuntesBiblia(lugar.libro, lugar.capitulo, !!user);
  const antes = vecino(lugar, -1);
  const despues = vecino(lugar, 1);
  const nombre = nombreDe(lugar);
  const clave = `${lugar.libro}|${lugar.capitulo}`;

  const colorDe = useMemo(() => {
    const m = new Map<number, string>();
    // el último que se puso manda (los de antes podían montarse)
    for (const r of [...resaltados].sort((a, b) => a.id - b.id)) for (let v = r.verseStart; v <= r.verseEnd; v++) m.set(v, r.color);
    return m;
  }, [resaltados]);
  const conNota = useMemo(() => {
    const s = new Set(notas.map((n) => n.verse));
    for (const a of apuntes) for (const r of a.versiculos) for (let v = r.desde; v <= r.hasta && v - r.desde < 200; v++) s.add(v);
    return s;
  }, [notas, apuntes]);

  // la lectura en voz alta: marca el versículo en que va, lo deja a la vista y al terminar sigue con el otro capítulo
  const [oyendo, setOyendo] = useState<number | null>(null);
  const seguir = useRef(false);
  const voz = useVozDelAparato(useMemo(() => lista.map((v) => v.text), [lista]), {
    alIr: (i) => setOyendo(i),
    alTerminar: () => { if (despues) { seguir.current = true; alIr(despues); } },
  });
  useOnOtherPlay("lectura", voz.detener);
  useEffect(() => {
    if (oyendo == null) return;
    const el = caja.current?.querySelectorAll<HTMLElement>("[data-verso]")[oyendo];
    const r = el?.getBoundingClientRect();
    if (el && r && (r.top < 130 || r.bottom > innerHeight - 160)) el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [oyendo]);

  const seguimiento = useReadingTracker({ enabled: miembro && lista.length > 0, book: lugar.libro, chapter: lugar.capitulo, version: enUso, verseCount: lista.length });
  const leido = seguimiento.state === "registrada";
  useEffect(() => guardarLugar(leido && despues ? despues : lugar), [clave, leido]); // eslint-disable-line react-hooks/exhaustive-deps

  // capítulo nuevo: arriba, sin nada elegido, y la voz se calla (salvo que venga leyendo de corrido)
  const primero = useRef(true);
  useLayoutEffect(() => {
    setElegidos([]);
    if (primero.current) { primero.current = false; return; }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    if (!seguir.current) voz.detener();
  }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  const adelantar = useAdelantar();
  useEffect(() => {
    if (!lista.length) return;
    if (seguir.current) { seguir.current = false; voz.leer(); }
    if (despues) adelantar(version, despues);
    if (versos) caja.current?.querySelector(`[data-verso="${versos[0]}"]`)?.scrollIntoView({ block: "center" });
  }, [cap.data]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const original = document.title;
    document.title = `${nombre} — Biblia en línea gratis`;
    return () => { document.title = original; };
  }, [nombre]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (ventana || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("input,textarea,select,[role=dialog]")) return;
      if (e.key === "ArrowLeft" && antes) alIr(antes);
      if (e.key === "ArrowRight" && despues) alIr(despues);
      if (e.key === "Escape") setElegidos([]);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  const tocar = (n: number) => {
    if (document.getSelection()?.toString()) return; // está seleccionando un pedazo, no tocando
    setElegidos((x) => (x.includes(n) ? x.filter((y) => y !== n) : [...x, n].sort((a, b) => a - b)));
  };

  return (
    <article className="pa pa-sitio bi-lector" aria-label={nombre} data-testid="lector">
      <nav className="bi-barra" aria-label="Moverse por la Biblia">
        <button type="button" onClick={alVolver} aria-label="Volver" data-testid="lector-volver"><ArrowLeft aria-hidden="true" /></button>
        <span>
          <button type="button" disabled={!antes} onClick={() => antes && alIr(antes)} aria-label={antes ? `Capítulo anterior: ${nombreDe(antes)}` : "No hay capítulo anterior"} data-testid="button-prev-chapter"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="bi-donde" onClick={() => setVentana("capitulos")} aria-haspopup="dialog" data-testid="lector-donde">
            <b>{nombre}</b><small translate="no">{BIBLE_VERSIONS[version].label}<ChevronDown aria-hidden="true" /></small>
          </button>
          <button type="button" disabled={!despues} onClick={() => despues && alIr(despues)} aria-label={despues ? `Capítulo siguiente: ${nombreDe(despues)}` : "No hay capítulo siguiente"} data-testid="button-next-chapter"><ChevronRight aria-hidden="true" /></button>
        </span>
        <button type="button" onClick={() => setVentana("letra")} aria-label="El tamaño y la forma de la letra" aria-haspopup="dialog" data-testid="lector-letra"><ALargeSmall aria-hidden="true" /></button>
      </nav>

      <header className="bi-titulo">
        <h1><small>{bibleBookLabel(lugar.libro)}</small> {lugar.capitulo}</h1>
        {voz.hay && lista.length > 0 && (
          <div className="bi-voz" data-suena={voz.estado !== "parada" || undefined}>
            {voz.estado === "leyendo"
              ? <button type="button" onClick={voz.pausar} data-testid="voz-pausar"><Pause aria-hidden="true" />Pausar</button>
              : <button type="button" onClick={voz.leer} data-testid="voz-leer">{voz.estado === "pausa" ? <Play aria-hidden="true" /> : <Volume2 aria-hidden="true" />}{voz.estado === "pausa" ? "Seguir" : "Escuchar"}</button>}
            {voz.estado !== "parada" && (
              <>
                <button type="button" onClick={voz.cambiarVelocidad} aria-label="Velocidad de la voz" data-testid="voz-velocidad">{`${voz.velocidad}×`}</button>
                <button type="button" onClick={voz.detener} aria-label="Detener la lectura" data-testid="voz-detener"><Square aria-hidden="true" /></button>
              </>
            )}
          </div>
        )}
      </header>

      {cap.data?.fallbackFrom && <p className="bi-aviso" role="status">{`La ${BIBLE_VERSIONS[cap.data.fallbackFrom].label} no respondió. Mientras vuelve, este es el texto de la Reina-Valera 1909.`}</p>}
      {cap.isPending && <div className="bi-espera" role="status" aria-label="Abriendo el capítulo">{[96, 88, 94, 72, 90, 84, 97, 61].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</div>}
      {cap.isError && (
        <div className="ps-tarjeta bi-fallo" role="alert">
          <p>No se pudo abrir el capítulo. Revisa tu internet y prueba otra vez.</p>
          <button type="button" className="ps-boton" onClick={() => void cap.refetch()} data-testid="lector-otra-vez"><RotateCcw aria-hidden="true" />Probar otra vez</button>
        </div>
      )}
      {lista.length > 0 && (
        <>
          <div ref={caja} className="bi-texto" data-clasica={letra.clasica || undefined} data-seguido={letra.seguido || undefined} data-elegidos={elegidos.length > 0 || undefined} style={{ fontSize: TALLAS[letra.talla] }} data-no-traducir data-testid="lector-texto">
            {lista.map((v, i) => {
              const color = colorDe.get(v.verse);
              return (
                <p key={v.verse} data-verso={v.verse} data-elegido={elegidos.includes(v.verse) || undefined} data-oyendo={oyendo === i || undefined} data-pintado={color ? "" : undefined}
                  data-llega={(versos && v.verse >= versos[0] && v.verse <= versos[1]) || undefined} style={color ? ({ "--marca": color } as React.CSSProperties) : undefined} onClick={() => tocar(v.verse)}>
                  <button type="button" aria-pressed={elegidos.includes(v.verse)} aria-label={`Versículo ${v.verse}${conNota.has(v.verse) ? ", con nota" : ""}`} onClick={(e) => { e.stopPropagation(); tocar(v.verse); }}>{v.verse}</button>
                  <span data-texto>{v.text}</span>
                  {conNota.has(v.verse) && <StickyNote aria-hidden="true" />}{" "}
                </p>
              );
            })}
          </div>
          <div ref={seguimiento.endRef} className="bi-final">
            {miembro ? <Anotada s={seguimiento} /> : !user && <p className="bi-invita">Con tu cuenta gratis marcas versículos, sigues un plan y cada capítulo suma en tu racha. <Link href="/registro">Crear mi cuenta</Link></p>}
            {plan && miembro && <EnElPlan id={plan} lugar={lugar} leido={leido} alIr={alIr} />}
            {miembro && <button type="button" className="ps-tarjeta bi-fila" onClick={() => setVentana("reflexion")} data-testid="lector-reflexion"><i aria-hidden="true"><PenLine /></i><span><b>¿Qué te habló Dios aquí?</b><small>Compártelo con el club de lectura.</small></span><ChevronRight aria-hidden="true" /></button>}
            <div className="bi-vecinos">
              {antes && <button type="button" onClick={() => alIr(antes)} data-testid="final-anterior"><ChevronLeft aria-hidden="true" /><span><small>Anterior</small><b>{nombreDe(antes)}</b></span></button>}
              {despues && <button type="button" data-sigue onClick={() => alIr(despues)} data-testid="final-siguiente"><span><small>Siguiente</small><b>{nombreDe(despues)}</b></span><ChevronRight aria-hidden="true" /></button>}
            </div>
            {(notas.length > 0 || apuntes.length > 0) && (
              <section className="bi-mis-notas">
                <h2>Tus notas de este capítulo</h2>
                {[...notas].sort((a, b) => a.verse - b.verse).map((n) => (
                  <button key={n.id} type="button" onClick={() => setElegidos([n.verse])}><StickyNote aria-hidden="true" /><span><b>{`Versículo ${n.verse}`}</b><small>{n.content}</small></span><ChevronRight aria-hidden="true" /></button>
                ))}
                {apuntes.map((a) => (
                  <button key={`c${a.id}`} type="button" onClick={() => alAbrirNota(a.id)}><NotebookPen aria-hidden="true" /><span><b>{a.titulo || "Sin título"}</b><small>En tu cuaderno</small></span><ChevronRight aria-hidden="true" /></button>
                ))}
              </section>
            )}
          </div>
        </>
      )}

      {user && lista.length > 0 && <BarraSeleccionBiblia contenedor={caja} libro={bibleBookLabel(lugar.libro)} capitulo={lugar.capitulo} version={BIBLE_VERSIONS[enUso].label} alAbrirNota={alAbrirNota} />}
      {elegidos.length > 0 && !ventana && <HojaVersos lugar={lugar} version={enUso} elegidos={lista.filter((v) => elegidos.includes(v.verse))} colorDe={colorDe} notas={notas} alSoltar={() => setElegidos([])} alAbrirNota={alAbrirNota} />}
      {ventana === "capitulos" && <VentanaCapitulos libro={lugar.libro} capitulo={lugar.capitulo} avance={avance} version={version} alCambiarVersion={setVersion} alElegir={alIr} alCerrar={() => setVentana(null)} />}
      {ventana === "reflexion" && <VentanaReflexion lugar={lugar} alCerrar={() => setVentana(null)} />}
      {ventana === "letra" && <VentanaLetra letra={letra} alCambiar={setLetra} muestra={lista[0]?.text ?? ""} alCerrar={() => setVentana(null)} />}
    </article>
  );
}

/** Si el capítulo ya cuenta en la racha, y qué falta para que cuente. */
function Anotada({ s }: { s: ReturnType<typeof useReadingTracker> }) {
  if (s.state === "error") return <p className="bi-anotada" role="status">No se pudo anotar tu lectura. <button type="button" onClick={s.retry}>Probar otra vez</button></p>;
  if (s.state === "registrada" && s.result) {
    const { streak, planItemsCompleted } = s.result;
    return (
      <p className="bi-anotada" data-lista role="status" data-testid="text-reading-recorded">
        <Check aria-hidden="true" />
        <span><b>Lectura anotada</b>{streak > 0 && <span>{streak === 1 ? "Hoy empieza tu racha" : `Llevas ${streak} días seguidos`}</span>}{planItemsCompleted > 0 && <span>Tu plan avanzó</span>}</span>
      </p>
    );
  }
  return (
    <p className="bi-anotada" role="status">
      {s.state === "registrando" && <Loader2 className="animate-spin" aria-hidden="true" />}
      <span>{s.state === "registrando" ? "Anotando tu lectura…" : s.reachedEnd ? "Un momento más y este capítulo queda anotado." : "Al terminar de leerlo, este capítulo se anota solo en tu racha y en tus planes."}</span>
    </p>
  );
}

/** Cuando se llegó desde un plan: lo que falta de hoy. */
function EnElPlan({ id, lugar, leido, alIr }: { id: number; lugar: Capitulo; leido: boolean; alIr: (c: Capitulo) => void }) {
  const { data: p } = usePlan(id);
  if (!p?.mio) return null;
  const v = verPlan(p, p.capitulos.map((c) => (leido && es(c, lugar) ? { ...c, hecho: true } : c)), hoyAqui());
  const quedan = v.hoy.filter((c) => !c.hecho && !es(c, lugar));
  const otro = quedan[0];
  return (
    <section className="bi-del-plan" data-testid="lector-plan">
      <div><small>Tu plan</small><b>{p.titulo}</b><span>{v.estado === "completo" ? "Lo terminaste completo" : otro ? (quedan.length === 1 ? "Te queda 1 capítulo de hoy" : `Te quedan ${quedan.length} capítulos de hoy`) : "Con este terminas lo de hoy"}</span></div>
      {otro
        ? <button type="button" className="ps-boton" onClick={() => alIr(otro)} data-testid="lector-plan-sigue">{nombreDe(otro)}<ChevronRight aria-hidden="true" /></button>
        : <Link href={enlacePlan(id)} className="ps-suave" data-testid="lector-plan-ver">Ver mi plan</Link>}
    </section>
  );
}

function VentanaLetra({ letra, alCambiar, muestra, alCerrar }: { letra: Letra; alCambiar: (l: Letra) => void; muestra: string; alCerrar: () => void }) {
  const pon = (x: Partial<Letra>) => alCambiar({ ...letra, ...x });
  return (
    <Hoja titulo="Cómo quieres leer" detalle="Se guarda en este aparato" alCerrar={alCerrar} testId="ventana-letra">
      {() => (
        <>
          <p className="bi-muestra" data-clasica={letra.clasica || undefined} style={{ fontSize: TALLAS[letra.talla] }} data-no-traducir>{muestra}</p>
          <div className="bi-tallas" role="group" aria-label="Tamaño de la letra">
            {TALLAS.map((t, i) => <button key={t} type="button" aria-pressed={i === letra.talla} aria-label={`Tamaño ${i + 1} de ${TALLAS.length}`} style={{ fontSize: 13 + i * 3 }} onClick={() => pon({ talla: i })} data-testid={`talla-${i + 1}`}>A</button>)}
          </div>
          <div className="pa-modo grid! w-full" role="group" aria-label="La letra">
            <button type="button" aria-pressed={letra.clasica} onClick={() => pon({ clasica: true })} data-testid="letra-clasica">Clásica</button>
            <button type="button" aria-pressed={!letra.clasica} onClick={() => pon({ clasica: false })} data-testid="letra-moderna">Moderna</button>
          </div>
          <div className="pa-modo grid! w-full" role="group" aria-label="Los versículos">
            <button type="button" aria-pressed={!letra.seguido} onClick={() => pon({ seguido: false })} data-testid="letra-renglon">Uno por renglón</button>
            <button type="button" aria-pressed={letra.seguido} onClick={() => pon({ seguido: true })} data-testid="letra-seguido">Texto seguido</button>
          </div>
        </>
      )}
    </Hoja>
  );
}
