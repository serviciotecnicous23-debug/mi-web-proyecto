// El compromiso al inscribirse: el código de honor a la vista, el reglamento entero en su ventana (con el botón de
// aceptarlo al final) y las dos casillas.
import { useState } from "react";
import { Check, ChevronRight, ScrollText, ShieldCheck } from "lucide-react";
import { CODIGO_HONOR, REGLAMENTO } from "@shared/academia-reglamento";
import { Ventana } from "@/components/academia/salon/ventana";

function Acepto({ si, cambiar, falta, texto, testId }: { si: boolean; cambiar: (v: boolean) => void; falta: boolean; texto: string; testId: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={si} aria-invalid={falta && !si} data-falta={(falta && !si) || undefined} onClick={() => cambiar(!si)} data-testid={testId}>
      <i aria-hidden><Check /></i> <span>{texto}</span>
    </button>
  );
}

export function Compromisos({ reglamento, honor, setReglamento, setHonor, falta }: {
  reglamento: boolean; honor: boolean; setReglamento: (v: boolean) => void; setHonor: (v: boolean) => void; falta: boolean;
}) {
  const [leyendo, setLeyendo] = useState(false);
  return (
    <section className="sa-tarjeta fi-compromiso" data-testid="inscripcion-reglamento">
      <h2><ShieldCheck aria-hidden /> <span>Tu compromiso</span></h2>
      <blockquote>{CODIGO_HONOR}</blockquote>
      <button type="button" className="fi-leer" onClick={() => setLeyendo(true)} data-testid="inscripcion-leer-reglamento">
        <ScrollText aria-hidden /> <span>Leer el reglamento académico</span> <ChevronRight aria-hidden />
      </button>
      <div className="fi-aceptos">
        <Acepto si={reglamento} cambiar={setReglamento} falta={falta} texto="Leí y acepto el reglamento académico." testId="inscripcion-acepto-reglamento" />
        <Acepto si={honor} cambiar={setHonor} falta={falta} texto="Hago mío el código de honor." testId="inscripcion-acepto-honor" />
      </div>
      {falta && <p className="fi-error" role="alert" data-testid="inscripcion-falta-aceptar">Marca las dos casillas para confirmar tu inscripción.</p>}
      {leyendo && (
        <Ventana
          titulo={REGLAMENTO.titulo}
          testId="ventana-reglamento"
          ancha
          alCerrar={() => setLeyendo(false)}
          pie={(v) => (
            <button type="button" className="sa-boton" onClick={() => { setReglamento(true); v.cerrar(); }} data-testid="ventana-aceptar-reglamento">
              <Check aria-hidden /> <span>Acepto el reglamento</span>
            </button>
          )}
        >
          {() => (
            <div className="fi-reglamento">
              <p>{REGLAMENTO.intro}</p>
              {REGLAMENTO.secciones.map((sec) => (
                <section key={sec.titulo}>
                  <h3>{sec.titulo}</h3>
                  <ul>{sec.puntos.map((p) => <li key={p}>{p}</li>)}</ul>
                </section>
              ))}
            </div>
          )}
        </Ventana>
      )}
    </section>
  );
}
