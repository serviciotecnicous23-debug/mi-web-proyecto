// La práctica final de una materia (/academia/practicar/mision/:materiaId): se pide al servidor y se juega en el
// reproductor. Al salir se vuelve a la materia.
// (9-dic) Es una página de paso: al salir se vuelve a la página de antes (donde estaba) y, si se llega a ella con atrás o
// adelante, no abre sola otra práctica (antes eso podía dejar a alguien dando vueltas entre la materia y la práctica).
// (24-dic) La práctica del día, que también vivía aquí, se retiró: no daba nota y confundía.
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Play, Save } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import type { IntentoVista } from "@shared/practicas";
import { empezarMision } from "@/components/practicas/api";
import { Reproductor } from "@/components/practicas/reproductor";
import { llegoVolviendo, paginaAnterior, salirA } from "@/lib/navegacion";
import { useEstudioAuto } from "@/components/academia/estudio-auto";

export default function AcademiaPracticarSesion() {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const { materiaId } = useParams<{ materiaId: string }>();
  const qc = useQueryClient();
  useTituloAcademia("Práctica final de la materia");
  const [intento, setIntento] = useState<IntentoVista | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Se llegó con atrás o adelante: espera a que la persona quiera seguir. */
  const [enPausa, setEnPausa] = useState(false);
  const pedido = useRef(false);
  // (24-dic) de vuelta al camino de donde salió: el de la página de la materia o el de «Practicar», con esa materia elegida
  const [volver] = useState(() =>
    paginaAnterior()?.url.startsWith(`/academia/materia/${materiaId}`) ? `/academia/materia/${materiaId}#camino-practicas` : `/academia/practicar?materia=${materiaId}`,
  );

  const abrir = async () => {
    try {
      setIntento(await empezarMision(materiaId));
    } catch (e: any) {
      setError(e?.message || "No se pudo abrir la práctica.");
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
  /** Los enlaces de volver de esta página también vuelven atrás (no dejan la práctica en el camino de vuelta). */
  const alVolver = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    salirA(volver);
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-16 text-center" data-testid="practicar-sesion">
        {error ? (
          <>
            <p className="text-lg">{error}</p>
            <Link href={volver} onClick={alVolver} className="mt-4 inline-flex h-11 px-6 items-center rounded-2xl font-bold border-2 border-border">Volver</Link>
          </>
        ) : enPausa ? (
          <>
            <Save className="w-10 h-10 mx-auto text-ac-fuego" />
            <p className="font-display text-2xl font-bold mt-3">La práctica final de la materia</p>
            <p className="mt-2 text-muted-foreground">Lo que ya respondiste queda guardado. Puedes seguir cuando quieras.</p>
            <div className="mt-5 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEnPausa(false);
                  void abrir();
                }}
                className="ac-btn px-6"
                data-testid="seguir-sesion"
              >
                <Play className="w-5 h-5" aria-hidden="true" /> Seguir la práctica
              </button>
              <Link href={volver} onClick={alVolver} className="inline-flex h-11 px-6 items-center rounded-2xl font-semibold border-2 border-border">
                Volver
              </Link>
            </div>
          </>
        ) : (
          <p className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin" /> Preparando tu práctica…</p>
        )}
      </div>
      {intento && <Reproductor intento={intento} alSalir={salir} alSeguir={salir} />}
    </Layout>
  );
}
