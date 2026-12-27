/** Lo que comparten las pantallas de «Las siete columnas»: el sabio que habla, la lámpara de aceite y el nombre de cada estrella. */
import { useEffect, useRef, useState } from "react";
import { CAMINO_SABIO, COLUMNAS, FINAL, REINA, TEXTO_META, deCapitulo, type Lampara } from "@shared/sabio-columnas";
import { t, tf } from "@/idioma/contexto";

export const ARTE_SABIO = "/arte-juegos/v1/sabio/";
/** De quién es una lámpara: su sabio (o la reina), sus libros y lo que cuenta. */
export function deQuien(k: number): { quien: string; nombre: string; libros: string; luz: string; lampara: Lampara } {
  const d = deCapitulo(k);
  if (!d) return REINA;
  const c = COLUMNAS[d.columna];
  return { ...c, lampara: c.lamparas[d.lampara] };
}
export const capitulo = (k: number) => CAMINO_SABIO.historia!.capitulos[k];
export const estrellasDeLampara = (k: number) => [t("Enciende la lámpara"), ...capitulo(k).metas.map(([id, n]) => tf(TEXTO_META[id], n))];
export const ES_LA_ULTIMA = (k: number) => k === FINAL;

/** La pintura del sabio, que habla mientras `habla` (y se queda quieto donde empezó, porque el clip vuelve a su primer cuadro). */
export function Sabio({ quien, habla = true }: { quien: string; habla?: boolean }) {
  const v = useRef<HTMLVideoElement>(null), hablando = useRef(habla);
  hablando.current = habla;
  const [quieta] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData);
  const [anda, setAnda] = useState(false);
  useEffect(() => setAnda(false), [quien]);
  useEffect(() => {
    if (habla) void v.current?.play().catch(() => undefined);
  }, [habla, quien]);
  return (
    <div className="sj-sabio">
      <img src={`${ARTE_SABIO}sg-${quien}.webp`} alt="" width={720} height={720} />
      {!quieta && <video key={quien} ref={v} src={`${ARTE_SABIO}sg-${quien}.mp4`} data-anda={anda || undefined} muted playsInline preload="auto" aria-hidden="true" onPlaying={() => setAnda(true)} onEnded={(ev) => hablando.current && void ev.currentTarget.play().catch(() => undefined)} />}
    </div>
  );
}

/** La lámpara de aceite. */
export const Candil = ({ luz }: { luz?: boolean }) => (
  <svg className="sj-candil" viewBox="0 0 48 40" data-luz={luz || undefined} aria-hidden="true">
    <path className="llama" d="M38 1c4 5 6 8 6 11.500a6 6 0 0 1-12 0C32 9 35 6 38 1z" />
    <path d="M4 26c0-2.500 3-4 6-4 2-3.500 6-5 10-5s7 1.500 9 4l9-3c2-.7 4 1.300 3 3.300C38 28 32 34 22 34S4 31 4 26zm6-1c-2 0-3 .6-3 1.600 0 1.200 1.500 2.300 3.600 3.200A9 9 0 0 1 10 25zM14 36h16v3H14z" />
  </svg>
);
