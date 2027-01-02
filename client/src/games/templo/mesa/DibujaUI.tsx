/**
 * «Dibuja y adivina» en la pantalla (shared/mesa/dibuja.ts): el lienzo de papel donde se dibuja con el dedo (o el
 * ratón), la paleta de colores y grosores, los trazos que les llegan a los demás dibujándose solos (con su pincel), las ocho
 * palabras para elegir, la palabra que se revela al final de cada ronda (el dibujo queda colgado con su placa) y, al
 * terminar, la galería con todos los dibujos de la partida.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Eraser, Check } from "lucide-react";
import { brasas, centro, chispasDe, pedazos, quieto, vibra } from "@/games/chispa";
import { COLORES_DIBUJA, DIBUJA, GROSORES_DIBUJA, type DibujaVista, type JugadaDibuja, type Trazo } from "@shared/mesa/dibuja";
import { batallaSonido, mesaSonido } from "./mesa-sonido";
import { MARCO } from "./pintado";
import { Asiento, AvisoMesa, BotonSonido, Cara, Confeti, RelojAnillo, Sello, quedaMs, useAhora, useAvisoCorto, useEventosNuevos, useMusicaDeJuego, useGolpeFinal, type PropsMesa } from "./vida";
import "./grupo.css";

const est = (x: Record<`--${string}`, string | number | undefined>) => x as CSSProperties;
const W = 1000;
const H = 750;
const limpio = (n: string) => n.replace(/\s*🤖\s*$/u, "");

function dibujarTrazo(c: CanvasRenderingContext2D, t: Trazo, k: number, hasta = 1) {
  const n = t.p.length / 2;
  const fin = Math.max(1, Math.ceil(n * hasta)), punta: [number, number] = [t.p[fin * 2 - 2], t.p[fin * 2 - 1]];
  c.strokeStyle = COLORES_DIBUJA[t.c] ?? "#2a1a10";
  c.fillStyle = c.strokeStyle;
  c.lineWidth = t.g * k;
  c.lineCap = "round";
  c.lineJoin = "round";
  if (n === 1) {
    c.beginPath();
    c.arc(t.p[0] * k, t.p[1] * k, (t.g * k) / 2, 0, Math.PI * 2);
    c.fill();
    return punta;
  }
  c.beginPath();
  c.moveTo(t.p[0] * k, t.p[1] * k);
  for (let i = 1; i < fin; i++) c.lineTo(t.p[i * 2] * k, t.p[i * 2 + 1] * k);
  c.stroke();
  return punta;
}
/** Lo que tarda el pincel en un trazo (ms): los largos, más; si llegan muchos juntos, todos van más rápido. */
function horario(trazos: Trazo[], desde: number) {
  const d = trazos.slice(desde).map((t) => {
    let largo = 0;
    for (let i = 2; i < t.p.length; i += 2) largo += Math.hypot(t.p[i] - t.p[i - 2], t.p[i + 1] - t.p[i - 1]);
    return Math.max(140, Math.min(680, largo * 0.55));
  }), suma = d.reduce((a, b) => a + b, 0), f = Math.min(1, 1500 / (suma || 1));
  let en = 0;
  return d.map((x) => ({ en: (en += x * f) - x * f, dura: x * f }));
}

/** Un dibujo ya hecho, del tamaño que le den. */
function Dibujo({ trazos }: { trazos: Trazo[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 480, 360);
    for (const t of trazos) dibujarTrazo(c, t, 0.48);
  }, [trazos]);
  return <canvas ref={ref} width={480} height={360} className="mesa-papel" aria-hidden="true" />;
}
/** El pincel que va pintando lo que llega de quien dibuja, con la punta del color del trazo. */
const PINCEL = (
  <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <path d="M26 42 L57 8 a3.4 3.4 0 0 1 5 4.6 L31 46z" fill="#b5713a" /><path d="M28.5 42.5 L59 9.5" stroke="#e7b47c" strokeWidth="1.6" />
    <path d="M20 46 l9 -7.500 5.500 5 -7 8.500z" fill="#d9dde2" stroke="#8b939c" strokeWidth=".8" />
    <path d="M3 62 C5 53 10 46 20.500 45.500 L27.500 52 C26 60 14 61 3 62z" fill="var(--tinta)" stroke="rgba(0,0,0,.35)" strokeWidth=".8" />
  </svg>
);

/** El lienzo (uno por ronda: la hoja nueva se desenrolla): dibuja los trazos que llegan (los nuevos, poco a poco) y, si me toca, deja dibujar. */
function Lienzo({ trazos, puedo, color, grosor, alTrazo }: { trazos: Trazo[]; puedo: boolean; color: number; grosor: number; alTrazo: (t: Trazo) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const propio = useRef<Trazo | null>(null);
  const pendientes = useRef<Trazo[]>([]);
  const vistos = useRef(trazos.length);
  const anim = useRef<{ desde: number; inicio: number; cuando: { en: number; dura: number }[] } | null>(null), pincel = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState({ w: 600, h: 450 });

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setTam({ w, h: (w * H) / W });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pintar = (ahora = performance.now()) => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext("2d");
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(tam.w * dpr)) {
      cv.width = Math.round(tam.w * dpr);
      cv.height = Math.round(tam.h * dpr);
    }
    const k = (tam.w * dpr) / W;
    c.clearRect(0, 0, cv.width, cv.height);
    const a = anim.current;
    let punta: [number, number] | undefined, tinta = 0;
    trazos.forEach((t, i) => {
      const x = a && a.cuando[i - a.desde], hasta = x ? Math.max(0, Math.min(1, (ahora - a.inicio - x.en) / x.dura)) : 1;
      if (hasta <= 0) return;
      const p = dibujarTrazo(c, t, k, hasta);
      if (x) (punta = p), (tinta = t.c);
    });
    if (punta && pincel.current) {
      pincel.current.style.transform = `translate(${(punta[0] * tam.w) / W}px, ${(punta[1] * tam.w) / W}px) rotate(${Math.sin(ahora / 70) * 5}deg)`;
      pincel.current.style.setProperty("--tinta", COLORES_DIBUJA[tinta]);
    }
    for (const t of pendientes.current) dibujarTrazo(c, t, k);
    if (propio.current) dibujarTrazo(c, propio.current, k);
  };

  // los trazos nuevos de los demás se dibujan solos, uno tras otro
  useEffect(() => {
    if (trazos.length < vistos.current) {
      pendientes.current = [];
      anim.current = null;
    } else if (trazos.length > vistos.current) {
      // lo que mandé yo ya llegó: deja de estar pendiente (y no se anima)
      const nuevos = trazos.length - vistos.current;
      const mios = Math.min(nuevos, pendientes.current.length);
      pendientes.current.splice(0, mios);
      if (nuevos > mios) anim.current = { desde: vistos.current + mios, inicio: performance.now(), cuando: quieto() ? [] : horario(trazos, vistos.current + mios) };
      pincel.current?.toggleAttribute("data-pinta", nuevos > mios && !quieto());
    }
    vistos.current = trazos.length;
    let id = 0, guarda = 0;
    const paso = (t: number) => {
      pintar(t);
      const a = anim.current, ult = a?.cuando[a.cuando.length - 1];
      if (a && ult && t - a.inicio < ult.en + ult.dura) id = requestAnimationFrame(paso);
      else {
        anim.current = null;
        // se queda un momento donde terminó, y se va
        guarda = window.setTimeout(() => pincel.current?.removeAttribute("data-pinta"), 500);
      }
    };
    id = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(guarda);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trazos, tam]);

  const punto = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  };
  return (
    <div className="relative rounded-3xl p-2.5" style={MARCO}>
    <div ref={caja} className="mesa-papel dj-hoja w-full overflow-hidden rounded-2xl">
      <canvas
        ref={ref}
        style={{ width: tam.w, height: tam.h, touchAction: "none", cursor: puedo ? "crosshair" : "default", display: "block" }}
        aria-label={puedo ? "El lienzo: dibuja aquí" : "El dibujo"}
        role="img"
        data-testid="dibuja-lienzo"
        onPointerDown={(e) => {
          if (!puedo) return;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          const [x, y] = punto(e);
          propio.current = { c: color, g: grosor, p: [x, y] };
          pintar();
        }}
        onPointerMove={(e) => {
          const t = propio.current;
          if (!t) return;
          const [x, y] = punto(e);
          const n = t.p.length;
          if (Math.hypot(x - t.p[n - 2], y - t.p[n - 1]) < 6) return;
          t.p.push(x, y);
          // un trazo muy largo se manda en partes (cada jugada pesa poco) y sigue desde el último punto
          if (t.p.length >= DIBUJA.maxPorTrazo * 2) {
            pendientes.current.push(t);
            alTrazo(t);
            propio.current = { c: t.c, g: t.g, p: [x, y] };
          }
          pintar();
        }}
        onPointerUp={() => {
          const t = propio.current;
          propio.current = null;
          if (!t) return;
          pendientes.current.push(t);
          pintar();
          alTrazo(t);
        }}
        onPointerCancel={() => {
          propio.current = null;
          pintar();
        }}
      />
      <div ref={pincel} className="dj-pincel">{PINCEL}</div>
    </div>
    <i className="dj-palo" />
    </div>
  );
}

export function DibujaUI({ vista: v, nombres, bots, jugar, recibidaEn }: PropsMesa<DibujaVista, JugadaDibuja>) {
  useMusicaDeJuego("dibuja");
  const ahora = useAhora(250);
  const [aviso, setAviso] = useAvisoCorto();
  const [color, setColor] = useState(0);
  const [grosor, setGrosor] = useState(GROSORES_DIBUJA[1]);
  const [sello, setSello] = useState<{ n: number; texto: string; sub?: string; color?: string } | null>(null);
  const [confeti, setConfeti] = useState(0);
  const raiz = useRef<HTMLDivElement>(null), galeria = useRef(new Map<number, { palabra: string; dibuja: number | null; trazos: Trazo[] }>());
  const yo = v.yo;
  // la galería se va guardando aquí, al decir cada palabra
  if (v.fase === "revelar" && v.palabra) galeria.current.set(v.ronda, { palabra: v.palabra, dibuja: v.dibuja, trazos: v.trazos });
  const dibujo = yo != null && v.dibuja === yo && v.fase === "dibujar";

  useEventosNuevos(v.eventos, (e) => {
    if (e.t === "ronda") {
      mesaSonido.campana();
      if (e.dibuja === yo) setSello({ n: e.n, texto: "¡Te toca dibujar!", color: "#e06aa0" });
    } else if (e.t === "acierto") {
      mesaSonido.bien();
      if (e.a !== yo) return;
      setConfeti((x) => x + 1);
      vibra([20, 40, 30]);
    } else if (e.t === "fallo") {
      if (e.a === yo) mesaSonido.mal();
      else mesaSonido.tic();
    } else if (e.t === "trazo") {
      if (e.a !== yo) mesaSonido.carta();
    } else if (e.t === "revela") {
      mesaSonido.campana();
      setTimeout(() => batallaSonido.golpazo(0.5), 700);
    } else if (e.t === "fin") {
      setConfeti((x) => x + 1);
      mesaSonido.fiesta();
    }
  });

  async function mandar(j: JugadaDibuja) {
    const r = await jugar(j);
    if (!r.ok && r.message) setAviso(r.message);
  }

  useGolpeFinal(v.fase === "fin", yo != null && (v.practica || (v.puntos[yo] ?? 0) >= Math.max(...v.puntos)), yo != null);
  const restante = quedaMs(v.restanteMs, recibidaEn, ahora);
  const quien = v.dibuja != null ? limpio(nombres[v.dibuja] ?? "") : "";
  // lo que escogí: si era, saltan chispas; si no, se rompe
  useEffect(() => {
    const b = raiz.current?.querySelector(".mesa-opcion[aria-pressed=true]");
    if (!b || v.miAcierto === null) return;
    if (v.miAcierto) (chispasDe(b, { n: 34 }), brasas(...centro(b), { n: 16, ancho: 150 }));
    else pedazos(b, { n: 22, colores: ["#f3c7b2", "#e79f86", "#c96f58", "#fbe4d2"], espera: 260 });
  }, [v.miEleccion, v.miAcierto]);
  // al terminar, los dibujos se cuelgan uno por uno, y después sale el resultado
  const cuadros = [...galeria.current.entries()].sort((a, b) => a[0] - b[0]).map(([, x]) => x), [colgados, setColgados] = useState(false), acabo = v.fase === "fin";
  useEffect(() => {
    if (!acabo) return;
    const id = setTimeout(() => setColgados(true), 1900 + cuadros.length * 420);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acabo]);

  return (
    <div ref={raiz} className="mesa-raiz dj space-y-3" data-testid="mesa-dibuja" data-contando={(acabo && cuadros.length > 0 && !colgados) || undefined}>
      <Confeti disparo={confeti} />
      {sello && <div className="dj-turno"><Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color={sello.color} /></div>}
      {/* los jugadores: en el teléfono, en una sola fila que se desliza de lado (así la mesa queda a la vista) */}
      <div className="flex items-center gap-1.5">
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 *:shrink-0 max-md:flex-nowrap md:flex-wrap" style={{ scrollbarWidth: "none" }}>
        {nombres.map((n, a) => (
          <Asiento key={a} a={a} nombre={n} bot={bots[a]} yo={a === yo} activo={a === v.dibuja && v.fase === "dibujar"} extra={bots[a] ? "mira" : v.aciertos.includes(a) ? "¡adivinó!" : `${v.puntos[a] ?? 0} puntos`} tam={28} />
        ))}
        </div>
        <span className="ml-auto shrink-0 flex items-center gap-2">
          {v.fase !== "fin" && <RelojAnillo ms={restante} total={v.totalMs} tam={32} />}
          <BotonSonido />
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-start">
        <div className="space-y-2">
          <p className="mesa-dice dj-dice font-serif" style={{ fontSize: 18 }}>
            {v.fase === "preparar"
              ? "Preparando los lápices…"
              : v.fase === "fin"
                ? cuadros.length ? "Los dibujos de esta partida" : "¡Terminó!"
                : dibujo
                  ? <span>Dibuja: <b key={v.palabra} className="text-[#ffd98a]">«{v.palabra}»</b></span>
                  : v.fase === "revelar"
                    ? <span>Era: <b className="text-[#9be8bb]">«{v.palabra}»</b></span>
                    : `Dibuja ${quien}… ¿qué será?`}
            {!acabo && <span className="ml-2 font-sans text-[13px] font-semibold opacity-80">
              ronda {v.ronda} de {v.rondas}
            </span>}
          </p>
          {acabo && cuadros.length > 0 ? (
            <ul className="dj-galeria" data-solo={cuadros.length === 1 || undefined} data-testid="dibuja-galeria">
              {cuadros.map((x, k) => <li key={k} style={est({ "--k": k })}><div style={MARCO}><Dibujo trazos={x.trazos} /></div><p className="dj-placa"><span>{x.palabra}</span>{x.dibuja != null && !v.practica && <small translate="no">{limpio(nombres[x.dibuja] ?? "")}</small>}</p></li>)}
            </ul>
          ) : (
            <div className="dj-cuadro" data-cuelga={v.fase === "revelar" || undefined}>
              <Lienzo key={v.ronda} trazos={v.trazos} puedo={dibujo} color={color} grosor={grosor} alTrazo={(t) => void mandar({ t: "trazo", ...t })} />
              {v.fase === "revelar" ? <p className="dj-placa" key={v.palabra}>{v.palabra}</p> : v.aciertos.length + v.fallaron.length > 0 && (
                <div className="dj-sellos" aria-hidden="true">
                  {v.fallaron.map((a) => <span key={a} data-no><Cara nombre={nombres[a] ?? ""} n={a} tam={34} /></span>)}
                  {v.aciertos.map((a, k) => <span key={a}><Cara nombre={nombres[a] ?? ""} n={a} tam={34} /><b>{k + 1}</b></span>)}
                </div>
              )}
            </div>
          )}
          {dibujo && (
            <div className="mesa-paleta" style={MARCO} role="group" aria-label="La paleta">
              <div>
                {COLORES_DIBUJA.map((c, i) => (
                  <button key={c} type="button" onClick={() => setColor(i)} aria-pressed={color === i} aria-label={`Color ${i + 1}`} className="mesa-pintura" style={{ "--c": c } as CSSProperties} />
                ))}
              </div>
              <div>
                {GROSORES_DIBUJA.map((g) => (
                  <button key={g} type="button" onClick={() => setGrosor(g)} aria-pressed={grosor === g} aria-label={`Grosor ${g}`} className="mesa-grosor">
                    <span style={{ width: Math.min(22, g * 0.9 + 3), height: Math.min(22, g * 0.9 + 3), background: COLORES_DIBUJA[color] === "#ffffff" ? "#cbb993" : COLORES_DIBUJA[color] }} />
                  </button>
                ))}
                <button type="button" onClick={() => void mandar({ t: "borrar" })} className="mesa-boton chico" data-testid="dibuja-borrar">
                  <Eraser className="h-5 w-5" aria-hidden="true" /> Borrar todo
                </button>
              </div>
              {v.practica && (
                <button type="button" onClick={() => void mandar({ t: "listo" })} className="mesa-boton chico w-full" data-testid="dibuja-listo">
                  <Check className="h-5 w-5" aria-hidden="true" /> ¡Listo!
                </button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          {v.opciones && (
            <section className="dj-opciones grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5" aria-label="¿Qué está dibujando?">
              {v.opciones.map((op, k) => {
                const mia = v.miEleccion === op.texto;
                return (
                  <button
                    key={op.o}
                    type="button"
                    disabled={v.miEleccion != null}
                    onClick={() => void mandar({ t: "adivinar", o: op.o })}
                    aria-pressed={mia}
                    className={`mesa-papel mesa-hoja mesa-opcion font-serif ${mia ? (v.miAcierto ? "bien" : "mal") : ""}`}
                    data-rota={(mia && v.miAcierto === false) || undefined}
                    style={est({ "--k": k })}
                    data-testid={`dibuja-opcion-${op.o}`}
                  >
                    {op.texto}
                  </button>
                );
              })}
            </section>
          )}
          {v.miEleccion && v.fase === "dibujar" && (
            <p className="mesa-pop mesa-dice" role="status">
              {v.miAcierto ? "¡Adivinaste! Espera a los demás…" : "No era esa. Espera la siguiente ronda."}
            </p>
          )}
          {v.practica && v.fase === "dibujar" && (
            <p className="mesa-dice">
              Práctica: dibuja la palabra antes de que se acabe el reloj. En grupo, los demás la adivinan.
            </p>
          )}
          {(v.aciertos.length > 0 || v.fallaron.length > 0) && !acabo && (
            <section className="mesa-papel mesa-hoja space-y-1.5 rounded-3xl p-3 text-[15px] text-[#3a2616]" aria-label="Quiénes adivinaron" style={v.fase === "revelar" ? { marginTop: 30 } : undefined}>
              {v.aciertos.map((a, k) => (
                <p key={a} className="dj-suma" style={est({ "--k": v.fase === "revelar" ? k : -5 })}>
                  <Cara nombre={nombres[a] ?? ""} n={a} tam={28} /> <span className="min-w-0 flex-1">{limpio(nombres[a] ?? "")} adivinó</span> <em>+{DIBUJA.acierto[Math.min(k, DIBUJA.acierto.length - 1)]}</em>
                </p>
              ))}
              {v.fase === "revelar" && v.dibuja != null && v.aciertos.length > 0 && !v.practica && (
                <p className="dj-suma" style={est({ "--k": v.aciertos.length })}>
                  <Cara nombre={nombres[v.dibuja] ?? ""} n={v.dibuja} tam={28} /> <span className="min-w-0 flex-1">{quien} dibujó</span> <em>+{v.aciertos.length * DIBUJA.porAcierto}</em>
                </p>
              )}
              {v.fallaron.map((a, k) => (
                <p key={a} className="dj-suma" data-no style={est({ "--k": v.fase === "revelar" ? v.aciertos.length + 1 + k : -5 })}>
                  <Cara nombre={nombres[a] ?? ""} n={a} tam={28} /> <span>{limpio(nombres[a] ?? "")} eligió otra</span>
                </p>
              ))}
            </section>
          )}
          {v.fase === "revelar" && !v.aciertos.length && !v.practica && <p className="mesa-dice mesa-pop" style={{ marginTop: 30 }}>Esta vez nadie la adivinó.</p>}
        </div>
      </div>
      <AvisoMesa texto={aviso} />
    </div>
  );
}
