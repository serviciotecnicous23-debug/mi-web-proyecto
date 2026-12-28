/** De generación en generación: los árboles de las familias de la Biblia. Las reglas están en shared/mente/familias.ts. */
import { useEffect, useMemo, useRef, useState } from "react";
import { FAMILIAS, HUECOS, nombreEn, type EstadoFamilias, type Rama } from "@shared/mente/familias";
import { t, tf } from "@/idioma/contexto";
import { Errores, Siguiente, sacude, useArrastre, useAviso, useSeQueda, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-3.css";

export const motor = FAMILIAS;

export default function Familias({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoFamilias>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), r = e.ramas[ve], caja = useRef<HTMLDivElement>(null);
  const [quien, setQuien] = useState<number | null>(null), [lugar, setLugar] = useState<number | null>(null), [nuevo, setNuevo] = useState<number | null>(null);
  const [aviso, avisa] = useAviso(di);
  useEffect(() => (setQuien(null), setLugar(null), setNuevo(null)), [ve]);
  const pone = (g: number, d: number) => {
    const antes = e.puntos, donde = caja.current?.querySelector(`[data-lugar="${d}"]`), n = nombreEn(r, g);
    setQuien(null);
    setLugar(null);
    if (quieta || !juega({ g, d })) return;
    if (r.puesto[d] === g) {
      suena.bien(Math.min(8, e.hilo));
      vuela(`+${e.puntos - antes}`, donde, e.hilo > 5 ? "mn-mucho" : "");
      setNuevo(d);
      di(tf("Bien: {0}", n));
    } else {
      suena.no();
      sacude(donde ? [donde] : null);
      avisa(tf(g < r.gente.length ? "{0} no va ahí" : "{0} no es de esta familia", n));
    }
  };
  const tocaNombre = (g: number) => (lugar !== null ? pone(g, lugar) : (suena.toca(), setQuien(quien === g ? null : g)));
  const tocaLugar = (d: number) => (quien !== null ? pone(quien, d) : (suena.toca(), setLugar(lugar === d ? null : d)));
  const { con, mano, vuelo } = useArrastre(quieta, { toca: tocaNombre, suelta: (g, en) => (en ? pone(g, Number(en.dataset.lugar)) : setQuien(g)) });
  useEffect(() => ponPista(!acabo && r.puesto.includes(null) ? () => {
    const d = r.puesto.indexOf(null);
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setNuevo(d);
    setQuien(null);
    setLugar(null);
    di(tf("{0} ya está en su lugar", nombreEn(r, r.puesto[d]!)));
  } : null));
  useTeclas(quieta, { tecla: (q) => (q === "Escape" && (quien !== null || lugar !== null) ? (setQuien(null), setLugar(null), true) : undefined) });
  return (
    <div className="mn-familias" data-fin={e.fin ?? undefined} data-hecho={leyendo || undefined}>
      <div className="mn-estado mn-dice"><p data-aviso={(!!aviso && !acabo) || undefined}>{acabo ? "" : aviso || tf("Familia {0} de {1}", ve + 1, e.ramas.length)}</p>{!acabo && <Errores van={HUECOS[e.nivel].fallas - e.quedan} de={HUECOS[e.nivel].fallas} />}</div>
      <div className="mn-arboles" ref={caja}>
        {(acabo ? e.ramas : [r]).map((y) => (
          <section key={y.id} className="mn-arbol">
            <h2 data-no-traducir>{y.t} <cite>{t(y.ref)}</cite></h2>
            {y.casas.some((c) => c.esposa) && <p className="mn-lazo"><i aria-hidden="true" />{t("Lazo dorado: sus esposas")}</p>}
            <Ramas r={y} lleno={acabo} quieta={quieta} lugar={lugar} nuevo={y === r ? nuevo : null} toca={tocaLugar} />
          </section>
        ))}
      </div>
      {!acabo && (leyendo ? <div className="mn-listo"><p>{r.fallas || r.ayudas ? t("¡Ya están todos!") : t("¡Todos, y sin fallar!")}</p><Siguiente sigue={sigue}>{t("Otra familia")}</Siguiente></div> : (
        <div className="mn-nombres-f" role="group" aria-label="Los nombres que faltan">
          {r.mano.map((g) => <button key={g} type="button" className="mn-placa" data-mano={mano === g || undefined} aria-pressed={quien === g} disabled={quieta} {...con(g)} data-no-traducir data-testid={`familias-g${g}`}>{nombreEn(r, g)}</button>)}
        </div>
      ))}
      <div className="mn-vuelo mn-llevo" ref={vuelo} aria-hidden="true">{mano !== null && <span className="mn-placa">{nombreEn(r, mano)}</span>}</div>
    </div>
  );
}

/** El árbol: cada casa con su gente y, debajo, sus hijos. Los que no tienen hijos cuelgan en columna cuando son varios. */
function Ramas({ r, lleno, quieta, lugar, nuevo, toca }: { r: Rama; lleno: boolean; quieta: boolean; lugar: number | null; nuevo: number | null; toca: (d: number) => void }) {
  const hijos = useMemo(() => r.casas.map((_, c) => r.casas.flatMap((x, i) => (x.de === c ? [i] : []))), [r.casas]);
  const cuelgan = (c: number) => hijos[c].length > 1 && hijos[c].every((h) => !hijos[h].length && r.casas[h].g.length === 1) && (r.casas[c].de >= 0 || hijos[c].length > 3);
  /** Cuántas columnas pide una casa. */
  const ancho = (c: number): number => (cuelgan(c) || !hijos[c].length ? 1 : hijos[c].reduce((s, h) => s + ancho(h), 0));
  const dicho = (c: number, d: number) => {
    const otro = r.casas[c].g.find((x) => x !== d), padres = r.casas[c].de < 0 ? [] : r.casas[r.casas[c].de].g.flatMap((x) => (r.puesto[x] === null ? [] : [nombreEn(r, r.puesto[x]!)]));
    if (otro !== undefined && r.puesto[otro] !== null) return tf("Falta la pareja de {0}", nombreEn(r, r.puesto[otro]!));
    if (r.casas[c].de < 0) return t("Falta quien empieza la familia");
    if (r.casas[c].esposa) return padres.length ? tf("Falta una esposa de {0}", padres[0]) : t("Falta una esposa");
    return padres.length ? tf("Falta alguien que nació de {0}", padres.join(", ")) : t("Falta alguien de la familia");
  };
  const lugarDe = (c: number, d: number) => {
    const g = r.puesto[d] ?? (lleno ? d : null), cara = g === null ? "" : r.retratos[g];
    return g === null ? (
      <button key={d} type="button" className="mn-falta" data-lugar={d} aria-pressed={lugar === d} disabled={quieta} onClick={() => toca(d)} aria-label={dicho(c, d)} data-testid={`familias-d${d}`}>{r.casas[c].esposa ? <small>{t("esposa")}</small> : "?"}</button>
    ) : (
      <span key={d} className="mn-placa" data-dado={r.dados.includes(d) || undefined} data-nuevo={d === nuevo || undefined} data-falto={r.puesto[d] === null || undefined}>{cara && <img src={`/arte-juegos/v1/retratos/cara/${cara}.webp`} alt="" width={40} height={40} />}<b data-no-traducir>{r.gente[g]}</b></span>
    );
  };
  const casa = (c: number): React.ReactNode => (
    <div key={c} className="mn-casa" style={{ flexGrow: ancho(c) }}>
      <div className="mn-pareja" data-dos={r.casas[c].g.length > 1 || undefined}>{r.casas[c].g.map((d) => lugarDe(c, d))}</div>
      {hijos[c].length > 0 && <div className="mn-hijos" data-cuelga={cuelgan(c) || undefined} data-esposas={r.casas[hijos[c][0]].esposa}>{hijos[c].map(casa)}</div>}
    </div>
  );
  return <div className="mn-ramas" data-ancho={ancho(0)}>{casa(0)}</div>;
}
