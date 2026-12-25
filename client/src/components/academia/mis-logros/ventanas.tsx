// Las dos ventanas de «Mis logros»: la de un logro (qué falta, adónde ir, sus cinco rangos y lo que abre cada uno) y la
// de elegir la vitrina.
import { useState } from "react";
import { Link } from "wouter";
import { Check } from "lucide-react";
import { MedallaLogro, guardarVitrina } from "@/components/academia/logros";
import { Ventana } from "@/components/academia/salon/ventana";
import { useToast } from "@/hooks/use-toast";
import { RANGOS_LOGRO, especialLogro, familiaLogro, loQueFalta, mostrarValor, nombreLogro, type RespuestaLogros } from "@shared/academia-logros";
import { premiosDeLogro, type Base } from "@shared/academia-personaje";
import { MedallaConAro, avanceDe, dondeSeGana, nombreDe } from "./piezas";

const fecha = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });

function Premios({ id, rango, base }: { id: string; rango: number; base?: Base }) {
  const lista = premiosDeLogro(id, rango, base);
  if (!lista.length) return null;
  return (
    <div className="lo-premios">
      {lista.map((p) => <span key={p.id} className="sa-chip" data-tono={p.coleccion ? undefined : "oro"}>{p.nombre}</span>)}
    </div>
  );
}

export function VentanaLogro({ id, r, alCerrar, elegirVitrina }: { id: string; r: RespuestaLogros; alCerrar: () => void; /** Con la vitrina llena, para elegir cuál quitar. */ elegirVitrina: () => void }) {
  const { toast } = useToast();
  const [guardando, setGuardando] = useState(false);
  const esp = id.startsWith("esp:") ? especialLogro(id.slice(4)) : null;
  const f = familiaLogro(id);
  const e = r.familias.find((x) => x.id === id);
  const a = avanceDe(r, id);
  const base = r.aspecto?.base;
  const falta = f && e ? loQueFalta(f, e.rango, e.valor) : null;
  const donde = a.pct < 1 ? dondeSeGana(id) : null;
  const enVitrina = r.vitrina.map((v) => v.id);
  const puesto = enVitrina.includes(id);
  const llena = !puesto && enVitrina.length >= 3;
  const alternar = async () => {
    setGuardando(true);
    try {
      await guardarVitrina(puesto ? enVitrina.filter((x) => x !== id) : [...enVitrina, id]);
      toast({ title: puesto ? "Lo quitaste de tu vitrina" : "Ya está en tu vitrina" });
    } catch {
      toast({ title: "No se pudo guardar. Inténtalo otra vez.", variant: "destructive" });
    } finally {
      setGuardando(false);
    }
  };
  return (
    <Ventana titulo={nombreDe(id)} sobre={esp ? (a.rango ? esp.detalle : "Un logro especial: se gana una sola vez.") : a.rango ? `Tienes el rango ${RANGOS_LOGRO[a.rango - 1]}` : "Todavía sin rango"} testId="ventana-logro" alCerrar={alCerrar}>
      {(v) => (
        <>
          <div className="lo-v-sigue">
            <MedallaConAro id={id} rango={esp ? 1 : Math.max(1, a.rango)} pct={a.pct} tam={92} apagada={a.rango === 0} />
            <div>
              <strong>{a.at ? `Ganado el ${fecha(a.at)}` : esp ? esp.como : falta ?? "¡Lo completaste!"}</strong>
              {a.de != null && a.lleva != null && <p>{`Llevas ${a.lleva} de ${a.de}`}</p>}
              {f && !falta && <p>Ya tienes sus cinco rangos.</p>}
            </div>
          </div>
          {(donde || a.rango > 0) && (
            <div className="lo-v-acciones">
              {donde && <Link href={donde.href} onClick={v.ir(donde.href)} className="sa-boton" data-tono="oro" data-testid="logro-ir"><span>{donde.texto}</span></Link>}
              {a.rango > 0 && (
                <button type="button" className="sa-boton" data-tono="suave" disabled={guardando} onClick={llena ? () => v.luego(elegirVitrina) : alternar} data-testid="logro-vitrina">
                  <span>{puesto ? "Quitar de mi vitrina" : "Poner en mi vitrina"}</span>
                </button>
              )}
            </div>
          )}
          {esp && <Premios id={id} rango={1} base={base} />}
          {f && e && (
            <ol className="lo-rangos" data-testid={`rangos-${id}`}>
              {f.metas.map((meta, k) => {
                const ganado = e.ganados.find((g) => g.rango === k + 1);
                return (
                  <li key={k} data-si={ganado ? "" : undefined}>
                    <MedallaLogro id={id} rango={k + 1} tam={40} apagada={!ganado} />
                    <div>
                      <h3><span>{RANGOS_LOGRO[k]}</span> <small>{ganado ? fecha(ganado.at) : `${mostrarValor(f, Math.min(e.valor, meta))} de ${mostrarValor(f, meta)}`}</small></h3>
                      <p>{f.meta(meta)}</p>
                      <Premios id={id} rango={k + 1} base={base} />
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="lo-leyenda">En dorado, lo que luce tu personaje. Lo demás lo pruebas en «Mi colección».</p>
        </>
      )}
    </Ventana>
  );
}

/** Los que tiene, para elegir hasta tres. */
export const paraVitrina = (r: RespuestaLogros): { id: string; rango: number }[] => [
  ...r.familias.filter((f) => f.rango > 0).map((f) => ({ id: f.id, rango: f.rango })).sort((a, b) => b.rango - a.rango),
  ...r.especiales.filter((x) => x.at).map((x) => ({ id: `esp:${x.id}`, rango: 1 })),
];

export function ElegirVitrina({ r, alCerrar }: { r: RespuestaLogros; alCerrar: () => void }) {
  const { toast } = useToast();
  const [elegidos, setElegidos] = useState(r.vitrina.map((v) => v.id));
  const [guardando, setGuardando] = useState(false);
  const llena = elegidos.length >= 3;
  const tocar = (id: string) => setElegidos((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length >= 3 ? x : [...x, id]));
  return (
    <Ventana
      titulo="Mi vitrina"
      sobre="Elige hasta tres logros. Todos los ven junto a tu nombre en el cuadro de honor."
      testId="elegir-vitrina"
      alCerrar={alCerrar}
      pie={(v) => (
        <button
          type="button"
          className="sa-boton"
          disabled={guardando}
          data-testid="vitrina-guardar"
          onClick={async () => {
            setGuardando(true);
            try {
              await guardarVitrina(elegidos);
              v.cerrar();
            } catch {
              setGuardando(false);
              toast({ title: "No se pudo guardar. Inténtalo otra vez.", variant: "destructive" });
            }
          }}
        >
          <Check aria-hidden /> <span>{guardando ? "Guardando…" : "Guardar mi vitrina"}</span>
        </button>
      )}
    >
      {() => (
        <>
          <p className="sa-chip" data-tono={llena ? "oro" : undefined} aria-live="polite">{llena ? "Quita uno para poner otro" : `${elegidos.length} de 3 elegidos`}</p>
          <ul className="lo-elegir">
            {paraVitrina(r).map((g) => {
              const n = elegidos.indexOf(g.id) + 1;
              return (
                <li key={g.id}>
                  <button type="button" aria-pressed={n > 0} disabled={!n && llena} onClick={() => tocar(g.id)}>
                    {n > 0 && <i aria-hidden>{n}</i>}
                    <MedallaLogro id={g.id} rango={g.rango} tam={54} />
                    <span>{nombreLogro(g.id, g.rango)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Ventana>
  );
}
