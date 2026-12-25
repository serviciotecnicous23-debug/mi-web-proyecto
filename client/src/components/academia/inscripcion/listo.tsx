// Inscrito: su carné con su número y, de un toque, su primera lección (22-dic: «inscribirse fácilmente, sin estar saltando
// entre botones»; 24-dic: con lo que trae la materia, para que dé ganas de empezar). La materia es la que había elegido
// antes de inscribirse en la academia, si ya se puede cursar; si no, `primera`: la primera materia abierta del Nivel 1 (la
// manda el servidor con la inscripción).
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, GraduationCap, IdCard } from "lucide-react";
import type { MatriculaInfo } from "@shared/academia-base";
import { useMateria } from "@/components/academia/api";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { CarneVivo } from "@/components/academia/inscripcion/carne-vivo";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { DatosMateria, GuiaDice, LeccionesALaVista, LoQueAprendes } from "@/components/academia/materia-a-la-vista";
import { Recorrido } from "@/components/academia/recorrido";
import { tonoDe } from "@/components/academia/salon/piezas";

/** Las chispas que suben una vez detrás del carné (con «reducir movimiento», ninguna). */
const CHISPAS = [8, 19, 27, 38, 46, 57, 64, 73, 84, 93];

export function Listo({ m, nombre, lugar, foto, volver, nueva, primera }: {
  m: MatriculaInfo; nombre: string; lugar: string; foto: string | null; volver: string | null; nueva: boolean; primera: { id: string; titulo: string } | null;
}) {
  const { inscribir, ocupada } = useInscribirme();
  const pedida = volver?.match(/^\/academia\/materia\/([a-z0-9-]+)$/)?.[1];
  const q = useMateria(pedida);
  const d = q.data;
  const elegida = d && d.materia.disponible && !d.inscrita && !d.requisitos.length ? { id: d.materia.id, titulo: d.materia.titulo } : null;
  const masAdelante = !!d && !d.inscrita && !elegida;
  // (de su salón o de la portada no venía a algo en particular: se le ofrece su primera materia)
  const sinDestino = !volver || volver === "/academia" || volver === "/academia/salon";
  const materia = elegida ?? (nueva && (sinDestino || masAdelante) ? primera : null);
  const trae = useMateria(materia?.id).data;
  return (
    <div data-testid="inscripcion-lista">
      <header className="sa-hero fi-logrado" data-nivel={0}>
        <span className="fi-chispas" aria-hidden>{CHISPAS.map((x, i) => <i key={x} style={{ left: `${x}%`, animationDelay: `${0.25 + ((i * 7) % 10) * 0.12}s` }} />)}</span>
        <div className="min-w-0" role="status">
          <p className="sa-ante"><CheckCircle2 aria-hidden /> <span>Tu inscripción quedó aprobada.</span></p>
          <h1 tabIndex={-1} data-testid="inscripcion-titulo">¡Te damos la bienvenida!</h1>
          <p><span>Matrícula</span> <b data-testid="inscripcion-numero" translate="no">{m.numero}</b></p>
        </div>
        <CarneVivo nombre={nombre} lugar={lugar} numero={m.numero} foto={foto} />
      </header>
      {nueva && <Recorrido actual={3} />}

      {q.isLoading ? (
        <div className="mt-4 h-64 animate-pulse rounded-3xl bg-muted" aria-hidden />
      ) : materia ? (
        <section className="sa-materia" data-nivel={trae ? tonoDe(trae.materia) : 1} data-testid="inscripcion-primera-materia">
          <div className="sa-portada">
            <div className="sa-portada-fila">
              <div className="min-w-0">
                <p className="sa-ante"><GraduationCap aria-hidden /> <span>{elegida ? "La materia que elegiste" : "Tu primera materia"}</span></p>
                <h2>{materia.titulo}</h2>
              </div>
              {trae && <span className="sa-foto"><FotoMaestro materia={trae.materia} tam={58} /></span>}
            </div>
          </div>
          <div className="sa-cuerpo">
            {trae?.materia.resumen && <p className="sa-resumen">{trae.materia.resumen}</p>}
            {masAdelante && <GuiaDice>La que viste se abre más adelante. Empieza por esta: el botón dorado te inscribe.</GuiaDice>}
            <button type="button" className="campus-cta" onClick={() => void inscribir(materia, true)} disabled={!!ocupada} data-testid="inscripcion-empezar-materia">
              <span>{ocupada ? "Inscribiendo…" : "Inscribirme y empezar"}</span> <ArrowRight aria-hidden />
            </button>
            {trae && <DatosMateria d={trae} />}
            {trae && <LoQueAprendes d={trae} max={5} />}
            {trae && <LeccionesALaVista d={trae} corta plegable />}
          </div>
        </section>
      ) : (
        <div className="mt-4">
          <Link href={volver ?? "/academia/salon"} className="campus-cta" data-testid={volver ? "inscripcion-volver" : "inscripcion-ir-estudiar"}>
            <span>{volver ? "Seguir donde estaba" : "Ir a estudiar"}</span> <ArrowRight aria-hidden />
          </Link>
        </div>
      )}
      <div className="fi-otros">
        <Link href="/academia/salon" className="sa-boton" data-tono="suave" data-testid="inscripcion-ver-salon"><GraduationCap aria-hidden /> <span>Ver mi salón y todas las materias</span></Link>
        <Link href="/academia/carne" className="sa-boton" data-tono="suave" data-testid="inscripcion-ver-carne"><IdCard aria-hidden /> <span>Ver mi carné y poner mi foto</span></Link>
      </div>
    </div>
  );
}
