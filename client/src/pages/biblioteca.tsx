// La Biblioteca: la Biblia (portada y lector), los planes, el club, los recursos y el cuaderno. Todo lo que se ve va en la dirección,
// para que el botón atrás del teléfono vuelva un paso y para que se pueda compartir:
//   ?libro=Juan&cap=3&v=16      el lector (también con &plan=12, cuando se lee desde un plan)
//   ?tab=planes&plan=12 · ?tab=club · ?tab=recursos · ?tab=cuaderno&nota=12 · ?buscar=amor
//   ?tab=club&escribir=1        abre la ventana para compartir una reflexión (desde el Inicio); se quita al abrirla
//   ?tab=club#reflexiones       baja hasta las reflexiones del club
import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { BookOpen, CalendarCheck2, FileText, Library, NotebookPen, UsersRound, type LucideIcon } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { Cargando } from "@/components/admin/campos";
import "@/components/admin/inicio/inicio.css";
import "@/components/biblioteca/biblioteca.css";
import { Club } from "@/components/biblioteca/club";
import { enlaceCapitulo, type Abrir } from "@/components/biblioteca/datos";
import { Lector } from "@/components/biblioteca/lector";
import { Planes } from "@/components/biblioteca/planes";
import { PortadaBiblia } from "@/components/biblioteca/portada";
import { Recursos } from "@/components/biblioteca/recursos";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { llegoPorHistorial, volverAtras } from "@/lib/navegacion";
import { BIBLE_BOOK_CHAPTERS } from "@shared/bible";

// El cuaderno (el mismo de la academia) se carga al abrir su parte: no pesa en la lectura de la Biblia.
const Cuaderno = lazy(() => import("@/components/cuaderno/cuaderno").then((m) => ({ default: m.Cuaderno })));

const PARTES = { biblia: ["Biblia", BookOpen], planes: ["Planes", CalendarCheck2], club: ["Club", UsersRound], recursos: ["Recursos", FileText], cuaderno: ["Cuaderno", NotebookPen] } as const satisfies Record<string, readonly [string, LucideIcon]>;
type Parte = keyof typeof PARTES;
const DE_MIEMBROS = {
  planes: ["Planes de lectura", "Elige un plan (los Evangelios, Proverbios, toda la Biblia en un año…): te dice qué toca cada día y se marca solo cuando lees."],
  club: ["Club de lectura", "Tu racha de días, los desafíos del club para leer con otros hermanos, el versículo de la semana y el muro de reflexiones."],
  recursos: ["Recursos", "Libros, estudios y materiales que comparte la comunidad del ministerio."],
} as const;

/** «3» o «16-18» → [16, 18]. */
function versosDe(v: string | null): [number, number] | null {
  const m = /^(\d{1,3})(?:-(\d{1,3}))?$/.exec(v ?? "");
  return m ? [Number(m[1]), Math.max(Number(m[1]), Number(m[2] ?? m[1]))] : null;
}

export default function BibliotecaPage() {
  const { user } = useAuth();
  const [, navegar] = useLocation();
  const busca = useSearch();
  const q = new URLSearchParams(busca);
  const libro = q.get("libro") ?? "";
  const cap = Number(q.get("cap") ?? 1);
  const lugar = Number.isInteger(cap) && cap >= 1 && cap <= (BIBLE_BOOK_CHAPTERS[libro] ?? 0) ? { libro, capitulo: cap } : null;
  const parte: Parte = (q.get("tab") ?? "") in PARTES ? (q.get("tab") as Parte) : "biblia";
  const plan = Number(q.get("plan")) || null;
  const miembro = !!user?.isActive;

  // la altura de cada vista: al volver con el botón atrás queda donde estaba; al abrir algo nuevo, arriba
  const vista = lugar ? "lector" : `${parte}${plan ?? ""}`;
  const alturas = useRef<Record<string, number>>({});
  const enPantalla = useRef(vista);
  useEffect(() => {
    const mirar = () => { alturas.current[enPantalla.current] = window.scrollY; };
    window.addEventListener("scroll", mirar, { passive: true });
    return () => window.removeEventListener("scroll", mirar);
  }, []);
  // ¿se volvió con el botón atrás? Lo dice lib/navegacion.ts, que se entera antes de que el enrutador dibuje la vista. (Un
  // aviso de popstate propio llegaba tarde: el enrutador ya había dibujado la vista arriba, y al volver de un capítulo al club
  // se perdía el lugar.)
  useLayoutEffect(() => {
    if (enPantalla.current !== vista) {
      enPantalla.current = vista;
      window.scrollTo({ top: llegoPorHistorial() ? alturas.current[vista] ?? 0 : 0, behavior: "instant" as ScrollBehavior });
    }
  }, [vista, busca]);

  const abrir = (a: Abrir) => navegar(enlaceCapitulo(a));
  const abrirNota = (id: number) => navegar(`/biblioteca?tab=cuaderno&nota=${id}`);
  const irAParte = (p: Parte) => navegar(p === "biblia" ? "/biblioteca" : `/biblioteca?tab=${p}`, { replace: true });

  if (lugar)
    return (
      <Layout>
        <div className="px-4 pb-10">
          <Lector lugar={lugar} versos={versosDe(q.get("v"))} plan={plan} alIr={(c) => navegar(enlaceCapitulo({ ...c, plan: plan ?? undefined }), { replace: true })}
            alVolver={() => { if (!volverAtras()) navegar("/biblioteca", { replace: true }); }} alAbrirNota={abrirNota} />
        </div>
      </Layout>
    );
  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 pb-10 pt-4 sm:pt-7">
        <section className="pa pa-sitio bi space-y-4" aria-label="Biblioteca">
          <header className="ps-parte">
            <i aria-hidden="true"><Library /></i>
            <div><h1 data-testid="text-biblioteca-title">Biblioteca</h1><p>{miembro ? "La Biblia, tus planes y lo que comparten los hermanos" : "Lee la Biblia gratis, sin crear cuenta"}</p></div>
          </header>
          <nav className="bi-partes" aria-label="Partes de la Biblioteca">
            {(Object.entries(PARTES) as [Parte, readonly [string, LucideIcon]][]).map(([p, [nombre, Icono]]) => (
              <button key={p} type="button" aria-current={p === parte ? "page" : undefined} onClick={() => irAParte(p)} data-testid={`tab-${p}`}><Icono aria-hidden="true" />{nombre}</button>
            ))}
          </nav>
          {parte === "biblia" ? <PortadaBiblia buscar={q.get("buscar") ?? ""} alBuscar={(t) => navegar(t ? `/biblioteca?buscar=${encodeURIComponent(t)}` : "/biblioteca", { replace: true })} alAbrir={abrir} alIr={(h) => navegar(h)} />
            : parte === "cuaderno" ? <Suspense fallback={<Cargando que="tu cuaderno" />}><Cuaderno modo="biblioteca" notaInicial={Number(q.get("nota")) || null} alAbrirCita={(c) => abrir(c)} /></Suspense>
            : !miembro ? <Puerta parte={parte} conCuenta={!!user} />
            : parte === "planes" ? <Planes plan={plan} alAbrir={abrir} alIr={(h) => navegar(h)} alVolver={() => { if (!volverAtras()) navegar("/biblioteca?tab=planes", { replace: true }); }} />
            : parte === "club" ? <Club alAbrir={abrir} escribirAlEntrar={q.get("escribir") === "1"} alLimpiar={() => navegar("/biblioteca?tab=club", { replace: true })} />
            : <Recursos />}
        </section>
      </div>
    </Layout>
  );
}

/** Lo que pide una cuenta aprobada: invita a quien no tiene, y avisa a quien espera la aprobación. */
function Puerta({ parte, conCuenta }: { parte: keyof typeof DE_MIEMBROS; conCuenta: boolean }) {
  const Icono = PARTES[parte][1];
  const [titulo, texto] = DE_MIEMBROS[parte];
  return (
    <section className="ps-tarjeta bi-puerta" data-testid={`members-only-${parte}`}>
      <i aria-hidden="true"><Icono /></i>
      <h2>{titulo}</h2>
      <p>{texto}</p>
      {conCuenta ? <p>Tu cuenta está en revisión: lo podrás usar cuando la aprueben. Mientras tanto, la Biblia está abierta y ya puedes estudiar en la academia.</p>
        : <div><Link href="/registro" className="ps-boton">Crear cuenta gratis</Link><Link href={loginUrl(`/biblioteca?tab=${parte}`)} className="ps-suave">Iniciar sesión</Link></div>}
    </section>
  );
}
