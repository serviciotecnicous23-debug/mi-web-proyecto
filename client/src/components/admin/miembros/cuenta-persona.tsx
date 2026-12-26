// Lo que se cambia de una cuenta: su rol, su cargo y su país, apagarla o borrarla. Lo usan el renglón abierto del teléfono,
// la tabla de la computadora y la ventana de cada persona, siempre con las mismas preguntas antes de lo que pesa.
import { useState } from "react";
import { CheckCircle2, Pencil, Save, Trash2, UserCog, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RolDe, TituloCuenta, type CuentaPanel } from "@/components/admin/personas-piezas";
import { SelectorDeRol } from "@/components/admin/SelectorDeRol";
import { withAccents } from "@shared/labels";
import { MINISTRY_COUNTRIES, MINISTRY_POSITIONS } from "@shared/schema";
import { OrigenDePersona } from "./origen-persona";
import type { AccionesCuenta } from "./panel-miembros";

/** Desactivar y eliminar, con su pregunta. Activar no pregunta. */
export function preguntas(u: CuentaPanel, a: AccionesCuenta) {
  const nombre = u.displayName || u.username;
  return {
    desactivar: () =>
      u.isActive
        ? a.confirmar({ titulo: `¿Desactivar a ${nombre}?`, detalle: "No podrá entrar hasta que la vuelvas a activar.", boton: "Sí, desactivarla", accion: () => a.alternar(u.id) })
        : a.alternar(u.id),
    eliminar: (despues?: () => void) => a.confirmar({ titulo: `¿Eliminar a ${nombre}?`, detalle: "Se borra su cuenta. No se puede deshacer.", boton: "Sí, eliminarla", accion: () => a.eliminar(u.id, despues) }),
  };
}

/** Su cargo en el ministerio y su país, con el lápiz para cambiarlos. */
export function CargoYPais({ u, guardar }: { u: CuentaPanel; guardar: (info: { cargo: string | null; country: string | null }) => void }) {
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

/** En la ventana de una persona: su rol, su cargo y su país, y apagar o borrar su cuenta. */
export function AdministrarCuenta({ u, soyYo, acciones: a, alEliminar }: { u: CuentaPanel; soyYo: boolean; acciones: AccionesCuenta; alEliminar: () => void }) {
  const { desactivar, eliminar } = preguntas(u, a);
  return (
    <section className="ps-tarjeta space-y-2.5" data-testid="administrar-cuenta">
      <TituloCuenta icono={UserCog}>{soyYo ? "Tu cuenta" : "Administrar su cuenta"}</TituloCuenta>
      {soyYo ? (
        <div className="ps-bloque"><h4>Tu rol</h4><b><RolDe rol={u.role} /></b><p className="text-xs text-muted-foreground">Tu rol y tu acceso los cambia otra persona de la Administración.</p></div>
      ) : !u.pendienteRevision ? (
        <div className="ps-bloque"><h4>Su rol</h4><SelectorDeRol usuario={u} alCambiar={(rol) => a.cambiarRol(u.id, rol)} ancho /></div>
      ) : null}
      <CargoYPais u={u} guardar={(info) => a.guardarInfo(u.id, info)} />
      <OrigenDePersona u={u} />
      {!soyYo && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="ps-suave h-11!" data-tono={u.isActive ? undefined : "bien"} disabled={a.alternando} onClick={desactivar} data-testid="cuenta-alternar">{u.isActive ? <><XCircle aria-hidden="true" /> Desactivar</> : <><CheckCircle2 aria-hidden="true" /> Activar</>}</button>
          <button type="button" className="ps-suave h-11!" data-tono="mal" disabled={a.eliminando} onClick={() => eliminar(alEliminar)} data-testid="cuenta-eliminar"><Trash2 aria-hidden="true" /> Eliminar</button>
        </div>
      )}
    </section>
  );
}
