// «En el mapa» (26-dic-2026): una pregunta sobre lo que pasó en un lugar, y el mapa del atlas con sus lugares para tocar.
// Todos llevan su nombre a la vista: se pregunta lo que dice la lección, no dónde queda cada uno. El mapa no se mueve ni
// cambia entre una pregunta y la siguiente; lo ya respondido queda marcado y, si es un viaje, el camino los va uniendo.
// El atlas se baja aparte (en-el-mapa.tsx).
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Check, MapPin } from "lucide-react";
import { Plano, Rotulo, Tierra, Tonos, detalleDe, medidaDeRotulo, useLetras, useMedida } from "@/components/academia/atlas/atlas";
import { enPantalla, medir, repartir, type Nombre } from "@/components/academia/atlas/dibujo";
import type { PropsPieza, VistaPieza } from "./piezas";
import { Avance, SignoError } from "./partes";
import { acomodar, cajaDeMarca } from "./sitios";

/** Hasta dónde vale un toque que no cayó justo en un lugar (en pixeles). */
const CERCA = 40;

export function MapaParaTocar({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"mapa">>) {
  const { mapa, hechos, ruta, paso, pasos } = vista;
  const id = useId().replace(/[^\w]/g, "");
  const caja = useRef<HTMLDivElement>(null);
  const { w, h } = useMedida(caja);
  const letra = useLetras(caja);
  const [elegido, setElegido] = useState<string | null>(null);
  useEffect(() => setElegido(null), [paso, vista.pregunta]);

  const { cam, sitios: lugares } = useMemo(() => acomodar(mapa, w || 1, h || 1, (texto) => medir(texto, letra.letrero)), [mapa, w, h, letra]);
  // (los nombres de las regiones y los mares, donde no estorben a los lugares)
  const rotulos = useMemo(() => {
    const deRotulos = mapa.rotulos.map((r, i): Nombre => {
      const [x, y] = enPantalla(r.en, cam);
      const { ancho, alto } = medidaDeRotulo(r, letra);
      return { id: `r${i}`, x, y, ancho: ancho + 12, alto, aire: 0, lados: ["c"] };
    });
    const reparto = repartir(deRotulos.filter((_, i) => cam.k * 100 >= (mapa.rotulos[i].desde ?? 0)), w, h, lugares.flatMap((l) => [l.caja, cajaDeMarca(l.x, l.y)]));
    return mapa.rotulos.flatMap((r, i) => { const p = reparto.get(`r${i}`); return p ? [{ r, x: deRotulos[i].x + p.dx, y: deRotulos[i].y + p.dy }] : []; });
  }, [mapa, cam, lugares, w, h, letra]);

  const elegir = (lugar: string) => {
    if (bloqueado || hechos.includes(lugar)) return;
    setElegido(lugar);
    alCambiar({ pieza: "mapa", lugar });
  };
  /** Un toque: el lugar tocado o, si cayó entre dos, el que quede más cerca del dedo. */
  const alTocar = (e: MouseEvent) => {
    const suyo = (e.target as Element).closest<HTMLElement>("[data-lugar]")?.dataset.lugar;
    if (suyo) return elegir(suyo);
    const r = caja.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * w, y = ((e.clientY - r.top) / r.height) * h;
    let mejor: { d: number; id: string | null } = { d: CERCA, id: null };
    for (const l of lugares) {
      if (hechos.includes(l.id)) continue;
      const [x0, y0, x1, y1] = l.caja;
      const d = Math.min(Math.hypot(l.x - x, l.y - y), Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)));
      if (d < mejor.d) mejor = { d, id: l.id };
    }
    if (mejor.id) elegir(mejor.id);
  };

  const estado = (lugar: string) => {
    if (correccion) return lugar === correccion.lugar ? "bien" : lugar === elegido ? "mal" : hechos.includes(lugar) ? "hecho" : "apagada";
    return lugar === elegido ? "elegida" : hechos.includes(lugar) ? "hecho" : undefined;
  };
  const viaje = ruta ? [...hechos, ...(correccion ? [correccion.lugar] : [])] : [];
  const arcos = viaje.slice(1).map((hasta, i) => {
    const a = lugares.find((l) => l.id === viaje[i])!, b = lugares.find((l) => l.id === hasta)!;
    const cx = (a.x + b.x) / 2 - (b.y - a.y) * 0.17, cy = (a.y + b.y) / 2 + (b.x - a.x) * 0.17;
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  });

  return (
    <div data-testid="pieza-mapa">
      <Avance paso={paso} pasos={pasos}>{`Pregunta ${paso + 1} de ${pasos}`}</Avance>
      <p className="fj-ahora !mt-0"><MapPin aria-hidden /> <span data-fijo>Toca el lugar en el mapa.</span></p>
      <div ref={caja} className="atl-lamina fj-mapa" data-plano={mapa.plano ? "" : undefined} data-quieto={bloqueado || undefined} style={{ "--atl-alto": mapa.proporcion } as CSSProperties} role="radiogroup" aria-label="Lugares del mapa" onClick={alTocar} data-testid="mapa-lamina">
        {w > 0 && h > 0 && (
          <>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
              {!mapa.plano && <Tonos id={id} />}
              <g transform={`translate(${cam.dx} ${cam.dy}) scale(${cam.k})`}>
                {mapa.plano ? <Plano id={id} plano={mapa.plano} /> : <Tierra id={id} cerca={cam.k * 100} k={detalleDe(cam.k)} />}
              </g>
              {rotulos.map(({ r, x, y }, i) => <Rotulo key={i} r={r} x={x} y={y} />)}
              {arcos.map((d, i) => <path key={d} className="fj-viaje" data-ahora={(correccion && i === arcos.length - 1) || undefined} d={d} pathLength={1} />)}
            </svg>
            {lugares.map((l) => {
              const e = estado(l.id);
              // (el sitio abarca la marca y su letrero: es lo que la página acerca a la vista al corregir)
              const m = cajaDeMarca(l.x, l.y), x0 = Math.min(m[0], l.caja[0]), y0 = Math.min(m[1], l.caja[1]);
              return (
                <span key={l.id} className="fj-sitio" data-estado={e} data-ver-primero={e === "bien" ? "" : undefined} style={{ left: x0, top: y0, width: Math.max(m[2], l.caja[2]) - x0, height: Math.max(m[3], l.caja[3]) - y0 }}>
                  <i style={{ left: l.x - x0, top: l.y - y0 }} aria-hidden="true">{e === "bien" || e === "hecho" ? <Check strokeWidth={3.4} /> : e === "mal" ? <SignoError className="" strokeWidth={3.6} /> : null}</i>
                  <button
                    type="button" role="radio" aria-checked={elegido === l.id} disabled={e === "hecho"} data-estado={e} data-lugar={l.id} data-testid={`lugar-${l.id}`}
                    style={{ left: l.caja[0] - x0, top: l.caja[1] - y0, width: l.caja[2] - l.caja[0], height: l.caja[3] - l.caja[1] }}
                  >
                    {l.letrero}
                  </button>
                </span>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
