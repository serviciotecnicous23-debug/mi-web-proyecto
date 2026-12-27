// El perfil de un estudiante en el cuadro de honor (server/academia-honor.ts; rediseñado el 25-dic-2026): su personaje, su
// puesto, sus números, la vitrina de logros que eligió, las insignias de sus materias y los niveles que cerró. Solo lo ven
// los estudiantes inscritos y la Administración; nunca muestra el teléfono, el correo ni las notas por partes.
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap, Star, Trophy } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando } from "@/components/academia/ui";
import { type ErrorAcademia, noLlego, pedir, reintentar } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { VitrinaInsignias } from "@/components/academia/insignias";
import { MedallaLogro } from "@/components/academia/logros";
import { ChipPrenda, Personaje2D, loQueLleva } from "@/components/academia/personaje2d";
import { Volver } from "@/components/volver";
import { nombreLogro } from "@shared/academia-logros";
import type { PerfilHonor } from "@shared/academia-honor";
import { tituloDe } from "@shared/academia-personaje";
import "@/components/academia/salon/salon.css";
import "@/components/academia/mis-logros/logros.css";
import "@/components/academia/notas/notas.css";
import "@/components/academia/honor/honor.css";

const fecha = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

function Portada({ p }: { p: PerfilHonor }) {
  const aspecto = p.logros?.aspecto ?? null;
  const vitrina = p.logros?.vitrina ?? [];
  const logros = p.logros?.total ?? 0;
  return (
    <header className="sa-hero lo-hero ho-perfil" data-nivel={Math.min(5, Math.max(1, p.nivel))}>
      <div className="lo-yo">
        <div className="lo-figura">
          {aspecto ? (
            <Personaje2D aspecto={aspecto} alto={190} llenar vivo sinFondo etiqueta={p.propio ? "Tu personaje de estudio" : "Su personaje de estudio"} />
          ) : (
            <span className="ho-inicial" aria-hidden>{p.nombre.charAt(0)}</span>
          )}
        </div>
        <div className="lo-dice">
          <h1 tabIndex={-1}>{p.nombre}{p.propio && <span className="ho-tu">Tú</span>}</h1>
          {tituloDe(aspecto) && <strong className="ho-titulo-suyo">{tituloDe(aspecto)!.texto}</strong>}
          <p>
            <span className="block">{p.estatusTexto}</span>
            <span className="block">{[p.pais, p.iglesia].filter(Boolean).join(" · ")}</span>
          </p>
          {p.puesto != null && (
            <span className="ho-lugar" data-testid="perfil-puesto">
              <Trophy aria-hidden />
              <span>
                <span>{`Puesto ${p.puesto} en la academia`}</span>
                {p.puestoNivel != null && <small>{`Puesto ${p.puestoNivel} en el Nivel ${p.nivel}`}</small>}
              </span>
            </span>
          )}
          {p.propio && (
            <Link href="/academia/personaje" className="sa-boton" data-tono="oro" data-testid={aspecto ? "perfil-cambiar-personaje" : "perfil-crear-personaje"}>
              <span>{aspecto ? "Cambiar mi personaje" : "Crear mi personaje"}</span>
            </Link>
          )}
        </div>
      </div>
      <ul className="no-cifras">
        <li><b>{p.puntos}</b><span>puntos</span></li>
        <li><b>{p.aprobadas ? p.promedio : "—"}</b><span>promedio</span></li>
        <li><b>{p.aprobadas}</b><span>{p.aprobadas === 1 ? "materia" : "materias"}</span></li>
        <li><b>{logros}</b><span>{logros === 1 ? "logro" : "logros"}</span></li>
      </ul>
      {(p.propio || vitrina.length > 0) && (
        <section className="lo-vitrina" data-testid="perfil-logros" aria-labelledby="perfil-vitrina">
          <div className="lo-vitrina-dice">
            <h2 id="perfil-vitrina">{p.propio ? "Mi vitrina" : "Su vitrina"}</h2>
            {p.propio && <Link href="/academia/logros" className="sa-boton" data-tono="vidrio"><span>{vitrina.length ? "Cambiar" : "Elegir mis logros"}</span></Link>}
          </div>
          {vitrina.length > 0 && (
            <ul className="lo-estante">
              {vitrina.map((v) => (
                <li key={v.id} className="lo-puesto">
                  <MedallaLogro id={v.id} rango={v.rango} tam={50} />
                  <span>{nombreLogro(v.id, v.rango)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </header>
  );
}

export default function AcademiaHonorAlumno() {
  const { id } = useParams<{ id: string }>();
  const q = useQuery<PerfilHonor, ErrorAcademia>({
    queryKey: ["honor", "alumno", id],
    queryFn: () => pedir("GET", `/api/academia/honor/alumno/${encodeURIComponent(id!)}`),
    enabled: !!id,
    retry: reintentar,
  });
  useTituloAcademia(q.data ? `${q.data.nombre} · Cuadro de honor` : "Cuadro de honor");
  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia/cuadro-de-honor", texto: "Cuadro de honor" }} />;
  const p = q.data;
  const lleva = p?.logros?.aspecto ? loQueLleva(p.logros.aspecto) : [];
  return (
    <Layout>
      <div className="sa max-w-6xl mx-auto px-4 pt-6 pb-14" data-testid="honor-perfil">
        <div className="mb-3"><Volver a="/academia/cuadro-de-honor" texto="Cuadro de honor" /></div>
        {!p ? (
          <p className="sa-vacio">{q.error?.message ?? "No se encontró ese estudiante."}</p>
        ) : (
          <>
            <Portada p={p} />
            {p.niveles.length > 0 && (
              <section aria-labelledby="perfil-niveles">
                <div className="sa-titulo"><h2 id="perfil-niveles">Niveles completos</h2></div>
                <ul className="ho-niveles">
                  {p.niveles.map((n) => (
                    <li key={n.nivel} data-nivel={n.nivel} data-honores={n.honores ? "" : undefined}>
                      {n.honores ? <Star fill="currentColor" aria-hidden /> : <GraduationCap aria-hidden />}
                      <span>{n.honores ? `Nivel ${n.nivel} con honores` : `Nivel ${n.nivel}`}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="mt-8"><VitrinaInsignias insignias={p.insignias} propio={p.propio} /></div>
            {lleva.length > 0 && (
              <section data-testid="perfil-lleva" aria-labelledby="perfil-lleva">
                <div className="sa-titulo"><h2 id="perfil-lleva">{p.propio ? "Mi colección" : "Su colección"}</h2></div>
                <ul className="flex flex-wrap gap-1.5">{lleva.map((x) => <ChipPrenda key={x.id} p={x} />)}</ul>
              </section>
            )}
            {p.extra > 0 && <p className="sa-ayuda !mt-7 text-center">{`Tiene ${p.extra} puntos extra ganados con los retos de dominio.`}</p>}
            <p className={`sa-ayuda text-center ${p.extra > 0 ? "!mt-1" : "!mt-7"}`}>{`En la academia desde el ${fecha(p.desde)}.`}</p>
          </>
        )}
      </div>
    </Layout>
  );
}
