// Una materia en preparación: en vez de una lista de lecciones vacía, lo que viene, «Avísame cuando abra» (el aviso
// llega a la campana: server/academia.ts, avisarLasQueAbrieron) y las materias del mismo nivel o especialidad que ya se
// pueden estudiar.
import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BellOff, BellRing, Hourglass, Search } from "lucide-react";
import { CabezaParte } from "@/components/academia/materia/partes";
import { loginUrl } from "@/lib/login-redirect";
import type { MateriaDetalle } from "@shared/academia-base";
import { avisarmeMateria } from "./api";

export function EnPreparacion({ d }: { d: MateriaDetalle }) {
  const qc = useQueryClient();
  const m = d.materia;
  const [avisame, setAvisame] = useState(!!d.avisame);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  // las de su nivel o su especialidad que ya se pueden estudiar: vienen con la materia (no se carga el catálogo)
  const listas = d.abiertas ?? [];

  const cambiar = async () => {
    setOcupado(true);
    setAviso(null);
    try {
      const r = await avisarmeMateria(m.id, !avisame);
      setAvisame(r.avisame);
      qc.invalidateQueries({ queryKey: ["academia", "materia", m.id] });
    } catch (e: any) {
      setAviso(e?.message ?? "No se pudo guardar. Inténtalo otra vez.");
    } finally {
      setOcupado(false);
    }
  };

  return (
    <section className="mt-parte" data-testid="materia-en-preparacion">
      <CabezaParte icono={Hourglass} titulo="Esta materia está en preparación" />
      <div className="sa-tarjeta mt-cuerpo">
        <p className="mt-dice">
          Su contenido se está escribiendo y revisando, lección por lección, con la Biblia y su bibliografía. Cuando esté lista aparecerán aquí sus
          lecciones, su versículo de memoria y su examen.
        </p>
        <div className="mt-botones">
          {d.conSesion ? (
            <button type="button" onClick={cambiar} disabled={ocupado} className="sa-boton" data-tono={avisame ? "suave" : undefined} data-testid="materia-avisame">
              {avisame ? <BellOff aria-hidden /> : <BellRing aria-hidden />} <span>{avisame ? "Ya no avisarme" : "Avísame cuando abra"}</span>
            </button>
          ) : (
            <a href={loginUrl(`/academia/materia/${m.id}`)} className="sa-boton"><BellRing aria-hidden /> <span>Entra para que te avisemos</span></a>
          )}
          <Link href="/academia/catalogo" className="sa-boton" data-tono="suave" data-testid="materia-ver-catalogo"><Search aria-hidden /> <span>Ver todo el catálogo</span></Link>
        </div>
        {avisame && <p className="text-sm font-semibold text-ac-bien-t" role="status">Listo: te avisaremos en la campana cuando abra.</p>}
        {aviso && <p className="text-sm font-semibold text-ac-pri-texto" role="alert">{aviso}</p>}
      </div>
      {listas.length > 0 && (
        <>
          <div className="sa-titulo"><h2>Mientras tanto, puedes estudiar</h2></div>
          <ul className="sa-tarjeta px-4 sa-renglones mt-0!">
            {listas.slice(0, 10).map((x) => (
              <li key={x.id}>
                <Link href={`/academia/materia/${x.id}`} className="sa-renglon" data-testid={`materia-lista-${x.id}`}><b>{x.titulo}</b> <ArrowRight aria-hidden /></Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
