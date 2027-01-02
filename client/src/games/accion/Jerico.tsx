/** «Las murallas de Jericó»: el tablero 3D con su marcador, las piedras que quedan, las siete bocinas y el grito. */
import { useEffect, useRef, useState } from "react";
import { DURA, JERICO, LLENO, type EstadoJerico } from "@shared/arcade/jerico";
import type { Suceso } from "@shared/arcade/base";
import { t, tf } from "@/idioma/contexto";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { Bucle } from "./bucle";
import { AIRE_JERICO, Jerico3D } from "./jerico3d";
import { Ayuda, Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { musica, suena } from "./sonido";
import type { PropsDePantalla } from "./tipos";

const vista = (e: EstadoJerico) => ({
  fase: e.fase, vidas: e.vidas, vuelta: e.vuelta, vueltas: e.muros.length, bocinas: Math.floor((e.grito / LLENO) * 7 + 1e-6), escudo: e.escudo,
  vara: Math.ceil((e.vara / DURA.vara) * 20), llama: Math.ceil((e.llama / DURA.llama) * 20), pluma: Math.ceil((e.pluma / DURA.pluma) * 20), primera: e.n < 60 || !e.jugados,
});
const REGALO: Record<string, string> = { bocina: "¡Bocina!", vara: "¡Barra larga!", piedras: "¡Tres bolas!", llama: "¡Bola de fuego!", escudo: "¡Escudo!", pluma: "Más despacio", pan: "¡Una bola más!" };

export default function Jerico({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Jerico3D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number; chico?: boolean } | null>(null);
  const puntos = useRef<HTMLElement>(null);
  const [capa, vuela] = useVuelan();
  const visto = useRef(0);
  const gano = useRef(0);
  const cadena = useRef(0);
  const fin = useRef(false);
  /** Las bocinas del final, que se encienden una por una. */
  const [siete, setSiete] = useState(0);
  const bucle = useRef<Bucle<EstadoJerico>>(null!);
  const mano = useRef<Jerico3D | null>(null);
  const pasa = useRef<(s: Suceso, x: number, y: number) => void>(() => {});
  bucle.current ??= new Bucle(JERICO, inicio, () => mano.current!.mando(), (s) => mano.current!.suceso(s));
  const b = bucle.current;
  const [v, setV] = useTablero(vista(b.e));
  b.pausa = pausa || !lista;

  pasa.current = (s, x, y) => {
    const { t: que, n = 0, k } = s;
    if (que === "rompe" || que === "muralla") {
      cadena.current++;
      if (que === "rompe") suena.piedra(cadena.current, k === "b" || k === "m");
      else suena.hondo();
      if (cadena.current > 3) vuela(`+${n}`, x, y, cadena.current > 9 ? "mucho" : "");
    } else if (que === "pala") {
      suena.pala(n);
      cadena.current = 0;
    } else if (que === "pared") suena.toque();
    else if (que === "grieta") suena.grieta();
    else if (que === "cimiento") suena.metal();
    else if (que === "casa") {
      suena.cuidado();
      vuela(t("¡Cuidado con la casa!"), x, y, "alerta");
    } else if (que === "casaCae") {
      suena.pena();
      vuela(t("Cayó la casa de Rahab"), x, y, "alerta");
    } else if (que === "escudo") suena.gong();
    else if (que === "saque") suena.sale();
    else if (que === "cae") suena.cae();
    else if (que === "regalo") {
      suena.regalo();
      vuela(t(REGALO[k!]), x, y - 26, "regalo");
    } else if (que === "grito") {
      suena.grito();
      navigator.vibrate?.([60, 40, 160]);
    } else if (que === "vuelta") {
      gano.current = n;
      // en el último muro lo va contando la mesa: las siete bocinas, el grito y la muralla entera
      if (mano.current?.contando) return;
      suena.derrumbe();
      setTimeout(suena.triunfo, 500);
      setAviso({ t: tf("¡El muro cayó! +{0}", num(n)), n: Date.now() });
    } else if (que === "bocina") {
      setSiete(n);
      suena.bocinita(n);
    } else if (que === "gritan") {
      suena.grito();
      navigator.vibrate?.([60, 40, 200]);
    } else if (que === "derrumba") suena.derrumbe();
    else if (que === "golpea") suena.hondo();
    else if (que === "cayo") {
      suena.triunfo();
      setAviso({ t: tf("¡El muro cayó! +{0}", num(gano.current)), n: Date.now() });
    } else if (que === "queda") {
      suena.regalo();
      setAviso({ t: "La casa de Rahab quedó en pie", n: Date.now(), chico: true });
    } else if (que === "muro") setAviso({ t: tf("Vuelta {0}", n + 1), n: Date.now() });
  };
  const cuadro = () => {
    const e = b.e;
    // los puntos suben contando
    if (visto.current !== e.puntos) {
      const d = e.puntos - visto.current;
      visto.current += Math.ceil(d / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV(vista(e));
    if (e.fin === null || fin.current || mano.current?.contando) return;
    fin.current = true;
    const c = e.cuenta;
    setTimeout(() => alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.fin === 1 ? "¡El muro cayó!" : e.fin ? "¡Qué buen camino!" : "El muro sigue en pie",
      filas: [{ t: "Piedras", v: num(c.ladrillos ?? 0) }, { t: "Mejor cadena", v: num(c.combo ?? 0) }, { t: "Gritos", v: num(c.gritos ?? 0) }, { t: "Casas a salvo", v: num(c.casas ?? 0) }],
    }), 500);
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
  useEffect(() => (lista && !pausa ? musica("juegos-rapidos", 0.2) : undefined), [lista, pausa]);
  useEffect(() => {
    if (!mesa) return;
    const x = new Set<number>();
    const mueve = () => mesa.tecla((x.has(1) ? 1 : 0) - (x.has(-1) ? 1 : 0));
    const lado = (ev: KeyboardEvent) => (ev.key === "ArrowLeft" || ev.key === "a" ? -1 : ev.key === "ArrowRight" || ev.key === "d" ? 1 : 0);
    const baja = (ev: KeyboardEvent) => {
      const l = lado(ev);
      if (l) x.add(l), mueve(), ev.preventDefault();
      else if ((ev.key === " " || ev.key === "Enter") && !(ev.target as HTMLElement).closest?.("button") && !ev.repeat) (mesa.toco = true), ev.preventDefault();
    };
    const sube = (ev: KeyboardEvent) => (x.delete(lado(ev)), mueve());
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube));
  }, [mesa]);

  const llena = v.bocinas >= 7;
  return (
    <Lienzo<Jerico3D>
      juego="jerico" aire={AIRE_JERICO} lista={lista} espera="Levantando el muro…"
      crea={(e) => new Jerico3D(e, b, { suceso: (s, x, y) => pasa.current(s, x, y), cuadro: () => cuadroYa.current() })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba">
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila">
            <span className="ac-vidas" role="img" aria-label={tf("Te quedan {0} bolas", v.vidas)}>{Array.from({ length: Math.max(0, v.vidas) }, (_, i) => <i key={i} />)}</span>
            {v.vueltas > 1 && <span className="ac-dato">{tf("Vuelta {0} de {1}", v.vuelta + 1, v.vueltas)}</span>}
            <span className="ac-ayudas">
              {v.vara > 0 && <Ayuda arte="re-vara" nombre="Barra larga" queda={v.vara / 20} />}
              {v.llama > 0 && <Ayuda arte="re-llama" nombre="Bola de fuego" queda={v.llama / 20} />}
              {v.pluma > 0 && <Ayuda arte="re-pluma" nombre="Más despacio" queda={v.pluma / 20} />}
              {v.escudo && <Ayuda arte="re-escudo" nombre="Escudo" queda={1} />}
            </span>
          </div>
        </div>
      }
      abajo={
        <div data-orilla="abajo" className="ac-abajo">
          <button type="button" className="ac-grito" data-lleno={llena || undefined} disabled={!llena || v.fase !== "juego"} onPointerDown={(ev) => (ev.preventDefault(), mesa && (mesa.toco = true))} onClick={(ev) => ev.detail === 0 && mesa && (mesa.toco = true)} data-testid="jerico-grito">
            <span aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <img key={i} src="/arte-juegos/v1/accion/re-bocina.webp" alt="" width={26} height={26} data-si={i < (siete || v.bocinas) || undefined} />)}</span>
            <b>{llena ? "¡Grita!" : tf("{0} de 7 bocinas", siete || v.bocinas)}</b>
          </button>
        </div>
      }
    >
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {lista && v.fase === "saque" && !aviso && <p className="ac-pista" key={v.vuelta}>{v.primera ? "Desliza para mover la barra. Suelta para lanzar." : "Suelta para lanzar"}</p>}
      {aviso && <p className={`ac-cartel${aviso.chico ? " ac-cartel-chico" : ""}`} key={aviso.n} role="status" onAnimationEnd={() => setAviso(null)}>{t(aviso.t)}</p>}
    </Lienzo>
  );
}
