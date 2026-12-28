/** ¿Dónde fue?: se lee lo que pasó y se toca el mapa. El mapa es el del atlas de la academia. Las reglas están en shared/mente/donde.ts. */
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { MapPin } from "lucide-react";
import { DONDE, MAPAS_DONDE, VIAJE, lugarDe, type EstadoDonde } from "@shared/mente/donde";
import { GRADO, aLat, aX, aY, encuadrar, type Coordenada } from "@shared/academia-atlas";
import { Rotulo, Tierra, Tonos, detalleDe, medidaDeRotulo, useLetras, useMedida } from "@/components/academia/atlas/atlas";
import { cajaEn, enPantalla, medir, repartir, type Nombre } from "@/components/academia/atlas/dibujo";
import { t, tf } from "@/idioma/contexto";
import { Errores, Siguiente, agarra, num, useDoble, useSeQueda, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "@/components/academia/atlas/atlas.css";
import "./mente-3.css";

export const motor = DONDE;
const LADOS = ["e", "o", "n", "s", "ne", "no", "se", "so"] as const;

export default function Donde({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoDonde>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), s = e.van[ve], m = MAPAS_DONDE[s.m], visto = s.km !== null || acabo;
  const caja = useRef<HTMLDivElement>(null), hoja = useRef<HTMLDivElement>(null), hueco = useMedida(caja), letra = useLetras(caja), id = useId().replace(/\W/g, "");
  const [pin, setPin] = useState<Coordenada | null>(null), dedo = useRef<number | null>(null), doble = useDoble();
  useEffect(() => setPin(null), [ve]);
  // el mapa toma lo que su tierra pide y un poco más: en un teléfono de pie, uno ancho no se estira hasta enseñar medio mundo
  const [o, sur, este, n] = m.vista, forma = (aX(este) - aX(o)) / (aY(sur) - aY(n)), w = Math.round(Math.min(hueco.w, hueco.h * forma * 1.35)), h = Math.round(Math.min(hueco.h, (hueco.w / forma) * 1.35));
  const cam = useMemo(() => encuadrar(m.vista, w, h), [m, w, h]);
  const toca = (ev: PointerEvent) => {
    const r = hoja.current!.getBoundingClientRect(), x = Math.min(w - 4, Math.max(4, ev.clientX - r.left)), y = Math.min(h - 4, Math.max(4, ev.clientY - r.top));
    setPin([(x - cam.dx) / cam.k / GRADO, aLat((y - cam.dy) / cam.k)]);
  };
  const pone = (j: { x: number; y: number } | { i: number }) => {
    const antes = e.puntos;
    if (quieta || visto || !juega(j)) return;
    const l = t(lugarDe(s.l).nombre);
    if (s.bien) {
      suena.bien(s.km! <= m.justo ? 8 : 3);
      vuela(`+${e.puntos - antes}`, hoja.current?.querySelector(".mn-alfiler") ?? hoja.current, s.km! <= m.justo && !s.entre.length ? "mn-mucho" : "");
      di(tf("Bien: fue en {0}", l));
    } else {
      suena.no();
      di(tf("Fue en {0}, a {1} kilómetros", l, num(s.km!)));
    }
  };
  const aqui = () => pin && !doble() && pone({ x: Math.round(pin[0] * 1000), y: Math.round(pin[1] * 1000) });
  useEffect(() => ponPista(!visto && !s.ayuda ? () => {
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    di(s.entre.length ? tf("Quedan {0} por escoger", s.entre.length) : t("Está dentro del círculo"));
  } : null));
  useTeclas(quieta || visto || s.entre.length > 0, {
    tecla(q, ev) {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[q];
      if (q === "Enter" && pin) return aqui(), true;
      if (!d) return;
      const [x, y] = pin ? enPantalla(pin, cam) : [w / 2, h / 2], paso = ev.shiftKey ? 2 : 9;
      const a = Math.min(w - 4, Math.max(4, x + d[0] * paso)), b = Math.min(h - 4, Math.max(4, y + d[1] * paso));
      return setPin([(a - cam.dx) / cam.k / GRADO, aLat((b - cam.dy) / cam.k)]), true;
    },
  });
  const es = lugarDe(s.l), [ex, ey] = enPantalla(es.en, cam), puesto = s.en ?? pin, [px, py] = puesto ? enPantalla(puesto, cam) : [0, 0];
  // los nombres: primero los de los lugares, luego los de las tierras y los mares donde quepan
  const puntos = visto ? [{ id: s.l, i: -1, c: es.en }, ...s.entre.filter((l) => l !== s.l).map((l) => ({ id: l, i: s.entre.indexOf(l), c: lugarDe(l).en }))] : s.entre.map((l, i) => ({ id: l, i, c: lugarDe(l).en }));
  const rotulos = e.nivel === "dificil" && !visto ? [] : m.rotulos;
  const sitios = useMemo(() => {
    if (!w) return [];
    const l: Nombre[] = [
      ...puntos.map((p) => ({ id: p.id, ancho: medir(t(lugarDe(p.id).nombre), letra.aqui) + 12, alto: 22, x: enPantalla(p.c, cam)[0], y: enPantalla(p.c, cam)[1], aire: 9, lados: LADOS, fijo: true })),
      ...rotulos.map((r, i) => { const [x, y] = enPantalla(r.en, cam), z = medidaDeRotulo({ ...r, texto: t(r.texto) }, letra); return { id: `r${i}`, ancho: z.ancho, alto: z.alto, x, y, aire: 0, lados: ["c"] as const }; }),
    ];
    const van = repartir(l, w, h, visto && puesto ? [[px - 14, py - 34, px + 14, py + 4]] : []);
    return l.flatMap((x) => { const q = van.get(x.id); return q ? [{ x, q, c: cajaEn(x, q.lado) }] : []; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam, w, h, letra, ve, visto, s.entre.length, rotulos]);
  const cerco = s.ayuda && !s.entre.length && !visto ? { c: enPantalla(s.ayuda, cam), r: (m.vale * 0.98 * cam.k * GRADO) / (111.3 * Math.cos((s.ayuda[1] * Math.PI) / 180)) } : null;
  const dice = !visto ? "" : s.km === null ? tf("Fue en {0}", t(es.nombre)) : s.km <= m.justo ? tf("¡En el lugar! {0}", t(es.nombre)) : s.bien ? tf("Cerca: {0}, a {1} km", t(es.nombre), num(s.km)) : tf("Fue en {0}, a {1} km", t(es.nombre), num(s.km));
  return (
    <div className="mn-donde" data-fin={e.fin ?? undefined}>
      <div className="mn-carta mn-suceso" key={ve}><small>{acabo ? t(m.nombre) : tf("{0} de {1}", ve + 1, e.van.length)}{!acabo && ` · ${t(m.nombre)}`}</small><b data-no-traducir>{s.t}</b>{visto && <cite data-no-traducir>{t(s.ref)}</cite>}</div>
      <div className="mn-hueco" ref={caja}>
        {w > 40 && (
          <div
            ref={hoja} className="atl-lamina fj-mapa mn-mapa" data-quieto={visto || undefined} data-libre={(!visto && !s.entre.length) || undefined} style={{ width: w, height: h }} data-testid="donde-mapa"
            onPointerDown={(ev) => { if (quieta || visto || s.entre.length || dedo.current !== null || ev.button) return; dedo.current = ev.pointerId; agarra(ev.currentTarget, ev.pointerId); suena.toca(); toca(ev); }}
            onPointerMove={(ev) => dedo.current === ev.pointerId && !quieta && toca(ev)}
            onPointerUp={(ev) => { if (dedo.current === ev.pointerId) dedo.current = null; }}
            onPointerCancel={(ev) => { if (dedo.current === ev.pointerId) dedo.current = null; }}
          >
            <svg width={w} height={h} role="img" aria-label={t(m.nombre)}>
              <Tonos id={id} />
              <g transform={`translate(${cam.dx} ${cam.dy}) scale(${cam.k})`}><Tierra id={id} cerca={cam.k * 100} k={detalleDe(cam.k)} /></g>
              {sitios.map(({ x, q }) => x.id[0] === "r" && x.aire === 0 && <Rotulo key={x.id} r={{ ...rotulos[Number(x.id.slice(1))], texto: t(rotulos[Number(x.id.slice(1))].texto) }} x={x.x + q.dx} y={x.y + q.dy} />)}
              {cerco && <circle className="mn-cerco" cx={cerco.c[0]} cy={cerco.c[1]} r={cerco.r} />}
              {visto && puesto && s.km! > 2 && <line className="mn-lejos" data-bien={s.bien || undefined} x1={px} y1={py} x2={ex} y2={ey} pathLength={1} />}
            </svg>
            {puntos.map((p) => {
              const [x, y] = enPantalla(p.c, cam), si = visto && p.id === s.l, nombre = t(lugarDe(p.id).nombre);
              return visto ? <span key={p.id} className="mn-punto" data-si={si || undefined} style={{ left: x, top: y }} /> : <button key={p.id} type="button" className="mn-punto" style={{ left: x, top: y }} disabled={quieta} onClick={() => !doble() && pone({ i: p.i })} aria-label={nombre} data-testid={`donde-${p.i}`} />;
            })}
            {sitios.map(({ x, c }) => x.aire > 0 && <b key={x.id} className="mn-lugar" data-si={(visto && x.id === s.l) || undefined} style={{ left: c[0], top: c[1], width: x.ancho, height: x.alto }} aria-hidden={!visto || undefined}>{t(lugarDe(x.id).nombre)}</b>)}
            {puesto && !(visto && s.entre.length) && <MapPin className="mn-alfiler" data-puesto={visto || undefined} style={{ left: px, top: py }} aria-hidden="true" />}
          </div>
        )}
      </div>
      {acabo ? (
        <ol className="mn-repaso" aria-label={t("Dónde fue cada cosa")}>{e.van.map((x, i) => <li key={i} data-bien={x.bien || undefined} data-mal={x.bien === false || undefined}><p data-no-traducir>{x.t}</p><b>{t(lugarDe(x.l).nombre)} <cite data-no-traducir>{t(x.ref)}</cite></b></li>)}</ol>
      ) : leyendo ? (
        <div className="mn-listo" data-mal={!s.bien || undefined}><p>{dice}</p><Siguiente sigue={sigue} /></div>
      ) : (
        <div className="mn-estado mn-dice">
          {pin && !s.entre.length ? <button type="button" className="mn-aqui" disabled={quieta} onClick={aqui} data-testid="donde-aqui"><MapPin aria-hidden="true" /> ¡Aquí fue!</button> : <p>{s.entre.length ? t("Toca el punto donde pasó") : t("Toca el mapa donde pasó")}</p>}
          <Errores van={VIAJE[e.nivel].fallas - e.quedan} de={VIAJE[e.nivel].fallas} />
        </div>
      )}
    </div>
  );
}
