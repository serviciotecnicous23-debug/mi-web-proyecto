// Lo que pide el perfil completo del alumno en el panel (server/academia-perfil.ts): el perfil y la bitácora de seguimiento.
import { useQuery } from "@tanstack/react-query";
import type { InformeMateria, PerfilAlumno, TipoSeguimiento } from "@shared/academia-perfil";
import type { VistazoAlumno } from "@shared/academia-vistazo";
import { ErrorAcademia, pedir, reintentar } from "@/components/academia/api";

/** `activo`: se pide después de la ficha del alumno (así no van las dos consultas juntas). */
export function usePerfilAlumno(id: string | undefined, activo = true) {
  return useQuery<PerfilAlumno, ErrorAcademia>({
    queryKey: ["academia", "direccion", "perfil", id],
    queryFn: () => pedir("GET", `/api/academia/direccion/alumno/${encodeURIComponent(id!)}/perfil`),
    enabled: !!id && activo,
    retry: reintentar,
  });
}

/** El vistazo de un alumno: lo que abre el «ojito» de la tabla y el resumen de su perfil (server/academia-vistazo.ts). */
export function useVistazo(id: number | undefined, activo = true) {
  return useQuery<VistazoAlumno, ErrorAcademia>({
    queryKey: ["academia", "direccion", "vistazo", id],
    queryFn: () => pedir("GET", `/api/academia/direccion/alumno/${id}/vistazo`),
    enabled: !!id && activo,
    staleTime: 60_000,
    retry: reintentar,
  });
}

export function anotarSeguimiento(alumnoId: number, cuerpo: { tipo: TipoSeguimiento; texto: string }) {
  return pedir<{ id: number }>("POST", `/api/academia/direccion/alumno/${alumnoId}/seguimiento`, cuerpo);
}

export function borrarSeguimiento(notaId: number) {
  return pedir<{ ok: boolean }>("POST", `/api/academia/direccion/seguimiento/${notaId}/borrar`);
}

/** El informe de una materia del alumno (se pide al abrirlo). */
export function useInformeMateria(alumnoId: number, materiaId: string, activo: boolean) {
  return useQuery<InformeMateria, ErrorAcademia>({
    queryKey: ["academia", "direccion", "informe", alumnoId, materiaId],
    queryFn: () => pedir("GET", `/api/academia/direccion/alumno/${alumnoId}/informe/${encodeURIComponent(materiaId)}`),
    enabled: activo,
    retry: reintentar,
  });
}
