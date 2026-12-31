/**
 * La entrada de Jerusalén en línea: una terraza sobre la ciudad con el templo al fondo (pintada, client/public/arte-juegos/v1/
 * ventanas) y tu personaje vivo, con su ropa, parado en la alfombra. Debajo: con quién juegas (uno por camino), lo que pasó
 * mientras no estabas y la temporada con su escalera de gradas.
 */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, ChevronDown, Loader2, Pencil, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ESCALONES, MERITO_MIN_CARGO, MERITO_TURNO, NOMBRE_LIBRE, NOMBRE_PROPIO, PREGUNTAS_DIA, errorNombreLibre, escalonNombre, type EscalonId, type JerusalenEstado,
} from "@shared/jerusalen";
import { CAMINOS, CAMINOS_LISTA, ESTUDIOS_CARGO, PREMIO_CARGO, nombreEscalonCamino, type Camino } from "@shared/caminos";
import { estudioPorId } from "@shared/estudios";
import type { RopaVista } from "@shared/mercado";
import { adminQuitarCargo, adminRevisar, crearPersonaje, elegirPersonaje, escalonRank, renombrarPersonaje, vestiduraDe } from "./online";
import { Ico } from "./iconos";
import { Portrait } from "./Portrait";
import { MientrasNoEstabas } from "./RegresoUI";
import { NombreConRegistro } from "./RegistroUI";
import { Pestanas, fmt, pintura } from "./ui";
import { Figure, newRig, type FigureLook } from "./three/characters";
import { cerrarDibujante, nuevoDibujante } from "./three/dibujantes";
import { sinFuegos } from "./three/luces";
import "./templo.css";
import "./entrada.css";

/** La pintura de cada camino, en su tarjeta. */
const PINTURA_CAMINO: Record<Camino, string> = { sacerdocio: "camino", profecia: "profetas", realeza: "palacio" };

/**
 * Tu personaje, vivo, en la alfombra de la terraza: respira y mira alrededor; con el dedo se lo gira y vuelve solo a mirarte.
 * Se dibuja aparte, con fondo transparente y la luz del atardecer de la pintura. Si no hay WebGL, la terraza queda vacía.
 */
function FiguraViva({ look, ropa }: { look: FigureLook; ropa?: RopaVista }) {
  const caja = useRef<HTMLDivElement | null>(null);
  const figRef = useRef<Figure | null>(null);
  const inicial = useRef({ look, ropa });
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = nuevoDibujante({ antialias: true, alpha: true });
    } catch {
      return;
    }
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab";
    el.appendChild(canvas);
    const escena = new THREE.Scene();
    // el cielo lila de la tarde, el sol bajo que da de frente y de lado, y el borde de luz que viene del poniente
    escena.add(new THREE.HemisphereLight("#d9bff0", "#a06a48", 1.15));
    const sol = new THREE.DirectionalLight("#ffd3a0", 1.9);
    sol.position.set(-2.4, 3, 3.6);
    const contra = new THREE.DirectionalLight("#ff9a4d", 3.4);
    contra.position.set(2.8, 2.4, -3.2);
    escena.add(sol, contra);
    const camara = new THREE.PerspectiveCamera(22, 1, 0.05, 30);
    camara.position.set(0, 0.86, 3.72);
    camara.lookAt(0, 0.63, 0);
    const fig = new Figure(inicial.current.look);
    fig.setRopa(inicial.current.ropa);
    figRef.current = fig;
    escena.add(fig.root);
    const rig = newRig(0, 0);
    rig.t = 0;
    const g = { yaw: 0, arrastre: null as null | { x: number; yaw: number } };
    let vivo = true;
    let raf = 0;
    let antes = 0;
    let aLaVista = true;
    const pinta = () => sinFuegos(() => renderer.render(escena, camara));
    const medir = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      camara.aspect = r.width / r.height;
      camara.updateProjectionMatrix();
      if (quieto) pinta();
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    const cuadro = (ahora: number) => {
      raf = 0;
      if (!vivo || !aLaVista) return;
      raf = requestAnimationFrame(cuadro);
      const dt = Math.min(0.05, antes ? (ahora - antes) / 1000 : 0);
      antes = ahora;
      if (!g.arrastre) g.yaw += (Math.sin(rig.t * 0.45) * 0.16 - g.yaw) * Math.min(1, dt * 2.2);
      rig.yaw = g.yaw;
      rig.t += dt;
      fig.update(rig);
      pinta();
    };
    const anda = () => {
      if (!quieto && !raf) {
        antes = 0;
        raf = requestAnimationFrame(cuadro);
      }
    };
    void fig.listo().then(() => {
      if (!vivo) return;
      fig.update(rig);
      pinta();
      setListo(true);
      anda();
    });
    // solo se dibuja mientras se ve (cuida la batería)
    const ver = new IntersectionObserver(([x]) => {
      aLaVista = x.isIntersecting;
      if (aLaVista) anda();
    });
    ver.observe(el);
    const gira = (yaw: number) => {
      g.yaw = yaw;
      if (quieto) {
        rig.yaw = yaw;
        fig.update(rig);
        pinta();
      }
    };
    const abajo = (e: PointerEvent) => {
      g.arrastre = { x: e.clientX, yaw: g.yaw };
      canvas.setPointerCapture?.(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const mover = (e: PointerEvent) => {
      if (g.arrastre) gira(g.arrastre.yaw + (e.clientX - g.arrastre.x) * 0.012);
    };
    const arriba = () => {
      g.arrastre = null;
      // la vuelta más corta para quedar otra vez de frente
      g.yaw = Math.atan2(Math.sin(g.yaw), Math.cos(g.yaw));
      canvas.style.cursor = "grab";
    };
    canvas.addEventListener("pointerdown", abajo);
    canvas.addEventListener("pointermove", mover);
    canvas.addEventListener("pointerup", arriba);
    canvas.addEventListener("pointercancel", arriba);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      obs.disconnect();
      ver.disconnect();
      fig.dispose();
      figRef.current = null;
      cerrarDibujante(renderer);
      canvas.remove();
    };
  }, []);

  // otro personaje u otro camino: cambia de vestidura ahí mismo
  useEffect(() => {
    const fig = figRef.current;
    if (!fig) return;
    fig.setLook(look);
    fig.setRopa(ropa);
  }, [look, ropa]);

  return <div ref={caja} className={`jr-figura ${listo ? "jr-figura-lista" : ""}`} aria-hidden="true" data-testid="entrada-figura" />;
}

function NameChip({ label, title, active, onClick }: { label: string; title?: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} title={title} className="jr-nombre" aria-pressed={active}>
      {label}
    </button>
  );
}

/** La entrada: tu personaje, entrar a la ciudad y la temporada. */
export function EntradaJerusalen({
  estado,
  phase,
  onBack,
  onCiudad,
  onEstado,
}: {
  estado: JerusalenEstado;
  phase: string;
  onBack: () => void;
  onCiudad: (e: JerusalenEstado) => void;
  onEstado: (e: JerusalenEstado) => void;
}) {
  const p = estado.personaje;
  const t = estado.temporada;
  const caja = useRef<HTMLDivElement>(null);
  const [nombre, setNombre] = useState(NOMBRE_PROPIO);
  const [cambiar, setCambiar] = useState(false);
  // crear otro personaje: primero el camino, después el nombre
  const [nuevoCamino, setNuevoCamino] = useState<Camino | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const starting = phase === "starting";
  // con el que juegas va primero
  const personajes = [...(estado.personajes ?? [])].sort((a, b) => Number(b.activo) - Number(a.activo));
  const libres = CAMINOS_LISTA.filter((c) => !personajes.some((x) => x.camino === c));
  const caminoForm: Camino = nuevoCamino ?? (p ? p.camino : "sacerdocio");
  const listaNombres = caminoForm === "sacerdocio" ? estado.nombres : CAMINOS[caminoForm].nombres;
  const formulario = !p || cambiar || !!nuevoCamino;
  const arriba = () => caja.current?.scrollTo({ top: 0, behavior: "smooth" });
  const guardar = async () => {
    setBusy(true);
    setError(null);
    const r = p && !nuevoCamino ? await renombrarPersonaje(nombre) : await crearPersonaje(nombre, caminoForm);
    setBusy(false);
    if (r.ok && r.data) {
      onEstado(r.data);
      setCambiar(false);
      setNuevoCamino(null);
      arriba(); // a ver a tu personaje en la terraza
    } else setError(r.data?.message || "No se pudo guardar. Intenta de nuevo.");
  };
  const elegir = async (id: number) => {
    setBusy(true);
    setError(null);
    const r = await elegirPersonaje(id);
    setBusy(false);
    if (r.ok && r.data) {
      onEstado(r.data);
      arriba();
    } else setError(r.data?.message || "No se pudo elegir. Intenta de nuevo.");
  };
  const ref = listaNombres.find((x) => x.nombre === nombre)?.ref;
  // «Otro nombre»: el que cada uno prefiera (se revisa aquí y en el servidor)
  const esLibre = nombre !== NOMBRE_PROPIO && !listaNombres.some((x) => x.nombre === nombre);
  const errorLibre = esLibre ? errorNombreLibre(nombre) : null;
  // a quien se ve en la terraza: tu personaje con su ropa o, si estás creando uno, la vestidura de ese camino
  const creando = nuevoCamino || !p;
  const activo = personajes.find((x) => x.activo);
  const look = creando ? vestiduraDe("sacerdote", caminoForm) : vestiduraDe(estado.mio?.escalon, p.camino);
  const ropa = creando ? undefined : activo?.ropa;
  const hoy = estado.jerusalen;
  return (
    <div
      ref={caja}
      className="jr dark" /* la terraza al atardecer: siempre con los colores de la noche */
      style={{ paddingTop: "var(--tpl-st, 0px)", paddingBottom: "var(--tpl-sb, 0px)", paddingLeft: "var(--tpl-sl, 0px)", paddingRight: "var(--tpl-sr, 0px)" }}
      data-testid="templo-en-linea"
    >
      <section className={`jr-portada ${formulario ? "jr-portada-forma" : ""}`}>
        <div className="jr-vista">
          <div className="jr-lienzo">
            <img src={pintura("entrada-ancha")} alt="" className="jr-ancha" decoding="async" />
            <img src={pintura("entrada-alta")} alt="" className="jr-alta" loading="lazy" decoding="async" />
            <FiguraViva look={look} ropa={ropa} />
          </div>
        </div>
        <div className="jr-barra">
          <button type="button" onClick={onBack} className="jr-vidrio jr-corto" aria-label="Portada" data-testid="button-en-linea-volver">
            <ArrowLeft className="h-5 w-5" /> <span>Portada</span>
          </button>
          <p className="jr-vidrio">
            <span>
              Temporada {t.n}
              {t.dePrueba && <i className="jr-si-cabe"> · de prueba</i>} · {t.diasRestantes === 1 ? "último día" : `quedan ${t.diasRestantes} días`}
            </span>
          </p>
        </div>

        {formulario ? (
          <div className="jr-placa jr-forma" data-testid="templo-personaje-nuevo">
            <h2 className="jr-titulo">
              {p && !nuevoCamino ? "Cambia el nombre de tu personaje" : nuevoCamino ? `Nuevo personaje: ${CAMINOS[nuevoCamino].nombre}` : "¿Quién serás en Jerusalén?"}
            </h2>
            {!p && (
              <div className="jr-tres" data-testid="elegir-camino">
                {CAMINOS_LISTA.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={caminoForm === c}
                    onClick={() => {
                      setNuevoCamino(c === "sacerdocio" ? null : c);
                      setNombre(NOMBRE_PROPIO);
                    }}
                    data-testid={`camino-${c}`}
                  >
                    <img src={pintura(PINTURA_CAMINO[c])} alt="" loading="lazy" decoding="async" />
                    <i>
                      <Ico e={CAMINOS[c].icono ?? ""} />
                    </i>
                    <b>{CAMINOS[c].nombre}</b>
                  </button>
                ))}
              </div>
            )}
            {!p && <p className="jr-texto font-semibold">{CAMINOS[caminoForm].resumen}</p>}
            <p className="jr-texto">
              {caminoForm === "sacerdocio"
                ? "Elige el nombre de un sacerdote fiel de la Biblia o usa el de tu cuenta. Así te verá la comunidad."
                : caminoForm === "profecia"
                  ? "Elige el nombre de un profeta o profetisa de la Biblia, o usa el de tu cuenta. Te recibirá Isaías en la escuela."
                  : "Elige el nombre de un siervo fiel de un rey en la Biblia, o usa el de tu cuenta. Te recibirá Eliaquim en el palacio."}
            </p>
            <div className="jr-nombres">
              <NameChip label="Mi nombre" active={nombre === NOMBRE_PROPIO} onClick={() => setNombre(NOMBRE_PROPIO)} />
              {listaNombres.map((n) => (
                <NameChip key={n.nombre} label={n.nombre} title={n.ref} active={nombre === n.nombre} onClick={() => setNombre(n.nombre)} />
              ))}
              <NameChip label="Otro nombre" title="Escribe el nombre que prefieras" active={esLibre} onClick={() => !esLibre && setNombre("")} />
            </div>
            {esLibre && (
              <div className="space-y-1" data-testid="nombre-libre">
                <input
                  type="text"
                  value={nombre}
                  maxLength={NOMBRE_LIBRE.max}
                  autoFocus
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Escribe el nombre que prefieras"
                  className="jr-campo"
                  aria-label="Nombre del personaje"
                  data-testid="input-nombre-libre"
                />
                <p className={`text-[13px] ${errorLibre && nombre.trim() ? "text-red-200" : "text-white/70"}`}>
                  {errorLibre && nombre.trim() ? errorLibre : `De ${NOMBRE_LIBRE.min} a ${NOMBRE_LIBRE.max} letras. Así te verá la comunidad: que honre al Señor.`}
                </p>
              </div>
            )}
            {nombre !== NOMBRE_PROPIO && ref && (
              <p className="text-[13px] text-amber-100/90">
                {nombre}: {ref}
              </p>
            )}
            {error && <p className="jr-error">{error}</p>}
            <div className="flex gap-2">
              {(p || nuevoCamino) && (
                <button
                  type="button"
                  className="jr-papel"
                  onClick={() => {
                    setCambiar(false);
                    setNuevoCamino(null);
                    setError(null);
                  }}
                >
                  Cancelar
                </button>
              )}
              <button type="button" className="jr-oro" disabled={busy || !!errorLibre} onClick={() => void guardar()} data-testid="button-personaje-guardar">
                {busy && <Loader2 className="h-5 w-5 animate-spin" />}
                {p && !nuevoCamino ? "Guardar" : caminoForm === "profecia" ? "Entrar a la escuela de los profetas" : caminoForm === "realeza" ? "Entrar al servicio del rey" : "Consagrarme como sacerdote"}
              </button>
            </div>
          </div>
        ) : (
          <div className="jr-placa" data-testid="templo-mi-sacerdote">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h2 className="jr-titulo truncate" translate="no">
                  {p.nombre}
                </h2>
                <p className="jr-rango">
                  <Ico e={CAMINOS[p.camino].icono ?? ""} /> {nombreEscalonCamino(p.camino, estado.mio?.escalon, escalonNombre(estado.mio?.escalon))}
                  {estado.mio?.cargo && t.dePrueba ? " (de prueba)" : ""} · {fmt(estado.mio?.merito || 0)} de mérito
                </p>
              </div>
              <button
                type="button"
                className="jr-lapiz jr-corto"
                aria-label="Cambiar nombre"
                title="Cambiar nombre"
                onClick={() => {
                  setNombre(p.propio ? NOMBRE_PROPIO : p.nombre);
                  setCambiar(true);
                  setError(null);
                }}
              >
                <Pencil className="h-5 w-5" /> <span>Cambiar nombre</span>
              </button>
            </div>
            <button type="button" className="jr-oro jr-entrar" disabled={starting} onClick={() => onCiudad(estado)} data-testid="button-en-linea-ciudad">
              {starting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Play className="h-6 w-6 fill-current" />} Entrar a Jerusalén
            </button>
            {error && <p className="jr-error">{error}</p>}
            <p className="jr-texto text-center">
              {p.camino === "sacerdocio"
                ? "Llegas a la puerta de tu casa. El templo está subiendo la escalinata (o en «Ir a…»)."
                : `Llegas a la puerta de tu casa. Tu servicio está en ${CAMINOS[p.camino].lugar}.`}
            </p>
          </div>
        )}
      </section>

      <div className="jr-cuerpo">
        <div className="jr-hoy">
          {hoy && (
            <p data-testid="templo-jerusalen-hoy">
              <Ico e={hoy.fiesta?.icono ?? "📅"} />
              <span>
                Hoy en Jerusalén: <b>{hoy.fecha}</b>
                {hoy.fiesta ? (
                  <>
                    {" · "}
                    <b>{hoy.fiesta.nombre}</b>
                    {hoy.fiesta.de > 1 ? ` (día ${hoy.fiesta.dia} de ${hoy.fiesta.de})` : ""}
                    {hoy.fiesta.merito > 1.01 ? ` · el servicio vale ×${hoy.fiesta.merito.toLocaleString("es-419")}` : ""}
                  </>
                ) : hoy.proxima ? (
                  <>
                    {" "}
                    · {hoy.proxima.nombre}{" "}
                    {hoy.proxima.enDias != null ? (hoy.proxima.enDias === 1 ? "mañana mismo" : `en ${hoy.proxima.enDias} días`) : `en ${hoy.proxima.enMinutos} min`}
                  </>
                ) : null}
              </span>
            </p>
          )}
          {estado.enLinea > 0 && (
            <p>
              <Ico e="🔥" /> <span>{estado.enLinea} sirviendo en el templo en línea ahora</span>
            </p>
          )}
        </div>
        <MientrasNoEstabas personajeId={estado.personaje?.id} />

        {p && (
          <section data-testid="templo-personajes">
            <h3 className="jr-subtitulo">Tus personajes</h3>
            <div className="jr-caminos">
              {personajes.map((x) => (
                <button key={x.id} type="button" disabled={busy || x.activo} aria-pressed={x.activo} onClick={() => void elegir(x.id)} data-testid={`personaje-${x.camino}`}>
                  <img src={pintura(PINTURA_CAMINO[x.camino])} alt="" loading="lazy" decoding="async" />
                  <span className="jr-camino-texto">
                    <b translate="no">{x.nombre}</b>
                    <span>
                      <Ico e={CAMINOS[x.camino].icono ?? ""} /> {CAMINOS[x.camino].nombre} · {nombreEscalonCamino(x.camino, x.escalon, escalonNombre(x.escalon))} · {fmt(x.merito)} de mérito
                    </span>
                  </span>
                  <span className="jr-camino-sello">{x.activo ? "Jugando" : "Elegir"}</span>
                </button>
              ))}
              {libres.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="jr-camino-libre"
                  onClick={() => {
                    setNuevoCamino(c);
                    setNombre(NOMBRE_PROPIO);
                    setCambiar(false);
                    setError(null);
                    arriba();
                  }}
                  data-testid={`nuevo-${c}`}
                >
                  <img src={pintura(PINTURA_CAMINO[c])} alt="" loading="lazy" decoding="async" />
                  <span className="jr-camino-texto">
                    <b>
                      <Ico e={CAMINOS[c].icono ?? ""} /> {CAMINOS[c].nombre}
                    </b>
                    <span>{CAMINOS[c].resumen}</span>
                  </span>
                  <span className="jr-camino-sello">Empezar</span>
                </button>
              ))}
            </div>
            <p className="jr-texto mt-2.5" data-testid="templo-una-persona">
              Eres una sola persona con varios personajes: tu casa, tu gozo, tu alfolí, tus muebles, tu armario, tus estudios y tus logros son los mismos con cualquiera. Cada personaje tiene su camino, su mérito y su ropa puesta.
            </p>
          </section>
        )}

        {p && (
          <div className="jr-avances">
            <p data-testid="templo-estudios-estado">
              <Ico e="📖" />
              <span>Estudios aprobados: {p.estudios} · se estudia en la escuela de los profetas</span>
            </p>
            <p data-testid="templo-instruccion-estado">
              <Ico e="🎓" />
              <span>
                {p.camino !== "sacerdocio"
                  ? p.instruccion >= 3
                    ? "Primeros pasos completos"
                    : `Primeros pasos: ${p.instruccion} de 3 · ${CAMINOS[p.camino].guia.split(",")[0]} te espera`
                  : p.instruccion >= 3
                    ? "Instruido en el servicio del templo"
                    : estado.requisito.conoceTemplo
                      ? `Instrucción del sacerdote: ${p.instruccion} de 3 (opcional)`
                      : `Instrucción del sacerdote: ${p.instruccion} de 3 · Azarías te espera en el templo`}
              </span>
            </p>
          </div>
        )}

        <details className="jr-como" open={!p}>
          <summary>
            El templo y la ciudad <ChevronDown className="h-5 w-5" />
          </summary>
          <p>
            Sirve en el templo junto con la comunidad y vive en Jerusalén: tienes una casa en un barrio que crece con tu servicio. En el templo no hay levitas que trabajen por ti, las preguntas son más difíciles y los cargos del sacerdocio se ganan por mérito en cada temporada.
          </p>
          <p>No hace falta haber jugado la historia del templo: todos empiezan desde el primer escalón.</p>
          <p data-testid="templo-tres-caminos">
            Tres caminos: sacerdote en el templo, profeta en la escuela de los profetas y siervo del rey en el palacio. Puedes tener un personaje en cada uno.
          </p>
        </details>

        <section className="jr-temporada tpl-hoja">
          <header>
            <img src={pintura("temporada")} alt="" loading="lazy" decoding="async" />
            <h3>Temporada sacerdotal {t.n}</h3>
          </header>
          <div className="p-3.5">
            <TemporadaPanel estado={estado} onEstado={onEstado} />
          </div>
        </section>
      </div>
    </div>
  );
}

/** La temporada: tu mérito, cómo va el día, la escalera del sacerdocio con quién tiene cada cargo y la tabla. */
export function TemporadaPanel({ estado, onEstado }: { estado: JerusalenEstado; onEstado?: (e: JerusalenEstado) => void }) {
  const mio = estado.mio;
  const prueba = estado.temporada.dePrueba ? " (de prueba)" : "";
  const [busy, setBusy] = useState(false);
  const quitar = async (id: number, nombre: string) => {
    if (!window.confirm(`¿Quitar el cargo a ${nombre}? Pasará al siguiente de la lista.`)) return;
    setBusy(true);
    const r = await adminQuitarCargo(id);
    setBusy(false);
    if (r.ok && r.data) onEstado?.(r.data);
  };
  const revisar = async () => {
    setBusy(true);
    const r = await adminRevisar();
    setBusy(false);
    if (r.ok && r.data) onEstado?.(r.data);
  };
  const min = Math.floor((mio?.hoy.segundos || 0) / 60);
  const f = mio?.hoy.factor ?? 1;
  // cada camino tiene su escalera, sus cargos y su tabla: se ve el propio y se pueden mirar los otros
  const camino: Camino = estado.personaje?.camino ?? "sacerdocio";
  const [ver, setVer] = useState<Camino>(camino);
  const quienes = (c: Camino) => (c === "profecia" ? "profetas" : c === "realeza" ? "siervos del rey" : "sacerdotes");
  const nombreDe = (c: Camino, id: EscalonId) => nombreEscalonCamino(c, id, escalonNombre(id));
  const titulo = (id: string) => estudioPorId(id)?.titulo ?? id;
  const como = (c: Camino, id: EscalonId): string => {
    if (id === "sacerdote") return c === "sacerdocio" ? ESCALONES[0].como : "Al empezar en este camino";
    if (id === "turno") return `Con ${MERITO_TURNO} de mérito en la temporada`;
    if (id === "jefe") return `Los 12 siguientes en mérito al cerrar la temporada · +${PREMIO_CARGO.jefe} de gozo`;
    if (id === "principal") return `Los 3 siguientes en mérito que aprobaron «${titulo(ESTUDIOS_CARGO[c].medio)}» · +${PREMIO_CARGO.principal} de gozo`;
    return `El de más mérito que ya fue ${nombreDe(c, "principal").toLowerCase()} y aprobó «${titulo(ESTUDIOS_CARGO[c].alto)}» · +${PREMIO_CARGO.sumo} de gozo`;
  };
  const escaleraVer = estado.escaleras?.[ver] ?? (ver === camino ? estado.escalera : []);
  const tablaVer = estado.tablas?.[ver] ?? (ver === camino ? estado.tabla : []);
  return (
    <div className="space-y-4 text-sm" data-testid="templo-temporada-panel">
      {mio ? (
        <>
          <div className="jr-cifras">
            <div>
              <Ico e="⭐" />
              <b data-testid="temporada-merito">{fmt(mio.merito)}</b>
              <span>mérito</span>
            </div>
            <div>
              <Ico e="🏆" />
              <b>{mio.puesto ? `${mio.puesto}.º` : "—"}</b>
              <span>de los {quienes(camino)}</span>
            </div>
            <div>
              <Ico e={CAMINOS[camino].icono ?? ""} />
              <b className="jr-cifra-larga">{nombreDe(camino, mio.escalon)}</b>
              <span>{mio.cargo ? `cargo${prueba}` : "escalón"}</span>
            </div>
          </div>
          <div className="tpl-carta p-2.5 text-xs" data-testid="temporada-hoy">
            <p>
              <b>Hoy:</b> {min} min de servicio ·{" "}
              <span className={f >= 1 ? "font-semibold text-emerald-700 dark:text-emerald-300" : f > 0 ? "font-semibold text-amber-700 dark:text-amber-300" : "font-semibold text-red-700 dark:text-red-300"}>
                {f >= 1 ? "el mérito cuenta completo" : f > 0 ? "el mérito cuenta la mitad" : "tu turno de hoy terminó"}
              </span>
            </p>
            <p className="mt-0.5 text-stone-500">
              Preguntas difíciles: {mio.hoy.preguntas} de {mio.hoy.preguntasMax} · Constancia: {mio.hoy.constancia ? "cumplida ✓" : "10 minutos de servicio"} · {mio.aciertos} {mio.aciertos === 1 ? "acierto" : "aciertos"} en la temporada
            </p>
          </div>
          {mio.diasSinServir !== null && (
            <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-900 dark:bg-red-950/30 dark:text-red-200">
              Llevas {mio.diasSinServir} días sin servir. Si llegas a 7, tu cargo pasa al siguiente de la lista.
            </p>
          )}
          {mio.perdio && <p className="rounded-xl bg-amber-50 p-2.5 text-xs dark:bg-amber-950/30">{mio.perdio}</p>}
        </>
      ) : (
        <p className="rounded-xl bg-amber-50 p-2.5 text-xs dark:bg-amber-950/30">Consagra a tu sacerdote para empezar a sumar mérito en esta temporada.</p>
      )}

      <Pestanas
        suelta
        nombre="Camino"
        testid="temporada-caminos"
        prefijo="temporada-camino"
        valor={ver}
        alCambiar={setVer}
        opciones={(["sacerdocio", "profecia", "realeza"] as Camino[]).map((c) => ({
          id: c,
          nombre: quienes(c).charAt(0).toUpperCase() + quienes(c).slice(1) + (c === camino ? " (tú)" : ""),
          e: CAMINOS[c].icono ?? "",
        }))}
      />

      <div>
        <p className="jr-rotulo">La escalera de los {quienes(ver)}</p>
        <ol className="jr-escalera">
          {[...ESCALONES].reverse().map((e, i) => {
            const fila = escaleraVer.find((x) => x.id === e.id);
            const yo = ver === camino && mio?.escalon === e.id;
            return (
              <li key={e.id} className={yo ? "jr-yo" : ""} style={{ "--n": ESCALONES.length - 1 - i } as React.CSSProperties} data-testid={`escalon-${e.id}`}>
                <div className="flex items-center gap-2.5">
                  {ver === "sacerdocio" ? (
                    <Portrait who={`rank${escalonRank(e.id)}` as "rank0"} size={42} />
                  ) : (
                    <span className="jr-medallon"><Ico e={CAMINOS[ver].icono ?? ""} /></span>
                  )}
                  <p className="min-w-0 flex-1 font-bold leading-tight">
                    {nombreDe(ver, e.id)}
                    {e.cupo ? prueba : ""} {yo && <span className="jr-tu">tú</span>}
                  </p>
                  <span className="jr-cupo">{e.cupo ? `${fila?.titulares.length || 0} de ${e.cupo}` : "sin cupo"}</span>
                </div>
                {fila ? (
                  fila.titulares.length ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {fila.titulares.map((h) => (
                        <li key={h.personajeId} className={`tpl-ficha flex items-center gap-1 px-2.5 py-1 text-xs ${h.isMe ? "tpl-ficha-si font-bold" : ""}`}>
                          {h.nombre}
                          {h.persona && h.persona !== h.nombre && <span className="text-stone-500"> · {h.persona}</span>}
                          {estado.esAdmin && (
                            <button type="button" disabled={busy} onClick={() => void quitar(h.personajeId, h.nombre)} className="ml-0.5 font-bold text-red-600" title="Quitar el cargo (administración)">
                              ✕
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-xs text-stone-500">Vacante: se reparte al cerrar la temporada. {como(ver, e.id)}.</p>
                  )
                ) : (
                  <p className="mt-1.5 text-xs text-stone-500">{como(ver, e.id)}</p>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div>
        <p className="jr-rotulo">Mérito de la temporada: los {quienes(ver)}</p>
        {tablaVer.length ? (
          <ol className="tpl-lista" data-testid="temporada-tabla">
            {tablaVer.map((r) => (
              <li key={r.personajeId} className={`flex items-center gap-2.5 px-3 py-2 text-[15px] ${r.isMe ? "tpl-oro font-semibold" : ""}`}>
                <span className="grid w-7 shrink-0 place-items-center font-black">{r.puesto <= 3 ? <Ico e={["🥇", "🥈", "🥉"][r.puesto - 1]} className="text-[26px]" /> : r.puesto}</span>
                <span className="min-w-0 flex-1 truncate">
                  {r.isMe ? `${r.nombre} (tú)` : <NombreConRegistro personajeId={r.personajeId} nombre={r.nombre} />}
                  {r.persona && r.persona !== r.nombre && <span className="text-xs font-normal text-stone-500"> · {r.persona}</span>}
                </span>
                <span className="tabular-nums">{fmt(r.merito)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="py-2 text-center text-xs text-stone-500">Nadie ha sumado mérito todavía en esta temporada. ¡Sé el primero!</p>
        )}
      </div>

      <details className="jr-mas">
        <summary>Cómo se gana el mérito y los cargos</summary>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>Deberes del templo: presentar las ofrendas, avivar el fuego, llenar las lámparas, poner los panes y el incienso, y guardar los diezmos.</li>
          <li>Constancia: 10 minutos de servicio en el día suman 60.</li>
          <li>Preguntas difíciles de Azarías: 30 por acierto, 20 segundos para responder, {PREGUNTAS_DIA} por día y sin repetirse en la temporada.</li>
          <li>La primera hora de cada día cuenta completa; las dos siguientes, la mitad; después tu turno del día termina. Así quien tiene poco tiempo también puede llegar arriba.</li>
          <li>Con {MERITO_TURNO} de mérito eres sacerdote de turno. Al cerrar la temporada se reparten los cargos: 1 sumo sacerdote, 3 principales y 12 jefes de turno, entre quienes sirvieron en los últimos 7 días y juntaron al menos {MERITO_MIN_CARGO} de mérito.</li>
          <li>Para ser principal sacerdote hay que aprobar el estudio «El sacerdocio de Aarón». Para ser sumo sacerdote, haber sido principal en una temporada anterior y aprobar «El Día de la Expiación». Los estudios aprobados son para siempre.</li>
          <li>Todos empiezan como sacerdotes nuevos, hayan jugado o no la historia del templo.</li>
          <li>
            Cada camino compite con los suyos y tiene sus cargos: los profetas (Anciano de la escuela, Profeta del rey y Varón de Dios) suman mérito memorizando, discerniendo, orando y llevando
            mensajes; los siervos del rey (Oficial, Consejero y Canciller del rey) atendiendo audiencias, repartiendo pan y copiando la ley.
          </li>
          <li>
            Al empezar cada temporada, los cargos reciben gozo: {PREMIO_CARGO.sumo} el de más arriba, {PREMIO_CARGO.principal} los tres siguientes y {PREMIO_CARGO.jefe} los doce. Tu mérito de
            todas las temporadas también da honra a tu casa, y la casa crece con la honra.
          </li>
          <li>Quien tiene un cargo y pasa 7 días sin servir lo pierde, y el cargo pasa al siguiente de la lista.</li>
          <li>Mientras no se abran el palacio del rey y la escuela de los profetas, los cargos son de prueba.</li>
        </ul>
      </details>
      {estado.esAdmin && (
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => void revisar()} data-testid="button-temporada-revisar">
          Revisar la temporada ahora (administración)
        </Button>
      )}
    </div>
  );
}

