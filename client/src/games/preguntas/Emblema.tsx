/** El emblema pintado de una tribu (arte-juegos/v1/tribus); si no llega a bajar, su dibujito. */
import { useState } from "react";
import { Ico } from "@/games/templo/iconos";
import { tribuDe } from "@shared/tribus";

export function Emblema({ id, tam = 44, className = "" }: { id: string; tam?: number; className?: string }) {
  const [mal, setMal] = useState(false), x = tribuDe(id);
  return (
    <span className={`jq-emblema ${className}`} style={{ "--c": x?.color } as React.CSSProperties} aria-hidden="true">
      {mal ? <Ico e={x?.icono ?? ""} /> : <img src={`/arte-juegos/v1/tribus/${id}.webp`} alt="" width={tam} height={tam} draggable={false} onError={() => setMal(true)} />}
    </span>
  );
}
