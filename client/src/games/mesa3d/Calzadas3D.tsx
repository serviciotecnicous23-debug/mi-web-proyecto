/**
 * «Restaurador de calzadas» en la mesa 3D: el tablero está en `calzadas-mesa.ts`; lo de alrededor y el hilo del juego son los mismos del
 * mapa plano (`calzadas-juego.tsx`).
 */
import { useEffect, useRef, useState } from "react";
import { FAMILIAS, Simbolo } from "./calzadas-dibujos";
import { useCalzadas, type Props, type Tablero } from "./calzadas-juego";
import { MesaCalzadas } from "./calzadas-mesa";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";

export function Calzadas3D(props: Props) {
  const [mesa, setMesa] = useState<MesaCalzadas | null>(null), tablero = useRef<Tablero>(null), sellos = useRef<HTMLDivElement>(null), puesta = useRef(false);
  tablero.current = mesa;
  const { foto, marcas, luz, tocaLugar, interfaz } = useCalzadas(props, tablero), { pasa } = marcas;
  useEffect(() => {
    if (!mesa) return void (puesta.current = false);
    mesa.pon(foto, luz, puesta.current);
    puesta.current = true;
  }, [mesa, foto]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mesa?.marca(marcas));
  useEffect(() => {
    if (pasa) mesa?.cuenta(pasa, "a" in pasa && pasa.a === props.miAsiento);
  }, [mesa, pasa]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!mesa) return;
    mesa.alTocarLugar = tocaLugar;
  });
  useEffect(() => {
    if (!mesa) return;
    // los símbolos son los mismos dibujos del mapa plano: se copian a los sellos de barro
    sellos.current!.querySelectorAll("svg").forEach((s, a) => {
      const img = new Image();
      img.onload = () => mesa.ponSello(a, img);
      img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(s))}`;
    });
    const r = document.documentElement, mira = () => mesa.noche(r.classList.contains("dark")), o = new MutationObserver(mira);
    mira();
    o.observe(r, { attributeFilter: ["class"] });
    return () => o.disconnect();
  }, [mesa]);
  return (
    <Lienzo<MesaCalzadas> juego="calzadas" aire={{ ...AIRES.jardin, hojas: false }} crea={(e) => new MesaCalzadas(e, props.asientos.length)} alCrear={setMesa} lista={!!mesa}>
      {interfaz()}
      <div ref={sellos} hidden>
        {FAMILIAS.map((f, a) => (
          <svg key={f.nombre} width="128" height="128" viewBox="-14 -14 28 28">
            <rect x="-14" y="-14" width="28" height="28" fill={f.hondo} />
            <circle r="12.4" fill={f.color} stroke="#fff3d6" strokeWidth="1.3" />
            <g transform="scale(.78) translate(-12 -12)" color="#fffaf0"><Simbolo a={a} /></g>
          </svg>
        ))}
      </div>
    </Lienzo>
  );
}
