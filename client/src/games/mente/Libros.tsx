/** Los sesenta y seis: los libros de la Biblia en su estante. Las reglas están en shared/mente/libros.ts. */
import { useEffect, useRef, useState } from "react";
import { ESTANTE, LIBROS, PARTES, librosDe, parteDe, type EstadoLibros } from "@shared/mente/libros";
import { t, tf } from "@/idioma/contexto";
import { Errores, Siguiente, sacude, useAncho, useArrastre, useAviso, useSeQueda, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-3.css";

export const motor = LIBROS;
/** Los nombres largos se pueden partir en dos renglones en su lomo, por donde se parte la palabra. */
const enLomo = (n: string) => n.replace(/(tesaloni|tessaloni|thessa|lamenta|deutero|eccle)(?=[a-zôçã]{5})|tessalo(?=nicesi)|tesalo(?=nisyen)|apostel(?=geschichte)/i, "$&\u00ad");

export default function Libros({ e, inicio, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoLibros>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), todos = librosDe(inicio.opciones.l);
  const x = e.estantes[ve], { n } = x, caja = useRef<HTMLDivElement>(null), w = useAncho(caja), porFila = w && w / n < 46 ? Math.ceil(n / 2) : n;
  /** El libro y el lugar que se han tocado: da igual cuál primero. Y el libro del que se está leyendo. */
  const [libro, setLibro] = useState<number | null>(null), [lugar, setLugar] = useState<number | null>(null), [cuenta, setCuenta] = useState<number | null>(null);
  const [aviso, avisa] = useAviso(di);
  useEffect(() => (setLibro(null), setLugar(null), setCuenta(null)), [ve]);
  const pone = (b: number, d: number) => {
    const antes = e.puntos, donde = caja.current?.querySelector(`[data-lugar="${d}"]`);
    setLibro(null);
    setLugar(null);
    if (quieta || !juega({ b, d })) return;
    if (b === d) {
      suena.bien(Math.min(8, e.hilo));
      vuela(`+${e.puntos - antes}`, donde, e.hilo > 5 ? "mn-mucho" : "");
      setCuenta(b);
      di(`${todos[b].n}: ${todos[b].t}`);
    } else {
      suena.no();
      sacude(donde ? [donde] : null);
      avisa(tf("{0} no va ahí", todos[b].n));
    }
  };
  const tocaLibro = (b: number) => (lugar !== null ? pone(b, lugar) : (suena.toca(), setLibro(libro === b ? null : b)));
  const tocaLugar = (d: number) => (libro !== null ? pone(libro, d) : (suena.toca(), setLugar(lugar === d ? null : d)));
  const { con, mano, vuelo } = useArrastre(quieta, { toca: tocaLibro, suelta: (b, en) => (en ? pone(b, Number(en.dataset.lugar)) : setLibro(b)) });
  const quedan = x.faltan.filter((b) => !x.puestos.includes(b));
  useEffect(() => ponPista(!acabo && quedan.some((b) => !x.ayudas.includes(b)) ? () => {
    const b = libro !== null && !x.ayudas.includes(libro) ? libro : quedan.find((y) => !x.ayudas.includes(y))!;
    if (!juega({ p: b })) return;
    suena.ayuda();
    setLibro(b);
    setLugar(null);
    const i = b - x.de;
    di(i ? tf("{0} va después de {1}", todos[b].n, todos[b - 1].n) : tf("{0} va primero", todos[b].n));
  } : null));
  useTeclas(quieta, { tecla: (q) => (q === "Escape" && (libro !== null || lugar !== null) ? (setLibro(null), setLugar(null), true) : undefined) });
  const color = (b: number) => (e.nivel === "dificil" && !acabo && !leyendo ? undefined : parteDe(b));
  const estanteria = ({ y, lleno }: { y: typeof x; lleno: boolean }) => (
    <>
      {Array.from({ length: Math.ceil(n / porFila) }, (_, f) => (
        <ol key={f} className="mn-tabla" style={{ "--c": porFila } as React.CSSProperties}>
          {Array.from({ length: Math.min(porFila, n - f * porFila) }, (_, i) => {
            const b = y.de + f * porFila + i, falta = y.faltan.includes(b) && !y.puestos.includes(b), es = { "--h": `${100 - ((b * 7) % 5) * 2}%`, "--n": Math.max(7, Math.min(11, todos[b].n.length)) } as React.CSSProperties;
            return <li key={b}>{falta && !lleno ? (
              <button type="button" className="mn-hueco-l" data-lugar={b} data-parte={e.nivel === "facil" ? parteDe(b) : undefined} data-luz={x.luz === b || undefined} aria-pressed={lugar === b} disabled={quieta} onClick={() => tocaLugar(b)} aria-label={b === y.de ? t("El primer lugar") : tf("El lugar {0}", b - y.de + 1)} data-testid={`libros-l${b - y.de}`}><span>?</span></button>
            ) : (
              <button type="button" className="mn-lomo" style={es} data-parte={color(b)} data-nuevo={(y.puestos.includes(b) && b === cuenta) || undefined} data-falto={(falta && lleno) || undefined} aria-pressed={cuenta === b} onClick={() => (suena.papel(), setCuenta(cuenta === b ? null : b))} data-no-traducir aria-label={todos[b].n}><span aria-hidden="true">{enLomo(todos[b].n)}</span></button>
            )}</li>;
          })}
        </ol>
      ))}
    </>
  );
  const partes = [...new Set(Array.from({ length: n }, (_, i) => parteDe(x.de + i)))];
  return (
    <div className="mn-libros" data-fin={e.fin ?? undefined} data-hecho={leyendo || undefined}>
      <div className="mn-estado mn-dice"><p data-aviso={(!!aviso && !acabo) || undefined}>{acabo ? "" : aviso || tf("Estante {0} de {1}", ve + 1, e.estantes.length)}</p>{!acabo && <Errores van={ESTANTE[e.nivel].fallas - e.quedan} de={ESTANTE[e.nivel].fallas} />}</div>
      <div className="mn-librero" ref={caja} data-todos={acabo || undefined}>{(acabo ? e.estantes : [x]).map((y) => <div key={y.de} className="mn-mueble" data-filas={porFila < n ? 2 : 1}>{estanteria({ y, lleno: acabo || leyendo })}</div>)}</div>
      <p className="mn-trata" aria-live="off">{cuenta !== null ? <><b data-no-traducir>{todos[cuenta].n}</b> <span data-no-traducir>{todos[cuenta].t}</span></> : e.nivel === "dificil" && !acabo ? <span>{t("Toca un libro del estante para saber de qué trata")}</span> : <span className="mn-partes">{partes.map((p) => <i key={p} data-parte={p}>{t(PARTES[p].nombre)}</i>)}</span>}</p>
      {!acabo && (leyendo ? <div className="mn-listo"><p>{x.fallas || x.ayudas.length ? t("¡Estante completo!") : t("¡Completo y sin fallar!")}</p><Siguiente sigue={sigue}>{t("Otro estante")}</Siguiente></div> : (
        <div className="mn-mesa-l" role="group" aria-label="Los libros que faltan">
          {quedan.map((b) => <button key={b} type="button" className="mn-libro" data-parte={e.nivel === "dificil" ? undefined : parteDe(b)} data-mano={mano === b || undefined} aria-pressed={libro === b} disabled={quieta} {...con(b)} data-no-traducir data-testid={`libros-b${b}`}>{todos[b].n}</button>)}
        </div>
      ))}
      <div className="mn-vuelo mn-llevo" ref={vuelo} aria-hidden="true">{mano !== null && <span className="mn-libro" data-parte={e.nivel === "dificil" ? undefined : parteDe(mano)}>{todos[mano].n}</span>}</div>
    </div>
  );
}
