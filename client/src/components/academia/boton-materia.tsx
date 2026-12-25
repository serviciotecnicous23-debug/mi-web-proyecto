// El botón de una materia en las listas (la portada, el catálogo y las especialidades): inscribirse —si faltan la cuenta
// o la ficha, pasa por ahí y vuelve a esta materia— o seguirla.
import { Link } from "wouter";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { enlaceInscripcion } from "@/components/academia/ui";
import { registroUrl } from "@/lib/login-redirect";

export const estaInscrito = (e: AcademiaEstado) => !!e.matricula && !!e.ficha;

export function BotonMateria({ m, e, className = "campus-inscribir" }: { m: MateriaResumen; e: AcademiaEstado; className?: string }) {
  const { inscribir, ocupada } = useInscribirme();
  const materia = `/academia/materia/${m.id}`;
  const datos = { className, "data-testid": `materia-inscribirme-${m.id}` };
  if (m.estado === "en-curso" || m.estado === "aprobada") return <Link href={materia} {...datos}>{m.estado === "en-curso" ? "Seguir" : "Ver"}</Link>;
  if (!e.conSesion) return <a href={registroUrl(enlaceInscripcion(materia))} {...datos}>Inscribirme</a>;
  if (!estaInscrito(e)) return <Link href={enlaceInscripcion(materia)} {...datos}>Inscribirme</Link>;
  return <button type="button" onClick={() => void inscribir(m, true)} disabled={!!ocupada} {...datos}>{ocupada ? "Inscribiendo…" : "Inscribirme"}</button>;
}
