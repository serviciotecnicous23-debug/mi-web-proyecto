/**
 * El campamento de «Las doce tribus»: el tabernáculo en el centro y, alrededor, cada tribu junto a su bandera (Números 2:2).
 * Ya trae su propia carga: se puede poner directo o con `lazy`. Las banderas las dibuja la escena; los nombres y los puntos van encima,
 * centrados en los lugares que avisa `lugares` (en píxeles, desde la esquina de arriba a la izquierda). Avisa solo el lugar final de
 * cada movimiento: con `transition: transform .7s`, el letrero acompaña a la cámara.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { campamento, formaDe, nivelDe, sitios } from "./campamento-plan";
import { Escenario, useNoche, type Tapa } from "./Escenario";

export type TribuEnCampo = { n: number; id: string; nombre: string; color: string; puntos: number };
export type FaseCampo = "preparar" | "pregunta" | "robo" | "revelar" | "fin";
export type Lugar = { n: number; x: number; y: number };
export type DatoCampo = { tribus: TribuEnCampo[]; turno: number | null; fase: FaseCampo; gano: { tribu: number; como: "turno" | "robo" } | null; /** Las que acertaron, si contestan todas. */ suman?: number[]; ganadoras: number[]; avisa: (p: Lugar[]) => void };

const carga = () => import("./campamento3d").then((m) => ({ AIRE: m.AIRE, crea: (e: ConstructorParameters<typeof m.Campamento3D>[0]) => new m.Campamento3D(e) }));

/** El campamento dibujado, con las mismas banderas y los mismos lugares: se ve mientras llega el 3D, o siempre si el aparato no puede. */
function Quieto({ tribus, turno, ganadoras, noche, ancho: w, alto: h, tapa, avisa }: { tribus: TribuEnCampo[]; turno: number | null; ganadoras: number[]; noche: boolean; ancho: number; alto: number; tapa?: Tapa; avisa: (p: Lugar[]) => void }) {
  const ids = tribus.map((t) => t.id).join(), forma = formaDe(w, h, tapa), arriba = tapa?.arriba ?? 0, hay = h - arriba - (tapa?.abajo ?? 0);
  const puestas = useMemo(() => {
    const u = forma === "alta" ? Math.min(w / 11, hay / 19) : forma === "franja" && tribus.length > 3 ? Math.min(w / 25, hay / 5.6) : Math.min(w / (forma === "media" ? 15.2 : 20.5), hay / 9.6);
    return sitios(ids ? ids.split(",") : [], forma).map((s) => { const k = u * (1 + s.z * 0.035); return { x: w / 2 + s.x * k, y: arriba + hay * 0.58 + s.z * u * 0.6, k, atras: s.atras }; });
  }, [ids, forma, w, hay, arriba]);
  useEffect(() => void (w && avisa(puestas.map((p, i) => ({ n: tribus[i].n, x: Math.round(Math.min(w - 56, Math.max(56, p.x))), y: Math.round(Math.min(h - 15, Math.max(15, p.atras ? p.y - p.k * 2.85 - 14 : p.y + p.k * 1.3 + 12))) })))), [puestas]); // eslint-disable-line react-hooks/exhaustive-deps
  const orden = puestas.map((p, i) => ({ ...p, t: tribus[i], i })).sort((a, b) => a.y - b.y);
  if (!w) return null;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {orden.map(({ x, y, k, t, i }) => (
        <g key={t.n} transform={`translate(${x} ${y}) scale(${k})`} opacity={turno === null || turno === t.n || ganadoras.includes(t.n) ? 1 : 0.86}>
          {(turno === t.n || ganadoras.includes(t.n)) && <ellipse rx="2.3" ry="1.3" fill="#ffe3a0" fillOpacity=".22" stroke="#ffe3a0" strokeWidth=".06" />}
          {campamento(i).filter((c) => c.nivel <= nivelDe(t.puntos) && (c.que === "tienda" || c.que === "negra" || c.que === "pabellon")).sort((a, b) => a.z - b.z).map((c, j) => (
            <g key={j} transform={`translate(${c.x} ${c.z * 0.6}) scale(${c.que === "pabellon" ? 1.25 : 0.8})`}>
              <path d="M-.46 0-.4-.26.4-.26.46 0Z" fill={c.que === "negra" ? "#5a463d" : "#efe3c8"} />
              <path d="M-.5-.2-.36-.5Q0-.44.36-.5L.5-.2Q0-.26-.5-.2Z" fill={t.color} />
              <path d="M-.44-.35Q0-.39.44-.35L.47-.28Q0-.33-.47-.28Z" fill="#f6ecd4" />
              <path d="M-.1 0-.08-.2.08-.2.1 0Z" fill={noche ? "#ffb55a" : "#3b271a"} />
            </g>
          ))}
          <path d="M-.9 0V-2.8" stroke="#7d5832" strokeWidth=".06" strokeLinecap="round" />
          <circle cx="-.9" cy="-2.83" r=".07" fill="#e8b550" />
          <path d="M-.88-2.72Q-.3-2.9.25-2.7T1-2.74L.84-2.14 1-1.54Q.5-1.42 0-1.56T-.88-1.5Z" fill={t.color} stroke="#e6b650" strokeWidth=".05" />
          <image href={`/arte-juegos/v1/tribus/${t.id}.webp`} x="-.45" y="-2.62" width=".96" height=".96" />
        </g>
      ))}
    </svg>
  );
}

export default function Campamento({ tribus, turno, fase, gano, suman, ganadoras, lugares, noche, tapa }: Omit<DatoCampo, "avisa"> & { lugares?: (p: Lugar[]) => void; noche?: boolean; tapa?: Tapa }) {
  const avisa = useRef(lugares), deNoche = useNoche(noche), [mide, setMide] = useState([0, 0]);
  avisa.current = lugares;
  // quien la usa arma estas listas en cada dibujo: solo cuenta que cambie lo que dicen
  const clave = JSON.stringify([tribus.map((t) => [t.n, t.id, t.nombre, t.color, t.puntos]), turno, fase, gano, suman, ganadoras]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const dato = useMemo<DatoCampo>(() => ({ tribus, turno, fase, gano, suman, ganadoras, avisa: (p) => avisa.current?.(p) }), [clave]);
  return (
    <Escenario nombre="campamento" carga={carga} dato={dato} noche={deNoche} tapa={tapa} alMedir={(a, b) => setMide([a, b])}>
      <Quieto tribus={dato.tribus} turno={turno} ganadoras={dato.ganadoras} noche={deNoche} ancho={mide[0]} alto={mide[1]} tapa={tapa} avisa={dato.avisa} />
    </Escenario>
  );
}
