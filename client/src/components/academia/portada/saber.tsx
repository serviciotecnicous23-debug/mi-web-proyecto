// Lo que se quiere saber antes de inscribirse (25-dic-2026): cómo se estudia y se evalúa, lo que se recibe en cada nivel y
// las preguntas de siempre. Cada respuesta sale del reglamento (shared/academia-reglamento.ts) o del plan: si una regla
// cambia allá, se cambia aquí.
import { Link } from "wouter";
import { ArrowRight, BookOpen, BookOpenText, ChevronDown, ClipboardCheck, ListChecks, NotebookPen, PenLine, RotateCcw, Share2, Shuffle, Trophy } from "lucide-react";
import { ACLARACION_DOCUMENTOS, HONORES, NOMBRE_ACADEMIA, medallaDe, type AcademiaEstado } from "@shared/academia-base";
import { FotoActor } from "@/components/academia/actor";
import { MuestraDocumentos } from "@/components/academia/inscripcion/carne-vivo";
import { BotonEntrada } from "@/components/academia/portada/entrada";
import { estaInscrito } from "@/components/academia/boton-materia";
import { MedallaNota } from "@/components/academia/salon/piezas";
import { useToast } from "@/hooks/use-toast";
import { t } from "@/idioma/contexto";
import "./portada.css";

const PASOS = [
  { quien: "bernabe", titulo: "Lecciones cortas", texto: "De unos 6 a 25 minutos, con versículos, videos y una aplicación para la vida. También se escuchan, aun con la pantalla apagada." },
  { quien: "debora", titulo: "Prácticas", texto: "Una por lección, con la respuesta al instante. Vale tu mejor intento, y lo que falles lo corriges con tu tutor." },
  { quien: "leon", titulo: "Versículo de memoria", texto: "Uno por materia, para guardarlo en el corazón. También cuenta en tu nota." },
  { quien: "pablo", titulo: "Examen final", texto: "Una parte con reloj y otra escrita. La corrección es automática y sale al terminar." },
  { quien: "aguila", titulo: "Insignia y certificado", texto: "Cada materia aprobada te da su insignia. Cada nivel y cada especialidad, su certificado." },
] as const;

/** Los cinco pasos de una materia, como un camino, con quien acompaña en cada uno. */
export function CaminoDeUnaMateria() {
  return (
    <ol className="sa-tarjeta po-metodo" data-testid="portada-metodo">
      {PASOS.map((p, i) => (
        <li key={p.titulo}>
          <span className="po-cara" aria-hidden><FotoActor id={p.quien} tam={58} pose="feliz" /><b>{i + 1}</b></span>
          <div className="min-w-0">
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** 2 Timoteo 3:16, Reina-Valera 1960, tal cual. */
const VERSO = { frase: "Toda la Escritura es inspirada por Dios, y útil para enseñar, para redargüir, para corregir, para instruir en justicia", ref: "2 Timoteo 3:16" };

const MEDALLAS = [
  { nota: 70, nombre: "Bronce", rango: "70 a 84" },
  { nota: 85, nombre: "Plata", rango: "85 a 94" },
  { nota: 95, nombre: "Oro", rango: "95 a 100" },
];

export function AsiSeEvalua() {
  return (
    <div className="po-dos">
      <div className="sa-tarjeta po-ficha">
        <h3><ClipboardCheck aria-hidden /> <span>Así se evalúa</span></h3>
        <p>Las notas van de 0 a 100. Cada materia se aprueba con 70, y tu nota te da su medalla.</p>
        <ul className="po-medallas" aria-label="Las medallas">
          {MEDALLAS.map((m) => (
            <li key={m.nota}>
              <span aria-hidden><MedallaNota nota={m.nota} medalla={medallaDe(m.nota)} /></span>
              <strong>{m.nombre}</strong>
              <small>{m.rango}</small>
            </li>
          ))}
        </ul>
        <ul className="po-puntos">
          <li><Shuffle aria-hidden /> <span>Las preguntas cambian en cada intento.</span></li>
          <li><PenLine aria-hidden /> <span>Lo que escribes se corrige idea por idea. Si no estás de acuerdo con una nota, puedes pedir que se revise.</span></li>
          <li><RotateCcw aria-hidden /> <span>Si no apruebas, repasas y vuelves a intentarlo.</span></li>
          <li><Trophy aria-hidden /> <span>{`Un nivel con promedio de ${HONORES} o más se cierra con honores y entra en el cuadro de honor.`}</span></li>
        </ul>
        <Link href="/academia/reglamento" className="campus-enlace"><span>Ver el reglamento</span> <ArrowRight aria-hidden /></Link>
      </div>
      <div className="sa-tarjeta po-ficha">
        <h3><BookOpenText aria-hidden /> <span>Con la Biblia en la mano</span></h3>
        <p>Cada lección se apoya en la Escritura, para que la conozcas por ti mismo.</p>
        <blockquote className="po-verso">«{VERSO.frase}» <cite>{VERSO.ref}</cite></blockquote>
        <ul className="po-puntos">
          <li><BookOpen aria-hidden /> <span>Tocas una cita y la lees completa, en la Reina-Valera 1960.</span></li>
          <li><ListChecks aria-hidden /> <span>Cada materia trae su sílabo, sus objetivos y su bibliografía.</span></li>
          <li><NotebookPen aria-hidden /> <span>En tu cuaderno guardas tus apuntes y lo que resaltas.</span></li>
        </ul>
        <Link href="/academia/declaracion-de-fe" className="campus-enlace"><span>Leer nuestra declaración de fe</span> <ArrowRight aria-hidden /></Link>
      </div>
    </div>
  );
}

/** El documento de cada nivel, con su color, y la muestra del certificado y del carné. */
export function LoQueRecibes({ e }: { e: AcademiaEstado }) {
  return (
    <section className="po-seccion" aria-labelledby="portada-recibes" data-testid="portada-recibes">
      <h2 id="portada-recibes">Lo que recibes al avanzar</h2>
      <p className="po-texto">Un documento por cada nivel, con tu nombre y su código QR.</p>
      <div className="sa-tarjeta po-recibes">
        <MuestraDocumentos certificado="Nivel 1 · Fundamentos de la fe" />
        <ol>
          {e.niveles.map((n) => (
            <li key={n.n} data-nivel={n.n}>
              <b aria-hidden>{n.n}</b>
              <span><strong>{n.recibe}</strong><small><span>{`Nivel ${n.n}`}</span> · <span>{n.ritmo}</span></small></span>
            </li>
          ))}
        </ol>
        <p className="po-recibes-pie">
          <span>{ACLARACION_DOCUMENTOS}</span>{" "}
          <Link href="/academia/verificar" className="font-bold text-ac-pri-texto underline underline-offset-4">Verificar un documento</Link>
        </p>
      </div>
    </section>
  );
}

/** Las preguntas de siempre. Cada respuesta, en frases sueltas (así se traduce cada una). */
export function Preguntas({ e }: { e: AcademiaEstado }) {
  const ritmo = e.niveles[0]?.ritmo;
  const lista: { p: string; r: string[] }[] = [
    { p: "¿De verdad es gratis?", r: ["Sí. La inscripción, las materias y los certificados no tienen costo."] },
    { p: "¿Necesito una computadora?", r: ["No. Todo se hace desde el teléfono: leer, escuchar, practicar y presentar el examen.", "También funciona en la computadora."] },
    { p: "¿Cuánto tiempo me toma?", r: ["Tú pones el ritmo: no hay horarios ni fechas límite.", ...(ritmo ? [`El Nivel 1 toma ${ritmo}.`] : [])] },
    { p: "¿Y si no apruebo un examen?", r: ["Repasas y lo intentas otra vez, con preguntas distintas.", "Tu tutor te ayuda a corregir lo que se te pasó en las prácticas."] },
    { p: "¿Tengo que pertenecer a una iglesia?", r: ["Para empezar, no.", "Desde el Nivel 2 se piden actividades en la vida de una iglesia, como servir en un ministerio."] },
    { p: "Ya conozco la Biblia, ¿empiezo desde cero?", r: ["La prueba diagnóstica te dice por dónde ir.", "Si ya dominas una materia, puedes aprobarla con su examen de suficiencia."] },
    { p: "¿Es un título universitario?", r: ["No. Es formación ministerial del Ministerio Avivando el Fuego.", "Cualquiera puede comprobar tu certificado con su código QR."] },
    { p: "¿Quién ve mis notas?", r: ["Tú y la Administración de la academia.", "Los maestros del ministerio y los líderes de tu iglesia aliada pueden consultarlas, sin cambiar nada."] },
  ];
  return (
    <section className="po-seccion" aria-labelledby="portada-preguntas" data-testid="portada-preguntas">
      <h2 id="portada-preguntas">Preguntas frecuentes</h2>
      <div className="po-preguntas">
        {lista.map(({ p, r }) => (
          <details key={p} className="sa-tarjeta sa-detalle">
            <summary><span>{p}</span> <ChevronDown aria-hidden /></summary>
            <p>{r.map((x) => <span key={x}>{x} </span>)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** El final de la portada: el mismo botón dorado, e invitar a alguien más. */
export function Cierre({ e }: { e: AcademiaEstado }) {
  const { toast } = useToast();
  const inscrito = estaInscrito(e);
  const compartir = async () => {
    const texto = t("Estudia la Biblia gratis, a tu ritmo y desde el teléfono.");
    const url = `${window.location.origin}/academia`;
    try {
      if (navigator.share) {
        await navigator.share({ title: NOMBRE_ACADEMIA, text: texto, url });
        return;
      }
      await navigator.clipboard.writeText(`${texto} ${url}`);
      toast({ title: "Enlace copiado", description: "Pégalo donde quieras compartirlo." });
    } catch {
      // cerró la ventana de compartir
    }
  };
  return (
    <section className="sa-hero po-cierre" data-testid="portada-cierre">
      <h2>{inscrito ? "Tu salón te espera" : "Tu primera lección te espera"}</h2>
      <p>{inscrito ? "Sigue donde quedaste. Y si alguien más quiere aprender, invítalo." : "Te inscribes hoy y empiezas hoy, gratis y a tu ritmo."}</p>
      <BotonEntrada e={e} lugar="final" />
      <button type="button" className="sa-boton" data-tono="vidrio" onClick={() => void compartir()} data-testid="portada-compartir"><Share2 aria-hidden /> <span>Invitar a alguien</span></button>
    </section>
  );
}
