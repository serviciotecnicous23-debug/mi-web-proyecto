/**
 * El mapa de Jerusalén en línea: un minimapa redondo arriba a la derecha (centrado en el personaje y
 * girado como la cámara, con su casa, los vecinos y el objetivo de la misión) y, al tocarlo, el mapa de
 * toda la ciudad: la ciudad pintada desde arriba, siempre derecha (el norte arriba), con una chincheta en
 * cada lugar. Se toca un lugar para ir, o cualquier punto para que el personaje camine hasta allí. También
 * muestra lo que cambia cada día: la puerta de quien tiene tu recado de hoy y el lugar del capítulo de la
 * historia de esta semana (shared/capitulos.ts).
 */
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Card } from "./ui";
import { gameStore } from "./store";
import * as P from "./ciudad/plano";
import type { CiudadWorld, MapaVista } from "./ciudad/mundo";
import type { Rect } from "./layout";
import { FotosLugares, LUGARES } from "./LugaresUI";
import { personajeCiudad, type RecadoEstado } from "@shared/personajes";
import { arcoDeTemporada, type CapituloId, type CapitulosVista } from "@shared/capitulos";
import { Ico } from "./iconos";

/** Lo que el mapa pide aparte (cambia cada día): el recado de hoy y el lugar del capítulo de la semana. */
type ExtrasMapa = {
  recado: { id: string; x: number; z: number; nombre: string } | null;
  capitulo: { id: CapituloId; x: number; z: number; r: number; icono: string; titulo: string } | null;
};

/**
 * Dónde se ve cada capítulo en la ciudad. La amenaza de Senaquerib (ciudad/capitulos3d.ts): la primera torre nueva del
 * muro del oriente, el estanque de Siloé al final del conducto, la escalinata donde ora Ezequías y la plaza de la
 * fiesta. La gran Pascua (ciudad/pascua3d.ts): el gran atrio que se limpia, los cantores de la escalinata, el correo
 * del rey junto a la puerta y la plaza (con los altares de Acaz en las esquinas). Los quince años de Ezequías
 * (ciudad/quince3d.ts): los montones junto a la cámara de los sacerdotes, los que oran delante del palacio, el reloj
 * de Acaz y la plaza con las luces del consuelo.
 */
const LUGAR_CAPITULO: Record<CapituloId, { x: number; z: number; r: number }> = {
  muro: { x: P.TORRE_X - 4, z: P.TORRES_NUEVAS[0], r: 6 },
  canal: { x: (P.ESTANQUE[0] + P.ESTANQUE[2]) / 2, z: (P.ESTANQUE[1] + P.ESTANQUE[3]) / 2, r: 5 },
  rabsaces: { x: 41, z: 0, r: 7 },
  liberacion: { x: 56, z: -2, r: 13 },
  puertas: { x: 31, z: 0, r: 7 },
  cantico: { x: 40, z: 0, r: 6 },
  cartas: { x: P.CORREO_REY[0], z: P.CORREO_REY[1], r: 6 },
  pascua: { x: 56, z: -2, r: 13 },
  montones: { x: 46, z: -10.5, r: 6 },
  enfermo: { x: 14, z: 17.5, r: 6 },
  sombra: { x: 32.2, z: 26.4, r: 5 },
  enviados: { x: 56, z: -2, r: 13 },
};
let extrasGuardados: { t: number; p: Promise<ExtrasMapa> } | null = null;

async function pedirJson<T>(ruta: string): Promise<T | null> {
  try {
    const r = await fetch(`/api/jerusalen${ruta}`, { credentials: "include", cache: "no-store" });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Se piden una vez por minuto como mucho (el minimapa y el mapa grande comparten la respuesta). */
function traerExtras(): Promise<ExtrasMapa> {
  if (extrasGuardados && Date.now() - extrasGuardados.t < 60_000) return extrasGuardados.p;
  const p = Promise.all([pedirJson<{ estado: RecadoEstado }>("/recado"), pedirJson<{ vista: CapitulosVista | null }>("/capitulos")]).then(([rc, cv]) => {
    const e = rc?.estado;
    const quien = e && !e.hecho ? personajeCiudad(e.recado.cadena[e.paso]) : undefined;
    const v = cv?.vista;
    const hoy = v?.hoy;
    const cap = v && hoy ? arcoDeTemporada(v.temporada)?.capitulos.find((c) => c.n === hoy.n) : undefined;
    return {
      recado: quien ? { id: quien.id, x: quien.puerta[0], z: quien.puerta[1], nombre: quien.nombre } : null,
      capitulo: cap ? { id: cap.id, ...LUGAR_CAPITULO[cap.id], icono: cap.icono, titulo: cap.titulo } : null,
    };
  });
  extrasGuardados = { t: Date.now(), p };
  return p;
}

/** Una pintura de la ciudad vista desde arriba y los metros que ocupa (x hacia el oriente, z hacia el sur). */
type Pintura = { src: string; x0: number; z0: number; x1: number; z1: number };
/** La ciudad con su muro: el mapa grande. */
const PINTURA: Pintura = { src: "/arte-juegos/v1/mapa-ciudad.webp", x0: -27, z0: -81.75, x1: 82, z1: 81.75 };
/** La misma, chica y con los campos alrededor: el minimapa. */
const CHICO: Pintura = { src: "/arte-juegos/v1/mapa-chico.webp", x0: -63.5, z0: -92, x1: 120.5, z1: 92 };
let imagenChica: HTMLImageElement | null = null;

/** De la ciudad al mapa: lo que mira la cámara queda arriba, como en la pantalla (con giro = π, el norte queda arriba). */
function aMapa(dx: number, dz: number, giro: number, escala: number): [number, number] {
  const s = Math.sin(giro), c = Math.cos(giro);
  return [(dz * s - dx * c) * escala, -(dx * s + dz * c) * escala];
}

type Vista = {
  /** Cuántos píxeles mide un metro. */
  escala: number;
  centro: { x: number; z: number };
  giro: number;
  /** El minimapa: redondo, con la pintura debajo y una flecha en el borde si el objetivo queda lejos. */
  redondo: boolean;
  t: number;
};

/** Lo que se mueve en el mapa: el capítulo de la semana, los vecinos, tu casa, el recado, el objetivo y tu flecha. */
function dibujar(cv: HTMLCanvasElement, m: MapaVista, o: Vista, ex: ExtrasMapa | null) {
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const { escala, giro } = o;
  const cx = W / 2, cy = H / 2;
  const R = Math.min(W, H) / 2;
  const p = (x: number, z: number) => {
    const [sx, sy] = aMapa(x - o.centro.x, z - o.centro.z, giro, escala);
    return [cx + sx, cy + sy] as [number, number];
  };
  ctx.save();
  if (o.redondo) {
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = "#c9c98f";
    ctx.fill();
    ctx.clip();
    if (!imagenChica) {
      imagenChica = new Image();
      imagenChica.src = CHICO.src;
    }
    if (imagenChica.complete && imagenChica.naturalWidth) {
      const s = Math.sin(giro) * escala, c = Math.cos(giro) * escala;
      const [ox, oy] = p(0, 0);
      ctx.save();
      ctx.transform(-c, -s, s, -c, ox, oy);
      ctx.drawImage(imagenChica, CHICO.x0, CHICO.z0, CHICO.x1 - CHICO.x0, CHICO.z1 - CHICO.z0);
      ctx.restore();
    }
  }
  const poligono = (r: Rect, color: string) => {
    ctx.beginPath();
    ctx.moveTo(...p(r[0], r[1]));
    ctx.lineTo(...p(r[2], r[1]));
    ctx.lineTo(...p(r[2], r[3]));
    ctx.lineTo(...p(r[0], r[3]));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  // el capítulo de esta semana: las torres del muro, los altares de Acaz o el conducto de Siloé, y un círculo rojizo
  const lado = Math.max(2.4, 1.9 * escala);
  if (ex?.capitulo?.id === "muro") {
    ctx.fillStyle = "#96502a";
    for (const z of P.TORRES_NUEVAS) {
      const [x, y] = p(P.TORRE_X, z);
      ctx.fillRect(x - lado, y - lado, lado * 2, lado * 2);
    }
  }
  if (ex?.capitulo?.id === "pascua") {
    // los altares de Acaz que la ciudad quita esta semana
    ctx.fillStyle = "#4c423a";
    for (const [ax, az] of P.ALTARES_ACAZ) {
      const [x, y] = p(ax, az);
      ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
    }
  }
  if (ex?.capitulo?.id === "canal") {
    ctx.beginPath();
    ctx.moveTo(...p(P.GIHON[0], P.GIHON[1]));
    for (const [x, z] of P.CONDUCTO) ctx.lineTo(...p(x, z));
    ctx.strokeStyle = "#2f86cc";
    ctx.lineWidth = Math.max(2.5, 0.9 * escala);
    ctx.lineJoin = "round";
    ctx.stroke();
    poligono(P.ESTANQUE, "#4ba3e0");
  }
  if (ex?.capitulo) {
    const [x, y] = p(ex.capitulo.x, ex.capitulo.z);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(7, ex.capitulo.r * escala), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(222, 84, 30, 0.24)";
    ctx.fill();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#c2410c";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // los vecinos
  for (const v of m.vecinos) {
    const [x, y] = p(v.x, v.z);
    ctx.beginPath();
    ctx.arc(x, y, o.redondo ? 3 : 4, 0, Math.PI * 2);
    ctx.fillStyle = "#2f7de0";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  // tu casa y el recado de hoy (en el mapa grande son chinchetas)
  if (o.redondo) {
    const [x, y] = p(m.casa.x, m.casa.z);
    ctx.beginPath();
    ctx.moveTo(x - 7, y);
    ctx.lineTo(x, y - 7);
    ctx.lineTo(x + 7, y);
    ctx.lineTo(x + 4.6, y);
    ctx.lineTo(x + 4.6, y + 5.5);
    ctx.lineTo(x - 4.6, y + 5.5);
    ctx.lineTo(x - 4.6, y);
    ctx.closePath();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.fillStyle = "#b03a1a";
    ctx.fill();
    if (ex?.recado) {
      const [rx, ry] = p(ex.recado.x, ex.recado.z);
      ctx.beginPath();
      ctx.arc(rx, ry, 4.5 * (1 + 0.18 * Math.sin(o.t * 5)), 0, Math.PI * 2);
      ctx.fillStyle = "#8b4fd6";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
  ctx.restore();
  // el objetivo: un punto dorado que late; en el minimapa, si queda fuera, una flecha en el borde
  if (m.objetivo) {
    const [ox, oy] = p(m.objetivo.x, m.objetivo.z);
    const dx = ox - cx, dy = oy - cy;
    const d = Math.hypot(dx, dy);
    const lat = 1 + 0.25 * Math.sin(o.t * 6);
    ctx.fillStyle = "#ffc428";
    ctx.strokeStyle = "#5e3700";
    if (d < R - 6 || !o.redondo) {
      ctx.beginPath();
      ctx.arc(ox, oy, (o.redondo ? 5.5 : 7) * lat, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      const ux = dx / d, uy = dy / d;
      ctx.save();
      ctx.translate(cx + ux * (R - 8), cy + uy * (R - 8));
      ctx.rotate(Math.atan2(uy, ux));
      ctx.beginPath();
      ctx.moveTo(7 * lat, 0);
      ctx.lineTo(-5, -5.5);
      ctx.lineTo(-5, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }
  // el personaje: una flecha hacia donde mira
  {
    const [x, y] = p(m.x, m.z);
    const [fx, fy] = aMapa(Math.sin(m.yaw), Math.cos(m.yaw), giro, 1);
    const k = o.redondo ? 1 : 1.35;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(fy, fx));
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(8.5, 0);
    ctx.lineTo(-5.5, -6);
    ctx.lineTo(-2.5, 0);
    ctx.lineTo(-5.5, 6);
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1d1a17";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore();
  }
}

/** El minimapa redondo (arriba a la derecha): toca para ver el mapa grande. */
export function MiniMapa({ city }: { city: CiudadWorld | null }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [texto, setTexto] = useState<string | null>(null);
  useEffect(() => {
    if (!city) return;
    let t = 0;
    let n = 0;
    let ex: ExtrasMapa | null = null;
    let vivo = true;
    const id = window.setInterval(() => {
      t += 0.2;
      // el recado y el capítulo: al empezar y cada minuto
      if (n++ % 300 === 0) void traerExtras().then((x) => vivo && (ex = x));
      const cv = ref.current;
      if (!cv) return;
      const m = city.mapa();
      dibujar(cv, m, { escala: cv.clientWidth / 84, centro: { x: m.x, z: m.z }, giro: m.giro, redondo: true, t }, ex);
      setTexto(m.objetivo?.texto ?? null);
    }, 200);
    return () => {
      vivo = false;
      window.clearInterval(id);
    };
  }, [city]);
  if (!city) return null;
  return (
    <button
      type="button"
      className="pointer-events-auto flex flex-col items-center gap-0.5"
      onClick={() => gameStore.push({ kind: "mapa" })}
      title="El mapa: toca para ver toda la ciudad e ir a cada lugar"
      aria-label={`Mapa${texto ? `: tu objetivo es ${texto}` : ""}`}
      data-testid="ciudad-minimapa"
    >
      <canvas ref={ref} className="tpl-minimapa h-[92px] w-[92px] sm:h-[112px] sm:w-[112px]" />
      {texto && <span className="tpl-minimapa-meta max-w-[124px] truncate rounded-full bg-black/60 px-2 py-0.5 text-[11.5px] font-bold text-amber-200"><Ico e="🎯" /> {texto}</span>}
    </button>
  );
}

/** El mapa de toda la ciudad: la pintura con sus chinchetas y, debajo, los mismos lugares en fotos. */
export function MapaView({ city }: { city: CiudadWorld | null }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [m, setM] = useState<MapaVista | null>(null);
  const [ex, setEx] = useState<ExtrasMapa | null>(null);
  const exRef = useRef<ExtrasMapa | null>(null);
  useEffect(() => {
    let vivo = true;
    void traerExtras().then((x) => {
      if (!vivo) return;
      exRef.current = x;
      setEx(x);
    });
    return () => {
      vivo = false;
    };
  }, []);
  useEffect(() => {
    if (!city) return;
    let t = 0;
    const centro = { x: (PINTURA.x0 + PINTURA.x1) / 2, z: (PINTURA.z0 + PINTURA.z1) / 2 };
    const pintar = () => {
      t += 0.2;
      const cv = ref.current;
      if (!cv) return;
      const v = city.mapa();
      dibujar(cv, v, { escala: cv.clientWidth / (PINTURA.x1 - PINTURA.x0), centro, giro: Math.PI, redondo: false, t }, exRef.current);
      setM(v);
    };
    pintar();
    const id = window.setInterval(pintar, 200);
    return () => window.clearInterval(id);
  }, [city]);
  const ir = (id: (typeof LUGARES)[number]["id"]) => {
    city?.irA(id);
    gameStore.close();
  };
  const caminar = (x: number, z: number) => {
    city?.caminarA(x, z);
    gameStore.close();
  };
  const alRecado = () => {
    const id = ex!.recado!.id;
    gameStore.close();
    setTimeout(() => city?.irAPersonaje(id), 60);
  };
  /** Dónde queda un punto de la ciudad en la pintura. */
  const en = (x: number, z: number) => ({ left: `${((x - PINTURA.x0) / (PINTURA.x1 - PINTURA.x0)) * 100}%`, top: `${((z - PINTURA.z0) / (PINTURA.z1 - PINTURA.z0)) * 100}%` });
  const tocar = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const r = e.currentTarget.getBoundingClientRect();
    const L = P.LIMITES;
    const x = PINTURA.x0 + ((e.clientX - r.left) / r.width) * (PINTURA.x1 - PINTURA.x0);
    const z = PINTURA.z0 + ((e.clientY - r.top) / r.height) * (PINTURA.z1 - PINTURA.z0);
    caminar(Math.min(L.maxX, Math.max(L.minX, x)), Math.min(L.maxZ, Math.max(L.minZ, z)));
  };
  return (
    <Card arte="mapa" baja wide title="El mapa de Jerusalén" onClose={() => gameStore.close()} testid="ciudad-mapa">
      {/* en la computadora: el mapa a un lado y los lugares al otro */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 p-3 text-sm sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] sm:gap-4 sm:p-4">
      <div className="space-y-3">
        <p className="px-1 text-[14px] leading-snug">Toca un lugar para ir. O toca cualquier punto y tu personaje camina hasta allí.</p>
        <div className="tpl-mapa" style={{ aspectRatio: `${PINTURA.x1 - PINTURA.x0} / ${PINTURA.z1 - PINTURA.z0}` }} onClick={tocar} data-testid="mapa-ciudad">
          <img src={PINTURA.src} alt="Jerusalén vista desde arriba" draggable={false} />
          {LUGARES.map((l) => {
            const [x, z] = l.id === "casa" ? [m?.casa.x ?? 56, m?.casa.z ?? 30] : [l.x, l.z];
            return (
              <button key={l.id} type="button" className={`tpl-pin ${l.id === "casa" ? "tpl-pin-mio" : ""} ${l.aUnLado ? "tpl-pin-a-un-lado" : ""}`} style={en(x, z)} onClick={() => ir(l.id)} aria-label={`Ir a: ${l.nombre}`} data-testid={`mapa-pin-${l.id}`}>
                <i>
                  <Ico e={l.icono} />
                </i>
                <b>{l.corto}</b>
              </button>
            );
          })}
          {ex?.recado && (
            <button type="button" className="tpl-pin tpl-pin-late tpl-pin-arriba" style={en(ex.recado.x, ex.recado.z)} onClick={alRecado} aria-label={`Tu recado: ${ex.recado.nombre}`} data-testid="mapa-pin-recado">
              <i>
                <Ico e="📜" />
              </i>
              <b>Tu recado</b>
            </button>
          )}
          <canvas ref={ref} data-testid="mapa-lienzo" />
        </div>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-[13px] text-stone-500">
          <span className="flex items-center gap-1.5">
            <i className="tpl-yo" /> Tú
          </span>
          <span className="flex items-center gap-1.5">
            <i className="tpl-punto" style={{ background: "#2f7de0" }} /> Tus vecinos
          </span>
          <span className="flex items-center gap-1.5">
            <i className="tpl-punto" style={{ background: "#ffc428" }} /> Tu objetivo
          </span>
          {ex?.capitulo && (
            <span className="flex items-center gap-1.5">
              <i className="tpl-punto" style={{ background: "#c2410c" }} /> El capítulo de esta semana
            </span>
          )}
        </p>
      </div>
      <div className="space-y-3">
        {(m?.objetivo || ex?.recado || ex?.capitulo) && (
          <div className="grid gap-2" data-testid="mapa-hoy">
            {m?.objetivo && (
              <button type="button" className="tpl-opcion tpl-oro" onClick={() => caminar(m.objetivo!.x, m.objetivo!.z)} data-testid="mapa-caminar">
                <span className="text-[25px] leading-none">
                  <Ico e="🎯" />
                </span>
                <span className="min-w-0 flex-1" data-testid="mapa-objetivo">
                  <span className="block font-black">Tu objetivo: {m.objetivo.texto}</span>
                  <span className="block text-xs text-stone-500">Caminar hasta allá</span>
                </span>
              </button>
            )}
            {ex?.recado && (
              <button type="button" className="tpl-opcion" onClick={alRecado} data-testid="mapa-ir-recado">
                <span className="text-[25px] leading-none">
                  <Ico e="📜" />
                </span>
                <span className="min-w-0 flex-1 font-black">Tu recado: {ex.recado.nombre}</span>
              </button>
            )}
            {ex?.capitulo && (
              <button type="button" className="tpl-opcion" onClick={() => caminar(ex.capitulo!.x, ex.capitulo!.z)} data-testid="mapa-ir-capitulo">
                <span className="text-[25px] leading-none">
                  <Ico e={ex.capitulo.icono ?? ""} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-black">{ex.capitulo.titulo}</span>
                  <span className="block text-xs text-stone-500">El capítulo de esta semana</span>
                </span>
              </button>
            )}
          </div>
        )}
        <FotosLugares onIr={ir} />
      </div>
      </div>
    </Card>
  );
}
