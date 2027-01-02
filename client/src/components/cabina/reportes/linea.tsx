// La línea del programa: todo el rato de izquierda a derecha, con un renglón para cada cosa. Al tocar (o pasar el dedo, o con
// las flechas) dice qué pasaba en ese momento.
import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Headphones, Mail, Mic, Music, Sparkles, TriangleAlert, Users, type LucideIcon } from "lucide-react";
import { horaDe, quePasaba, type Linea } from "@shared/cabina-reportes";

export type MensajeEnLaLinea = { ms: number; nombre: string };
const NOMBRE_DE_CORTE = { corte: "Se fue la conexión", fuera: "Habías salido de la página", pausa: "Grabación en pausa" };

export function LineaDelPrograma({ l, empezo, mensajes }: { l: Linea; empezo: number; mensajes: MensajeEnLaLinea[] }) {
  const [ms, setMs] = useState<number | null>(null);
  const pos = (t: number) => `${Math.max(0, Math.min(100, (100 * t) / l.dura))}%`;
  const ancho = (de: number, a: number) => `${Math.max(0.6, (100 * (Math.min(a, l.dura) - de)) / l.dura)}%`;
  const tope = Math.max(1, ...l.oyentes.map(([, n]) => n));
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const c = e.currentTarget.getBoundingClientRect();
    setMs(Math.max(0, Math.min(l.dura - 1, ((e.clientX - c.left) / c.width) * l.dura)));
  };
  const tecla = (e: KeyboardEvent) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    setMs((x) => Math.max(0, Math.min(l.dura - 1, (x ?? (paso > 0 ? -1 : l.dura)) + paso * Math.max(15_000, l.dura / 60))));
  };

  const ahi = ms == null ? null : quePasaba(l, ms, Math.max(10_000, l.dura / 80));
  const dichos: string[] = [];
  if (ahi && ms != null) {
    if (ahi.corte) dichos.push(NOMBRE_DE_CORTE[ahi.corte]);
    if (ahi.oyentes != null) dichos.push(ahi.oyentes === 1 ? "1 oyente" : `${ahi.oyentes} oyentes`);
    if (ahi.voz) dichos.push("Se oía tu voz");
    if (ahi.cancion) dichos.push(`Sonaba «${ahi.cancion}»`);
    else if (ahi.musica) dichos.push("Sonaba música");
    for (const n of ahi.invitados) dichos.push(`${n} estaba contigo`);
    for (const s of ahi.sonidos) dichos.push(`Sonido «${s}»`);
    for (const m of mensajes) if (Math.abs(m.ms - ms) <= Math.max(20_000, l.dura / 60)) dichos.push(m.nombre ? `Escribió ${m.nombre}` : "Llegó un mensaje");
  }

  const renglon = (clave: string, Icono: LucideIcon, nombre: string, dentro: ReactNode) => (
    <div className="rp-renglon" data-que={clave} key={clave}>
      <span><Icono aria-hidden="true" />{nombre}</span>
      <div>{dentro}</div>
    </div>
  );
  const trechos = (lista: { de: number; a: number; f?: number }[], clase = "") =>
    lista.map((t, i) => <i key={`${clase}${i}`} className={clase} style={{ left: pos(t.de), width: ancho(t.de, t.a), ...(t.f == null ? {} : { opacity: 0.35 + 0.65 * t.f }) }} />);
  const puntos = (lista: { ms: number }[], clase = "") => lista.map((m, i) => <b key={`${clase}${i}`} className={clase} style={{ left: pos(m.ms) }} />);

  // los oyentes: una mancha que sube y baja
  const curva = l.oyentes.map(([t, n]) => `${((1000 * Math.min(t, l.dura)) / l.dura).toFixed(1)},${(40 - (36 * n) / tope).toFixed(1)}`);
  const ultimo = l.oyentes.at(-1);
  const hasta = ultimo ? ((1000 * Math.min(ultimo[0], l.dura)) / l.dura).toFixed(1) : "0";

  const renglones = [
    l.oyentes.length > 0 && renglon("oyentes", Headphones, `Oyentes (hasta ${tope === 1 && !l.oyentes.some(([, n]) => n) ? 0 : tope})`,
      <svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
        <polygon points={`${curva[0].split(",")[0]},40 ${curva.join(" ")} ${hasta},40`} />
        <polyline points={curva.join(" ")} />
      </svg>),
    l.voz.length > 0 && renglon("voz", Mic, "Tu voz", trechos(l.voz)),
    (l.invitados.length > 0 || l.hablanInvitados.length > 0) && renglon("invitados", Users, "Invitados", [...trechos(l.invitados, "rp-esta"), ...trechos(l.hablanInvitados)]),
    (l.canciones.length > 0 || l.musica.length > 0) && renglon("musica", Music, "Música", l.canciones.length ? trechos(l.canciones) : trechos(l.musica)),
    (l.separadores.length > 0 || l.sonidos.length > 0) && renglon("sonidos", Sparkles, "Separadores y sonidos", [...puntos(l.separadores, "rp-separador"), ...puntos(l.sonidos)]),
    mensajes.length > 0 && renglon("mensajes", Mail, "Mensajes", puntos(mensajes)),
    l.cortes.length > 0 && renglon("cortes", TriangleAlert, "Cortes y salidas", l.cortes.map((c, i) => <i key={i} data-corte={c.tipo} style={{ left: pos(c.de), width: ancho(c.de, c.a) }} />)),
  ].filter(Boolean);

  return (
    <div data-testid="reporte-linea">
      <div className="rp-lectura" aria-live="polite">
        <b>{ms == null ? "Toca el dibujo" : horaDe(empezo + ms)}</b>
        <span>{ms == null ? "Te dice qué pasaba en cada momento." : dichos.join(" · ") || "Nada en especial en ese momento."}</span>
      </div>
      <div
        className="rp-linea" role="slider" tabIndex={0} aria-label="La línea del programa. Con las flechas se recorre."
        aria-valuemin={0} aria-valuemax={Math.round(l.dura / 1000)} aria-valuenow={Math.round((ms ?? 0) / 1000)}
        aria-valuetext={ms == null ? "El principio" : `${horaDe(empezo + ms)}: ${dichos.join(", ") || "nada en especial"}`}
        onPointerDown={mover} onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons > 0) && mover(e)} onKeyDown={tecla}
      >
        {renglones}
        {ms != null && <em className="rp-aqui" aria-hidden="true" style={{ left: pos(ms) }} />}
      </div>
      <div className="rp-eje" aria-hidden="true"><span>{horaDe(empezo)}</span><span>{horaDe(empezo + l.dura / 2)}</span><span>{horaDe(empezo + l.dura)}</span></div>
    </div>
  );
}
