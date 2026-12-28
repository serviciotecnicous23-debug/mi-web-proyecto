// Lo que comparten las pantallas del cuaderno (28-dic-2026): la nota a pantalla completa en el teléfono, los botones para elegir qué
// se ve, los cinco colores y el nivel de una materia. Los estilos, en cuaderno.css.
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, PenLine } from "lucide-react";
import { COLORES, type ColorCuaderno, type ResaltadoLeccion } from "@shared/cuaderno";
import { useLoQueSeVe, useVentanaEntera } from "@/components/academia/ventana-entera";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import "@/components/academia/salon/salon.css";
import "./cuaderno.css";

export type Modo = "academia" | "biblioteca";

/** Las clases de lo que va fuera de la página (en el body): sin ellas no llegan los colores de donde está el cuaderno. */
export const deLaPagina = (modo: Modo) => `cu ${modo === "academia" ? "sa" : "pa pa-sitio"}`;

/** ¿La nota va a pantalla completa? (También con el teléfono acostado.) Se decide al abrirla: si después se gira, no se vuelve a armar lo que se escribe. */
export const enTelefono = () => typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 767.98px), (max-height: 500px) and (pointer: coarse)").matches;

/** Al pasar con el tabulador de lo último de la ventana, sigue lo primero (y al revés): la página de atrás está tapada. */
function darLaVuelta(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== "Tab" || e.defaultPrevented) return;
  const hay = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href],button:not(:disabled),input,textarea,[tabindex='0']")].filter((x) => x.getClientRects().length && !x.closest("[inert]"));
  const [primero, ultimo] = [hay[0], hay[hay.length - 1]];
  const de = document.activeElement;
  if (!primero || !(e.shiftKey ? de === primero || de === e.currentTarget : de === ultimo)) return;
  e.preventDefault();
  (e.shiftKey ? ultimo : primero).focus();
}

/** Toda la pantalla del teléfono. La cierran su botón y el de atrás. Con el teclado abierto ocupa solo lo que se ve. */
export function HojaEntera({ modo, nombre, alCerrar, children }: { modo: Modo; nombre: string; alCerrar: () => void; children: (cerrar: () => void) => React.ReactNode }) {
  const ventana = useVentanaEntera();
  const cerrarYa = useCerrarConAtras(alCerrar);
  const caja = useLoQueSeVe();
  // (al abrirse el teclado, el renglón donde se escribe sigue a la vista)
  useEffect(() => {
    const a = document.activeElement;
    if (caja && a && ventana.current?.contains(a)) a.scrollIntoView({ block: "nearest" });
  }, [caja?.height]);
  /** Un enlace de la nota (su lección, un versículo): la página nueva toma el lugar de esta ventana, y «atrás» vuelve al cuaderno. */
  const alEnlace = (e: React.MouseEvent) => {
    const a = (e.target as Element).closest("a[href^='/']");
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cerrarYa(() => {
      alCerrar();
      irDesdeCapa(a.getAttribute("href")!);
    });
  };
  return createPortal(
    <div
      ref={ventana}
      onClickCapture={alEnlace}
      // (lo que está abierto encima ya usó esa tecla para cerrarse)
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) cerrarYa();
        darLaVuelta(e);
      }}
      tabIndex={-1} role="dialog" aria-modal="true" aria-label={nombre} className={`${deLaPagina(modo)} cu-hoja`} style={caja} data-testid="cuaderno-hoja">
      {children(() => cerrarYa())}
    </div>,
    document.body,
  );
}

/** Para elegir qué se ve. */
export function Segmentos<V extends string>({ opciones, valor, alElegir, nombre, testId }: {
  opciones: readonly (readonly [V, string, number?])[]; valor: V; alElegir: (v: V) => void; nombre: string; testId?: string;
}) {
  return (
    <div className="cu-segmentos" role="group" aria-label={nombre}>
      {opciones.map(([v, texto, cuantos]) => (
        <button key={v} type="button" aria-pressed={valor === v} onClick={() => alElegir(v)} data-testid={testId && `${testId}-${v}`}>
          <span>{texto}</span>{!!cuantos && <small>{cuantos}</small>}
        </button>
      ))}
    </div>
  );
}

/** El nombre de cada color, entero: así se traduce (y «Rosa» sola sería también el nombre de una persona). */
const NOMBRE_COLOR: Record<ColorCuaderno, string> = {
  amarillo: "Color amarillo", verde: "Color verde", azul: "Color azul", rosa: "Color rosa", naranja: "Color naranja",
};
/** Los cinco colores, para tocar con el dedo. `valor`: el que tiene ahora (si ya tiene uno). */
export function Colores({ valor, alElegir, nombre, testId }: { valor?: string | null; alElegir: (c: ColorCuaderno) => void; nombre: string; testId?: string }) {
  return (
    <div className="cu-colores" role="group" aria-label={nombre}>
      {COLORES.map((c) => (
        <button key={c} type="button" data-color={c} aria-pressed={valor === undefined ? undefined : valor === c} aria-label={NOMBRE_COLOR[c]} onClick={() => alElegir(c)} data-testid={testId && `${testId}-${c}`}>
          {valor === c && <Check aria-hidden strokeWidth={3} />}
        </button>
      ))}
    </div>
  );
}

/** Un resaltado en una lista: su texto y lo que la persona entendió. Se toca y abre su ventana (resaltado.tsx). */
export function Marcado({ r, alTocar }: { r: ResaltadoLeccion; alTocar: () => void }) {
  return (
    <button type="button" className="cu-marcado" data-color={r.color} onClick={alTocar} aria-haspopup="dialog" data-testid="cuaderno-marcado">
      <span data-no-traducir>{r.texto}</span>
      {r.nota && <em><PenLine aria-hidden /> <span data-no-traducir>{r.nota}</span></em>}
    </button>
  );
}

/** El nivel de una materia por su clave («n1-salvacion» → 1); 0 si es de una especialidad y nada si no es de ninguna materia. */
export const nivelDe = (materiaId: string | null | undefined) => (materiaId ? Number(/^n([1-5])-/.exec(materiaId)?.[1] ?? 0) : undefined);
