/**
 * «Las escaleras de Jacob» en 3D (shared/mesa/escaleras.ts): se tira el dado y la mesa cuenta lo que pasa. Las cuentas de arriba,
 * la frase y la tarjeta con lo que enseña cada escalera y cada serpiente van con lo que ya se vio, no con lo que ya se sabe.
 * La tarjeta también sale al tocar una escalera o una serpiente, para leerla con calma.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dices, X } from "lucide-react";
import { ESCALERAS, ESCALERAS_JACOB, SERPIENTES, VERSO_LEVANTA, type EscalerasVista, type JugadaEscaleras } from "@shared/mesa/escaleras";
import { t } from "@/idioma/contexto";
import { ConIcono } from "../templo/iconos";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { AvisoMesa, Confeti, RelojAnillo, Sello, colorDe, figurasDe, quedaMs, sinRobot, useAhora, useAvisoCorto, useGolpeFinal, useMusicaDeJuego, type PropsMesa } from "../templo/mesa/vida";
import { Gente, Nombre, Vista3D } from "./comun3d";
import { MesaEscaleras, antesDeAcabar } from "./escaleras-mesa";
import { AIRES } from "./escena";
import { Lienzo } from "./Lienzo";
import "./escaleras.css";

/** El anochecer en que Jacob se quedó a dormir, con luz de sobra para ver bien el tablero. */
const AIRE = { ...AIRES.noche, sol: "#ffe6c2", fuerza: 1.05, hojas: false as const };
const ATAJOS = [...ESCALERAS_JACOB, ...SERPIENTES];
type Leccion = { n: number; id: string; a: number | null };

export function Escaleras3D({ vista: v, nombres, bots, jugar, recibidaEn, contar }: PropsMesa<EscalerasVista, JugadaEscaleras>) {
  useMusicaDeJuego("escaleras");
  const ahora = useAhora(250);
  const [mesa, setMesa] = useState<MesaEscaleras | null>(null);
  const [lista, setLista] = useState(false);
  const [cenital, setCenital] = useState(false);
  /** Lo que ya se vio: dónde está cada quien, a quién le toca y lo último que salió en el dado. */
  const [pos, setPos] = useState(() => (contar && antesDeAcabar(v)?.v.pos) || v.pos);
  const [turno, setTurno] = useState(v.turno);
  const [salio, setSalio] = useState<{ a: number; dado: number } | null>(null);
  /** El último dado de cada quien, en la esquina de su placa. */
  const [dados, setDados] = useState<number[]>([]);
  const [leccion, setLeccion] = useState<Leccion | null>(null);
  const [breve, setBreve] = useState(false);
  const [guia, setGuia] = useState(true);
  const [aviso, setAviso] = useAvisoCorto();
  const [sello, setSello] = useState<{ n: number; sub: string } | null>(null);
  const [confeti, setConfeti] = useState(0);
  const [mandando, setMandando] = useState(false);
  const [figuras] = useState(() => figurasDe(nombres));
  const yo = v.yo, miTurno = yo !== null && v.turno === yo && v.fase === "jugando";
  // el resultado espera a que se vea cómo llegó (si se abre una partida ya terminada, no)
  const [visto, setVisto] = useState(v.fase === "fin" && !contar), contando = v.fase === "fin" && !visto;

  useEffect(() => {
    if (mesa) void Promise.all([mesa.m.listas(), MesaEscaleras.gente(figuras)]).then(() => setLista(true));
  }, [mesa]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => mesa?.mira(cenital), [mesa, cenital]);
  useEffect(() => {
    if (!mesa || !lista) return;
    mesa.sigueA = (a) => a === yo;
    mesa.alCuadrar = (x) => {
      setPos(x.pos);
      setTurno(x.turno);
      if (x.fase === "fin" && !mesa.cuentaFinal) setTimeout(() => setVisto(true), 900);
    };
    mesa.alAcabar = () => setVisto(true);
    mesa.alPasar = (ev) => {
      if (ev.t === "dado") {
        setTurno(ev.a);
        setSalio(null);
        mesa.luego(620, () => {
          setSalio({ a: ev.a, dado: ev.dado });
          setDados((l) => nombres.map((_, a) => (a === ev.a ? ev.dado : (l[a] ?? 0))));
        });
        return;
      }
      // sin animaciones todo pasa a la vez: lo que salió se queda escrito hasta la jugada siguiente
      if (!mesa.e.quieto) setSalio(null);
      if (ev.t !== "turno") return;
      setTurno(ev.a);
      if (ev.a === yo) mesaSonido.turno();
    };
    mesa.alAtajo = (ev) => {
      setLeccion({ n: ev.n, id: ev.atajo!.id, a: ev.a });
      setGuia(false);
    };
    mesa.alLlegar = (ev) => {
      setPos((l) => l.map((p, a) => (a === ev.a ? ev.fin : p)));
      if (ev.fin === ESCALERAS.meta) setLeccion(null);
    };
    mesa.alAbrir = (a) => {
      setConfeti((x) => x + 1);
      mesaSonido.fiesta();
      setSello({ n: Date.now(), sub: nombres[a] ?? "" });
    };
    mesa.pon(v, contar);
  }, [mesa, lista, v]); // eslint-disable-line react-hooks/exhaustive-deps
  // un toque apura el final (y no abre la tarjeta que quede debajo del dedo); y si la página se quedó dormida, el resultado sale igual
  const apurado = useRef(0);
  useEffect(() => {
    if (!contando) return;
    const apura = () => ((apurado.current = performance.now() + 700), mesa?.apuraFinal()), x = setTimeout(() => setVisto(true), 16000);
    window.addEventListener("pointerdown", apura);
    return () => (clearTimeout(x), window.removeEventListener("pointerdown", apura));
  }, [contando, mesa]);
  // en los teléfonos bajitos, después de leerla la tarjeta se queda con lo esencial (se toca y vuelve a abrirse)
  useEffect(() => {
    setBreve(false);
    if (!leccion) return;
    const id = setTimeout(() => setBreve(true), 9000);
    return () => clearTimeout(id);
  }, [leccion]);

  // se puede tirar en cuanto se vio la jugada anterior, o al segundo y medio aunque alguien siga subiendo: nadie espera de más
  const ultimo = v.eventos[v.eventos.length - 1]?.n ?? 0, [suelto, setSuelto] = useState(-1);
  useEffect(() => {
    if (!miTurno) return;
    const id = setTimeout(() => setSuelto(ultimo), 1600);
    return () => clearTimeout(id);
  }, [miTurno, ultimo]);

  async function tirar() {
    if (mandando || !miTurno) return;
    setMandando(true);
    mesa?.termina();
    const r = await jugar({ t: "tirar" });
    setMandando(false);
    if (!r.ok && r.message) setAviso(r.message);
  }
  if (mesa) {
    mesa.sirve = (id) => (id === MesaEscaleras.DADO ? miTurno : !contando && performance.now() > apurado.current);
    mesa.alTocar = (id) => {
      if (id === MesaEscaleras.DADO) void tirar();
      else lee(MesaEscaleras.atajo(id).id);
    };
  }
  /** Se tocó una escalera o una serpiente: su tarjeta, para leerla con calma. */
  function lee(id: string) {
    mesa?.saluda(id);
    setGuia(false);
    setLeccion({ n: Date.now(), id, a: null });
  }
  useGolpeFinal(v.fase === "fin" && !contando, v.ganador !== null && v.ganador === yo, yo !== null && !contar);

  const asientos = nombres.map((nombre, n) => ({ n, nombre, bot: bots[n] }) as never);
  const at = leccion && ATAJOS.find((x) => x.id === leccion.id)!, sube = !!at && at.a > at.de, quien = leccion?.a ?? null;
  const frase: ReactNode =
    v.fase === "preparar" ? <>¡Ya empieza!</>
    : salio ? (salio.a === yo ? `Sacaste ${salio.dado}` : `${sinRobot(nombres[salio.a] ?? "")} sacó ${salio.dado}`)
    : v.fase === "fin" && v.ganador !== null && pos[v.ganador] === ESCALERAS.meta ? (v.ganador === yo ? <>¡Llegaste a la puerta del cielo!</> : `¡${sinRobot(nombres[v.ganador] ?? "")} llegó a la puerta del cielo!`)
    : v.fase === "fin" && !contando ? <>Terminó</>
    : turno === yo ? <>¡Te toca!</>
    : <>Tira <Nombre de={nombres[turno] ?? ""} /></>;
  const puedo = miTurno && !mandando && ((turno === yo && (!salio || !!mesa?.e.quieto)) || suelto === ultimo);
  return (
    <Lienzo<MesaEscaleras>
      juego="escaleras"
      aire={AIRE}
      crea={(e) => new MesaEscaleras(e, t("SALIDA"), figuras)}
      alCrear={setMesa}
      lista={lista}
      arriba={
        <Gente
          asientos={asientos}
          juegan={v.fase === "jugando" ? [turno] : []}
          color={colorDe}
          detalle={(a) => (
            <>
              <span className="esc-largo">{pos[a] ? `casilla ${pos[a]}` : "en la salida"}</span>
              <span className="esc-corto" aria-hidden="true">{pos[a] || "–"}</span>
              <i className="esc-va" aria-hidden="true"><i style={{ width: `${pos[a] ?? 0}%` }} /></i>
              {!!dados[a] && <b key={dados[a]} className="esc-dado" aria-hidden="true">{dados[a]}</b>}
            </>
          )}
        />
      }
      abajo={
        <div className="esc-abajo" data-orilla="abajo">
          {at ? (
            <section key={leccion!.n} className="esc-leccion" data-sube={sube || undefined} data-breve={breve || undefined} data-de={quien !== null || undefined} aria-live="polite" data-testid="escaleras-leccion" onClick={() => setBreve(!breve)}>
              <button type="button" aria-label="Cerrar" onClick={(e) => (e.stopPropagation(), setLeccion(null))} data-testid="escaleras-cerrar"><X aria-hidden="true" /></button>
              <p className="esc-quien">
                {quien === null ? null : quien === yo ? (sube ? <ConIcono texto="🪜 ¡Subes!" /> : <ConIcono texto="🐍 ¡Bajas!" />) : <ConIcono texto={sube ? `🪜 ${sinRobot(nombres[quien] ?? "")} sube` : `🐍 ${sinRobot(nombres[quien] ?? "")} baja`} />}
                <small>{at.de} → {at.a}</small>
              </p>
              <h3>{at.titulo}</h3>
              <p className="esc-ensena">{at.leccion}</p>
              <blockquote>«{at.verso.text}» <cite>({at.verso.ref})</cite></blockquote>
              {!sube && <p className="esc-animo">Ánimo: «{VERSO_LEVANTA.text}» ({VERSO_LEVANTA.ref})</p>}
            </section>
          ) : (
            guia && v.fase !== "fin" && <p className="esc-guia">Las escaleras suben y las serpientes bajan. Tócalas para leer lo que enseñan.</p>
          )}
          <div className="esc-fila">
            {v.fase !== "fin" && <span className="esc-reloj"><RelojAnillo ms={quedaMs(v.restanteMs, recibidaEn, ahora)} total={v.fase === "preparar" ? ESCALERAS.prepararMs : v.turnoMs} tam={42} /></span>}
            {puedo ? (
              <button type="button" className="m3-boton claro m3-tirar esc-tirar" onClick={() => void tirar()} data-testid="escaleras-tirar"><Dices aria-hidden="true" /> Tirar el dado</button>
            ) : (
              <p className="m3-pista esc-frase" role="status" style={{ "--suyo": colorDe(salio?.a ?? turno) } as React.CSSProperties}>{frase}</p>
            )}
            {!contar && <Vista3D cenital={cenital} pon={setCenital} />}
          </div>
        </div>
      }
    >
      <Confeti disparo={confeti} />
      {contando && <span hidden data-contando />}
      {sello && <Sello llave={sello.n} texto="¡A la 100!" sub={sello.sub} color="#b8862a" />}
      <div className="esc-aviso"><AvisoMesa texto={aviso} /></div>
      <div className="m3-teclas m3-lista" role="group" aria-label="Lo que enseña cada escalera y cada serpiente">
        {ATAJOS.map((x) => (
          <button key={x.id} type="button" onClick={() => lee(x.id)} data-testid={`escaleras-atajo-${x.id}`}><span>{x.titulo}</span> <span>{x.de} → {x.a}</span></button>
        ))}
      </div>
    </Lienzo>
  );
}
