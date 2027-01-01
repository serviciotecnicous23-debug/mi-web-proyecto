/**
 * La tarjeta que baja desde arriba cuando alguien te llama, te reta o te invita, en la ciudad y en los juegos de afuera:
 * la pintura de lo que pasa, la cara de quien lo pide y cuánto queda. Y la invitación a jugar en una sala.
 */
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { INVITACION_SALA_S, JUEGOS } from "@shared/juegos-grupo";
import { MESAS } from "@shared/mesa/index";
import { VIVOS, esVivo, portadaDeVivo } from "@shared/vivo";
import { portadaMesa } from "../mesa/portadas";
import { CaraSabio, Reloj } from "./sabio-comun";
import { juegosRed, useJuegos, type InvitacionEntranteSala } from "./juegos-red";

export function Llega({ pintura, sobre, de, camino, texto, restan, total, testid, relojId, aria, children }: {
  /** La dirección de la pintura. */
  pintura: string;
  sobre: string;
  de: string;
  camino: ComponentProps<typeof CaraSabio>["camino"];
  texto: ReactNode;
  restan: number;
  total: number;
  testid: string;
  relojId?: string;
  aria: string;
  children: ReactNode;
}) {
  return (
    <div className="sb-llega" data-testid={testid} role="dialog" aria-label={aria}>
      <header>
        <span className="sb-quien"><img src={pintura} alt="" width={74} height={74} /><CaraSabio nombre={de} camino={camino} tam={38} /></span>
        <div><small>{sobre}</small><p>{texto}</p></div>
        <div data-testid={relojId}><Reloj restan={restan} total={total} /></div>
      </header>
      {children}
    </div>
  );
}

/** Una invitación a jugar en una sala. `entrar` devuelve por qué no se pudo (o nada si entró). */
export function InvitaSala({ entrar, suena }: { entrar: (i: InvitacionEntranteSala) => Promise<string | null> | null; suena?: () => void }) {
  const { invitacion: i } = useJuegos();
  const [restan, setRestan] = useState(INVITACION_SALA_S);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!i) return;
    setError(null);
    setOcupado(false);
    suena?.();
    const paso = () => {
      setRestan(Math.max(0, Math.ceil((i.hasta - Date.now()) / 1000)));
      if (Date.now() > i.hasta) juegosRed.cerrarInvitacion();
    };
    const t = setInterval(paso, 500);
    paso();
    return () => clearInterval(t);
    // (`suena` solo hace falta al llegar)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  if (!i) return null;
  const mesa = i.juego === "mesa" && i.mesa && MESAS[i.mesa] ? i.mesa : null;
  const vivo = i.juego === "vivo" && esVivo(i.mesa) ? i.mesa : null;
  const juego = mesa ? MESAS[mesa].nombre : vivo ? VIVOS[vivo].nombre : JUEGOS[i.juego].nombre;
  async function unirme() {
    setOcupado(true);
    const no = await entrar(i!);
    setOcupado(false);
    if (no) setError(no);
    else juegosRed.cerrarInvitacion();
  }
  return (
    <Llega
      pintura={`/arte-juegos/v1/${mesa ? portadaMesa(mesa) : vivo ? portadaDeVivo(vivo) : "patio"}.webp`}
      sobre={juego}
      de={i.de}
      camino={i.camino}
      texto={<><b translate="no">{i.de}</b> te invita a jugar. Te espera en su sala.</>}
      restan={restan}
      total={INVITACION_SALA_S}
      testid="sala-invita"
      aria={`${i.de} te invita a jugar`}
    >
      {error && <p className="sb-caja sb-nota" role="alert"><b>{error}</b></p>}
      <div className="sb-par">
        <button type="button" className="sb-boton" disabled={ocupado} onClick={() => void unirme()} data-testid="sala-invita-si">{ocupado ? <Loader2 className="animate-spin" aria-label="Entrando" /> : "Entrar a la sala"}</button>
        <button type="button" className="sb-boton suave" onClick={() => juegosRed.cerrarInvitacion()} data-testid="sala-invita-no">Ahora no</button>
      </div>
    </Llega>
  );
}
