// Cuando alguien transmite en la radio, una franja arriba de la portada que lleva a oírla. Si no hay nadie, no pinta nada.
import { Link } from "wouter";
import { Headphones } from "lucide-react";
import { ConQuien, Programa } from "@/components/radio-vivo";
import { useRadioEnVivo } from "@/hooks/use-radio-en-vivo";
import "./anuncio.css";
import "./radio-en-vivo.css";

export function RadioEnVivo() {
  const vivo = useRadioEnVivo();
  if (!vivo) return null;
  return (
    <div className="anu-marco">
      <Link href="/radio" className="rv" data-testid="radio-en-vivo">
        <span className="rv-dice">
          <span className="sello-vivo">EN VIVO</span>
          <b><Programa vivo={vivo} /></b>
          <small><ConQuien vivo={vivo} /></small>
        </span>
        <span className="rv-oir"><Headphones aria-hidden="true" /> <span>Escuchar</span></span>
      </Link>
    </div>
  );
}
