// La página de la práctica de una lección (25-dic-2026): la portada con quienes la juegan, las tres estrellas y lo que
// pide cada una, y su botón (también si quedó a medias); lo que se practica, los intentos, el reto de dominio, cómo se
// juega y, si todavía no se puede, qué la abre. Los estilos están en inicio.css.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpen, Check, ChevronDown, Clock, Crown, Eye, Flame, HeartHandshake, Layers, Lock, PartyPopper, ShieldCheck, Shuffle, Target, TrendingUp } from "lucide-react";
import { NOMBRE_ESTADO, NOMBRE_MODALIDAD, PRACTICAS, modalidadesPara, nivelDe, notaParaOtraEstrella, type PracticaLeccionVista } from "@shared/practicas";
import { PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { CabezaParte } from "@/components/academia/materia/partes";
import { enlaceInscripcion } from "@/components/academia/ui";
import { ICONO_MODALIDAD } from "@/components/practicas/asi-se-juega";
import { Estrella } from "@/components/practicas/camino";
import { ComoFuncionanLasPracticas } from "@/components/practicas/como-funcionan";
import { EmblemaNivel } from "@/components/practicas/resultado";
import { enlaceRepaso } from "@/components/practicas/tutor";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "@/components/practicas/inicio.css";

/** Las tres estrellas de la práctica y lo que pide cada una. */
function TresEstrellas({ n }: { n: number }) {
  return (
    <ol className="pr-estrellas" role="img" aria-label={`${n} de 3 estrellas`}>
      <li data-si={n >= 1 || undefined}><Estrella llena={n >= 1} tam={46} /> <span>Hacerla</span></li>
      <li data-si={n >= 2 || undefined}><Estrella llena={n >= 2} tam={58} /> <span>{`${PRACTICAS.domina} o más`}</span></li>
      <li data-si={n >= 3 || undefined}><Estrella llena={n >= 3} tam={46} /> <span>Todo bien</span></li>
    </ol>
  );
}

/** `escena`: la llama y el compañero; `children`: el botón para empezar, seguir o repetir. */
export function PortadaPractica({ p, escena, children }: { p: PracticaLeccionVista; escena: ReactNode; children: ReactNode }) {
  const otra = p.mejor != null ? notaParaOtraEstrella(p.mejor) : null;
  return (
    <header className="sa-hero pr-portada">
      {escena}
      <div className="pr-panel">
        <p className="sa-ante"><span>{`Práctica de la lección ${p.leccion.n}`}</span> · <span>{p.materia.titulo}</span></p>
        <h1 data-testid="practica-titulo">{p.leccion.titulo}</h1>
        <TresEstrellas n={p.estrellas} />
        <ul className="sa-datos">
          {p.mejor != null && <li className="sa-chip" data-tono="oro"><Target aria-hidden /> <span>{`Tu mejor: ${p.mejor}`}</span></li>}
          {p.obligatoria && p.mejor == null && <li className="sa-chip" data-tono="oro" data-testid="cuenta-obligatoria"><ShieldCheck aria-hidden /> <span>Obligatoria</span></li>}
          <li className="sa-chip"><Layers aria-hidden /> <span>{`${p.actividades} actividades`}</span></li>
          <li className="sa-chip"><Clock aria-hidden /> <span>{`${p.minutos} min`}</span></li>
        </ul>
        <div className="mt-hacer">
          {children}
          <p className="pr-nota-pie">
            {p.aMedias
              ? "Lo que ya respondiste está guardado."
              : otra === 100
                ? "Con 100 ganas la tercera estrella."
                : otra != null
                  ? `Con ${otra} o más dominas la lección y ganas la segunda estrella.`
                  : p.mejor != null
                    ? "Tienes las tres estrellas. Repetirla te ayuda a no olvidar."
                    : "Si te trabas, pide una pista: esa actividad vale la mitad."}
          </p>
        </div>
      </div>
    </header>
  );
}

/** Lo que hay que saber antes de empezar: si cuenta, si la mira la Administración y los errores que esperan. */
export function AvisosPractica({ p, tras }: { p: PracticaLeccionVista; tras: boolean }) {
  return (
    <>
      {tras && (
        <div className="sa-avisos">
          <div className="sa-aviso" data-tono="fuego" data-testid="practica-tras-leccion">
            <i aria-hidden><PartyPopper /></i>
            <span>
              <span>¡Lección completada!</span>
              <small>Ahora practica lo que aprendiste: es lo que hace que no se te olvide.</small>
            </span>
          </div>
        </div>
      )}
      {p.prueba && (
        <div className="sa-avisos">
          <div className="sa-aviso" role="note">
            <i aria-hidden><Eye /></i>
            <span>
              <span>Vista de la Administración</span>
              <small>Puedes probar la práctica y el reto sin inscribirte: nada cuenta.</small>
            </span>
          </div>
        </div>
      )}
    </>
  );
}

export function ComoCuenta({ p }: { p: PracticaLeccionVista }) {
  return (
    <p className="pr-cuenta" data-testid="practica-regla">
      <ShieldCheck aria-hidden />
      <span>
        {p.obligatoria
          ? "El examen final pide la práctica de cada lección. Entra en tu nota y vale tu mejor intento."
          : p.aprobada
            ? "Ya aprobaste esta materia: tu nota no baja, y si superas tu mejor intento, sube."
            : p.cuentaEnNota
              ? "Entra en tu nota de la materia. Repítela cuando quieras: vale tu mejor intento."
              : "Es para aprender y no olvidar: no cambia tu nota."}
      </span>
    </p>
  );
}

/** Los errores de esta lección que esperan su repaso con el tutor. */
export function ErroresPorCorregir({ p }: { p: PracticaLeccionVista }) {
  if (!p.errores) return null;
  return (
    <div className="sa-avisos">
      <div className="sa-aviso" data-boton="" data-testid="practica-errores">
        <i aria-hidden><HeartHandshake /></i>
        <span>
          <span>{p.errores === 1 ? "Te queda 1 error por corregir" : `Te quedan ${p.errores} errores por corregir`}</span>
          <small>Tu tutor te los explica y te los vuelve a preguntar. Corregirlos te da puntos.</small>
        </span>
        <Link href={enlaceRepaso({ materia: p.materia.id })} className="sa-boton"><span>Repasar con mi tutor</span></Link>
      </div>
    </div>
  );
}

export function LoQuePracticas({ p }: { p: PracticaLeccionVista }) {
  if (!p.objetivos.length) return null;
  // (las prácticas de antes de medir cada objetivo no traen sus barras: ahí van sin ellas)
  const medida = p.mejor != null && p.objetivos.some((o) => o.pct > 0);
  const dominados = p.objetivos.filter((o) => o.estado === "dominado").length;
  return (
    <section className="mt-parte" data-testid="practica-objetivos">
      <CabezaParte
        icono={Target}
        titulo="Lo que practicas"
        detalle={medida ? `Dominas ${dominados} de ${p.objetivos.length}. Cada uno se domina con ${PRACTICAS.domina} o más.` : "Lo que enseña la lección, para que no se te olvide."}
        estado={medida && dominados === p.objetivos.length ? "hecho" : "abierto"}
      />
      <ol className="sa-tarjeta mt-cuerpo pr-objetivos">
        {p.objetivos.map((o) => (
          <li key={o.n} data-estado={o.estado}>
            <i aria-hidden>{o.estado === "dominado" ? <Check strokeWidth={3} /> : o.n + 1}</i>
            <p>{o.texto}</p>
            {medida && (
              <div>
                <span aria-hidden><i style={{ width: `${Math.max(3, o.pct)}%` }} /></span>
                <span>{NOMBRE_ESTADO[o.estado]}</span>
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

const dia = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short" }).replace(".", "");

/** Sus intentos en columnas, con la línea de la nota que domina. */
export function TusIntentos({ p }: { p: PracticaLeccionVista }) {
  if (p.historial.length < 2) return null;
  const mejor = Math.max(...p.historial.map((x) => x.nota));
  const cual = p.historial.findIndex((x) => x.nota === mejor);
  return (
    <section className="mt-parte" data-testid="practica-intentos">
      <CabezaParte icono={TrendingUp} titulo="Tus intentos" detalle={`Vale el mejor: ${p.mejor ?? mejor}.`} />
      <div className="sa-tarjeta mt-cuerpo">
        <ol className="pr-intentos">
          {p.historial.map((x, i) => (
            <li key={i} data-mejor={i === cual || undefined}>
              <span>{x.reto && <Crown aria-label="Reto de dominio" />}{x.nota}</span>
              <i style={{ height: `calc((100% - 36px) * ${Math.max(3, x.nota) / 100})` }} aria-hidden />
              <small>{dia(x.fecha)}</small>
            </li>
          ))}
          <li className="pr-meta" aria-hidden><span>{PRACTICAS.domina}</span></li>
        </ol>
      </div>
    </section>
  );
}

/** El nivel de fuego: los puntos de los aciertos de todas sus prácticas. */
export function NivelDeFuego({ puntos }: { puntos: number }) {
  const nv = nivelDe(puntos);
  return (
    <div className="sa-tarjeta pr-nivel" data-testid="chip-nivel">
      <EmblemaNivel n={nv.n} />
      <div>
        <strong><span>{`Nivel ${nv.n} · ${nv.nombre}`}</span> <small>{nv.hasta != null ? `${puntos} / ${nv.hasta}` : `${puntos}`}</small></strong>
        <span className="pr-barra" aria-hidden><i style={{ width: `${Math.max(3, nv.pct * 100)}%` }} /></span>
        <p>Cada acierto de tus prácticas te da puntos.</p>
      </div>
    </div>
  );
}

export function RetoDeDominio({ p, empezar, abriendo }: { p: PracticaLeccionVista; empezar: () => void; abriendo: boolean }) {
  const r = p.reto;
  if (!r) return null;
  return (
    <section className="mt-parte" data-testid="reto-dominio">
      <CabezaParte
        icono={Crown}
        titulo="Reto de dominio"
        detalle={r.dominado ? "¡Dominado! Ya suma sus puntos extra a tu nota." : "Puntos extra para llevar tu nota hasta 100."}
        estado={r.dominado ? "hecho" : r.abierto ? "abierto" : "cerrado"}
      />
      <div className="sa-tarjeta mt-cuerpo pr-reto" data-abierto={r.abierto || undefined}>
        {r.abierto ? (
          <>
            <p className="mt-dice">
              {r.puntos > 0 && !r.dominado
                ? `La misma práctica en su forma más difícil y sin pistas. Con ${PRACTICAS.retoDomina} o más sumas +${r.puntos} a tu nota de la materia.`
                : `La misma práctica en su forma más difícil y sin pistas. Se domina con ${PRACTICAS.retoDomina} o más.`}
            </p>
            {r.mejor != null && <p className="sa-chip" data-tono="oro"><Crown aria-hidden /> <span>{`Tu mejor reto: ${r.mejor}`}</span></p>}
            <button type="button" className="sa-boton" data-tono={r.dominado ? "suave" : "oro"} onClick={empezar} disabled={abriendo} data-testid="empezar-reto">
              <Crown aria-hidden /> <span>{abriendo ? "Abriendo…" : r.mejor != null ? "Intentar el reto otra vez" : "Hacer el reto"}</span>
            </button>
          </>
        ) : (
          <p className="mt-espera">
            <Lock aria-hidden />
            <span>{p.aprobada ? "Es para las materias que se aprueban cursándolas." : "Se abre cuando apruebes la materia."}</span>
          </p>
        )}
      </div>
    </section>
  );
}

/** Las formas de jugar, las modalidades y las reglas, plegadas. */
export function ComoSeJuega({ p }: { p: PracticaLeccionVista }) {
  const modalidades = modalidadesPara("cuenta");
  return (
    <div className="pr-detalles">
      {!p.prueba && <ComoFuncionanLasPracticas abierta={p.mejor == null && !p.aMedias} />}
      {p.formas.length > 0 && (
        <details className="sa-tarjeta sa-detalle" data-testid="practica-formas">
          <summary><Shuffle aria-hidden /> <span>Cada vez se juega distinto</span> <ChevronDown aria-hidden /></summary>
          <div className="pr-formas">
            <p>{`En esta lección te pueden tocar ${p.formas.length} formas de jugar:`}</p>
            <ul>{p.formas.map((x) => <li key={x} className="sa-chip">{x}</li>)}</ul>
            <p>{`Y una de estas ${modalidades.length} modalidades, que cambian los puntos y nunca la nota:`}</p>
            <ul data-testid="practica-modalidades">
              {modalidades.map((m) => {
                const Icono = ICONO_MODALIDAD[m];
                return <li key={m} className="sa-chip" data-tono="niv" title={NOMBRE_MODALIDAD[m].regla}><Icono aria-hidden /> <span>{NOMBRE_MODALIDAD[m].nombre}</span></li>;
              })}
            </ul>
          </div>
        </details>
      )}
    </div>
  );
}

/** Volver a la lección o ver todas sus prácticas. */
export function IrDesdeLaPractica({ p }: { p: PracticaLeccionVista }) {
  return (
    <div className="mt-hacer-dos pr-ir">
      <Link href={`/academia/leccion/${p.leccion.id}`} className="sa-boton" data-tono="suave"><BookOpen aria-hidden /> <span>Leer la lección</span></Link>
      <Link href={`/academia/practicar?materia=${p.materia.id}`} className="sa-boton" data-tono="suave"><Flame aria-hidden /> <span>Mis prácticas</span></Link>
    </div>
  );
}

/** La práctica que todavía no se abre: por qué, y el botón que lo resuelve. */
export function PracticaCerrada({ p }: { p: PracticaLeccionVista }) {
  const materia = `/academia/materia/${p.materia.id}`;
  const leccion = `/academia/leccion/${p.leccion.id}`;
  const que = p.porque ?? "leccion";
  return (
    <PaginaCerrada
      ante={<><span>{`Práctica de la lección ${p.leccion.n}`}</span> · <span>{p.materia.titulo}</span></>}
      titulo={p.leccion.titulo}
      mensaje={
        que === "cuenta"
          ? "Con tu cuenta gratis practicas cada lección, ganas sus estrellas y guardas tu nota."
          : que === "sin-practica"
            ? "Esta lección todavía no tiene práctica. Puedes seguir con la materia."
            : que === "academia"
              ? "Para practicar, inscríbete en la academia: es gratis y toma unos 2 minutos."
              : que === "materia"
                ? "Inscríbete en la materia y termina la lección para abrir su práctica."
                : "Se abre cuando termines la lección y su repaso."
      }
      volver={{ a: leccion, texto: `Lección ${p.leccion.n}: ${p.leccion.titulo}` }}
      nivel={p.materia.nivel}
      testId="practica-falta"
    >
      {que === "cuenta" ? (
        <>
          <a href={registroUrl(enlaceInscripcion(materia))} className="campus-cta"><span>Crear mi cuenta gratis</span> <ArrowRight aria-hidden /></a>
          <a href={loginUrl(`/academia/practica/${p.leccion.id}`)} className="sa-enlace">Ya tengo cuenta: entrar</a>
        </>
      ) : que === "academia" ? (
        <Link href={enlaceInscripcion(materia)} className="campus-cta"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Link>
      ) : que === "materia" || que === "sin-practica" ? (
        <Link href={materia} className="campus-cta"><span>Ir a la materia</span> <ArrowRight aria-hidden /></Link>
      ) : (
        <Link href={leccion} className="campus-cta" data-testid="practica-ir-leccion"><BookOpen aria-hidden /> <span>Ir a la lección</span></Link>
      )}
      {que === "leccion" && (
        <div className="sa-puerta-dos">
          <Link href={materia} className="sa-boton" data-tono="suave"><span>Ver la materia</span></Link>
          <Link href={`/academia/practicar?materia=${p.materia.id}`} className="sa-boton" data-tono="suave"><span>Mis prácticas</span></Link>
        </div>
      )}
    </PaginaCerrada>
  );
}
