// La entrada de la academia (25-dic-2026): el botón dorado con el siguiente paso de quien la mira, «Empieza en 3 pasos» y,
// en el teléfono, la barra con el mismo botón, que sube cuando no hay otro a la vista.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "wouter";
import { ArrowRight, BellRing, BookOpen, Check, ChevronRight, Compass, GraduationCap, IdCard, Loader2, UserPlus, X } from "lucide-react";
import type { AcademiaEstado } from "@shared/academia-base";
import { pedirMateria } from "@/components/academia/api";
import { estaInscrito } from "@/components/academia/boton-materia";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { GuiaDice } from "@/components/academia/materia-a-la-vista";
import { enlaceInscripcion } from "@/components/academia/ui";
import { registroUrl } from "@/lib/login-redirect";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "./portada.css";

type Lugar = "arriba" | "pasos" | "final" | "barra";

/** El botón dorado de la portada: inscribirse o, para quien ya estudia, su salón. El de arriba es el que señala el recorrido. */
export function BotonEntrada({ e, lugar }: { e: AcademiaEstado; lugar: Lugar }) {
  const guia = lugar === "arriba";
  const datos = { className: "campus-cta", "data-entrada": lugar };
  if (estaInscrito(e)) {
    return (
      <Link href="/academia/salon" {...datos} data-testid={guia ? "academia-entrar-salon" : `${lugar}-entrar-salon`}>
        <GraduationCap aria-hidden /> <span>Entrar a mi salón</span>
      </Link>
    );
  }
  const prueba = guia ? "academia-inscribirme" : `${lugar}-inscribirme`;
  if (e.conSesion) {
    return (
      <Link href={enlaceInscripcion()} {...datos} data-guia={guia ? "inscribirse" : undefined} data-testid={prueba}>
        <span>{e.matricula ? "Completar mi inscripción" : lugar === "barra" ? "Inscribirme" : "Inscribirme en la academia"}</span> <ArrowRight aria-hidden />
      </Link>
    );
  }
  return (
    <a href={registroUrl(enlaceInscripcion())} {...datos} data-guia={guia ? "entrar" : undefined} data-testid={prueba}>
      <span>Inscribirme gratis</span> <ArrowRight aria-hidden />
    </a>
  );
}

/** En el teléfono: el botón de inscribirse, siempre a la mano. Sube cuando los de la página no se ven y se va al llegar al último. */
export function BarraEntrada({ e }: { e: AcademiaEstado }) {
  const [ver, setVer] = useState(false);
  useEffect(() => {
    const botones = [...document.querySelectorAll<HTMLElement>("[data-entrada]:not([data-entrada='barra'])")];
    if (!botones.length || !("IntersectionObserver" in window)) return;
    const aLaVista = new Set<Element>();
    let pasado = false;
    const obs = new IntersectionObserver(
      (lista) => {
        for (const x of lista) {
          if (x.isIntersecting) aLaVista.add(x.target);
          else aLaVista.delete(x.target);
          // (después del último botón solo queda el pie de la página: ahí la barra estorba)
          if ((x.target as HTMLElement).dataset.entrada === "final") pasado = !x.isIntersecting && x.boundingClientRect.top < 0;
        }
        setVer(!aLaVista.size && !pasado);
      },
      { rootMargin: "-64px 0px -72px" },
    );
    botones.forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, []);
  if (!ver) return null;
  return createPortal(
    <div className="sa campus-pagina po-barra" data-testid="portada-barra">
      <span>
        <span>Es gratis</span>
        <small>Unos 2 minutos</small>
      </span>
      <BotonEntrada e={e} lugar="barra" />
    </div>,
    document.body,
  );
}

const PASOS = [
  { Icono: UserPlus, titulo: "Crea tu cuenta", texto: "Gratis y en un minuto. Si ya tienes una, entra con ella." },
  { Icono: IdCard, titulo: "Llena tu ficha", texto: "Recibes al instante tu número de matrícula y tu carné." },
  { Icono: BookOpen, titulo: "Elige tu primera materia", texto: "Te inscribes con un toque y se abre tu primera lección." },
];

/** «Empieza en 3 pasos»: la cuenta, la ficha y la primera materia, con el paso en que va encendido. */
export function EmpiezaAqui({ e }: { e: AcademiaEstado }) {
  const [, navegar] = useLocation();
  const [abriendo, setAbriendo] = useState(false);
  const paso = e.conSesion ? 2 : 1;
  const primera = e.niveles[0]?.materias.find((m) => m.estado !== "en-preparacion");
  // (la primera lección de cada materia del Nivel 1 se lee sin inscribirse; se busca cuál es al tocar el enlace)
  const probar = async (id: string) => {
    setAbriendo(true);
    const leccion = await pedirMateria(id).then((d) => d.materia.lecciones[0]?.id, () => undefined);
    navegar(leccion ? `/academia/leccion/${leccion}` : `/academia/materia/${id}`);
  };
  return (
    <section className="sa-tarjeta po-empieza" aria-labelledby="empieza-aqui" data-testid="portada-pasos">
      <h2 id="empieza-aqui">Empieza en 3 pasos</h2>
      <ol className="po-pasos">
        {PASOS.map(({ Icono, titulo, texto }, i) => {
          const n = i + 1;
          return (
            <li key={titulo} data-paso={n < paso ? "hecho" : n === paso ? "ahora" : "despues"} aria-current={n === paso ? "step" : undefined}>
              <i aria-hidden>{n < paso ? <Check strokeWidth={3} /> : <Icono />}</i>
              <div className="min-w-0">
                <h3>{titulo}</h3>
                <p>{n < paso ? "Ya la tienes." : texto}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="po-empieza-pie">
        <GuiaDice>
          {!e.conSesion
            ? "Toca el botón dorado: creas tu cuenta y sigues con tu ficha."
            : e.matricula
              ? "Ya tienes tu matrícula. Solo te falta llenar tu ficha: tus certificados llevarán ese nombre."
              : "Ya tienes tu cuenta. Toca el botón dorado y llena tu ficha: son unos 2 minutos."}
        </GuiaDice>
        <BotonEntrada e={e} lugar="pasos" />
      </div>
      <div className="po-antes">
        {primera && (
          <button type="button" onClick={() => void probar(primera.id)} disabled={abriendo} data-testid="portada-probar">
            <FotoMaestro materia={primera} tam={44} />
            <span>
              <strong>Lee una lección sin inscribirte</strong>
              <small>{primera.titulo}</small>
            </span>
            {abriendo ? <Loader2 className="animate-spin" aria-hidden /> : <ChevronRight aria-hidden />}
          </button>
        )}
        {e.conSesion && (
          <Link href="/academia/diagnostico" data-testid="portada-diagnostico">
            <i aria-hidden><Compass /></i>
            <span>
              <strong>¿No sabes por cuál empezar?</strong>
              <small>La prueba diagnóstica te lo dice en media hora.</small>
            </span>
            <ChevronRight aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}

/** Las materias que el alumno esperaba y que ya abrieron. El servidor las manda una sola vez (y deja el aviso en la campana). */
export function RecienAbiertas({ lista }: { lista: { id: string; titulo: string }[] }) {
  const [items, setItems] = useState(lista);
  const caja = useRef<HTMLElement>(null);
  useEffect(() => {
    if (lista.length) setItems((ya) => [...ya, ...lista.filter((x) => !ya.some((y) => y.id === x.id))]);
  }, [lista]);
  if (!items.length) return null;
  return (
    <section className="po-marco" ref={caja} data-testid="recien-abiertas">
      <div className="sa-tarjeta po-ficha" role="status">
        <div className="flex items-start gap-3">
          <h3 className="flex-1"><BellRing aria-hidden /> <span>{items.length === 1 ? "Ya abrió la materia que esperabas" : "Ya abrieron las materias que esperabas"}</span></h3>
          <button type="button" onClick={() => setItems([])} aria-label="Cerrar el aviso" className="sa-ventana-cerrar"><X aria-hidden /></button>
        </div>
        <ul className="sa-renglones">
          {items.map((m) => (
            <li key={m.id}>
              <Link href={`/academia/materia/${m.id}`} className="sa-renglon"><b>{m.titulo}</b> <ChevronRight aria-hidden /></Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
