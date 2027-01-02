// Los miembros en el teléfono: un renglón por cuenta con su foto, su rol, por dónde va en la academia y cuándo vino. Al
// tocarlo se abre lo que se puede hacer con ella; mientras se elige a varias, tocar el renglón la marca.
import { useState } from "react";
import { AtSign, BellRing, CalendarCheck2, Check, CheckCircle2, ChevronDown, Clock, Eye, Mail, MessagesSquare, NotebookPen, Phone, Trash2, XCircle } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { AprobarCuenta } from "@/components/admin/aprobar-cuenta";
import { ASPECTO_ETAPA } from "@/components/admin/correos/piezas";
import { FotoDeCuenta, RolDe, type CuentaPanel } from "@/components/admin/personas-piezas";
import { SelectorDeRol } from "@/components/admin/SelectorDeRol";
import { paraWhatsapp } from "@/lib/whatsapp";
import type { PersonaCorreo } from "@shared/correos";
import { haceTanto, tocaHablarle, type ResumenMiembro, type ResumenMiembros } from "@shared/miembros";
import { ROLES, type RolId } from "@shared/roles";
import { diaDeLaSede } from "@shared/visitas";
import { CargoYPais, preguntas } from "./cuenta-persona";
import type { AccionesCuenta } from "./panel-miembros";
import { EtiquetaOrigen, OrigenDePersona } from "./origen-persona";
import { CuandoVino, diaPara } from "./piezas-miembros";

export function ListaTelefono({ cuentas, yo, personas, resumen, eligiendo, elegidas, alMarcar, acciones }: {
  cuentas: readonly CuentaPanel[]; yo?: number; personas: ReadonlyMap<number, PersonaCorreo>; resumen: ResumenMiembros;
  /** Se está eligiendo a varias: tocar un renglón lo marca. */
  eligiendo: boolean;
  elegidas: ReadonlySet<number>; alMarcar: (id: number) => void; acciones: AccionesCuenta;
}) {
  const [abierta, setAbierta] = useState<number | null>(null);
  return (
    <ul className="pa-lista" data-testid="tarjetas-miembros">
      {cuentas.map((u) => (
        <Cuenta
          key={u.id} u={u} p={personas.get(u.id)} r={resumen[u.id]} soyYo={u.id === yo} acciones={acciones}
          abierta={!eligiendo && abierta === u.id} alAbrir={() => setAbierta((x) => (x === u.id ? null : u.id))}
          eligiendo={eligiendo} elegida={elegidas.has(u.id)} alMarcar={() => alMarcar(u.id)}
        />
      ))}
    </ul>
  );
}

/** Una cuenta: su renglón y, abierta, todo lo que se puede hacer con ella. */
function Cuenta({ u, p, r, soyYo, abierta, alAbrir, eligiendo, elegida, alMarcar, acciones: a }: {
  u: CuentaPanel; p?: PersonaCorreo; r?: ResumenMiembro; soyYo: boolean; abierta: boolean; alAbrir: () => void; eligiendo: boolean; elegida: boolean; alMarcar: () => void; acciones: AccionesCuenta;
}) {
  const nombre = u.displayName || u.username;
  // a quien administra la web no le falta inscribirse: no se le marca
  const etapa = p && !(p.administra && p.etapa === "sin-inscribirse") ? ASPECTO_ETAPA[p.etapa] : null;
  const enRevision = u.isActive && !!u.pendienteRevision;
  const wa = paraWhatsapp(u.phone, u.country);
  const { desactivar, eliminar } = preguntas(u, a);
  return (
    <li className="pa-fila" data-abierta={abierta || undefined} data-elegida={(eligiendo && elegida) || undefined} data-apagada={!u.isActive || undefined} data-testid={`tarjeta-user-${u.id}`}>
      <div className="ps-cabeza">
        {eligiendo
          ? <button type="button" className="pa-toque" role="checkbox" onClick={alMarcar} aria-checked={elegida} aria-label={nombre} data-testid={`tarjeta-marcar-${u.id}`} />
          : <button type="button" className="pa-toque" onClick={alAbrir} aria-expanded={abierta} aria-label={`${nombre}: ver qué se puede hacer con su cuenta`} data-testid={`tarjeta-abrir-${u.id}`} />}
        <div className="ps-renglon">
          {eligiendo && <span className="mi-casilla" data-si={elegida || undefined} aria-hidden="true"><Check /></span>}
          <FotoDeCuenta u={u} />
          <span className="pa-quien">
            <span className="mi-linea">
              <span className="pa-nombre">{nombre}{soyYo ? " (tú)" : ""}</span>
              <CuandoVino iso={r?.ultima} />
            </span>
            <span className="pa-pie">
              {!enRevision && <RolDe rol={u.role} />}
              {!u.isActive ? <span>Cuenta desactivada</span> : etapa ? <span className="ps-etapa" data-s={etapa.s}>{etapa.corto}</span> : null}
              <EtiquetaOrigen o={r?.origen} />
            </span>
          </span>
          {!eligiendo && (
            <>
              <button type="button" className="ps-redondo" disabled={!u.isActive} onClick={() => a.escribir([u.id])} aria-label={`Enviarle un correo a ${nombre}`} title="Enviarle un correo" data-testid={`tarjeta-sobre-${u.id}`}><Mail aria-hidden="true" /></button>
              <ChevronDown className="ps-flecha" aria-hidden="true" />
            </>
          )}
        </div>
      </div>
      {!eligiendo && enRevision && !abierta && (
        <div className="pa-aviso" data-s="mirar">
          <Clock aria-hidden="true" />
          <span>{`Pide ser ${ROLES[u.role as RolId] ?? u.role}`}</span>
          <button type="button" className="pa-escribir" onClick={alAbrir} aria-label={`Revisar la cuenta de ${nombre}`}>Revisar</button>
        </div>
      )}
      {!eligiendo && tocaHablarle(r, diaDeLaSede()) && (
        <div className="pa-aviso" data-s="curso">
          <BellRing aria-hidden="true" />
          <span>{`Hablarle: ${diaPara(r!.hablarle!)}`}</span>
          <button type="button" className="pa-escribir" onClick={() => a.ver(u.id, "seguimiento")} aria-label={`Ver las notas de ${nombre}`}>Ver nota</button>
        </div>
      )}
      {abierta && (
        <div className="ps-abre">
          <p className="ps-datos">
            <span><CalendarCheck2 aria-hidden="true" />{r?.ultima ? `Vino ${haceTanto(r.ultima)}` : "Sin visitas anotadas"}</span>
            <span><AtSign aria-hidden="true" />{u.username}</span>
            {u.email && <span><Mail aria-hidden="true" />{u.email}</span>}
            {u.phone && <a href={`tel:${u.phone.replace(/[^\d+]/g, "")}`}><Phone aria-hidden="true" />{u.phone}</a>}
          </p>
          <div className="ps-acciones" data-siete="">
            <button type="button" className="ps-accion" data-tono="principal" onClick={() => a.ver(u.id)} data-testid={`tarjeta-detail-${u.id}`}><Eye aria-hidden="true" /> Ver todo</button>
            <button type="button" className="ps-accion" data-tono="principal" disabled={soyYo || !u.isActive} onClick={() => a.escribirle(u)} data-testid={`tarjeta-mensaje-${u.id}`}><MessagesSquare aria-hidden="true" /> Mensaje</button>
            <button type="button" className="ps-accion" data-tono="principal" disabled={!u.isActive} onClick={() => a.escribir([u.id])} data-testid={`tarjeta-correo-${u.id}`}><Mail aria-hidden="true" /> Correo</button>
            <button type="button" className="ps-accion" data-tono="principal" onClick={() => a.ver(u.id, "seguimiento")} data-testid={`tarjeta-anotar-${u.id}`}><NotebookPen aria-hidden="true" /> {r?.notas ? `Notas (${r.notas})` : "Anotar"}</button>
            {wa
              ? <a className="ps-accion" data-tono="whatsapp" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" data-testid={`tarjeta-whatsapp-${u.id}`}><SiWhatsapp aria-hidden="true" /> WhatsApp</a>
              : <button type="button" className="ps-accion" disabled title="Su teléfono no tiene el código del país"><SiWhatsapp aria-hidden="true" /> WhatsApp</button>}
            <button type="button" className="ps-accion" disabled={soyYo || a.alternando} onClick={desactivar} data-testid={`tarjeta-toggle-${u.id}`}>{u.isActive ? <><XCircle aria-hidden="true" /> Desactivar</> : <><CheckCircle2 aria-hidden="true" /> Activar</>}</button>
            <button type="button" className="ps-accion" data-tono="borrar" disabled={soyYo || a.eliminando} onClick={() => eliminar()} data-testid={`tarjeta-delete-${u.id}`}><Trash2 aria-hidden="true" /> Eliminar</button>
          </div>
          <div className="ps-bloque">
            {soyYo ? <><h4>Tu rol</h4><b><RolDe rol={u.role} /></b></> : u.pendienteRevision ? <><h4>Todavía sin aprobar</h4><AprobarCuenta usuario={u} /></> : <><h4>Su rol</h4><SelectorDeRol usuario={u} alCambiar={(rol) => a.cambiarRol(u.id, rol)} ancho /></>}
          </div>
          <CargoYPais u={u} guardar={(info) => a.guardarInfo(u.id, info)} />
          <OrigenDePersona u={u} />
        </div>
      )}
    </li>
  );
}
