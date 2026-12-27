// «Mis logros» (rediseñada el 25-dic-2026; el catálogo está en shared/academia-logros.ts): su personaje, su nivel de fuego
// y su vitrina; lo que tiene más cerca, con el botón que lleva adonde se gana; y todos los logros en medallas con su
// avance alrededor. Al tocar una sale su ventana. Los logros no cambian la nota.
import { useEffect, useState } from "react";
import { Lock, PartyPopper } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { noLlego, useAcademiaEstado } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { CelebrarSiHay, marcarLogrosVistos, useLogros } from "@/components/academia/logros";
import { Especiales, Grupos, MasCerca } from "@/components/academia/mis-logros/coleccion";
import { PortadaLogros } from "@/components/academia/mis-logros/portada";
import { ElegirVitrina, VentanaLogro, paraVitrina } from "@/components/academia/mis-logros/ventanas";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { Volver } from "@/components/volver";
import { loginUrl } from "@/lib/login-redirect";

/** La ventana abierta: un logro, la vitrina o ninguna. */
type Abierta = { logro: string } | "vitrina" | null;

export default function AcademiaLogros() {
  useTituloAcademia("Mis logros");
  const e = useAcademiaEstado();
  const conSesion = !!e.data?.conSesion;
  const q = useLogros(conSesion);
  const [abierta, setAbierta] = useState<Abierta>(null);
  const r = q.data;
  // (lo que ya tenía cuando llegaron los logros se muestra junto aquí, sin una fiesta por cada uno)
  const [bienvenida, setBienvenida] = useState(0);
  useEffect(() => {
    if (r?.iniciales) {
      setBienvenida(r.iniciales);
      if (!r.nuevos.length) void marcarLogrosVistos();
    }
  }, [r?.iniciales, r?.nuevos.length]);
  if (e.isLoading) return <Cargando />;
  if (e.error?.status === 403 || (e.data && !e.data.abierta && !e.data.vistaPrevia)) return <PantallaCerrada />;
  if (!e.data) return <NoCargo q={e} volver={{ a: "/academia/salon", texto: "Mi salón" }} />;
  if (q.isLoading) return <Cargando />;
  if (conSesion && noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia/salon", texto: "Mi salón" }} />;
  const abrir = (logro: string) => setAbierta({ logro });
  const cerrar = () => setAbierta(null);

  return (
    <Layout>
      <div className="sa max-w-6xl mx-auto px-4 pt-6 pb-14" data-testid="mis-logros">
        <div className="mb-3"><Volver a="/academia/salon" texto="Mi salón" /></div>
        {!conSesion ? (
          <div className="sa-tarjeta mt-4 p-6 text-center">
            <h1 className="titulo-academia text-2xl">Mis logros</h1>
            <Lock className="mt-4 w-8 h-8 mx-auto text-muted-foreground" aria-hidden />
            <p className="mt-2">Entra con tu cuenta para ver tus logros.</p>
            <a href={loginUrl("/academia/logros")} className="sa-boton mt-4"><span>Entrar</span></a>
          </div>
        ) : !r ? (
          <p className="mt-6 text-sm text-ac-mal-t" role="alert">{q.error?.message}</p>
        ) : (
          <>
            <CelebrarSiHay nuevos={r.nuevos} aspecto={r.aspecto} />
            <PortadaLogros r={r} nivel={e.data ? nivelActual(e.data)?.n ?? 5 : 1} hayParaElegir={paraVitrina(r).length > 0} elegir={() => setAbierta("vitrina")} abrir={abrir} />

            {bienvenida > 0 && (
              <p className="sa-aviso mt-3.5" data-tono="fuego" data-testid="logros-bienvenida">
                <i aria-hidden><PartyPopper /></i>
                <span>{bienvenida === 1 ? "Con lo que ya estudiaste ganaste tu primer logro." : `Con lo que ya estudiaste ganaste ${bienvenida} logros.`}</span>
              </p>
            )}

            <div className="sa-dos">
              <div>
                <MasCerca r={r} abrir={abrir} />
                <Grupos r={r} abrir={abrir} />
              </div>
              <div className="lo-lado">
                <Especiales r={r} abrir={abrir} />
                <p className="mt-7 text-[13px] text-center text-muted-foreground">Los logros no cambian tu nota: celebran tu constancia y lo que aprendes.</p>
              </div>
            </div>

            {abierta === "vitrina" && <ElegirVitrina r={r} alCerrar={cerrar} />}
            {abierta && abierta !== "vitrina" && <VentanaLogro key={abierta.logro} id={abierta.logro} r={r} alCerrar={cerrar} elegirVitrina={() => setAbierta("vitrina")} />}
          </>
        )}
      </div>
    </Layout>
  );
}
