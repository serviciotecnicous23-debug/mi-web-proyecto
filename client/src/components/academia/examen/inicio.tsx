// La entrada de un examen (25-dic-2026): de qué es, qué falta para abrirlo con el botón que lo resuelve, y lo que hay
// que saber antes de empezar. Lo cerrado siempre dice qué lo abre y lleva ahí. Qué se puede lo decide el servidor
// (`estado`, server/academia-examen.ts).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import {
  ArrowRight, BookOpen, Check, CheckCircle2, CircleDashed, ClipboardList, Clock, Eye, Layers, ListChecks, Lock, PenLine, Play, Repeat, ScrollText, Target, Timer, TrendingUp, type LucideIcon,
} from "lucide-react";
import {
  DIAGNOSTICO, ESCRITA, MINI_PRUEBA, SUFICIENCIA, medallaDe, minutosDe, nivelQuePide, textoSegundos, type ExamenEstado, type MateriaDetalle, type MedidaExamen, type NivelN,
} from "@shared/academia-base";
import { minutosDeExamen, paraRepasar } from "@shared/academia-examen";
import type { RutaMateria } from "@shared/academia-ruta";
import { maestroDe, puedeEnsenar, useCompanero } from "@/components/academia/actor";
import { tiempoTexto, useAcademiaEstado, useMateria } from "@/components/academia/api";
import type { ConsultaExamen, DestinoExamen } from "@/components/academia/examen/destino";
import { LoQueConviene, PedirRevision, RevisionEscritas, RevisionPreguntas } from "@/components/academia/examen/revision";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { CabezaParte } from "@/components/academia/materia/partes";
import { ICONO_PASO, IrAlPaso, LoQueSigue, useRutaMateria } from "@/components/academia/ruta-materia";
import { ColumnasNotas } from "@/components/academia/salon/columnas";
import { MetasDelExamen } from "@/components/academia/salon/nota-barra";
import { Aro, MedallaNota, Tramos } from "@/components/academia/salon/piezas";
import { enlaceInscripcion } from "@/components/academia/ui";
import { companeroActivo } from "@/components/practicas/companero";
import { DICHOS_DIAGNOSTICO, DICHOS_EXAMEN, EscenaSalon } from "@/components/practicas/escena-actores";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "@/components/practicas/inicio.css";
import "./examen.css";

/** Cómo está el examen para el alumno, en el orden en que el servidor lo mira al empezar. */
type Como = "curso" | "aprobado" | "cerrado" | "falta" | "espera" | "repasar" | "abierto";
const comoEsta = (e: ExamenEstado): Como =>
  e.enCurso ? "curso" : e.aprobado ? "aprobado" : e.cerrado ? "cerrado" : e.falta.length ? "falta" : e.espera > 0 ? "espera" : e.repasar.length ? "repasar" : "abierto";

const NOMBRE_BOTON: Record<DestinoExamen["tipo"], string> = {
  materia: "Empezar el examen",
  integral: "Empezar el examen",
  suficiencia: "Empezar el examen",
  mini: "Empezar la mini prueba",
  diagnostico: "Empezar la prueba",
};

// ---------------------------------------------------------------- lo que falta, y su botón

const Boton = ({ href, children, testId }: { href: string; children: ReactNode; testId?: string }) => (
  <IrAlPaso href={href} className="campus-cta" testId={testId}>{children}</IrAlPaso>
);

/** Para abrir el examen integral: la materia del nivel que lleva empezada o, si no, la que sigue. */
function BotonDelNivel({ destino }: { destino: DestinoExamen }) {
  const materias = useAcademiaEstado().data?.niveles.find((x) => x.n === destino.nivel)?.materias ?? [];
  const sigue = materias.find((m) => m.estado === "en-curso") ?? materias.find((m) => m.estado === "disponible");
  if (!sigue) return <Boton href={destino.volver.href} testId="examen-ir-nivel"><span>Ver lo que me falta</span> <ArrowRight aria-hidden /></Boton>;
  return (
    <Boton href={`/academia/materia/${sigue.id}`} testId="examen-ir-materia">
      <BookOpen aria-hidden /> <span><span>{sigue.estado === "en-curso" ? "Seguir con mi materia" : "Ver la materia que sigue"}</span> <small>{sigue.titulo}</small></span>
    </Boton>
  );
}

/** El botón dorado de un examen todavía cerrado: lo que toca hacer ahora para abrirlo. */
function BotonDeLoQueFalta({ destino, estado, d, ruta }: { destino: DestinoExamen; estado: ExamenEstado; d: MateriaDetalle | undefined; ruta: RutaMateria | null }) {
  const { inscribir, ocupada } = useInscribirme();
  const m = destino.materia;
  const pide = (texto: string) => estado.falta.some((f) => f.startsWith(texto));
  if (pide("inscribirte en la academia")) {
    return <Boton href={enlaceInscripcion(window.location.pathname)} testId="examen-inscribirme"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Boton>;
  }
  if (!m) return <BotonDelNivel destino={destino} />;
  // una materia que pide un nivel que todavía no completó
  if (d?.requisitos.length) return <Boton href={`/academia/nivel/${nivelQuePide(d.materia)}`} testId="examen-ir-nivel"><span>Ver lo que me falta</span> <ArrowRight aria-hidden /></Boton>;
  if (pide("inscribirte en esta materia")) {
    // (en la suficiencia solo se inscribe para aprender el versículo: se queda aquí)
    return (
      <button type="button" className="campus-cta" onClick={() => void inscribir({ id: m.id, titulo: m.titulo }, destino.tipo !== "suficiencia", "Ya puedes dar su examen de suficiencia.")} disabled={!!ocupada} data-testid="examen-inscribirme-materia">
        <span>{ocupada ? "Inscribiendo…" : "Inscribirme en la materia"}</span> <ArrowRight aria-hidden />
      </button>
    );
  }
  if (destino.tipo === "suficiencia") return <Boton href={`${destino.volver.href}#versiculo`} testId="examen-ir-materia"><ScrollText aria-hidden /> <span>Aprender el versículo</span></Boton>;
  const paso = (destino.tipo === "mini" && ruta?.pasos.find((p) => p.clave === "lecciones" && p.boton)) || ruta?.siguiente;
  const Icono = paso ? ICONO_PASO[paso.clave] : null;
  if (paso?.href && paso.boton && Icono) return <Boton href={paso.href} testId="examen-lo-que-toca"><Icono aria-hidden /> <span>{paso.boton}</span></Boton>;
  return <Boton href={destino.volver.href} testId="examen-ir-materia"><span>Ir a la materia</span> <ArrowRight aria-hidden /></Boton>;
}

/** Lo que falta para abrirlo, una cosa por renglón, y cuánto del camino ya hizo. */
function LoQueFaltaParaAbrirlo({ destino, estado, ruta }: { destino: DestinoExamen; estado: ExamenEstado; ruta: RutaMateria | null }) {
  // (el examen final es el último de los pasos obligatorios)
  const pasos = destino.tipo === "materia" && ruta ? ruta.obligatorios.total - 1 : 0;
  return (
    <div className="ex-falta" data-testid="examen-falta">
      <p>Se abre cuando termines esto:</p>
      <ul>{estado.falta.map((f) => <li key={f}><CircleDashed aria-hidden /> <span>{f}</span></li>)}</ul>
      {pasos > 1 && ruta && <Tramos hechos={Math.min(pasos, ruta.obligatorios.hechos)} de={pasos} sigue etiqueta={`${ruta.obligatorios.hechos} de ${pasos} pasos`}>{`${ruta.obligatorios.hechos} de ${pasos} pasos`}</Tramos>}
    </div>
  );
}

/** «28:14» hasta que se pueda dar otra vez; al llegar a cero, se vuelve a preguntar al servidor. */
function CuentaAtras({ segundos, alLlegar }: { segundos: number; alLlegar: () => void }) {
  const [quedan, setQuedan] = useState(segundos);
  const fin = useRef(alLlegar);
  fin.current = alLlegar;
  useEffect(() => {
    const hasta = Date.now() + segundos * 1000;
    let avisado = false;
    const mirar = () => {
      const s = Math.max(0, Math.ceil((hasta - Date.now()) / 1000));
      setQuedan(s);
      if (!s && !avisado) {
        avisado = true;
        fin.current();
      }
    };
    mirar();
    const t = window.setInterval(mirar, 1000);
    return () => window.clearInterval(t);
  }, [segundos]);
  return (
    <div className="ex-espera" role="timer" data-testid="examen-espera">
      <Clock aria-hidden />
      <span>
        <strong>{quedan >= 5400 ? tiempoTexto(quedan) : `${Math.floor(quedan / 60)}:${String(quedan % 60).padStart(2, "0")}`}</strong>
        <small>para tu próximo intento, con otras preguntas</small>
      </span>
    </div>
  );
}

/** El compromiso de honradez y el botón. Si toca el botón sin aceptarlo, se le señala: nada se queda callado. */
function Empezar({ destino, ocupado, alEmpezar }: { destino: DestinoExamen; ocupado: boolean; alEmpezar: () => void }) {
  const [si, setSi] = useState(false);
  const [avisar, setAvisar] = useState(0);
  const casilla = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={casilla}
        key={avisar}
        type="button"
        role="checkbox"
        aria-checked={si}
        className="ex-compromiso"
        data-avisa={(avisar > 0 && !si) || undefined}
        onClick={() => setSi(!si)}
        data-testid="examen-compromiso"
      >
        <i aria-hidden>{si && <Check strokeWidth={3.4} />}</i>
        <span>
          <strong>Mi compromiso de honradez</strong>
          <span>Lo haré por mi cuenta, sin copiar ni pedir ayuda, de corazón, como para el Señor (Colosenses 3:23).</span>
        </span>
      </button>
      <button
        type="button"
        className="campus-cta"
        onClick={() => {
          if (si) return alEmpezar();
          setAvisar((n) => n + 1);
          window.setTimeout(() => casilla.current?.focus({ preventScroll: true }), 0);
        }}
        disabled={ocupado}
        data-listo={si || undefined}
        data-testid="examen-empezar"
      >
        <Play fill="currentColor" aria-hidden /> <span>{ocupado ? "Preparando…" : NOMBRE_BOTON[destino.tipo]}</span>
      </button>
      <p className="pr-nota-pie" role="status">{avisar > 0 && !si ? "Primero acepta el compromiso: tócalo aquí arriba." : "El reloj empieza con la primera pregunta."}</p>
    </>
  );
}

// ---------------------------------------------------------------- cómo es

function Fila({ icono: Icono, titulo, children, lado }: { icono: LucideIcon; titulo: ReactNode; children: ReactNode; lado?: ReactNode }) {
  return (
    <li>
      <i aria-hidden><Icono /></i>
      <span><strong>{titulo}</strong> <small>{children}</small></span>
      {lado && <b>{lado}</b>}
    </li>
  );
}

function ParteEscrita({ medida }: { medida: MedidaExamen }) {
  const breves = Math.min(medida.breves ?? 0, medida.escritas);
  const cortas = medida.escritas - breves;
  const mc = minutosDe(medida, "corta");
  const mb = minutosDe(medida, "breve");
  return (
    <>
      {cortas === 1 && <span>{`1 respuesta corta, de ${ESCRITA.corta.min} a ${ESCRITA.corta.max} palabras: ${mc} minutos.`}</span>}
      {cortas > 1 && <span>{`${cortas} respuestas cortas, de ${ESCRITA.corta.min} a ${ESCRITA.corta.max} palabras: ${mc} minutos cada una.`}</span>}
      {breves === 1 && <> <span>{`1 escrito breve, de ${ESCRITA.breve.min} a ${ESCRITA.breve.max} palabras: ${mb} minutos.`}</span></>}
      {breves > 1 && <> <span>{`${breves} escritos breves, de ${ESCRITA.breve.min} a ${ESCRITA.breve.max} palabras: ${mb} minutos cada uno.`}</span></>}
    </>
  );
}

function ComoEs({ destino, estado }: { destino: DestinoExamen; estado: ExamenEstado }) {
  const { medida } = estado;
  const t = destino.tipo;
  const dos = medida.escritas > 0;
  const tope = estado.tope ?? MINI_PRUEBA.intentos;
  const quedan = Math.max(0, tope - estado.intentos);
  return (
    <section className="mt-parte" data-testid="examen-como-es">
      <CabezaParte icono={ClipboardList} titulo="Cómo es" detalle={destino.detalle} />
      <ul className="sa-tarjeta ex-como">
        <Fila icono={ListChecks} titulo={dos ? `Parte A: ${medida.objetivas} preguntas` : `${medida.objetivas} preguntas`} lado={dos && `${medida.pesoObjetiva} %`}>
          {`Una por pantalla, ${textoSegundos(medida)}.`}
        </Fila>
        {dos && <Fila icono={PenLine} titulo="Parte B: con tus palabras" lado={`${100 - medida.pesoObjetiva} %`}><ParteEscrita medida={medida} /></Fila>}
        <Fila icono={Timer} titulo="El reloj no se detiene">Sigue aunque cierres la página: hazlo con tiempo y sin interrupciones.</Fila>
        {t === "suficiencia" ? (
          <>
            <Fila icono={Target} titulo="Las dos partes a la vez">{`Se aprueba con ${SUFICIENCIA.apruebaObjetiva} en la parte A y ${SUFICIENCIA.apruebaEscrita} en la parte B.`}</Fila>
            <Fila icono={Repeat} titulo="Una sola oportunidad">Si no apruebas, cursas la materia lección por lección.</Fila>
          </>
        ) : t === "diagnostico" ? (
          <>
            <Fila icono={Target} titulo="No tiene nota">Al terminar ves por dónde te conviene empezar y qué materias ya conoces.</Fila>
            <Fila icono={Repeat} titulo={`La puedes repetir cada ${DIAGNOSTICO.diasEntre} días`}>No cambia nada de tu avance.</Fila>
          </>
        ) : t === "mini" ? (
          <>
            <Fila icono={Repeat} titulo={quedan === tope || !quedan ? `Tienes ${tope} intentos` : quedan === 1 ? `Te queda 1 de ${tope} intentos` : `Te quedan ${quedan} de ${tope} intentos`}>
              Cada uno trae preguntas nuevas y cuenta el mejor. No se reprueba.
            </Fila>
            <Fila icono={Eye} titulo="Al terminar ves la revisión">Cada pregunta con su explicación y la lección de donde sale.</Fila>
          </>
        ) : (
          <>
            <Fila icono={Eye} titulo="Al terminar ves la revisión">Cada pregunta con su explicación y la lección de donde sale.</Fila>
            <Fila icono={Repeat} titulo="Si no apruebas, lo repites">Esperas 30 minutos la primera vez y un día después de la segunda. Cada intento trae otras preguntas.</Fila>
          </>
        )}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------- cómo va

/** Las materias del nivel que faltan por aprobar (el examen integral se abre con todas). */
function MateriasQueFaltan({ n }: { n: NivelN }) {
  const nivel = useAcademiaEstado().data?.niveles.find((x) => x.n === n);
  const faltan = nivel?.materias.filter((m) => m.estado !== "aprobada") ?? [];
  if (!nivel || !faltan.length) return null;
  return (
    <section className="mt-parte" data-testid="integral-materias">
      <CabezaParte icono={BookOpen} titulo="Las materias que te faltan" detalle={`Llevas ${nivel.materias.length - faltan.length} de ${nivel.materias.length} aprobadas.`} />
      <div className="sa-tarjeta ex-repasar">
        <ul>
          {faltan.map((m) => (
            <li key={m.id}>
              <Link href={`/academia/materia/${m.id}`}>
                <i aria-hidden>{nivel.materias.indexOf(m) + 1}</i>
                <span>
                  <strong>{m.titulo}</strong>
                  <small>{m.hechas > 0 ? `Vas en ${m.hechas} de ${m.lecciones} lecciones` : m.estado === "en-curso" ? "En curso" : "Por empezar"}</small>
                </span>
                <ArrowRight aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Después de tres intentos sin aprobar, el examen pide volver a abrir las lecciones: cuáles faltan. */
function LeccionesPorReleer({ d, faltan }: { d: MateriaDetalle; faltan: string[] }) {
  const lecciones = d.materia.lecciones;
  return (
    <section className="mt-parte" data-testid="examen-releer">
      <CabezaParte icono={BookOpen} titulo="Vuelve a leer las lecciones" detalle={`Llevas ${lecciones.length - faltan.length} de ${lecciones.length}. Al abrirlas todas, se abre tu próximo intento.`} />
      <div className="sa-tarjeta ex-repasar">
        <ul>
          {lecciones.map((l, i) => {
            const falta = faltan.includes(l.id);
            return (
              <li key={l.id} data-hecha={!falta || undefined}>
                <Link href={`/academia/leccion/${l.id}`}>
                  <i aria-hidden>{falta ? i + 1 : <Check strokeWidth={3} />}</i>
                  <span><strong>{l.titulo}</strong> <small>{falta ? "Por releer" : "Ya la releíste"}</small></span>
                  <ArrowRight aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/**
 * Con el examen abierto, lo que todavía puede sumar antes (las mini pruebas y el escrito, que no son obligatorios).
 * `salvo`: el paso que la página ya ofrece en «Lo que sigue».
 */
export function AntesDelExamen({ d, ruta, salvo }: { d: MateriaDetalle; ruta: RutaMateria | null; salvo?: string }) {
  const pueden = ruta?.pasos.filter((p) => (p.clave === "minis" || p.clave === "breve") && p.clave !== salvo && p.estado === "abierto" && p.href) ?? [];
  return (
    <>
      {pueden.map((p) => {
        const Icono = ICONO_PASO[p.clave];
        const peso = p.clave === "minis" ? d.pesos.mini : d.pesos.escritos;
        return (
          <div key={p.clave} className="sa-aviso" data-boton="" data-testid={`examen-antes-${p.clave}`}>
            <i aria-hidden><Icono /></i>
            <span>
              <span>{p.clave === "minis" ? "Te faltan mini pruebas" : "Te falta el escrito breve"}</span>
              <small>{p.clave === "minis" ? `Valen ${peso} % de tu nota. Si las das antes, llegas al examen con más puntos.` : `Vale ${peso} % de tu nota. Si lo entregas antes, llegas al examen con más puntos.`}</small>
            </span>
            <IrAlPaso href={p.href!} className="sa-boton"><span>{p.boton ?? "Hacerlo ahora"}</span></IrAlPaso>
          </div>
        );
      })}
    </>
  );
}

/** `meta`: la nota con que se aprueba (la mini prueba no se reprueba: no lleva línea). */
function TusIntentosDeExamen({ q, meta }: { q: ConsultaExamen; meta?: number }) {
  const lista = q.historial ?? [];
  if (lista.length < 2) return null;
  const mejor = Math.max(...lista.map((x) => x.nota));
  return (
    <section className="mt-parte" data-testid="examen-intentos">
      <CabezaParte icono={TrendingUp} titulo="Tus intentos" detalle={`Vale el mejor: ${q.estado.mejor ?? mejor}.`} />
      <div className="sa-tarjeta mt-cuerpo"><ColumnasNotas datos={lista} meta={meta} /></div>
    </section>
  );
}

/** El último intento, con su revisión a un toque. */
function UltimoIntento({ destino, q, refrescar }: { destino: DestinoExamen; q: ConsultaExamen; refrescar: () => void }) {
  const [ver, setVer] = useState(false);
  const r = q.ultimo;
  if (!r || destino.tipo === "diagnostico") return null;
  const partes = r.escritas.length > 0 || q.estado.medida.escritas > 0;
  return (
    <section className="mt-parte" id="revision">
      <div className="sa sa-clara sa-tarjeta ex-ultimo">
        <Aro pct={r.nota} tam={62} grosor={6} color={r.aprobado ? "var(--ac-bien-b)" : "var(--ac-casi-b)"}><b>{r.nota}</b></Aro>
        <div>
          <h2>Tu último intento</h2>
          <p>
            <span>{`${r.aciertos} de ${r.de} preguntas bien`}</span>
            {partes && <> · <span>{`Parte escrita: ${r.escrita}`}</span></>}
          </p>
        </div>
        {(r.revision.length > 0 || r.escritas.length > 0) && (
          <button type="button" className="sa-boton" data-tono="suave" onClick={() => setVer(!ver)} aria-expanded={ver} data-testid="examen-ver-revision"><Eye aria-hidden /> <span>{ver ? "Ocultar la revisión" : "Ver la revisión"}</span></button>
        )}
      </div>
      {ver && (
        <div>
          <RevisionPreguntas revision={r.revision} partes={partes} />
          <RevisionEscritas escritas={r.escritas} />
        </div>
      )}
      {(ver || q.apelacion) && destino.tipo !== "mini" && <PedirRevision base={destino.base} apelacion={q.apelacion} apelable={q.apelable} alPedir={refrescar} />}
    </section>
  );
}

// ---------------------------------------------------------------- la página

export function InicioExamen({ destino, q, ocupado, error, alEmpezar, alSeguir, refrescar }: {
  destino: DestinoExamen; q: ConsultaExamen; ocupado: boolean; error: string | null; alEmpezar: () => void; alSeguir: () => void; refrescar: () => void;
}) {
  const { estado, ultimo } = q;
  const { medida } = estado;
  const como = comoEsta(estado);
  const d = useMateria(destino.materia?.id).data;
  const ruta = useRutaMateria(destino.materia?.id);
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  const maestro = destino.materia ? maestroDe(destino.materia) : null;
  const conEscena = como === "abierto" || como === "curso" || como === "aprobado";
  const conNota = destino.tipo !== "diagnostico";
  const minutos = minutosDeExamen(medida);
  // después de fallar, lo primero que conviene volver a leer (del último intento o, tras tres, lo que pide el examen)
  const fallos = ultimo ? paraRepasar(ultimo.revision, destino.tipo === "integral" ? "materia" : "leccion") : [];
  const releer = como === "repasar" ? d?.materia.lecciones.findIndex((l) => estado.repasar.includes(l.id)) ?? -1 : -1;
  const volverALeer = releer >= 0 ? { href: `/academia/leccion/${d!.materia.lecciones[releer].id}`, texto: `Volver a leer la lección ${releer + 1}` } : null;
  const primera = fallos[0] && { href: destino.tipo === "integral" ? `/academia/materia/${fallos[0].id}` : `/academia/leccion/${fallos[0].id}`, texto: destino.tipo === "integral" ? `Repasar «${fallos[0].titulo}»` : `Repasar la lección ${fallos[0].n}` };
  const repaso = volverALeer ?? primera;
  const nota = d?.estado === "aprobada" ? d.nota : null;

  return (
    <div data-testid="examen-inicio" data-como={como}>
      <header className="sa-hero pr-portada ex-portada" data-escena={conEscena || undefined}>
        {conEscena && (
          <EscenaSalon
            companero={conCompanero ? companero : null}
            invitado={maestro && puedeEnsenar(maestro) ? maestro : undefined}
            hola={como === "aprobado" ? DICHOS_EXAMEN.aprobado : conNota ? DICHOS_EXAMEN.hola : DICHOS_DIAGNOSTICO.hola}
            consejos={conNota ? DICHOS_EXAMEN.consejos : DICHOS_DIAGNOSTICO.consejos}
            alto={132}
            testid="escena-examen"
          />
        )}
        <div className="pr-panel">
          {!conEscena && como !== "espera" && <i className="ex-candado" aria-hidden><Lock /></i>}
          <p className="sa-ante">{destino.de}</p>
          <h1 data-testid="examen-titulo">{destino.titulo}</h1>
          <ul className="sa-datos">
            {conNota && estado.mejor != null && <li className="sa-chip" data-tono="oro"><Target aria-hidden /> <span>{`Tu mejor: ${estado.mejor}`}</span></li>}
            <li className="sa-chip"><ListChecks aria-hidden /> <span>{`${medida.objetivas} preguntas`}</span></li>
            {medida.escritas > 0 && <li className="sa-chip"><PenLine aria-hidden /> <span>{medida.escritas === 1 ? "1 escrita" : `${medida.escritas} escritas`}</span></li>}
            <li className="sa-chip"><Clock aria-hidden /> <span>{`Unos ${minutos} min`}</span></li>
            {(destino.tipo === "materia" || destino.tipo === "integral") && estado.mejor == null && <li className="sa-chip"><CheckCircle2 aria-hidden /> <span>{`Apruebas con ${estado.aprueba}`}</span></li>}
            {destino.tipo === "suficiencia" && <li className="sa-chip"><Layers aria-hidden /> <span>Una sola vez</span></li>}
          </ul>
          <div className="mt-hacer">
            {como === "curso" ? (
              <>
                <button type="button" className="campus-cta" onClick={alSeguir} disabled={ocupado} data-testid="examen-seguir">
                  <Play fill="currentColor" aria-hidden /> <span><span>{ocupado ? "Abriendo…" : "Seguir donde quedé"}</span></span>
                </button>
                <p className="pr-nota-pie">Lo dejaste a medias. Lo que ya respondiste está guardado, y el reloj de tu pregunta sigue corriendo.</p>
              </>
            ) : como === "aprobado" ? (
              <div className="mt-aprobada" data-testid="examen-aprobado">
                <MedallaNota nota={destino.tipo === "integral" ? estado.mejor : nota} medalla={destino.tipo === "integral" ? (estado.mejor != null ? medallaDe(estado.mejor) : null) : d?.medalla ?? null} />
                <span>
                  <strong>{destino.tipo === "integral" ? "Ya aprobaste el examen integral" : "Ya aprobaste esta materia"}</strong>
                  <small>{destino.tipo === "integral" ? "Mira lo que falta para cerrar el nivel." : "Tu nota ya está en «Mis notas»."}</small>
                </span>
              </div>
            ) : como === "cerrado" ? (
              <>
                <p className="mt-cerrada" data-testid="examen-cerrado"><Lock aria-hidden /> <span>{estado.cerrado}</span></p>
                {destino.tipo === "diagnostico" ? <Boton href="/academia/diagnostico"><span>Ver mi sugerencia</span> <ArrowRight aria-hidden /></Boton> : destino.tipo === "suficiencia" ? <Boton href={destino.volver.href}><span>Ir a la materia</span> <ArrowRight aria-hidden /></Boton> : null}
              </>
            ) : como === "falta" ? (
              <>
                <LoQueFaltaParaAbrirlo destino={destino} estado={estado} ruta={ruta} />
                <BotonDeLoQueFalta destino={destino} estado={estado} d={d} ruta={ruta} />
              </>
            ) : como === "espera" || como === "repasar" ? (
              <>
                {como === "espera" ? <CuentaAtras segundos={estado.espera} alLlegar={refrescar} /> : <p className="mt-cerrada"><BookOpen aria-hidden /> <span>Vuelve a abrir las lecciones de la materia y se abre tu próximo intento.</span></p>}
                {repaso && <Boton href={repaso.href} testId="examen-repasar-ya"><BookOpen aria-hidden /> <span>{repaso.texto}</span></Boton>}
                {como === "espera" && repaso && <p className="pr-nota-pie">Aprovecha la espera: repasa donde fallaste.</p>}
              </>
            ) : (
              <Empezar destino={destino} ocupado={ocupado} alEmpezar={alEmpezar} />
            )}
          </div>
        </div>
      </header>

      {error && <p className="ex-mal" role="alert">{error}</p>}

      {como === "aprobado" && destino.materia && <LoQueSigue materiaId={destino.materia.id} materia={destino.materia.titulo} aqui={window.location.pathname} />}
      {como === "aprobado" && destino.tipo === "integral" && (
        <div className="ex-solo"><Boton href={destino.volver.href} testId="integral-ver-nivel"><span>Ver lo que falta del nivel</span> <ArrowRight aria-hidden /></Boton></div>
      )}
      {como === "cerrado" && destino.tipo === "mini" && destino.materia && <LoQueSigue materiaId={destino.materia.id} materia={destino.materia.titulo} aqui={window.location.pathname} />}

      <div className="pr-dos ex-dos">
        <div>
          {destino.tipo === "materia" && d && como === "abierto" && (
            <>
              <div className="sa-avisos"><AntesDelExamen d={d} ruta={ruta} /></div>
              <div className="sa-tarjeta ex-metas empty:hidden"><MetasDelExamen d={d} /></div>
            </>
          )}
          {destino.tipo === "integral" && como === "falta" && destino.nivel && <MateriasQueFaltan n={destino.nivel as NivelN} />}
          {como === "repasar" && d && <LeccionesPorReleer d={d} faltan={estado.repasar} />}
          {(como === "espera" || como === "abierto") && ultimo && <LoQueConviene revision={ultimo.revision} por={destino.tipo === "integral" ? "materia" : "leccion"} />}
          <UltimoIntento destino={destino} q={q} refrescar={refrescar} />
          {conNota && <TusIntentosDeExamen q={q} meta={destino.tipo === "mini" ? undefined : estado.aprueba} />}
        </div>
        <div>{como !== "aprobado" && <ComoEs destino={destino} estado={estado} />}</div>
      </div>
    </div>
  );
}
