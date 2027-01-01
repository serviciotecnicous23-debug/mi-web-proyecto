/**
 * Jugar en línea desde afuera: crear una sala, entrar con el código o el enlace (/juegos/mesa/sala/CODIGO) y volver a la que ya
 * se tenía. Son las mismas salas del patio (server/juegos-grupo.ts): las de mesa, las de «Todos a la vez» y las de preguntas.
 */
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { Loader2, Plus } from "lucide-react";
import { MESAS } from "@shared/mesa/index";
import type { SalaVista } from "@shared/juegos-grupo";
import { esPreguntas, type JuegoPreguntas } from "@shared/preguntas-local";
import { esVivo } from "@shared/vivo";
import { CATALOGO } from "@/games/catalogo";
import { juegosRed, useJuegos } from "@/games/templo/juegos-red";
import { vozRed } from "@/games/voz/voz-red";
import { useConexionMesa, usePuerta } from "./conexion";
import { PuertaCerrada } from "./puerta";
import { sinPrisa } from "./tiempo";

const Sala = lazy(() => import("./sala"));

/** Lo que se juega en una sala: uno de mesa, uno en el que juegan todos a la vez (shared/vivo.ts) o uno de preguntas. */
export type Que = { juego: "mesa" | "vivo" | JuegoPreguntas; mesa?: string };
export const loDe = (s: SalaVista | null): Que | null =>
  !s ? null : esPreguntas(s.juego) ? { juego: s.juego } : (s.juego === "mesa" && s.mesa && MESAS[s.mesa]) || (s.juego === "vivo" && esVivo(s.mesa)) ? { juego: s.juego, mesa: s.mesa! } : null;
const paginaDe = (q: Que | null) => (q?.juego === "quien" ? "/juegos/biblia/soy" : (CATALOGO.find((x) => x.id === (q?.mesa ?? q?.juego))?.ir ?? "/juegos"));

const SALA = "juegos:sala";
function leeSala(codigo: string): Que | null {
  try {
    const x = JSON.parse(sessionStorage.getItem(SALA) || "null");
    return x?.codigo === codigo ? x.que : null;
  } catch {
    return null;
  }
}
const guardaSala = (codigo: string, que: Que | null) => {
  try {
    sessionStorage.setItem(SALA, JSON.stringify({ codigo, que }));
  } catch {
    /* sin espacio: solo se pierde el botón de abrir otra */
  }
};

/** `ya`: viene de «Jugar con otros», así que la sala se abre sola. */
export function EnLinea({ que, codigo, ya }: { que?: Que; codigo?: string; ya?: boolean }) {
  const [, ir] = useLocation();
  const [puerta, mirar] = usePuerta();
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const red = useConexionMesa(puerta === "lista");
  const { sala, at, aviso: cerrada } = useJuegos();
  const intento = useRef(false), yendo = useRef(false), /** Lo que se jugaba en esta sala cuando estuve en ella, por si se cierra (o se vuelve a cargar la página). */ tuvo = useRef<Que | null>(codigo ? leeSala(codigo) : null), estuve = useRef(false);
  const aqui = sala && sala.codigo === codigo ? loDe(sala) : null;
  if (aqui) (tuvo.current = aqui), (estuve.current = true);
  const [juegoAqui, mesaAqui] = [aqui?.juego, aqui?.mesa];
  useEffect(() => {
    if (codigo && juegoAqui) guardaSala(codigo, { juego: juegoAqui, mesa: mesaAqui });
  }, [codigo, juegoAqui, mesaAqui]);
  useEffect(() => {
    if (red !== "conectado" || !codigo || sala || intento.current) return;
    intento.current = true;
    // (si ya estaba en otra, se le pregunta abajo)
    void juegosRed.accion("/sala/unirme", { codigo }).then((r) => !r.ok && !juegosRed.get().sala && setAviso(r.message));
  }, [red, codigo, sala]);
  async function crear(q: Que) {
    setOcupado(true);
    setAviso(null);
    const r = await juegosRed.accion("/sala", q);
    setOcupado(false);
    const s = juegosRed.get().sala;
    if (s) ir(`/juegos/mesa/sala/${s.codigo}`, { replace: !!codigo || ya });
    else setAviso(r.message);
  }
  useEffect(() => {
    if (!ya || !que || red !== "conectado" || intento.current) return;
    intento.current = true;
    void juegosRed.cargar().then((s) => void (!s && crear(que)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ya, red]);
  const dejar = async () => {
    yendo.current = true;
    const q = tuvo.current;
    if (codigo) guardaSala(codigo, null);
    await juegosRed.accion("/sala/salir");
    ir(paginaDe(q));
  };
  /** Sin tiempo: sale de la mesa sin dejar la partida, que lo espera. */
  const luego = () => {
    vozRed.sale();
    ir("/juegos");
  };
  /** Ya tenía una sala: la abro con este juego (si es mía), o la dejo para entrar a la del enlace (o para abrir otra, si era una partida sin tiempo). Si no se puede, sigo en la que tenía. */
  async function pasar() {
    if (!sala) return;
    setOcupado(true);
    setAviso(null);
    intento.current = true;
    const r = codigo ? await juegosRed.accion("/sala/unirme", { codigo, deja: true }) : sala.estado === "jugando" ? await juegosRed.accion("/sala", { ...que, deja: true }) : await juegosRed.accion("/sala/juego", que);
    setOcupado(false);
    const mia = juegosRed.get().sala;
    if (!r.ok) setAviso(r.message);
    else if (!codigo && mia) ir(`/juegos/mesa/sala/${mia.codigo}`, { replace: ya });
  }
  if (yendo.current) return null;
  if (puerta !== "mirando" && puerta !== "lista")
    return <PuertaCerrada puerta={puerta} seguir={mirar} entrar="Para jugar en línea necesitas tu cuenta del ministerio. Contra la computadora y en el mismo teléfono puedes jugar sin ella." revision="Podrás jugar en línea cuando la Administración la apruebe. Mientras tanto, juega contra la computadora." />;
  if (sala && sala.codigo === codigo) return <Suspense fallback={<p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Entrando a la sala…</p>}><Sala sala={sala} en={at} red={red} salir={() => void dejar()} luego={luego} /></Suspense>;
  if (sala) {
    const espera = sinPrisa(sala);
    const puede = codigo || espera || (sala.soyAnfitrion && sala.estado !== "jugando");
    const mia = `/juegos/mesa/sala/${sala.codigo}`;
    if (espera)
      return (
        <div className="jm-puerta" data-testid="mesa-me-espera">
          <h2>Tienes una partida que te espera</h2>
          <p>Si la dejas, la computadora sigue en tu lugar.</p>
          {aviso && <p role="alert">{aviso}</p>}
          <Link className="jg-jugar jm-ya" href={mia} data-testid="mesa-volver-sala">Seguir mi partida</Link>
          <button type="button" disabled={ocupado || red !== "conectado"} onClick={() => void pasar()} data-testid="mesa-pasar">{codigo ? "Dejarla y entrar a la otra sala" : "Dejarla y abrir otra sala"}</button>
        </div>
      );
    return (
      <div className="jm-puerta">
        <h2>Ya estás en una sala</h2>
        {aviso && <p role="alert">{aviso}</p>}
        {puede && <button type="button" className="jg-jugar jm-ya" disabled={ocupado} onClick={() => void pasar()} data-testid="mesa-pasar">{codigo ? "Entrar a la sala nueva" : "Jugar esto en mi sala"}</button>}
        <Link className={puede ? "jm-otra" : "jg-jugar jm-ya"} href={mia} data-testid="mesa-volver-sala">Volver a mi sala</Link>
      </div>
    );
  }
  // estaba en la sala y ya no está: la cerraron, me sacaron o el servidor se reinició
  const cerro = estuve.current || aviso ? tuvo.current : null, no = cerro ? cerrada : aviso ?? cerrada;
  return (
    <div className="jm-puerta" data-testid="mesa-puerta">
      {cerro ? <h2>La sala se cerró</h2> : codigo ? <h2>{no ? "No pudimos entrar a la sala" : "Entrando a la sala…"}</h2> : ya ? <h2>{no ? "No pudimos abrir la sala" : "Abriendo la sala…"}</h2> : <><h2>Abre una sala</h2><p>Te damos un código y un enlace para invitar. Si falta alguien, se sienta la computadora.</p></>}
      {no && <p role="alert">{no}</p>}
      {red === "sin-red" && <p role="status">Buscando la conexión con la sala…</p>}
      {cerro ? <button type="button" className="jg-jugar jm-ya" disabled={red !== "conectado" || ocupado} onClick={() => void crear(cerro)} data-testid="mesa-otra-sala"><Plus aria-hidden="true" /> Abrir otra sala</button>
        : que && (!ya || no) && <button type="button" className="jg-jugar jm-ya" disabled={red !== "conectado" || ocupado} onClick={() => void crear(que)} data-testid="mesa-crear"><Plus aria-hidden="true" /> {ya ? "Intentar otra vez" : "Crear la sala"}</button>}
      {(codigo || ya) && <Link className={cerro || (ya && no) ? "jm-otra" : "jg-jugar"} href={ya ? paginaDe(que!) : "/juegos"}>{ya ? "Volver al juego" : "Ver los juegos"}</Link>}
    </div>
  );
}
