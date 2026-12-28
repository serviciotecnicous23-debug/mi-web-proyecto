// El cuadro de honor de la academia (server/academia-honor.ts; rediseñado el 25-dic-2026): mi lugar y a quién tengo
// delante, el podio y la clasificación de las materias (general y por nivel), la de las prácticas y la comunidad. Lo ven
// los estudiantes inscritos y la Administración; cada uno decide si aparece.
import { useState } from "react";
import { Link, useSearch } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Flame, Trophy, Users } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { noLlego, pedir } from "@/components/academia/api";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { Clasificacion, ComoSeOrdena, Practicas, useCuadro, useCuadroPracticas } from "@/components/academia/honor/clasificacion";
import { Comunidad } from "@/components/academia/honor/comunidad";
import { PortadaHonor } from "@/components/academia/honor/portada";
import { Volver } from "@/components/volver";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";

const PARTES = [
  { id: "clasificacion", nombre: "Materias", icono: Trophy },
  { id: "practicas", nombre: "Prácticas", icono: Flame },
  { id: "comunidad", nombre: "Comunidad", icono: Users },
] as const;
type Parte = (typeof PARTES)[number]["id"];

export default function AcademiaHonor() {
  useTituloAcademia("Cuadro de honor");
  const qc = useQueryClient();
  const { toast } = useToast();
  // (con ?tab=practicas se abre la clasificación de las prácticas: así la enlazan las prácticas)
  const buscado = new URLSearchParams(useSearch()).get("tab");
  const [parte, setParte] = useState<Parte>(PARTES.find((p) => p.id === buscado)?.id ?? "clasificacion");
  const general = useCuadro(null);
  const enPracticas = parte === "practicas";
  const practicas = useCuadroPracticas(enPracticas && !!general.data);
  if (general.isLoading) return <Cargando />;
  if (noLlego(general)) return <NoCargo q={general} volver={{ a: "/academia/salon", texto: "Mi salón" }} />;
  if (general.error?.status === 403 && /cerrada/i.test(general.error.message)) return <PantallaCerrada mensaje={general.error.message} />;
  const c = general.data;
  const mostrar = async (visible: boolean) => {
    try {
      await pedir("POST", "/api/academia/honor/visible", { visible });
      await qc.invalidateQueries({ queryKey: ["honor"] });
      toast({ title: visible ? "Ya apareces en el cuadro de honor" : "Ya no apareces en el cuadro de honor", description: visible ? undefined : "Puedes volver a mostrarte cuando quieras." });
    } catch (e: any) {
      toast({ title: "No se pudo cambiar", description: e?.message, variant: "destructive" });
    }
  };
  return (
    <Layout>
      <div className="sa max-w-6xl mx-auto px-4 pt-6 pb-14" data-testid="academia-honor">
        <div className="mb-3"><Volver a="/academia/salon" texto="Mi salón" /></div>
        {!c ? (
          <div className="sa-tarjeta p-6 text-center" data-testid="honor-sin-acceso">
            <h1 className="titulo-academia text-2xl">Cuadro de honor</h1>
            <Users className="mt-4 w-8 h-8 mx-auto text-muted-foreground" aria-hidden />
            <p className="mt-2 font-semibold">{general.error?.message}</p>
            {general.error?.status === 401 ? (
              <a href={loginUrl("/academia/cuadro-de-honor")} className="sa-boton mt-4"><span>Entrar</span></a>
            ) : (
              <Link href="/academia" className="sa-boton mt-4"><span>Ir a la academia</span></Link>
            )}
          </div>
        ) : (
          <>
            <PortadaHonor general={c} practicas={practicas.data} enPracticas={enPracticas} verPracticas={() => setParte("practicas")} mostrarme={() => void mostrar(true)} />
            <div className="sa-segmentos mt-4" role="tablist" aria-label="Cuadro de honor">
              {PARTES.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={parte === p.id} onClick={() => setParte(p.id)} data-testid={`honor-tab-${p.id}`}>
                  <p.icono className="hidden min-[400px]:!block" aria-hidden /> <span className="truncate">{p.nombre}</span>
                </button>
              ))}
            </div>
            <div className="sa-dos">
              <div>{parte === "clasificacion" ? <Clasificacion /> : enPracticas ? <Practicas /> : <Comunidad />}</div>
              <div className="grid gap-3 mt-7 lg:mt-5">
                {parte !== "comunidad" && <ComoSeOrdena practicas={enPracticas} />}
                {c.yo && (
                  <div className="sa-tarjeta">
                    <button type="button" role="switch" aria-checked={c.yo.visible} className="sa-interruptor" onClick={() => void mostrar(!c.yo!.visible)} data-testid="honor-visible">
                      <span>
                        <strong>Aparecer en el cuadro</strong>
                        <small>Los demás estudiantes ven tu nombre corto, tu nivel, tu país y tu iglesia.</small>
                      </span>
                      <i aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
