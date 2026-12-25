// «Cómo funcionan las prácticas» (16-dic-2026, pedido de Luis: «falta la explicación de las prácticas»): lo que hay
// que saber en pocas líneas, plegado para no tapar nada. Sale en la práctica de cada lección, en «Practicar» y en el
// camino de la materia. Lo que dice sale de las mismas reglas que usa el servidor (PRACTICAS). (25-dic) Va dentro de una
// página con la clase `sa` (salon.css).
import type { ReactNode } from "react";
import { BookOpen, ChevronDown, Crown, Flame, Lightbulb, Percent, RotateCcw, Trophy, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { PRACTICAS } from "@shared/practicas";
import "@/components/academia/salon/salon.css";
import "@/components/practicas/inicio.css";

function Punto({ icono: Icono, children }: { icono: LucideIcon; children: ReactNode }) {
  return <li><Icono aria-hidden /> <span>{children}</span></li>;
}

/** `peso`: cuánto valen las prácticas en la nota de la materia (%), si cuentan; `abierta`: ya desplegada. */
export function ComoFuncionanLasPracticas({ peso = null, abierta = false, className = "" }: { peso?: number | null; abierta?: boolean; className?: string }) {
  return (
    <details className={`sa-tarjeta sa-detalle ${className}`} open={abierta} data-testid="como-funcionan">
      <summary><Lightbulb aria-hidden /> <span>Cómo funcionan las prácticas</span> <ChevronDown aria-hidden /></summary>
      <ul className="pr-puntos">
        <Punto icono={BookOpen}>Cada lección tiene su práctica, y se abre cuando terminas la lección. La primera vez que la haces ya cuenta.</Punto>
        <Punto icono={RotateCcw}>{`Puedes repetirla cuando quieras: vale tu mejor intento. Con ${PRACTICAS.domina} o más dominas la lección y ganas sus estrellas.`}</Punto>
        <Punto icono={Trophy}>
          <strong>La práctica final es obligatoria.</strong> Se abre al terminar todas las lecciones, mezcla las de toda la materia y empieza por lo que más te cuesta. El examen final la pide, junto con la práctica de cada lección.
        </Punto>
        <Punto icono={Lightbulb}>Si te equivocas, al terminar ves lo que fallaste con la respuesta correcta. Tu tutor te lo vuelve a preguntar para que lo corrijas, y eso también suma a tu nota.</Punto>
        <Punto icono={Flame}>Si te trabas, pide una pista: esa actividad vale la mitad.</Punto>
        {peso != null && peso > 0 && <Punto icono={Percent}>{`Las prácticas valen el ${peso} % de tu nota de la materia.`}</Punto>}
        <Punto icono={Crown}>{`Con la materia aprobada se abre el reto de dominio: sin pistas y en la forma más difícil. Con ${PRACTICAS.retoDomina} o más sumas puntos extra a tu nota.`}</Punto>
        <Punto icono={Trophy}>
          Tus mejores notas suman en la clasificación de la materia y en el{" "}
          <Link href="/academia/cuadro-de-honor?tab=practicas">cuadro de honor de las prácticas</Link>
          .
        </Punto>
      </ul>
    </details>
  );
}
