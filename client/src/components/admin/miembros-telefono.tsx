// Los miembros del ministerio en el teléfono (Personas → Miembros; 24-dic-2026, pedido de Luis: «que no se vean más grandes
// y de poco, sino que se pueda visualizar súper bien en el teléfono»). Arriba, cuántas personas van en cada parte del
// camino de la academia (tocar una muestra solo a esas); debajo, un renglón por cuenta con su foto, su rol y por dónde va.
// Al tocar el renglón se abre lo que se puede hacer con ella: verla completa, escribirle, desactivarla, borrarla, cambiar su
// rol o anotar su cargo y su país. En la computadora sigue la tabla de pages/admin.tsx, con las mismas acciones.
import { useState } from "react";
import { AtSign, CheckCircle2, ChevronDown, Clock, Eye, Mail, Pencil, Phone, Save, Search, Trash2, Users, X, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AprobarCuenta } from "@/components/admin/aprobar-cuenta";
import { ASPECTO_ETAPA, type PasoPersona } from "@/components/admin/correos/piezas";
import { FotoDeCuenta, RolDe, type CuentaPanel } from "@/components/admin/personas-piezas";
import { SelectorDeRol } from "@/components/admin/SelectorDeRol";
import type { Confirmacion } from "@/components/confirmar";
import type { PersonaCorreo } from "@shared/correos";
import { withAccents } from "@shared/labels";
import { ROLES, type RolId } from "@shared/roles";
import { MINISTRY_COUNTRIES, MINISTRY_POSITIONS } from "@shared/schema";

const DE_A = 40;
const nombreDe = (u: CuentaPanel) => u.displayName || u.username;
const cuentas = (n: number) => `${n} ${n === 1 ? "cuenta" : "cuentas"}`;

export type AccionesCuenta = {
  ver: (id: number) => void;
  /** Abre los correos listos para esa persona. */
  escribir: (id: number) => void;
  cambiarRol: (id: number, rol: string) => void;
  guardarInfo: (id: number, info: { cargo: string | null; country: string | null }) => void;
  /** Activa o desactiva la cuenta. */
  alternar: (id: number) => void;
  eliminar: (id: number) => void;
  confirmar: (c: Confirmacion) => void;
  alternando: boolean;
  eliminando: boolean;
};

export function MiembrosTelefono({ todas, visibles, cargando, yo, personas, texto, alBuscar, paso, alElegirPaso, acciones }: {
  /** Todas las cuentas, para contarlas. */
  todas: readonly CuentaPanel[];
  /** Las que coinciden con lo que se busca y con el paso elegido. */
  visibles: readonly CuentaPanel[];
  cargando: boolean;
  /** La cuenta de quien mira: no se puede desactivar ni borrar a sí misma. */
  yo?: number;
  personas: ReadonlyMap<number, PersonaCorreo>;
  texto: string;
  alBuscar: (texto: string) => void;
  paso: PasoPersona | "";
  alElegirPaso: (paso: PasoPersona | "") => void;
  acciones: AccionesCuenta;
}) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [cuantas, setCuantas] = useState(DE_A);
  const enRevision = todas.filter((u) => u.isActive && u.pendienteRevision).length;
  const apagadas = todas.filter((u) => !u.isActive).length;
  const gente = [...personas.values()].filter((p) => !p.administra);
  const pasos = (Object.keys(ASPECTO_ETAPA) as PasoPersona[])
    .map((id) => ({ id, n: gente.filter((p) => (id === "sin-verificar" ? !p.verificada && !!p.correo : p.etapa === id)).length }))
    .filter((x) => x.n > 0 || x.id === paso);
  return (
    <section className="pa pa-sitio space-y-3" aria-label="Miembros del ministerio" data-testid="miembros-telefono">
      <header className="ps-parte">
        <i aria-hidden="true"><Users /></i>
        <div>
          <h2>Miembros</h2>
          <p>{[cuentas(todas.length), enRevision ? `${enRevision} en revisión` : "", apagadas ? `${apagadas} ${apagadas === 1 ? "desactivada" : "desactivadas"}` : ""].filter(Boolean).join(" · ")}</p>
        </div>
      </header>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-3.5 z-10 h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <Input value={texto} onChange={(e) => alBuscar(e.target.value)} placeholder="Nombre, correo o teléfono" aria-label="Buscar entre los miembros" className="h-11 rounded-xl pl-9 text-[16px]" data-testid="input-search-users" />
      </div>

      {pasos.length > 0 && (
        <div className="pa-tablero" role="group" aria-label="Ver según su paso en la academia" data-testid="miembros-pasos">
          {pasos.map(({ id, n }) => {
            const { s, icono: Icono, corto } = ASPECTO_ETAPA[id];
            return (
              <button key={id} type="button" className="pa-teja" data-s={s} aria-pressed={paso === id} onClick={() => { alElegirPaso(paso === id ? "" : id); setCuantas(DE_A); }} data-testid={`paso-${id}`}>
                <i aria-hidden="true"><Icono className="h-[18px] w-[18px]" /></i>
                <b>{n}</b>
                <span>{corto}</span>
              </button>
            );
          })}
        </div>
      )}

      {(paso || texto) && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold" data-testid="miembros-cuantos">{`${visibles.length} de ${cuentas(todas.length)}`}</p>
          <button type="button" className="inline-flex h-10 items-center gap-1 text-sm font-medium underline" onClick={() => { alElegirPaso(""); alBuscar(""); }} data-testid="miembros-limpiar"><X className="h-4 w-4" aria-hidden="true" /> Ver a todos</button>
        </div>
      )}

      {cargando ? (
        <div className="space-y-2" role="status" aria-label="Cargando a los miembros">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-[62px] animate-pulse rounded-[18px] bg-[var(--ac-sup-2)] motion-reduce:animate-none" />)}</div>
      ) : (
        <ul className="pa-lista" data-testid="tarjetas-miembros">
          {visibles.slice(0, cuantas).map((u) => (
            <Cuenta key={u.id} u={u} p={personas.get(u.id)} soyYo={u.id === yo} abierta={abierta === u.id} alAbrir={() => setAbierta((x) => (x === u.id ? null : u.id))} acciones={acciones} />
          ))}
          {!visibles.length && <li className="ps-tarjeta text-center text-sm text-[var(--ac-texto-2)]">No se encontraron usuarios.</li>}
        </ul>
      )}
      {visibles.length > cuantas && (
        <button type="button" className="ps-suave h-12! w-full" onClick={() => setCuantas((n) => n + DE_A)} data-testid="miembros-mas">{`Ver ${Math.min(DE_A, visibles.length - cuantas)} más (quedan ${visibles.length - cuantas})`}</button>
      )}
    </section>
  );
}

/** Una cuenta: su renglón y, abierta, todo lo que se puede hacer con ella. */
function Cuenta({ u, p, soyYo, abierta, alAbrir, acciones: a }: { u: CuentaPanel; p?: PersonaCorreo; soyYo: boolean; abierta: boolean; alAbrir: () => void; acciones: AccionesCuenta }) {
  const nombre = nombreDe(u);
  // a quien administra la web no le falta inscribirse: no se le marca
  const etapa = p && !(p.administra && p.etapa === "sin-inscribirse") ? ASPECTO_ETAPA[p.etapa] : null;
  const enRevision = u.isActive && !!u.pendienteRevision;
  return (
    <li className="pa-fila" data-abierta={abierta || undefined} data-apagada={!u.isActive || undefined} data-testid={`tarjeta-user-${u.id}`}>
      <div className="ps-cabeza">
        <button type="button" className="pa-toque" onClick={alAbrir} aria-expanded={abierta} aria-label={`${nombre}: ver qué se puede hacer con su cuenta`} data-testid={`tarjeta-abrir-${u.id}`} />
        <div className="ps-renglon">
          <FotoDeCuenta u={u} />
          <span className="pa-quien">
            <span className="pa-nombre">{nombre}{soyYo ? " (tú)" : ""}</span>
            <span className="pa-pie">
              {!enRevision && <RolDe rol={u.role} />}
              {!u.isActive ? <span>Cuenta desactivada</span> : etapa ? <span className="ps-etapa" data-s={etapa.s}>{etapa.corto}</span> : null}
            </span>
          </span>
          <button type="button" className="ps-redondo" disabled={!u.isActive} onClick={() => a.escribir(u.id)} aria-label={`Enviarle un correo a ${nombre}`} title="Enviarle un correo" data-testid={`tarjeta-sobre-${u.id}`}><Mail aria-hidden="true" /></button>
          <ChevronDown className="ps-flecha" aria-hidden="true" />
        </div>
      </div>
      {enRevision && !abierta && (
        <div className="pa-aviso" data-s="mirar">
          <Clock aria-hidden="true" />
          <span>{`Pide ser ${ROLES[u.role as RolId] ?? u.role}`}</span>
          <button type="button" className="pa-escribir" onClick={alAbrir} aria-label={`Revisar la cuenta de ${nombre}`}>Revisar</button>
        </div>
      )}
      {abierta && (
        <div className="ps-abre">
          <p className="ps-datos">
            <span><AtSign aria-hidden="true" />{u.username}</span>
            {u.email && <span><Mail aria-hidden="true" />{u.email}</span>}
            {u.phone && <a href={`tel:${u.phone.replace(/[^\d+]/g, "")}`}><Phone aria-hidden="true" />{u.phone}</a>}
          </p>
          <div className="ps-acciones">
            <button type="button" className="ps-accion" data-tono="principal" onClick={() => a.ver(u.id)} data-testid={`tarjeta-detail-${u.id}`}><Eye aria-hidden="true" /> Ver todo</button>
            <button type="button" className="ps-accion" data-tono="principal" disabled={!u.isActive} onClick={() => a.escribir(u.id)} data-testid={`tarjeta-correo-${u.id}`}><Mail aria-hidden="true" /> Correo</button>
            <button
              type="button"
              className="ps-accion"
              disabled={soyYo || a.alternando}
              onClick={() => (u.isActive
                ? a.confirmar({ titulo: `¿Desactivar a ${nombre}?`, detalle: "No podrá entrar hasta que la vuelvas a activar.", boton: "Sí, desactivarla", accion: () => a.alternar(u.id) })
                : a.alternar(u.id))}
              data-testid={`tarjeta-toggle-${u.id}`}
            >
              {u.isActive ? <><XCircle aria-hidden="true" /> Desactivar</> : <><CheckCircle2 aria-hidden="true" /> Activar</>}
            </button>
            <button
              type="button"
              className="ps-accion"
              data-tono="borrar"
              disabled={soyYo || a.eliminando}
              onClick={() => a.confirmar({ titulo: `¿Eliminar a ${nombre}?`, detalle: "Se borra su cuenta. No se puede deshacer.", boton: "Sí, eliminarla", accion: () => a.eliminar(u.id) })}
              data-testid={`tarjeta-delete-${u.id}`}
            >
              <Trash2 aria-hidden="true" /> Eliminar
            </button>
          </div>
          <div className="ps-bloque">
            {soyYo ? <><h4>Tu rol</h4><b><RolDe rol={u.role} /></b></> : u.pendienteRevision ? <><h4>Todavía sin aprobar</h4><AprobarCuenta usuario={u} /></> : <><h4>Su rol</h4><SelectorDeRol usuario={u} alCambiar={(rol) => a.cambiarRol(u.id, rol)} ancho /></>}
          </div>
          <CargoYPais u={u} guardar={(info) => a.guardarInfo(u.id, info)} />
        </div>
      )}
    </li>
  );
}

/** Su cargo en el ministerio y su país, con el lápiz para cambiarlos. */
function CargoYPais({ u, guardar }: { u: CuentaPanel; guardar: (info: { cargo: string | null; country: string | null }) => void }) {
  const [edita, setEdita] = useState<{ cargo: string; country: string } | null>(null);
  if (!edita) {
    return (
      <div className="ps-bloque">
        <h4>
          Cargo y país
          <button type="button" className="ps-suave h-8! rounded-[10px]! px-3! text-[13px]!" onClick={() => setEdita({ cargo: u.cargo || "", country: u.country || "" })} data-testid={`tarjeta-edit-info-${u.id}`}><Pencil className="h-3.5! w-3.5!" aria-hidden="true" /> Cambiar</button>
        </h4>
        <b>{[u.cargo, u.country].filter(Boolean).map((x) => withAccents(x!)).join(" · ") || "Sin cargo ni país"}</b>
      </div>
    );
  }
  const campo = (etiqueta: string, vacio: string, valor: string, opciones: readonly string[], cambia: (v: string) => void) => (
    <Select value={valor || "none"} onValueChange={(v) => cambia(v === "none" ? "" : v)}>
      <SelectTrigger className="ps-elegir h-11 w-full" aria-label={etiqueta}><SelectValue placeholder={`${etiqueta}...`} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="none">{vacio}</SelectItem>
        {opciones.map((x) => <SelectItem key={x} value={x}>{withAccents(x)}</SelectItem>)}
      </SelectContent>
    </Select>
  );
  return (
    <div className="ps-bloque" data-testid={`tarjeta-editar-info-${u.id}`}>
      <h4>Cargo y país</h4>
      {campo("Cargo", "Sin cargo", edita.cargo, MINISTRY_POSITIONS, (cargo) => setEdita((x) => x && { ...x, cargo }))}
      {campo("País", "Sin país", edita.country, MINISTRY_COUNTRIES, (country) => setEdita((x) => x && { ...x, country }))}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="ps-suave" onClick={() => setEdita(null)}>Cancelar</button>
        <button type="button" className="ps-boton" onClick={() => { guardar({ cargo: edita.cargo || null, country: edita.country || null }); setEdita(null); }} data-testid={`tarjeta-save-info-${u.id}`}><Save aria-hidden="true" /> Guardar</button>
      </div>
    </div>
  );
}
