/** «La honda de David»: la mesa de pinball con su marcador, las cinco piedras y el letrero de luces que dice qué toca. */
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HONDA, RETOS, type EstadoHonda } from "@shared/arcade/honda";
import type { Suceso } from "@shared/arcade/base";
import { t, tf } from "@/idioma/contexto";
import { Lienzo } from "@/games/mesa3d/Lienzo";
import { Bucle } from "./bucle";
import { AIRE_HONDA, Honda3D } from "./honda3d";
import { Ayuda, Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { musica, suena } from "./sonido";
import type { PropsDePantalla } from "./tipos";

const vista = (e: EstadoHonda) => {
  const r = RETOS[e.reto - 1];
  return {
    fase: e.fase, espera: e.bolas.some((b) => b.m === 3 && !b.sola), piedras: e.piedras, por: e.por, salva: e.fase === "cae" ? 0 : Math.ceil(Math.min(1, e.salva / (e.nivel.salva * 60)) * 20), reto: e.reto, va: r ? Math.min(r.n, e.cuenta[r.que] ?? 0) : 0,
    armas: e.blancos.filter(Boolean).length, tumbado: e.tumbado > 0, varias: e.varias, arroyo: e.arroyo, izq: e.flips[0].si, der: e.flips[1].si, primera: e.jugados < 900 && !e.cuenta.perdidas,
  };
};
const DE_QUE: Record<string, string> = { animales: "León y oso", panes: "Pan en el campamento", armaduras: "Armaduras", arroyos: "Vueltas por el arroyo", giros: "Giros de la honda", gigantes: "Goliat" };
const DADIVA: Record<string, string> = { pan: "Pan para tus hermanos", por: "¡Todo vale más!", escudo: "Escudo: la piedra vuelve", arma: "Una pieza menos", panes: "¡Diez quesos de leche!" };

/** Lo que dice el letrero de la mesa. */
const letrero = (v: ReturnType<typeof vista>) =>
  v.fase === "gana" ? "¡Lo lograste!"
  : v.fase === "cae" ? (v.piedras ? tf("Te quedan {0} piedras", v.piedras) : "No quedan piedras")
  : v.espera ? "Mantén apretado y suelta"
  : v.primera ? "Toca cada lado para mover su paleta"
  : v.tumbado ? "¡Goliat cayó!"
  : v.varias ? "¡Tres piedras a la vez!"
  : v.armas === 5 && v.reto !== 3 ? "¡Ahora! Dale a Goliat"
  : v.arroyo === 2 ? "Otra vez al arroyo: salen tres"
  : tf("Tumba la armadura: {0} de 5", v.armas);

export default function Honda({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Honda3D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number; alto?: boolean } | null>(null);
  const puntos = useRef<HTMLElement>(null);
  const [capa, vuela] = useVuelan();
  const visto = useRef(0);
  const fin = useRef(false);
  const golpes = useRef({ n: 0, t: 0 });
  const firme = useRef(-999);
  const bucle = useRef<Bucle<EstadoHonda>>(null!);
  const mano = useRef<Honda3D | null>(null);
  const pasa = useRef<(s: Suceso, x: number, y: number) => void>(() => {});
  bucle.current ??= new Bucle(HONDA, inicio, () => mano.current!.mando(), (s) => mano.current!.suceso(s));
  const b = bucle.current;
  const [v, setV] = useTablero(vista(b.e));
  b.pausa = pausa || !lista;

  pasa.current = (s, x, y) => {
    const { t: que, n = 0, k } = s;
    const cartel = (texto: string, alto = false) => setAviso({ t: texto, n: Date.now(), alto });
    if (que === "tope" || que === "honda") {
      // los rebotes seguidos suben por la escala
      const g = golpes.current;
      g.n = b.e.n - g.t < 100 ? g.n + 1 : 0;
      g.t = b.e.n;
      if (que === "tope") suena.tope(g.n, k === "arpa");
      else suena.liga();
      navigator.vibrate?.(8);
    } else if (que === "paleta") suena.paleta();
    else if (que === "pared") n > 6 && suena.toque();
    else if (que === "chocan") suena.toque();
    else if (que === "sale") suena.resorte(n);
    else if (que === "calle") suena.zumba();
    else if (que === "blanco") {
      suena.arma(b.e.blancos.filter(Boolean).length);
      navigator.vibrate?.(14);
    } else if (que === "armadura") {
      suena.regalo();
      cartel(b.e.reto === 3 ? "¡Armadura al suelo!" : "¡Goliat sin armadura!");
    } else if (que === "gigante") {
      // la piedra salta hacia su frente; lo demás lo va contando la mesa
      suena.sale();
    } else if (que === "pega") {
      suena.frente();
      navigator.vibrate?.(60);
    } else if (que === "silba") suena.silba();
    else if (que === "suelo") {
      suena.derrumbe();
      suena.hondo();
      setTimeout(suena.triunfo, 420);
      cartel(n > 1 ? tf("¡Goliat cayó! Van {0}", n) : "¡Goliat cayó!", true);
      navigator.vibrate?.([40, 30, 180]);
    } else if (que === "pieza") suena.pieza(n);
    else if (que === "lanza") (suena.hondo(), navigator.vibrate?.(40));
    else if (que === "firme") {
      suena.metal();
      if (b.e.reto !== 3 && b.e.n - firme.current > 480) (firme.current = b.e.n), vuela(t("Primero, la armadura"), x, y + 30, "alerta");
    } else if (que === "armado") {
      suena.cuidado();
      vuela(t("Goliat se armó otra vez"), x, y, "alerta");
    } else if (que === "escudero") suena.cuidado();
    else if (que === "vuelve") suena.hondo();
    else if (que === "arroyo") {
      suena.agua();
      vuela(tf("Arroyo {0}", Math.min(3, n)), x + 40, y + 20, "regalo");
    } else if (que === "varias") cartel("¡Tres piedras!");
    else if (que === "campamento") {
      suena.regalo();
      vuela(t(DADIVA[k!]), x - 20, y + 26, "regalo");
    } else if (que === "suelta") suena.sale();
    else if (que === "vuelta") {
      suena.zumba();
      vuela(t("¡Vuelta entera!"), x, y, "regalo");
    } else if (que === "cadena") n > 1 && vuela(tf("Cadena ×{0}", n), x, y - 24, "mucho");
    else if (que === "luz") suena.luz(n);
    else if (que === "por") {
      suena.gong();
      cartel(tf("Todo vale ×{0}", n));
    } else if (que === "salvada") {
      suena.alivio();
      vuela(t("¡La piedra vuelve!"), x || innerWidth / 2, y - 60, "regalo");
    } else if (que === "una") suena.cae();
    else if (que === "cae") suena.pena();
    else if (que === "gana") {
      suena.triunfo();
      cartel("¡Lo lograste!");
    }
  };
  const cuadro = () => {
    const e = b.e;
    if (visto.current !== e.puntos) {
      visto.current += Math.ceil((e.puntos - visto.current) / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV({ ...vista(e), ...(mano.current?.cayendo && { tumbado: false, fase: "juego" as const, va: e.reto === 6 ? 0 : vista(e).va }) });
    if (e.fin === null || fin.current || mano.current?.contando) return;
    fin.current = true;
    const c = e.cuenta;
    setTimeout(() => alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.fin === 1 ? (e.reto && e.reto !== 6 ? "¡Lo lograste!" : "¡Goliat cayó!") : e.fin ? "¡Estuviste cerca!" : "Se acabaron las piedras",
      filas: [{ t: "León y oso", v: num(c.animales ?? 0) }, { t: "Piezas de armadura", v: num(c.armas ?? 0) }, { t: "Vueltas por el arroyo", v: num(c.arroyos ?? 0) }, { t: "Goliat en el suelo", v: num(c.gigantes ?? 0) }],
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
  useEffect(() => (lista && !pausa ? musica("juegos-rapidos", 0.17) : undefined), [lista, pausa]);
  useEffect(() => void (pausa && mesa?.descansa()), [pausa, mesa]);
  useEffect(() => {
    if (!mesa) return;
    const cual = (ev: KeyboardEvent) => (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A" ? 1 : ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D" ? 2 : ev.key === " " || ev.key === "ArrowDown" || ev.key === "Enter" ? 4 : 0);
    const baja = (ev: KeyboardEvent) => {
      const k = cual(ev);
      if (!k || (k === 4 && (ev.target as HTMLElement).closest?.("button"))) return;
      mesa.tecla(k, true);
      ev.preventDefault();
    };
    const sube = (ev: KeyboardEvent) => cual(ev) && mesa.tecla(cual(ev), false);
    const nada = () => mesa.descansa();
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    addEventListener("blur", nada);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube), removeEventListener("blur", nada));
  }, [mesa]);

  const meta = RETOS[v.reto - 1];
  return (
    <Lienzo<Honda3D>
      juego="honda" aire={AIRE_HONDA} lista={lista} espera="Recogiendo cinco piedras lisas…"
      crea={(e) => new Honda3D(e, b, { suceso: (s, x, y) => pasa.current(s, x, y), cuadro: () => cuadroYa.current() })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba">
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila">
            <span className="ac-vidas" role="img" aria-label={tf("Te quedan {0} piedras", v.piedras)}>{Array.from({ length: Math.max(0, v.piedras) }, (_, i) => <i key={i} />)}</span>
            {v.por > 1 && <span className="ac-dato ac-por" translate="no">×{v.por}</span>}
            <span className="ac-ayudas">{v.salva > 0 && v.fase !== "gana" && <Ayuda arte="re-escudo" nombre="Si se cae, la piedra vuelve" queda={v.salva / 20} />}</span>
          </div>
        </div>
      }
      abajo={
        <div data-orilla="abajo" className="ac-abajo ac-mandos">
          <i data-si={v.izq || undefined} aria-hidden="true"><ChevronLeft /></i>
          <p className="ac-letrero" data-prisa={(v.armas === 5 && !v.tumbado && v.fase === "juego") || undefined} data-testid="honda-letrero">
            {meta && <span style={{ "--va": `${(v.va / meta.n) * 100}%` } as React.CSSProperties}>{t(DE_QUE[meta.que])} <b translate="no">{v.va}/{meta.n}</b></span>}
            <b>{letrero(v)}</b>
          </p>
          <i data-si={v.der || undefined} aria-hidden="true"><ChevronRight /></i>
        </div>
      }
    >
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {aviso && <p className={`ac-cartel${aviso.alto ? " ac-cartel-cielo" : ""}`} key={aviso.n} role="status" onAnimationEnd={() => setAviso(null)}>{t(aviso.t)}</p>}
    </Lienzo>
  );
}
