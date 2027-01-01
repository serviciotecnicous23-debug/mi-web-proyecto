/**
 * La puerta de cada mesa 3D. Si el aparato no puede dibujar en 3D (o algo falla), se juega igual en la mesa plana de siempre.
 */
import { Component, Suspense, lazy, type ComponentType, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { VistaAjedrez } from "@shared/mesa/ajedrez";
import type { DamasChinasVista, JugadaDamasChinas } from "@shared/mesa/damas-chinas";
import type { JugadaDomino, VistaDomino } from "@shared/mesa/domino";
import type { EscalerasVista, JugadaEscaleras } from "@shared/mesa/escaleras";
import type { JugadaParchis, VistaParchis } from "@shared/mesa/parchis";
import type { VistaDamas } from "@shared/mesa/damas";
import type { VistaCuatro } from "@shared/mesa/cuatro-en-raya";
import type { VistaTres } from "@shared/mesa/tres-en-raya";
import type { JugadaMemoria, MemoriaVista } from "@shared/mesa/memoria";
import type { GeneralaVista, JugadaGenerala } from "@shared/mesa/generala";
import type { JugadaBg, VistaBg } from "@shared/mesa/backgammon";
import type { VistaGo } from "@shared/mesa/go";
import type { JugadaJubileo, VistaJubileo } from "@shared/mesa/jubileo";
import type { VistaCalzadas } from "@shared/mesa/calzadas";
import type { VistaMancala } from "@shared/mesa/mancala";
import type { VistaReversi } from "@shared/mesa/reversi";
import type { VistaCarrera } from "./carrera-mesa";
import type { PantallaMesaProps } from "../templo/mesa";
import type { PropsMesa } from "../templo/mesa/vida";
import { hay3D } from "./escena";

class Seguro extends Component<{ plana: ReactNode; children: ReactNode }, { mal: boolean }> {
  state = { mal: false };
  static getDerivedStateFromError = () => ({ mal: true });
  render() {
    return this.state.mal ? this.props.plana : this.props.children;
  }
}
/** Los juegos nuevos no tienen mesa plana. */
const Sin3D = () => <p className="flex min-h-[220px] items-center justify-center px-6 text-center">Este aparato no puede mostrar la mesa en 3D. Prueba con otro navegador o con otro teléfono.</p>;

function conPlana<P extends object>(Tres: ComponentType<P>, Plana: ComponentType<P> = Sin3D) {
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
export const ParchisMesa = conPlana<PantallaMesaProps<VistaParchis, JugadaParchis>>(
  lazy(() => import("./Carrera3D").then((m) => ({ default: m.Parchis3D }))),
  lazy(() => import("../templo/mesa/Parchis").then((m) => ({ default: m.ParchisPantalla }))),
);
export const LudoMesa = conPlana<PantallaMesaProps<VistaCarrera, JugadaParchis>>(lazy(() => import("./Carrera3D").then((m) => ({ default: m.Ludo3D }))));
export const ReversiMesa = conPlana<PantallaMesaProps<VistaReversi, number>>(lazy(() => import("./Maderas3D").then((m) => ({ default: m.Reversi3D }))));
export const GoMesa = conPlana<PantallaMesaProps<VistaGo, number>>(lazy(() => import("./Maderas3D").then((m) => ({ default: m.Go3D }))));
export const MancalaMesa = conPlana<PantallaMesaProps<VistaMancala, number>>(lazy(() => import("./Maderas3D").then((m) => ({ default: m.Mancala3D }))));
export const BackgammonMesa = conPlana<PantallaMesaProps<VistaBg, JugadaBg>>(lazy(() => import("./Backgammon3D").then((m) => ({ default: m.Backgammon3D }))));
export const JubileoMesa = conPlana<PantallaMesaProps<VistaJubileo, JugadaJubileo>>(lazy(() => import("./Jubileo3D").then((m) => ({ default: m.Jubileo3D }))));
// «Restaurador de calzadas» todavía se juega solo en la plana: su mesa 3D entra en el primer lugar
const CalzadasPlana = lazy(() => import("./CalzadasPlana").then((m) => ({ default: m.CalzadasPlana })));
export const CalzadasMesa = conPlana<PantallaMesaProps<VistaCalzadas, string>>(CalzadasPlana, CalzadasPlana);
export const DamasMesa = conPlana<PantallaMesaProps<VistaDamas, number[]>>(
  lazy(() => import("./Fichas3D").then((m) => ({ default: m.Damas3D }))),
  lazy(() => import("../templo/mesa/Damas").then((m) => ({ default: m.DamasPantalla }))),
);
export const CuatroMesa = conPlana<PantallaMesaProps<VistaCuatro, number>>(
  lazy(() => import("./Fichas3D").then((m) => ({ default: m.Cuatro3D }))),
  lazy(() => import("../templo/mesa/CuatroEnRaya").then((m) => ({ default: m.CuatroEnRayaPantalla }))),
);
export const TresMesa = conPlana<PantallaMesaProps<VistaTres, number>>(
  lazy(() => import("./Fichas3D").then((m) => ({ default: m.Tres3D }))),
  lazy(() => import("../templo/mesa/TresEnRaya").then((m) => ({ default: m.TresEnRayaPantalla }))),
);
export const DamasChinasMesa = conPlana<PropsMesa<DamasChinasVista, JugadaDamasChinas>>(
  lazy(() => import("./DamasChinas3D").then((m) => ({ default: m.DamasChinas3D }))),
  lazy(() => import("../templo/mesa/DamasChinasUI").then((m) => ({ default: m.DamasChinasUI }))),
);
export const EscalerasMesa = conPlana<PropsMesa<EscalerasVista, JugadaEscaleras>>(
  lazy(() => import("./Escaleras3D").then((m) => ({ default: m.Escaleras3D }))),
  lazy(() => import("../templo/mesa/EscalerasUI").then((m) => ({ default: m.EscalerasUI }))),
);
export const GeneralaMesa = conPlana<PropsMesa<GeneralaVista, JugadaGenerala>>(
  lazy(() => import("./Generala3D").then((m) => ({ default: m.Generala3D }))),
  lazy(() => import("../templo/mesa/GeneralaUI").then((m) => ({ default: m.GeneralaUI }))),
);
export const MemoriaMesa = conPlana<PropsMesa<MemoriaVista, JugadaMemoria>>(
  lazy(() => import("./Memoria3D").then((m) => ({ default: m.Memoria3D }))),
  lazy(() => import("../templo/mesa/MemoriaUI").then((m) => ({ default: m.MemoriaUI }))),
);
