/** En la sala de espera de «Todos a la vez»: quien la abrió elige la dificultad, los minutos y lo propio de cada juego; los demás lo ven. */
import { useEffect } from "react";
import { NIVELES_BOT, type NivelBot } from "@shared/mesa";
import type { SalaVista } from "@shared/juegos-grupo";
import { MINUTOS } from "@shared/vivo";
import { extrasDeVivo, opcionesVivo, type Elegible } from "@shared/vivo-reglas";
import { t, tf } from "@/idioma/contexto";
import { Fichas } from "@/games/mesa/fichas";

export default function Opciones({ sala, elegir }: { sala: SalaVista; elegir: (o: Record<string, string>) => void }) {
  const id = sala.mesa!, x = opcionesVivo(id, sala.opcionesMesa);
  // el juego se baja mientras tanto
  useEffect(() => void import("./Vivo").then((m) => m.prepara(id)).catch(() => null), [id]);
  const todas: Elegible[] = [
    { id: "nivel", nombre: "Dificultad", valores: (Object.keys(NIVELES_BOT) as NivelBot[]).map((n) => ({ id: n, nombre: NIVELES_BOT[n].nombre })) },
    { id: "min", nombre: "Tiempo", valores: MINUTOS.map((m) => ({ id: String(m), nombre: tf("{0} minutos", m) })) },
    ...extrasDeVivo(id),
  ];
  if (!sala.soyAnfitrion) return <p className="jm-eligio" data-testid="vivo-eligio">{todas.map((o) => t(o.valores.find((v) => v.id === x[o.id])!.nombre)).join(" · ")}</p>;
  return <>{todas.map((o) => <Fichas key={o.id} titulo={o.nombre} valores={o.valores} elegido={x[o.id]} elegir={(v) => elegir({ ...x, [o.id]: v })} />)}</>;
}
