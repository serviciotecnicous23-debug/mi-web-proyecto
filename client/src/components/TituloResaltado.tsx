// Un título con el final de la palabra en color de fuego («Hable·mos», «Carte·lera»). Así partida, la palabra no se
// puede traducir por pedazos: en otra lengua se traduce entera y se resalta su última palabra («Let's ·talk»).
import { useIdioma } from "@/idioma/contexto";

export function TituloResaltado({ es, final }: { es: string; final: number }) {
  const { idioma, t } = useIdioma();
  const texto = idioma === "es" ? es : t(es);
  if (texto === es) {
    return (
      <>
        {es.slice(0, -final)}
        <span className="fire-text">{es.slice(-final)}</span>
      </>
    );
  }
  const corte = texto.lastIndexOf(" ") + 1;
  return (
    <>
      {texto.slice(0, corte)}
      <span className="fire-text">{texto.slice(corte)}</span>
    </>
  );
}
