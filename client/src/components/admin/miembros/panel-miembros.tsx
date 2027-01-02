// Personas → Miembros (24-dic-2026, «que se pueda visualizar súper bien en el teléfono»; 25-dic: más herramientas). Arriba,
// cuántas personas van en cada paso de la academia y los filtros (rol, cuándo vinieron, país, cuenta y a quién toca hablarle);
// debajo, un renglón por cuenta en el teléfono y una tabla en la computadora. Se pueden elegir varias para escribirles
// juntas o descargarlas en Excel. Al tocar a alguien se abre lo que se puede hacer con su cuenta.
import { useMemo, useState } from "react";
import { ArrowDownUp, BellRing, CalendarClock, CheckCheck, CircleUserRound, Download, ListChecks, Loader2, MailPlus, MapPin, Route, Search, Users, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ASPECTO_ETAPA, type PasoPersona } from "@/components/admin/correos/piezas";
import type { CuentaPanel } from "@/components/admin/personas-piezas";
import type { Confirmacion } from "@/components/confirmar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import type { PersonaCorreo } from "@shared/correos";
import { withAccents } from "@shared/labels";
import { ESTADOS_CUENTA, LAPSOS, ORDENES, SIN_FILTROS, SIN_PAIS, elegirCuentas, enLapso, estadoDe, hayFiltros, tocaHablarle, type FiltrosMiembros, type OrdenMiembros, type ResumenMiembros } from "@shared/miembros";
import { CATEGORIAS_ORIGEN, SIN_ORIGEN, esCategoriaFija } from "@shared/miembros-origen";
import { GRUPOS_DE_ROLES, ROLES } from "@shared/roles";
import { diaDeLaSede } from "@shared/visitas";
import { descargarExcel, useResumenMiembros } from "./api-miembros";
import { FiltroLista, type OpcionFiltro } from "./filtros";
import { ListaTelefono } from "./lista-telefono";
import { TablaMiembros } from "./tabla-miembros";

const DE_A = 40;
const NADIE: ReadonlySet<number> = new Set();
const SIN_DATOS: ResumenMiembros = {};
export const cuentas = (n: number) => `${n} ${n === 1 ? "cuenta" : "cuentas"}`;
const personasEn = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;

/** Por dónde se abre la ventana de una persona. */
export type ParteDeVentana = "seguimiento" | "actividad";
/** Lo que se puede hacer con una cuenta desde el panel. */
export type AccionesCuenta = {
  /** Abre su ventana; con «seguimiento», en sus notas; con «actividad», en cuándo viene y cuánto tiempo está. */
  ver: (id: number, parte?: ParteDeVentana) => void;
  /** Abre los correos listos para esas personas. */
  escribir: (ids: readonly number[]) => void;
  /** Abre la ventana para mandarle un mensaje directo, sea o no su amiga. */
  escribirle: (u: Pick<CuentaPanel, "id" | "username" | "displayName" | "avatarUrl">) => void;
  cambiarRol: (id: number, rol: string) => void;
  guardarInfo: (id: number, info: { cargo: string | null; country: string | null }) => void;
  /** Activa o desactiva la cuenta. */
  alternar: (id: number) => void;
  eliminar: (id: number, despues?: () => void) => void;
  confirmar: (c: Confirmacion) => void;
  alternando: boolean;
  eliminando: boolean;
};

export function PanelMiembros({ todas, cargando, yo, personas, filtros: f, alFiltrar, acciones }: {
  todas: readonly CuentaPanel[];
  cargando: boolean;
  /** La cuenta de quien mira: no se puede desactivar ni borrar a sí misma. */
  yo?: number;
  /** Por dónde va cada persona en la academia. */
  personas: ReadonlyMap<number, PersonaCorreo>;
  filtros: FiltrosMiembros;
  alFiltrar: (f: FiltrosMiembros) => void;
  acciones: AccionesCuenta;
}) {
  const telefono = useIsMobile();
  const { toast } = useToast();
  const { data: resumen = SIN_DATOS } = useResumenMiembros();
  // en el teléfono se elige después de tocar «Elegir»; en la computadora las casillas están siempre
  const [marcadas, setMarcadas] = useState<ReadonlySet<number> | null>(null);
  const [cuantas, setCuantas] = useState(DE_A);
  const [bajando, setBajando] = useState(false);
  const elegidas = marcadas ?? NADIE;

  const cambiar = (c: Partial<FiltrosMiembros>) => {
    alFiltrar({ ...f, ...c });
    setCuantas(DE_A);
  };
  const cumplePaso = (id: number) => {
    const p = personas.get(id);
    return !!p && !p.administra && (f.paso === "sin-verificar" ? !p.verificada && !!p.correo : p.etapa === f.paso);
  };
  const visibles = useMemo(() => elegirCuentas(todas, f, resumen, cumplePaso), [todas, f, resumen, personas]);

  const opciones = useMemo(() => {
    const hoy = diaDeLaSede();
    const contar = (de: (u: CuentaPanel) => string) => {
      const m = new Map<string, number>();
      for (const u of todas) m.set(de(u), (m.get(de(u)) ?? 0) + 1);
      return m;
    };
    const roles = contar((u) => u.role);
    const paises = contar((u) => u.country || SIN_PAIS);
    const estados = contar(estadoDe);
    const llegaron = contar((u) => resumen[u.id]?.origen?.categoria ?? SIN_ORIGEN);
    const quedan = (o: OpcionFiltro) => !!o.n;
    return {
      roles: GRUPOS_DE_ROLES.flatMap((g) => g.roles.map((r): OpcionFiltro => ({ id: r.id, texto: ROLES[r.id], n: roles.get(r.id) }))).filter(quedan),
      paises: [...paises].map(([id, n]): OpcionFiltro => ({ id, texto: id === SIN_PAIS ? "Sin país anotado" : withAccents(id), n })).sort((a, b) => Number(a.id === SIN_PAIS) - Number(b.id === SIN_PAIS) || a.texto.localeCompare(b.texto, "es")),
      estados: ESTADOS_CUENTA.map((e): OpcionFiltro => ({ ...e, n: estados.get(e.id) })).filter(quedan),
      // cómo llegaron: las categorías fijas, las que escribió la Administración y, al final, las que nadie anotó
      origenes: [
        ...CATEGORIAS_ORIGEN.map((c): OpcionFiltro => ({ id: c.id, texto: c.texto, n: llegaron.get(c.id) })),
        ...[...llegaron.keys()].filter((k) => k !== SIN_ORIGEN && !esCategoriaFija(k)).sort((a, b) => a.localeCompare(b, "es")).map((k): OpcionFiltro => ({ id: k, texto: k, n: llegaron.get(k) })),
        { id: SIN_ORIGEN, texto: "Sin anotar", n: llegaron.get(SIN_ORIGEN) },
      ].filter(quedan),
      lapsos: LAPSOS.map((l): OpcionFiltro => ({ ...l, n: todas.filter((u) => enLapso(resumen[u.id]?.ultima, l.id)).length })),
      hablarles: todas.filter((u) => tocaHablarle(resumen[u.id], hoy)).length,
    };
  }, [todas, resumen]);
  const gente = [...personas.values()].filter((p) => !p.administra);
  const pasos = (Object.keys(ASPECTO_ETAPA) as PasoPersona[])
    .map((id) => ({ id, n: gente.filter((p) => (id === "sin-verificar" ? !p.verificada && !!p.correo : p.etapa === id)).length }))
    .filter((x) => x.n > 0 || x.id === f.paso);
  const enRevision = todas.filter((u) => estadoDe(u) === "revision").length;
  const apagadas = todas.filter((u) => !u.isActive).length;
  const filtra = hayFiltros(f);

  const alMarcar = (id: number) =>
    setMarcadas((antes) => {
      const nuevas = new Set(antes);
      if (!nuevas.delete(id)) nuevas.add(id);
      return nuevas;
    });
  const todasMarcadas = visibles.length > 0 && visibles.every((u) => elegidas.has(u.id));
  const alMarcarTodas = () => {
    const nuevas = new Set(elegidas);
    for (const u of visibles) if (todasMarcadas) nuevas.delete(u.id); else nuevas.add(u.id);
    setMarcadas(nuevas);
  };
  const bajar = async (ids: number[]) => {
    setBajando(true);
    try {
      await descargarExcel(ids);
      toast({ title: "Lista descargada", description: `Un libro de Excel con ${personasEn(ids.length)}: nombre, correo, teléfono, país, rol y cuándo vino.` });
    } catch (e: any) {
      toast({ title: "No se pudo descargar", description: e.message, variant: "destructive" });
    } finally {
      setBajando(false);
    }
  };
  // en el orden en que se ven, y al final las elegidas que el filtro de ahora no muestra
  const enOrden = () => [...visibles.filter((u) => elegidas.has(u.id)).map((u) => u.id), ...[...elegidas].filter((id) => !visibles.some((u) => u.id === id))];

  const lista = { cuentas: visibles.slice(0, cuantas), yo, personas, resumen, elegidas, alMarcar, acciones };
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Miembros del ministerio" data-testid="panel-miembros">
      <header className="ps-parte">
        <i aria-hidden="true"><Users /></i>
        <div>
          <h2>Miembros</h2>
          <p>{cargando ? "Cargando…" : [cuentas(todas.length), enRevision && !telefono ? `${enRevision} en revisión` : "", apagadas ? `${apagadas} ${apagadas === 1 ? "desactivada" : "desactivadas"}` : ""].filter(Boolean).join(" · ")}</p>
        </div>
        {telefono && <button type="button" className="ps-suave px-3!" aria-pressed={marcadas !== null} onClick={() => setMarcadas(marcadas ? null : new Set())} data-testid="miembros-elegir"><ListChecks aria-hidden="true" /> {marcadas ? "Listo" : "Elegir"}</button>}
        <button type="button" className="ps-suave px-3!" disabled={bajando || !visibles.length} onClick={() => void bajar(visibles.map((u) => u.id))} aria-label={`Descargar en Excel ${visibles.length === 1 ? "la cuenta que ves" : `las ${visibles.length} cuentas que ves`}`} title="Descargar en Excel las que ves" data-testid="miembros-excel">
          {bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}{telefono ? "" : " Descargar en Excel"}
        </button>
      </header>

      {pasos.length > 0 && (
        <div className="pa-tablero" role="group" aria-label="Ver según su paso en la academia" data-testid="miembros-pasos">
          {pasos.map(({ id, n }) => {
            const { s, icono: Icono, corto } = ASPECTO_ETAPA[id];
            return (
              <button key={id} type="button" className="pa-teja" data-s={s} aria-pressed={f.paso === id} onClick={() => cambiar({ paso: f.paso === id ? "" : id })} data-testid={`paso-${id}`}>
                <i aria-hidden="true"><Icono className="h-[18px] w-[18px]" /></i>
                <b>{n}</b>
                <span>{corto}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mi-buscar">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input value={f.texto} onChange={(e) => cambiar({ texto: e.target.value })} placeholder="Nombre, correo, teléfono, cargo o país" aria-label="Buscar entre los miembros" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="input-search-users" />
        </div>
        <div className="mi-filtros" role="group" aria-label="Filtros">
          {(opciones.hablarles > 0 || f.hablarles) && (
            <button type="button" className="mi-filtro" data-puesto={f.hablarles ? "" : undefined} aria-pressed={f.hablarles} onClick={() => cambiar({ hablarles: !f.hablarles })} data-testid="filtro-hablarles"><BellRing aria-hidden="true" />{`Toca hablarles (${opciones.hablarles})`}</button>
          )}
          <FiltroLista icono={ArrowDownUp} nombre={ORDENES.find((o) => o.id === f.orden)!.corto} siempre valor={f.orden} opciones={ORDENES} alElegir={(v) => cambiar({ orden: v as OrdenMiembros })} testId="filtro-orden" />
          <FiltroLista icono={CalendarClock} nombre="Cuándo vinieron" vacio="Vinieron o no, todas" valor={f.lapso} opciones={opciones.lapsos} alElegir={(v) => cambiar({ lapso: v as FiltrosMiembros["lapso"] })} testId="filtro-lapso" />
          <FiltroLista icono={CircleUserRound} nombre="Rol" vacio="Todos los roles" valor={f.rol} opciones={opciones.roles} alElegir={(rol) => cambiar({ rol })} testId="filtro-rol" />
          <FiltroLista icono={MapPin} nombre="País" vacio="Todos los países" valor={f.pais} opciones={opciones.paises} alElegir={(pais) => cambiar({ pais })} testId="filtro-pais" />
          <FiltroLista icono={Route} nombre="Cómo llegó" vacio="Anotadas o no, todas" valor={f.origen} opciones={opciones.origenes} alElegir={(origen) => cambiar({ origen })} testId="filtro-origen" />
          {opciones.estados.length > 1 && <FiltroLista icono={CheckCheck} nombre="Cuenta" vacio="Activas o no, todas" valor={f.estado} opciones={opciones.estados} alElegir={(v) => cambiar({ estado: v as FiltrosMiembros["estado"] })} testId="filtro-estado" />}
        </div>
      </div>

      {filtra && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold" role="status" data-testid="miembros-cuantos">{`${visibles.length} de ${cuentas(todas.length)}`}</p>
          <button type="button" className="inline-flex h-10 items-center gap-1 text-sm font-medium underline" onClick={() => cambiar({ ...SIN_FILTROS, orden: f.orden })} data-testid="miembros-limpiar"><X className="h-4 w-4" aria-hidden="true" /> Ver a todos</button>
        </div>
      )}

      {cargando ? (
        <div className="space-y-2" role="status" aria-label="Cargando a los miembros">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-[62px] animate-pulse rounded-[18px] bg-[var(--ac-sup-2)] motion-reduce:animate-none" />)}</div>
      ) : !visibles.length ? (
        <p className="ps-tarjeta text-center text-sm text-[var(--ac-texto-2)]" data-testid="miembros-nadie">{filtra ? "Ninguna cuenta coincide con lo que buscas." : "Todavía no hay cuentas."}</p>
      ) : telefono ? (
        <ListaTelefono {...lista} eligiendo={marcadas !== null} />
      ) : (
        <TablaMiembros {...lista} orden={f.orden} alOrdenar={(orden) => cambiar({ orden })} todasMarcadas={todasMarcadas} alMarcarTodas={alMarcarTodas} />
      )}
      {!cargando && visibles.length > cuantas && (
        <button type="button" className="ps-suave h-12! w-full" onClick={() => setCuantas((n) => n + DE_A)} data-testid="miembros-mas">{`Ver ${Math.min(DE_A, visibles.length - cuantas)} más (quedan ${visibles.length - cuantas})`}</button>
      )}

      {(telefono ? marcadas !== null : elegidas.size > 0) && (
        <div className="mi-barra" role="region" aria-label="Las personas elegidas" data-testid="miembros-barra">
          <p role="status">
            <b>{elegidas.size === 0 ? "Toca a cada persona" : elegidas.size === 1 ? "1 elegida" : `${elegidas.size} elegidas`}</b>
            {!todasMarcadas && visibles.length > 0 && <button type="button" onClick={alMarcarTodas} data-testid="barra-todas">{`Elegir ${visibles.length === 1 ? "la que ves" : `las ${visibles.length} que ves`}`}</button>}
          </p>
          <button type="button" className="mi-quitar" onClick={() => setMarcadas(null)} aria-label="Dejar de elegir" data-testid="barra-quitar"><X aria-hidden="true" /></button>
          <button type="button" className="ps-boton" disabled={!elegidas.size} onClick={() => acciones.escribir(enOrden())} data-testid="barra-escribir"><MailPlus aria-hidden="true" /> Escribirles</button>
          <button type="button" className="ps-suave" disabled={!elegidas.size || bajando} onClick={() => void bajar(enOrden())} data-testid="barra-excel">{bajando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />} Excel</button>
        </div>
      )}
    </section>
  );
}
