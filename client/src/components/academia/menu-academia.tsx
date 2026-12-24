// El menú de la academia (22-dic-2026, pedido de Luis: «que sepan dónde buscar, cómo ir atrás, cómo navegar»): las cinco
// partes que más usa el alumno, iguales y en el mismo orden en su salón y en cada una de esas páginas. Marca dónde está.
import { Link } from "wouter";
import { useAcademiaEstado } from "@/components/academia/api";
import { useMisPracticas } from "@/components/practicas/api";
import { IconoCampus, type ClaveCampus } from "@/components/academia/iconos-campus";
import "./campus.css";

export type ParteAcademia = "salon" | "materias" | "practicar" | "notas" | "cuaderno";

const PARTES: { id: ParteAcademia; href: string; texto: string; icono: ClaveCampus }[] = [
  { id: "salon", href: "/academia/salon", texto: "Mi salón", icono: "materias" },
  { id: "materias", href: "/academia/catalogo", texto: "Materias", icono: "catalogo" },
  { id: "practicar", href: "/academia/practicar", texto: "Practicar", icono: "practica" },
  { id: "notas", href: "/academia/expediente", texto: "Mis notas", icono: "notas" },
  { id: "cuaderno", href: "/academia/cuaderno", texto: "Cuaderno", icono: "cuaderno" },
];

/** El número rojo de «Practicar»: las prácticas que cuentan y puede hacer ya (24-dic; igual en las cinco páginas). */
export function MenuAcademia({ actual, className = "" }: { actual: ParteAcademia; className?: string }) {
  // solo para quien ya está inscrito: los demás todavía no tienen salón, notas ni cuaderno (el catálogo lo ve cualquiera:
  // ahí espera a saberlo, para que a un visitante no le aparezca y se le quite)
  const e = useAcademiaEstado().data;
  const practicar = useMisPracticas(!!(e?.matricula && e.ficha)).data?.pendientes ?? 0;
  if (e ? !(e.matricula && e.ficha) : actual === "materias") return null;
  return (
    <nav aria-label="Menú de la academia" className={`campus-menu ${className}`} data-guia="menu" data-testid="menu-academia">
      {PARTES.map((p) => (
        <Link key={p.id} href={p.href} aria-current={p.id === actual ? "page" : undefined} data-testid={`menu-${p.id}`}>
          <IconoCampus tipo={p.icono} />
          <span>{p.texto}</span>
          {p.id === "practicar" && practicar > 0 && (
            <span className="campus-aviso" aria-label={practicar === 1 ? "1 por hacer" : `${practicar} por hacer`}>
              {practicar > 9 ? "9+" : practicar}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
