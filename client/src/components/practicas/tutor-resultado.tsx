// El final de un repaso con el tutor (17-dic, docs/academia-tutor.md): lo que se corrigió, los puntos del tutor con el
// tope del día, lo que subió la nota y el nivel de fuego. Solo muestra lo que decidió el servidor.
import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { CheckCheck, RotateCcw, TrendingUp } from "lucide-react";
import { AvisoLogrosNuevos } from "@/components/academia/logros";
import type { ResultadoPractica } from "@shared/practicas";
import type { Aspecto } from "@shared/academia-personaje";
import { NivelFuego, RepasoFallos, type FalloRepaso } from "./resultado";
import { FiguraTutor, GloboTutor } from "./tutor";

export function ResultadoDelTutor({
  r,
  aspecto,
  esBernabe,
  fallos,
  alEstallar,
  alSalir,
  alOtraVez,
  alIr,
}: {
  r: ResultadoPractica;
  aspecto: Aspecto;
  esBernabe: boolean;
  fallos: FalloRepaso[];
  alEstallar?: (x: number, y: number, fuerza: number, tono: number) => void;
  alSalir: () => void;
  alOtraVez?: () => void;
  alIr?: (href: string, comoSalida: boolean) => void;
}) {
  const quieto = useReducedMotion();
  const t = r.tutor;
  // (celebra si corrigió todo, se alegra si corrigió algo y, si no salió ninguna, anima)
  const [gesto] = useState(() =>
    t ? { estado: t.total > 0 && t.corregidas === t.total ? ("celebra" as const) : t.corregidas > 0 ? ("feliz" as const) : ("anima" as const), n: 1 } : null,
  );
  if (!t) return null;
  const todo = t.total > 0 && t.corregidas === t.total;
  const titulo = todo ? "¡Todo corregido!" : t.corregidas > 0 ? "¡Buen repaso!" : "Repaso hecho";
  const dice = todo
    ? "¡Así se aprende! Lo que se te había pasado ya lo tienes."
    : t.corregidas > 0
      ? "Bien hecho. Lo que faltó vuelve en tu próximo repaso, hasta que salga."
      : "Hoy costó, y está bien: lee las explicaciones y lo vemos otra vez.";
  const llego = t.sinTope > t.puntos;
  return (
    <div className="text-center pt-1" data-testid="resultado-tutor">
      <div className="flex items-end justify-center gap-1">
        <div className="shrink-0">
          <FiguraTutor aspecto={aspecto} esBernabe={esBernabe} alto={170} estado="conversa" reaccion={gesto} />
        </div>
        <GloboTutor className="mb-10 max-w-[200px] text-left text-[14px]" testId="resultado-tutor-globo">
          {dice}
        </GloboTutor>
      </div>
      <h2 className="mt-1 text-3xl font-black">{titulo}</h2>
      <p className="mt-2 inline-flex items-center gap-2 text-lg font-bold" data-testid="resultado-tutor-corregidas">
        <CheckCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
        {t.total === 1 ? (t.corregidas === 1 ? "Corregiste la actividad" : "Todavía no salió") : `Corregiste ${t.corregidas} de ${t.total}`}
      </p>
      {t.medias > 0 && <p className="text-sm text-muted-foreground">{t.medias === 1 ? "Una quedó a medias." : `${t.medias} quedaron a medias.`}</p>}

      <motion.div
        initial={quieto ? false : { scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.5 }}
        className="mt-4 rounded-3xl border border-sky-500/35 bg-sky-500/[0.07] p-4"
        data-testid="resultado-tutor-puntos"
      >
        <p className="text-3xl font-black text-sky-700 dark:text-sky-300 tabular-nums">{`+${t.puntos}`}</p>
        <p className="text-sm font-semibold">{t.puntos === 1 ? "punto del tutor" : "puntos del tutor"}</p>
        <div className="mt-3 h-2.5 rounded-full bg-foreground/10 overflow-hidden" role="progressbar" aria-valuenow={t.hoy} aria-valuemin={0} aria-valuemax={t.tope} aria-label="Los puntos del tutor de hoy">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500" initial={quieto ? false : { width: 0 }} animate={{ width: `${Math.min(100, (t.hoy / Math.max(1, t.tope)) * 100)}%` }} transition={{ duration: 0.9, delay: 0.8 }} />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">{`Hoy llevas ${t.hoy} de ${t.tope} puntos del tutor.`}</p>
        {llego && <p className="mt-1 text-xs font-semibold text-sky-800 dark:text-sky-200">Llegaste al tope de hoy: mañana puedes ganar más.</p>}
      </motion.div>

      {(t.bonos.length > 0 || t.notas.length > 0) && (
        <div className="mt-4 text-left rounded-3xl border border-emerald-500/35 bg-emerald-500/[0.07] p-4" data-testid="resultado-tutor-nota">
          <p className="font-bold flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Lo que subió en tus notas
          </p>
          <ul className="mt-2 space-y-1.5 text-[14px]">
            {t.bonos.map((b) => (
              <li key={`b-${b.materia}`}>{`Tu nota de prácticas en «${b.titulo}»: de ${b.antes} a ${b.ahora}.`}</li>
            ))}
            {t.notas.map((x) => (
              <li key={`n-${x.materia}`} className="font-semibold">{`Tu nota de «${x.titulo}»: de ${x.antes ?? 0} a ${x.ahora ?? 0}.`}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">El tutor suma 1 a tu nota de prácticas por cada lección que corriges con él, hasta 3 por materia.</p>
        </div>
      )}

      {r.academia && <NivelFuego antes={r.academia.antes} ahora={r.academia.ahora} alEstallar={alEstallar} aspecto={r.aspecto} alIr={alIr} />}

      {fallos.length > 0 && <RepasoFallos fallos={fallos} />}

      {r.logros && r.logros.length > 0 && <AvisoLogrosNuevos nuevos={r.logros} aspecto={r.aspecto} alIr={alIr ? (href) => alIr(href, false) : undefined} />}

      <div className="mt-6 flex flex-col gap-2">
        {t.quedan > 0 && alOtraVez && (
          <button
            type="button"
            onClick={() => alOtraVez()}
            className="h-12 rounded-2xl font-bold text-white bg-gradient-to-r from-sky-600 to-indigo-600 flex items-center justify-center gap-2"
            data-testid="seguir-repasando"
          >
            <RotateCcw className="w-4 h-4" /> {t.quedan === 1 ? "Repasar el que queda" : `Seguir repasando (quedan ${t.quedan})`}
          </button>
        )}
        {r.siguiente && (
          <Link
            href={r.siguiente.href}
            onClick={(e) => {
              if (!alIr) return alSalir();
              e.preventDefault();
              alIr(r.siguiente!.href, true);
            }}
            className={`h-12 rounded-2xl font-bold flex items-center justify-center ${t.quedan > 0 && alOtraVez ? "border-2 border-border" : "text-white bg-gradient-to-r from-amber-500 to-orange-600"}`}
            data-testid="resultado-tutor-siguiente"
          >
            {r.siguiente.texto}
          </Link>
        )}
        <button type="button" onClick={alSalir} className="h-11 rounded-2xl font-semibold text-muted-foreground hover:bg-muted" data-testid="cerrar-resultado">
          Cerrar
        </button>
      </div>
    </div>
  );
}
