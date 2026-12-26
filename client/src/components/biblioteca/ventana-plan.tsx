// Empezar un plan (uno listo, el de otro miembro o uno propio) y cambiar el que ya se tiene. Dice antes de empezar cuánto se lee
// cada día y cuándo se termina.
import { useState } from "react";
import { CalendarCheck2, Loader2 } from "lucide-react";
import { Campo, Linea, VentanaLado } from "@/components/admin/campos";
import { Switch } from "@/components/ui/switch";
import { bibleBookLabel } from "@shared/bible";
import { addDays } from "@shared/club";
import { GRUPOS_LIBROS, LIBROS, TOPE_DIAS, cuantosCapitulos, diasReales, minutosAlDia, type PlanAbierto, type PlanEnLista, type PlanListo } from "@shared/lectura";
import { hoyAqui, usePlanes } from "./datos";
import { fechaLarga } from "./planes-piezas";

export type QuePlan = { tipo: "propio" } | { tipo: "listo"; plan: PlanListo } | { tipo: "copia"; plan: PlanEnLista } | { tipo: "cambiar"; plan: PlanAbierto };
const DURACIONES = [7, 14, 21, 30, 60, 90, 180, 365];

export function VentanaPlan({ que, alCerrar, alListo }: { que: QuePlan; alCerrar: () => void; /** Al empezarlo: su número, para abrirlo. */ alListo?: (id: number) => void }) {
  const { empezar, cambiar } = usePlanes();
  const hoy = hoyAqui();
  const p = que.tipo === "propio" ? null : que.plan;
  const [titulo, setTitulo] = useState(p?.titulo ?? "");
  const [elegidos, setElegidos] = useState<string[]>(que.tipo === "listo" ? [...que.plan.libros] : []);
  const [dias, setDias] = useState(String(p?.dias ?? 30));
  const [conFechas, setConFechas] = useState(que.tipo === "cambiar" ? !!que.plan.empieza : true);
  const [empieza, setEmpieza] = useState((que.tipo === "cambiar" && que.plan.empieza) || hoy);
  const [publico, setPublico] = useState(que.tipo === "cambiar" ? que.plan.publico : false);
  const [mirar, setMirar] = useState(false);
  const total = que.tipo === "copia" ? que.plan.total : que.tipo === "cambiar" ? que.plan.capitulos.length : cuantosCapitulos(elegidos);
  const n = Math.trunc(Number(dias)) || 0;
  const reales = diasReales(total, n);
  const falta = !total ? "Elige al menos un libro." : !titulo.trim() ? "Ponle un nombre." : n < 1 || n > TOPE_DIAS ? `Los días van de 1 a ${TOPE_DIAS}.` : conFechas && !/^\d{4}-\d{2}-\d{2}$/.test(empieza) ? "Falta el día en que empieza." : null;
  const guardando = empezar.isPending || cambiar.isPending;
  const poner = (libros: readonly string[]) => setElegidos((x) => {
    const estan = libros.every((l) => x.includes(l));
    const s = new Set(estan ? x.filter((l) => !libros.includes(l)) : [...x, ...libros]);
    return LIBROS.filter((l) => s.has(l));
  });
  return (
    <VentanaLado titulo={que.tipo === "propio" ? "Crear mi plan" : que.tipo === "cambiar" ? "Cambiar el plan" : p!.titulo} detalle={que.tipo === "listo" ? que.plan.detalle : que.tipo === "propio" ? "Elige qué leer y en cuántos días" : que.tipo === "copia" ? "Lo haces a tu manera, con tu propio avance" : "Lo que ya leíste no se pierde"} icono={CalendarCheck2} alCerrar={alCerrar} testId="ventana-plan">
      {(cerrar) => {
        const enviar = () => {
          if (falta) return setMirar(true);
          const x = { titulo: titulo.trim(), dias: n, empieza: conFechas ? empieza : null, publico };
          if (que.tipo === "cambiar") cambiar.mutate({ id: que.plan.id, ...x }, { onSuccess: cerrar });
          else empezar.mutate({ ...x, ...(que.tipo === "copia" ? { copiarDe: que.plan.id } : { libros: elegidos }) }, { onSuccess: ({ id }) => { cerrar(); alListo?.(id); } });
        };
        return {
          cuerpo: (
            <>
              {que.tipo === "propio" && (
                <div className="ps-tarjeta space-y-3">
                  <h3 className="bi-h3">Qué quieres leer</h3>
                  {GRUPOS_LIBROS.map((g) => (
                    <div key={g.nombre} className="bi-elige" role="group" aria-label={g.nombre}>
                      <button type="button" className="bi-elige-todos" aria-pressed={g.libros.every((l) => elegidos.includes(l))} onClick={() => poner(g.libros)}><b>{g.nombre}</b><span>{g.libros.every((l) => elegidos.includes(l)) ? "Quitar todos" : "Todos"}</span></button>
                      <div>{g.libros.map((l) => <button key={l} type="button" aria-pressed={elegidos.includes(l)} onClick={() => poner([l])} data-testid={`plan-libro-${l.replace(" ", "-")}`}>{bibleBookLabel(l)}</button>)}</div>
                    </div>
                  ))}
                </div>
              )}
              <div className="ps-tarjeta space-y-3">
              {que.tipo !== "listo" && (
                <Campo id="plan-titulo" nombre="Cómo se llama" valor={titulo} tope={80}><Linea id="plan-titulo" valor={titulo} alCambiar={setTitulo} testId="plan-titulo" pista="Mi lectura de este año" tope={80} /></Campo>
              )}
              <Campo id="plan-dias" nombre="En cuántos días">
                <div className="bi-dias" role="group" aria-label="Duraciones comunes">
                  {DURACIONES.filter((d) => d <= Math.max(total, 7)).map((d) => <button key={d} type="button" aria-pressed={n === d} onClick={() => setDias(String(d))} data-testid={`plan-dias-${d}`}>{d}</button>)}
                </div>
                <Linea id="plan-dias" valor={dias} alCambiar={(v) => setDias(v.replace(/\D/g, "").slice(0, 4))} testId="plan-dias" />
              </Campo>
              </div>
              <div className="ps-tarjeta space-y-2 p-2!">
                <div className="ca-si">
                  <label htmlFor="plan-fechas"><b>Con fechas</b><small>{conFechas ? "Te dice qué toca cada día y si te atrasaste." : "Avanzas cuando puedas, sin atrasos."}</small></label>
                  <Switch id="plan-fechas" checked={conFechas} onCheckedChange={setConFechas} data-testid="plan-fechas" />
                </div>
                {conFechas && <div className="px-2 pb-2"><Campo id="plan-empieza" nombre="Qué día empieza"><Linea id="plan-empieza" tipo="date" valor={empieza} alCambiar={setEmpieza} testId="plan-empieza" /></Campo></div>}
                <div className="ca-si">
                  <label htmlFor="plan-publico"><b>Compartirlo con los demás</b><small>Otros miembros podrán hacerlo también. Tu avance no se ve.</small></label>
                  <Switch id="plan-publico" checked={publico} onCheckedChange={setPublico} data-testid="plan-publico" />
                </div>
              </div>
              {total > 0 && n > 0 && (
                <dl className="bi-cuentas" data-testid="plan-cuentas">
                  <div><dt>Capítulos</dt><dd>{total}</dd></div>
                  <div><dt>Al día</dt><dd>{total % reales ? `${Math.floor(total / reales)} o ${Math.floor(total / reales) + 1}` : total / reales}</dd></div>
                  <div><dt>Unos</dt><dd>{`${minutosAlDia(total, reales)} min`}</dd></div>
                  {conFechas && empieza && <div data-ancho=""><dt>Terminas el</dt><dd>{fechaLarga(addDays(empieza, reales - 1))}</dd></div>}
                </dl>
              )}
              {total > 0 && n > total && <p className="bi-pie">{`Son ${total} capítulos: quedará en ${total} días, uno por día.`}</p>}
            </>
          ),
          pie: (
            <>
              {mirar && falta && <p role="alert" data-testid="plan-falta">{falta}</p>}
              <button type="button" className="ps-boton w-full" disabled={guardando} onClick={enviar} data-testid="plan-guardar">
                {guardando && <Loader2 className="animate-spin" aria-hidden="true" />}{que.tipo === "cambiar" ? "Guardar los cambios" : conFechas && empieza > hoy ? "Guardar el plan" : "Empezar hoy"}
              </button>
            </>
          ),
        };
      }}
    </VentanaLado>
  );
}
