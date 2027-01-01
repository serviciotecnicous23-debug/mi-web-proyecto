/**
 * El libro de «Esgrima bíblica»: abierto sobre la mesa de un escriba. Mientras se busca, sus hojas pasan; al hallar el versículo, se
 * detiene, cae la cinta y la página se ilumina. Ya trae su propia carga: se puede poner directo o con `lazy`.
 */
import { useMemo } from "react";
import { Escenario, useNoche, type Tapa } from "./Escenario";

export type FaseLibro = "preparar" | "buscando" | "hallado" | "fin";
/** `hallado`: alguien lo halló (true), nadie (false) o todavía no se sabe (null). `ronda` cambia en cada cita. */
export type DatoLibro = { fase: FaseLibro; ronda: number; hallado: boolean | null };

const carga = () => import("./libro3d").then((m) => ({ AIRE: m.AIRE, crea: (e: ConstructorParameters<typeof m.Libro3D>[0]) => new m.Libro3D(e) }));

export default function Libro({ fase, ronda, hallado, noche, tapa }: DatoLibro & { noche?: boolean; tapa?: Tapa }) {
  const dato = useMemo<DatoLibro>(() => ({ fase, ronda, hallado }), [fase, ronda, hallado]);
  return <Escenario nombre="libro" carga={carga} dato={dato} noche={useNoche(noche)} tapa={tapa} />;
}
