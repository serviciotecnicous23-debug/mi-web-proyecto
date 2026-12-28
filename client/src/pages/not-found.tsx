import { Compass } from "lucide-react";
import { Link } from "wouter";
import { useEffect } from "react";
import { Pagina, Vacio } from "@/components/pagina/pagina";
import { TITULO_NO_ENCONTRADA } from "@shared/titulos";

export default function NotFound() {
  // También en las direcciones que no existen debajo de /academia, /juegos o /mensajes, donde App.tsx no pone el título.
  useEffect(() => {
    document.title = TITULO_NO_ENCONTRADA;
  }, []);

  return (
    <Pagina ancho="angosta">
      <Vacio icono={Compass} principal titulo="Página no encontrada" data-testid="text-404">
        <p>La página que buscas no existe o ha sido movida.</p>
        <Link href="/" className="pg-boton" data-testid="button-go-home">Volver al inicio</Link>
        <Link href="/mas" className="pg-enlace">Ver todo lo que hay en la web</Link>
      </Vacio>
    </Pagina>
  );
}
