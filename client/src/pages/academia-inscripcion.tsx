// La inscripción en la academia: un asistente corto (tus datos y la confirmación, con el reglamento y el código de honor)
// que da el número de matrícula, la promoción y el carné (server/academia-inscripcion.ts) y termina en la primera
// materia, de un toque. Queda aprobada al instante. Es la página a la que llega quien acaba de crear su cuenta (24-dic:
// «que lo próximo que vea sea el proceso de inscripción»; `nuevo=1`, lib/login-redirect.ts).
// La misma página sirve para completar la ficha (quien se matriculó antes de que existiera) y para corregirla.
// (25-dic, rediseño) El carné se llena mientras escribe, el país sale de la zona horaria si la cuenta no lo tiene, Enter
// pasa al siguiente paso y el botón atrás del teléfono vuelve al paso anterior. Sus piezas: components/academia/inscripcion.
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ChevronDown, CircleAlert, IdCard, MailCheck, Pencil, ShieldCheck } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { nombreCompleto, nombrePropio, paisDeZona, validarFicha, type ErroresFicha, type FichaInscripcion, type FichaVista } from "@shared/academia-inscripcion";
import { inscribirme, noLlego, type ResultadoInscripcion, useInscripcion } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { Bienvenida } from "@/components/academia/inscripcion/bienvenida";
import { CarneVivo, MuestraDocumentos } from "@/components/academia/inscripcion/carne-vivo";
import { Compromisos } from "@/components/academia/inscripcion/compromisos";
import { CAMPOS, FormularioFicha, LoQueFalta, ResumenFicha, irAlCampo, lugarDeFicha } from "@/components/academia/inscripcion/ficha";
import { Listo } from "@/components/academia/inscripcion/listo";
import { MiInscripcion } from "@/components/academia/inscripcion/mi-inscripcion";
import { GuiaDice } from "@/components/academia/materia-a-la-vista";
import { Recorrido } from "@/components/academia/recorrido";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { CerrarConAtras } from "@/components/cerrar-con-atras";
import { Volver } from "@/components/volver";
import { useAuth } from "@/hooks/use-auth";

type Paso = "bienvenida" | "datos" | "confirmar" | "listo";
const BORRADOR = "academia-ficha-borrador";

/** La vuelta a donde estaba (solo dentro de la academia). */
function volverDe(search: string): string | null {
  const v = new URLSearchParams(search).get("volver");
  return v && v.startsWith("/academia") && !v.startsWith("//") ? v : null;
}

function soloFicha(f: FichaVista): FichaInscripcion {
  const { iglesiaNombre: _n, foto: _f, creada: _c, actualizada: _a, ...ficha } = f;
  return ficha;
}

function leerBorrador(): FichaInscripcion | null {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(BORRADOR) ?? "null");
    return guardado && typeof guardado === "object" ? guardado : null;
  } catch {
    return null;
  }
}

/** Quién ve sus datos y para qué: en un renglón, y entero al tocarlo. */
function Privacidad() {
  return (
    <details className="sa-tarjeta sa-detalle" data-testid="inscripcion-privacidad">
      <summary><ShieldCheck className="text-ac-bien-b" aria-hidden /> <span>Tus datos, protegidos</span> <ChevronDown aria-hidden /></summary>
      <div className="fi-privado">
        <p>
          Los ven la Administración de la academia y, si eliges una iglesia aliada, quienes la dirigen. Se usan solo para acompañarte en tus estudios y para tus
          documentos: no se publican ni se comparten con nadie más.
        </p>
        <p>Puedes corregirlos cuando quieras. Si borras tu cuenta, tu ficha se borra con ella.</p>
      </div>
    </details>
  );
}

export default function AcademiaInscripcion() {
  const qc = useQueryClient();
  const q = useInscripcion();
  useTituloAcademia("Inscripción");
  const volver = useMemo(() => volverDe(window.location.search), []);
  // (22-dic) quien tocó «Inscribirme» ya decidió: empieza en su ficha, sin pasar por la bienvenida
  const directo = useMemo(() => new URLSearchParams(window.location.search).has("empezar"), []);
  // (24-dic) viene de crear su cuenta: se le da la bienvenida por su nombre
  const recien = useMemo(() => new URLSearchParams(window.location.search).has("nuevo"), []);
  const { user } = useAuth();
  const [paso, setPaso] = useState<Paso | null>(null);
  const [editando, setEditando] = useState(false);
  const [ficha, setFicha] = useState<FichaInscripcion | null>(null);
  const [paisPuesto, setPaisPuesto] = useState(false);
  const [errores, setErrores] = useState<ErroresFicha>({});
  const [reglamento, setReglamento] = useState(false);
  const [honor, setHonor] = useState(false);
  const [falta, setFalta] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoInscripcion | null>(null);
  const [guardada, setGuardada] = useState(false);
  const pagina = useRef<HTMLDivElement>(null);

  const d = q.data;
  const modo: "nuevo" | "completar" | "inscrito" = !d?.matricula ? "nuevo" : !d.ficha ? "completar" : "inscrito";

  useEffect(() => {
    if (!d || ficha) return;
    if (d.ficha) return setFicha(soloFicha(d.ficha));
    const f = { ...d.sugerida, ...leerBorrador() };
    const pais = f.pais ? "" : paisDeZona(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (pais) setPaisPuesto(true);
    setFicha(pais ? { ...f, pais } : f);
  }, [d, ficha]);
  useEffect(() => {
    if (ficha && modo !== "inscrito") {
      try {
        sessionStorage.setItem(BORRADOR, JSON.stringify(ficha));
      } catch {
        /* sin almacenamiento: no pasa nada */
      }
    }
  }, [ficha, modo]);

  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia", texto: "Academia" }} />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  const sinSesion = q.error?.status === 401;

  const pasos: Exclude<Paso, "listo">[] = modo !== "nuevo" || directo ? ["datos", "confirmar"] : ["bienvenida", "datos", "confirmar"];
  const actual: Paso | null = resultado && paso === "listo" ? "listo" : sinSesion ? "bienvenida" : paso ?? (modo === "nuevo" ? (directo ? "datos" : "bienvenida") : modo === "completar" ? "datos" : null);
  /** Cambia de paso: se ve desde arriba (y los lectores de pantalla leen su título) o, si se pide, desde un campo. */
  const ir = (p: Paso | null, campo?: keyof FichaInscripcion) => {
    setError(null);
    setPaso(p);
    window.setTimeout(() => {
      if (campo) return irAlCampo(campo);
      window.scrollTo(0, 0);
      pagina.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    }, 60);
  };
  const cambiar = (c: Partial<FichaInscripcion>) => {
    if ("pais" in c) setPaisPuesto(false);
    setFicha((f) => ({ ...(f ?? d!.sugerida), ...c }));
    setErrores((e) => {
      const sin = { ...e };
      for (const k of Object.keys(c) as (keyof FichaInscripcion)[]) delete sin[k];
      return sin;
    });
  };
  const revisarDatos = () => {
    const v = validarFicha(ficha);
    if (!v.ok) {
      setErrores(v.errores);
      const primero = CAMPOS.find((k) => v.errores[k]);
      if (primero) setTimeout(() => irAlCampo(primero), 30);
      return;
    }
    setErrores({});
    setFicha(v.ficha);
    ir("confirmar");
  };
  const confirmar = async () => {
    if (!ficha || ocupado) return;
    if (modo === "nuevo" && !(reglamento && honor)) {
      setFalta(true);
      document.querySelector("[data-testid=inscripcion-reglamento]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setOcupado(true);
    setError(null);
    try {
      const r = await inscribirme(ficha, modo === "nuevo" ? { reglamento, honor } : undefined);
      try {
        sessionStorage.removeItem(BORRADOR);
      } catch {
        /* nada */
      }
      void qc.invalidateQueries({ queryKey: ["academia"] });
      if (r.nueva || modo === "completar") {
        setResultado(r);
        ir("listo");
      } else {
        setFicha(soloFicha(r.ficha));
        setEditando(false);
        setGuardada(true);
        ir(null);
      }
    } catch (e: any) {
      setError(e.message);
      if (e.datos?.errores) {
        setErrores(e.datos.errores);
        ir("datos");
      }
    } finally {
      setOcupado(false);
    }
  };

  const indice = actual && actual !== "listo" ? pasos.indexOf(actual) : -1;
  const atras = () => {
    if (indice > 0) return ir(pasos[indice - 1]);
    setEditando(false);
    ir(null);
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (actual === "datos") revisarDatos();
    else void confirmar();
  };
  const corregir = (campo?: keyof FichaInscripcion) => {
    setGuardada(false);
    setErrores({});
    setEditando(true);
    setFicha(soloFicha(d!.ficha!));
    ir("datos", campo);
  };

  const nuevo = modo === "nuevo";
  const nombre = (user?.displayName || "").trim().split(/\s+/)[0];
  const titulo = modo === "completar" ? "Completa tu inscripción"
    : editando ? "Corregir mis datos"
    : actual === "confirmar" ? "Confirma tu inscripción"
    : recien ? "Ahora inscríbete"
    : "Inscríbete en la academia";

  return (
    <Layout>
      <div ref={pagina} className="sa campus-pagina fi-pagina" data-nivel={0} data-testid="pagina-inscripcion">
        <Volver a="/academia" texto="Academia" />
        {!sinSesion && !d ? (
          <p className="fi-aviso" data-tono="mal"><CircleAlert aria-hidden /> <span>{q.error?.message ?? "No se pudo cargar tu inscripción."}</span></p>
        ) : actual === "listo" && resultado ? (
          <Listo
            m={resultado.matricula} nombre={nombreCompleto(resultado.ficha)} lugar={lugarDeFicha(resultado.ficha)} foto={resultado.ficha.foto}
            volver={volver} nueva={resultado.nueva} primera={resultado.empezarPor ?? null}
          />
        ) : actual === null && d?.matricula && d.ficha ? (
          <MiInscripcion m={d.matricula} f={d.ficha} iglesias={d.iglesias} volver={volver} guardada={guardada} corregir={corregir} privacidad={<Privacidad />} />
        ) : actual === "bienvenida" ? (
          <Bienvenida empezar={() => ir("datos")} sinSesion={sinSesion} volver={volver} />
        ) : ficha && d ? (
          <>
            {/* el botón atrás del teléfono: del compromiso a la ficha, y de la ficha a «Mi inscripción» o a la bienvenida */}
            {(editando || pasos[0] === "bienvenida") && <CerrarConAtras alCerrar={() => { setEditando(false); ir(editando ? null : "bienvenida"); }} />}
            {actual === "confirmar" && <CerrarConAtras alCerrar={() => ir("datos")} />}
            <header className="fi-cabeza">
              {recien && nombre && nuevo && actual === "datos" && <p><span translate="no">{nombre}</span>, <span>tu cuenta está lista</span></p>}
              <h1 tabIndex={-1} data-testid="inscripcion-titulo">{titulo}</h1>
            </header>
            {nuevo && <Recorrido actual={actual === "confirmar" ? 2 : 1} />}
            {modo === "completar" && actual === "datos" && (
              <p className="fi-aviso" role="note">
                <IdCard aria-hidden />
                <span>
                  <span>Ya tienes tu matrícula</span> <strong translate="no">{d.matricula!.numero}</strong>. <span>Para seguir guardando tu avance, completa tu ficha: tus certificados llevarán el nombre que escribas aquí.</span>
                </span>
              </p>
            )}
            {nuevo && actual === "datos" && <GuiaDice>{recien ? "Revisa tus datos y toca «Siguiente». Toma un minuto y queda aprobada al instante." : "Solo es obligatorio lo que lleva *. Queda aprobada al instante."}</GuiaDice>}
            <form className="fi-dos" onSubmit={enviar} noValidate>
              <aside className="fi-lado">
                {actual === "datos" ? (
                  <>
                    <CarneVivo nombre={nombrePropio(nombreCompleto(ficha))} lugar={lugarDeFicha(ficha)} numero={d.matricula?.numero} foto={d.ficha?.foto} tira />
                    <p>{d.matricula ? "Así se ve tu carné." : "Así quedará tu carné. Tu número sale al confirmar."}</p>
                  </>
                ) : (
                  <>
                    <MuestraDocumentos nombre={nombreCompleto(ficha)} numero={d.matricula?.numero} certificado="Nivel 1 · Fundamentos de la fe" />
                    <p>Así saldrá tu nombre en tus certificados y en tu carné.</p>
                  </>
                )}
              </aside>
              <div className="fi-datos">
                {actual === "datos" ? (
                  <FormularioFicha f={ficha} cambiar={cambiar} errores={errores} iglesias={d.iglesias} nombreFijo={d.nombreFijo} todo={editando} paisPuesto={paisPuesto} />
                ) : (
                  <>
                    <section className="sa-tarjeta fi-parte" data-testid="inscripcion-confirmar">
                      <div className="fi-parte-t">
                        <h2>Revisa tus datos</h2>
                        <button type="button" className="sa-boton" data-tono="suave" onClick={() => ir("datos")} data-testid="inscripcion-corregir"><Pencil aria-hidden /> <span>Corregir</span></button>
                      </div>
                      <ResumenFicha f={ficha} iglesias={d.iglesias} iglesiaNombre={d.ficha?.iglesiaNombre} conNombre />
                    </section>
                    {nuevo && (
                      <Compromisos
                        reglamento={reglamento} honor={honor} falta={falta && !(reglamento && honor)}
                        setReglamento={(v) => { setReglamento(v); setFalta(false); }} setHonor={(v) => { setHonor(v); setFalta(false); }}
                      />
                    )}
                  </>
                )}
                {actual === "datos" && <LoQueFalta errores={errores} />}
                {error && <p className="fi-aviso" data-tono="mal" role="alert" data-testid="inscripcion-error"><CircleAlert aria-hidden /> <span>{error}</span></p>}
                <div className="fi-botones">
                  <button type="submit" className="campus-cta" disabled={ocupado} data-testid={actual === "datos" ? "inscripcion-siguiente" : "inscripcion-confirmar-boton"}>
                    <span>{actual === "datos" ? "Siguiente" : ocupado ? "Guardando…" : nuevo ? "Confirmar mi inscripción" : "Guardar mis datos"}</span> <ArrowRight aria-hidden />
                  </button>
                  {(indice > 0 || editando) && (
                    <button type="button" className="sa-boton" data-tono="suave" onClick={atras}><ArrowLeft aria-hidden /> <span>{indice > 0 ? "Atrás" : "Cancelar"}</span></button>
                  )}
                </div>
                {actual === "datos" && (
                  <div className="fi-debajo">
                    {recien && user?.email && (user as { correoEnviado?: boolean }).correoEnviado !== false && (
                      <p data-testid="inscripcion-correo"><MailCheck aria-hidden /> <span>Te enviamos un correo para verificar tu dirección. Míralo cuando puedas (también en spam): no te detiene.</span></p>
                    )}
                    <Privacidad />
                  </div>
                )}
              </div>
            </form>
          </>
        ) : null}
      </div>
    </Layout>
  );
}
