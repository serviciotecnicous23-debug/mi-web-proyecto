// El inicio del panel de administración (25-dic-2026, pedido de Luis: «lo veo ahora como más vacío… agregar más cosas y más
// herramientas»). De arriba abajo: el saludo con lo que pasó y el buscador; lo que te toca; las herramientas de un toque;
// quién entró hoy y cuánto tiempo ha estado; cómo va el ministerio, con su periodo y su gráfico; lo último que pasó y lo que viene; el camino de cada persona;
// cuándo participan, qué visitan y de dónde son; y cómo está la web. En la computadora va en dos columnas.
import { useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BarChart3, BellRing, CalendarPlus, GraduationCap, HandCoins, Loader2, MailPlus, Megaphone, Plus, Radio, type LucideIcon } from "lucide-react";
import { fraseDelResumen, type Hecho, type Periodo } from "@shared/admin-resumen";
import { QuienEntroHoy } from "@/components/admin/actividad/quien-entro-hoy";
import { Camino } from "@/components/admin/correos/camino";
import { useCorreos } from "@/components/admin/correos/api-correos";
import { useInicioAdmin, useResumenGeneral } from "./api-inicio";
import type { ClaseResultado } from "@/lib/buscar-panel";
import { BuscadorPanel, type Encontrable } from "./buscador";
import { ComoVa } from "./cifras";
import { CuandoParticipan, DeDondeSon, EstadoDeLaWeb, QueVisitan } from "./mapas";
import { LoQueViene, UltimosHechos } from "./movimiento";
import "./inicio.css";

export type Accion = "evento" | "curso" | "anuncio" | "en-vivo" | "correos" | "avisar" | "finanzas" | "reportes";
const HERRAMIENTAS: { id: Accion; texto: string; icono: LucideIcon; para: string }[] = [
  { id: "evento", texto: "Crear evento", icono: CalendarPlus, para: "Un culto, una vigilia o un congreso" },
  { id: "curso", texto: "Crear curso", icono: Plus, para: "Con su maestro y sus cupos" },
  { id: "correos", texto: "Escribir correos", icono: MailPlus, para: "A quien se quedó en un paso" },
  { id: "avisar", texto: "Mandar aviso", icono: BellRing, para: "A la campana y al teléfono" },
  { id: "anuncio", texto: "Poner un anuncio", icono: Megaphone, para: "El que se ve en la portada" },
  { id: "en-vivo", texto: "Salir en vivo", icono: Radio, para: "La transmisión de la web" },
  { id: "finanzas", texto: "Ofrendas", icono: HandCoins, para: "Diezmos, ofrendas y gastos" },
  { id: "reportes", texto: "Reportes", icono: BarChart3, para: "Para ver o descargar" },
];

export function InicioGeneral({ nombre, pendientes, cosas, academia, tareas, alHacer, alAbrir, alAbrirHecho, alVerActividad }: {
  nombre: string;
  /** Cuántas cosas esperan (para el saludo). */
  pendientes: number;
  cosas: Encontrable[];
  /** La entrada a la Administración de la academia. */
  academia: ReactNode;
  /** «Lo que te toca», que arma el panel. */
  tareas: ReactNode;
  alHacer: (a: Accion) => void;
  /** Lo que se eligió en el buscador. */
  alAbrir: (clase: ClaseResultado, id: string) => void;
  alAbrirHecho: (h: Hecho) => void;
  /** La actividad de una persona o, sin decir de quién, la de todas. */
  alVerActividad: (id?: number) => void;
}) {
  const [periodo, setPeriodo] = useState<Periodo>(30);
  const resumen = useResumenGeneral(periodo);
  // el saludo cuenta siempre la última semana, aunque en las cifras se mire otro periodo
  const semana = useResumenGeneral(7);
  const inicio = useInicioAdmin();
  const correos = useCorreos();
  const cliente = useQueryClient();
  const [actualizando, setActualizando] = useState(false);
  const actualizar = async () => {
    setActualizando(true);
    await Promise.all([
      fetch(`/api/admin/resumen?dias=${periodo}&fresco=1`, { credentials: "include" }).catch(() => null),
      fetch("/api/admin/inicio?fresco=1", { credentials: "include" }).catch(() => null),
    ]);
    await cliente.invalidateQueries({ queryKey: ["admin"] });
    setActualizando(false);
  };
  const ahora = useMemo(() => new Date(), []);
  const h = ahora.getHours();
  const saludo = h >= 5 && h < 12 ? "Buenos días" : h >= 12 && h < 19 ? "Buenas tardes" : "Buenas noches";
  const r = resumen.data;
  const d = inicio.data;
  return (
    <div className="ig space-y-5 sm:space-y-6" data-testid="inicio-general">
      <header className="ig-saludo">
        <p>{ahora.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h2>{saludo}{nombre ? `, ${nombre}` : ""}</h2>
        <p data-frase="" data-testid="inicio-frase">
          {semana.data ? fraseDelResumen(semana.data) : semana.isError ? "" : "Mirando cómo va todo…"}
          {pendientes > 0 ? ` ${pendientes === 1 ? "Hay 1 cosa esperándote" : `Hay ${pendientes} cosas esperándote`}.` : semana.data ? " No hay nada esperándote." : ""}
        </p>
        <BuscadorPanel cosas={cosas} alAbrir={alAbrir} />
      </header>

      {academia}

      <div className="ig-dos">
        {tareas}
        <section className="space-y-2" aria-label="Herramientas" data-testid="herramientas">
          <h2 className="ig-h2">Herramientas</h2>
          <div className="ig-herramientas">
            {HERRAMIENTAS.map(({ id, texto, icono: Icono, para }) => (
              <button key={id} type="button" onClick={() => alHacer(id)} title={para} data-testid={`herramienta-${id}`}>
                <i aria-hidden="true"><Icono /></i>
                <span><b>{texto}</b><small>{para}</small></span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <QuienEntroHoy alVer={alVerActividad} alVerTodo={() => alVerActividad()} />

      {r ? (
        <ComoVa r={r} periodo={periodo} alCambiar={setPeriodo} actualizando={resumen.isPlaceholderData} />
      ) : resumen.isError ? (
        <section className="ps-tarjeta text-center" role="alert">
          <p className="text-sm text-muted-foreground">{resumen.error.message}</p>
          <button type="button" className="ps-suave mt-3 h-11!" onClick={() => void resumen.refetch()}>Probar otra vez</button>
        </section>
      ) : (
        <div className="flex justify-center py-14"><Loader2 className="h-7 w-7 animate-spin text-muted-foreground" aria-label="Cargando las cifras" /></div>
      )}

      <div className="ig-dos">
        {d && <UltimosHechos hechos={d.hechos} alAbrir={alAbrirHecho} />}
        <div className="space-y-4">
          {d && <LoQueViene agenda={d.agenda} alCrear={() => alHacer("evento")} />}
          {correos.data && <Camino personas={correos.data.personas} alEscribirles={() => alHacer("correos")} />}
        </div>
      </div>

      <div className="ig-tres">
        {r && <CuandoParticipan r={r} />}
        {r && <QueVisitan r={r} />}
        {d && <DeDondeSon d={d} />}
      </div>

      {d && <EstadoDeLaWeb e={d.estado} alActualizar={() => void actualizar()} actualizando={actualizando} />}
    </div>
  );
}
