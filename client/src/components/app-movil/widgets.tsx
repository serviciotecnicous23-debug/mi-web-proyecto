// Los widgets de la aplicación de Android (docs/widgets-de-la-aplicacion.md): se agregan a la pantalla de inicio con un toque, y el
// teléfono pregunta antes de poner cada uno. Solo sale en la aplicación que los trae (1.2.0 o más).
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, CalendarDays, Check, GraduationCap, LayoutGrid, Radio, type LucideIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { pedirWidgets, tieneWidgets } from "@/lib/en-la-app";
import type { WidgetDeLaApp } from "@shared/app-widgets";

/** Los nombres y lo que hace cada uno, como los dice la lista del teléfono (app-movil/android/…/res/values/widgets.xml). */
const WIDGETS: { cual: WidgetDeLaApp; icono: LucideIcon; nombre: string; texto: string }[] = [
  { cual: "radio", icono: Radio, nombre: "Radio Avivando el Fuego", texto: "Escucha la radio con un toque y mira qué está sonando." },
  { cual: "academia", icono: GraduationCap, nombre: "Mi academia", texto: "Tu próxima lección, lo que llevas de la materia y tu racha." },
  { cual: "versiculo", icono: BookOpen, nombre: "Versículo del día", texto: "Un versículo de la Biblia para cada día." },
  { cual: "viene", icono: CalendarDays, nombre: "Lo que viene", texto: "Los próximos eventos, la oración y los programas en vivo." },
  { cual: "accesos", icono: LayoutGrid, nombre: "Accesos directos", texto: "La Biblia, la academia, la radio, la oración y los juegos, a un toque." },
];

type Puestos = { puede: boolean; puestos: Partial<Record<WidgetDeLaApp, number>> };

export function ParaTuPantalla() {
  const { toast } = useToast();
  const [hay, setHay] = useState<Puestos>();
  const seccion = useRef<HTMLElement>(null);
  const turno = useRef(0);
  const mirar = useCallback(async () => {
    const x = await pedirWidgets<Puestos>("puestos").catch(() => undefined);
    if (x) setHay(x);
    return x;
  }, []);
  useEffect(() => {
    if (!tieneWidgets()) return;
    void mirar().then(() => window.location.hash === "#pantalla" && seccion.current?.scrollIntoView({ block: "start" }));
    const alVolver = () => void (document.hidden || mirar());
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      turno.current++;
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [mirar]);
  if (!tieneWidgets()) return null;

  const agregar = async (cual: WidgetDeLaApp) => {
    const mio = ++turno.current;
    const antes = hay?.puestos[cual] ?? 0;
    const { pedido } = await pedirWidgets<{ pedido: boolean }>("anadir", { cual }).catch(() => ({ pedido: false }));
    if (!pedido) return setHay((x) => x && { ...x, puede: false }); // esta pantalla de inicio no lo permite: se explica a mano
    // la persona contesta en una ventana del teléfono: se mira un rato si ya lo puso
    for (let i = 0; i < 20 && mio === turno.current; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      if (((await mirar())?.puestos[cual] ?? 0) <= antes) continue;
      if (mio === turno.current) toast({ title: "Ya está en tu pantalla de inicio" });
      return;
    }
  };

  return (
    <section ref={seccion} className="ap-tarjeta" aria-labelledby="ap-widgets" data-testid="app-widgets">
      <p className="ap-sello"><LayoutGrid aria-hidden="true" /> <span>Widgets</span></p>
      <h2 id="ap-widgets">Para tu pantalla de inicio</h2>
      <p>{hay && !hay.puede ? "Mantén el dedo en un lugar vacío de tu pantalla de inicio, toca «Widgets» y busca «Avivando el Fuego»." : "Toca «Agregar» y confirma. Quedan en tu pantalla y se ponen al día solos."}</p>
      <ul className="ap-widgets">
        {WIDGETS.map(({ cual, icono: Icono, nombre, texto }) => (
          <li key={cual}>
            <i data-cual={cual} aria-hidden="true"><Icono /></i>
            <div>
              <b id={`ap-w-${cual}`}>{nombre}</b>
              <small>{texto}</small>
              {!!hay?.puestos[cual] && <em data-testid={`widget-puesto-${cual}`}><Check aria-hidden="true" /> <span>Ya lo tienes</span></em>}
            </div>
            {hay?.puede && <button type="button" className="ap-suave" aria-describedby={`ap-w-${cual}`} onClick={() => void agregar(cual)} data-testid={`widget-agregar-${cual}`}>Agregar</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
