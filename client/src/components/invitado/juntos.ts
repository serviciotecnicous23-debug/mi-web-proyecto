/**
 * El lado del invitado en el programa entre varios (shared/invitado.ts): entra con el enlace, espera a que la Cabina lo deje pasar y habla.
 * Siempre llama la Cabina; aquí se contesta. Lo que se dicen sus aparatos (dentro de «r», el servidor no lo mira):
 * - de la Cabina: `oferta`, `camino`, `estado` (cómo va el programa y quiénes están), `hablan` (quién habla ahora) y `recado` («Vas tú»).
 * - de aquí: `respuesta`, `camino`, `otra` («llámame otra vez»), `mic`, `camara`, `mano`, `pantalla` y `recado`.
 * La voz va directo; si en segundo y medio no se logra, pasa por la página (relevo.ts) mientras se sigue intentando.
 */
import { RUTA_JUNTOS, empacaTrozo, leeTrozo, type AlInvitado, type DelInvitado, type PorQueNo, type Relevo } from "@shared/invitado";
import { aprietaDesde, loQueSabe, sueltaEn, type Aprieta, type Suelta } from "./relevo";

export const CAMINOS: RTCConfiguration = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }], bundlePolicy: "max-bundle" };
const ESPERA_DIRECTO = 1500;

export type Programa = {
  fase: "lista" | "aire" | "graba"; privado: boolean; titulo: string; desde: number | null;
  /** La cuenta atrás antes de salir o de grabar; la grabación en pausa; y si a la Cabina se le cortó la emisora. */
  pronto: "" | "aire" | "graba"; pausa: boolean; corte: boolean;
  /** Si su voz sale en el programa. */
  tu: boolean; yo: { nombre: string; micro: boolean; camara: boolean }; gente: { id: string; nombre: string; micro: boolean }[];
};
export type Estado = {
  etapa: "entrando" | "espera" | "dentro" | "fuera"; porque: PorQueNo | "adios" | null;
  cabina: boolean; quien: string; programa: Programa | null; hablan: string[];
  camino: "buscando" | "directo" | "pagina"; sinSenal: boolean;
  recado: { texto: string; n: number } | null; imagen: MediaStream | null;
  micro: boolean; camara: MediaStream | null; mano: boolean;
};
const INICIO: Estado = {
  etapa: "entrando", porque: null, cabina: false, quien: "", programa: null, hablan: [], camino: "buscando", sinSenal: false,
  recado: null, imagen: null, micro: true, camara: null, mano: false,
};

/** Lo que pide este aparato al recibir: la mezcla del programa puede traer música, así que va en estéreo y con más detalle. */
export function afina(sdp: string, pide: Record<string, string>): string {
  const pt = /a=rtpmap:(\d+) opus\/48000\/2/i.exec(sdp)?.[1];
  if (!pt) return sdp;
  const linea = new RegExp(`a=fmtp:${pt} ([^\\r\\n]*)`), antes = linea.exec(sdp);
  const todo = new Map((antes?.[1] ?? "").split(";").map((x) => x.trim().split("=") as [string, string]).filter(([k]) => k));
  for (const [k, v] of Object.entries(pide)) todo.set(k, v);
  const nueva = `a=fmtp:${pt} ${[...todo].map(([k, v]) => `${k}=${v}`).join(";")}`;
  return antes ? sdp.replace(linea, nueva) : sdp.replace(new RegExp(`(a=rtpmap:${pt} [^\\r\\n]*)`), `$1\r\n${nueva}`);
}
const MEZCLA = { stereo: "1", "sprop-stereo": "0", maxaveragebitrate: "128000", useinbandfec: "1", usedtx: "0" };

export type Micro = { flujo: MediaStream; ctx: AudioContext; entrada: GainNode; mide: AnalyserNode };

export function hazJuntos({ codigo, clave, nombre, aparato, suena }: { codigo: string; clave: string; nombre: string; aparato: "telefono" | "computadora"; suena: (f: MediaStream, cual: "directo" | "pagina") => void }) {
  let e: Estado = INICIO;
  const oyen = new Set<() => void>();
  const pon = (x: Partial<Estado>) => {
    e = { ...e, ...x };
    oyen.forEach((f) => f());
  };

  let ws: WebSocket | null = null, cerrado = false, intento = 0, reloj = 0, ultimo = 0, yaEntro = false, sabe: Relevo = 0, pagina = true, laCabinaSabe: Relevo = 0;
  const manda = (m: DelInvitado | object) => void (ws?.readyState === WebSocket.OPEN && ws.send(JSON.stringify(m)));
  const dile = (r: object) => manda({ t: "r", r });

  // ------------------------------------------------------------ el directo
  type Union = { pc: RTCPeerConnection; n: number; audio: RTCRtpSender | null; video: RTCRtpSender | null; espera: RTCIceCandidateInit[]; lista: boolean };
  let u: Union | null = null, desde = 0, conDirecto = false;
  const suelta1 = () => {
    if (!u) return;
    u.pc.onconnectionstatechange = u.pc.ontrack = u.pc.onicecandidate = null;
    u.pc.close();
    u = null;
  };
  function directo(si: boolean) {
    if (conDirecto !== si) desde = performance.now();
    conDirecto = si;
    caminos();
  }
  async function oferta(n: number, sdp: string) {
    if (!u || u.n !== n) {
      suelta1();
      const pc = new RTCPeerConnection(CAMINOS), yo: Union = (u = { pc, n, audio: null, video: null, espera: [], lista: false });
      desde = performance.now();
      pc.onicecandidate = (x) => x.candidate && u === yo && dile({ k: "camino", n, c: x.candidate.toJSON() });
      // (el camino de la imagen se abre siempre; si hay cámara lo dice la Cabina en «estado»)
      pc.ontrack = ({ track }) => (track.kind === "audio" ? suena(new MediaStream([track]), "directo") : pon({ imagen: new MediaStream([track]) }));
      pc.onconnectionstatechange = () => {
        if (u !== yo) return;
        if (pc.connectionState === "connected") directo(true);
        else if (pc.connectionState === "failed" || pc.connectionState === "disconnected") directo(false);
      };
    }
    const yo = u!;
    try {
      await yo.pc.setRemoteDescription({ type: "offer", sdp });
      for (const t of yo.pc.getTransceivers()) {
        if (t.currentDirection === "stopped") continue;
        t.direction = "sendrecv";
        const cual = t.receiver.track.kind === "audio" ? "audio" : "video";
        yo[cual] = t.sender;
      }
      await yo.audio?.replaceTrack(micro?.flujo.getAudioTracks()[0] ?? null);
      await yo.video?.replaceTrack(e.camara?.getVideoTracks()[0] ?? null);
      const r = await yo.pc.createAnswer(), fina = afina(r.sdp ?? "", MEZCLA);
      await yo.pc.setLocalDescription({ type: "answer", sdp: fina }).catch(() => yo.pc.setLocalDescription(r));
      if (u !== yo) return;
      dile({ k: "respuesta", n, sdp: yo.pc.localDescription?.sdp ?? fina });
      yo.lista = true;
      for (const c of yo.espera.splice(0)) void yo.pc.addIceCandidate(c).catch(() => undefined);
      void limita(yo.audio, 96_000, "high");
      void limita(yo.video, 450_000, "low");
    } catch (err) {
      console.warn("[invitado] no se pudo contestar", err);
      if (u === yo) dile({ k: "otra", n });
    }
  }
  async function limita(s: RTCRtpSender | null, maxBitrate: number, priority: RTCPriorityType) {
    if (!s) return;
    try {
      const p = s.getParameters();
      if (!p.encodings?.length) return;
      Object.assign(p.encodings[0], { maxBitrate, priority, networkPriority: priority });
      await s.setParameters(p);
    } catch {
      /* queda como lo trae el navegador */
    }
  }

  // ------------------------------------------------------------ por la página
  let micro: Micro | null = null, sale: Aprieta | null = null, entra: Suelta | null = null, abriendo = false, cuenta = 0, oyePagina = 0;
  function caminos() {
    const dentro = e.etapa === "dentro", falta = dentro && !conDirecto && performance.now() - desde > ESPERA_DIRECTO;
    const puede = pagina && sabe > 0 && laCabinaSabe > 0 && ws?.readyState === WebSocket.OPEN;
    sale?.pon(falta && puede && e.micro, sabe === 2 && laCabinaSabe === 2);
    const camino = conDirecto ? "directo" : falta && puede ? "pagina" : "buscando";
    if (camino !== e.camino) pon({ camino });
  }
  async function llegaTrozo(b: Uint8Array) {
    const t = leeTrozo(b);
    if (!t || !micro) return;
    oyePagina = performance.now();
    if (!entra) {
      if (abriendo) return;
      abriendo = true;
      const por = micro.ctx.createMediaStreamDestination();
      try {
        entra = await sueltaEn(micro.ctx, por);
        suena(por.stream, "pagina");
      } catch {
        return;
      } finally {
        abriendo = false;
      }
    }
    entra.llega(t);
  }

  // ------------------------------------------------------------ la conexión
  function alLlegar(m: AlInvitado) {
    if (m.t === "hola") {
      yaEntro = true;
      intento = 0;
      pagina = m.pagina;
      pon({ etapa: m.dentro ? "dentro" : "espera", cabina: m.cabina, quien: m.quien || e.quien, sinSenal: false });
      if (m.dentro) desde ||= performance.now();
      cuentaLoMio();
      // (vuelve de un corte: si lo directo ya no estaba, que la Cabina llame otra vez)
      if (m.dentro && m.cabina && !conDirecto) dile({ k: "otra", n: u?.n ?? 0 });
    } else if (m.t === "cabina") {
      pon({ cabina: m.si });
      if (m.si) cuentaLoMio();
    } else if (m.t === "dentro") {
      if (m.si) desde = performance.now();
      else (suelta1(), (conDirecto = false));
      pon({ etapa: m.si ? "dentro" : "espera", programa: m.si ? e.programa : null, hablan: [], imagen: null });
      cuentaLoMio();
    } else if (m.t === "pagina") pagina = m.si;
    else if (m.t === "no") termina(m.porque);
    else if (m.t === "r") delRecado(m.r as Record<string, unknown>);
  }
  const cuentaLoMio = () => dile({ k: "soy", mic: e.micro, camara: !!e.camara, mano: e.mano });
  function delRecado(r: Record<string, unknown>) {
    if (r.k === "oferta" && typeof r.sdp === "string") void oferta(Number(r.n) || 0, r.sdp);
    else if (r.k === "camino" && u && r.n === u.n) {
      const c = r.c as RTCIceCandidateInit;
      if (u.lista) void u.pc.addIceCandidate(c).catch(() => undefined);
      else u.espera.push(c);
    } else if (r.k === "estado") {
      const p = r as unknown as Programa & { r?: Relevo; hace?: number | null };
      laCabinaSabe = p.r ?? 0;
      pon({ programa: { fase: p.fase, pronto: p.pronto || "", pausa: !!p.pausa, corte: !!p.corte, privado: !!p.privado, titulo: p.titulo || "", desde: typeof p.hace === "number" ? Date.now() - p.hace : null, tu: !!p.tu, yo: p.yo, gente: p.gente ?? [] } });
    } else if (r.k === "hablan" && Array.isArray(r.l)) pon({ hablan: r.l as string[] });
    else if (r.k === "recado" && typeof r.x === "string") pon({ recado: { texto: r.x.slice(0, 200), n: (e.recado?.n ?? 0) + 1 } });
    else if (r.k === "mano" && !r.si) pon({ mano: false });
  }
  function termina(porque: Estado["porque"]) {
    cerrado = true;
    clearInterval(reloj);
    suelta1();
    sale?.quita();
    entra?.quita();
    ws?.close();
    pon({ etapa: "fuera", porque, programa: null, imagen: null, hablan: [] });
  }
  function conecta() {
    if (cerrado) return;
    const w = (ws = new WebSocket(`${location.origin.replace(/^http/, "ws")}${RUTA_JUNTOS}`));
    w.binaryType = "arraybuffer";
    ultimo = performance.now();
    w.onopen = () => manda({ t: "hola", soy: "invitado", codigo, clave, nombre, aparato, r: sabe });
    w.onmessage = ({ data }) => {
      ultimo = performance.now();
      if (ws !== w || data === ".") return;
      if (typeof data !== "string") return void llegaTrozo(new Uint8Array(data as ArrayBuffer));
      try {
        alLlegar(JSON.parse(data) as AlInvitado);
      } catch (err) {
        console.warn("[invitado] mensaje raro", err);
      }
    };
    w.onclose = (x) => {
      if (ws !== w || cerrado) return;
      ws = null;
      caminos();
      intento++;
      // (1012: la web se está publicando y el servidor nuevo ya espera)
      setTimeout(conecta, x.code === 1012 ? 250 : Math.min(8000, 400 * 1.7 ** intento));
      if (!yaEntro || intento > 2) pon({ sinSenal: true });
    };
  }
  function late() {
    if (ws?.readyState === WebSocket.OPEN) {
      if (performance.now() - ultimo > 24_000) ws.close();
      else if (performance.now() - ultimo > 9_000) ws.send(".");
    }
    caminos();
  }

  return {
    estado: () => e,
    oye: (f: () => void) => (oyen.add(f), () => void oyen.delete(f)),
    async entra() {
      sabe = await loQueSabe();
      conecta();
      reloj = window.setInterval(late, 500);
    },
    async ponMicro(m: Micro) {
      micro = m;
      await u?.audio?.replaceTrack(m.flujo.getAudioTracks()[0] ?? null);
      sale?.quita();
      sale = null;
      if (sabe > 0)
        sale = await aprietaDesde(m.ctx, m.entrada, ({ opus, datos }) => {
          if (ws && ws.readyState === WebSocket.OPEN && ws.bufferedAmount < 12_000) ws.send(empacaTrozo({ opus, n: 0, cuenta: cuenta++, datos }));
        }).catch(() => null);
      caminos();
    },
    ponAbierto(si: boolean) {
      for (const t of micro?.flujo.getAudioTracks() ?? []) t.enabled = si;
      pon({ micro: si });
      dile({ k: "mic", si });
      caminos();
    },
    async ponCamara(f: MediaStream | null) {
      for (const t of e.camara?.getTracks() ?? []) t.stop();
      pon({ camara: f });
      await u?.video?.replaceTrack(f?.getVideoTracks()[0] ?? null).catch(() => undefined);
      dile({ k: "camara", si: !!f });
    },
    ponMano(si: boolean) {
      pon({ mano: si });
      dile({ k: "mano", si });
    },
    pantalla: (si: boolean) => dile({ k: "pantalla", si }),
    sal() {
      manda({ t: "adios" });
      termina("adios");
    },
    /** Para las pruebas: qué camino usa y cuándo llegó algo por la página. */
    _: () => ({ pc: u?.pc ?? null, conDirecto, oyePagina, sabe, laCabinaSabe, pagina }),
  };
}
export type Juntos = ReturnType<typeof hazJuntos>;
