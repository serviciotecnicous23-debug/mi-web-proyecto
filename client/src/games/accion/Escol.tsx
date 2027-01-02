/** «El racimo de Escol»: la parra, la jarra de miel con la podadera, y el letrero que dice qué conviene. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ESCOL, JARRA, MIEL, PODA, VID, quedan, type EstadoEscol } from "@shared/arcade/escol";
import type { Suceso } from "@shared/arcade/base";
import { t, tf } from "@/idioma/contexto";
import { Bucle } from "./bucle";
import { Escol2D } from "./escol2d";
import { Lienzo2D } from "./Lienzo2D";
import { Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { musica, suena } from "./sonido";
import { son2 } from "./demas2-sonido";
import "./demas2.css";
import type { PropsDePantalla } from "./tipos";

const vista = (e: EstadoEscol) => ({
  racimos: quedan(e), k: e.k + 1, de: e.parras.length, faltan: e.nivel.crece - e.secas, crece: e.nivel.crece, jarra: Math.round((e.jarra / JARRA) * 24) / 24,
  mano: e.mano, fase: e.fase, tiros: Math.min(4, e.tiros), baja: e.red.length >= VID.pierde - 2,
});
type Vista = ReturnType<typeof vista>;
const letrero = (v: Vista) =>
  v.fase === "sale" ? "¡Parra cosechada!"
  : v.mano === MIEL ? "La miel se pega a cualquier fruta y la corta"
  : v.mano === PODA ? "La podadera corta todo lo que toca"
  : v.jarra === 1 ? "¡Jarra llena! Escoge: miel o podadera"
  : v.baja ? "¡La parra está muy abajo!"
  : v.tiros < 3 ? "Junta tres frutas iguales"
  : v.faltan === 1 ? "Si no cortas, la parra baja"
  : v.racimos === 1 ? "Corta lo que sostiene al racimo"
  : tf("Quedan {0} racimos grandes", v.racimos);

export default function Escol({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Escol2D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number } | null>(null);
  const puntos = useRef<HTMLElement>(null), visto = useRef(0), fin = useRef(false);
  const [capa, vuela] = useVuelan();
  const mano = useRef<Escol2D | null>(null), bucle = useRef<Bucle<EstadoEscol>>(null!);
  const pasa = useRef<(s: Suceso) => void>(() => {});
  bucle.current ??= new Bucle(ESCOL, inicio, () => mano.current?.mando() ?? 0, (s) => pasa.current(s));
  const b = bucle.current;
  const [v, setV] = useTablero(vista(b.e));
  b.pausa = pausa || !lista;

  pasa.current = (s) => {
    const m = mano.current;
    if (!m) return;
    m.suceso(s);
    const { t: que, n = 0, k } = s, [x, y] = m.en(s.x ?? VID.ancho / 2, s.z ?? VID.pierde * 0.6), cartel = (texto: string) => setAviso({ t: texto, n: Date.now() });
    if (que === "lanza") suena.sale();
    else if (que === "orilla") suena.toque();
    else if (que === "pega") suena.liga();
    else if (que === "corta") {
      suena.fruta(n);
      son2.revienta(Number(k), n);
      if (n >= 10) vuela(tf("¡{0} de un tiro!", n), x, y, "mucho");
      else if (Number(k) > 1) vuela(tf("Seguidas ×{0}", k!), x, y, "regalo");
      navigator.vibrate?.(Math.min(40, 8 + n * 2));
    } else if (que === "poda") suena.toque();
    else if (que === "racimo") {
      suena.gong();
      son2.desprende();
      cartel("¡Cayó el racimo!");
      navigator.vibrate?.([30, 30, 90]);
    } else if (que === "jarra") {
      suena.regalo();
      vuela(t("¡Jarra llena!"), innerWidth / 2, m.en(0, VID.mano - 1.6)[1], "regalo");
    } else if (que === "crece") {
      suena.cuidado();
      son2.cruje();
      vuela(t("La parra bajó"), innerWidth / 2, m.en(0, 1.2)[1], "alerta");
    } else if (que === "canasta") {
      if (s.k === "7") (son2.cae(), navigator.vibrate?.(120));
      suena.luz(s.k === "7" ? 7 : Math.min(6, Math.floor(Math.random() * 5)));
      vuela(`+${n}`, x, y - 18, n > 100 ? "mucho" : "");
    } else if (que === "cambia" || que === "toma") suena.paleta();
    else if (que === "parra") {
      suena.triunfo();
      cartel("¡Parra cosechada!");
    } else if (que === "otra") cartel(tf("Parra {0} de {1}", n + 1, b.e.parras.length));
    else if (que === "llego") suena.pena();
  };
  const cuadro = () => {
    const e = b.e;
    if (visto.current !== e.puntos) {
      visto.current += Math.ceil((e.puntos - visto.current) / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV(vista(e));
    if (e.fin === null || fin.current) return;
    fin.current = true;
    const c = e.cuenta;
    // primero se ve el final; un toque lo salta
    const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ya = false;
    const muestra = () => {
      if (ya) return;
      ya = true;
      removeEventListener("click", muestra, true);
      alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.fin === 1 ? (e.parras.length > 1 ? "¡Buena es la tierra!" : "¡Parra cosechada!") : e.fin ? "¡Estuviste cerca!" : "La parra llegó hasta abajo",
      filas: [{ t: "Racimos grandes", v: num(c.racimos ?? 0) }, { t: "Fruta cortada", v: num((c.frutas ?? 0) + (c.caidas ?? 0)) }, { t: "En la canasta", v: num(c.canasta ?? 0) }, { t: "Mejor tiro", v: num(c.cadena ?? 0) }],
    });
    };
    mano.current?.final();
    if (!calma) {
      if (e.fin === 1) son2.marcha();
      setTimeout(() => ya || addEventListener("click", muestra, true), 700);
    }
    setTimeout(muestra, calma ? 900 : e.fin === 1 ? 3900 : 2100);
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
  useEffect(() => (lista && !pausa ? musica("huerto-2", 0.16) : undefined), [lista, pausa]);
  useEffect(() => void (pausa && mesa?.gira(0)), [pausa, mesa]);
  useEffect(() => {
    if (!mesa || pausa) return;
    const baja = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase(), boton = (ev.target as HTMLElement).closest?.("button");
      if (k === "arrowleft" || k === "a") mesa.gira(-1);
      else if (k === "arrowright" || k === "d") mesa.gira(1);
      else if ((k === " " || k === "enter" || k === "arrowup") && !(boton && k !== "arrowup")) ev.repeat || mesa.lanza();
      else if (k === "arrowdown" || k === "c") ev.repeat || mesa.haz(-1);
      else if (k === "m") mesa.haz(-2);
      else if (k === "p") mesa.haz(-3);
      else return;
      ev.preventDefault();
    };
    const sube = (ev: KeyboardEvent) => /^(arrowleft|arrowright|a|d)$/i.test(ev.key) && mesa.gira(0);
    const nada = () => mesa.gira(0);
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    addEventListener("blur", nada);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube), removeEventListener("blur", nada));
  }, [mesa, pausa]);

  const toma = (que: number, cual: number, arte: string, nombre: string) => (
    <button type="button" className="ac-toma" style={{ "--q": `${v.jarra * 100}%` } as CSSProperties} data-lista={v.jarra === 1 || v.mano >= MIEL || undefined} data-puesta={v.mano === cual || undefined}
      aria-pressed={v.mano === cual} disabled={v.jarra < 1 && v.mano < MIEL} onClick={() => mesa?.haz(que)} data-testid={`escol-${arte}`}>
      <img src={`/arte-juegos/v1/accion/fr-${arte}.webp`} alt="" width={40} height={40} /><small>{nombre}</small>
    </button>
  );
  return (
    <Lienzo2D<Escol2D>
      juego="escol" lista={lista} espera="Subiendo al arroyo de Escol…"
      crea={() => new Escol2D(b, { cuadro: () => cuadroYa.current() })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba">
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila">
            <span className="ac-dato ac-con"><img src="/arte-juegos/v1/accion/fr-racimo.webp" alt={t("Racimos grandes")} width={20} height={26} /><b translate="no">{v.racimos}</b></span>
            {v.de > 1 && <span className="ac-dato">{tf("Parra {0} de {1}", v.k, v.de)}</span>}
            <span className="ac-secas" role="img" aria-label={tf("Baja en {0} tiros sin cortar", v.faltan)} data-poco={v.faltan <= 2 || undefined}>{Array.from({ length: v.crece }, (_, i) => <i key={i} data-va={i < v.faltan || undefined} />)}</span>
          </div>
        </div>
      }
      abajo={
        <div data-orilla="abajo" className="ac-abajo ac-frutal">
          {toma(-2, MIEL, "miel", "Miel")}
          <p className="ac-letrero" data-prisa={(v.jarra === 1 && v.mano < MIEL) || undefined} data-testid="escol-letrero"><b>{t(letrero(v))}</b></p>
          {toma(-3, PODA, "podadera", "Podadera")}
        </div>
      }
    >
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {lista && v.tiros === 0 && !pausa && <p className="ac-pista ac-pista-escol" role="status">Apunta con el dedo y suelta. Toca la fruta pequeña para cambiarla.</p>}
      {aviso && <p className="ac-cartel d2-cartel" key={aviso.n} role="status" onAnimationEnd={() => setAviso(null)}>{t(aviso.t)}</p>}
    </Lienzo2D>
  );
}
