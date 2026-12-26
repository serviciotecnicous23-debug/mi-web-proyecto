/**
 * Los avisos de «¿Quién es sabio?» que le llegan a un amigo o vecino (sabio-red.ts): la llamada para pedir consejo
 * y, más abajo, el reto de un duelo de sabios.
 *
 * La llamada: el amigo o vecino está en la ciudad, en el templo o en los juegos de afuera, y alguien que juega le pide consejo. Ve la
 * pregunta y las respuestas (nunca cuál es la buena), elige una, dice qué tan seguro está y la manda; o dice que no
 * puede. Tiene 30 segundos.
 *
 * Y la invitación a «La noche de los sabios»: entra a la sala con su código o dice «Ahora no».
 */
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { CONFIANZAS, DUELO_RETO_S, DUELO_RONDAS, LLAMADA_S, VERSO_CONSEJO, VERSO_DUELO, type Confianza } from "@shared/sabio";
import { LETRAS, Opciones, Pregunta, VersoSabio, pinturaSabio } from "./sabio-comun";
import { Llega } from "./llega";
import { sabioRed, useInvitacionNoche, useLlamadaEntrante, useRetoEntrante } from "./sabio-red";
import { NOCHE_INVITA_S, NOMBRE_NOCHE, VERSO_NOCHE } from "@shared/sabio-noche";

export function LlamadaEntrante() {
  const l = useLlamadaEntrante();
  const [elegida, setElegida] = useState<number | null>(null);
  const [confianza, setConfianza] = useState<Confianza>("creo");
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState<string | null>(null);
  const [restan, setRestan] = useState(LLAMADA_S);
  // mientras se manda (o se muestra el «gracias») la tarjeta no se cierra sola
  const ocupada = useRef(false);
  ocupada.current = enviando || !!hecho;

  // cada llamada nueva empieza limpia
  useEffect(() => {
    setElegida(null);
    setConfianza("creo");
    setHecho(null);
    setEnviando(false);
  }, [l?.id, l?.hasta]);

  useEffect(() => {
    if (!l) return;
    const t = setInterval(() => {
      setRestan(Math.max(0, Math.ceil((l.hasta - Date.now()) / 1000)));
      if (Date.now() - l.hasta > 2500 && !ocupada.current) {
        clearInterval(t);
        sabioRed.cerrar(l.id);
      }
    }, 250);
    return () => clearInterval(t);
  }, [l]);

  if (!l) return null;
  const id = l.id;

  async function mandar(noPuedo: boolean) {
    if (enviando || hecho) return;
    if (!noPuedo && elegida === null) return;
    setEnviando(true);
    let ok = false;
    let mensaje = "";
    try {
      const res = await fetch("/api/jerusalen/sabio/consejo", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, opcion: noPuedo ? null : elegida, confianza }),
      });
      ok = res.ok;
      if (!ok) mensaje = ((await res.json().catch(() => null)) as { message?: string } | null)?.message || "";
    } catch {
      mensaje = "No se pudo mandar. Revisa tu conexión.";
    }
    setEnviando(false);
    if (ok) setHecho(noPuedo ? "Le avisamos que ahora no puedes. Husai le dará su consejo." : `¡Gracias! Tu consejo ya le llegó a ${l!.de}.`);
    else setHecho(mensaje || "Esta llamada ya terminó.");
    setTimeout(() => sabioRed.cerrar(id), ok ? 2200 : 3000);
  }

  return (
    <Llega
      pintura={pinturaSabio("llamada-alto")}
      sobre="Te llaman desde la casa de la sabiduría"
      de={l.de}
      camino={l.camino}
      texto={<><b>{l.de}</b> está en la grada {l.n} de «¿Quién es sabio?» y te pide consejo.</>}
      restan={restan}
      total={LLAMADA_S}
      testid="sabio-llamada"
      relojId="sabio-llamada-reloj"
      aria={`${l.de} te pide consejo`}
    >
      {hecho ? (
        <p className="sb-caja sb-nota" data-testid="sabio-llamada-hecho"><b>{hecho}</b></p>
      ) : (
        <>
          <Pregunta texto={l.texto} testid="sabio-llamada-pregunta" />
          <Opciones
            opciones={l.opciones}
            estado={(_o, i) => (l.quitadas.includes(i) ? "fuera" : elegida === i ? "fija" : undefined)}
            elegir={(_o, i) => setElegida(i)}
            cerradas={enviando}
            testid="sabio-llamada-opcion"
          />
          <div className="sb-tabs claras" role="radiogroup" aria-label="Qué tan seguro estás">
            {CONFIANZAS.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={confianza === c.id} aria-pressed={confianza === c.id} onClick={() => setConfianza(c.id)} data-testid={`sabio-llamada-confianza-${c.id}`}>{c.texto}</button>
            ))}
          </div>
          <button type="button" className="sb-boton" disabled={elegida === null || enviando} onClick={() => void mandar(false)} data-testid="sabio-llamada-enviar">
            {enviando ? <Loader2 className="animate-spin" aria-label="Mandando" /> : elegida === null ? "Elige una respuesta" : `Mandar mi consejo (${LETRAS[elegida]})`}
          </button>
          <button type="button" className="sb-boton suave" disabled={enviando} onClick={() => void mandar(true)} data-testid="sabio-llamada-no">No puedo ahora</button>
          <VersoSabio v={VERSO_CONSEJO} />
        </>
      )}
    </Llega>
  );
}

/**
 * El reto de un duelo de sabios que le llega a un amigo o vecino (sabio-red.ts): acepta (se abre el duelo en la
 * casa de la sabiduría) o dice «Ahora no». Tiene 45 segundos. Si a la vez llega una llamada, primero la llamada.
 */
export function RetoEntrante() {
  const r = useRetoEntrante();
  const llamada = useLlamadaEntrante();
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [restan, setRestan] = useState(DUELO_RETO_S);
  const ocupada = useRef(false);
  ocupada.current = enviando || !!aviso;

  useEffect(() => {
    setEnviando(false);
    setAviso(null);
  }, [r?.id]);

  useEffect(() => {
    if (!r) return;
    const t = setInterval(() => {
      setRestan(Math.max(0, Math.ceil((r.hasta - Date.now()) / 1000)));
      if (Date.now() - r.hasta > 2500 && !ocupada.current) {
        clearInterval(t);
        sabioRed.cerrarReto(r.id);
      }
    }, 250);
    return () => clearInterval(t);
  }, [r]);

  if (llamada) return null;
  // sin reto, la invitación a una noche de los sabios (si hay)
  if (!r) return <NocheEntrante />;
  const id = r.id;

  async function contestar(acepta: boolean) {
    if (enviando) return;
    setEnviando(true);
    let ok = false;
    let mensaje = "";
    try {
      const res = await fetch(`/api/jerusalen/sabio/duelo/${id}/${acepta ? "aceptar" : "rechazar"}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      ok = res.ok;
      if (!ok) mensaje = ((await res.json().catch(() => null)) as { message?: string } | null)?.message || "";
    } catch {
      mensaje = "No se pudo. Revisa tu conexión.";
    }
    setEnviando(false);
    if (ok) {
      sabioRed.cerrarReto(id);
      if (acepta) sabioRed.abrirDuelo(id);
      return;
    }
    setAviso(mensaje || "Ese reto ya terminó.");
    setTimeout(() => sabioRed.cerrarReto(id), 2600);
  }

  return (
    <Llega
      pintura={pinturaSabio("duelo-alto")}
      sobre="Duelo de sabios"
      de={r.de}
      camino={r.camino}
      texto={<><b>{r.de}</b> te reta: {DUELO_RONDAS} preguntas a la vez, y gana quien sepa más.</>}
      restan={restan}
      total={DUELO_RETO_S}
      testid="sabio-reto"
      aria={`${r.de} te reta a un duelo de sabios`}
    >
      {aviso ? (
        <p className="sb-caja sb-nota" data-testid="sabio-reto-aviso"><b>{aviso}</b></p>
      ) : (
        <div className="sb-par">
          <button type="button" className="sb-boton" disabled={enviando} onClick={() => void contestar(true)} data-testid="sabio-reto-aceptar">
            {enviando ? <Loader2 className="animate-spin" aria-label="Entrando" /> : "Aceptar el duelo"}
          </button>
          <button type="button" className="sb-boton suave" disabled={enviando} onClick={() => void contestar(false)} data-testid="sabio-reto-no">Ahora no</button>
        </div>
      )}
      <VersoSabio v={VERSO_DUELO} />
    </Llega>
  );
}

/**
 * La invitación a «La noche de los sabios» que le llega a un vecino o amigo (sabio-red.ts): entra a la sala (se abre la
 * casa de la sabiduría con la sala) o dice «Ahora no». Se ve un minuto.
 */
function NocheEntrante() {
  const i = useInvitacionNoche();
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [restan, setRestan] = useState(NOCHE_INVITA_S);
  const ocupada = useRef(false);
  ocupada.current = enviando || !!aviso;

  useEffect(() => {
    setEnviando(false);
    setAviso(null);
  }, [i?.id]);

  useEffect(() => {
    if (!i) return;
    const t = setInterval(() => {
      setRestan(Math.max(0, Math.ceil((i.hasta - Date.now()) / 1000)));
      if (Date.now() - i.hasta > 2500 && !ocupada.current) {
        clearInterval(t);
        sabioRed.cerrarInvitacion(i.id);
      }
    }, 250);
    return () => clearInterval(t);
  }, [i]);

  if (!i) return null;
  const id = i.id;
  const codigo = i.codigo;

  async function entrar() {
    if (enviando) return;
    setEnviando(true);
    let ok = false;
    let mensaje = "";
    try {
      const res = await fetch("/api/jerusalen/sabio/noche/unirse", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo }),
      });
      ok = res.ok;
      if (!ok) mensaje = ((await res.json().catch(() => null)) as { message?: string } | null)?.message || "";
    } catch {
      mensaje = "No se pudo. Revisa tu conexión.";
    }
    setEnviando(false);
    if (ok) {
      sabioRed.cerrarInvitacion(id);
      sabioRed.abrirNoche(id);
      return;
    }
    setAviso(mensaje || "Esa sala ya se cerró.");
    setTimeout(() => sabioRed.cerrarInvitacion(id), 2600);
  }

  return (
    <Llega
      pintura={pinturaSabio("noche-alto")}
      sobre={NOMBRE_NOCHE}
      de={i.de}
      camino={i.camino}
      texto={<><b>{i.de}</b> te invita a su sala: las mismas preguntas para todos, a la vez.</>}
      restan={restan}
      total={NOCHE_INVITA_S}
      testid="noche-invita"
      aria={`${i.de} te invita a ${NOMBRE_NOCHE}`}
    >
      {aviso ? (
        <p className="sb-caja sb-nota" data-testid="noche-invita-aviso"><b>{aviso}</b></p>
      ) : (
        <div className="sb-par">
          <button type="button" className="sb-boton" disabled={enviando} onClick={() => void entrar()} data-testid="noche-invita-entrar">
            {enviando ? <Loader2 className="animate-spin" aria-label="Entrando" /> : "Entrar a la sala"}
          </button>
          <button type="button" className="sb-boton suave" disabled={enviando} onClick={() => sabioRed.cerrarInvitacion(id)} data-testid="noche-invita-no">Ahora no</button>
        </div>
      )}
      <VersoSabio v={VERSO_NOCHE} />
    </Llega>
  );
}
