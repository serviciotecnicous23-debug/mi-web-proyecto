// La pantalla de un examen de la academia (rediseñada el 25-dic-2026): la entrada (inicio.tsx), el examen en curso a
// pantalla completa (durante.tsx) y el resultado con su revisión (resultado.tsx, revision.tsx). Sirve para el examen
// final de una materia, las mini pruebas, el integral de un nivel, la suficiencia y la prueba diagnóstica: todos usan
// el mismo motor del servidor (server/academia-examen.ts), que lleva el reloj, corrige y decide.
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import type { MapaAcademia, PasoExamen } from "@shared/academia-base";
import { empezarExamen, entregarEscrita, pasoExamen, responderExamen, useExamen, useMapaAcademia } from "@/components/academia/api";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import type { DestinoExamen } from "@/components/academia/examen/destino";
import { ExamenEnCurso } from "@/components/academia/examen/durante";
import { InicioExamen } from "@/components/academia/examen/inicio";
import { ResultadoDeExamen } from "@/components/academia/examen/resultado";
import { PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { tonoDe } from "@/components/academia/salon/piezas";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "./examen.css";

export type { DestinoExamen } from "@/components/academia/examen/destino";

/** El examen que se tenía abierto en esta pestaña: si la página se recargó hace un momento, se sigue sin preguntar. */
const ABIERTO = "academia:examen-abierto";
const RECIENTE_MS = 2 * 60_000;
function marcarAbierto(base: string | null) {
  try {
    if (base) sessionStorage.setItem(ABIERTO, JSON.stringify({ base, a: Date.now() }));
    else sessionStorage.removeItem(ABIERTO);
  } catch {
    /* sin almacenamiento: se le pregunta */
  }
}
function estabaAbierto(base: string): boolean {
  try {
    const g = JSON.parse(sessionStorage.getItem(ABIERTO) ?? "null");
    return g?.base === base && Date.now() - Number(g.a) < RECIENTE_MS;
  } catch {
    return false;
  }
}

/**
 * Un examen con su título y su «Volver» sacados del mapa de la academia (useMapaAcademia), así la página no carga el
 * catálogo. `destino` lo arma con el mapa (null: ese examen no existe) o, si el mapa no llegó, con textos generales
 * (`mapa` null): el examen funciona igual. El examen se pide a la vez que el mapa, y la pantalla usa esa misma consulta:
 * un solo pedido (con una segunda consulta, la pantalla lo volvía a pedir si el examen llegaba antes que el mapa).
 */
export function PantallaExamenConMapa({ base, destino }: { base: string | undefined; destino: (mapa: MapaAcademia | null) => DestinoExamen | null }) {
  const mapa = useMapaAcademia();
  const q = useExamen(base);
  if (mapa.isLoading) return <Cargando />;
  if (mapa.error?.status === 403) return <PantallaCerrada mensaje={mapa.error.message} />;
  return <Pantalla destino={destino(mapa.data ?? null)} q={q} />;
}

/** La pantalla completa de un examen. */
export function PantallaExamen({ destino }: { destino: DestinoExamen | null }) {
  const q = useExamen(destino?.base);
  return <Pantalla destino={destino} q={q} />;
}

function Pantalla({ destino, q }: { destino: DestinoExamen | null; q: ReturnType<typeof useExamen> }) {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const qc = useQueryClient();
  useTituloAcademia(!destino ? "Examen" : destino.tipo === "diagnostico" ? destino.titulo : `${destino.titulo} · ${destino.de}`);
  const [paso, setPaso] = useState<PasoExamen | null>(null);
  const [vencida, setVencida] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const enviando = useRef(false);
  const vivo = useRef(true);
  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
    };
  }, []);

  const enCurso = q.data?.estado.enCurso;
  const base = destino?.base;
  const terminado = paso?.paso === "fin";
  const respondiendo = !!paso && !terminado;

  /** Pide el paso que sigue. Uno a la vez: el reloj y el botón pueden llegar juntos. */
  const accion = async (fn: () => Promise<PasoExamen>, alLlegar?: () => void) => {
    if (enviando.current) return;
    enviando.current = true;
    setOcupado(true);
    setError(null);
    try {
      const nuevo = await fn();
      alLlegar?.();
      if (vivo.current) setPaso(nuevo);
    } catch (e: any) {
      if (vivo.current) setError(e.message);
      if (!respondiendo) void q.refetch();
    } finally {
      enviando.current = false;
      if (vivo.current) setOcupado(false);
    }
  };
  const seguir = () => base && void accion(() => pasoExamen(base), () => setVencida(false));

  // si la página se recargó en medio del examen, se retoma sola (si no, lo decide con el botón «Seguir donde quedé»)
  useEffect(() => {
    if (base && enCurso && !paso && estabaAbierto(base)) seguir();
  }, [base, enCurso]);

  // mientras el examen está abierto queda la marca, puesta al día (también al cerrar o recargar)
  useEffect(() => {
    if (!respondiendo || !base) return;
    const marcar = () => marcarAbierto(base);
    marcar();
    const t = window.setInterval(marcar, 20_000);
    window.addEventListener("pagehide", marcar);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("pagehide", marcar);
    };
  }, [respondiendo, base]);

  // al terminar: el salón, la materia y las notas se vuelven a pedir, y el resultado se lee desde arriba
  useEffect(() => {
    if (!terminado) return;
    marcarAbierto(null);
    void qc.invalidateQueries({ queryKey: ["academia"] });
    window.scrollTo({ top: 0 });
    document.getElementById("examen-veredicto")?.focus({ preventScroll: true });
  }, [terminado]);

  if (!destino || !base) {
    return (
      <PaginaCerrada titulo="No encontramos este examen" mensaje="Puede que el enlace esté incompleto. Entra desde tu materia y lo tendrás a mano." volver={{ a: "/academia", texto: "Academia" }} testId="examen-no-existe">
        <Link href="/academia/salon" className="campus-cta"><span>Ir a mi salón</span> <ArrowRight aria-hidden /></Link>
      </PaginaCerrada>
    );
  }
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    const sinCuenta = q.error?.status === 401;
    return (
      <PaginaCerrada
        ante={destino.de}
        titulo={destino.titulo}
        mensaje={sinCuenta ? (destino.tipo === "diagnostico" ? "Entra con tu cuenta para hacer la prueba. Es gratis y no cambia nada de tu avance." : "Con tu cuenta gratis estudias la materia, das tus exámenes y guardas tu nota.") : q.error?.message ?? "No se pudo abrir el examen."}
        volver={{ a: destino.volver.href, texto: destino.volver.texto }}
        nivel={destino.nivel}
        testId="examen-sin-cuenta"
      >
        {sinCuenta ? (
          <>
            <a href={loginUrl()} className="campus-cta"><span>Entrar con mi cuenta</span> <ArrowRight aria-hidden /></a>
            <a href={registroUrl(destino.volver.href)} className="sa-enlace">Crear mi cuenta gratis</a>
          </>
        ) : (
          <button type="button" className="campus-cta" onClick={() => void q.refetch()}><span>Intentar otra vez</span></button>
        )}
      </PaginaCerrada>
    );
  }
  const datos = q.data;

  return (
    <Layout>
      <div className="sa campus-pagina pr-pagina ex-pagina" data-nivel={tonoDe({ nivel: destino.nivel })} data-vista={terminado ? "resultado" : "inicio"} data-testid="pagina-examen">
        <Volver a={destino.volver.href} texto={destino.volver.texto} />
        {terminado ? (
          <ResultadoDeExamen
            destino={destino}
            q={datos}
            r={paso.resultado}
            refrescar={() => void q.refetch()}
            alInicio={() => {
              setPaso(null);
              window.scrollTo({ top: 0 });
            }}
          />
        ) : (
          <InicioExamen
            destino={destino}
            q={datos}
            ocupado={ocupado}
            error={respondiendo ? null : error}
            alEmpezar={() => void accion(() => empezarExamen(base), () => setVencida(false))}
            alSeguir={seguir}
            refrescar={() => void q.refetch()}
          />
        )}
      </div>
      {respondiendo && (
        <ExamenEnCurso
          titulo={destino.titulo}
          nivel={destino.nivel}
          base={base}
          paso={paso}
          medida={datos.estado.medida}
          vencida={vencida}
          ocupado={ocupado}
          error={error}
          alResponder={(k) => void accion(() => responderExamen(base, k), () => setVencida(k < 0))}
          alEntregar={(texto, pegado, listo) => void accion(() => entregarEscrita(base, texto, pegado), () => { listo(); setVencida(false); })}
          alReintentar={() => void accion(() => pasoExamen(base))}
          alSalir={() => {
            setPaso(null);
            setError(null);
            marcarAbierto(null);
            void qc.invalidateQueries({ queryKey: ["academia"] });
          }}
        />
      )}
    </Layout>
  );
}
