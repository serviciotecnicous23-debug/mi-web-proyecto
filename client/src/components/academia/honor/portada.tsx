// La portada del cuadro de honor: la llama y el compañero reciben a todos y, debajo, mi lugar en la clasificación que
// estoy mirando, a quién tengo justo delante y el botón que lleva adonde se suman puntos.
import { useState } from "react";
import { Link } from "wouter";
import { ArrowUp, EyeOff, Sparkles, Trophy } from "lucide-react";
import { useCompanero } from "@/components/academia/actor";
import { companeroActivo } from "@/components/practicas/companero";
import { DICHOS_HONOR, EscenaSalon } from "@/components/practicas/escena-actores";
import type { CuadroHonor, CuadroPracticas } from "@shared/academia-honor";
import { LoQueFaltaPara, MiPuesto } from "./piezas";

const cuantas = (n: number) => (n === 1 ? "1 práctica" : `${n} prácticas`);

export function PortadaHonor({ general, practicas, enPracticas, verPracticas, mostrarme }: {
  general: CuadroHonor;
  practicas?: CuadroPracticas;
  /** Está mirando la clasificación de las prácticas. */
  enPracticas: boolean;
  verPracticas: () => void;
  mostrarme: () => void;
}) {
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  const yo = general.yo;
  const p = enPracticas ? practicas?.yo : null;
  const cambio = yo?.cambio;
  const [hola] = useState(() =>
    yo?.visible && yo.puesto === 1 ? ["¡Vas en el primer lugar!"] : typeof cambio === "number" && cambio > 0 ? [cambio === 1 ? "¡Subiste un puesto esta semana!" : `¡Subiste ${cambio} puestos esta semana!`] : DICHOS_HONOR.hola,
  );
  const puesto = !yo?.visible ? null : enPracticas ? (p && p.practicas > 0 ? p.puesto : null) : yo.puesto;
  const de = enPracticas ? practicas?.total ?? 0 : general.total;
  const sigue = enPracticas ? p?.sigue : yo?.sigue;
  const puntos = enPracticas ? p?.puntos ?? 0 : yo?.puntos ?? 0;

  return (
    <header className="sa-hero ho-hero" data-nivel={Math.min(5, Math.max(1, yo?.nivel ?? 5))}>
      <EscenaSalon companero={conCompanero ? companero : null} hola={hola} consejos={DICHOS_HONOR.consejos} alto={132} testid="escena-honor" />
      <div className="ho-yo" data-testid={enPracticas ? "practicas-yo" : "honor-yo"}>
        {puesto ? <MiPuesto key={enPracticas ? "p" : "m"} puesto={puesto} de={de} /> : <span className="ho-puesto" aria-hidden>{yo && !yo.visible ? <EyeOff /> : <Trophy />}</span>}
        <div className="flex-1 min-w-0">
          <h1 tabIndex={-1}>Cuadro de honor</h1>
          {!yo ? (
            <p>{general.total === 1 ? "1 estudiante con materias aprobadas" : `${general.total} estudiantes con materias aprobadas`}</p>
          ) : !yo.visible ? (
            <p>Estás oculto: los demás no te ven en el cuadro.</p>
          ) : enPracticas ? (
            !practicas ? <p>Cargando…</p> : p && p.practicas > 0 ? (
              <>
                <p>{`${p.puntos} puntos · ${p.estrellas} estrellas · ${cuantas(p.practicas)}`}</p>
                {(p.tutor ?? 0) > 0 && (
                  <p data-testid="practicas-yo-tutor">{p.tutor === 1 ? "1 de tus puntos es del repaso con tu tutor." : `${p.tutor} de tus puntos son del repaso con tu tutor.`}</p>
                )}
              </>
            ) : (
              <p>Todavía no hiciste ninguna práctica: la de cada lección se abre al terminarla.</p>
            )
          ) : yo.puesto ? (
            <>
              <p>{yo.puestoNivel ? `${yo.puntos} puntos de honor · puesto ${yo.puestoNivel} en el Nivel ${yo.nivel}` : `${yo.puntos} puntos de honor`}</p>
              {cambio === "nuevo" ? (
                <span className="ho-sube"><Sparkles aria-hidden /> <span>Entraste esta semana</span></span>
              ) : typeof cambio === "number" && cambio > 0 ? (
                <span className="ho-sube"><ArrowUp aria-hidden /> <span>{cambio === 1 ? "Subiste 1 puesto esta semana" : `Subiste ${cambio} puestos esta semana`}</span></span>
              ) : null}
            </>
          ) : (
            <p>Aprueba tu primera materia para entrar a esta clasificación.</p>
          )}
        </div>
      </div>
      {yo && (
        <div className="ho-meta">
          {!yo.visible ? (
            <p>Cuando quieras, vuelve a mostrarte.</p>
          ) : puesto && sigue ? (
            <LoQueFaltaPara sigue={sigue} puntos={puntos} />
          ) : puesto ? (
            <p>Vas en el primer lugar. ¡Sigue así!</p>
          ) : (
            <p>{enPracticas ? "Cada práctica suma su mejor nota." : "En «Prácticas» ya apareces con tus puntos."}</p>
          )}
          <div className="ho-meta-pie">
            {!yo.visible ? (
              <button type="button" className="sa-boton" data-tono="oro" onClick={mostrarme} data-testid="honor-mostrarme"><span>Mostrarme en el cuadro</span></button>
            ) : enPracticas ? (
              <>
                <Link href="/academia/practicar" className="sa-boton" data-tono="oro" data-testid="honor-ir"><span>Ir a practicar</span></Link>
                {p && p.practicas > 0 && <Link href="/academia/tutor" className="sa-boton" data-tono="vidrio" data-testid="practicas-yo-a-tutor"><span>Repasar con mi tutor</span></Link>}
              </>
            ) : (
              <>
                <Link href="/academia/salon" className="sa-boton" data-tono="oro" data-testid="honor-ir"><span>Ir a mi materia</span></Link>
                {!yo.puesto && <button type="button" className="sa-boton" data-tono="vidrio" onClick={verPracticas}><span>Ver las prácticas</span></button>}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
