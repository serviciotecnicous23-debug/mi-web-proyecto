// El recorrido de quien llega a la academia (24-dic-2026, pedido de Luis: «que luego que se registren lo próximo que vean
// sea el paso a paso para inscribirse… que sea fácil»): los mismos cuatro pasos en la página de registro y en la de
// inscripción, para que se vea dónde va y cuánto falta. No importa nada de la academia: el registro también lo usa.
import { Check } from "lucide-react";
import "./recorrido.css";

const TRAMOS = ["Tu cuenta", "Tus datos", "Confirmar", "Tu materia"];

export function Recorrido({ actual }: { actual: 0 | 1 | 2 | 3 }) {
  return (
    <ol className="recorrido" aria-label="Pasos para empezar en la academia" data-testid="recorrido" data-actual={actual}>
      {TRAMOS.map((t, i) => (
        <li key={t} data-estado={i < actual ? "hecho" : i === actual ? "aqui" : "falta"} aria-current={i === actual ? "step" : undefined}>
          <span className="recorrido__n" aria-hidden>{i < actual ? <Check /> : i + 1}</span>
          <span className="recorrido__t">{t}</span>
          {i < actual && <span className="sr-only">Hecho</span>}
        </li>
      ))}
    </ol>
  );
}
