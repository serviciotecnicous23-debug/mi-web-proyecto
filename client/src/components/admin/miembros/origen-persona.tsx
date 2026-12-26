// Cómo llegó cada persona (26-dic-2026, pedido de Luis: «quién es un amigo, un invitado, por medio de quién viene… para saber
// de dónde provino el origen de cada perfil»). En la lista, una etiqueta pequeña; al abrir la cuenta, para anotarlo: una
// categoría (o una propia), por medio de quién y un detalle. Solo la Administración (server/admin-miembros.ts; las reglas,
// en shared/miembros-origen.ts). Lo que anotó la web sola al crear la cuenta se puede cambiar como lo demás.
import { useMemo, useState } from "react";
import { MousePointerClick, Pencil, Plus, Route, Save, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useConfirmar } from "@/components/confirmar";
import type { CuentaPanel } from "@/components/admin/personas-piezas";
import { useToast } from "@/hooks/use-toast";
import { useAdminUsers } from "@/hooks/use-users";
import { normalizar } from "@shared/buscar-texto";
import {
  CATEGORIAS_ORIGEN, LARGO_CATEGORIA, LARGO_DETALLE, LARGO_POR_MEDIO, categoriaDe, esCategoriaFija, etiquetaOrigen, textoCategoria, textoFuente, type OrigenMiembro,
} from "@shared/miembros-origen";
import { useOrigenDe, useResumenMiembros } from "./api-miembros";
import "./miembros.css";

const explicacion = (o: OrigenMiembro) =>
  [`Llegó: ${textoCategoria(o.categoria)}`, o.porMedio ? `por medio de ${o.porMedio}` : "", o.detalle ?? "", o.automatico ? "lo anotó la web al crear su cuenta" : ""].filter(Boolean).join(" · ");

/** La etiqueta de la lista: «Invitado · Ana». Nada si nadie lo anotó. */
export function EtiquetaOrigen({ o }: { o?: OrigenMiembro | null }) {
  if (!o) return null;
  const Icono = o.automatico ? MousePointerClick : Route;
  return (
    <span className="mg-chip" title={explicacion(o)} data-auto={o.automatico || undefined} data-testid="etiqueta-origen">
      <Icono aria-hidden="true" />
      <span><span className="sr-only">Llegó: </span>{etiquetaOrigen(o)}</span>
    </span>
  );
}

/** El de una cuenta, leído de lo que ya trajo el panel. */
export function useOrigen(id: number): OrigenMiembro | null {
  const { data } = useResumenMiembros();
  return data?.[id]?.origen ?? null;
}

/** En el renglón abierto y en la ventana de la persona: cómo llegó, con el lápiz para anotarlo o cambiarlo. */
export function OrigenDePersona({ u }: { u: CuentaPanel }) {
  const o = useOrigen(u.id);
  const [edita, setEdita] = useState(false);
  if (edita) return <EditarOrigen u={u} o={o} alTerminar={() => setEdita(false)} />;
  return (
    <div className="ps-bloque" data-testid={`origen-${u.id}`}>
      <h4>
        Cómo llegó
        <button type="button" className="ps-suave h-8! rounded-[10px]! px-3! text-[13px]!" onClick={() => setEdita(true)} data-testid={`origen-cambiar-${u.id}`}>
          <Pencil className="h-3.5! w-3.5!" aria-hidden="true" /> {o ? "Cambiar" : "Anotar"}
        </button>
      </h4>
      {o ? (
        <>
          <b>{[textoCategoria(o.categoria), o.porMedio ? `por medio de ${o.porMedio}` : ""].filter(Boolean).join(", ")}</b>
          {o.detalle && <p className="mg-detalle">{o.detalle}</p>}
          {o.automatico && <p className="mg-nota"><MousePointerClick aria-hidden="true" />Lo anotó la web al crear su cuenta.</p>}
        </>
      ) : (
        <b className="mg-vacio">Sin anotar todavía</b>
      )}
    </div>
  );
}

type Opcion = { id: number; texto: string; nombre: string; usuario: string };

function EditarOrigen({ u, o, alTerminar }: { u: CuentaPanel; o: OrigenMiembro | null; alTerminar: () => void }) {
  const { toast } = useToast();
  const { pedir, ventana } = useConfirmar();
  const { guardar, quitar } = useOrigenDe(u.id);
  const { data: resumen } = useResumenMiembros();
  const { data: cuentas } = useAdminUsers();
  const propia = !!o && !esCategoriaFija(o.categoria);
  const [categoria, setCategoria] = useState(o && !propia ? o.categoria : "");
  const [escribe, setEscribe] = useState(propia);
  const [otra, setOtra] = useState(propia ? o!.categoria : "");
  const [detalle, setDetalle] = useState(o?.detalle ?? "");

  // las categorías propias que ya se usan, para elegirlas otra vez sin escribirlas
  const propias = useMemo(
    () => [...new Set(Object.values(resumen ?? {}).map((r) => r.origen?.categoria).filter((c): c is string => !!c && !esCategoriaFija(c)))].sort((a, b) => a.localeCompare(b, "es")),
    [resumen],
  );
  // las demás cuentas, para elegir por medio de quién llegó (con su usuario: puede haber dos Ana)
  const opciones = useMemo<Opcion[]>(
    () =>
      ((cuentas ?? []) as CuentaPanel[])
        .filter((c) => c.id !== u.id)
        .map((c) => ({ id: c.id, nombre: c.displayName || c.username, usuario: c.username, texto: `${c.displayName || c.username} (@${c.username})` }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    [cuentas, u.id],
  );
  const [porMedio, setPorMedio] = useState(() => (o?.porMedioDe ? opciones.find((x) => x.id === o.porMedioDe)?.texto ?? o.porMedio ?? "" : o?.porMedio ?? ""));

  /** La cuenta que se escribió: la de la lista, o la única con ese nombre o ese usuario. */
  const cuentaDe = (t: string): Opcion | undefined => {
    const n = normalizar(t.trim()).replace(/^@/, "");
    if (!n) return undefined;
    const exacta = opciones.find((x) => normalizar(x.texto) === n || normalizar(x.usuario) === n);
    if (exacta) return exacta;
    const mismas = opciones.filter((x) => normalizar(x.nombre) === n);
    return mismas.length === 1 ? mismas[0] : undefined;
  };
  const elegida = escribe ? categoriaDe(otra) : categoria || null;
  const cuenta = cuentaDe(porMedio);

  const alGuardar = () => {
    if (!elegida) return;
    guardar.mutate(
      { categoria: elegida, porMedioDe: cuenta?.id ?? null, porMedioTexto: cuenta ? null : porMedio.trim() || null, detalle: detalle.trim() || null },
      {
        onSuccess: () => {
          toast({ title: "Anotado", description: `${u.displayName || u.username} llegó como «${textoCategoria(elegida)}».` });
          alTerminar();
        },
        onError: (e) => toast({ title: "No se pudo guardar", description: e.message, variant: "destructive" }),
      },
    );
  };
  const alQuitar = () =>
    pedir({
      titulo: "¿Quitar cómo llegó?",
      detalle: "Se borra lo anotado de esta persona. Lo puedes anotar otra vez cuando quieras.",
      boton: "Sí, quitarlo",
      accion: () =>
        quitar.mutate(undefined, {
          onSuccess: () => alTerminar(),
          onError: (e) => toast({ title: "No se pudo quitar", description: e.message, variant: "destructive" }),
        }),
    });

  const listaId = `mg-cuentas-${u.id}`;
  return (
    <div className="ps-bloque" data-testid={`origen-editar-${u.id}`}>
      {ventana}
      <h4>Cómo llegó</h4>
      <div className="mg-categorias" role="radiogroup" aria-label="Cómo llegó">
        {CATEGORIAS_ORIGEN.map((c) => (
          <button key={c.id} type="button" role="radio" className="mg-cat" aria-checked={!escribe && categoria === c.id} onClick={() => { setCategoria(c.id); setEscribe(false); }} data-testid={`origen-cat-${c.id}`}>
            {c.texto}
          </button>
        ))}
        {propias.map((p) => (
          <button key={p} type="button" role="radio" className="mg-cat" aria-checked={!escribe && categoria === p} onClick={() => { setCategoria(p); setEscribe(false); }}>
            {p}
          </button>
        ))}
        <button type="button" role="radio" className="mg-cat" data-otra="" aria-checked={escribe} onClick={() => setEscribe(true)} aria-label="Escribir una categoría nueva" data-testid="origen-cat-otra">
          <Plus aria-hidden="true" /> Nueva
        </button>
      </div>
      {escribe && (
        <Input value={otra} onChange={(e) => setOtra(e.target.value)} maxLength={LARGO_CATEGORIA} placeholder="Por ejemplo: Campaña de jóvenes" aria-label="La categoría nueva" className="mg-campo" autoFocus data-testid="origen-otra" />
      )}
      <label className="mg-etiqueta" htmlFor={`mg-por-${u.id}`}>Por medio de quién <small>(si alguien la trajo)</small></label>
      <Input id={`mg-por-${u.id}`} list={listaId} value={porMedio} onChange={(e) => setPorMedio(e.target.value)} maxLength={LARGO_POR_MEDIO + 40} placeholder="Un miembro o cualquier nombre" autoComplete="off" className="mg-campo" data-testid="origen-por-medio" />
      <datalist id={listaId}>{opciones.map((x) => <option key={x.id} value={x.texto} />)}</datalist>
      {porMedio.trim() && <p className="mg-nota" data-testid="origen-quien">{cuenta ? `Es la cuenta de ${cuenta.nombre}.` : "No es una cuenta de la web: se guarda el nombre tal cual."}</p>}
      <label className="mg-etiqueta" htmlFor={`mg-detalle-${u.id}`}>Detalle <small>(opcional)</small></label>
      <Input id={`mg-detalle-${u.id}`} value={detalle} onChange={(e) => setDetalle(e.target.value)} maxLength={LARGO_DETALLE} placeholder="Por ejemplo: vino a la vigilia del viernes" className="mg-campo" data-testid="origen-detalle" />
      {o && textoFuente(o.fuente) && (
        <p className="mg-nota"><MousePointerClick aria-hidden="true" />{`Al crear su cuenta, la web vio que llegó ${o.fuente === "invitacion" ? "con" : "desde"} ${textoFuente(o.fuente)}.`}</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="ps-suave" onClick={alTerminar}>Cancelar</button>
        <button type="button" className="ps-boton" disabled={!elegida || guardar.isPending} onClick={alGuardar} data-testid="origen-guardar"><Save aria-hidden="true" /> Guardar</button>
      </div>
      {o && (
        <button type="button" className="mg-quitar" disabled={quitar.isPending} onClick={alQuitar} data-testid="origen-quitar">
          <Trash2 aria-hidden="true" /> Quitar lo anotado
        </button>
      )}
    </div>
  );
}
