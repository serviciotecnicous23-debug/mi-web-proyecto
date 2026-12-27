// La academia en «Mi perfil» (26-dic-2026): una fila de «Lo tuyo» con el estatus y la matrícula, sin notas (docs/academia.md,
// «La matrícula y el estatus»), que lleva al salón, y los chips de las notas y del carné. Liviana: no importa el catálogo
// de la academia. Nunca pide ni abre los logros: eso gasta la bienvenida de «Mis logros».
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { GraduationCap } from "lucide-react";
import type { MatriculaInfo } from "@shared/academia-base";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { Fila } from "@/components/perfil/fila";

/** La matrícula propia (la misma llave en todo el perfil). `data` es null si no se pudo saber. */
export function useMatricula() {
  const visible = useAcademiaVisible();
  const consulta = useQuery<{ matricula: MatriculaInfo | null } | null>({
    queryKey: ["academia", "matricula"],
    queryFn: async () => {
      const r = await fetch("/api/academia/matricula", { credentials: "include" });
      return r.ok ? r.json() : null;
    },
    enabled: visible,
    staleTime: 60_000,
    retry: false,
  });
  return { visible, cargando: visible && consulta.isLoading, matricula: consulta.data?.matricula ?? null, sabido: !!consulta.data };
}

export function FilaAcademia() {
  const { visible, cargando, matricula: m, sabido } = useMatricula();
  if (!visible) return null;
  if (cargando) return <Fila href="/academia" icono={GraduationCap} titulo="Academia" partes={<span>Cargando…</span>} testId="perfil-academia-cargando" />;
  if (!sabido) return null;
  if (!m) return <Fila href="/academia/inscripcion" icono={GraduationCap} titulo="Academia" partes={<span>Inscríbete en la academia</span>} testId="perfil-academia-invitacion" />;
  return (
    <Fila
      href="/academia/salon"
      icono={GraduationCap}
      titulo="Academia"
      partes={<><span>{m.estatus.texto}</span><span>{`Matrícula ${m.numero}`}</span>{m.estatus.honores && <span>Cuadro de honor</span>}</>}
      testId="perfil-academia"
    >
      <Link href="/academia/expediente" className="ps-suave" data-testid="perfil-academia-notas">Mis notas</Link>
      <Link href="/academia/carne" className="ps-suave" data-testid="perfil-academia-carne">Mi carné</Link>
    </Fila>
  );
}
