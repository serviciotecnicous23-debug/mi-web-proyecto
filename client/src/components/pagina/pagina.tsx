// La base de las páginas de la web que no son del panel ni de la academia (28-dic-2026): su ancho, su portada, el hueco mientras
// llega lo que muestran, lo que se dice cuando no hay nada y la hoja de entrar o recuperar la cuenta. El estilo, en pagina.css.
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { WifiOff, type LucideIcon } from "lucide-react";
import { Layout } from "@/components/layout";
import { LogoIcon } from "@/components/LogoIcon";
import { SelectorIdiomaEnEsquina } from "@/components/SelectorIdioma";
import "./pagina.css";

type Ancho = "angosta" | "ancha";

export function Pagina({ ancho, className, children, ...resto }: { ancho?: Ancho } & ComponentPropsWithoutRef<"div">) {
  return <Layout><div {...resto} className={className ? `pg ${className}` : "pg"} data-ancho={ancho}>{children}</div></Layout>;
}

/** Qué es la página: su nombre, para qué sirve y, si hace falta, sus botones. */
export function Portada({ icono: Icono, titulo, texto, children, testId }: { icono?: LucideIcon; titulo: ReactNode; texto?: ReactNode; children?: ReactNode; testId?: string }) {
  return (
    <header className="pg-portada">
      {Icono && <Icono aria-hidden="true" />}
      <h1 data-testid={testId}>{titulo}</h1>
      {texto && <p>{texto}</p>}
      {children && <div>{children}</div>}
    </header>
  );
}

/** Todavía no hay nada, o falta un paso: qué pasa y, si se puede, el botón que lo resuelve. */
export function Vacio({ icono: Icono, titulo, principal, children, ...resto }: { icono: LucideIcon; titulo: ReactNode; principal?: boolean; children?: ReactNode } & Omit<ComponentPropsWithoutRef<"div">, "title">) {
  const Titulo = principal ? "h1" : "b";
  return <div className="pg-vacio" {...resto}><i aria-hidden="true"><Icono /></i><Titulo>{titulo}</Titulo>{children}</div>;
}

/** Lo que la página pidió no llegó: no es que no haya nada. */
export const NoLlego = ({ alIntentar }: { alIntentar: () => unknown }) => (
  <Vacio icono={WifiOff} titulo="No se pudo cargar." role="alert"><button type="button" className="pg-boton" onClick={() => void alIntentar()}>Intentar otra vez</button></Vacio>
);

/** Mientras llega lo que la página muestra. */
export const Hueco = ({ cuantos = 2 }: { cuantos?: number }) => <>{Array.from({ length: cuantos }, (_, i) => <div key={i} className="pg-hueco" aria-hidden="true" />)}</>;

/** Entrar, registrarse, recuperar la contraseña: una hoja sola, sin el menú de la web. */
export function HojaDeCuenta({ icono: Icono, tono, titulo, texto, ancha, testId, children, ...resto }: {
  icono?: LucideIcon; tono?: "bien" | "mal"; titulo: ReactNode; texto?: ReactNode; ancha?: boolean; testId?: string; children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<"section">, "title">) {
  return (
    <main className="pg-cuenta" data-ancho={ancha ? "ancha" : undefined}>
      <SelectorIdiomaEnEsquina />
      <div className="pg">
        <section className="pg-hoja" {...resto}>
          <div className="pg-cabeza">
            {Icono ? <i data-tono={tono} aria-hidden="true"><Icono /></i> : <LogoIcon className="mb-1 h-14 w-14" />}
            <h1 data-testid={testId}>{titulo}</h1>
            {texto && <p>{texto}</p>}
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
