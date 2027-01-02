/** «Rumbo a la tierra prometida»: el campo con su marcador, la barra de luces de la fuerza y la tarjeta entre una parada y otra. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Flag } from "lucide-react";
import type { Suceso } from "@shared/arcade/base";
import { CANAAN, GOLPES, HOYOS, RETOS, hoyoDe, type EstadoCanaan } from "@shared/arcade/canaan";
import { t, tf } from "@/idioma/contexto";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { Bucle } from "./bucle";
import { AIRE_CANAAN, COLORES, Canaan3D } from "./canaan3d";
import { Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { musica, suena } from "./sonido";
import type { PropsDePantalla } from "./tipos";

/** Lo que pasó en cada parada, contado en una línea. */
const PASO: Record<string, string> = {
  rameses: "Una noche, el pueblo entero salió de aquí a pie, con sus niños.",
  mar: "Dios abrió el mar, y pasaron en seco con el agua a los dos lados.",
  mara: "El agua era amarga. Dios le mostró un árbol a Moisés, y al echarlo en el agua se volvió dulce.",
  elim: "Doce fuentes y setenta palmeras: aquí descansaron junto al agua.",
  mana: "Por la mañana, el suelo amaneció cubierto de maná: pan para cada día.",
  horeb: "Tenían sed. Moisés golpeó la peña, y de ella salió agua para todos.",
  sinai: "Dios descendió sobre la cumbre del monte, y Moisés subió a encontrarse con él.",
  escol: "Los que fueron a ver la tierra cortaron un racimo tan grande que lo cargaron entre dos.",
  jordan: "El río se detuvo, y todo Israel cruzó en seco a la tierra prometida.",
};
const LUCES = 12;
const vista = (e: EstadoCanaan, fuerza: number) => ({
  fase: e.fase, k: e.k, turno: e.turno, golpes: e.golpes, total: e.cuenta.golpes ?? 0, prov: e.cuenta.provisiones ?? 0, luces: Math.ceil((fuerza / 63) * LUCES), primera: !e.k && !e.turno && !e.golpes, fin: e.fin !== null, ultimo: e.k === e.hoyos.length - 1 && e.turno === e.gente - 1,
});
const quienEs = (i: number) => (i ? tf("Amigo {0}", i + 1) : t("Tú"));
/** Cómo se llama lo que hizo. */
const como = (g: number, par: number) => (g === 1 ? t("¡Hoyo en uno!") : g > GOLPES ? t("Seguimos adelante") : g <= par - 2 ? t("¡Dos bajo par!") : g === par - 1 ? t("¡Uno bajo par!") : g === par ? t("¡En el par!") : g === par + 1 ? t("Uno sobre el par") : tf("{0} sobre el par", g - par));

export default function Canaan({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Canaan3D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number; largo?: boolean } | null>(null);
  const puntos = useRef<HTMLElement>(null);
  const [capa, vuela] = useVuelan();
  const visto = useRef(0);
  const fin = useRef(false);
  const seguidas = useRef(0);
  const bucle = useRef<Bucle<EstadoCanaan>>(null!);
  const mano = useRef<Canaan3D | null>(null);
  const pasa = useRef<(s: Suceso, x: number, y: number) => void>(() => {});
  bucle.current ??= new Bucle(CANAAN, inicio, () => mano.current!.mando(), (s) => mano.current!.suceso(s));
  const b = bucle.current, e = b.e;
  const [v, setV] = useTablero(vista(e, 0));
  b.pausa = pausa || !lista;

  pasa.current = (s, x, y) => {
    const { t: que, n = 0, k } = s, h = hoyoDe(e);
    if (que === "golpe") {
      suena.pala(Math.round(n / 8));
      seguidas.current = 0;
      navigator.vibrate?.(12);
    } else if (que === "pared") suena.toque();
    else if (que === "choca") {
      if (k === "oveja" || k === "codorniz") suena.junta(3, true);
      else if (k === "cantaro") suena.grieta();
      else if (k === "racimo") suena.fruta(4);
      else suena.hondo();
      navigator.vibrate?.(10);
    } else if (que === "provision") {
      suena.luz(seguidas.current++);
      vuela(`+${n}`, x, y, "regalo");
    } else if (que === "agua") {
      suena.chapoteo(1);
      vuela(t("Al agua: un golpe más"), x, y, "alerta");
    } else if (que === "vuelve") suena.toque();
    else if (que === "copa") {
      (n <= h.par ? suena.triunfo : suena.regalo)();
      setAviso({ t: como(n, h.par), n: Date.now() });
      navigator.vibrate?.([30, 30, 60]);
    } else if (que === "recoge") {
      suena.pena();
      setAviso({ t: t("Seguimos adelante"), n: Date.now() });
    } else if (que === "parada") {
      setAviso(null);
      suena.zumba();
    } else if (que === "llega") {
      suena.triunfo();
      setAviso({ t: t("¡Llegaste a la tierra prometida!"), n: Date.now(), largo: true });
    }
  };
  const cuadro = () => {
    if (visto.current !== e.puntos) {
      visto.current += Math.ceil((e.puntos - visto.current) / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV(vista(e, mano.current?.apunta?.fuerza ?? 0));
    // después del último hoyo no hace falta la tarjeta: sigue el final
    if (e.fin === null && e.fase === "tarjeta" && e.k === e.hoyos.length - 1 && e.turno === e.gente - 1) mano.current?.sigamos();
    if (e.fin === null || fin.current || mano.current?.contando) return;
    fin.current = true;
    const c = e.cuenta, suma = e.tarjeta.map((x) => x.reduce((s, g) => s + g, 0)), menos = Math.min(...suma), ganan = suma.flatMap((x, i) => (x === menos ? [i] : [])), par = e.hoyos.reduce((s, i) => s + HOYOS[i].par, 0), r = RETOS[e.reto - 1];
    setTimeout(() => alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.gente > 1 ? (ganan.length > 1 ? "¡Quedaron empatados!" : ganan[0] ? tf("¡Ganó {0}!", quienEs(ganan[0])) : "¡Ganaste!") : e.fin === 1 ? (r ? "¡Lo lograste!" : "¡Llegaste a la tierra prometida!") : r?.provisiones && suma[0] <= r.golpes ? "Faltaron provisiones" : e.fin ? "¡Estuviste cerca!" : "El camino fue largo",
      filas: e.gente > 1 ? suma.map((x, i) => ({ t: quienEs(i), v: tf("{0} golpes", x) })) : [{ t: r ? "Golpes, de los que tenías" : "Golpes, contra el par", v: `${num(suma[0])} / ${num(r?.golpes ?? par)}` }, { t: "Provisiones", v: num(c.provisiones ?? 0) }, { t: "Hoyos bajo par", v: num(c.bajoPar ?? 0) }, { t: "Hoyos en uno", v: num(c.enUno ?? 0) }],
    }), 450);
  };
  const cuadroYa = useRef(cuadro);
  cuadroYa.current = cuadro;

  useEffect(() => {
    if (!mesa) return;
    let viva = true;
    void mesa.listas().then(() => viva && setLista(true));
    return () => {
      viva = false;
    };
  }, [mesa]);
  useEffect(() => (lista && !pausa ? musica("huerto-3", 0.22) : undefined), [lista, pausa]);
  useEffect(() => void (pausa && mesa?.descansa()), [pausa, mesa]);
  useEffect(() => {
    if (!mesa) return;
    const baja = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).closest?.("button") && (ev.key === " " || ev.key === "Enter")) return;
      const f = ev.shiftKey ? 1 : 4, k = ev.key, q = /^(arrowleft|a)$/i.test(k) ? [-f, 0] : /^(arrowright|d)$/i.test(k) ? [f, 0] : /^(arrowup|w)$/i.test(k) ? [0, 2] : /^(arrowdown|s)$/i.test(k) ? [0, -2] : k === " " || k === "Enter" ? [0, 0] : null;
      if (!q) return;
      mesa.tecla(q[0], q[1], !q[0] && !q[1]);
      ev.preventDefault();
    };
    addEventListener("keydown", baja);
    return () => removeEventListener("keydown", baja);
  }, [mesa]);

  const h = hoyoDe(e), r = RETOS[e.reto - 1], tarjeta = v.fase === "tarjeta" && !v.fin && !v.ultimo && !pausa, hizo = e.tarjeta[v.turno]?.[v.k] ?? 0;
  /** El último en tirar cierra el hoyo: ahí se cuenta la parada y se pasa a la que sigue. */
  const cierra = v.turno === e.gente - 1;
  return (
    <Lienzo<Canaan3D>
      juego="canaan" aire={AIRE_CANAAN} lista={lista} espera="Recogiendo las tiendas…"
      crea={(x) => new Canaan3D(x, b, { suceso: (s, x1, y1) => pasa.current(s, x1, y1), cuadro: () => cuadroYa.current() })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba ac-arriba-golf">
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila ac-golf">
            <span className="ac-dato" data-testid="golf-hoyo"><Flag aria-hidden="true" /><span>{t(h.nombre)}</span></span>
            <span className="ac-dato ac-corto"><small>{t("Par")}</small> <b translate="no">{h.par}</b></span>
            <span className="ac-dato ac-corto" data-testid="golf-golpes"><small>{t("Golpes")}</small> <b translate="no">{v.golpes}{r && e.hoyos.length < 2 ? `/${r.golpes}` : ""}</b></span>
          </div>
          {(e.gente > 1 || r?.provisiones || e.hoyos.length > 1) && (
            <div className="ac-fila ac-golf">
              {e.gente > 1 && <span className="ac-dato ac-turno" style={{ "--bola": COLORES[v.turno] } as CSSProperties} data-testid="golf-turno"><i aria-hidden="true" />{quienEs(v.turno)}</span>}
              {e.hoyos.length > 1 && <span className="ac-paradas" role="img" aria-label={tf("Hoyo {0} de {1}", v.k + 1, e.hoyos.length)}>{e.hoyos.map((_, i) => <i key={i} data-va={i < v.k ? "ya" : i === v.k ? "aqui" : undefined} />)}</span>}
              <span className="ac-dato ac-con ac-prov"><img src="/arte-juegos/v1/accion/re-pan.webp" alt={t("Provisiones")} width={24} height={24} /><b translate="no">{v.prov}{r?.provisiones ? `/${r.provisiones}` : ""}</b></span>
            </div>
          )}
        </div>
      }
      abajo={
        <div data-orilla="abajo" className="ac-abajo ac-golpe">
          <div className="ac-luces" data-si={v.luces > 0 || undefined} role="img" aria-label={t("Fuerza del golpe")} data-testid="golf-fuerza">
            <b aria-hidden="true" style={{ background: `radial-gradient(circle at 34% 28%, #fff, ${COLORES[e.gente > 1 ? v.turno : 0]} 46%, #6d6a64)` }} />
            {Array.from({ length: LUCES }, (_, i) => <i key={i} data-si={i < v.luces || undefined} />)}
          </div>
        </div>
      }
    >
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {lista && v.primera && !v.luces && v.fase === "apunta" && !pausa && <p className="ac-pista ac-pista-golf" role="status">{t("Arrastra hacia atrás y suelta.")}</p>}
      {aviso && !tarjeta && <p className={`ac-cartel ac-cartel-golf${aviso.largo ? " ac-cartel-largo" : ""}`} key={aviso.n} role="status" onAnimationEnd={() => setAviso(null)}>{aviso.t}</p>}
      {tarjeta && (
        <div className="ac-tarjeta">
          <div role="dialog" aria-modal="true" aria-labelledby="golf-t" data-testid="golf-tarjeta">
            <small>{t(h.nombre)}</small>
            <h2 id="golf-t">{como(hizo, h.par)}</h2>
            {cierra && <p>{t(PASO[h.id])} <cite>{t(h.ref)}</cite></p>}
            <div className="ac-hoyos" role="table" aria-label={t("La tarjeta")} style={{ "--n": e.hoyos.length } as CSSProperties}>
              <div role="row"><b role="rowheader">{t("Par")}</b>{e.hoyos.map((i, j) => <span role="cell" key={i} data-aqui={j === v.k || undefined} translate="no">{HOYOS[i].par}</span>)}</div>
              {e.tarjeta.map((fila, i) => (
                <div role="row" key={i}>
                  <b role="rowheader">{e.gente > 1 ? <><i aria-hidden="true" style={{ background: COLORES[i] }} />{quienEs(i)}</> : t("Golpes")}</b>
                  {e.hoyos.map((q, j) => <span role="cell" key={q} data-hizo={fila[j] === undefined ? undefined : fila[j] < HOYOS[q].par ? "bien" : fila[j] === HOYOS[q].par ? "par" : "mas"} data-aqui={j === v.k || undefined} translate="no">{fila[j] === undefined ? "·" : fila[j] > GOLPES ? "–" : fila[j]}</span>)}
                </div>
              ))}
            </div>
            <button type="button" className="jg-jugar" autoFocus onClick={() => mano.current?.sigamos()} data-testid="golf-sigue">
              {!cierra ? tf("Le toca a {0}", quienEs(v.turno + 1)) : tf("Sigue: {0}", t(HOYOS[e.hoyos[v.k + 1]]?.nombre ?? h.nombre))} <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </Lienzo>
  );
}
