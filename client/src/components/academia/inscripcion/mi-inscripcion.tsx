// «Mi inscripción», para quien ya está inscrito (rediseño del 25-dic-2026): su matrícula, seguir estudiando, sus datos y
// lo que todavía puede agregar (cada cosa abre su campo).
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, ChevronRight, Pencil, Plus, ScrollText } from "lucide-react";
import type { MatriculaInfo } from "@shared/academia-base";
import { loQueFaltaEnLaFicha, nombreCompleto, type FichaInscripcion, type FichaVista, type IglesiaOpcion } from "@shared/academia-inscripcion";
import { CarneVivo } from "@/components/academia/inscripcion/carne-vivo";
import { ResumenFicha, lugarDeFicha } from "@/components/academia/inscripcion/ficha";

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

export function MiInscripcion({ m, f, iglesias, volver, guardada, corregir, privacidad }: {
  m: MatriculaInfo; f: FichaVista; iglesias: IglesiaOpcion[]; volver: string | null; guardada: boolean;
  /** Abre la ficha, y si viene un campo, llega a él. */
  corregir: (campo?: keyof FichaInscripcion) => void;
  privacidad: ReactNode;
}) {
  const faltan = loQueFaltaEnLaFicha(f);
  return (
    <div data-testid="inscripcion-hecha">
      {guardada && <p className="fi-aviso" data-tono="bien" role="status"><CheckCircle2 aria-hidden /> <span>Tus datos quedaron guardados.</span></p>}
      <header className="sa-hero fi-mia" data-nivel={0}>
        <div className="fi-mia-fila">
          <div className="min-w-0">
            <p className="sa-ante"><CheckCircle2 aria-hidden /> <span>Tu inscripción está al día</span></p>
            <h1 tabIndex={-1} data-testid="inscripcion-titulo">Mi inscripción</h1>
            <p><span>Matrícula</span> <b data-testid="inscripcion-numero" translate="no">{m.numero}</b></p>
          </div>
          <Link href="/academia/carne" aria-label="Ver mi carné" data-testid="inscripcion-ver-carne">
            <CarneVivo nombre={nombreCompleto(f)} lugar={lugarDeFicha(f)} numero={m.numero} foto={f.foto} />
          </Link>
        </div>
        <ul className="sa-datos">
          <li className="sa-chip"><span>{m.estatus.texto}</span></li>
          <li className="sa-chip"><span>{`Promoción ${m.promocion}`}</span></li>
          <li className="sa-chip"><span>{`Desde el ${fechaLarga(m.desde)}`}</span></li>
        </ul>
        <Link href={volver ?? "/academia/salon"} className="campus-cta" data-testid={volver ? "inscripcion-volver" : "inscripcion-ir-estudiar"}>
          <span>{volver ? "Seguir donde estaba" : "Ir a estudiar"}</span> <ArrowRight aria-hidden />
        </Link>
      </header>

      {faltan.length > 0 && (
        <section className="sa-tarjeta fi-parte mt-4" data-testid="inscripcion-puedes-agregar">
          <h2>Puedes agregar</h2>
          <p>Es opcional. Ayuda a acompañarte mejor.</p>
          <div className="fi-agregar">
            {faltan.map((x) => (
              <button key={x.campo} type="button" onClick={() => corregir(x.campo)} data-testid={`inscripcion-agregar-${x.campo}`}><Plus aria-hidden /> <span>{x.texto}</span></button>
            ))}
          </div>
        </section>
      )}

      <section className="sa-tarjeta fi-parte fi-ancho mt-4">
        <div className="fi-parte-t">
          <h2>Mis datos</h2>
          <button type="button" className="sa-boton" data-tono="suave" onClick={() => corregir()} data-testid="inscripcion-editar"><Pencil aria-hidden /> <span>Corregir</span></button>
        </div>
        <ResumenFicha f={f} iglesias={iglesias} iglesiaNombre={f.iglesiaNombre} conNombre />
        <p className="fi-pie">
          <span>{f.foto ? "Tu carné lleva tu foto." : "Tu carné todavía no tiene una foto propia."}</span>{" "}
          <Link href="/academia/carne" className="font-bold text-ac-pri-texto underline underline-offset-4" data-testid="inscripcion-foto-carne">{f.foto ? "Cambiarla" : "Poner mi foto"}</Link>
        </p>
        <p className="fi-pie !mt-1">{`Actualizada el ${fechaLarga(f.actualizada)}.`}</p>
      </section>

      <div className="fi-debajo">
        {privacidad}
        <Link href="/academia/reglamento" className="sa-aviso" data-testid="inscripcion-ver-reglamento"><i aria-hidden><ScrollText /></i> <span>Reglamento académico</span> <ChevronRight aria-hidden /></Link>
      </div>
    </div>
  );
}
