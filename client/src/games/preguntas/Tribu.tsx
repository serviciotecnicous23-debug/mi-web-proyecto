/** Escoger tribu: las doce, cada una con su emblema; de la escogida, su palabra de Génesis 49 y la ayuda que trae. */
import { HandHelping } from "lucide-react";
import { AYUDAS, DOCE_TRIBUS, tribuDe } from "@shared/tribus";
import { t, tf } from "@/idioma/contexto";
import { Emblema } from "./Emblema";
import { estilo } from "./piezas";

export function DoceTribus({ elegida, tomadas = [], elegir, titulo = "Tu tribu" }: { elegida: string; tomadas?: string[]; elegir: (id: string) => void; titulo?: string }) {
  const x = tribuDe(elegida)!;
  return (
    <div className="jq-doce">
      <b>{titulo}</b>
      <div role="radiogroup" aria-label={titulo}>
        {DOCE_TRIBUS.map((d) => (
          <button key={d.id} type="button" role="radio" aria-checked={d.id === elegida} disabled={tomadas.includes(d.id)} onClick={() => elegir(d.id)} style={estilo({ "--c": d.color })} data-testid={`preguntas-tribu-${d.id}`}><Emblema id={d.id} tam={56} /><small>{d.nombre}</small></button>
        ))}
      </div>
      <div className="jq-palabra" key={x.id} style={estilo({ "--c": x.color })}>
        <blockquote data-no-traducir>{t(x.palabra)} <cite>{t(x.ref)}</cite></blockquote>
        <p><HandHelping aria-hidden="true" /><span><b>{tf("Su ayuda: {0}", t(AYUDAS[x.ayuda].nombre))}</b>{AYUDAS[x.ayuda].texto}</span></p>
      </div>
    </div>
  );
}
