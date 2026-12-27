/**
 * La vitrina: las piezas de cada colección en 3D, sobre una mesa oscura. Las que faltan se ven a media luz. Desde aquí se elige
 * con cuál jugar y cuál juntar. También la pieza que se acaba de ganar, dando vueltas (`PiezaGanada`).
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, ChevronRight, Gem, Target, X } from "lucide-react";
import { Group, Mesh, MeshBasicMaterial, NoColorSpace, PlaneGeometry, Vector3, type Material, type MeshStandardMaterial, type Object3D } from "three";
import { NIVELES_BOT } from "@shared/mesa";
import { CLASICA, VITRINAS } from "@shared/mesa/colecciones";
import { AIRES, Escena, hay3D } from "./escena";
import { Materiales } from "./materiales";
import { armaPieza, formasDe, juegoDe } from "./ajedrez-piezas";
import { redondel } from "./ajedrez-mesa";
import { elegir, useVitrina } from "./mis-piezas";
import "./mesa3d.css";

const TIPOS: Record<string, string[]> = { ajedrez: ["6", "5", "3", "2", "4", "1"] };

/** Una fila (o dos) de piezas que giran despacio. `ver`: qué colección, cuáles se tienen y cuáles se muestran. */
function Muestra({ juego, coleccion, tengo, solo }: { juego: string; coleccion: string; tengo: string[]; solo?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const cosa = useRef<{ e: Escena; m: Materiales; g: Group } | null>(null);
  useEffect(() => {
    const c = lienzo.current!;
    if (!hay3D()) return;
    const e = new Escena(c, AIRES.noche), m = new Materiales(), g = new Group();
    // el piso se pierde en la sombra hacia todos lados
    const piedra = m.de("pizarra", { tinte: "#8a8580", pulido: 0.7, relieve: 0.05 });
    piedra.alphaMap = redondel("rgba(255,255,255,1)", "rgba(0,0,0,1)");
    piedra.alphaMap.colorSpace = NoColorSpace;
    piedra.transparent = true;
    const piso = new Mesh(new PlaneGeometry(17, 17).rotateX(-Math.PI / 2), piedra);
    piso.receiveShadow = true;
    e.mundo.add(piso, g);
    e.sol.map = null;
    cosa.current = { e, m, g };
    const gira = () => e.anima(9000, (k) => g.children.forEach((p) => (p.rotation.y = p.userData.desde + Math.sin(k * Math.PI * 2) * 0.55)), gira);
    if (!e.quieto) gira();
    const mide = () => {
      const r = c.parentElement!.getBoundingClientRect();
      e.mide(r.width, r.height);
      encuadra();
    };
    const encuadra = () => {
      const n = g.children.length || 1, anchas = solo ? 1 : r2(c) ? 3 : 6, w = Math.min(n, anchas) * 0.5 * (solo ? 1.5 : 1.02), filas = Math.ceil(n / anchas);
      const f = (filas - 1) * 0.85;
      e.encuadra([new Vector3(-w, 0, f + 0.4), new Vector3(w, 0, f + 0.4), new Vector3(-w, 1.5, -f), new Vector3(w, 1.5, -f)], { alto: filas > 1 ? 25 : 9, giro: 0 }, { arriba: 8, abajo: 8, lados: 6 }, 0);
    };
    (g as Object3D).userData.encuadra = encuadra;
    const ro = new ResizeObserver(mide);
    ro.observe(c.parentElement!);
    mide();
    return () => {
      ro.disconnect();
      cosa.current = null;
      m.suelta();
      e.suelta();
    };
  }, [solo]);
  useEffect(() => {
    let vale = true;
    const x = cosa.current;
    if (!x) return;
    void (async () => {
      const j = juegoDe(coleccion, x.m), f = await formasDe(j.forma);
      if (!vale || cosa.current !== x) return;
      x.g.clear();
      // las que faltan, a media luz; bajo las que ya son tuyas, un resplandor
      const oscuro = new Map<Material, Material>();
      const apaga = (m: Material) => {
        if (!oscuro.has(m)) {
          const c = m.clone() as MeshStandardMaterial;
          c.color.multiplyScalar(0.3);
          c.envMapIntensity = 0.3;
          oscuro.set(m, c);
        }
        return oscuro.get(m)!;
      };
      const luz = new MeshBasicMaterial({ map: redondel("rgba(255,205,125,.85)", "rgba(255,180,90,0)"), transparent: true, depthWrite: false });
      const lista = solo ? [solo] : TIPOS[juego], porFila = solo ? 1 : r2(lienzo.current!) ? 3 : 6;
      lista.forEach((id, i) => {
        const p = armaPieza(Number(id), j, f), fila = Math.floor(i / porFila), n = Math.min(porFila, lista.length);
        if (!tengo.includes(id)) p.traverse((o) => o instanceof Mesh && (o.material = apaga(o.material)));
        else {
          const o = new Mesh(new PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), luz);
          o.position.y = 0.004;
          p.add(o);
        }
        p.position.set((i % porFila) - (n - 1) / 2, 0, (fila - (Math.ceil(lista.length / porFila) - 1) / 2) * 1.7);
        p.userData.desde = p.rotation.y;
        x.g.add(p);
      });
      await x.m.listas();
      if (vale) {
        x.g.userData.encuadra();
        x.e.pide();
      }
    })();
    return () => void (vale = false);
  }, [juego, coleccion, tengo.join(), solo]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="m3-muestra" data-sola={!!solo || undefined}><canvas ref={lienzo} aria-hidden="true" /></div>;
}
const r2 = (c: HTMLCanvasElement) => c.clientWidth < 620;

export function Vitrina({ juego, cerrar }: { juego: string; cerrar: () => void }) {
  const mia = useVitrina(juego);
  const { piezas, colecciones } = VITRINAS[juego];
  const [i, setI] = useState(() => Math.max(0, colecciones.findIndex((c) => c.id === (mia.uso !== CLASICA ? mia.uso : mia.busco))));
  const c = colecciones[i], tengo = mia.tengo[c.id] ?? [], sigue = piezas.find((p) => !tengo.includes(p.id));
  const usando = mia.uso === c.id, juntando = !!sigue && (mia.busco || colecciones[0].id) === c.id;
  const pasa = (d: number) => setI((x) => (x + d + colecciones.length) % colecciones.length);
  useEffect(() => {
    const t = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    addEventListener("keydown", t);
    return () => removeEventListener("keydown", t);
  }, [cerrar]);
  return createPortal(
    <div className="m3-vitrina" role="dialog" aria-modal="true" aria-label="Mis piezas de colección" data-testid="vitrina">
      <header>
        <h2><Gem aria-hidden="true" /> Piezas de colección</h2>
        <button type="button" className="m3-boton" onClick={cerrar} aria-label="Cerrar"><X aria-hidden="true" /></button>
      </header>
      <Muestra juego={juego} coleccion={c.id} tengo={tengo} />
      <section>
        <div className="m3-nombre">
          <button type="button" className="m3-boton" onClick={() => pasa(-1)} aria-label="Colección anterior"><ChevronLeft aria-hidden="true" /></button>
          <h3>{c.nombre}</h3>
          <button type="button" className="m3-boton" onClick={() => pasa(1)} aria-label="Colección siguiente"><ChevronRight aria-hidden="true" /></button>
        </div>
        <p>{c.detalle}</p>
        <div className="m3-avance" role="img" aria-label={`Tienes ${tengo.length} de ${piezas.length}`}>{piezas.map((p) => <i key={p.id} data-tengo={tengo.includes(p.id) || undefined} />)}</div>
        <p className="m3-sigue">{sigue ? <><b>{tengo.length} de {piezas.length}</b> · Sigue: {sigue.nombre}. {c.desde === "facil" ? "Se gana en cualquier nivel." : <>Se gana en nivel {NIVELES_BOT[c.desde].nombre} o más, o en línea.</>}</> : <b>¡Colección completa! Ahora también cambia tu tablero.</b>}</p>
        <div className="m3-fila">
          {usando ? <button type="button" className="m3-boton" onClick={() => void elegir(juego, { uso: CLASICA })}>Volver a las de siempre</button> : <button type="button" className="m3-boton claro" disabled={!tengo.length} onClick={() => void elegir(juego, { uso: c.id })} data-testid="vitrina-usar"><Check aria-hidden="true" /> Jugar con estas</button>}
          {juntando ? <span className="m3-boton" aria-live="polite"><Target aria-hidden="true" /> Estás juntando estas</span> : sigue && <button type="button" className="m3-boton" onClick={() => void elegir(juego, { busco: c.id })} data-testid="vitrina-juntar"><Target aria-hidden="true" /> Juntar estas</button>}
        </div>
      </section>
    </div>,
    document.body,
  );
}

/** La pieza que se acaba de ganar, para el final de la partida. */
export function PiezaGanada({ juego, coleccion, pieza }: { juego: string; coleccion: string; pieza: string }) {
  const v = VITRINAS[juego], c = v.colecciones.find((x) => x.id === coleccion)!, p = v.piezas.find((x) => x.id === pieza)!;
  return (
    <div className="m3-ganada" data-testid="pieza-ganada">
      <Muestra juego={juego} coleccion={coleccion} tengo={[pieza]} solo={pieza} />
      <p><small>Pieza nueva</small><b>{p.nombre}</b><span>{c.nombre}</span></p>
    </div>
  );
}
