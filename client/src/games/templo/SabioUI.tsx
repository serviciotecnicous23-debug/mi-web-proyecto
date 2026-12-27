/**
 * «¿Quién es sabio?» (shared/sabio.ts): el concurso de la casa de la sabiduría, en pantalla completa. Arriba, el estudio
 * pintado que se mueve (estudio/EstudioPintado.tsx) con Etán ezraíta; abajo, la mesa (sabio.css): la pregunta en su pergamino,
 * las respuestas de madera, el reloj, los comodines, la última palabra con suspenso y la respuesta con su cita.
 * La portada está en SabioPortada.tsx. El servidor corrige: aquí nunca está la respuesta antes de contestar.
 */
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Eye, ListOrdered, Lock, PhoneCall, Volume2, VolumeX, X } from "lucide-react";
import { Portrait } from "./Portrait";
import { gameStore } from "./store";
import { CiudadCtx } from "./ciudad-ctx";
import { sonido } from "./sabio-sonido";
import { sabioRed } from "./sabio-red";
import {
  Afuera, CaraSabio, Dentro, EnQueGrada, Escalera, Esperando, Explica, LETRAS, LoQueDejo, LogoSabio, Opciones, Pasos, Pregunta, Presentador, RELACION, Reloj, SabioFuera, Ventana, VersoSabio, miles, pedir, pinturaSabio, primerNombre,
} from "./sabio-comun";
import { Portada } from "./SabioPortada";
import { ConcursoSemana } from "./ConcursoUI";
import { DuelosLobby, DueloView } from "./SabioDuelo";
import { NocheEntrada, NocheView } from "./SabioNoche";
import { EstudioPintado } from "./estudio/EstudioPintado";
import type { Estudio } from "./estudio/estudio";
import {
  APLAUSOS, COMODINES, DUDA_S, ENTRADAS_DIA, FRASES_PRESENTADOR, GRADAS, GRADAS_SEGURAS, LLAMADA_S, NOMBRE_CONCURSO, ORDEN_COMODINES, PUNTOS_GRADA, canticoGrada, suspensoMs, tardaMucho,
  type AmigoPosible, type AplausoId, type Comodin, type ConsejoAmigo, type DueloVista, type FinPartida, type MirarVista, type PartidaVista, type PreguntaVista, type PublicoVista,
  type RespuestaSabio, type SabioEstado,
} from "@shared/sabio";
import { NOMBRE_NOCHE, type NocheVista } from "@shared/sabio-noche";
import { Ico } from "./iconos";

const azar = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

/** Los aplausos que llegan flotan sobre la pantalla un momento. */
type Flota = { id: number; icono: string; x: number };
let flotaId = 0;
function nuevosAplausos(antes: PublicoVista | null, ahora: PublicoVista): Flota[] {
  if (!antes || ahora.ultimo <= antes.ultimo) return [];
  const out: Flota[] = [];
  for (const a of APLAUSOS) {
    const n = Math.max(0, (ahora.aplausos[a.id] ?? 0) - (antes.aplausos[a.id] ?? 0));
    for (let k = 0; k < Math.min(4, n); k++) out.push({ id: ++flotaId, icono: a.icono, x: 8 + Math.random() * 84 });
  }
  // si los conteos no subieron (se fueron los viejos), igual se ve que alguien aplaudió
  if (!out.length) out.push({ id: ++flotaId, icono: "👏", x: 8 + Math.random() * 84 });
  return out;
}

type Fase =
  | "cargando" | "portada" | "entre" | "subiendo" | "pregunta" | "confirmar" | "duda" | "suspenso" | "revelado" | "fin" | "mirando" | "duelos" | "duelo" | "noches" | "semana" | "noche" | "noche-mirar"
  | "error";
type Revelado = { elegida: number; correcta: number; bien: boolean; explica: string; ref: string; respuesta: string };

export function SabioView() {
  const { city } = useContext(CiudadCtx);
  const fuera = useContext(SabioFuera);
  const [fase, setFase] = useState<Fase>("cargando");
  const [estado, setEstado] = useState<SabioEstado | null>(null);
  const [partida, setPartida] = useState<PartidaVista | null>(null);
  // la pregunta que se ve (sigue a la vista con su respuesta aunque el servidor ya la cerró)
  const [qVista, setQVista] = useState<PreguntaVista | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const [revelado, setRevelado] = useState<Revelado | null>(null);
  const [fin, setFin] = useState<FinPartida | null>(null);
  const [dice, setDice] = useState<string>(FRASES_PRESENTADOR.bienvenida);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [conSonido, setConSonido] = useState(sonido.activo());
  const [verEscalera, setVerEscalera] = useState(false);
  const [retirar, setRetirar] = useState(false);
  const [restan, setRestan] = useState(0);
  // con amigos: a quién llamar, la llamada en curso, el público y la partida que se mira
  const [elegirAmigo, setElegirAmigo] = useState(false);
  const [amigos, setAmigos] = useState<AmigoPosible[] | null>(null);
  const [restaLlamada, setRestaLlamada] = useState(0);
  const [publico, setPublico] = useState<PublicoVista | null>(null);
  const [flotan, setFlotan] = useState<Flota[]>([]);
  const [mirandoId, setMirandoId] = useState<number | null>(null);
  // el duelo de sabios (SabioDuelo.tsx) y la noche de los sabios (SabioNoche.tsx)
  const [dueloId, setDueloId] = useState<number | null>(null);
  const [nocheId, setNocheId] = useState<number | null>(null);
  // la escena de la duda con Etán: lo que dice y el reloj detenido mientras habla
  const [fraseDuda, setFraseDuda] = useState<string | null>(null);
  const [congelado, setCongelado] = useState<number | null>(null);
  /** La pregunta en que ya salió la escena (una vez por pregunta). */
  const dudaPedida = useRef<string | null>(null);
  const dudaTimers = useRef<number[]>([]);
  const pararLatido = useRef<() => void>(() => undefined);
  const pararRedoble = useRef<() => void>(() => undefined);
  const pararSuspenso = useRef<() => void>(() => undefined);
  const finTiempo = useRef<number>(0);
  const finLlamada = useRef<number>(0);
  const vivo = useRef(true);
  /** Se está subiendo a la grada que sigue (un toque de más no la pide dos veces). */
  const subiendo = useRef(false);
  // el estudio pintado de arriba (estudio/EstudioPintado.tsx)
  const estudio = useRef<Estudio | null>(null);
  const [hayEstudio, setHayEstudio] = useState<Estudio | null>(null);
  const ponerEstudio = useCallback((e: Estudio | null) => {
    estudio.current = e;
    setHayEstudio(e);
  }, []);

  const cargar = useCallback(async () => {
    const r = await pedir<SabioEstado>("");
    if (!vivo.current) return;
    if (!r.ok || !r.data) {
      setError(r.data?.message || "No se pudo abrir la casa de la sabiduría. Revisa tu conexión.");
      setFase("error");
      return;
    }
    setEstado(r.data);
    const dr = await pedir<{ duelo: DueloVista | null }>("/duelo");
    if (!vivo.current) return;
    if (dr.ok && dr.data?.duelo && (dr.data.duelo.estado === "jugando" || dr.data.duelo.estado === "invitado")) {
      setDueloId(dr.data.duelo.id);
      setFase("duelo");
      return;
    }
    // si está en una sala o en una noche de los sabios, vuelve a ella
    const nr = await pedir<{ noche: NocheVista | null }>("/noche");
    if (!vivo.current) return;
    if (nr.ok && nr.data?.noche) {
      setNocheId(nr.data.noche.id);
      setFase("noche");
      return;
    }
    if (r.data.partida) {
      setPartida(r.data.partida);
      if (r.data.partida.pregunta) mostrarPregunta(r.data.partida, true);
      else {
        setDice(`Vas por la grada ${r.data.partida.grada}. ¿Seguimos subiendo?`);
        setFase("entre");
      }
    } else setFase(fuera && fuera.inicio !== "atril" ? fuera.inicio : "portada");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    vivo.current = true;
    void cargar();
    sonido.entrada();
    return () => {
      vivo.current = false;
      pararSuspenso.current();
      pararLatido.current();
      pararRedoble.current();
      for (const t of dudaTimers.current) clearTimeout(t);
    };
  }, [cargar]);

  // se entró a una noche desde la invitación (en la tarjeta de arriba): a la sala
  useEffect(
    () =>
      sabioRed.onAbrirNoche((id) => {
        setNocheId(id);
        setFase("noche");
      }),
    [],
  );

  // la sala tiene su murmullo
  useEffect(() => {
    if (!conSonido) return;
    return sonido.murmullo();
  }, [conSonido]);

  // se aceptó un reto (en la tarjeta de arriba): a la pantalla del duelo
  useEffect(
    () =>
      sabioRed.onAbrirDuelo((id) => {
        setDueloId(id);
        setFase("duelo");
      }),
    [],
  );

  // el reloj de la pregunta
  useEffect(() => {
    if (fase !== "pregunta" && fase !== "confirmar") return;
    let ultimo = -1;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((finTiempo.current - Date.now()) / 1000));
      setRestan(s);
      if (s !== ultimo && s > 0 && s <= 10) sonido.tic(s <= 5);
      ultimo = s;
      if (finTiempo.current - Date.now() < -3500) {
        clearInterval(t);
        void seAcabo();
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, qVista?.texto]);

  // la llamada a un amigo o vecino: se cuenta su tiempo y se pregunta al servidor hasta que llegue el consejo
  const faseRef = useRef(fase);
  faseRef.current = fase;
  const llamadaPendiente = useRef(false);
  const llamadaId = partida?.llamada && (fase === "pregunta" || fase === "confirmar") ? partida.id : null;
  const traerPartida = useCallback(async () => {
    const r = await pedir<{ partida: PartidaVista | null }>("/partida");
    // si ya respondió mientras tanto, lo que llega es viejo
    if (!vivo.current || !r.ok || !r.data?.partida || (faseRef.current !== "pregunta" && faseRef.current !== "confirmar")) return;
    const p = r.data.partida;
    setPartida(p);
    if (p.pregunta) {
      finTiempo.current = Date.now() + p.pregunta.restantes * 1000;
      setQVista(p.pregunta);
    }
    if (!p.llamada && llamadaPendiente.current) {
      llamadaPendiente.current = false;
      sonido.comodin();
      setDice(p.amigo?.vecino ? `¡Llegó el consejo de ${p.amigo.quien}!` : "Husai, el amigo del rey, te manda decir…");
    }
  }, []);
  // si se acaba el tiempo con la lista abierta, se cierra
  useEffect(() => {
    if (fase !== "pregunta") setElegirAmigo(false);
  }, [fase]);
  useEffect(() => {
    if (llamadaId === null) return;
    const t = setInterval(() => {
      setRestaLlamada(Math.max(0, Math.ceil((finLlamada.current - Date.now()) / 1000)));
    }, 250);
    const sondeo = setInterval(() => void traerPartida(), 2000);
    const quitar = sabioRed.onConsejo((id) => {
      if (id === llamadaId) void traerPartida();
    });
    return () => {
      clearInterval(t);
      clearInterval(sondeo);
      quitar();
    };
  }, [llamadaId, traerPartida]);

  // quien juega ve cuántos lo miran y los aplausos del público
  const jugandoId = partida && (fase === "entre" || fase === "subiendo" || fase === "pregunta" || fase === "confirmar" || fase === "duda" || fase === "suspenso" || fase === "revelado") ? partida.id : null;
  const ultimoPublico = useRef<PublicoVista | null>(null);
  useEffect(() => {
    if (jugandoId === null) return;
    ultimoPublico.current = null;
    let parar = false;
    const leerPublico = async () => {
      const r = await pedir<{ publico: PublicoVista }>(`/publico?id=${jugandoId}`);
      if (parar || !vivo.current || !r.ok || !r.data?.publico) return;
      const nuevos = nuevosAplausos(ultimoPublico.current, r.data.publico);
      ultimoPublico.current = r.data.publico;
      setPublico(r.data.publico);
      estudio.current?.setMirando(r.data.publico.nombres ?? []);
      if (nuevos.length) {
        sonido.aplauso();
        estudio.current?.aplauso();
        setFlotan((f) => [...f, ...nuevos].slice(-12));
        setTimeout(() => setFlotan((f) => f.filter((x) => !nuevos.some((n) => n.id === x.id))), 2400);
      }
    };
    void leerPublico();
    const t = setInterval(() => void leerPublico(), 3000);
    return () => {
      parar = true;
      clearInterval(t);
    };
  }, [jugandoId]);

  function mostrarPregunta(p: PartidaVista, retomada = false) {
    const q = p.pregunta!;
    finTiempo.current = Date.now() + q.restantes * 1000;
    if (p.llamada) {
      finLlamada.current = Date.now() + p.llamada.restantes * 1000;
      llamadaPendiente.current = true;
    }
    setRestan(q.restantes);
    setPartida(p);
    setQVista(q);
    setElegida(null);
    setRevelado(null);
    setRetirar(false);
    setDice(
      retomada
        ? `Seguimos en la grada ${q.n}. El reloj no se detuvo…`
        : `Grada ${q.n}, el ${canticoGrada(q.n)}. Por ${miles(PUNTOS_GRADA[q.n])} puntos de sabiduría…`,
    );
    pararSuspenso.current();
    pararSuspenso.current = sonido.suspenso(q.n);
    setFase("pregunta");
  }

  async function empezar() {
    if (ocupado) return;
    setOcupado(true);
    setAviso(null);
    const r = await pedir<{ partida: PartidaVista }>("/empezar", {});
    if (!r.ok || !r.data?.partida) {
      setOcupado(false);
      setAviso(r.data?.message || "No se pudo empezar. Revisa tu conexión.");
      return;
    }
    setFin(null);
    setQVista(null);
    setRevelado(null);
    setPartida(r.data.partida);
    // una partida nueva gasta una entrada del día
    if (r.data.partida.grada === 0 && !r.data.partida.pregunta) setEstado((e) => (e ? { ...e, yo: { ...e.yo, entradasHoy: e.yo.entradasHoy + 1 } } : e));
    if (r.data.partida.pregunta) {
      setOcupado(false);
      mostrarPregunta(r.data.partida, true);
      return;
    }
    await siguiente();
    setOcupado(false);
  }

  /** A la grada que sigue: un momento en la escalera y recién ahí se pide la pregunta (así no se gasta reloj mirándola). */
  async function siguiente() {
    if (subiendo.current) return;
    subiendo.current = true;
    setAviso(null);
    setFase("subiendo");
    await new Promise((r) => setTimeout(r, 1500));
    if (!vivo.current) return;
    const r = await pedir<{ partida: PartidaVista }>("/siguiente", {});
    subiendo.current = false;
    if (!vivo.current) return;
    if (!r.ok || !r.data?.partida?.pregunta) {
      setAviso(r.data?.message || "No se pudo traer la pregunta. Revisa tu conexión.");
      setFase("entre");
      return;
    }
    mostrarPregunta(r.data.partida);
  }

  function elegir(i: number) {
    if (fase !== "pregunta" && fase !== "confirmar") return;
    if (qVista?.quitadas.includes(i)) return;
    city?.audio.click();
    setElegida(i);
    // la escena de la duda: la primera vez que se elige en esta pregunta, si tocaba (lo decidió el servidor al
    // mostrarla) o si ya pensó más del 60 % del reloj. Nunca mira cuál se eligió: aquí no se sabe la respuesta.
    const q = qVista;
    if (q && fase === "pregunta" && dudaPedida.current !== q.texto && q.duda !== "hecha" && !partida?.llamada) {
      const pasados = q.segundos - Math.max(0, (finTiempo.current - Date.now()) / 1000);
      if (q.duda === "toca" || tardaMucho(pasados, q.segundos)) {
        void empezarDuda(q);
        return;
      }
    }
    setDice(FRASES_PRESENTADOR.ultima);
    setFase("confirmar");
  }

  /** La escena de la duda con Etán: de cerca, con el latido. El reloj se detiene mientras habla. */
  async function empezarDuda(q: PreguntaVista) {
    dudaPedida.current = q.texto;
    const quedan = Math.max(0, Math.ceil((finTiempo.current - Date.now()) / 1000));
    setCongelado(quedan);
    setFraseDuda(null);
    setDice("…");
    setFase("duda");
    pararSuspenso.current();
    pararLatido.current();
    pararLatido.current = sonido.latido();
    const desde = Date.now();
    const r = await pedir<{ frase: string; partida: PartidaVista }>("/duda", {});
    if (!vivo.current || faseRef.current !== "duda") return;
    if (!r.ok || !r.data?.partida?.pregunta) {
      // el servidor no la dio (por ejemplo, se acabó el tiempo): la última palabra de siempre, con el reloj corriendo
      terminarDuda(FRASES_PRESENTADOR.ultima);
      return;
    }
    // el servidor devolvió los segundos de la escena: el reloj sigue después desde el mismo número
    const p = r.data.partida;
    finTiempo.current = Date.now() + p.pregunta!.restantes * 1000;
    setPartida(p);
    setQVista(p.pregunta);
    const frase = r.data.frase;
    const plano = Math.max(0, 1500 - (Date.now() - desde));
    dudaTimers.current.push(
      window.setTimeout(() => {
        if (faseRef.current !== "duda") return;
        setFraseDuda(frase);
        setDice(frase);
      }, plano),
      window.setTimeout(() => {
        if (faseRef.current === "duda") terminarDuda(frase);
      }, DUDA_S * 1000 - (Date.now() - desde)),
    );
  }

  /** Termina la escena: vuelve el reloj y la música de la pregunta; queda la elegida para confirmar o cambiar. */
  function terminarDuda(dice?: string, a: Fase = "confirmar") {
    for (const t of dudaTimers.current) clearTimeout(t);
    dudaTimers.current = [];
    pararLatido.current();
    pararLatido.current = () => undefined;
    setCongelado(null);
    setFraseDuda(null);
    if (dice) setDice(dice);
    if (a !== "suspenso" && qVista) {
      pararSuspenso.current();
      pararSuspenso.current = sonido.suspenso(qVista.n);
    }
    setFase(a);
  }

  /** Quiere cambiar su respuesta (en la última palabra o en la escena con Etán). */
  function cambiar() {
    setElegida(null);
    if (faseRef.current === "duda") terminarDuda("Piénsalo bien…", "pregunta");
    else {
      setDice("Piénsalo bien…");
      setFase("pregunta");
    }
  }

  async function confirmar() {
    if (elegida === null || !qVista) return;
    const q = qVista;
    if (faseRef.current === "duda") terminarDuda(undefined, "suspenso");
    // las luces bajan, cae el foco sobre el atril y suena el redoble: el suspenso crece con la grada
    const ms = suspensoMs(q.n);
    setFase("suspenso");
    pararSuspenso.current();
    sonido.fijar();
    pararRedoble.current();
    pararRedoble.current = sonido.redoble(ms);
    setDice("…");
    const espera = new Promise((r) => setTimeout(r, ms));
    const [r] = await Promise.all([pedir<RespuestaSabio>("/responder", { opcion: q.opciones[elegida] }), espera]);
    if (!vivo.current) return;
    pararRedoble.current();
    if (!r.ok || !r.data) {
      setAviso(r.data?.message || "No se pudo enviar la respuesta. Revisa tu conexión.");
      pararSuspenso.current = sonido.suspenso(q.n);
      setFase("pregunta");
      return;
    }
    sonido.golpe();
    revelar(r.data, elegida);
  }

  async function seAcabo() {
    if (!qVista) return;
    pararSuspenso.current();
    setFase("suspenso");
    setDice(FRASES_PRESENTADOR.tiempo);
    const r = await pedir<RespuestaSabio>("/responder", { opcion: "" });
    if (!vivo.current || !r.data) return;
    // se acabó el tiempo: no cuenta lo que tenía marcado; solo se muestra la respuesta correcta
    if (r.data.fin) revelar(r.data, -1);
  }

  function revelar(d: RespuestaSabio, elegidaI: number) {
    const opciones = qVista?.opciones ?? [];
    const correcta = opciones.indexOf(d.respuesta);
    setRevelado({ elegida: elegidaI, correcta, bien: d.correcta, explica: d.explica, ref: d.ref, respuesta: d.respuesta });
    const subio = d.partida?.grada ?? (d.fin?.estado === "gano" ? GRADAS : 0);
    // verde con destellos dorados, o rojo con apagón
    if (d.correcta) {
      sonido.ovacion(d.fin?.estado === "gano" ? 6 : 2.6, d.fin?.estado === "gano" ? 1.6 : 1);
      sonido.destellos();
    } else {
      sonido.oh();
      if (elegidaI >= 0) sonido.apagon();
    }
    if (d.correcta) {
      if (d.fin?.estado === "gano") {
        sonido.ganar();
        setDice("¡Subiste las quince gradas!");
      } else if ((GRADAS_SEGURAS as readonly number[]).includes(subio)) {
        sonido.segura();
        setDice(FRASES_PRESENTADOR.segura);
      } else {
        sonido.bien();
        setDice(azar(FRASES_PRESENTADOR.bien));
      }
    } else {
      sonido.mal();
      setDice(elegidaI < 0 ? FRASES_PRESENTADOR.tiempo : FRASES_PRESENTADOR.mal);
    }
    if (d.partida) setPartida(d.partida);
    if (d.fin) {
      setFin(d.fin);
      city?.ponerGozo(d.fin.gozoTotal);
    }
    setFase("revelado");
  }

  async function abrirAmigos() {
    if (ocupado || fase !== "pregunta") return;
    setElegirAmigo(true);
    setAmigos(null);
    const r = await pedir<{ amigos: AmigoPosible[] }>("/amigos");
    if (!vivo.current) return;
    setAmigos(r.ok && r.data?.amigos ? r.data.amigos : []);
  }

  async function comodin(tipo: Comodin, a?: number) {
    if (ocupado || fase !== "pregunta") return;
    setOcupado(true);
    setAviso(null);
    const r = await pedir<{ partida: PartidaVista }>("/comodin", a ? { tipo, a } : { tipo });
    setOcupado(false);
    if (!r.ok || !r.data?.partida) {
      setAviso(r.data?.message || "No se pudo usar el comodín.");
      // quien se llamó ya no puede: se vuelve a mirar la lista
      if (tipo === "amigo" && a && r.status === 409) void abrirAmigos();
      return;
    }
    setElegirAmigo(false);
    sonido.comodin();
    const p = r.data.partida;
    if (p.llamada) {
      finLlamada.current = Date.now() + p.llamada.restantes * 1000;
      llamadaPendiente.current = true;
      setRestaLlamada(p.llamada.restantes);
      finTiempo.current = Date.now() + (p.pregunta?.restantes ?? 0) * 1000;
      setPartida(p);
      setQVista(p.pregunta);
      setDice(`Llamamos a ${p.llamada.nombre}… ¡Tiene ${LLAMADA_S} segundos! Esos segundos se suman a tu reloj.`);
      return;
    }
    if (tipo === "rollo") {
      mostrarPregunta(p);
      setDice("Desenrollamos otro rollo: aquí va otra pregunta de la misma grada.");
      return;
    }
    finTiempo.current = Date.now() + (p.pregunta?.restantes ?? 0) * 1000;
    setPartida(p);
    setQVista(p.pregunta);
    setDice(
      tipo === "aventador"
        ? "El aventador limpia la era: se van dos respuestas."
        : tipo === "ancianos"
          ? "Los ancianos de la puerta dan su consejo…"
          : p.amigo?.vecino
            ? `${p.amigo.quien} te manda decir…`
            : "Husai, el amigo del rey, te manda decir…",
    );
  }

  async function retirarse() {
    setOcupado(true);
    const r = await pedir<{ fin: FinPartida }>("/retirarse", {});
    setOcupado(false);
    setRetirar(false);
    if (!r.ok || !r.data?.fin) {
      setAviso(r.data?.message || "No se pudo retirar.");
      return;
    }
    pararSuspenso.current();
    sonido.segura();
    setFin(r.data.fin);
    city?.ponerGozo(r.data.fin.gozoTotal);
    setDice(`${FRASES_PRESENTADOR.retiro.text} (${FRASES_PRESENTADOR.retiro.ref})`);
    setFase("fin");
  }

  async function volverAPortada() {
    if (fuera && (fase === "duelos" || fase === "noches" || fase === "semana") && fase === fuera.inicio) return fuera.salir();
    estudio.current?.setMirando([]);
    setFin(null);
    setPartida(null);
    setQVista(null);
    setMirandoId(null);
    setNocheId(null);
    setPublico(null);
    setFase("cargando");
    setDice(FRASES_PRESENTADOR.bienvenida);
    await cargar();
  }

  function mirar(id: number) {
    city?.audio.click();
    setMirandoId(id);
    setFase("mirando");
  }

  async function cambiarLlamadas(si: boolean) {
    const r = await pedir<{ llamadas: boolean }>("/llamadas", { si });
    if (r.ok && r.data) setEstado((e) => (e ? { ...e, yo: { ...e.yo, llamadas: r.data!.llamadas } } : e));
  }

  // el estudio sigue lo que pasa en el programa: qué pintura se ve y qué letrero lleva encima
  useEffect(() => {
    const e = estudio.current;
    if (!e) return;
    const grada = partida?.grada ?? 0;
    if ((fase === "entre" || fase === "subiendo") && partida) {
      e.setFase("entre");
      e.mostrarGrada(grada + 1);
    } else if (fase === "pregunta" || fase === "confirmar" || fase === "duda" || fase === "suspenso") {
      e.setFase(fase);
      e.sinLetrero();
    } else if (fase === "revelado" && revelado) {
      const gano = fin?.estado === "gano";
      const segura = revelado.bien && !gano && (GRADAS_SEGURAS as readonly number[]).includes(grada);
      e.setFase(!revelado.bien ? "mal" : gano ? "gano" : segura ? "segura" : "bien");
      if (segura) e.mostrarMensaje("¡Grada segura!", `${miles(PUNTOS_GRADA[grada])} puntos que ya no se pierden`);
      else e.sinLetrero();
    } else if (fase === "fin" && fin) {
      e.setFase(fin.estado === "gano" ? "gano" : fin.estado === "retiro" ? "retiro" : "fin");
      e.mostrarMensaje(tituloFin(fin));
    } else if (fase === "duelos") {
      e.setFase("duelo");
      e.mostrarMensaje("Duelo de sabios");
    } else if (fase === "noches") {
      e.setFase("noche");
      e.mostrarMensaje(NOMBRE_NOCHE);
    } else if (fase === "portada" || fase === "cargando" || fase === "error") {
      e.setFase("portada");
      e.mostrarLogo();
    }
  }, [hayEstudio, fase, qVista?.texto, revelado, fin, partida?.grada]);
  // la llamada a un amigo se ve en el estudio; al llegar el consejo vuelve Etán con la pregunta
  const llamando = partida?.llamada && !revelado && (fase === "pregunta" || fase === "confirmar") ? partida.llamada.nombre : null;
  useEffect(() => {
    const e = estudio.current;
    if (!e || !llamando) return;
    e.mostrarLlamada(llamando, restaLlamada);
  }, [hayEstudio, llamando, restaLlamada]);
  useEffect(() => {
    if (!llamando) return;
    return () => estudio.current?.sinLetrero();
  }, [llamando]);
  // el consejo de los ancianos: se ven ellos y lo que dijeron; después queda escrito en cada respuesta
  const ancianos = partida?.ancianos && !revelado ? partida.ancianos.join(",") : null;
  useEffect(() => {
    if (!ancianos || !qVista) return;
    estudio.current?.mostrarAncianos(ancianos.split(",").map(Number), qVista.quitadas);
    const t = setTimeout(() => estudio.current?.sinLetrero(), 6000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hayEstudio, ancianos]);

  const enJuego = fase === "entre" || fase === "subiendo" || fase === "pregunta" || fase === "confirmar" || fase === "suspenso" || fase === "revelado";
  // cada pantalla empieza desde arriba
  const rueda = useRef<HTMLDivElement>(null);
  // al bajar, la cabecera toma fondo (y el nombre del concurso) para que nada se lea encima de otra cosa
  const [bajo, setBajo] = useState(false);
  const pantalla = enJuego || fase === "duda" ? `juego-${qVista?.texto}` : fase;
  useEffect(() => {
    rueda.current?.scrollTo({ top: 0 });
    setBajo(false);
  }, [pantalla]);

  const q = qVista;
  const n = q && fase !== "entre" && fase !== "subiendo" ? q.n : partida ? partida.grada + 1 : 1;
  const estadoOpcion = (_o: string, i: number) => {
    if (q?.quitadas.includes(i)) return "fuera" as const;
    if (revelado) return revelado.correcta === i ? ("bien" as const) : revelado.elegida === i && !revelado.bien ? ("mal" as const) : ("tenue" as const);
    if (fase === "suspenso") return elegida === i ? ("fija" as const) : ("tenue" as const);
    return elegida === i ? ("elegida" as const) : undefined;
  };
  return (
    <div className="sb pointer-events-auto" data-fuera={fuera ? true : undefined} data-fase={fase} data-bajo={bajo || undefined} data-testid="sabio">
      <div className="sb-cabeza">
        {fuera && <button type="button" className="sb-ico" onClick={fuera.salir} aria-label="Volver" data-testid="sabio-cerrar"><ArrowLeft aria-hidden="true" /></button>}
        <div className="min-w-0">
          {(bajo || (fase !== "portada" && fase !== "cargando")) && <LogoSabio />}
          <span className="sr-only" data-testid="sabio-titulo">{NOMBRE_CONCURSO}</span>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="sb-ico" onClick={() => setConSonido(sonido.alternar())} aria-label={conSonido ? "Silenciar el concurso" : "Activar el sonido"} data-testid="sabio-sonido">
            {conSonido ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          </button>
          {!fuera && (
            <button type="button" className="sb-ico" onClick={() => gameStore.close()} aria-label="Salir de la casa de la sabiduría" data-testid="sabio-cerrar">
              <X aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="sb-rueda" ref={rueda} onScroll={(e) => setBajo(e.currentTarget.scrollTop > e.currentTarget.clientHeight * 0.2)}>
        <div className="sb-escena"><EstudioPintado onListo={ponerEstudio} /></div>
        {fase === "cargando" && <div className="sb-panel pagina"><Esperando /></div>}
        {fase === "error" && (
          <div className="sb-panel pagina">
            <div className="sb-mesa">
              <p className="sb-error">{error}</p>
              <button type="button" className="sb-boton" onClick={() => void volverAPortada()}>Intentar otra vez</button>
            </div>
          </div>
        )}
        {fase === "portada" && estado && (
          <Portada
            estado={estado}
            onEmpezar={() => void empezar()}
            ocupado={ocupado}
            aviso={aviso}
            dice={dice}
            onMirar={mirar}
            onLlamadas={(si) => void cambiarLlamadas(si)}
            onDuelos={() => {
              city?.audio.click();
              setFase("duelos");
            }}
            onNoches={() => {
              city?.audio.click();
              setFase("noches");
            }}
            onSemana={() => {
              city?.audio.click();
              setFase("semana");
            }}
            onMirarNoche={(id) => {
              city?.audio.click();
              setNocheId(id);
              setFase("noche-mirar");
            }}
          />
        )}
        {fase === "semana" && <ConcursoSemana estudio={hayEstudio} volver={() => void volverAPortada()} />}
        {fase === "noches" && (
          <NocheEntrada
            onEntrar={(id) => {
              setNocheId(id);
              setFase("noche");
            }}
            onMirar={(id) => {
              setNocheId(id);
              setFase("noche-mirar");
            }}
            onVolver={() => void volverAPortada()}
          />
        )}
        {fase === "noche" && nocheId !== null && <NocheView id={nocheId} onSalir={() => void volverAPortada()} estudio={hayEstudio} />}
        {fase === "noche-mirar" && nocheId !== null && <NocheView id={nocheId} mirar onSalir={() => void volverAPortada()} estudio={hayEstudio} />}
        {fase === "duelos" && (
          <DuelosLobby
            onEntrar={(id) => {
              setDueloId(id);
              setFase("duelo");
            }}
            onVolver={() => void volverAPortada()}
          />
        )}
        {fase === "duelo" && dueloId !== null && <DueloView id={dueloId} onSalir={() => setFase("duelos")} onCambiar={(id) => setDueloId(id)} estudio={hayEstudio} />}
        {fase === "mirando" && mirandoId !== null && <MirarView id={mirandoId} onSalir={() => void volverAPortada()} estudio={hayEstudio} />}
        {fase === "duda" && q && elegida !== null && <EscenaDuda frase={fraseDuda} letra={LETRAS[elegida]} opcion={q.opciones[elegida]} restan={congelado ?? restan} total={q.segundos} onConfirmar={() => void confirmar()} onCambiar={cambiar} />}
        {enJuego && partida && (
          <section className="sb-panel con-lado">
            <div className="sb-mesa">
              {fase !== "subiendo" && <Presentador dice={dice} />}
              {fase === "subiendo" ? (
                <p className="sb-calla" data-testid="sabio-subiendo">Subiendo a la grada {n}…</p>
              ) : (
                <div className="sb-tira">
                  <EnQueGrada n={n} vale={<b>Por {miles(PUNTOS_GRADA[Math.min(GRADAS, n)])}</b>} seguro={partida.seguro} testid="sabio-grada" />
                  {publico && publico.mirando > 0 && <span className="sb-ojo" data-testid="sabio-publico" title="Te están mirando en vivo"><Eye aria-label="Te están mirando en vivo" /> {publico.mirando}</span>}
                  <button type="button" className="sb-chip solo-tel redondo" onClick={() => setVerEscalera(true)} aria-label="Ver las quince gradas" data-testid="sabio-ver-escalera"><ListOrdered aria-hidden="true" /></button>
                  {q && (fase === "pregunta" || fase === "confirmar") && <Reloj restan={restan} total={q.segundos} />}
                </div>
              )}
              <Pasos grada={partida.grada} />
              {fase === "entre" && (
                <button type="button" className="sb-boton grande" onClick={() => void siguiente()} data-testid="sabio-seguir">Subir a la grada {partida.grada + 1}</button>
              )}
              {q && fase !== "entre" && fase !== "subiendo" && (
                <>
                  <Pregunta texto={q.texto} testid="sabio-pregunta" />
                  <Opciones
                    opciones={q.opciones}
                    estado={estadoOpcion}
                    nota={(_o, i) => (partida.amigo?.opcion === i && !revelado ? <small translate="no">{partida.amigo.vecino ? primerNombre(partida.amigo.quien) : "Husai"}</small> : null)}
                    pct={partida.ancianos && !revelado ? partida.ancianos : null}
                    elegir={(_o, i) => elegir(i)}
                    cerradas={!!revelado || fase === "suspenso"}
                    testid="sabio-opcion"
                  />
                  {partida.ancianos && !revelado && <p className="sb-nota" data-testid="sabio-ancianos">El número de cada una es lo que responde el pueblo.</p>}
                  {partida.llamada && !revelado && (
                    <div className="sb-consejo" data-testid="sabio-llamando">
                      <CaraSabio nombre={partida.llamada.nombre} />
                      <p>Llamando a <b translate="no">{partida.llamada.nombre}</b>… le quedan <b className="tabular-nums">{restaLlamada}</b> segundos para darte su consejo.</p>
                    </div>
                  )}
                  {partida.amigo && !revelado && <ConsejoVisto amigo={partida.amigo} />}
                  {fase === "suspenso" && <p className="sb-calla" data-testid="sabio-suspenso">El pueblo contiene el aliento…</p>}
                  {revelado && <Explica bien={revelado.bien} titulo={revelado.bien ? "¡Correcto!" : `La respuesta era: ${revelado.respuesta}`} texto={revelado.explica} cita={revelado.ref} testid="sabio-explica" />}
                  {fase === "confirmar" && (
                    <div className="sb-par sb-pie" data-testid="sabio-confirmar">
                      <button type="button" className="sb-boton" onClick={() => void confirmar()} data-testid="sabio-si">Sí, es mi última palabra</button>
                      <button type="button" className="sb-boton suave" onClick={cambiar} data-testid="sabio-pensar">Déjame pensar</button>
                    </div>
                  )}
                  {revelado && (
                    <div className="sb-pie">
                      <button type="button" className="sb-boton" onClick={() => (fin ? setFase("fin") : void siguiente())} data-testid="sabio-siguiente">
                        {fin ? "Ver tu resultado" : `Subir a la grada ${(partida?.grada ?? 0) + 1}`}
                      </button>
                    </div>
                  )}
                  {fase === "pregunta" && (
                    <>
                      <div className="sb-comodines">
                        {ORDEN_COMODINES.map((c) => {
                          const usado = partida.usados.includes(c);
                          const cerrado = c === "rollo" && !partida.rolloAbierto;
                          return (
                            <button
                              key={c}
                              type="button"
                              className="sb-comodin"
                              data-es={usado ? "usado" : cerrado ? "cerrado" : undefined}
                              disabled={usado || cerrado || ocupado}
                              onClick={() => (c === "amigo" ? void abrirAmigos() : void comodin(c))}
                              title={`${COMODINES[c].nombre}: ${COMODINES[c].texto}`}
                              data-testid={`sabio-comodin-${c}`}
                            >
                              <img src={pinturaSabio(`co-${c}`)} alt="" width={64} height={64} draggable={false} />
                              {usado ? <i><Check aria-label="Ya lo usaste" /></i> : cerrado ? <i><Lock aria-label="Todavía cerrado" /></i> : null}
                              {COMODINES[c].nombre}
                            </button>
                          );
                        })}
                      </div>
                      {partida.grada > 0 && !retirar && (
                        <button type="button" className="sb-enlace" onClick={() => setRetirar(true)} data-testid="sabio-retirarse">Retirarme con {miles(partida.puntos)} puntos</button>
                      )}
                      {retirar && (
                        <div className="sb-par sb-caja">
                          <p>¿Te retiras con {miles(partida.puntos)} puntos de sabiduría?</p>
                          <button type="button" className="sb-boton" disabled={ocupado} onClick={() => void retirarse()} data-testid="sabio-retirarse-si">Sí, me retiro</button>
                          <button type="button" className="sb-boton suave" onClick={() => setRetirar(false)}>Sigo jugando</button>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
              {aviso && <p className="sb-error">{aviso}</p>}
            </div>
            <div className="sb-lado"><Escalera grada={partida.grada} /></div>
          </section>
        )}
        {fase === "fin" && fin && <Fin fin={fin} estado={estado} onOtra={() => void empezar()} onPortada={() => void volverAPortada()} ocupado={ocupado} aviso={aviso} />}
      </div>

      <Flotan flotan={flotan} />

      {elegirAmigo && partida && (
        <ElegirAmigo
          amigos={amigos}
          ocupado={ocupado}
          aviso={aviso}
          onHusai={() => void comodin("amigo")}
          onLlamar={(a) => void comodin("amigo", a)}
          onCerrar={() => {
            setElegirAmigo(false);
            setAviso(null);
          }}
        />
      )}

      {verEscalera && partida && (
        <Ventana titulo="Las quince gradas" onCerrar={() => setVerEscalera(false)}>
          <Escalera grada={partida.grada} />
          <button type="button" className="sb-boton suave" onClick={() => setVerEscalera(false)}>Volver a la pregunta</button>
        </Ventana>
      )}
    </div>
  );
}

/** La escena de la duda: Etán te mira a los ojos, de cerca, y lo que dice, grande. El reloj está detenido. */
function EscenaDuda({ frase, letra, opcion, restan, total, onConfirmar, onCambiar }: { frase: string | null; letra: string; opcion: string; restan: number; total: number; onConfirmar: () => void; onCambiar: () => void }) {
  return (
    <section className="sb-panel cine" data-testid="sabio-duda" role="dialog" aria-label="Etán te pregunta si es tu respuesta final">
      <div className="sb-mesa">
        <p className="sb-frase font-serif" data-testid="sabio-duda-frase" aria-live="polite">{frase && <span>{frase}</span>}</p>
        <div className="sb-detenido" data-testid="sabio-reloj-detenido">
          <Reloj restan={restan} total={total} detenido />
          <p>Elegiste la {letra}: <b>{opcion}</b>. El reloj está detenido.</p>
        </div>
        <div className="sb-par">
          <button type="button" className="sb-boton" onClick={onConfirmar} data-testid="sabio-duda-si">Sí, es mi respuesta final</button>
          <button type="button" className="sb-boton suave" onClick={onCambiar} data-testid="sabio-duda-cambiar">Cambiar</button>
        </div>
      </div>
    </section>
  );
}

/** Los aplausos del público, que suben flotando. */
function Flotan({ flotan }: { flotan: Flota[] }) {
  if (!flotan.length) return null;
  return (
    <div className="sb-flotan" aria-hidden="true">
      {flotan.map((f) => <span key={f.id} className="sb-flota" style={{ left: `${f.x}%` }}><span><Ico e={f.icono} /></span></span>)}
    </div>
  );
}

/** El consejo que llegó: el retrato de Husai, o el del amigo o vecino. */
function ConsejoVisto({ amigo }: { amigo: ConsejoAmigo }) {
  return (
    <div className="sb-consejo" data-testid="sabio-amigo">
      {amigo.vecino ? <CaraSabio nombre={amigo.quien} camino={amigo.vecino.camino} /> : <Portrait who="husai" size={48} />}
      <p>
        <b>{amigo.quien}</b>
        {amigo.vecino ? <span> ({RELACION[amigo.vecino.relacion]})</span> : null}: {amigo.dice}
      </p>
    </div>
  );
}

/** El comodín «Un amigo»: a quién llamar (amigos y vecinos que están ahora en línea) o Husai. */
function ElegirAmigo({ amigos, ocupado, aviso, onHusai, onLlamar, onCerrar }: {
  amigos: AmigoPosible[] | null;
  ocupado: boolean;
  aviso: string | null;
  onHusai: () => void;
  onLlamar: (personajeId: number) => void;
  onCerrar: () => void;
}) {
  return (
    <Ventana titulo="¿A quién llamas?" onCerrar={onCerrar} testid="sabio-elegir-amigo">
      <Dentro><p>Un amigo o vecino que esté en línea tiene {LLAMADA_S} segundos para darte su consejo (y te los sumamos al reloj). El reloj sigue corriendo mientras eliges.</p></Dentro>
      <Afuera><p>Una de tus amistades que esté en línea tiene {LLAMADA_S} segundos para darte su consejo (y te los sumamos al reloj). El reloj sigue corriendo mientras eliges.</p></Afuera>
      <button type="button" className="sb-fila" disabled={ocupado} onClick={onHusai} data-testid="sabio-amigo-husai">
        <Portrait who="husai" size={52} />
        <div><p>Husai, el amigo del rey</p><small>Contesta enseguida. «{COMODINES.amigo.verso.text}» ({COMODINES.amigo.verso.ref})</small></div>
      </button>
      <h3 className="sb-rotulo"><Dentro>Tus amigos y vecinos en línea</Dentro><Afuera>Tus amistades en línea</Afuera></h3>
      {amigos === null ? (
        <Esperando />
      ) : amigos.length === 0 ? (
        <p className="sb-caja sb-nota" data-testid="sabio-amigos-vacio"><Dentro>Ahora ninguno de tus amigos ni vecinos está en línea (o están jugando). Husai siempre contesta.</Dentro><Afuera>Ahora ninguna de tus amistades está en línea (o están jugando). Husai siempre contesta.</Afuera></p>
      ) : (
        <ul className="sb-filas" data-testid="sabio-amigos">
          {amigos.map((a) => (
            <li key={a.personajeId}>
              <button type="button" className="sb-fila" disabled={ocupado} onClick={() => onLlamar(a.personajeId)} data-testid={`sabio-amigo-${a.personajeId}`}>
                <CaraSabio nombre={a.nombre} camino={a.camino} />
                <div><p translate="no">{a.nombre}</p><small>{RELACION[a.relacion]} · {a.donde}</small></div>
                <span className="sb-chip"><PhoneCall aria-hidden="true" /> Llamar</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {aviso && <p className="sb-error">{aviso}</p>}
      <button type="button" className="sb-boton suave" onClick={onCerrar} data-testid="sabio-amigo-volver">Volver a la pregunta</button>
    </Ventana>
  );
}

// ================================================================ el público
/**
 * Mirar en vivo una partida: la pregunta, el reloj, los comodines y, al responder, si acertó (con su cita). El
 * público anima con aplausos que ve quien juega. Se pregunta al servidor cada segundo y medio.
 */
function MirarView({ id, onSalir, estudio }: { id: number; onSalir: () => void; estudio: Estudio | null }) {
  const [v, setV] = useState<MirarVista | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restan, setRestan] = useState(0);
  const [espera, setEspera] = useState(false);
  const [flotan, setFlotan] = useState<Flota[]>([]);
  const finTiempo = useRef(0);
  const ultimaVista = useRef<number | null>(null);
  const ultimoPublico = useRef<PublicoVista | null>(null);
  const claveEstudio = useRef("");
  const estudioRef = useRef(estudio);
  estudioRef.current = estudio;

  // en el estudio se ve lo mismo que en la pantalla de quien juega
  useEffect(() => {
    if (!estudio || !v) return;
    estudio.setMirando(v.publico.nombres ?? []);
    const u = v.ultima;
    const reciente = u && Date.now() - u.at < 9000;
    if (v.llamada) return estudio.mostrarLlamada(v.llamada.nombre, v.llamada.restantes);
    const clave = v.estado !== "jugando" ? `fin-${v.estado}` : reciente ? `u-${u!.at}` : v.pregunta ? `p-${v.pregunta.texto}-${v.ancianos ? "a" : ""}` : `e-${v.grada}`;
    if (clave === claveEstudio.current) return;
    claveEstudio.current = clave;
    if (v.estado !== "jugando") {
      estudio.setFase(v.estado === "gano" ? "gano" : v.estado === "retiro" ? "retiro" : "fin");
      estudio.mostrarMensaje(v.estado === "gano" ? "¡Sabio de las quince gradas!" : `${miles(v.puntos)} puntos`, v.nombre);
    } else if (reciente && u) {
      estudio.setFase(!u.bien ? "mal" : (GRADAS_SEGURAS as readonly number[]).includes(v.grada) ? "segura" : "bien");
      estudio.sinLetrero();
    } else if (v.pregunta) {
      estudio.setFase(v.ancianos ? "mirando" : "pregunta");
      if (v.ancianos) estudio.mostrarAncianos(v.ancianos, v.pregunta.quitadas);
      else estudio.sinLetrero();
    } else {
      estudio.setFase("entre");
      estudio.mostrarGrada(v.grada + 1);
    }
  }, [estudio, v]);
  useEffect(() => {
    if (!v?.llamada) return;
    return () => {
      claveEstudio.current = "";
    };
  }, [v?.llamada?.nombre]);

  useEffect(() => {
    let parar = false;
    const leer = async () => {
      const r = await pedir<MirarVista>(`/mirar/${id}`);
      if (parar) return;
      if (!r.ok || !r.data) {
        if (r.status === 404 || r.status === 403) setError(r.data?.message || "Esa partida ya no está.");
        return;
      }
      const d = r.data;
      if (d.pregunta) finTiempo.current = Date.now() + d.pregunta.restantes * 1000;
      // la respuesta que se acaba de dar: suena como en el atril
      if (d.ultima && ultimaVista.current !== null && d.ultima.at !== ultimaVista.current) (d.ultima.bien ? sonido.bien : sonido.mal)();
      ultimaVista.current = d.ultima?.at ?? 0;
      const nuevos = nuevosAplausos(ultimoPublico.current, d.publico);
      ultimoPublico.current = d.publico;
      if (nuevos.length) {
        setFlotan((f) => [...f, ...nuevos].slice(-12));
        setTimeout(() => setFlotan((f) => f.filter((x) => !nuevos.some((n) => n.id === x.id))), 2400);
        estudioRef.current?.aplauso();
      }
      setV(d);
    };
    void leer();
    const t = setInterval(() => void leer(), 1500);
    const reloj = setInterval(() => setRestan(Math.max(0, Math.ceil((finTiempo.current - Date.now()) / 1000))), 250);
    return () => {
      parar = true;
      clearInterval(t);
      clearInterval(reloj);
    };
  }, [id]);

  async function aplaudir(tipo: AplausoId) {
    if (espera) return;
    setEspera(true);
    const icono = APLAUSOS.find((a) => a.id === tipo)?.icono ?? "👏";
    const mio: Flota = { id: ++flotaId, icono, x: 10 + Math.random() * 74 };
    estudio?.aplauso();
    setFlotan((f) => [...f, mio].slice(-12));
    setTimeout(() => setFlotan((f) => f.filter((x) => x.id !== mio.id)), 2400);
    sonido.aplauso();
    await pedir(`/mirar/${id}/aplauso`, { tipo });
    setTimeout(() => setEspera(false), 2600);
  }

  if (error || !v)
    return (
      <div className="sb-panel pagina" data-testid="sabio-mirar">
        <div className="sb-mesa">
          {error ? <p className="sb-error">{error}</p> : <Esperando />}
          {error && <button type="button" className="sb-boton" onClick={onSalir} data-testid="sabio-mirar-salir">Volver a la casa de la sabiduría</button>}
        </div>
      </div>
    );
  const q = v.pregunta;
  const u = v.ultima;
  const termino = v.estado !== "jugando";
  const n = q?.n ?? v.grada + 1;
  const dice = termino
    ? v.estado === "gano"
      ? `¡${v.nombre} subió las quince gradas!`
      : v.estado === "retiro"
        ? `${v.nombre} se retiró con ${miles(v.puntos)} puntos de sabiduría.`
        : `${v.nombre} se queda en la grada ${v.grada} con ${miles(v.puntos)} puntos.`
    : v.llamada
      ? `${v.nombre} llama a ${v.llamada.nombre} para pedirle consejo…`
      : q
        ? `Grada ${q.n}, el ${canticoGrada(q.n)}… ${v.nombre} lo piensa.`
        : u
          ? u.bien
            ? `¡Sabia respuesta de ${v.nombre}!`
            : u.elegida
              ? `Lo siento… ${v.nombre} no acertó.`
              : `A ${v.nombre} se le acabó el tiempo…`
          : `${v.nombre} está por subir a la grada ${n}.`;
  return (
    <section className="sb-panel con-lado" data-testid="sabio-mirar">
      <div className="sb-mesa">
        <Presentador dice={dice} />
        <div className="sb-tira">
          <CaraSabio nombre={v.nombre} camino={v.camino} tam={46} />
          <EnQueGrada n={n} vale={<b>{miles(v.puntos)} puntos</b>} seguro={v.seguro} testid="sabio-mirar-grada" />
          <span className="sb-ojo" data-testid="sabio-mirar-publico"><i className="sb-vivo" aria-label="En vivo" /> &nbsp;<Eye aria-label="Miran en vivo" /> {v.publico.mirando}</span>
          {q && !termino && <Reloj restan={restan} total={q.segundos} />}
        </div>
        <Pasos grada={v.grada} />
        {q && !termino ? (
          <>
            <Pregunta texto={q.texto} testid="sabio-mirar-pregunta" />
            <Opciones
              opciones={q.opciones}
              estado={(_o, i) => (q.quitadas.includes(i) ? "fuera" : undefined)}
              nota={(_o, i) => (v.amigo?.opcion === i ? <small translate="no">{v.amigo.vecino ? primerNombre(v.amigo.quien) : "Husai"}</small> : null)}
              pct={v.ancianos}
            />
            {v.amigo && <ConsejoVisto amigo={v.amigo} />}
          </>
        ) : u && !(termino && v.estado === "retiro" && !u.elegida) ? (
          <>
            <Pregunta texto={u.texto} testid="sabio-mirar-ultima" />
            <Opciones opciones={u.opciones} estado={(o) => (o === u.correcta ? "bien" : o === u.elegida ? "mal" : "tenue")} />
            <Explica bien={u.bien} texto={u.explica} cita={u.ref} />
          </>
        ) : null}
        {!termino ? (
          <div className="sb-aplausos" data-testid="sabio-aplausos">
            {APLAUSOS.map((a) => (
              <button key={a.id} type="button" disabled={espera} onClick={() => void aplaudir(a.id)} data-testid={`sabio-aplauso-${a.id}`}>
                <span><Ico e={a.icono} /></span>
                {a.texto}
              </button>
            ))}
          </div>
        ) : (
          <p className="sb-caja sb-nota" data-testid="sabio-mirar-fin">Terminó la partida de {v.nombre}. {v.estado === "gano" ? "¡Subió hasta arriba!" : "¡Gracias por animar!"}</p>
        )}
        <button type="button" className={termino ? "sb-boton" : "sb-enlace"} onClick={onSalir} data-testid="sabio-mirar-salir">{termino ? "Volver a la casa de la sabiduría" : "Dejar de mirar"}</button>
      </div>
      <div className="sb-lado"><Escalera grada={v.grada} /></div>
      <Flotan flotan={flotan} />
    </section>
  );
}

// ================================================================ el resultado
const tituloFin = (fin: FinPartida) => (fin.estado === "gano" ? "¡Subiste las quince gradas!" : fin.estado === "retiro" ? "Te retiraste a tiempo" : fin.estado === "tiempo" ? "Se acabó el tiempo" : "Fin de la partida");

function Fin({ fin, estado, onOtra, onPortada, ocupado, aviso }: { fin: FinPartida; estado: SabioEstado | null; onOtra: () => void; onPortada: () => void; ocupado: boolean; aviso: string | null }) {
  const gano = fin.estado === "gano";
  const quedan = estado ? Math.max(0, ENTRADAS_DIA - estado.yo.entradasHoy) : 0;
  const frase = gano ? FRASES_PRESENTADOR.gano : fin.estado === "retiro" ? FRASES_PRESENTADOR.retiro : null;
  return (
    <div className="sb-panel pagina" data-testid="sabio-fin">
      <div className="sb-mesa">
        <div className="sb-hoja sb-premio">
          <p>Puntos de sabiduría</p>
          <strong className="font-serif" data-testid="sabio-fin-puntos">{miles(fin.puntos)}</strong>
          <p>Te quedas en la grada {fin.grada} de {GRADAS}</p>
          <Dentro>{(fin.gozo > 0 || fin.topeGozo) && <p><Ico e="✨" /> +{fin.gozo} de gozo{fin.topeGozo ? " (llegaste al tope de hoy)" : ""}</p>}</Dentro>
        </div>
        <LoQueDejo />
        {fin.tituloNuevo && fin.titulo && (
          <div className="sb-gana" data-testid="sabio-fin-titulo"><span><Ico e={fin.titulo.icono} /></span><p><small>Nuevo título</small>{fin.titulo.nombre}</p></div>
        )}
        {fin.premios.length > 0 && (
          <div className="sb-columna" data-testid="sabio-fin-premios">
            {fin.premios.map((t) => (
              <div key={t.id} className="sb-gana"><img src={pinturaSabio(`tj-${t.id}`)} alt="" width={62} height={62} /><p><small>¡Ganaste un traje de los sabios!</small>{t.nombre}</p></div>
            ))}
            <p className="sb-nota"><Dentro>Ya está en el armario de tu casa: póntelo en Adornos y ropa.</Dentro><Afuera>Lo tiene tu personaje en Jerusalén en línea.</Afuera></p>
          </div>
        )}
        {fin.correcta && !gano && <Explica bien={fin.estado === "retiro"} titulo={`La respuesta era: ${fin.correcta}`} texto={fin.explica ?? ""} cita={fin.ref ?? ""} />}
        {frase && <VersoSabio v={frase} />}
        <button type="button" className="sb-boton" disabled={ocupado || quedan <= 0} onClick={onOtra} data-testid="sabio-otra">{quedan > 0 ? `Jugar otra vez (te quedan ${quedan})` : "Ya usaste las entradas de hoy"}</button>
        <button type="button" className="sb-boton suave" onClick={onPortada} data-testid="sabio-portada-volver"><Dentro>Ver las tablas y los trajes</Dentro><Afuera>Volver al atril</Afuera></button>
        {aviso && <p className="sb-error">{aviso}</p>}
      </div>
    </div>
  );
}
