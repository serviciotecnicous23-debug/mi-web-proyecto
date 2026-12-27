/**
 * La puerta de cada mesa 3D. Si el aparato no puede dibujar en 3D (o algo falla), se juega igual en la mesa plana de siempre.
 */
import { Component, Suspense, lazy, type ComponentType, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { VistaAjedrez } from "@shared/mesa/ajedrez";
import type { JugadaDomino, VistaDomino } from "@shared/mesa/domino";
import type { PantallaMesaProps } from "../templo/mesa";
import { hay3D } from "./escena";

class Seguro extends Component<{ plana: ReactNode; children: ReactNode }, { mal: boolean }> {
  state = { mal: false };
  static getDerivedStateFromError = () => ({ mal: true });
  render() {
    return this.state.mal ? this.props.plana : this.props.children;
  }
}
function conPlana<P extends object>(Tres: ComponentType<P>, Plana: ComponentType<P>) {
  return function Mesa(props: P) {
    const espera = <p className="flex min-h-[220px] items-center justify-center gap-2"><Loader2 className="animate-spin" aria-hidden="true" /> Poniendo la mesa…</p>;
    const plana = <Suspense fallback={espera}><Plana {...props} /></Suspense>;
    return hay3D() ? <Seguro plana={plana}><Suspense fallback={espera}><Tres {...props} /></Suspense></Seguro> : plana;
  };
}

export const AjedrezMesa = conPlana<PantallaMesaProps<VistaAjedrez, string>>(
  lazy(() => import("./Ajedrez3D").then((m) => ({ default: m.Ajedrez3D }))),
  lazy(() => import("../templo/mesa/Ajedrez").then((m) => ({ default: m.AjedrezPantalla }))),
);
export const DominoMesa = conPlana<PantallaMesaProps<VistaDomino, JugadaDomino>>(
  lazy(() => import("./Domino3D").then((m) => ({ default: m.Domino3D }))),
  lazy(() => import("../templo/mesa/Domino").then((m) => ({ default: m.DominoPantalla }))),
);
