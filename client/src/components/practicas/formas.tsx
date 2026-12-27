// Las formas de jugar que el motor saca del mismo contenido (shared/practicas.ts, `FORMATOS`): así cada práctica es
// distinta y nadie sabe con qué se va a encontrar. Las de un toque (elige la pareja, desliza, ¿cuál no va?, escalones,
// ¿dónde va?, ¿cuál es falsa?) se envían solas al tocar; las demás piden «Comprobar».
import { Fragment, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, MessageCircle, Search, User } from "lucide-react";
import type { RespuestaPractica } from "@shared/practicas";
import { Avance, EnEspacio, Frase, Idea, Marca, OpcionesDeUnToque, SignoError } from "./partes";
import { Opciones, type PropsPieza, type VistaDe, type VistaPieza } from "./piezas";

// ---------------------------------------------------------------- completa: elige la palabra

export function EligePalabra({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"elige">>) {
  const [elegidas, setElegidas] = useState<(string | null)[]>(() => vista.opciones.map(() => null));
  useEffect(() => {
    alCambiar(elegidas.every((x) => x != null) ? { pieza: "completa", huecos: elegidas as string[] } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elegidas]);
  return (
    <div data-testid="pieza-elige">
      <Frase
        partes={vista.partes}
        hueco={(h) => (
          <span className="fj-elige" role="radiogroup" aria-label={`Espacio ${h + 1}`}>
            {vista.opciones[h].map((o) => {
              const esta = elegidas[h] === o;
              const estado = correccion ? (o === correccion.correctas[h] ? "bien" : esta ? "mal" : "apagada") : esta ? "elegida" : undefined;
              return (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  onClick={() => {
                    if (bloqueado) return;
                    const n = [...elegidas];
                    n[h] = o;
                    setElegidas(n);
                  }}
                  data-estado={estado}
                  aria-checked={esta}
                  data-testid={`elige-${h}-${o}`}
                >
                  {o}
                </button>
              );
            })}
          </span>
        )}
      />
    </div>
  );
}

// ---------------------------------------------------------------- completa: escríbela

/** «Escríbela»: cada espacio muestra la primera letra y una raya por cada letra que falta («s _ _ _ _»). */
export function Escribela({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaDe<"escribe">>) {
  const [textos, setTextos] = useState<string[]>(() => vista.letras.map(() => ""));
  useEffect(() => {
    alCambiar(textos.every((x) => x.trim()) ? { pieza: "completa", huecos: textos } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textos]);
  return (
    <div data-testid="pieza-escribe">
      <Frase
        partes={vista.partes}
        hueco={(h) => {
          const marca: boolean | null = correccion ? correccion.marcas[h] : null;
          if (marca != null)
            return (
              <span className="fj-espacio" data-estado={marca ? "bien" : "mal"} data-testid={`escribe-${h}`}>
                <EnEspacio texto={textos[h].trim()} correcta={marca ? null : correccion.correctas[h]} />
              </span>
            );
          const letras = vista.letras[h];
          const inicial = vista.iniciales?.[h] ?? "";
          return (
            <input
              value={textos[h]}
              onChange={(e) => {
                const n = [...textos];
                n[h] = e.target.value;
                setTextos(n);
              }}
              disabled={bloqueado}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              placeholder={letras <= 12 ? `${inicial}${" _".repeat(Math.max(0, letras - 1))}` : `${inicial}… (${letras})`}
              style={{ width: `${Math.min(17, Math.max(7, letras * 1.18 + 2.6))}ch` }}
              className="fj-espacio"
              aria-label={`Espacio ${h + 1}: empieza con ${inicial} y tiene ${letras} letras`}
              data-testid={`escribe-${h}`}
            />
          );
        }}
      />
      {!correccion && <p className="fj-ayuda !text-left">Cada raya es una letra. Las tildes y las mayúsculas no importan, y en las palabras largas se perdona una letra.</p>}
    </div>
  );
}

// ---------------------------------------------------------------- relaciona: elige la pareja

export function EligePareja({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"elige-pareja">>) {
  return (
    <div data-testid="pieza-elige-pareja">
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Pareja ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      <Idea rotulo="¿Qué le corresponde?">{vista.idea}</Idea>
      <OpcionesDeUnToque opciones={vista.opciones} correcta={correccion ? correccion.correcta : null} bloqueado={bloqueado} alElegir={(k) => alEnviar({ pieza: "relaciona", opcion: k })} />
    </div>
  );
}

// ---------------------------------------------------------------- clasifica: desliza

/** «Desliza»: la tarjeta se lleva al lado de su grupo; mientras se mueve, toma el color del lado al que va. */
export function Desliza({ vista, correccion, devolucion, bloqueado, alEnviar }: PropsPieza<VistaDe<"desliza">>) {
  const quieto = useReducedMotion();
  const [elegido, setElegido] = useState<number | null>(null);
  const [hacia, setHacia] = useState<number | null>(null);
  useEffect(() => {
    setElegido(null);
    setHacia(null);
  }, [vista.frase]);
  const enviar = (g: number) => {
    if (bloqueado) return;
    setElegido(g);
    alEnviar({ pieza: "clasifica", grupo: g });
  };
  const ok = devolucion ? devolucion.bien : null;
  return (
    <div data-testid="pieza-desliza">
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Frase ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      <AnimatePresence mode="wait">
        <motion.div
          key={vista.frase}
          drag={bloqueado || quieto ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.7}
          onDrag={(_, info) => {
            const g = info.offset.x < -40 ? 0 : info.offset.x > 40 ? 1 : null;
            if (g !== hacia) setHacia(g);
          }}
          onDragEnd={(_, info) => {
            setHacia(null);
            if (info.offset.x < -100) enviar(0);
            else if (info.offset.x > 100) enviar(1);
          }}
          initial={quieto ? false : { opacity: 0, y: 20, rotate: -2 }}
          animate={ok === false && !quieto ? { opacity: 1, y: 0, rotate: 0, x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, y: 0, rotate: 0 }}
          exit={quieto ? undefined : { opacity: 0, x: elegido === 0 ? -160 : 160, rotate: elegido === 0 ? -12 : 12 }}
          className="fj-carta"
          data-estado={ok === true ? "bien" : ok === false ? "mal" : undefined}
          data-suelta={(!bloqueado && !quieto) || undefined}
        >
          {hacia != null && !correccion && <i className="fj-tono" data-tono={hacia} aria-hidden />}
          <p>{vista.frase}</p>
          {correccion && (
            <p className="mt-3 text-[15px] leading-5 font-bold">
              <span data-fijo>Va en:</span> {vista.grupos[correccion.grupo]}
            </p>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="grid grid-cols-2 gap-3 mt-4">
        {[0, 1].map((g) => (
          <motion.button key={g} type="button" whileTap={{ scale: 0.96 }} onClick={() => enviar(g)} disabled={bloqueado} className="fj-lado fj-tono" data-tono={g} data-elegido={elegido === g || hacia === g || undefined} data-testid={`desliza-${g}`}>
            {g === 0 && <ArrowLeft aria-hidden />}
            <span className="min-w-0">{vista.grupos[g]}</span>
            {g === 1 && <ArrowRight aria-hidden />}
          </motion.button>
        ))}
      </div>
      {!bloqueado && !quieto && <p className="fj-ayuda">Deslízala hacia su lado o toca el botón.</p>}
    </div>
  );
}

// ---------------------------------------------------------------- clasifica: ¿cuál no va?

export function Intruso({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"intruso">>) {
  return (
    <div data-testid="pieza-intruso">
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Ronda ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      <OpcionesDeUnToque cuadros prueba="intruso" opciones={vista.frases} correcta={correccion ? correccion.intruso : null} bloqueado={bloqueado} alElegir={(k) => alEnviar({ pieza: "clasifica", frase: k })} />
    </div>
  );
}

// ---------------------------------------------------------------- ordena: escalones

/** «Escalones»: la escalera se va armando de abajo arriba, con el escalón que toca ahora marcado encima. */
export function Escalones({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"escalones">>) {
  const quieto = useReducedMotion();
  const alto = (k: number) => ({ marginLeft: `${Math.min(k, 6) * 5}%` });
  return (
    <div data-testid="pieza-escalones">
      <p className="ac-pregunta mb-3.5">{vista.consigna}</p>
      <Avance paso={vista.paso} pasos={vista.pasos + 1}>{`Escalón ${vista.paso + 1} de ${vista.pasos + 1}`}</Avance>
      {/* la escalera que se va armando: cada escalón un poco más arriba y a la derecha */}
      <div className="flex flex-col-reverse gap-1.5 mb-4">
        {vista.colocados.map((c, k) => (
          <motion.div key={c} initial={quieto ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 26 }} style={alto(k)} className="fj-escalon">
            <span className="fj-numero" aria-hidden>
              {k + 1}
            </span>
            <span className="flex-1 min-w-0">{c}</span>
          </motion.div>
        ))}
        <div style={alto(vista.colocados.length)} className="fj-escalon" data-toca>
          <span className="fj-numero" aria-hidden>
            {vista.paso + 1}
          </span>
          <span data-fijo>{vista.colocados.length === 0 ? "¿Qué va primero?" : `¿Qué va en el escalón ${vista.paso + 1}?`}</span>
        </div>
      </div>
      <OpcionesDeUnToque opciones={vista.opciones} correcta={correccion ? correccion.correcta : null} bloqueado={bloqueado} alElegir={(k) => alEnviar({ pieza: vista.pieza, opcion: k } as RespuestaPractica)} />
    </div>
  );
}

// ---------------------------------------------------------------- ordena: ¿dónde va?

/** «¿Dónde va?»: un paso se salió de la lista y el alumno toca el lugar donde va (antes, entre o después de los otros). */
export function DondeVa({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"donde-va">>) {
  const quieto = useReducedMotion();
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => setSel(null), [vista.suelto]);
  const lugar = (s: number) => {
    const buena = correccion ? correccion.correcta === s : false;
    const mia = sel === s;
    if (correccion && !buena && !mia) return null;
    if (correccion && buena)
      return (
        <motion.div key={`l${s}`} initial={quieto ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="fj-paso" data-estado="bien" data-testid={`lugar-${s}`}>
          <Marca ok />
          <span className="flex-1 min-w-0">{vista.suelto}</span>
        </motion.div>
      );
    return (
      <motion.button
        key={`l${s}`}
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          if (bloqueado) return;
          setSel(s);
          alEnviar({ pieza: vista.pieza, opcion: s } as RespuestaPractica);
        }}
        className="fj-hueco-fila"
        data-estado={correccion ? "mal" : mia ? "elegida" : undefined}
        aria-label={s === 0 ? "Ponerlo al comienzo" : s === vista.lista.length ? "Ponerlo al final" : `Ponerlo después de: ${vista.lista[s - 1]}`}
        data-testid={`lugar-${s}`}
      >
        <span data-fijo>
          {correccion && <SignoError className="w-3.5 h-3.5" />}
          {correccion ? "Aquí no" : "Aquí"}
        </span>
      </motion.button>
    );
  };
  return (
    <div data-testid="pieza-donde-va">
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Ronda ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      <Idea izquierda rotulo={vista.pieza === "linea" ? "¿Dónde va este hecho?" : "¿Dónde va este paso?"}>
        {vista.suelto}
      </Idea>
      <div className="grid gap-1">
        {lugar(0)}
        {vista.lista.map((s, k) => (
          <Fragment key={k}>
            <div className="fj-paso">{s}</div>
            {lugar(k + 1)}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- verdad: ¿cuál es falsa?

export function CualFalsa({ vista, correccion, bloqueado, alEnviar }: PropsPieza<VistaDe<"cual-falsa">>) {
  const falsa = vista.busca === "falsa";
  return (
    <div data-testid="pieza-cual-falsa">
      <Avance paso={vista.paso} pasos={vista.pasos}>{`Ronda ${vista.paso + 1} de ${vista.pasos}`}</Avance>
      <p className="fj-pide" data-pide={falsa ? "mal" : "bien"}>
        <Marca ok={!falsa} grande />
        <span>{vista.consigna}</span>
      </p>
      <OpcionesDeUnToque opciones={vista.afirmaciones} correcta={correccion ? correccion.correcta : null} bloqueado={bloqueado} alElegir={(k) => alEnviar({ pieza: "verdad", frase: k })} />
    </div>
  );
}

// ---------------------------------------------------------------- error: detective

/** «Detective»: las frases van seguidas, como un párrafo; se toca la que tiene el error. */
export function Detective({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"error">>) {
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    alCambiar(sel == null ? null : { pieza: "error", frase: sel });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  return (
    <div data-testid="pieza-detective">
      <div className="fj-papel !leading-[34px]">
        <p className="fj-papel-t">
          <Search aria-hidden /> <span data-fijo>El texto</span>
        </p>
        <p>
          {vista.frases.map((f, k) => {
            const esMalo = correccion ? correccion.malo === k : false;
            const estado = correccion ? (esMalo ? "falto" : sel === k ? "mal" : "nada") : sel === k ? "elegida" : undefined;
            return (
              <span key={k}>
                <button type="button" onClick={() => !bloqueado && setSel(k)} className="fj-palabra text-left" data-estado={estado} aria-pressed={sel === k} data-testid={`frase-${k}`}>
                  {f}
                </button>{" "}
              </span>
            );
          })}
        </p>
      </div>
      {correccion ? (
        <div className="fj-buena mt-4">
          <p data-fijo>Debería decir:</p>
          <p className="!text-[16px] !leading-[23px] !font-semibold !text-ac-texto">{correccion.correccion}</p>
        </div>
      ) : (
        <p className="fj-ayuda" data-fijo>
          {sel == null ? "Toca la frase que tiene el error." : "Si estás seguro, comprueba."}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- situación: conversación

/** «Conversación»: el caso llega como un mensaje y las opciones son las respuestas que podrías escribir. */
export function Chat({ vista, correccion, bloqueado, alCambiar }: PropsPieza<VistaPieza<"situacion">>) {
  const quieto = useReducedMotion();
  const [sel, setSel] = useState<number | null>(null);
  // quien escribe: lo que va antes de los dos puntos del caso («Un compañero te dice: …»)
  const { quien, mensaje } = useMemo(() => {
    const k = vista.caso.indexOf(":");
    return k > 0 && k < 90 ? { quien: vista.caso.slice(0, k), mensaje: vista.caso.slice(k + 1).trim() } : { quien: "", mensaje: vista.caso };
  }, [vista.caso]);
  return (
    <div data-testid="pieza-chat">
      <div className="fj-charla">
        {quien && <p className="fj-quien">{quien}</p>}
        <motion.div initial={quieto ? false : { opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} className="flex items-end gap-2">
          <span className="w-8 h-8 shrink-0 rounded-full bg-ac-info-b text-white flex items-center justify-center" aria-hidden>
            <User className="w-[18px] h-[18px]" />
          </span>
          <p className="fj-globo">{mensaje}</p>
        </motion.div>
        {sel != null && (
          <motion.div key={sel} initial={quieto ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} className="flex justify-end">
            <p className="fj-globo" data-mio data-estado={correccion ? (correccion.correcta === sel ? "bien" : "mal") : undefined}>
              {correccion && (correccion.correcta === sel ? <Check aria-hidden /> : <SignoError className="" />)}
              {vista.opciones[sel]}
            </p>
          </motion.div>
        )}
      </div>
      <p className="ac-pregunta mt-4 mb-3.5 flex items-start gap-2">
        <MessageCircle className="w-6 h-6 mt-0.5 shrink-0 text-ac-pri-texto" aria-hidden /> <span>{vista.pregunta}</span>
      </p>
      <Opciones
        opciones={vista.opciones}
        correcta={correccion ? correccion.correcta : null}
        explicas={correccion ? correccion.explicas : null}
        bloqueado={bloqueado}
        alElegir={(k) => {
          setSel(k);
          alCambiar({ pieza: "situacion", opcion: k });
        }}
      />
    </div>
  );
}
