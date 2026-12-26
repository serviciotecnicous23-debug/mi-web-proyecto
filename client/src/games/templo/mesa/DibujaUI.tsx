/**
 * «Dibuja y adivina» en la pantalla (shared/mesa/dibuja.ts): el lienzo de papel donde se dibuja con el dedo (o el
 * ratón), la paleta de colores y grosores, los trazos que les llegan a los demás dibujándose solos, las ocho palabras
 * para elegir, y la palabra que se revela al final de cada ronda.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Eraser, Check } from "lucide-react";
import { COLORES_DIBUJA, DIBUJA, GROSORES_DIBUJA, type DibujaVista, type JugadaDibuja, type Trazo } from "@shared/mesa/dibuja";
import { mesaSonido } from "./mesa-sonido";
import { MARCO } from "./pintado";
import { Asiento, AvisoMesa, BotonSonido, Cara, Confeti, RelojAnillo, Sello, quedaMs, useAhora, useAvisoCorto, useEventosNuevos, useMusicaDeJuego, useGolpeFinal, type PropsMesa } from "./vida";

const W = 1000;
const H = 750;
const limpio = (n: string) => n.replace(/\s*🤖\s*$/u, "");

function dibujarTrazo(c: CanvasRenderingContext2D, t: Trazo, k: number, hasta = 1) {
  const n = t.p.length / 2;
  const fin = Math.max(1, Math.ceil(n * hasta));
  c.strokeStyle = COLORES_DIBUJA[t.c] ?? "#2a1a10";
  c.fillStyle = c.strokeStyle;
  c.lineWidth = t.g * k;
  c.lineCap = "round";
  c.lineJoin = "round";
  if (n === 1) {
    c.beginPath();
    c.arc(t.p[0] * k, t.p[1] * k, (t.g * k) / 2, 0, Math.PI * 2);
    c.fill();
    return;
  }
  c.beginPath();
  c.moveTo(t.p[0] * k, t.p[1] * k);
  for (let i = 1; i < fin; i++) c.lineTo(t.p[i * 2] * k, t.p[i * 2 + 1] * k);
  c.stroke();
}

/** El lienzo: dibuja los trazos que llegan (los nuevos, poco a poco) y, si me toca, deja dibujar. */
function Lienzo({ trazos, puedo, color, grosor, alTrazo }: { trazos: Trazo[]; puedo: boolean; color: number; grosor: number; alTrazo: (t: Trazo) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const propio = useRef<Trazo | null>(null);
  const pendientes = useRef<Trazo[]>([]);
  const vistos = useRef(trazos.length);
  const anim = useRef<{ desde: number; inicio: number } | null>(null);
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
    trazos.forEach((t, i) => {
      let hasta = 1;
      if (a && i >= a.desde) hasta = Math.max(0, Math.min(1, (ahora - a.inicio - (i - a.desde) * 120) / 420));
      if (hasta > 0) dibujarTrazo(c, t, k, hasta);
    });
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
      if (nuevos > mios) anim.current = { desde: vistos.current + mios, inicio: performance.now() };
    }
    vistos.current = trazos.length;
    let id = 0;
    const paso = (t: number) => {
      pintar(t);
      const a = anim.current;
      if (a && t - a.inicio < 420 + (trazos.length - a.desde) * 120) id = requestAnimationFrame(paso);
      else anim.current = null;
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trazos, tam]);

  const punto = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  };
  return (
    <div className="rounded-3xl p-2.5" style={MARCO}>
    <div ref={caja} className="mesa-papel relative w-full overflow-hidden rounded-2xl">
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
    </div>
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
  const yo = v.yo;
  const dibujo = yo != null && v.dibuja === yo && v.fase === "dibujar";

  useEventosNuevos(v.eventos, (e) => {
    if (e.t === "ronda") {
      mesaSonido.campana();
      if (e.dibuja === yo) setSello({ n: e.n, texto: "¡Te toca dibujar!", color: "#e06aa0" });
    } else if (e.t === "acierto") {
      mesaSonido.bien();
      if (e.a === yo) setConfeti((x) => x + 1);
    } else if (e.t === "fallo") {
      if (e.a === yo) mesaSonido.mal();
    } else if (e.t === "trazo") {
      if (e.a !== yo) mesaSonido.carta();
    } else if (e.t === "revela") {
      mesaSonido.campana();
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

  return (
    <div className="mesa-raiz space-y-3" data-testid="mesa-dibuja">
      <Confeti disparo={confeti} />
      {sello && <Sello llave={sello.n} texto={sello.texto} sub={sello.sub} color={sello.color} />}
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
          <p className="mesa-dice font-serif" style={{ fontSize: 18 }}>
            {v.fase === "preparar"
              ? "Preparando los lápices…"
              : v.fase === "fin"
                ? "¡Terminó!"
                : dibujo
                  ? <span>Dibuja: <b className="text-[#ffd98a]">«{v.palabra}»</b></span>
                  : v.fase === "revelar"
                    ? <span>Era: <b className="text-[#9be8bb]">«{v.palabra}»</b></span>
                    : `Dibuja ${quien}… ¿qué será?`}
            <span className="ml-2 font-sans text-[13px] font-semibold opacity-80">
              ronda {v.ronda} de {v.rondas}
            </span>
          </p>
          <Lienzo trazos={v.trazos} puedo={dibujo} color={color} grosor={grosor} alTrazo={(t) => void mandar({ t: "trazo", ...t })} />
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
            <section className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2.5" aria-label="¿Qué está dibujando?">
              {v.opciones.map((op) => {
                const mia = v.miEleccion === op.texto;
                return (
                  <button
                    key={op.o}
                    type="button"
                    disabled={v.miEleccion != null}
                    onClick={() => void mandar({ t: "adivinar", o: op.o })}
                    aria-pressed={mia}
                    className={`mesa-papel mesa-hoja mesa-opcion font-serif ${mia ? (v.miAcierto ? "bien" : "mal") : ""}`}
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
          {(v.aciertos.length > 0 || v.fallaron.length > 0) && (
            <section className="mesa-papel mesa-hoja space-y-1.5 rounded-3xl p-3 text-[15px] text-[#3a2616]" aria-label="Quiénes adivinaron">
              {v.aciertos.map((a, k) => (
                <p key={a} className="mesa-pop flex items-center gap-2 font-bold">
                  <Cara nombre={nombres[a] ?? ""} n={a} tam={28} /> <span className="min-w-0 flex-1">{limpio(nombres[a] ?? "")} adivinó</span> {["🥇", "🥈", "🥉"][k] ?? <Check className="h-5 w-5 text-[#1f7a48]" aria-hidden="true" />}
                </p>
              ))}
              {v.fallaron.map((a) => (
                <p key={a} className="flex items-center gap-2 text-[#6b5236]">
                  <Cara nombre={nombres[a] ?? ""} n={a} tam={28} /> {limpio(nombres[a] ?? "")} eligió otra
                </p>
              ))}
            </section>
          )}
        </div>
      </div>
      <AvisoMesa texto={aviso} />
    </div>
  );
}
