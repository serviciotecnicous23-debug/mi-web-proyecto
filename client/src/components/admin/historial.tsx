// Sitio → Historial (25-dic-2026): lo que la Administración hizo en la web, quién y cuándo, por días. Se anota solo
// (server/historial.ts). Se puede ver por tema, por persona o buscar un nombre; tocar un nombre abre su cuenta.
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { BookOpen, ChevronDown, CircleUserRound, Globe, GraduationCap, HandCoins, History, Loader2, MessageSquare, Radio, Search, UserCog, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { GRUPOS_HISTORIAL, PERSONA, type GrupoHistorial, type LineaHistorial } from "@shared/historial";
import { FiltroLista } from "./miembros/filtros";
import { useHistorial } from "./miembros/api-miembros";
import "./personas-piezas";

const ICONO: Record<GrupoHistorial, LucideIcon> = { cuentas: UserCog, cursos: GraduationCap, comunidad: MessageSquare, sitio: Globe, radio: Radio, finanzas: HandCoins, academia: BookOpen };
const hora = new Intl.DateTimeFormat("es", { hour: "numeric", minute: "2-digit" });

/** «Hoy», «Ayer» o «martes 15 de diciembre». */
function dia(iso: string, ahora = new Date()): string {
  const f = new Date(iso);
  const hace = Math.round((new Date(ahora.toDateString()).getTime() - new Date(f.toDateString()).getTime()) / 86_400_000);
  if (hace <= 0) return "Hoy";
  return hace === 1 ? "Ayer" : f.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", ...(f.getFullYear() === ahora.getFullYear() ? {} : { year: "numeric" }) });
}

export function HistorialAdmin({ yo, academia, alVer }: { yo?: number; /** Quien administra la academia ve también sus decisiones. */ academia: boolean; /** Abre la cuenta de una persona. */ alVer: (id: number) => void }) {
  const [grupo, setGrupo] = useState<GrupoHistorial | "">("");
  const [quien, setQuien] = useState("");
  const [texto, setTexto] = useState("");
  const busca = useDeferredValue(texto.trim());
  const h = useHistorial({ grupo, quien, texto: busca });
  // quiénes salen en el historial, sin que el filtro de ahora los esconda
  const todos = useHistorial({ grupo: "", quien: "", texto: "" });
  const quienes = todos.data?.pages[0]?.quienes ?? [];
  const lineas = useMemo(() => h.data?.pages.flatMap((p) => p.lineas) ?? [], [h.data]);
  const dias = useMemo(() => {
    const m = new Map<string, LineaHistorial[]>();
    for (const l of lineas) m.set(dia(l.cuando), [...(m.get(dia(l.cuando)) ?? []), l]);
    return [...m];
  }, [lineas]);
  const filtra = !!(grupo || quien || texto.trim());
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Historial de la Administración" data-testid="historial-admin">
      <header className="ps-parte">
        <i aria-hidden="true"><History /></i>
        <div>
          <h2>Historial</h2>
          <p>Lo que hace la Administración en la web</p>
        </div>
      </header>

      <div className="mi-buscar">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar un nombre, un curso, un evento…" aria-label="Buscar en el historial" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="historial-buscar" />
        </div>
        <div className="mi-filtros" role="group" aria-label="Qué ver">
          {quienes.length > 1 && <FiltroLista icono={CircleUserRound} nombre="Quién" vacio="Todos" valor={quien} opciones={quienes.map((q) => ({ id: String(q.id), texto: q.id === yo ? "Tú" : q.nombre, n: q.veces }))} alElegir={setQuien} testId="historial-quien" />}
          {GRUPOS_HISTORIAL.filter((g) => g.id !== "academia" || academia).map((g) => {
            const Icono = ICONO[g.id];
            return <button key={g.id} type="button" className="mi-filtro" data-puesto={grupo === g.id ? "" : undefined} aria-pressed={grupo === g.id} onClick={() => setGrupo(grupo === g.id ? "" : g.id)} data-testid={`historial-${g.id}`}><Icono aria-hidden="true" />{g.texto}</button>;
          })}
        </div>
      </div>

      {h.error ? (
        <div className="ps-tarjeta text-center" role="alert">
          <p className="text-sm text-muted-foreground">{h.error.message}</p>
          <button type="button" className="ps-suave mt-3 h-11!" onClick={() => void h.refetch()}>Probar otra vez</button>
        </div>
      ) : h.isLoading ? (
        <div className="space-y-2" role="status" aria-label="Cargando el historial">{[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-[18px] bg-[var(--ac-sup-2)] motion-reduce:animate-none" />)}</div>
      ) : !lineas.length ? (
        <p className="ps-tarjeta text-sm text-[var(--ac-texto-2)]" data-testid="historial-vacio">{filtra ? "No hay nada anotado con eso." : "Todavía no hay nada anotado. Desde ahora, cada cambio que haga la Administración queda aquí: aprobar una cuenta, crear un evento, cambiar un texto…"}</p>
      ) : (
        <div className="space-y-4" aria-busy={h.isFetching}>
          {dias.map(([nombre, suyas]) => (
            <section key={nombre} aria-label={nombre}>
              <h3 className="mi-dia">{nombre}</h3>
              <ol className="mi-historial">
                {suyas.map((l) => <Linea key={l.id} l={l} yo={yo} alVer={alVer} />)}
              </ol>
            </section>
          ))}
        </div>
      )}
      {h.hasNextPage && (
        <button type="button" className="ps-suave h-12! w-full" disabled={h.isFetchingNextPage} onClick={() => void h.fetchNextPage()} data-testid="historial-mas">
          {h.isFetchingNextPage ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ChevronDown aria-hidden="true" />} Ver lo de antes
        </button>
      )}
    </section>
  );
}

function Linea({ l, yo, alVer }: { l: LineaHistorial; yo?: number; alVer: (id: number) => void }) {
  const Icono = ICONO[l.grupo];
  const { persona } = l;
  let texto: ReactNode = l.texto;
  if (persona) {
    const [antes, despues = ""] = l.texto.split(PERSONA);
    texto = <>{antes}<button type="button" onClick={() => alVer(persona.id)}>{persona.nombre}</button>{despues}</>;
  }
  return (
    <li data-testid={`historial-linea-${l.id}`}>
      <i aria-hidden="true"><Icono /></i>
      <div>
        <p>{texto}</p>
        {l.motivo && <p data-motivo="">{`Motivo: ${l.motivo}`}</p>}
        <small>{`${l.quien ? (l.quien.id === yo ? "Tú" : l.quien.nombre) : "Alguien que ya no tiene cuenta"} · `}<time dateTime={l.cuando} title={new Date(l.cuando).toLocaleString("es")}>{hora.format(new Date(l.cuando))}</time></small>
      </div>
    </li>
  );
}
