// La página del invitado (shared/invitado.ts): quien recibe el enlace de la Cabina entra aquí, sin cuenta, y habla en el programa de la radio
// desde donde esté. Cuatro momentos: su nombre y su micrófono, la espera, el programa y la despedida.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Camera, CameraOff, Hand, Headphones, LogOut, Mic, MicOff, Radio, RotateCcw, Volume2 } from "lucide-react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { codigoDe, nombreDe } from "@shared/invitado";
import { SelectorIdioma } from "@/components/SelectorIdioma";
import { useConfirmar } from "@/components/confirmar";
import { hazJuntos, type Estado, type Juntos, type Micro } from "@/components/invitado/juntos";
import { abreCamara, abreMicro, cierraMicro, loGuardado, losMicros, miClave, porQueNo, recuerda } from "@/components/invitado/micro";
import { useAuth } from "@/hooks/use-auth";
import "@/components/invitado/invitado.css";

const ESPERA: Estado | null = null;
const nada = () => () => undefined;

export default function Invitado() {
  const codigo = codigoDe(useParams<{ codigo: string }>().codigo);
  const enlace = useQuery({
    queryKey: ["invitado", codigo],
    enabled: !!codigo,
    staleTime: Infinity,
    retry: (n, e) => (e as Error).message !== "no" && n < 3,
    queryFn: async () => {
      const r = await fetch(`/api/radio/invitado/${codigo}`, { credentials: "omit" });
      if (r.status === 404) throw new Error("no");
      if (!r.ok) throw new Error("red");
      return (await r.json()) as { quien: string };
    },
  });
  const [juntos, setJuntos] = useState<Juntos | null>(null);
  const micro = useRef<Micro | null>(null);
  const voces = useRef<Record<"directo" | "pagina", HTMLAudioElement | null>>({ directo: null, pagina: null });
  const [sinTocar, setSinTocar] = useState(false);
  const estado = useSyncExternalStore(juntos?.oye ?? nada, () => juntos?.estado() ?? ESPERA);

  const suena = useCallback((f: MediaStream, cual: "directo" | "pagina") => {
    const a = voces.current[cual];
    if (!a) return;
    a.srcObject = f;
    void a.play().then(() => setSinTocar(false), () => setSinTocar(true));
  }, []);
  const despierta = useCallback(() => {
    void micro.current?.ctx.resume().catch(() => undefined);
    for (const a of Object.values(voces.current)) if (a?.srcObject && a.paused) void a.play().then(() => setSinTocar(false), () => undefined);
  }, []);
  // (al irse de la página se cuelga y se apaga el micrófono)
  const ahora = useRef<Juntos | null>(null);
  useEffect(() => () => (ahora.current?.sal(), cierraMicro(micro.current)), []);

  async function entra(nombre: string, audifonos: boolean) {
    cierraMicro(micro.current);
    micro.current = null;
    const m = await abreMicro({ audifonos, id: loGuardado().micro });
    micro.current = m;
    recuerda({ nombre, audifonos });
    const j = hazJuntos({ codigo: codigo!, clave: miClave(), nombre, aparato: window.matchMedia("(pointer: coarse)").matches ? "telefono" : "computadora", suena });
    await j.entra();
    await j.ponMicro(m);
    ahora.current = j;
    setJuntos(j);
  }
  /** Otro micrófono, sin salir. Primero se suelta el de ahora: los teléfonos no abren dos a la vez. */
  async function cambiaMicro(id: string) {
    const antes = loGuardado();
    cierraMicro(micro.current);
    const m = await abreMicro({ audifonos: antes.audifonos ?? true, id }).catch(() => abreMicro({ audifonos: antes.audifonos ?? true, id: antes.micro }));
    micro.current = m;
    recuerda({ micro: id });
    await ahora.current?.ponMicro(m);
  }
  const otraVez = () => {
    cierraMicro(micro.current);
    micro.current = null;
    ahora.current = null;
    setJuntos(null);
  };

  const quien = estado?.quien || enlace.data?.quien || "";
  const caido = !codigo || (enlace.error as Error | null)?.message === "no" || estado?.porque === "no-existe";
  return (
    <main className="inv" onPointerDown={despierta} data-testid="invitado">
      <header className="inv-alto">
        <span className="inv-marca"><Radio aria-hidden="true" /><b translate="no">Radio Avivando el Fuego</b></span>
        {(!estado || estado.etapa === "fuera") && <SelectorIdioma className="inv-idioma" />}
      </header>
      {/* (la voz de los demás: lo directo, y lo que pasa por la página) */}
      <audio ref={(a) => void (voces.current.directo = a)} autoPlay hidden />
      <audio ref={(a) => void (voces.current.pagina = a)} autoPlay hidden />
      {caido ? (
        <Vacio titulo="Este enlace ya no sirve" texto="Pídele otro a la persona que te invitó: cada enlace dura siete días." />
      ) : enlace.isError ? (
        <Vacio titulo="No hay señal" texto="Revisa tu internet y vuelve a intentarlo." otraVez={() => void enlace.refetch()} />
      ) : !estado ? (
        <Entrada quien={quien} alEntrar={entra} />
      ) : estado.etapa === "fuera" ? (
        <Despedida estado={estado} otraVez={otraVez} />
      ) : (
        <Sala estado={estado} juntos={juntos!} micro={micro} quien={quien} sinTocar={sinTocar} alCambiar={cambiaMicro} alSalir={() => (juntos!.sal(), cierraMicro(micro.current))} />
      )}
    </main>
  );
}

function Vacio({ titulo, texto, otraVez }: { titulo: string; texto: string; otraVez?: () => void }) {
  return (
    <section className="inv-medio inv-centro">
      <h1>{titulo}</h1>
      <p>{texto}</p>
      {otraVez && <button type="button" className="inv-boton" onClick={otraVez}><RotateCcw aria-hidden="true" />Intentar otra vez</button>}
      <Link href="/radio" className="inv-suave"><Headphones aria-hidden="true" />Escuchar la radio</Link>
    </section>
  );
}

const inicial = (n: string) => Array.from(n.trim())[0]?.toUpperCase() ?? "";

// ---------------------------------------------------------------- 1. su nombre y su micrófono
function Entrada({ quien, alEntrar }: { quien: string; alEntrar: (nombre: string, audifonos: boolean) => Promise<void> }) {
  const { user } = useAuth(), antes = useRef(loGuardado()).current;
  const [nombre, setNombre] = useState(antes.nombre ?? ""), [audifonos, setAudifonos] = useState(antes.audifonos ?? true);
  const [abriendo, setAbriendo] = useState(false), [aviso, setAviso] = useState("");
  const campo = useRef<HTMLInputElement>(null), toco = useRef(false);
  useEffect(() => {
    if (!antes.nombre && user?.displayName && !toco.current) setNombre(user.displayName);
  }, [user, antes.nombre]);

  async function entrar() {
    const n = nombreDe(nombre);
    if (!n) {
      setAviso("Escribe tu nombre: así saben quién llega.");
      campo.current?.focus();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection !== "function") {
      setAviso("Este navegador no deja hablar desde la página. Abre el enlace en Chrome, en Edge o en Safari.");
      return;
    }
    setAbriendo(true);
    setAviso("");
    try {
      await alEntrar(n, audifonos);
    } catch (err) {
      setAviso(porQueNo(err, "micro"));
      setAbriendo(false);
    }
  }
  return (
    <form className="inv-medio inv-entrada" onSubmit={(e) => (e.preventDefault(), void entrar())} noValidate>
      <div className="inv-dibujo" aria-hidden="true">
        <span className="inv-cara" translate="no">{inicial(quien) || <Radio />}</span>
        <i /><i /><i /><i /><i />
        <span className="inv-cara" data-tu><Mic /></span>
      </div>
      <h1>{quien ? `${quien} te invita a hablar en la radio` : "Te invitaron a hablar en la radio"}</h1>
      <p>Vas a hablar desde aquí mismo, con el micrófono de tu aparato. No necesitas cuenta ni instalar nada.</p>
      <label className="inv-campo">
        <b>¿Cómo te llamas?</b>
        <input ref={campo} value={nombre} onChange={(e) => (toco.current = true, setNombre(e.target.value))} maxLength={40} autoComplete="given-name" enterKeyHint="go" placeholder="Tu nombre" aria-invalid={!!aviso && !nombreDe(nombre)} data-testid="invitado-nombre" />
      </label>
      <fieldset className="inv-campo">
        <legend>¿Con qué vas a oír?</legend>
        <div className="inv-dos">
          <button type="button" aria-pressed={audifonos} onClick={() => setAudifonos(true)} data-testid="invitado-audifonos"><Headphones aria-hidden="true" />Con audífonos</button>
          <button type="button" aria-pressed={!audifonos} onClick={() => setAudifonos(false)} data-testid="invitado-bocina"><Volume2 aria-hidden="true" />Sin audífonos</button>
        </div>
        <small>{audifonos ? "Es lo mejor: te oyen claro y sin eco." : "También sirve. Habla cerca del micrófono y no subas mucho el volumen."}</small>
      </fieldset>
      {aviso && <p className="inv-aviso" role="alert">{aviso}</p>}
      <button type="submit" className="inv-boton" disabled={abriendo} data-testid="invitado-entrar">{abriendo ? "Entrando…" : "Entrar al programa"}</button>
      <small className="inv-nota">Te va a pedir permiso para usar el micrófono. Nadie te oye hasta que te dejen pasar.</small>
    </form>
  );
}

// ---------------------------------------------------------------- 2 y 3. la espera y el programa
type Sitio = { tono: "espera" | "libre" | "pronto" | "aire" | "cerrado" | "graba" | "privado"; titulo: string; texto: string };
function comoVa(e: Estado, quien: string): Sitio {
  if (e.etapa !== "dentro") {
    if (!e.cabina)
      return quien
        ? { tono: "espera", titulo: `${quien} todavía no ha abierto la Cabina`, texto: "Deja esta página abierta: en cuanto llegue, le avisamos que estás aquí." }
        : { tono: "espera", titulo: "Todavía no han abierto la Cabina", texto: "Deja esta página abierta: en cuanto lleguen, les avisamos que estás aquí." };
    return { tono: "espera", titulo: "Ya avisamos que llegaste", texto: "En un momento te dejan pasar. No cierres esta página." };
  }
  const p = e.programa;
  if (p?.pronto) return { tono: "pronto", titulo: "Prepárate", texto: p.pronto === "aire" ? "En unos segundos salen al aire." : "En unos segundos empieza la grabación." };
  if (p?.corte) return { tono: "cerrado", titulo: "Un momento", texto: "Se cortó la señal con la radio. Ya estamos volviendo." };
  if (p?.pausa) return { tono: "libre", titulo: "En pausa", texto: "Ahora no se está grabando. Pueden conversar con calma." };
  if (!p || p.fase === "lista") return { tono: "libre", titulo: "Fuera del aire", texto: "Pueden conversar con calma: los oyentes todavía no los oyen." };
  if (p.privado) return { tono: "privado", titulo: "Solo entre ustedes", texto: "Los oyentes no los oyen en este momento." };
  if (!p.tu) return { tono: "cerrado", titulo: p.fase === "aire" ? "El programa está al aire" : "Se está grabando", texto: "Tú oyes todo. Tu voz sale cuando te abran el micrófono." };
  return p.fase === "aire" ? { tono: "aire", titulo: "Estás al aire", texto: "Los oyentes te están oyendo." } : { tono: "graba", titulo: "Grabando", texto: "Lo que digas queda en la grabación." };
}

function Sala({ estado: e, juntos, micro, quien, sinTocar, alCambiar, alSalir }: { estado: Estado; juntos: Juntos; micro: React.RefObject<Micro | null>; quien: string; sinTocar: boolean; alCambiar: (id: string) => Promise<void>; alSalir: () => void }) {
  const dentro = e.etapa === "dentro", sitio = comoVa(e, quien), { pedir, ventana } = useConfirmar();
  const [aviso, setAviso] = useState(""), [recado, setRecado] = useState("");
  useEffect(() => {
    if (!e.recado) return;
    setRecado(e.recado.texto);
    navigator.vibrate?.(120);
    const t = setTimeout(() => setRecado(""), 9000);
    return () => clearTimeout(t);
  }, [e.recado]);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 7000);
    return () => clearTimeout(t);
  }, [aviso]);
  // la pantalla no se apaga mientras está aquí, y la Cabina sabe si se fue a otra cosa
  useEffect(() => {
    let w: WakeLockSentinel | null = null;
    const ve = () => {
      juntos.pantalla(!document.hidden);
      if (!document.hidden) void navigator.wakeLock?.request("screen").then((x) => void (w = x), () => undefined);
    };
    ve();
    document.addEventListener("visibilitychange", ve);
    const sale = (x: BeforeUnloadEvent) => x.preventDefault();
    if (dentro) addEventListener("beforeunload", sale);
    return () => {
      document.removeEventListener("visibilitychange", ve);
      removeEventListener("beforeunload", sale);
      void w?.release().catch(() => undefined);
    };
  }, [juntos, dentro]);

  async function camara() {
    if (e.camara) return void juntos.ponCamara(null);
    try {
      await juntos.ponCamara(await abreCamara());
    } catch (err) {
      setAviso(porQueNo(err, "camara"));
    }
  }
  const salir = () =>
    sitio.tono === "aire" || sitio.tono === "graba"
      ? pedir({ titulo: "¿Salir del programa?", detalle: "Todavía está en marcha. Con el mismo enlace puedes volver.", boton: "Salir", cancelar: "Quedarme", accion: alSalir })
      : alSalir();

  return (
    <>
      <div className="inv-sitio" data-tono={sitio.tono} role="status" data-testid="invitado-sitio">
        <b>{sitio.tono === "aire" && <i aria-hidden="true" />}{sitio.titulo}{dentro && e.programa?.desde && !e.programa.pausa && !e.programa.corte && <Reloj desde={e.programa.desde} />}</b>
        <span>{sitio.texto}</span>
      </div>
      <section className="inv-medio">
        {recado && <p className="inv-recado" role="alert" translate="no">{recado}</p>}
        {sinTocar && <button type="button" className="inv-boton">Toca aquí para oír</button>}
        {dentro ? (
          <ul className="inv-gente" data-cuantos={(e.programa?.gente.length ?? 0) + 2}>
            <Ficha nombre={e.programa?.yo.nombre || quien || "La Cabina"} principal micro={e.programa?.yo.micro ?? true} habla={e.hablan.includes("yo")} imagen={e.programa?.yo.camara ? e.imagen : null} />
            {e.programa?.gente.map((g) => <Ficha key={g.id} nombre={g.nombre} micro={g.micro} habla={e.hablan.includes(g.id)} imagen={null} />)}
            <Ficha nombre="Tú" tu micro={e.micro} habla={false} imagen={e.camara} micros={micro} />
          </ul>
        ) : (
          <Prueba micro={micro} camara={e.camara} abierto={e.micro} />
        )}
        {dentro && (
          <p className="inv-camino" data-camino={e.sinSenal ? "sin" : e.camino}>
            {e.sinSenal ? "Se fue tu señal. Volviendo…" : e.camino === "directo" ? "Se oyen directo, casi sin retraso." : e.camino === "pagina" ? "La voz pasa por nuestra página: llega un poquito después." : "Conectando el sonido…"}
          </p>
        )}
        {!dentro && e.sinSenal && <p className="inv-camino" data-camino="sin">Se fue tu señal. Volviendo…</p>}
        <ElegirMicro micro={micro} alCambiar={alCambiar} />
        {aviso && <p className="inv-aviso" role="alert">{aviso}</p>}
      </section>
      <nav className="inv-abajo" aria-label="Tus controles">
        <button type="button" className="inv-mando" aria-pressed={!!e.camara} onClick={() => void camara()} data-testid="invitado-camara">{e.camara ? <Camera aria-hidden="true" /> : <CameraOff aria-hidden="true" />}<span>Mi cámara</span></button>
        <button type="button" className="inv-micro" aria-pressed={e.micro} onClick={() => juntos.ponAbierto(!e.micro)} data-testid="invitado-micro">
          {e.micro ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}<span>{e.micro ? "Silenciarme" : "Abrir mi micrófono"}</span>
        </button>
        {dentro && <button type="button" className="inv-mando" aria-pressed={e.mano} onClick={() => juntos.ponMano(!e.mano)} data-testid="invitado-mano"><Hand aria-hidden="true" /><span>Pedir la palabra</span></button>}
        <button type="button" className="inv-mando" data-salir onClick={salir} data-testid="invitado-salir"><LogOut aria-hidden="true" /><span>Salir</span></button>
      </nav>
      {ventana}
    </>
  );
}

function Reloj({ desde }: { desde: number }) {
  const [, otra] = useState(0);
  useEffect(() => {
    const t = setInterval(() => otra((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.round((Date.now() - desde) / 1000)), d = (n: number) => String(n).padStart(2, "0");
  return <time translate="no">{s >= 3600 ? `${Math.floor(s / 3600)}:${d(Math.floor(s / 60) % 60)}:${d(s % 60)}` : `${d(Math.floor(s / 60))}:${d(s % 60)}`}</time>;
}

/** Cuánta fuerza tiene su voz, de 0 a 1, en la variable --n de la pieza. */
function useNivel(micro: React.RefObject<Micro | null> | undefined, abierto: boolean) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!micro) return;
    let cuadro = 0, n = 0;
    const datos = new Float32Array(1024);
    const mira = () => {
      cuadro = requestAnimationFrame(mira);
      const m = micro.current;
      if (!m || !ref.current) return;
      m.mide.getFloatTimeDomainData(datos);
      let s = 0;
      for (const x of datos) s += x * x;
      const db = 10 * Math.log10(s / datos.length + 1e-9), v = abierto ? Math.max(0, Math.min(1, (db + 58) / 42)) : 0;
      n = v > n ? v : n + (v - n) * 0.14;
      ref.current.style.setProperty("--n", n.toFixed(3));
      ref.current.toggleAttribute("data-habla", abierto && db > -40);
    };
    mira();
    return () => cancelAnimationFrame(cuadro);
  }, [micro, abierto]);
  return ref;
}

function Imagen({ flujo, espejo }: { flujo: MediaStream; espejo?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = flujo;
  }, [flujo]);
  return <video ref={ref} autoPlay playsInline muted data-espejo={espejo || undefined} />;
}

function Ficha({ nombre, principal, tu, micro, habla, imagen, micros }: { nombre: string; principal?: boolean; tu?: boolean; micro: boolean; habla: boolean; imagen: MediaStream | null; micros?: React.RefObject<Micro | null> }) {
  const nivel = useNivel(micros, micro);
  return (
    <li ref={(el) => void (nivel.current = el)} className="inv-ficha" data-principal={principal || undefined} data-tu={tu || undefined} data-habla={habla || undefined} data-testid={tu ? "invitado-yo" : undefined}>
      {imagen ? <Imagen flujo={imagen} espejo={tu} /> : <span className="inv-cara" translate="no">{tu ? <Mic aria-hidden="true" /> : inicial(nombre)}</span>}
      <b>{!micro && <MicOff aria-label="Micrófono cerrado" />}{tu ? "Tú" : <span translate="no">{nombre}</span>}</b>
    </li>
  );
}

function Prueba({ micro, camara, abierto }: { micro: React.RefObject<Micro | null>; camara: MediaStream | null; abierto: boolean }) {
  const nivel = useNivel(micro, abierto);
  return (
    <div className="inv-prueba" ref={(el) => void (nivel.current = el)}>
      {camara && <div className="inv-espejo"><Imagen flujo={camara} espejo /></div>}
      <b>Mientras tanto, prueba tu voz</b>
      <div className="inv-barras" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--i": i / 24 } as CSSProperties} />)}</div>
      <p>{abierto ? "Di algo: si las barras se mueven, tu micrófono funciona." : "Tu micrófono está cerrado."}</p>
    </div>
  );
}

/** Si el aparato tiene más de un micrófono (unos audífonos con el suyo, por ejemplo), puede cambiar sin salir. */
function ElegirMicro({ micro, alCambiar }: { micro: React.RefObject<Micro | null>; alCambiar: (id: string) => Promise<void> }) {
  const [lista, setLista] = useState<{ id: string; nombre: string }[]>([]), [cual, setCual] = useState(""), [ocupado, setOcupado] = useState(false);
  const mira = useCallback(() => {
    void losMicros().then(setLista, () => undefined);
    setCual(micro.current?.flujo.getAudioTracks()[0]?.getSettings().deviceId ?? "");
  }, [micro]);
  useEffect(() => {
    mira();
    navigator.mediaDevices.addEventListener?.("devicechange", mira);
    return () => navigator.mediaDevices.removeEventListener?.("devicechange", mira);
  }, [mira]);
  if (lista.length < 2) return null;
  return (
    <label className="inv-elige">
      <Mic aria-hidden="true" /><span>Tu micrófono</span>
      <select value={lista.some((x) => x.id === cual) ? cual : ""} disabled={ocupado} onChange={(x) => (setOcupado(true), void alCambiar(x.target.value).catch(() => undefined).finally(() => (setOcupado(false), mira())))} translate="no" data-testid="invitado-elige">
        {!lista.some((x) => x.id === cual) && <option value="" />}
        {lista.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
      </select>
    </label>
  );
}

// ---------------------------------------------------------------- 4. la despedida
function Despedida({ estado, otraVez }: { estado: Estado; otraVez: () => void }) {
  const [titulo, texto, vuelve] =
    estado.porque === "fuera" ? ["Gracias por acompañarnos", "Tu parte en el programa terminó.", false]
      : estado.porque === "llena" ? ["Hay mucha gente esperando", "Prueba otra vez en unos minutos.", true]
        : estado.porque === "otra" ? ["Abriste el enlace en otra pantalla", "El programa sigue allá. Aquí ya puedes cerrar.", true]
          : ["Saliste del programa", "Gracias por acompañarnos. Con el mismo enlace puedes volver.", true];
  return (
    <section className="inv-medio inv-centro" data-testid="invitado-fin">
      <h1>{titulo}</h1>
      <p>{texto}</p>
      {vuelve && <button type="button" className="inv-boton" onClick={otraVez}><RotateCcw aria-hidden="true" />Volver a entrar</button>}
      <Link href="/radio" className="inv-suave"><Headphones aria-hidden="true" />Escuchar la radio</Link>
    </section>
  );
}
