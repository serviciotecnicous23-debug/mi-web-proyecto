// El repaso con el tutor (/academia/tutor/repaso, 17-dic, docs/academia-tutor.md): se pide al servidor lo que se le
// pasó al alumno (de una práctica con ?intento=, de una materia con ?materia= o lo más reciente) y se juega en el
// reproductor en modo «tutor». Es una página de paso, como la práctica final: al salir vuelve a «Mi tutor» y, si se
// llega con atrás o adelante (o se recarga), no abre sola otro repaso: «Seguir el repaso» retoma el que quedó abierto,
// aunque la dirección todavía diga el de antes (tras «Seguir repasando» la dirección no cambia).
// (25-dic) Mientras tanto, el tutor en su estudio dice qué pasa, con el botón que toca.
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, HeartHandshake, Play, RotateCcw } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import type { ErrorAcademia } from "@/components/academia/api";
import { PaginaCerrada } from "@/components/academia/pagina-cerrada";
import type { IntentoVista } from "@shared/practicas";
import { Reproductor } from "@/components/practicas/reproductor";
import { empezarRepaso } from "@/components/practicas/tutor";
import { PortadaTutor } from "@/components/practicas/tutor-portada";
import { llegoVolviendo, salirA } from "@/lib/navegacion";

/** Lo que pide la dirección: el repaso de una práctica (?intento=), de una materia (?materia=) o lo más reciente. */
function pedidoDeLaDireccion(): { intento?: number; materia?: string } {
  const p = new URLSearchParams(window.location.search);
  const intento = Number(p.get("intento"));
  if (Number.isInteger(intento) && intento > 0) return { intento };
  const materia = p.get("materia");
  return materia ? { materia } : {};
}

export default function AcademiaTutorRepaso() {
  useEstudioAuto(); // el tiempo de estudio se cuenta solo
  useTituloAcademia("Repaso con tu tutor");
  const qc = useQueryClient();
  const [pedido] = useState(pedidoDeLaDireccion);
  const [intento, setIntento] = useState<IntentoVista | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** El servidor dijo que no queda nada por repasar (409): se celebra en vez de mostrar un error. */
  const [alDia, setAlDia] = useState<string | null>(null);
  const [enPausa, setEnPausa] = useState(false);
  const abierto = useRef(false);
  const volver = "/academia/tutor";

  const abrir = async (p: { intento?: number; materia?: string; retomar?: boolean } = pedido) => {
    setError(null);
    try {
      setIntento(await empezarRepaso(p));
    } catch (e) {
      const x = e as ErrorAcademia;
      if (x?.status === 409) setAlDia(x.message);
      else setError(x?.message || "No se pudo abrir el repaso.");
    }
  };

  useEffect(() => {
    if (abierto.current) return;
    abierto.current = true;
    if (llegoVolviendo()) setEnPausa(true);
    else void abrir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refrescar = () => {
    void qc.invalidateQueries({ queryKey: ["practicas"] });
    void qc.invalidateQueries({ queryKey: ["academia"] });
  };
  const salir = () => {
    refrescar();
    salirA(volver);
  };
  /** Seguir repasando: otro repaso con lo que queda (de la misma materia, si se empezó por una; si no, lo más reciente). */
  const otraVuelta = () => {
    refrescar();
    setIntento(null);
    void abrir(pedido.materia ? { materia: pedido.materia } : {});
  };
  const alVolver = (destino: string) => (e: { preventDefault: () => void }) => {
    e.preventDefault();
    salirA(destino);
  };

  if (error) {
    return (
      <PaginaCerrada icono={HeartHandshake} titulo="No se pudo abrir el repaso" mensaje={error} volver={{ a: volver, texto: "Mi tutor" }} testId="tutor-sesion">
        <button type="button" className="sa-boton" onClick={() => void abrir()}><RotateCcw aria-hidden /> <span>Volver a intentar</span></button>
      </PaginaCerrada>
    );
  }
  return (
    <Layout>
      <div className="sa campus-pagina pr-pagina !max-w-[640px]" data-nivel={0} data-testid="tutor-sesion">
        {alDia ? (
          <PortadaTutor titulo="¡Estás al día!" dice="No te queda nada por repasar. ¡Así se aprende!">
            <p className="pr-nota-pie mt-2" data-testid="tutor-al-dia">{alDia}</p>
            <div className="mt-hacer">
              <Link href="/academia/practicar" onClick={alVolver("/academia/practicar")} className="campus-cta"><span>Ir a mis prácticas</span> <ArrowRight aria-hidden /></Link>
              <Link href={volver} onClick={alVolver(volver)} className="sa-boton" data-tono="vidrio"><span>Volver a mi tutor</span></Link>
            </div>
          </PortadaTutor>
        ) : enPausa ? (
          <PortadaTutor titulo="Tu repaso te espera" dice="Lo que ya respondiste queda guardado. ¿Seguimos?">
            <div className="mt-hacer">
              <button
                type="button"
                onClick={() => {
                  setEnPausa(false);
                  void abrir({ ...pedido, retomar: true });
                }}
                className="campus-cta"
                data-testid="seguir-repaso"
              >
                <Play fill="currentColor" aria-hidden /> <span>Seguir el repaso</span>
              </button>
              <Link href={volver} onClick={alVolver(volver)} className="sa-boton" data-tono="vidrio"><span>Volver a mi tutor</span></Link>
            </div>
          </PortadaTutor>
        ) : (
          <PortadaTutor titulo="Preparando tu repaso" dice="Voy a buscar lo que se te pasó. Un momento.">
            <div className="mt-hacer">
              <span className="pr-cargando" role="progressbar" aria-label="Preparando tu repaso"><i /></span>
            </div>
          </PortadaTutor>
        )}
      </div>
      {intento && (
        <Reproductor
          key={intento.id}
          intento={intento}
          alSalir={salir}
          alOtraVez={otraVuelta}
          alSeguir={(href) => {
            refrescar();
            salirA(href);
          }}
        />
      )}
    </Layout>
  );
}
