/** La mesa abierta: llena la pantalla con el tablero de cada juego, contra la computadora, en este teléfono o en línea. */
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { MESAS } from "@shared/mesa/index";
import type { MesaVista } from "@shared/mesa";
import { BotonSonido } from "@/games/templo/mesa/vida";
import { CON_RELOJ, DE_TURNOS, EN_3D } from "./pantallas";

type Asientos = MesaVista["asientos"];
type PropsDeMesa = {
  id: string; vista: unknown; en: number; jugadas: unknown[]; silla: number | null; juegan: number[]; asientos: Asientos; ultima: MesaVista["ultima"];
  jugar: (j: unknown) => Promise<string | null>; apura?: () => void; salir: () => void; termino?: boolean; restante?: number | null;
  /** En línea: los botones para hablar con los demás. */
  charla?: ReactNode; children?: ReactNode;
};
export function Mesa({ id, vista, en, jugadas, silla, juegan, asientos, ultima, jugar, apura, salir, termino, restante, charla, children }: PropsDeMesa) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);
  async function mandar(j: unknown) {
    const no = await jugar(j);
    setAviso(no);
    return no ? { ok: false, message: no } : { ok: true };
  }
  async function porTurno(j: unknown) {
    if (ocupado) return;
    setOcupado(true);
    await mandar(j);
    setOcupado(false);
  }
  // la mesa llena la pantalla: la página de atrás no se mueve
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);
  const Turnos = DE_TURNOS[id];
  const Reloj = CON_RELOJ[id];
  const meToca = silla !== null && juegan.includes(silla);
  return createPortal(
    <div className="jm-mesa" data-juego={id} data-tres={EN_3D.has(id) || undefined} data-testid="mesa-abierta">
      <header>
        <button type="button" onClick={salir} aria-label="Salir de la mesa"><ArrowLeft aria-hidden="true" /></button>
        <h1>{MESAS[id].nombre}</h1>
        {restante != null && <Cuenta ms={restante} en={en} />}
        {charla}
        {(id in DE_TURNOS || EN_3D.has(id)) && <BotonSonido />}
      </header>
      <div className="jm-tablero dark">
        <Suspense fallback={<p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Poniendo la mesa…</p>}>
          {Turnos ? (
            <Turnos vista={vista} jugadas={jugadas} miAsiento={silla} juegan={juegan} asientos={asientos} ultima={ultima} jugar={(j) => void porTurno(j)} apura={apura} ocupado={ocupado || !meToca || !!termino} />
          ) : Reloj ? (
            <Reloj vista={vista} nombres={asientos.map((a) => a.nombre)} bots={asientos.map((a) => !!a.bot)} jugar={mandar} recibidaEn={en} />
          ) : null}
        </Suspense>
      </div>
      {aviso && <p className="jm-aviso" role="status">{aviso}</p>}
      {children}
    </div>,
    document.body,
  );
}

function Cuenta({ ms, en }: { ms: number; en: number }) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.ceil((ms - (ahora - en)) / 1000));
  return <span className="jm-reloj" data-poco={s < 8 || undefined}>{s} s</span>;
}
