// La práctica final de una materia (/academia/practicar/mision/:materiaId): se pide al servidor y se juega en el
// reproductor. Al salir se vuelve a la materia.
// (9-dic) Es una página de paso: al salir se vuelve a la página de antes (donde estaba) y, si se llega a ella con atrás o
// adelante, no abre sola otra práctica (antes eso podía dejar a alguien dando vueltas entre la materia y la práctica).
// (24-dic) La práctica del día, que también vivía aquí, se retiró: no daba nota y confundía.
// (25-dic) Si no se puede abrir, dice por qué con el botón que lo resuelve; la que quedó a medias se retoma donde iba.
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Play, RotateCcw } from "lucide-react";
import { Layout } from "@/components/layout";
import { useMateria } from "@/components/academia/api";
import { useCompanero } from "@/components/academia/actor";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import { PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { ICONO_PASO, IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";
import { tonoDe } from "@/components/academia/salon/piezas";
import { useTituloAcademia } from "@/components/academia/titulo";
import { enlaceInscripcion } from "@/components/academia/ui";
import type { IntentoVista } from "@shared/practicas";
import { empezarMision, useCamino } from "@/components/practicas/api";
import { companeroActivo } from "@/components/practicas/companero";
import { DICHOS_FINAL, EscenaSalon } from "@/components/practicas/escena-actores";
import { Reproductor } from "@/components/practicas/reproductor";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import { llegoVolviendo, paginaAnterior, salirA } from "@/lib/navegacion";
import "@/components/academia/campus.css";
import "@/components/academia/materia/materia.css";
import "@/components/practicas/inicio.css";

/** Por qué no se abre la práctica final, y el botón que lo resuelve. */
function FinalCerrada({ materiaId, estado, mensaje, volver, otraVez }: { materiaId: string; estado: number; mensaje: string; volver: string; otraVez: () => void }) {
  const q = useMateria(materiaId);
  const ruta = useRutaMateria(materiaId);
  const m = q.data?.materia;
  const pagina = `/academia/materia/${materiaId}`;
  const cual = { ante: m?.titulo, nivel: m?.nivel, volver: { a: volver, texto: m?.titulo ?? "Practicar" }, testId: "final-cerrada" };
  const primero = ruta?.siguiente;
  if (estado === 401) {
    return (
      <PaginaCerrada {...cual} titulo="La práctica final" mensaje="Con tu cuenta gratis practicas cada lección, ganas sus estrellas y guardas tu nota.">
        <a href={registroUrl(enlaceInscripcion(pagina))} className="campus-cta"><span>Crear mi cuenta gratis</span> <ArrowRight aria-hidden /></a>
        <a href={loginUrl(`/academia/practicar/mision/${materiaId}`)} className="sa-enlace">Ya tengo cuenta: entrar</a>
      </PaginaCerrada>
    );
  }
  if (estado === 409 && q.data && !q.data.inscrita) {
    return (
      <PaginaCerrada {...cual} titulo="La práctica final" mensaje="Se abre al terminar todas las lecciones de la materia. Primero, inscríbete.">
        <Link href={pagina} className="campus-cta"><span>Ir a la materia</span> <ArrowRight aria-hidden /></Link>
      </PaginaCerrada>
    );
  }
  if (estado === 409 && primero?.href && primero.boton) {
    const Icono = ICONO_PASO[primero.clave];
    return (
      <PaginaCerrada {...cual} titulo="La práctica final" mensaje="Se abre al terminar todas las lecciones: mezcla lo que aprendiste en cada una.">
        <IrAlPaso href={primero.href} className="campus-cta"><Icono aria-hidden /> <span>{primero.boton}</span></IrAlPaso>
        <div className="sa-puerta-dos">
          <Link href={pagina} className="sa-boton" data-tono="suave"><span>Ver la materia</span></Link>
          <Link href={`/academia/practicar?materia=${materiaId}`} className="sa-boton" data-tono="suave"><span>Mis prácticas</span></Link>
        </div>
      </PaginaCerrada>
    );
  }
  return (
    <PaginaCerrada {...cual} titulo="No se pudo abrir la práctica" mensaje={mensaje}>
      <button type="button" className="sa-boton" onClick={otraVez}><RotateCcw aria-hidden /> <span>Volver a intentar</span></button>
    </PaginaCerrada>
  );
}

export default function AcademiaPracticarSesion() {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const { materiaId } = useParams<{ materiaId: string }>();
  const qc = useQueryClient();
  useTituloAcademia("Práctica final de la materia");
  const camino = useCamino(materiaId);
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  const [intento, setIntento] = useState<IntentoVista | null>(null);
  const [error, setError] = useState<{ estado: number; mensaje: string } | null>(null);
  /** Se llegó con atrás o adelante: espera a que la persona quiera seguir. */
  const [enPausa, setEnPausa] = useState(false);
  const pedido = useRef(false);
  // (24-dic) de vuelta al camino de donde salió: el de la página de la materia o el de «Practicar», con esa materia elegida
  const [volver] = useState(() =>
    paginaAnterior()?.url.startsWith(`/academia/materia/${materiaId}`) ? `/academia/materia/${materiaId}#camino-practicas` : `/academia/practicar?materia=${materiaId}`,
  );

  const abrir = async () => {
    setError(null);
    try {
      setIntento(await empezarMision(materiaId));
    } catch (e: any) {
      setError({ estado: Number(e?.status) || 0, mensaje: e?.message || "No se pudo abrir la práctica." });
    }
  };

  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    if (llegoVolviendo()) setEnPausa(true);
    else void abrir();
  }, [materiaId]);

  const salir = () => {
    void qc.invalidateQueries({ queryKey: ["practicas"] });
    void qc.invalidateQueries({ queryKey: ["academia"] });
    salirA(volver);
  };
  if (error) return <FinalCerrada materiaId={materiaId} {...error} volver={volver} otraVez={() => void abrir()} />;

  const m = camino.data?.materia;
  const medias = camino.data?.mision.aMedias;
  return (
    <Layout>
      <div className="sa campus-pagina pr-pagina" data-nivel={tonoDe({ nivel: m?.nivel ?? null })} data-testid="practicar-sesion">
        <header className="sa-hero pr-portada">
          <EscenaSalon companero={conCompanero ? companero : null} hola={DICHOS_FINAL.hola} consejos={DICHOS_FINAL.consejos} alto={138} testid="escena-final" />
          <div className="pr-panel">
            {m && <p className="sa-ante">{m.titulo}</p>}
            <h1>La práctica final</h1>
            <div className="mt-hacer">
              {enPausa ? (
                <>
                  <button
                    type="button"
                    className="campus-cta"
                    onClick={() => {
                      setEnPausa(false);
                      void abrir();
                    }}
                    data-testid="seguir-sesion"
                  >
                    <Play fill="currentColor" aria-hidden />
                    <span>
                      <span>{medias ? "Seguir la práctica" : "Empezar la práctica"}</span>
                      {medias && <small>{`Vas en ${medias.hechas} de ${medias.de}`}</small>}
                    </span>
                  </button>
                  {/* (vuelve atrás: no deja esta página de paso en el camino de vuelta) */}
                  <button type="button" className="sa-boton" data-tono="vidrio" onClick={() => salirA(volver)}><span>Volver</span></button>
                </>
              ) : (
                <>
                  <span className="pr-cargando" role="progressbar" aria-label="Preparando tu práctica…"><i /></span>
                  <p className="pr-nota-pie">Preparando tu práctica…</p>
                </>
              )}
            </div>
          </div>
        </header>
      </div>
      {intento && <Reproductor intento={intento} alSalir={salir} alSeguir={salir} />}
    </Layout>
  );
}
