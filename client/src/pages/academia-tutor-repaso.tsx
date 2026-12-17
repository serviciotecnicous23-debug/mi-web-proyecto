// El repaso con el tutor (/academia/tutor/repaso, 17-dic, docs/academia-tutor.md): se pide al servidor lo que se le
// pasó al alumno (de una práctica con ?intento=, de una materia con ?materia= o lo más reciente) y se juega en el
// reproductor en modo «tutor». Es una página de paso, como la práctica del día: al salir vuelve a «Mi tutor» y, si se
// llega con atrás o adelante (o se recarga), no abre sola otro repaso: «Seguir el repaso» retoma el que quedó abierto,
// aunque la dirección todavía diga el de antes (tras «Seguir repasando» la dirección no cambia).
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { HeartHandshake, Loader2, Play, Save, Sparkles } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import type { ErrorAcademia } from "@/components/academia/api";
import type { IntentoVista } from "@shared/practicas";
import { Reproductor } from "@/components/practicas/reproductor";
import { empezarRepaso } from "@/components/practicas/tutor";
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

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-16 text-center" data-testid="tutor-sesion">
        {error ? (
          <>
            <p className="text-lg">{error}</p>
            <Link href={volver} onClick={alVolver(volver)} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold border-2 border-border">
              Volver a mi tutor
            </Link>
          </>
        ) : alDia ? (
          <>
            <Sparkles className="w-10 h-10 mx-auto text-sky-500" />
            <p className="font-display text-2xl font-bold mt-3">¡Estás al día!</p>
            <p className="mt-2 text-muted-foreground" data-testid="tutor-al-dia">
              {alDia}
            </p>
            <div className="mt-5 flex flex-col items-center gap-2">
              <Link href={volver} onClick={alVolver(volver)} className="inline-flex h-12 px-6 items-center gap-2 rounded-2xl font-bold text-white bg-gradient-to-r from-sky-600 to-indigo-600">
                <HeartHandshake className="w-5 h-5" aria-hidden="true" /> Volver a mi tutor
              </Link>
              <Link href="/academia/practicar" onClick={alVolver("/academia/practicar")} className="inline-flex h-11 px-6 items-center rounded-2xl font-semibold border-2 border-border">
                Ir a Practicar
              </Link>
            </div>
          </>
        ) : enPausa ? (
          <>
            <Save className="w-10 h-10 mx-auto text-sky-500" />
            <p className="font-display text-2xl font-bold mt-3">El repaso con tu tutor</p>
            <p className="mt-2 text-muted-foreground">Lo que ya respondiste queda guardado. Puedes seguir cuando quieras.</p>
            <div className="mt-5 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEnPausa(false);
                  void abrir({ ...pedido, retomar: true });
                }}
                className="inline-flex h-12 px-6 items-center gap-2 rounded-2xl font-bold text-white bg-gradient-to-r from-sky-600 to-indigo-600"
                data-testid="seguir-repaso"
              >
                <Play className="w-5 h-5" aria-hidden="true" /> Seguir el repaso
              </button>
              <Link href={volver} onClick={alVolver(volver)} className="inline-flex h-11 px-6 items-center rounded-2xl font-semibold border-2 border-border">
                Volver a mi tutor
              </Link>
            </div>
          </>
        ) : (
          <p className="inline-flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" /> Tu tutor prepara el repaso…
          </p>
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
