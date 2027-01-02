/** ¿Dónde fue?: se lee lo que pasó y se toca el mapa. El mapa es el del atlas de la academia. Las reglas están en shared/mente/donde.ts. */
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { MapPin } from "lucide-react";
import { DONDE, MAPAS_DONDE, VIAJE, lugarDe, type EstadoDonde } from "@shared/mente/donde";
import { GRADO, aLat, aX, aY, encuadrar, type Coordenada } from "@shared/academia-atlas";
import { Rotulo, Tierra, Tonos, detalleDe, medidaDeRotulo, useLetras, useMedida } from "@/components/academia/atlas/atlas";
import { cajaEn, enPantalla, medir, repartir, type Nombre } from "@/components/academia/atlas/dibujo";
import { t, tf } from "@/idioma/contexto";
import { anillo, chispas, quieto, vibra } from "@/games/chispa";
import { useSaltaFinal } from "./demas2-comun";
import { son } from "./demas2-sonido";
import { Errores, Siguiente, agarra, num, useDoble, useSeQueda, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "@/components/academia/atlas/atlas.css";
import "./mente-3.css";
import "./mente-demas2.css";

export const motor = DONDE;
const LADOS = ["e", "o", "n", "s", "ne", "no", "se", "so"] as const;
/** Cuándo cae el alfiler, cuándo llega la línea y cuándo se pasa al recorrido del final (ms). Los mismos van en mente-demas2.css. */
const CAE = 340, LLEGA = 1150, RUTA = 2600;

/** Los kilómetros que corren con la línea. */
function Cuenta({ km }: { km: number }) {
  const [v, pon] = useState(0);
  useEffect(() => {
    let id = 0;
    const t0 = performance.now() + CAE, paso = (ya: number) => {
      const u = Math.max(0, Math.min(1, (ya - t0) / (LLEGA - CAE)));
      pon(Math.round(km * u));
      if (u < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [km]);
  return <>{num(v)} km</>;
}

/** El final: el recorrido entero por la Biblia, lugar por lugar, en el orden en que salieron. */
function Recorrido({ e, w, h, id }: { e: EstadoDonde; w: number; h: number; id: string }) {
  const van = e.van.filter((x) => x.km !== null).map((x) => ({ l: x.l, bien: !!x.bien, c: lugarDe(x.l).en }));
  const xs = van.map((x) => x.c[0]), ys = van.map((x) => x.c[1]);
  let o = Math.min(...xs), es = Math.max(...xs), s = Math.min(...ys), n = Math.max(...ys);
  // que nunca se acerque tanto que no se sepa dónde se está
  const de = Math.max(0, 3.5 - (es - o)) / 2, dn = Math.max(0, 2.6 - (n - s)) / 2;
  (o -= de), (es += de), (s -= dn), (n += dn);
  const cam = encuadrar([o, s, es, n], w, h, { arriba: 44, derecha: 40, abajo: 28, izquierda: 40 }), pts = van.map((x) => enPantalla(x.c, cam));
  const letra = { ancho: (t: string) => t.length * 7.6 + 12 };
  const nombres = repartir(van.map((x, i) => ({ id: `${i}`, ancho: letra.ancho(t(lugarDe(x.l).nombre)), alto: 20, x: pts[i][0], y: pts[i][1] - 12, aire: 13, lados: LADOS })), w, h);
  useEffect(() => {
    const ids = van.map((x, i) => setTimeout(() => son.marca(x.bien ? i * 2 : 0), 200 + i * 260));
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="dm-ruta">
      <svg width={w} height={h} aria-hidden="true">
        <g transform={`translate(${cam.dx} ${cam.dy}) scale(${cam.k})`}><Tierra id={id} cerca={cam.k * 100} k={detalleDe(cam.k)} /></g>
        {pts.slice(1).map(([x, y], i) => <line key={i} className="dm-tramo" x1={pts[i][0]} y1={pts[i][1]} x2={x} y2={y} pathLength={1} style={{ animationDelay: `${300 + i * 260}ms` }} />)}
      </svg>
      {van.map((x, i) => <span key={i} className="dm-marca" data-bien={x.bien || undefined} style={{ left: pts[i][0], top: pts[i][1], animationDelay: `${120 + i * 260}ms` }}><i translate="no">{i + 1}</i></span>)}
      {van.map((x, i) => {
        const q = nombres.get(`${i}`);
        if (!q) return null;
        const a = lugarDe(x.l).nombre, c = cajaEn({ id: `${i}`, ancho: letra.ancho(t(a)), alto: 20, x: pts[i][0], y: pts[i][1] - 12, aire: 13, lados: LADOS }, q.lado);
        return <b key={i} className="dm-nombre" style={{ left: c[0], top: c[1], animationDelay: `${260 + i * 260}ms` }}>{t(a)}</b>;
      })}
    </div>
  );
}

export default function Donde({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoDonde>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), s = e.van[ve], m = MAPAS_DONDE[s.m], visto = s.km !== null || acabo;
  if (import.meta.env.DEV) Object.assign(window, { __donde: e });
  const caja = useRef<HTMLDivElement>(null), hoja = useRef<HTMLDivElement>(null), hueco = useMedida(caja), letra = useLetras(caja), id = useId().replace(/\W/g, "");
  const [pin, setPin] = useState<Coordenada | null>(null), dedo = useRef<number | null>(null), doble = useDoble();
  useEffect(() => setPin(null), [ve]);
  // lo contestado ahora (no al volver a abrir) se cuenta por partes: cae el alfiler, corre la línea y se enciende el lugar
  const [vivo, setVivo] = useState(-1), [apurada, setApurada] = useState(false), [ruta, setRuta] = useState(false), ids = useRef<number[]>([]);
  const escena = visto && vivo === ve && !quieto();
  useEffect(() => (setApurada(false), () => ids.current.forEach(clearTimeout)), [ve]);
  useEffect(() => {
    if (!acabo || quieto() || vivo < 0) return;
    const x = setTimeout(() => setRuta(true), RUTA);
    return () => clearTimeout(x);
  }, [acabo, vivo]);
  useSaltaFinal(acabo && vivo >= 0);
  // el mapa toma lo que su tierra pide y un poco más: en un teléfono de pie, uno ancho no se estira hasta enseñar medio mundo
  const [o, sur, este, n] = m.vista, forma = (aX(este) - aX(o)) / (aY(sur) - aY(n)), w = Math.round(Math.min(hueco.w, hueco.h * forma * 1.35)), h = Math.round(Math.min(hueco.h, (hueco.w / forma) * 1.55));
  const cam = useMemo(() => encuadrar(m.vista, w, h), [m, w, h]);
  const toca = (ev: PointerEvent) => {
    const r = hoja.current!.getBoundingClientRect(), x = Math.min(w - 4, Math.max(4, ev.clientX - r.left)), y = Math.min(h - 4, Math.max(4, ev.clientY - r.top));
    setPin([(x - cam.dx) / cam.k / GRADO, aLat((y - cam.dy) / cam.k)]);
  };
  const pone = (j: { x: number; y: number } | { i: number }) => {
    const antes = e.puntos;
    if (quieta || visto || !juega(j)) return;
    const l = t(lugarDe(s.l).nombre), justo = s.km! <= m.justo, llega = () => {
      const a = hoja.current?.querySelector(".mn-punto[data-si]") ?? hoja.current;
      if (s.bien) {
        suena.bien(justo ? 8 : 3);
        vuela(`+${e.puntos - antes}`, a, justo && !s.entre.length ? "mn-mucho" : "");
        if (a && !quieto()) {
          const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
          chispas(x, y, { n: justo ? 30 : 16, fuerza: justo ? 1.2 : 0.8 });
          anillo(x, y, justo ? 90 : 55);
        }
      } else suena.no();
    };
    di(s.bien ? tf("Bien: fue en {0}", l) : tf("Fue en {0}, a {1} kilómetros", l, num(s.km!)));
    if (quieto()) return llega();
    setVivo(ve);
    setApurada(false);
    ids.current.forEach(clearTimeout);
    ids.current = [
      window.setTimeout(() => {
        son.clava();
        vibra(20);
        hoja.current?.animate([{ translate: "0" }, { translate: "0 5px" }, { translate: "0 -3px" }, { translate: "0 1px" }, { translate: "0" }], 260);
        const a = hoja.current?.querySelector(".mn-alfiler")?.getBoundingClientRect();
        if (a) (chispas(a.left + a.width / 2, a.bottom - 3, { n: 14, colores: ["#d9c09a", "#f3e6cc", "#b99a6e"], fuerza: 0.6, arriba: 0.6 }), anillo(a.left + a.width / 2, a.bottom - 3, 34, "#f3e6cc"));
      }, CAE),
      window.setTimeout(son.traza, CAE + 60),
      window.setTimeout(llega, LLEGA),
    ];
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
      ...puntos.map((p) => ({ id: p.id, ancho: medir(t(lugarDe(p.id).nombre), letra.aqui) * 1.08 + 14, alto: 24, x: enPantalla(p.c, cam)[0], y: enPantalla(p.c, cam)[1], aire: 9, lados: LADOS, fijo: true })),
      ...rotulos.map((r, i) => { const [x, y] = enPantalla(r.en, cam), z = medidaDeRotulo({ ...r, texto: t(r.texto) }, letra); return { id: `r${i}`, ancho: z.ancho * 1.18 + 8, alto: z.alto + 5, x, y, aire: 0, lados: ["c"] as const }; }),
    ];
    const van = repartir(l, w, h, visto && puesto ? [[px - 14, py - 34, px + 14, py + 4]] : []);
    return l.flatMap((x) => { const q = van.get(x.id); return q ? [{ x, q, c: cajaEn(x, q.lado) }] : []; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam, w, h, letra, ve, visto, s.entre.length, rotulos]);
  const cerco = s.ayuda && !s.entre.length && !visto ? { c: enPantalla(s.ayuda, cam), r: (m.vale * 0.98 * cam.k * GRADO) / (111.3 * Math.cos((s.ayuda[1] * Math.PI) / 180)) } : null;
  // la cámara del mapa se acerca al tramo entre el alfiler y el lugar, sin sacar ninguno de la vista
  const zx = (px + ex) / 2, zy = (py + ey) / 2;
  const cabe = (p: number, o: number, tope: number, aire: number) => (p === o ? 2 : Math.max(1, (p < o ? o - aire : tope - aire - o) / Math.abs(p - o)));
  // (y sin cortar los nombres de las orillas: si no caben, se acerca apenas)
  const justo = escena && puesto ? Math.min(1.22, cabe(px, zx, w, 44), cabe(ex, zx, w, 60), cabe(py, zy, h, 50), cabe(ey, zy, h, 40)) : 1;
  const acerca = justo > 1 ? Math.max(1, sitios.reduce((z, { x, c }) => (x.aire > 0 ? Math.min(z, cabe(c[0], zx, w, 2), cabe(c[0] + x.ancho, zx, w, 2), cabe(c[1], zy, h, 2), cabe(c[1] + x.alto, zy, h, 2)) : z), justo)) : justo;
  const dice = !visto ? "" : s.km === null ? tf("Fue en {0}", t(es.nombre)) : s.km <= m.justo ? tf("¡En el lugar! {0}", t(es.nombre)) : s.bien ? tf("Cerca: {0}, a {1} km", t(es.nombre), num(s.km)) : tf("Fue en {0}, a {1} km", t(es.nombre), num(s.km));
  return (
    <div className="mn-donde" data-fin={e.fin ?? undefined}>
      <div className="mn-carta mn-suceso" key={ve}><small>{acabo ? t(m.nombre) : tf("{0} de {1}", ve + 1, e.van.length)}{!acabo && ` · ${t(m.nombre)}`}</small><b data-no-traducir>{s.t}</b>{visto && <cite data-no-traducir>{t(s.ref)}</cite>}</div>
      <div className="mn-hueco" ref={caja}>
        {w > 40 && (
          <div
            ref={hoja} className="atl-lamina fj-mapa mn-mapa" data-escena={escena || undefined} data-apurada={apurada || undefined} data-quieto={visto || undefined} data-libre={(!visto && !s.entre.length) || undefined} style={{ width: w, height: h }} data-testid="donde-mapa"
            onPointerDown={(ev) => { if (escena) setApurada(true); if (quieta || visto || s.entre.length || dedo.current !== null || ev.button) return; dedo.current = ev.pointerId; agarra(ev.currentTarget, ev.pointerId); suena.toca(); toca(ev); }}
            onPointerMove={(ev) => dedo.current === ev.pointerId && !quieta && toca(ev)}
            onPointerUp={(ev) => { if (dedo.current === ev.pointerId) dedo.current = null; }}
            onPointerCancel={(ev) => { if (dedo.current === ev.pointerId) dedo.current = null; }}
          >
            <div className="dm-lente" style={{ transformOrigin: `${zx}px ${zy}px`, "--z": acerca } as CSSProperties}>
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
            {escena && [0, 1, 2].map((i) => <i key={`${ve}o${i}`} className="dm-onda" data-bien={s.bien || undefined} style={{ left: ex, top: ey, animationDelay: `${LLEGA + i * 220}ms` }} aria-hidden="true" />)}
            {/* en fácil el nombre también se puede tocar: es más grande que el punto */}
            {sitios.map(({ x, c }) => x.aire > 0 && <b key={x.id} className="mn-lugar" data-si={(visto && x.id === s.l) || undefined} data-toca={(!visto && s.entre.length > 0) || undefined} onClick={!visto && s.entre.length ? () => !doble() && pone({ i: s.entre.indexOf(x.id) }) : undefined} style={{ left: c[0], top: c[1], width: x.ancho, height: x.alto }} aria-hidden={!visto || undefined}>{t(lugarDe(x.id).nombre)}</b>)}
            {puesto && !(visto && s.entre.length && !escena) && <MapPin key={visto ? `c${ve}` : "a"} className="mn-alfiler" data-puesto={visto || undefined} style={{ left: px, top: py }} aria-hidden="true" />}
            {escena && puesto && s.km! > 2 && <em className="dm-km" data-bien={s.bien || undefined} translate="no" style={{ left: Math.max(36, Math.min(w - 36, zx)), top: Math.max(16, Math.min(h - 16, zy)) }}><Cuenta km={s.km!} /></em>}
            </div>
            {ruta && <Recorrido e={e} w={w} h={h} id={id} />}
          </div>
        )}
      </div>
      {acabo ? (
        <ol className="mn-repaso" aria-label={t("Dónde fue cada cosa")}>{e.van.map((x, i) => <li key={i} style={{ "--i": i } as CSSProperties} data-bien={x.bien || undefined} data-mal={x.bien === false || undefined}><p data-no-traducir>{x.t}</p><b>{t(lugarDe(x.l).nombre)} <cite data-no-traducir>{t(x.ref)}</cite></b></li>)}</ol>
      ) : leyendo ? (
        <div className="mn-listo" data-mal={!s.bien || undefined} data-escena={(escena && !apurada) || undefined}><p>{dice}</p><Siguiente sigue={sigue} /></div>
      ) : (
        <div className="mn-estado mn-dice">
          {pin && !s.entre.length ? <button type="button" className="mn-aqui" disabled={quieta} onClick={aqui} data-testid="donde-aqui"><MapPin aria-hidden="true" /> ¡Aquí fue!</button> : <p>{s.entre.length ? t("Toca el punto donde pasó") : t("Toca el mapa donde pasó")}</p>}
          <Errores van={VIAJE[e.nivel].fallas - e.quedan} de={VIAJE[e.nivel].fallas} />
        </div>
      )}
    </div>
  );
}
