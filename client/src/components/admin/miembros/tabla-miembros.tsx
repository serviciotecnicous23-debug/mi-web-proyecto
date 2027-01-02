// Los miembros en la computadora: una fila por cuenta, con su rol a la mano, por dónde va en la academia, cuándo vino y cómo
// hablarle. Las columnas «Persona» y «Vino» ordenan la lista. Tocar la fila abre su ventana, donde está todo lo demás.
import type { MouseEvent, ReactNode } from "react";
import { ArrowDown, ArrowUp, BellRing, CheckCircle2, Eye, Mail, MessagesSquare, MoreHorizontal, NotebookPen, Trash2, XCircle } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EtapaDe } from "@/components/admin/correos/piezas";
import { FotoDeCuenta, RolDe, type CuentaPanel } from "@/components/admin/personas-piezas";
import { SelectorDeRol } from "@/components/admin/SelectorDeRol";
import { paraWhatsapp } from "@/lib/whatsapp";
import type { PersonaCorreo } from "@shared/correos";
import { withAccents } from "@shared/labels";
import { tocaHablarle, type OrdenMiembros, type ResumenMiembro, type ResumenMiembros } from "@shared/miembros";
import { diaDeLaSede } from "@shared/visitas";
import { preguntas } from "./cuenta-persona";
import type { AccionesCuenta } from "./panel-miembros";
import { EtiquetaOrigen } from "./origen-persona";
import { CuandoVino, diaPara } from "./piezas-miembros";

export function TablaMiembros({ cuentas, yo, personas, resumen, elegidas, alMarcar, todasMarcadas, alMarcarTodas, orden, alOrdenar, acciones }: {
  cuentas: readonly CuentaPanel[]; yo?: number; personas: ReadonlyMap<number, PersonaCorreo>; resumen: ResumenMiembros;
  elegidas: ReadonlySet<number>; alMarcar: (id: number) => void; todasMarcadas: boolean; alMarcarTodas: () => void;
  orden: OrdenMiembros; alOrdenar: (o: OrdenMiembros) => void; acciones: AccionesCuenta;
}) {
  const algunas = !todasMarcadas && cuentas.some((u) => elegidas.has(u.id));
  return (
    <div className="mi-caja">
      <table className="mi-tabla" data-testid="tabla-miembros">
        <thead>
          <tr>
            <th scope="col"><input type="checkbox" className="mi-check" checked={todasMarcadas} ref={(el) => { if (el) el.indeterminate = algunas; }} onChange={alMarcarTodas} aria-label="Elegir a todas las que ves" data-testid="marcar-todas" /></th>
            <Ordena ahora={orden === "nombre" ? "ascending" : undefined} alTocar={() => alOrdenar(orden === "nombre" ? "nuevas" : "nombre")}>Persona</Ordena>
            <th scope="col">Rol</th>
            <th scope="col" data-ancha="">En la academia</th>
            <Ordena ahora={orden === "vinieron" ? "descending" : orden === "ausentes" ? "ascending" : undefined} alTocar={() => alOrdenar(orden === "vinieron" ? "ausentes" : orden === "ausentes" ? "nuevas" : "vinieron")}>Vino</Ordena>
            <th scope="col"><span className="sr-only">Hablarle y más</span></th>
          </tr>
        </thead>
        <tbody>
          {cuentas.map((u) => <Fila key={u.id} u={u} p={personas.get(u.id)} r={resumen[u.id]} soyYo={u.id === yo} elegida={elegidas.has(u.id)} alMarcar={() => alMarcar(u.id)} acciones={acciones} />)}
        </tbody>
      </table>
    </div>
  );
}

function Ordena({ ahora, alTocar, children }: { ahora?: "ascending" | "descending"; alTocar: () => void; children: ReactNode }) {
  return (
    <th scope="col" aria-sort={ahora ?? "none"}>
      <button type="button" className="mi-ordena" onClick={alTocar}>{children}{ahora === "ascending" ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" data-quieta={ahora ? undefined : ""} />}</button>
    </th>
  );
}

function Fila({ u, p, r, soyYo, elegida, alMarcar, acciones: a }: { u: CuentaPanel; p?: PersonaCorreo; r?: ResumenMiembro; soyYo: boolean; elegida: boolean; alMarcar: () => void; acciones: AccionesCuenta }) {
  const nombre = u.displayName || u.username;
  const enRevision = u.isActive && !!u.pendienteRevision;
  const wa = paraWhatsapp(u.phone, u.country);
  const { desactivar, eliminar } = preguntas(u, a);
  // toda la fila abre su ventana, menos lo que ya se toca para otra cosa (y lo que se está seleccionando para copiar)
  const alTocar = (e: MouseEvent<HTMLTableRowElement>) => {
    if ((e.target as Element).closest("button,a,input,select,[role=combobox],[role=menu],[data-aparte]") || !e.currentTarget.contains(e.target as Node) || window.getSelection()?.toString()) return;
    a.ver(u.id);
  };
  return (
    <tr onClick={alTocar} data-elegida={elegida || undefined} data-apagada={!u.isActive || undefined} data-testid={`row-user-${u.id}`}>
      <td data-aparte=""><input type="checkbox" className="mi-check" checked={elegida} onChange={alMarcar} aria-label={`Elegir a ${nombre}`} data-testid={`marcar-${u.id}`} /></td>
      <td>
        <div className="mi-persona">
          <FotoDeCuenta u={u} tam={38} />
          <span>
            <button type="button" className="mi-abre" onClick={() => a.ver(u.id)} data-testid={`button-view-detail-${u.id}`}>{nombre}{soyYo ? " (tú)" : ""}</button>
            <small>{[u.cargo ? withAccents(u.cargo) : "", u.country ? withAccents(u.country) : "", u.email || u.phone || `@${u.username}`].filter(Boolean).join(" · ")}</small>
            <EtiquetaOrigen o={r?.origen} />
            {tocaHablarle(r, diaDeLaSede()) && <button type="button" className="mi-toca" onClick={() => a.ver(u.id, "seguimiento")}><BellRing aria-hidden="true" />{`Hablarle: ${diaPara(r!.hablarle!)}`}</button>}
          </span>
        </div>
      </td>
      <td data-aparte={soyYo || enRevision ? undefined : ""}>
        {soyYo ? <RolDe rol={u.role} /> : enRevision ? <span className="mi-pide"><RolDe rol={u.role} /><button type="button" className="ps-suave" onClick={() => a.ver(u.id)} data-testid={`button-revisar-${u.id}`}>Revisar</button></span> : <SelectorDeRol usuario={u} alCambiar={(rol) => a.cambiarRol(u.id, rol)} compacto />}
      </td>
      <td data-ancha="">{!u.isActive ? <span className="pa-chip" data-s="retirado"><XCircle aria-hidden="true" />Desactivada</span> : <EtapaDe p={p} />}</td>
      <td><CuandoVino iso={r?.ultima} /></td>
      <td data-aparte="">
        <div className="mi-hablar">
          {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label={`Escribirle a ${nombre} por WhatsApp`} title="WhatsApp"><SiWhatsapp aria-hidden="true" /></a>}
          <button type="button" disabled={soyYo || !u.isActive} onClick={() => a.escribirle(u)} aria-label={`Enviarle un mensaje a ${nombre}`} title="Enviarle un mensaje" data-testid={`button-mensaje-${u.id}`}><MessagesSquare aria-hidden="true" /></button>
          <button type="button" disabled={!u.isActive} onClick={() => a.escribir([u.id])} aria-label={`Enviarle un correo a ${nombre}`} title="Enviarle un correo" data-testid={`button-correo-${u.id}`}><Mail aria-hidden="true" /></button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><button type="button" aria-label={`Más sobre la cuenta de ${nombre}`} title="Más" data-testid={`button-mas-${u.id}`}><MoreHorizontal aria-hidden="true" /></button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48 rounded-xl p-1.5 [&_[role=menuitem]]:h-10 [&_[role=menuitem]]:cursor-pointer [&_[role=menuitem]]:rounded-lg [&_[role=menuitem]]:px-3">
              <DropdownMenuItem onSelect={() => a.ver(u.id)}><Eye aria-hidden="true" /> Ver todo</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => a.ver(u.id, "seguimiento")}><NotebookPen aria-hidden="true" /> {r?.notas ? `Sus notas (${r.notas})` : "Anotar algo"}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={soyYo || a.alternando} onSelect={desactivar} data-testid={`button-toggle-${u.id}`}>{u.isActive ? <><XCircle aria-hidden="true" /> Desactivar la cuenta</> : <><CheckCircle2 aria-hidden="true" /> Activar la cuenta</>}</DropdownMenuItem>
              <DropdownMenuItem disabled={soyYo || a.eliminando} onSelect={() => eliminar()} className="text-destructive focus:text-destructive" data-testid={`button-delete-user-${u.id}`}><Trash2 aria-hidden="true" /> Eliminar la cuenta</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>
    </tr>
  );
}
