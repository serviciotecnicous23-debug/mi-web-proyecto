// Una mini prueba de una materia del Nivel 2 en adelante (server/academia-mini.ts): la pantalla común de los exámenes.
// El título, el «Volver» y las lecciones que mide salen del mapa de la academia (la página no carga el catálogo).
import { useParams } from "wouter";
import { miniPruebasDe } from "@shared/academia-base";
import { baseMini } from "@/components/academia/api";
import { PantallaExamenConMapa } from "@/components/academia/examen";

export default function AcademiaMini() {
  const { materiaId, n } = useParams<{ materiaId: string; n: string }>();
  const base = materiaId ? baseMini(materiaId, Number(n)) : undefined;
  return (
    <PantallaExamenConMapa
      base={base}
      destino={(mapa) => {
        const m = materiaId ? mapa?.materias[materiaId] : undefined;
        const g = m ? miniPruebasDe(m).find((x) => x.n === Number(n)) : undefined;
        if (!base || (mapa && !g)) return null;
        const comun = { base, tipo: "mini" as const, titulo: `Mini prueba ${n}`, materia: { id: materiaId!, titulo: m?.titulo ?? "", especialidad: m?.especialidad } };
        if (!m || !g) return { ...comun, de: "Tu materia", volver: { href: `/academia/materia/${materiaId}`, texto: "la materia" }, nivel: null };
        return {
          ...comun,
          de: m.titulo,
          volver: { href: `/academia/materia/${materiaId}`, texto: m.titulo },
          nivel: m.nivel,
          detalle: `Preguntas de las lecciones ${g.lecciones[0]} a ${g.lecciones[g.lecciones.length - 1]}, para afianzar lo que estudiaste.`,
        };
      }}
    />
  );
}
