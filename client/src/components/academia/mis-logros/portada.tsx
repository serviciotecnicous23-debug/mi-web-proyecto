// La portada de «Mis logros»: su personaje, cuántos logros tiene, su nivel de fuego y su vitrina (lo que los demás ven
// junto a su nombre en el cuadro de honor).
import { Link } from "wouter";
import { Plus } from "lucide-react";
import { MedallaLogro } from "@/components/academia/logros";
import { Personaje2D } from "@/components/academia/personaje2d";
import { aspectoInicial } from "@shared/academia-personaje";
import { NIVELES_FUEGO, nivelDe } from "@shared/practicas";
import { TOTAL_LOGROS, nombreLogro, type RespuestaLogros } from "@shared/academia-logros";

const ancho = (pct: number) => ({ width: `${Math.round(100 * Math.max(0, Math.min(1, pct)))}%` });

export function PortadaLogros({ r, nivel, hayParaElegir, elegir, abrir }: {
  r: RespuestaLogros;
  /** El nivel del alumno en la academia (da el color). */
  nivel: number;
  hayParaElegir: boolean;
  elegir: () => void;
  abrir: (id: string) => void;
}) {
  const f = nivelDe(r.fuego.puntos);
  const sigue = f.hasta != null ? NIVELES_FUEGO[f.n] : null;
  return (
    <header className="sa-hero lo-hero" data-nivel={nivel} data-testid="logros-heroe">
      <div className="lo-yo">
        <div className="lo-figura">
          {r.aspecto ? (
            <Personaje2D aspecto={r.aspecto} alto={190} llenar vivo sinFondo etiqueta="Tu personaje de estudio" />
          ) : (
            // (cada dibujo es un cuadro con la figura en el centro: se recorta para que los dos quepan juntos)
            (["h", "m"] as const).map((b) => (
              <span key={b} className="lo-mitad">
                <Personaje2D aspecto={aspectoInicial(b)} alto={150} ancho={150} sinFondo etiqueta={b === "h" ? "Personaje de hombre" : "Personaje de mujer"} />
              </span>
            ))
          )}
        </div>
        <div className="lo-dice">
          <h1 tabIndex={-1}>Mis logros</h1>
          <p className="lo-total"><b data-testid="logros-total">{r.total}</b> <span>{`de ${TOTAL_LOGROS}`}</span></p>
          <span className="lo-barra" aria-hidden><i style={ancho(r.total / TOTAL_LOGROS)} /></span>
          <div className="lo-fuego">
            <MedallaLogro id="fuego" rango={f.n} tam={38} />
            <span>
              <strong>{f.nombre}</strong>
              {sigue && <span className="lo-barra" aria-hidden><i style={ancho(f.pct)} /></span>}
              <small>{sigue ? `Faltan ${sigue.desde - r.fuego.puntos} puntos para ${sigue.nombre}` : "Tu nivel de fuego más alto"}</small>
            </span>
          </div>
          <Link href="/academia/personaje" className="sa-boton" data-tono="oro" data-testid="ir-vestidor">
            <span>{r.aspecto ? "Mi personaje" : "Crear mi personaje"}</span>
          </Link>
        </div>
      </div>
      <section className="lo-vitrina" data-testid="vitrina" aria-labelledby="logros-vitrina">
        <div className="lo-vitrina-dice">
          <div className="min-w-0">
            <h2 id="logros-vitrina">Mi vitrina</h2>
            <p>Lo que todos ven en el cuadro de honor</p>
          </div>
          {hayParaElegir && r.vitrina.length > 0 && <button type="button" onClick={elegir} data-testid="vitrina-cambiar">Cambiar</button>}
        </div>
        <div className="lo-estante">
          {[0, 1, 2].map((k) => {
            const v = r.vitrina[k];
            return v ? (
              <button key={k} type="button" className="lo-puesto" onClick={() => abrir(v.id)}>
                <MedallaLogro id={v.id} rango={v.rango} tam={50} />
                <span>{nombreLogro(v.id, v.rango)}</span>
              </button>
            ) : (
              <button key={k} type="button" className="lo-puesto" data-libre onClick={elegir} disabled={!hayParaElegir} data-testid={k === r.vitrina.length ? "vitrina-elegir" : undefined}>
                {hayParaElegir ? <><Plus aria-hidden /><span>Elegir</span></> : <span>Gana tu primer logro</span>}
              </button>
            );
          })}
        </div>
      </section>
    </header>
  );
}
