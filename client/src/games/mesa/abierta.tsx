/** La mesa abierta: llena la pantalla con el tablero de cada juego, contra la computadora, en este teléfono o en línea. */
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { MESAS } from "@shared/mesa/index";
import type { MesaVista } from "@shared/mesa";
import { BotonSonido } from "@/games/templo/mesa/vida";
import { CON_RELOJ, DE_TURNOS, EN_3D } from "./pantallas";
import { SeEspera, enReloj, leQuedan, useAvisosDeMesa } from "./tiempo";

type Asientos = MesaVista["asientos"];
type PropsDeMesa = {
  id: string; vista: unknown; en: number; jugadas: unknown[]; silla: number | null; juegan: number[]; asientos: Asientos; ultima: MesaVista["ultima"];
  jugar: (j: unknown) => Promise<string | null>; apura?: () => void; salir: () => void; termino?: boolean;
  /** En línea: la partida como la manda la sala, para el reloj y a quién se espera. */
  enLinea?: MesaVista;
  /** En línea: los botones para hablar con los demás. */
  charla?: ReactNode; children?: ReactNode;
};
export function Mesa({ id, vista, en, jugadas, silla, juegan, asientos, ultima, jugar, apura, salir, termino, enLinea, charla, children }: PropsDeMesa) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), Math.max(3500, aviso.length * 90));
    return () => clearTimeout(t);
  }, [aviso]);
  useAvisosDeMesa(enLinea, setAviso);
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
        {enLinea && !MESAS[id].relojPropio && enLinea.relojMs !== null && <Cuenta m={enLinea} en={en} />}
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
      {aviso ? <p className="jm-aviso" role="status">{aviso}</p> : enLinea?.falta && <SeEspera falta={enLinea.falta} className="jm-aviso" />}
      {children}
    </div>,
    document.body,
  );
}

function Cuenta({ m, en }: { m: MesaVista; en: number }) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const s = leQuedan(m, Math.max(0, ahora - en)) ?? 0;
  return <span className="jm-reloj" data-poco={s <= 10 || undefined} data-testid="mesa-reloj">{enReloj(s)}</span>;
}
