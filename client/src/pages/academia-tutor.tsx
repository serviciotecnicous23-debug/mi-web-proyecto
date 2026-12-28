// «Mi tutor» (/academia/tutor, 17-dic, docs/academia-tutor.md): el tutor virtual de la academia. Bernabé (o el
// personaje del alumno, si lo prefiere) le muestra lo que se le pasó en las prácticas, se lo explica y lo repasa con él.
// No es obligatorio: cada error corregido da unos pocos puntos (con un tope por día) y sube un poco la nota de prácticas
// de la materia. Todo lo que se da lo decide el servidor (server/academia-tutor.ts).
// (25-dic) Rehecha: el tutor en su estudio con el botón de repasar, lo de hoy, y lo que se le pasó por materia y por
// lección, con el enlace para volver a leerla. Quien todavía no estudia ve qué hace el tutor y el botón para empezar.
import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpen, CheckCheck, ChevronDown, Flame, HeartHandshake, History, Loader2, RotateCcw, Sparkles, TrendingUp } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useAcademiaEstado } from "@/components/academia/api";
import { estaInscrito } from "@/components/academia/boton-materia";
import { NoCargo, PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { CaraMateria } from "@/components/academia/plan/fila-materia";
import { TituloSalon, lugarDe, todasLasMaterias } from "@/components/academia/salon/piezas";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { ElegirTutor, enlaceRepaso, haceDias, useTutor, useTutorVista } from "@/components/practicas/tutor";
import { PortadaTutor } from "@/components/practicas/tutor-portada";
import { Volver } from "@/components/volver";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import { NOMBRE_PIEZA } from "@shared/practicas";
import type { AcademiaEstado } from "@shared/academia-base";
import { BERNABE, TUTOR, type ErrorPendiente, type TutorVista } from "@shared/academia-tutor";

/** Los errores de una materia, juntos por lección (en el orden de la materia). */
function porLeccion(lista: ErrorPendiente[]): { leccion: ErrorPendiente["leccion"]; errores: ErrorPendiente[] }[] {
  const g = new Map<string, { leccion: ErrorPendiente["leccion"]; errores: ErrorPendiente[] }>();
  for (const x of lista) {
    if (!g.has(x.leccion.id)) g.set(x.leccion.id, { leccion: x.leccion, errores: [] });
    g.get(x.leccion.id)!.errores.push(x);
  }
  return [...g.values()].sort((a, b) => a.leccion.n - b.leccion.n);
}

function UnError({ e }: { e: ErrorPendiente }) {
  const cuando = haceDias(e.fallado);
  return (
    <li data-testid="error-pendiente">
      <b>{NOMBRE_PIEZA[e.pieza]}</b>
      {e.objetivo && <span data-no-traducir>{e.objetivo}</span>}
      <small>
        <span>{e.veces === 1 ? "Se te pasó una vez" : `Se te pasó ${e.veces} veces`}</span>
        {cuando && <> · <span>{cuando}</span></>}
      </small>
    </li>
  );
}

/** Una materia con errores por repasar: su botón y, al tocarla, qué se le pasó en cada lección. */
function MateriaConErrores({ e, d, m, sola, abierta, alAbrir }: { e: AcademiaEstado; d: TutorVista; m: TutorVista["porMateria"][number]; /** La única: su repaso es el del botón de arriba. */ sola: boolean; abierta: boolean; alAbrir: () => void }) {
  const materia = todasLasMaterias(e).find((x) => x.id === m.id);
  const lista = d.lista.filter((x) => x.materia.id === m.id);
  const faltan = m.pendientes - lista.length;
  return (
    <li className="sa-fila" data-nivel={materia?.nivel ?? undefined} data-esp={materia?.especialidad} data-testid={`tutor-de-${m.id}`}>
      <div className="sa-fila-arriba">
        {materia && <CaraMateria m={materia} numero={lugarDe(e, m.id)?.n ?? 1} />}
        <button type="button" className="sa-fila-abrir" aria-expanded={abierta} aria-controls={`tutor-lista-${m.id}`} onClick={alAbrir} disabled={!lista.length} data-testid="tutor-materia">
          <span>
            <span className="sa-fila-t">{m.titulo}</span>
            <span className="sa-fila-d">
              <span>{m.pendientes === 1 ? "1 error por repasar" : `${m.pendientes} errores por repasar`}</span>
              {m.bono > 0 && <span className="tu-sube"><TrendingUp aria-hidden /> <span>{`+${m.bono} de ${d.reglas.bonoMax} en tu nota de prácticas`}</span></span>}
            </span>
          </span>
          {lista.length > 0 && <ChevronDown aria-hidden />}
        </button>
      </div>
      {!sola && (
        <div className="sa-fila-pie">
          <Link href={enlaceRepaso({ materia: m.id })} className="sa-boton" data-tono="suave" data-testid="tutor-repasar-materia"><RotateCcw aria-hidden /> <span>Repasar esta materia</span></Link>
        </div>
      )}
      <div id={`tutor-lista-${m.id}`} hidden={!abierta} className="sa-dentro">
        {abierta && (
          <div className="tu-lecciones">
            {porLeccion(lista).map(({ leccion, errores }) => (
              <div key={leccion.id} className="tu-leccion">
                <strong><small>{`Lección ${leccion.n}`}</small> {leccion.titulo}</strong>
                <ul>{errores.map((x) => <UnError key={x.clave} e={x} />)}</ul>
                <Link href={`/academia/leccion/${leccion.id}`} className="tu-leer" data-testid="tutor-releer"><BookOpen aria-hidden /> <span>Volver a leer la lección</span></Link>
              </div>
            ))}
            {faltan > 0 && <p className="tu-mas">{faltan === 1 ? "Y 1 más, que verás en tu repaso." : `Y ${faltan} más, que verás en tu repaso.`}</p>}
          </div>
        )}
      </div>
    </li>
  );
}

function ComoFunciona({ reglas }: { reglas: TutorVista["reglas"] }) {
  return (
    <details className="sa-tarjeta sa-detalle" data-testid="tutor-reglas">
      <summary><Sparkles aria-hidden /> <span>¿Cómo funciona?</span> <ChevronDown aria-hidden /></summary>
      <ul className="pr-puntos">
        <li><History aria-hidden /> <span>{`Cuando algo se te pasa en una práctica, tu tutor lo guarda para repasarlo contigo (hasta ${reglas.dias} días).`}</span></li>
        <li><BookOpen aria-hidden /> <span>Antes de cada actividad te muestra qué se te pasó, de qué lección es y un consejo. Después te explica la respuesta con la frase de la lección.</span></li>
        <li><CheckCheck aria-hidden /> <span>{`Si la corriges (80 o más), ganas ${reglas.bien} puntos; si te sale a medias (de 50 a 79), ${reglas.medio}. Con la ayuda del tutor vale hasta ${reglas.medio}.`}</span></li>
        <li><Flame aria-hidden /> <span>{`Hasta ${reglas.topeDia} puntos del tutor al día. Suman a tu nivel de fuego y a la pestaña Prácticas del cuadro de honor.`}</span></li>
        <li><TrendingUp aria-hidden /> <span>{`Por cada lección que corriges con tu tutor, tu nota de prácticas de esa materia sube ${reglas.bonoPorLeccion}, hasta ${reglas.bonoMax} por materia. Las prácticas son una parte de la nota, así que la nota de la materia sube menos de 1 punto, y solo en las materias donde las prácticas cuentan.`}</span></li>
        <li><HeartHandshake aria-hidden /> <span>Lo que vuelves a fallar sigue guardado para el próximo repaso. Si lo aciertas en una práctica normal, sale solo de la lista.</span></li>
      </ul>
    </details>
  );
}

const PorQueBernabe = () => (
  <details className="sa-tarjeta sa-detalle" data-testid="quien-es-bernabe">
    <summary><HeartHandshake aria-hidden /> <span>¿Por qué se llama Bernabé?</span> <ChevronDown aria-hidden /></summary>
    <div className="tu-porque">
      <blockquote data-no-traducir>
        <p className="ac-cita italic">«{BERNABE.cita}»</p>
        <cite>{BERNABE.ref}</cite>
      </blockquote>
      <p>{BERNABE.porque}</p>
    </div>
  </details>
);

export default function AcademiaTutor() {
  useTituloAcademia("Mi tutor");
  const estado = useAcademiaEstado();
  const e = estado.data;
  const estudia = !!e && estaInscrito(e);
  const q = useTutorVista(estudia);
  const { esBernabe } = useTutor();
  const [abierta, setAbierta] = useState<string | null | undefined>(undefined);
  if (estado.isLoading) return <Cargando />;
  if (estado.error?.status === 403 || (e && !e.abierta && !e.vistaPrevia)) return <PantallaCerrada />;
  if (!e) return <NoCargo q={estado} volver={{ a: "/academia/salon", texto: "Mi salón" }} />;

  // quien todavía no estudia: qué hace el tutor y cómo empezar
  if (!estudia) {
    const sesion = e.conSesion;
    return (
      <Layout>
        <div className="sa campus-pagina pr-pagina !max-w-[640px]" data-nivel={0} data-testid="pagina-tutor">
          <Volver a="/academia" texto="Academia" />
          <PortadaTutor titulo="Un tutor que repasa contigo" dice="¡Hola! Soy Bernabé. Lo que se te pase en una práctica lo vemos juntos, hasta que salga." testId="tutor-portada">
            <div className="mt-hacer">
              {sesion ? (
                <Link href={enlaceInscripcion()} className="campus-cta" data-testid="tutor-inscribirme"><span>Inscribirme gratis</span> <ArrowRight aria-hidden /></Link>
              ) : (
                <>
                  <a href={registroUrl(enlaceInscripcion())} className="campus-cta" data-testid="tutor-inscribirme"><span>Inscribirme gratis</span> <ArrowRight aria-hidden /></a>
                  <a href={loginUrl("/academia/tutor")} className="sa-boton" data-tono="vidrio"><span>Ya tengo cuenta: entrar</span></a>
                </>
              )}
            </div>
          </PortadaTutor>
          <div className="pr-detalles">
            <ComoFunciona reglas={TUTOR} />
            <PorQueBernabe />
          </div>
        </div>
      </Layout>
    );
  }

  const d = q.data;
  if (!d) {
    if (q.isLoading) return <Cargando />;
    return (
      <PaginaCerrada icono={HeartHandshake} titulo="No se pudo abrir tu tutor" mensaje={q.error?.message || "Revisa tu conexión e inténtalo otra vez."} volver={{ a: "/academia/salon", texto: "Mi salón" }}>
        <button type="button" className="sa-boton" onClick={() => void q.refetch()} disabled={q.isFetching}>{q.isFetching ? <Loader2 className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />} <span>Volver a intentar</span></button>
      </PaginaCerrada>
    );
  }
  const n = d.pendientes;
  const lleno = d.hoy.puntos >= d.hoy.tope;
  const deUnaVez = Math.min(n, d.reglas.porSesion);
  // con pocos errores, la primera materia llega abierta
  const cual = abierta === undefined ? (n <= 4 ? d.porMateria[0]?.id ?? null : null) : abierta;
  const dice =
    n === 0
      ? esBernabe
        ? "¡Hola! Soy Bernabé. Por ahora no tienes nada que repasar. Cuando algo se te pase en una práctica, lo vemos juntos."
        : "Por ahora no tienes nada que repasar. Cuando algo se te pase en una práctica, lo vemos juntos."
      : esBernabe
        ? n === 1
          ? "¡Hola! Soy Bernabé. Tienes 1 error por repasar. ¿Lo vemos juntos?"
          : `¡Hola! Soy Bernabé. Tienes ${n} errores por repasar. ¿Empezamos?`
        : n === 1
          ? "Tienes 1 error por repasar. ¿Lo vemos juntos?"
          : `Tienes ${n} errores por repasar. ¿Empezamos?`;
  return (
    <Layout>
      <div className="sa campus-pagina pr-pagina" data-nivel={0} data-testid="pagina-tutor">
        <Volver a="/academia/salon" texto="Mi salón" />
        <div className="pr-dos">
          <div>
            <PortadaTutor titulo="Mi tutor" dice={dice} testId="tutor-portada">
              <div className="mt-hacer">
                {n > 0 ? (
                  <Link href={enlaceRepaso()} className="campus-cta" data-testid="tutor-empezar">
                    <RotateCcw aria-hidden />
                    <span>
                      <span>{esBernabe ? "Repasar con Bernabé" : "Repasar con mi tutor"}</span>
                      <small>{deUnaVez === 1 ? "1 actividad" : `${deUnaVez} actividades`}</small>
                    </span>
                  </Link>
                ) : (
                  <Link href="/academia/practicar" className="campus-cta" data-testid="tutor-a-practicar"><span>Ir a mis prácticas</span> <ArrowRight aria-hidden /></Link>
                )}
              </div>
            </PortadaTutor>

            <div className="sa-tarjeta tu-hoy" data-testid="tutor-datos">
              <ul>
                <li><strong>{n}</strong> <span>Por repasar</span></li>
                <li><strong>{d.corregidos}</strong> <span>Corregidos</span></li>
                <li><strong>{d.hoy.puntos}<small>{`/${d.hoy.tope}`}</small></strong> <span>Puntos de hoy</span></li>
              </ul>
              <span className="pr-barra" role="progressbar" aria-label="Puntos de hoy" aria-valuemin={0} aria-valuemax={d.hoy.tope} aria-valuenow={d.hoy.puntos}><i style={{ width: `${Math.min(100, (100 * d.hoy.puntos) / Math.max(1, d.hoy.tope))}%` }} /></span>
              <p>
                {lleno
                  ? `Hoy ya ganaste tus ${d.hoy.tope} puntos del tutor. Repasar igual te ayuda: mañana se puede ganar más.`
                  : `Llevas ${d.total} puntos del tutor en total. Suman a tu nivel de fuego.`}
              </p>
            </div>

            {d.porMateria.length > 0 && (
              <section aria-labelledby="tutor-errores">
                <TituloSalon id="tutor-errores">Lo que se te pasó</TituloSalon>
                <p className="tu-dice">{`Tu tutor lo guarda hasta que lo corriges, o ${d.reglas.dias} días.`}</p>
                <ul className="sa-tarjeta sa-lista" data-testid="tutor-materias">
                  {d.porMateria.map((m) => (
                    <MateriaConErrores key={m.id} e={e} d={d} m={m} sola={d.porMateria.length === 1} abierta={cual === m.id} alAbrir={() => setAbierta(cual === m.id ? null : m.id)} />
                  ))}
                </ul>
              </section>
            )}
          </div>
          <div>
            <section className="sa-tarjeta tu-elegir" aria-label="Tu tutor"><ElegirTutor /></section>
            <div className="pr-detalles !mt-3.5">
              <ComoFunciona reglas={d.reglas} />
              <PorQueBernabe />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
