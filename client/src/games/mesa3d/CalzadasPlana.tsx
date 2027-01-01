/**
 * El mapa plano de «Restaurador de calzadas», dibujado en SVG: con él se juega en los aparatos que no pueden con la mesa en 3D, o cuando
 * la persona lo prefiere. Lo de alrededor (las placas, la ficha, los avisos) es lo mismo en los dos: está en calzadas-juego.tsx.
 */
import { memo, useLayoutEffect, useMemo, useRef, type CSSProperties, type MouseEvent } from "react";
import { quieto } from "../chispa";
import { DESIERTO, PUEBLO, mapaPara } from "@shared/mesa/calzadas-mapa";
import type { Mesa } from "@shared/mesa/calzadas";
import { ALTO_LOSA, BAJA, CUBIERTO, Calzada, Casa, CasaDeDios, Ciudad, FAMILIAS, Faltan, Flores, Fuego, GRUESO, LADOS, Losa, Medalla, Pueblo, camino, dondeFuego, hexa, maneraDe } from "./calzadas-dibujos";
import { obraVista, suyo, useCalzadas, type Props, type Tablero } from "./calzadas-juego";

// ---------------------------------------------------------------- el mapa
/** Dónde va cada lugar en el dibujo y qué vecino tiene de cada lado (−1, la orilla de la mesa). */
function planoDe(personas: number) {
  const M = mapaPara(personas), x = M.x.map((v) => 54 + 100 * v), y = M.y.map((v) => ALTO_LOSA + 13 + BAJA * v);
  const lados = x.map((_, h) => LADOS.map(([dx, dy]) => M.vecinos[h].find((v) => Math.abs(x[v] - x[h] - dx * 2) < 2 && Math.abs(y[v] - y[h] - dy * 2) < 2) ?? -1));
  const limite = lados.map((l, h) => (h === M.centro ? [] : l.flatMap((v, i) => (v >= 0 && v !== M.centro && M.region[v] !== M.region[h] ? [i] : []))));
  return { M, x, y, lados, limite, ancho: Math.max(...x) + 54, alto: Math.max(...y) + ALTO_LOSA + 3 };
}
type Plano = ReturnType<typeof planoDe>;
const de = (bits: number) => [0, 1, 2, 3, 4, 5].filter((i) => bits & (1 << i));

/** Un lugar con todo lo que tiene encima. Solo se vuelve a dibujar cuando algo suyo cambió. */
const Lugar = memo(function Lugar({ x, y, k, v, casa, alto, via, hacia, limite, etapa, orden, pueblo }: { x: number; y: number; k: number; v: number; casa: number; alto: number; via: number; hacia: number; limite: number[]; etapa: number; orden: number; pueblo: boolean }) {
  const centro = k === 9, sube = k < 0 ? 4 : GRUESO, primero = useRef(k), unido = useRef(via >= 0);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={k === primero.current ? "cz-pone" : "cz-sale"} key={k} style={{ "--o": orden } as CSSProperties}>
        <Losa k={k < 0 ? CUBIERTO : k} v={v} sube={sube} suyo={casa < 0 ? undefined : casa} llena={casa < 0 && !centro} limite={limite}>
          {k === DESIERTO && casa >= 0 && <g className="cz-brota"><Flores /></g>}
          {(via >= 0 || centro) && <g className="cz-via"><Calzada a={centro ? null : via} hacia={de(hacia)} y0={centro ? 24 : undefined} /></g>}
        </Losa>
        <g transform={`translate(0 ${-sube})`}>
          {centro && <><Ciudad parte="atras" /><g transform="translate(0 3) scale(1.24)"><g className="cz-obra" key={etapa}><CasaDeDios n={etapa} /></g></g><Ciudad parte="delante" /></>}
          {pueblo && (
            <g transform="translate(0 -3) scale(.95)">
              {(via < 0 || !unido.current) && <g className={via < 0 ? undefined : "cz-cayo"}><Pueblo enterrado={k < 0} /></g>}
              {via >= 0 && <g className={unido.current ? undefined : "cz-alza"}><Pueblo a={via} /></g>}
            </g>
          )}
          {casa >= 0 && <g className="cz-casa" key={alto}><Casa a={casa} alto={alto} /></g>}
        </g>
      </g>
    </g>
  );
});

function Tierra({ f, p }: { f: Mesa; p: Plano }) {
  const { M } = p;
  return (
    <svg viewBox={`0 0 ${p.ancho} ${p.alto}`} className="cz-tierra" aria-hidden="true">
      {M.x.map((_, h) => {
        const k = f.terreno[h], hay = f.via[h] >= 0 || h === M.centro;
        const hacia = hay ? p.lados[h].reduce((s, v, i) => s | (v >= 0 && (f.via[v] >= 0 || (v === M.centro && h !== M.centro)) ? 1 << i : 0), 0) : 0;
        return <Lugar key={h} x={p.x[h]} y={p.y[h]} k={k} v={k < 0 ? (M.pueblos.includes(h) ? 3 : h % 3) : k > PUEBLO ? 0 : maneraDe(h, k)} casa={f.casa[h]} alto={f.alto[h]} via={f.via[h]} hacia={hacia} limite={p.limite[h]} etapa={h === M.centro ? obraVista(f) : 0} orden={M.y[h] + M.x[h] / 3} pueblo={M.pueblos.includes(h)} />;
      })}
    </svg>
  );
}
/** Un pueblo se une: la luz recorre el camino desde Jerusalén, y detrás va la gente. */
function Union({ d, a }: { d: string; a: number }) {
  const yo = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const p = yo.current!.querySelector("path")!, l = p.getTotalLength(), por = Array.from({ length: 25 }, (_, k) => { const q = p.getPointAtLength((l * k) / 24); return { transform: `translate(${q.x}px,${q.y}px)`, opacity: k % 24 ? 1 : 0 }; });
    if (!quieto()) yo.current!.querySelectorAll(".cz-anda").forEach((g, i) => g.animate(por, { duration: 1250, delay: 380 + i * 90, fill: "both" }));
  }, [d]);
  return (
    <g ref={yo} className="cz-union">
      <path d={d} pathLength="1" /><path d={d} pathLength="1" />
      {["#f2e3c2", FAMILIAS[a].claro, "#a8553a", "#5f7fa8"].map((c) => <g key={c} className="cz-anda"><ellipse cy=".4" rx="5" ry="2" fill="#1a0e04" opacity=".4" /><path d="M-4 0Q-3-12 0-12T4 0z" fill={c} stroke="#3a2208" strokeWidth=".8" /><circle cy="-13.6" r="3" fill="#b9794c" stroke="#3a2208" strokeWidth=".7" /></g>)}
    </g>
  );
}
/** El brillo de un lugar donde se puede trabajar. */
const Brillo = ({ en }: { en: string }) => <g transform={en}><path d={hexa(0.94, 6)} /><path d={hexa(0.94, 6)} /></g>;

export function CalzadasPlana(props: Props) {
  const lienzo = useRef<HTMLDivElement>(null), rollo = useRef<HTMLDivElement>(null);
  const p = useMemo(() => planoDe(props.asientos.length), [props.asientos.length]), { M } = p;
  const tablero = useRef<Tablero>(null);
  tablero.current = {
    punto(h) {
      const r = lienzo.current!.getBoundingClientRect();
      return [r.left + (p.x[h] / p.ancho) * r.width, r.top + ((p.y[h] - 14) / p.alto) * r.height];
    },
    // en la ventana chica de la ciudad el mapa no cabe entero y se arrastra: aquí se corre hasta un lugar
    muestra(h, suave) {
      const r = rollo.current!;
      if (r.scrollHeight > r.clientHeight + 4) r.scrollTo({ top: (p.y[h] / p.alto) * r.scrollHeight - r.clientHeight / 2, behavior: suave ? "smooth" : "instant" });
    },
  };
  const { foto, marcas, luz, tocaLugar, interfaz } = useCalzadas(props, tablero, true);
  useLayoutEffect(() => tablero.current!.muestra(M.centro, false), [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const tocaMapa = (ev: MouseEvent) => {
    const r = lienzo.current!.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * p.ancho, y = ((ev.clientY - r.top) / r.height) * p.alto + 7;
    const d = (h: number) => Math.hypot(p.x[h] - x, (p.y[h] - y) * 1.1), h = M.x.reduce((m, _, i) => (d(i) < d(m) ? i : m), 0);
    tocaLugar(d(h) < 58 ? h : null);
  };

  const { pueblos, camino: va, activos, fuerte, enObra, lugar, nada, sombra, yo, pasa, hondo, region } = marcas;
  const en = (h: number, k = 0) => `translate(${p.x[h]} ${p.y[h] - (foto.terreno[h] < 0 ? 4 : GRUESO) - k})`;
  const gana = region && region.p.indexOf(Math.max(...region.p));
  const por = (l: number[]) => camino([M.centro, ...l], (h) => [p.x[h], p.y[h] - (foto.terreno[h] < 0 ? 4 : GRUESO)], (a, b) => p.lados[a].indexOf(b));
  return (
    <div className="m3" data-juego="calzadas" data-plana="" data-lista="" data-testid="mesa-calzadas">
      {interfaz(
        <>
          <div ref={rollo} className="cz-rollo">
            <div ref={lienzo} className="cz-lienzo" style={{ "--prop": p.ancho / p.alto } as CSSProperties} onClick={tocaMapa} data-testid="calzadas-mapa">
              <Tierra f={foto} p={p} />
              <svg viewBox={`0 0 ${p.ancho} ${p.alto}`} className="cz-marcas" aria-hidden="true">
                {luz > 0 && <g transform={`translate(${p.x[M.centro]} ${p.y[M.centro] - GRUESO + 3}) scale(1.24)`}><g transform={`translate(${dondeFuego(luz)})`}><g className="cz-fuego"><Fuego /></g></g></g>}
                {fuerte && M.x.map((_, h) => !activos.includes(h) && h !== lugar && <path key={h} d={hexa(0.98)} transform={en(h)} className="cz-apaga" />)}
                {activos.length > 0 && <g className="cz-brilla" data-fuerte={fuerte || undefined}>{activos.map((h) => <Brillo key={h} en={en(h)} />)}</g>}
                {enObra && <g className="cz-brilla" data-fuerte="" data-centro=""><Brillo en={en(M.centro)} /></g>}
                {region && M.region.map((r, h) => r === region.r && <path key={h} d={hexa(0.97)} transform={en(h)} className="cz-region" style={suyo(gana!)} />)}
                {pasa?.t === "fiesta" && foto.casa.map((d, h) => d >= 0 && foto.via[h] >= 0 && <path key={h} d={hexa(0.93, 6)} transform={en(h)} className="cz-region" style={suyo(d)} />)}
                {lugar !== null && <g transform={en(lugar)} className="cz-elegido" data-no={nada || undefined}><path d={hexa(0.95, 6)} /></g>}
                {va && <path d={por(va)} className="cz-senda" />}
                {pasa?.t === "pueblo" && <Union key={`une${pasa.n}`} d={por(pasa.l)} a={pasa.a} />}
                {pueblos.map((x) => x.a < 0 && <g key={x.h} transform={`${en(x.h)} translate(0 28)`}><Faltan pasos={x.pasos} /></g>)}
                {sombra && <g transform={en(lugar!)} className="cz-sombra">{sombra === "c" ? <Calzada a={yo} hacia={p.lados[lugar!].flatMap((q, i) => (q >= 0 && (foto.via[q] >= 0 || q === M.centro) ? [i] : []))} /> : <Casa a={yo} alto={sombra === "k" ? 1 : 2} />}</g>}
                {hondo !== null && "a" in pasa! && pasa!.a !== null && !Array.isArray(pasa!.a) && <g key={pasa!.n} transform={en(hondo)} className="cz-pasa" style={suyo(pasa!.a as number)}><path d={hexa(0.95, 6)} />{pasa!.a !== props.miAsiento && pasa!.t !== "pueblo" && <g className="cz-cae"><Medalla a={pasa!.a as number} r={17} /></g>}</g>}
              </svg>
            </div>
          </div>
          <i className="cz-lluvia" aria-hidden="true" />
        </>,
      )}
    </div>
  );
}
