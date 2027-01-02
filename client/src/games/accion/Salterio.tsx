/** «El salterio»: las cuatro cuerdas, el alivio de Saúl arriba y el himno que suena según se toque. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ALIVIO, SALTERIO, veces, type EstadoSalterio } from "@shared/arcade/salterio";
import { triada } from "@shared/arcade/himnos";
import type { Suceso } from "@shared/arcade/base";
import { golpe } from "@/games/templo/mesa/mesa-sonido";
import { t, tf } from "@/idioma/contexto";
import { afina, arpa, coro } from "./arpa";
import { Bucle } from "./bucle";
import { Lienzo2D } from "./Lienzo2D";
import { Cabeza, cifras, num, useTablero, useVuelan } from "./piezas";
import { Salterio2D } from "./salterio2d";
import { suena } from "./sonido";
import { son2 } from "./demas2-sonido";
import "./demas2.css";
import type { PropsDePantalla } from "./tipos";

const vista = (e: EstadoSalterio) => ({ alivio: Math.round(e.alivio / 2) * 2, por: veces(e.racha), entrada: e.n < e.p.entrada - e.nivel.viaje * 0.5 });
const TECLAS: Record<string, number> = { d: 0, f: 1, j: 2, k: 3, arrowleft: 0, arrowdown: 1, arrowup: 2, arrowright: 3, "1": 0, "2": 1, "3": 2, "4": 3 };

/** El acompañamiento: el bajo en el primer tiempo y las otras voces en los que siguen, con el coro debajo; y las notas que van solas. */
function acompana(e: EstadoSalterio): { n: number; suena: (en: number) => void }[] {
  const { acordes, solas, tiempo } = e.p, l: { n: number; suena: (en: number) => void }[] = solas.map((x) => ({ n: x.n, suena: (en) => arpa(x.m, 0.32, en) }));
  for (const a of acordes) {
    const [uno, dos, tres] = triada(a.grado, e.himno.tono);
    l.push({ n: a.n, suena: (en) => (arpa(uno - 12, 0.3, en), arpa(tres, 0.13, en + 0.02), coro([uno, dos, tres], a.dura / 60, en)) });
    for (let k = 1; k * tiempo < a.dura - 4; k++) {
      const voz = k % 2 ? [dos, tres] : [uno, tres];
      l.push({ n: Math.round(a.n + k * tiempo), suena: (en) => voz.forEach((m, i) => arpa(m, 0.12, en + i * 0.03)) });
    }
  }
  return l.sort((a, b) => a.n - b.n);
}

export default function Salterio({ inicio, pausa, pausar, salir, alTerminar }: PropsDePantalla) {
  const [mesa, setMesa] = useState<Salterio2D | null>(null);
  const [lista, setLista] = useState(false);
  const [aviso, setAviso] = useState<{ t: string; n: number } | null>(null);
  const puntos = useRef<HTMLElement>(null), visto = useRef(0), fin = useRef(false);
  const [capa, vuela] = useVuelan();
  const mano = useRef<Salterio2D | null>(null), bucle = useRef<Bucle<EstadoSalterio>>(null!);
  const pasa = useRef<(s: Suceso) => void>(() => {});
  bucle.current ??= new Bucle(SALTERIO, inicio, () => mano.current?.mando() ?? 0, (s) => pasa.current(s));
  const b = bucle.current, e = b.e;
  const [fondo] = useState(() => acompana(e)), van = useRef(0);
  const [v, setV] = useTablero(vista(e));
  b.pausa = pausa || !lista;

  pasa.current = (s) => {
    const m = mano.current;
    if (!m) return;
    const { t: que, n = 0, k, x = 0, z = 0 } = s;
    m.suceso(s, que === "toca" ? t(k === "3" ? "¡Perfecta!" : k === "2" ? "Bien" : z < 0 ? "Temprano" : "Muy tarde") : undefined);
    if (que === "toca") {
      arpa(e.p.cuentas[n].m, k === "3" ? 0.62 : k === "2" ? 0.54 : 0.42);
      navigator.vibrate?.(k === "3" ? 14 : 8);
    } else if (que === "pulso") golpe(0, 0.035, n === 1 ? 1900 : 1300, 0.16);
    else if (que === "aire") golpe(0, 0.04, 260, 0.14);
    else if (que === "larga") arpa(e.p.cuentas[n].m + 12, 0.2);
    else if (que === "veces") {
      const { x: X, y } = m.en(1);
      vuela(tf("¡Todo vale por {0}!", n), X + 30, y - 60, "regalo");
    } else if (que === "frase") {
      const q = m.en(x);
      vuela(`+${n}`, q.x, q.y - 14, "mucho");
    } else if (que === "calla") suena.pena();
    else if (que === "fin" && n === 1) {
      const [uno, dos, tres] = triada(1, e.himno.tono);
      [uno, dos, tres, uno + 12, dos + 12, tres + 12, uno + 24].forEach((q, i) => arpa(q, 0.4, i * 0.09));
      setAviso({ t: "¡Saúl halló alivio!", n: Date.now() });
    }
  };
  const cuadro = (ahora: number) => {
    // el fondo se deja puesto un poquito antes, para que caiga justo en su tiempo aunque un cuadro llegue tarde
    while (!b.pausa && van.current < fondo.length && fondo[van.current].n <= ahora + 7) {
      const x = fondo[van.current++];
      if (x.n > ahora - 4) x.suena(Math.max(0, x.n - ahora) / 60);
    }
    if (visto.current !== e.puntos) {
      visto.current += Math.ceil((e.puntos - visto.current) / 6);
      if (puntos.current) puntos.current.textContent = cifras(visto.current);
    }
    setV(vista(e));
    if (e.fin === null || fin.current) return;
    fin.current = true;
    const c = e.cuenta, h = SALTERIO.hechos(e) as Record<string, number | undefined>;
    // primero se ve el final (las cuerdas se asientan); un toque lo salta
    const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ya = false;
    const muestra = () => {
      if (ya) return;
      ya = true;
      removeEventListener("click", muestra, true);
      alTerminar({
      partida: b.partida(), gano: e.fin!, puntos: e.puntos,
      titulo: e.fin === 1 ? "¡Saúl halló alivio!" : e.fin ? "Terminaste el himno" : "El rey se retiró",
      filas: [{ t: "Precisión", v: h.precision === undefined ? "—" : `${h.precision} %` }, { t: "Notas perfectas", v: num(c.perfectas ?? 0) }, { t: "Mejor seguidilla", v: num(c.racha ?? 0) }, { t: "Frases completas", v: `${c.frases ?? 0} / ${e.p.frases}` }],
    });
    };
    if (!calma) {
      if (e.fin) setTimeout(() => ya || son2.reposa(), 1100);
      setTimeout(() => ya || addEventListener("click", muestra, true), 700);
    }
    setTimeout(muestra, calma ? 1700 : e.fin === 1 ? 4200 : e.fin ? 3200 : 2500);
  };
  const cuadroYa = useRef(cuadro);
  cuadroYa.current = cuadro;

  useEffect(() => {
    if (!mesa) return;
    let viva = true;
    void mesa.listas().then(() => {
      if (!viva) return;
      const ms = [...e.p.cuentas, ...e.p.solas].map((x) => x.m);
      afina(new Set([...ms, ...e.p.acordes.flatMap((a) => { const [x, y, z] = triada(a.grado, e.himno.tono); return [x - 12, x, y, z]; })]));
      setLista(true);
    });
    return () => {
      viva = false;
    };
  }, [mesa, e]);
  useEffect(() => void (pausa && mesa?.sueltaTodo()), [pausa, mesa]);
  useEffect(() => {
    if (!mesa || pausa) return;
    const tecla = (si: boolean) => (ev: KeyboardEvent) => {
      const c = TECLAS[ev.key.toLowerCase()];
      if (c === undefined || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      ev.preventDefault();
      if (!ev.repeat) mesa.tecla(c, si);
    };
    const baja = tecla(true), sube = tecla(false), nada = () => mesa.sueltaTodo();
    addEventListener("keydown", baja);
    addEventListener("keyup", sube);
    addEventListener("blur", nada);
    return () => (removeEventListener("keydown", baja), removeEventListener("keyup", sube), removeEventListener("blur", nada));
  }, [mesa, pausa]);

  return (
    <Lienzo2D<Salterio2D>
      juego="salterio" lista={lista} espera="Afinando las cuerdas…"
      crea={() => new Salterio2D(b, { cuadro: (n) => cuadroYa.current(n) })}
      alCrear={(m) => (setMesa(m), (mano.current = m))}
      arriba={
        <div data-orilla="arriba" className="ac-arriba">
          <Cabeza salir={salir} pausar={pausar} marcador={puntos} />
          <div className="ac-fila">
            <span className="ac-alivio" role="meter" aria-label={t("Alivio de Saúl")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v.alivio} data-bien={v.alivio >= ALIVIO.meta || undefined} data-poco={v.alivio < 18 || undefined} style={{ "--va": `${v.alivio}%`, "--meta": `${ALIVIO.meta}%` } as CSSProperties} data-testid="salterio-alivio">
              <small>Alivio de Saúl</small><i />
            </span>
            <b className="ac-dato ac-veces" data-si={v.por > 1 || undefined} translate="no" aria-label={tf("Todo vale por {0}", v.por)}>×{v.por}</b>
          </div>
        </div>
      }
      abajo={null}
    >
      <div ref={capa} className="ac-vuelan" aria-hidden="true" />
      {lista && v.entrada && !pausa && <p className="ac-himno" role="status"><b className="font-serif italic">{t(e.himno.nombre)}</b><small>{t(e.himno.de)}</small><span>Toca cada cuerda cuando su luz llegue al aro</span></p>}
      {aviso && <p className="ac-cartel d2-cartel" key={aviso.n} role="status" onAnimationEnd={() => setAviso(null)}>{t(aviso.t)}</p>}
    </Lienzo2D>
  );
}
