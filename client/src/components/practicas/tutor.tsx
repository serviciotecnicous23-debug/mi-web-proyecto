// El tutor virtual (17-dic, docs/academia-tutor.md): Bernabé, el tutor de la academia, o el personaje del alumno, le
// ayuda con lo que se le pasó en las prácticas. Aquí están sus piezas en pantalla:
// - `useTutor`: quién es el tutor (se elige en su página y se recuerda en este equipo);
// - `FiguraTutor`: el único lugar que lo dibuja (personaje 2D vivo, docs/academia-personajes-vivos.md);
// - `TarjetaTutor`: el tutor en el salón y en Practicar, con lo que espera su repaso;
// - `AvisoDelTutor`: al terminar una práctica con errores, el tutor ofrece repasarlos;
// - `FichaDelTutor`: antes de cada actividad del repaso, qué se falló, cuándo, qué se eligió y su consejo;
// - `ElegirTutor`: Bernabé o el propio personaje.
// (El final del repaso está en tutor-resultado.tsx.)
// Solo muestra: lo que se da lo decide el servidor (server/academia-tutor.ts).
import { useEffect, useState, type ReactNode, type CSSProperties } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCheck, HeartHandshake, History, Lightbulb, MousePointerClick, RotateCcw, Star } from "lucide-react";
import { Personaje2D, type Encuadre, type Estado } from "@/components/academia/personaje2d";
import { Actor, tieneDibujo } from "@/components/academia/actor";
import { pedir, type ErrorAcademia } from "@/components/academia/api";
import { REPRODUCTOR, type IntentoVista } from "@shared/practicas";
import type { Aspecto } from "@shared/academia-personaje";
import { ASPECTO_BERNABE, type AvisoTutor, type FichaTutor, type QuienTutor, type TutorVista } from "@shared/academia-tutor";

// ---------------------------------------------------------------- quién es el tutor

const CLAVE = "academia:tutor";
const EVENTO = "academia:tutor";

export function tutorElegido(): QuienTutor {
  try {
    return localStorage.getItem(CLAVE) === "propio" ? "propio" : "bernabe";
  } catch {
    return "bernabe";
  }
}

function guardarTutor(q: QuienTutor) {
  try {
    localStorage.setItem(CLAVE, q);
  } catch {
    // sin almacenamiento: queda Bernabé
  }
  window.dispatchEvent(new Event(EVENTO));
}

/** El tutor de este alumno: Bernabé, o su propio personaje si lo eligió y ya lo creó. */
export function useTutor() {
  const { data } = useQuery<{ aspecto: Aspecto | null } | null>({ queryKey: ["/api/academia/aspecto"], staleTime: 5 * 60_000 });
  const [quien, setQuien] = useState<QuienTutor>(tutorElegido);
  useEffect(() => {
    const cambio = () => setQuien(tutorElegido());
    window.addEventListener(EVENTO, cambio);
    return () => window.removeEventListener(EVENTO, cambio);
  }, []);
  const propio = data?.aspecto ?? null;
  const esBernabe = !(quien === "propio" && propio);
  return {
    aspecto: esBernabe ? ASPECTO_BERNABE : propio!,
    esBernabe,
    /** Su personaje, si ya lo creó (para ofrecerlo como tutor). */
    propio,
    elegir: (q: QuienTutor) => {
      guardarTutor(q);
      setQuien(q);
    },
  };
}

// ---------------------------------------------------------------- lo que pide al servidor

export function useTutorVista(activo = true) {
  return useQuery<TutorVista, ErrorAcademia>({
    queryKey: ["academia", "tutor"],
    queryFn: () => pedir("GET", "/api/academia/tutor"),
    enabled: activo,
    retry: false,
    staleTime: 30_000,
  });
}

export const empezarRepaso = (pedido: { intento?: number | null; materia?: string | null; retomar?: boolean }) =>
  pedir<IntentoVista>("POST", "/api/academia/tutor/empezar", { ...pedido, reproductor: REPRODUCTOR });

/** La dirección del repaso con el tutor (de una práctica, de una materia o lo más reciente). */
export const enlaceRepaso = (pedido: { intento?: number | null; materia?: string | null } = {}) =>
  pedido.intento ? `/academia/tutor/repaso?intento=${pedido.intento}` : pedido.materia ? `/academia/tutor/repaso?materia=${encodeURIComponent(pedido.materia)}` : "/academia/tutor/repaso";

// ---------------------------------------------------------------- piezas

type Gesto = { estado: Estado; n: number } | null;

/**
 * La figura del tutor, en un solo lugar: Bernabé con el personaje 2D de la academia y su aspecto (`ASPECTO_BERNABE`), o
 * el personaje del alumno si lo eligió. `estado` es el de fondo (al que vuelve solo) y `reaccion` un gesto de un momento.
 * Cuando lleguen los maestros bíblicos con su propio dibujo (fase 2 de docs/academia-personajes-vivos.md), Bernabé se
 * cambia aquí y en ningún otro lado.
 */
export function FiguraTutor({
  aspecto,
  esBernabe,
  alto,
  encuadre = "medio",
  estado = "reposo",
  reaccion = null,
  vivo = true,
  girable = false,
  ancho,
}: {
  aspecto: Aspecto;
  esBernabe: boolean;
  alto: number;
  /** (18-dic) El ancho de su cuadro cuando va en una escena con mesa (encuadreEscena); el personaje propio lo ignora. */
  ancho?: number;
  encuadre?: Encuadre;
  estado?: Estado;
  reaccion?: Gesto;
  vivo?: boolean;
  girable?: boolean;
}) {
  // (18-dic) Bernabé pintado, como el resto del elenco, en cuanto tenga su dibujo; el tutor que eligió su propio
  // personaje sigue con el suyo.
  if (esBernabe && tieneDibujo("bernabe"))
    return (
      <Actor
        id="bernabe"
        alto={alto}
        ancho={ancho}
        encuadre={encuadre === "cuerpo" ? "cuerpo" : "medio"}
        estado={estado}
        reaccion={reaccion}
        vivo={vivo}
        etiqueta="Bernabé, tu tutor"
      />
    );
  return (
    <Personaje2D
      aspecto={aspecto}
      alto={alto}
      encuadre={encuadre}
      vivo={vivo}
      girable={girable}
      acompana={!girable}
      estado={estado}
      reaccion={reaccion}
      sinFondo
      etiqueta={esBernabe ? "Bernabé, tu tutor" : "Tu tutor"}
    />
  );
}

/** Lo que dice el tutor, en un globo que sale de su lado. */
export function GloboTutor({
  children,
  className = "",
  testId,
  cola = "abajo",
  style,
}: {
  children: ReactNode;
  className?: string;
  testId?: string;
  /** (18-dic) De qué lado sale la colita del globo: abajo (por defecto) o a la izquierda, hacia el tutor. */
  cola?: "abajo" | "izq";
  style?: CSSProperties;
}) {
  const quieto = useReducedMotion();
  return (
    <motion.div
      initial={quieto ? false : { opacity: 0, scale: 0.85, x: -8 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 22, delay: 0.15 }}
      // (18-dic) el globo del diseño nuevo (academia.css), el mismo de la práctica y la lección
      className={`ac-globo text-[15px] leading-snug ${className}`}
      style={{ maxWidth: "none", ...style }}
      data-cola={cola === "izq" ? "izq" : undefined}
      data-testid={testId}
    >
      {children}
    </motion.div>
  );
}

/** El nombre del tutor como etiqueta pequeña («Bernabé, tu tutor» o «Tu personaje, tu tutor»). */
export function NombreTutor({ esBernabe, className = "" }: { esBernabe: boolean; className?: string }) {
  return <p className={`text-[11px] font-bold uppercase tracking-wide ${className}`}>{esBernabe ? "Bernabé, tu tutor" : "Tu personaje, tu tutor"}</p>;
}

/**
 * El tutor en el salón y en Practicar: su retrato, lo que dice y el botón para repasar. Si no hay nada que repasar, lo
 * dice y queda a mano para cuando haga falta.
 */
export function TarjetaTutor({ activo, sinErrores = false, className = "" }: { activo: boolean; sinErrores?: boolean; className?: string }) {
  const q = useTutorVista(activo);
  const { aspecto, esBernabe } = useTutor();
  const d = q.data;
  // (`sinErrores`: solo cuando no hay nada que repasar; en «Practicar», si hay, va FilaTutor antes del camino)
  if (!activo || !d || (sinErrores && d.pendientes > 0)) return null;
  const n = d.pendientes;
  const lleno = d.hoy.puntos >= d.hoy.tope;
  return (
    <section className={`ac-tarjeta relative overflow-hidden bg-gradient-to-br from-ac-pri-suave/70 to-ac-sup p-4 ${className}`} aria-labelledby="tarjeta-tutor" data-testid="tarjeta-tutor">
      <div className="flex items-end gap-3">
        <Link href="/academia/tutor" className="shrink-0 -mb-4 -ml-1" aria-label={esBernabe ? "Ver a Bernabé, mi tutor" : "Ver a mi tutor"}>
          <FiguraTutor aspecto={aspecto} esBernabe={esBernabe} alto={128} />
        </Link>
        <div className="flex-1 min-w-0 pb-1">
          <div className="flex items-center justify-between gap-2">
            <p id="tarjeta-tutor" className="ac-etiqueta flex items-center gap-1.5 text-ac-pri-texto">
              <HeartHandshake className="w-3.5 h-3.5" /> Tu tutor
            </p>
            <Link href="/academia/tutor" className="inline-flex items-center gap-0.5 min-h-[32px] text-xs font-bold text-ac-pri-texto hover:underline" data-testid="tarjeta-tutor-ver">
              Ver más <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <GloboTutor className="mt-1 text-[14px]" testId="tarjeta-tutor-globo">
            {n === 0
              ? "No tienes errores por repasar. Cuando algo se te pase en una práctica, lo vemos juntos."
              : n === 1
                ? "Tienes 1 error por repasar. ¿Lo vemos juntos?"
                : `Tienes ${n} errores por repasar. ¿Los vemos juntos?`}
          </GloboTutor>
        </div>
      </div>
      {n > 0 && (
        <Link
          href={enlaceRepaso()}
          className="ac-btn relative mt-5 w-full"
          data-testid="tarjeta-tutor-repasar"
        >
          <RotateCcw className="w-4 h-4" /> {esBernabe ? "Repasar con Bernabé" : "Repasar con mi tutor"}
        </Link>
      )}
      {n > 0 && (
        <p className="mt-2 text-xs text-ac-texto-2" data-testid="tarjeta-tutor-hoy">
          {lleno ? `Hoy ya ganaste tus ${d.hoy.tope} puntos del tutor. Repasar igual te ayuda.` : `Cada error corregido te da ${d.reglas.bien} puntos. Hoy llevas ${d.hoy.puntos} de ${d.hoy.tope}.`}
        </p>
      )}
    </section>
  );
}

/** (24-dic) En «Practicar», antes del camino: los errores que tiene por repasar, en un renglón con su botón. */
export function FilaTutor({ activo, className = "" }: { activo: boolean; className?: string }) {
  const { aspecto, esBernabe } = useTutor();
  const d = useTutorVista(activo).data;
  if (!activo || !d || !d.pendientes) return null;
  const n = d.pendientes;
  return (
    <section className={`ac-tarjeta flex items-end gap-2 overflow-hidden bg-gradient-to-r from-ac-pri-suave/80 to-ac-sup pl-2 pr-3 ${className}`} aria-label="Tu tutor" data-testid="fila-tutor">
      <Link href="/academia/tutor" className="shrink-0 pt-1" aria-label={esBernabe ? "Ver a Bernabé, mi tutor" : "Ver a mi tutor"}>
        <FiguraTutor aspecto={aspecto} esBernabe={esBernabe} alto={78} />
      </Link>
      <div className="min-w-0 flex-1 self-center py-2.5">
        <p className="text-[15px] font-bold leading-tight">{n === 1 ? "1 error por repasar" : `${n} errores por repasar`}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-ac-texto-2">{`Cada error corregido te da ${d.reglas.bien} puntos`}</p>
      </div>
      <Link href={enlaceRepaso()} className="ac-btn !mb-0 shrink-0 self-center !min-h-11 !px-4" data-testid="tarjeta-tutor-repasar">Repasar</Link>
    </section>
  );
}

/** Al terminar una práctica con errores: el tutor ofrece repasarlos (no es obligatorio). */
export function AvisoDelTutor({ aviso, intentoId, alIr }: { aviso: AvisoTutor; intentoId: number; alIr?: (href: string, comoSalida: boolean) => void }) {
  const { aspecto, esBernabe } = useTutor();
  const [saluda] = useState<Gesto>(() => ({ estado: "saluda", n: 1 }));
  const href = enlaceRepaso({ intento: intentoId });
  const n = aviso.pendientes;
  const lleno = aviso.hoy >= aviso.tope;
  return (
    <div className="ac-tarjeta mt-6 text-left bg-gradient-to-br from-ac-pri-suave/70 to-ac-sup p-4" data-testid="aviso-tutor">
      <NombreTutor esBernabe={esBernabe} className="text-ac-pri-texto" />
      <div className="mt-1 flex items-end gap-2">
        <div className="shrink-0 -mb-4 -ml-2">
          <FiguraTutor aspecto={aspecto} esBernabe={esBernabe} alto={118} estado="atento" reaccion={saluda} />
        </div>
        <GloboTutor className="flex-1 mb-2 text-[14px]">
          {n === 1 ? "Se te pasó una actividad. ¿La repasamos juntos ahora?" : `Se te pasaron ${n} actividades. ¿Las repasamos juntos ahora?`}
        </GloboTutor>
      </div>
      <p className="relative mt-5 text-[13px] text-ac-texto-2">
        {lleno
          ? `Hoy ya ganaste tus ${aviso.tope} puntos del tutor, pero repasar siempre ayuda a que no se te olvide.`
          : "Cada una que corrijas te da 5 puntos, y tu nota de prácticas puede subir un poco. No es obligatorio."}
      </p>
      <Link
        href={href}
        onClick={(e) => {
          if (!alIr) return;
          e.preventDefault();
          alIr(href, false);
        }}
        className="ac-btn mt-3 w-full"
        data-testid="repasar-con-tutor"
      >
        <RotateCcw className="w-4 h-4" /> {esBernabe ? "Repasar con Bernabé" : "Repasar con mi tutor"}
      </Link>
    </div>
  );
}

const hace = (iso: string | null) => {
  if (!iso) return null;
  const dias = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return dias <= 0 ? "hoy" : dias === 1 ? "ayer" : `hace ${dias} días`;
};

/** Antes de cada actividad del repaso: qué se falló, de qué lección, qué se eligió y el consejo del tutor. */
export function FichaDelTutor({
  ficha,
  n,
  total,
  aspecto,
  esBernabe,
  alSeguir,
}: {
  ficha: FichaTutor;
  n: number;
  total: number;
  aspecto: Aspecto;
  esBernabe: boolean;
  alSeguir: () => void;
}) {
  const quieto = useReducedMotion();
  // (la primera ficha saluda; la que ya se pasó varias veces anima; las demás, solo la presenta)
  const [gesto] = useState<Gesto>(() => (n === 0 ? { estado: "saluda", n: 1 } : ficha.veces >= 2 ? { estado: "anima", n: n + 1 } : null));
  const cuando = hace(ficha.fallado);
  return (
    <motion.div
      key={`ficha-${n}`}
      initial={quieto ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="pt-1"
      data-testid="ficha-tutor"
    >
      <div className="flex items-center justify-between gap-2">
        <NombreTutor esBernabe={esBernabe} className="text-ac-pri-texto" />
        <span className="text-xs text-ac-texto-2 tabular-nums">{`${n + 1}/${total}`}</span>
      </div>
      <div className="mt-1 flex items-end gap-2">
        <div className="shrink-0 -ml-2">
          <FiguraTutor aspecto={aspecto} esBernabe={esBernabe} alto={150} estado="explica" reaccion={gesto} />
        </div>
        <GloboTutor className="flex-1 mb-6" testId="ficha-tutor-globo">
          {ficha.intro}
        </GloboTutor>
      </div>
      <div className="ac-tarjeta -mt-2 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-ac-texto-2 flex items-center gap-1.5">
          <History className="w-3.5 h-3.5" /> Lo que se te pasó
        </p>
        <p className="mt-1.5 font-bold leading-snug">{`Lección ${ficha.leccion.n}: ${ficha.leccion.titulo}`}</p>
        <p className="text-sm text-ac-texto-2">{ficha.materia}</p>
        {ficha.objetivo && (
          <p className="mt-2 text-[14px] leading-snug">
            <span className="font-semibold">Lo que practica: </span>
            {/* (el objetivo es contenido de la lección: se queda en español, como la lección) */}
            <span data-no-traducir>{ficha.objetivo}</span>
          </p>
        )}
        <p className="mt-2 text-[13px] text-ac-texto-2">
          {ficha.veces === 1 ? (cuando ? `Se te pasó una vez, ${cuando}.` : "Se te pasó una vez.") : cuando ? `Se te pasó ${ficha.veces} veces; la última, ${cuando}.` : `Se te pasó ${ficha.veces} veces.`}
        </p>
        {ficha.antes && (
          <div className="mt-3 rounded-2xl bg-ac-mal-b/[0.08] ring-1 ring-ac-mal-b/25 px-3 py-2" data-testid="ficha-tutor-antes">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ac-mal-t ">La vez pasada elegiste esta, y no era</p>
            <p className="text-[14px] leading-snug line-through decoration-ac-mal-b/60" data-solo-fijos>
              {ficha.antes}
            </p>
          </div>
        )}
        <div className="mt-3 rounded-2xl bg-ac-oro/15 ring-1 ring-ac-oro/30 px-3 py-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-ac-casi-t  flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5" /> El consejo de tu tutor
          </p>
          <p className="text-[14px] leading-snug">{ficha.consejo}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={alSeguir}
        className="ac-btn mt-5 w-full text-[17px]"
        data-testid="ficha-tutor-seguir"
      >
        <MousePointerClick className="w-5 h-5" /> Intentarla otra vez
      </button>
    </motion.div>
  );
}

/** Elegir el tutor: Bernabé o el propio personaje (si ya lo creó). */
export function ElegirTutor({ className = "" }: { className?: string }) {
  const { esBernabe, propio, elegir } = useTutor();
  const quieto = useReducedMotion();
  return (
    <div className={className} data-testid="elegir-tutor">
      <p className="text-sm font-bold">¿Quién te acompaña?</p>
      <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tu tutor">
        {(
          [
            { q: "bernabe" as const, texto: "Bernabé", detalle: "El tutor de la academia", aspecto: ASPECTO_BERNABE },
            { q: "propio" as const, texto: "Mi personaje", detalle: propio ? "Tu personaje de estudio" : "Créalo primero", aspecto: propio },
          ] as const
        ).map((o) => {
          const activo = o.q === "bernabe" ? esBernabe : !esBernabe;
          const deshabilitado = o.q === "propio" && !propio;
          return (
            <button
              key={o.q}
              type="button"
              role="radio"
              aria-checked={activo}
              disabled={deshabilitado}
              onClick={() => elegir(o.q)}
              className={`relative rounded-2xl border-2 bg-ac-sup p-2 pt-1 text-center transition-colors disabled:opacity-60 ${activo ? "border-ac-pri bg-ac-pri-suave/60" : "border-ac-borde hover:border-ac-pri/50"}`}
              data-testid={`elegir-tutor-${o.q}`}
            >
              <span className="flex justify-center h-[92px] overflow-hidden">
                {o.aspecto ? (
                  <FiguraTutor aspecto={o.aspecto} esBernabe={o.q === "bernabe"} alto={92} encuadre="busto" vivo={false} />
                ) : (
                  <Star className="w-8 h-8 mt-7 text-ac-texto-2" aria-hidden />
                )}
              </span>
              <span className="block font-bold text-sm">{o.texto}</span>
              <span className="block text-[11px] text-ac-texto-2 leading-tight">{o.detalle}</span>
              <AnimatePresence>
                {activo && (
                  <motion.span
                    initial={quieto ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-ac-pri text-white flex items-center justify-center"
                    aria-hidden
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </div>
      {!propio && (
        <p className="mt-2 text-xs text-ac-texto-2">
          <Link href="/academia/personaje" className="font-semibold text-ac-info-t  hover:underline">
            Crea tu personaje
          </Link>{" "}
          y también puede ser tu tutor.
        </p>
      )}
    </div>
  );
}
