// El anuncio de la portada (panel → Sitio → Textos): sale arriba del todo, con cuenta y sin ella, hasta el día que diga la
// Administración. Quien ya lo leyó lo puede cerrar; uno nuevo vuelve a salir.
import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Megaphone, X } from "lucide-react";
import { useTextosWeb } from "@/hooks/use-textos-web";
import type { Anuncio } from "@shared/textos-web";
import "./anuncio.css";

const VISTO = "avivando:anuncio-visto";
const firma = (a: Anuncio) => `${a.titulo}|${a.texto}`;

/** Cómo se ve. `alCerrar`, si se puede cerrar (en la vista previa del panel, no). */
export function TarjetaAnuncio({ a, alCerrar }: { a: Anuncio; alCerrar?: () => void }) {
  return (
    <aside className="anu" aria-label="Anuncio del ministerio" data-testid="anuncio-portada">
      <i aria-hidden="true"><Megaphone /></i>
      <div>
        <p className="anu-titulo">{a.titulo}</p>
        {a.texto && <p className="anu-texto">{a.texto}</p>}
        {a.ruta && <Link href={a.ruta} className="anu-boton" data-testid="anuncio-abrir"><span>Ver más</span> <ArrowRight aria-hidden="true" /></Link>}
      </div>
      {alCerrar && <button type="button" onClick={alCerrar} aria-label="Cerrar el anuncio" data-testid="anuncio-cerrar"><X aria-hidden="true" /></button>}
    </aside>
  );
}

export function AnuncioPortada() {
  const a = useTextosWeb()?.anuncio;
  const [visto, setVisto] = useState(() => {
    try {
      return localStorage.getItem(VISTO);
    } catch {
      return null;
    }
  });
  if (!a || visto === firma(a)) return null;
  const cerrar = () => {
    setVisto(firma(a));
    try {
      localStorage.setItem(VISTO, firma(a));
    } catch { /* en privado: se cierra solo por ahora */ }
  };
  return <div className="anu-marco"><TarjetaAnuncio a={a} alCerrar={cerrar} /></div>;
}
