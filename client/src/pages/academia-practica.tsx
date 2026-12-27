// La práctica de una lección (server/academia-practicas.ts): una sola, la que cuenta, completa (el Relámpago, las
// actividades en muchas formas y la pista, que deja esa actividad en la mitad). Se repite cuando quiera y vale la
// mejor. Se abre al terminar la lección; con `?tras=1` saluda a quien acaba de completarla. (25-dic) Rediseñada: las
// partes de la página están en components/practicas/inicio.tsx.
import { useState } from "react";
import { useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Play, RotateCcw, Star } from "lucide-react";
import type { IntentoVista } from "@shared/practicas";
import { Layout } from "@/components/layout";
import { useCompanero } from "@/components/academia/actor";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import { NoCargo, PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { LoQueSigue } from "@/components/academia/ruta-materia";
import { tonoDe } from "@/components/academia/salon/piezas";
import { useTituloAcademia } from "@/components/academia/titulo";
import { noLlego } from "@/components/academia/api";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { empezarLeccion, empezarReto, usePracticaLeccion } from "@/components/practicas/api";
import { companeroActivo } from "@/components/practicas/companero";
import { DICHOS_INICIO, EscenaSalon } from "@/components/practicas/escena-actores";
import {
  AvisosPractica, ComoCuenta, ComoSeJuega, ErroresPorCorregir, IrDesdeLaPractica, LoQuePracticas, NivelDeFuego, PortadaPractica, PracticaCerrada, RetoDeDominio, TusIntentos,
} from "@/components/practicas/inicio";
import { Reproductor } from "@/components/practicas/reproductor";
import { Volver } from "@/components/volver";
import { useToast } from "@/hooks/use-toast";

export default function AcademiaPractica() {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const { leccionId } = useParams<{ leccionId: string }>();
  const tras = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tras") === "1";
  const qc = useQueryClient();
  const { toast } = useToast();
  const q = usePracticaLeccion(leccionId);
  const [intento, setIntento] = useState<IntentoVista | null>(null);
  const [abriendo, setAbriendo] = useState<"practica" | "reto" | null>(null);
  const [ultimo, setUltimo] = useState<"practica" | "reto">("practica");
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  useTituloAcademia(q.data ? `Práctica: ${q.data.leccion.titulo}` : "Práctica de la lección");

  if (q.isLoading) return <Cargando />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia/practicar", texto: "Practicar" }} />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  // (solo si nunca llegó: si falla al ponerse al día, lo que ya se ve, y la práctica abierta, siguen ahí)
  if (!q.data) {
    return (
      <PaginaCerrada titulo="No se pudo abrir la práctica" mensaje={q.error?.message ?? "No se encontró la práctica."} volver={{ a: "/academia/practicar", texto: "Practicar" }}>
        {q.error?.status !== 404 && <button type="button" className="sa-boton" onClick={() => void q.refetch()}><RotateCcw aria-hidden /> <span>Volver a intentar</span></button>}
      </PaginaCerrada>
    );
  }
  const p = q.data;
  if (p.falta) return <PracticaCerrada p={p} />;

  const empezar = async (que: "practica" | "reto" = "practica") => {
    setAbriendo(que);
    setUltimo(que);
    try {
      setIntento(await (que === "reto" ? empezarReto(p.leccion.id) : empezarLeccion(p.leccion.id)));
    } catch (e: any) {
      toast({ title: "Todavía no", description: e?.message, variant: "destructive" });
    } finally {
      setAbriendo(null);
    }
  };
  const cerrar = () => {
    setIntento(null);
    void qc.invalidateQueries({ queryKey: ["practicas"] });
    void qc.invalidateQueries({ queryKey: ["academia"] });
    window.scrollTo({ top: 0 });
  };

  const completa = p.estrellas >= 3;
  // con las tres estrellas, el botón dorado es el de lo que sigue; hasta entonces, el de practicar
  const Icono = abriendo === "practica" ? Loader2 : p.aMedias || p.mejor == null ? Play : completa ? RotateCcw : Star;
  const sigue = p.conSesion && !p.prueba && p.mejor != null && (
    <LoQueSigue materiaId={p.materia.id} materia={p.materia.titulo} aqui={`/academia/practica/${p.leccion.id}`} />
  );
  return (
    <Layout>
      <div className="sa campus-pagina pr-pagina" data-nivel={tonoDe(p.materia)} data-testid="practica-leccion">
        <Volver a={`/academia/leccion/${p.leccion.id}`} texto={`Lección ${p.leccion.n}: ${p.leccion.titulo}`} />
        <AvisosPractica p={p} tras={tras && p.mejor == null} />
        <div className="pr-dos">
          <div>
            <PortadaPractica
              p={p}
              escena={
                <EscenaSalon companero={conCompanero ? companero : null} hola={DICHOS_INICIO.hola} consejos={DICHOS_INICIO.consejos} alto={138} testid="escena-inicio-practica" />
              }
            >
              <button type="button" className={completa ? "sa-boton" : "campus-cta"} data-tono={completa ? "vidrio" : undefined} onClick={() => void empezar("practica")} disabled={!!abriendo} data-testid="empezar-practica">
                <Icono className={abriendo === "practica" ? "animate-spin" : undefined} fill={Icono === Play || Icono === Star ? "currentColor" : "none"} aria-hidden />
                <span>
                  {p.aMedias ? (
                    <>
                      <span>Seguir la práctica</span>
                      <small>{`Vas en ${p.aMedias.hechas} de ${p.aMedias.de}`}</small>
                    </>
                  ) : p.mejor == null ? "Empezar la práctica" : completa ? "Practicar otra vez" : "Mejorar mis estrellas"}
                </span>
              </button>
            </PortadaPractica>
            <ComoCuenta p={p} />
            <ErroresPorCorregir p={p} />
            {completa && sigue}
            <LoQuePracticas p={p} />
            {!completa && sigue}
          </div>
          <div>
            {p.puntosAcademia != null && <NivelDeFuego puntos={p.puntosAcademia} />}
            <TusIntentos p={p} />
            <RetoDeDominio p={p} empezar={() => void empezar("reto")} abriendo={abriendo === "reto"} />
            <ComoSeJuega p={p} />
            <IrDesdeLaPractica p={p} />
          </div>
        </div>
      </div>
      {intento && (
        <Reproductor
          intento={intento}
          alSalir={cerrar}
          alOtraVez={() => {
            setIntento(null);
            void qc.invalidateQueries({ queryKey: ["practicas"] });
            void empezar(ultimo);
          }}
        />
      )}
    </Layout>
  );
}
