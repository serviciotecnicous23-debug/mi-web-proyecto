// «Quién eres» en «Mi perfil» (26-dic-2026): tu foto con su cámara siempre a la vista, tu nombre, tu rol y cómo está tu
// cuenta, tu iglesia, «Editar mis datos» y los avisos que te tocan (cuenta en revisión, correo sin confirmar o sin correo).
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Camera, ChevronRight, CircleAlert, Hourglass, HouseHeart, Loader2, Mail, MailWarning, Pencil, ShieldCheck } from "lucide-react";
import { RolDe } from "@/components/admin/personas-piezas";
import { nombreDe } from "@/components/comunidad/cita";
import { useToast } from "@/hooks/use-toast";
import { buzonDe, CUALQUIER_DIRECCION, esTopeDeEnlaces, topeDeTodasLasDirecciones, useCorreoActivo, valeParaLaDireccion } from "@/lib/correo";
import { iniciales } from "@/lib/iniciales";
import { pedir, type Fallo } from "@/lib/pedir";
import { lineaDeIglesia, pidioSerMaestro, type CuentaPropia } from "@/lib/perfil";
import { isAdminRole } from "@/lib/utils";
import { pareceCorreo } from "@shared/alias";
import { withAccents } from "@shared/labels";
import type { MiIglesia } from "@shared/mi-iglesia";
import "./perfil.css";

/**
 * Pedir otra vez el enlace para confirmar el correo (la misma ruta del aviso de arriba de la página). `correo`: la
 * dirección de la cuenta. (27-dic) Lo que pasó (salió, o el tope del día) vale para esa dirección: si la persona la
 * corrige en «Mis datos», el botón vuelve a estar listo, como en el servidor, que frena por dirección. El tope de la
 * cuenta no: vale para todas sus direcciones.
 */
export function useEnviarEnlace(correo: string | null | undefined) {
  const { toast } = useToast();
  const [enviando, setEnviando] = useState(false);
  // a qué dirección fue el último pedido y qué frase queda debajo del botón
  const [hecho, setHecho] = useState<{ para: string; frase: string } | null>(null);
  const actual = buzonDe(correo);
  const estado: "listo" | "enviando" | "enviado" = enviando ? "enviando" : hecho && valeParaLaDireccion(hecho.para, actual) ? "enviado" : "listo";
  const enviar = async () => {
    const para = actual;
    setEnviando(true);
    try {
      const datos = await pedir<{ message?: string }>("POST", "/api/resend-my-verification");
      setHecho({ para, frase: "Te enviamos el enlace: revisa tu correo" });
      toast({ title: "Correo enviado", description: datos?.message });
    } catch (e) {
      const fallo = e as Fallo;
      // (27-dic) el tope del día del freno no se arregla tocando otra vez: como el aviso de arriba (components/layout.tsx),
      // el mensaje va sin rojo, el botón queda apagado y debajo queda lo que dijo el servidor. Otro 429 (los frenos
      // generales de la web) pasa esperando un minuto: ese va como cualquier error y el botón sigue listo
      if (esTopeDeEnlaces(fallo.estado, fallo.datos)) {
        setHecho({ para: topeDeTodasLasDirecciones(fallo.datos) ? CUALQUIER_DIRECCION : para, frase: fallo.message });
        toast({ title: "No se pudo enviar el correo", description: fallo.message });
        return;
      }
      toast({ title: "No se pudo enviar el correo", description: fallo.message, variant: "destructive" });
    } finally {
      setEnviando(false);
    }
  };
  return { enviar, estado, frase: estado === "enviado" && hecho ? hecho.frase : null };
}

/**
 * El botón «Enviarme el enlace» y, debajo, la frase de que ya salió. La frase va en una región viva que está desde antes
 * (vacía) y solo cambia su texto: así el lector de pantalla la lee, también VoiceOver en el iPhone.
 * (27-dic-2026) El botón ya no se quita al enviarse: se queda apagado en su lugar, y el foco (o el cursor de VoiceOver)
 * sigue en él en vez de caer al principio de la página. Se apaga con aria-disabled y no con disabled: algunos navegadores
 * le quitan el foco a un botón que se apaga con disabled.
 */
export function BotonEnlace({ enlace, testId }: { enlace: ReturnType<typeof useEnviarEnlace>; testId: string }) {
  const apagado = enlace.estado !== "listo";
  return (
    <div>
      <button
        type="button"
        className="ps-suave pf-pedir-enlace"
        onClick={() => {
          if (!apagado) void enlace.enviar();
        }}
        aria-disabled={apagado || undefined}
        data-testid={testId}
      >
        {enlace.estado === "enviando" ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Mail aria-hidden="true" />}
        Enviarme el enlace
      </button>
      <p className="pf-enlace-enviado" role="status" data-testid={`${testId}-listo`}>{enlace.frase}</p>
    </div>
  );
}

const CINCO_MB = 5 * 1024 * 1024;

/** Subir la foto: lo que no sirve se dice antes de mandarlo, y si el servidor la rechaza, sale su mensaje. */
function useSubirFoto() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subir = async (archivo: File) => {
    setError(null);
    if (!archivo.type.startsWith("image/")) return setError("Solo se permiten imágenes.");
    if (archivo.size > CINCO_MB) return setError("La imagen no debe superar 5 MB.");
    setSubiendo(true);
    try {
      const datos = new FormData();
      datos.append("avatar", archivo);
      const res = await fetch("/api/upload/avatar", { method: "POST", body: datos, credentials: "include" }).catch(() => null);
      const respuesta = res ? await res.json().catch(() => null) : null;
      if (!res?.ok || !respuesta?.avatarUrl) {
        setError(typeof respuesta?.message === "string" && respuesta.message ? respuesta.message : "No se pudo subir la imagen.");
        return;
      }
      // la foto nueva se ve al momento, también en la barra de arriba
      qc.setQueryData(["/api/user"], (antes: unknown) => (antes && typeof antes === "object" ? { ...antes, avatarUrl: respuesta.avatarUrl } : antes));
      void qc.invalidateQueries({ queryKey: ["/api/user"] });
      toast({ title: "Foto actualizada", description: "Tu foto de perfil ha sido actualizada." });
    } finally {
      setSubiendo(false);
    }
  };
  return { subir, subiendo, error };
}

/** La foto, o las iniciales si no hay o no carga. Sin la marca de desactivada que pone FotoDeCuenta. */
export function Imagen({ url, nombre, clase }: { url?: string | null; nombre: string; clase?: string }) {
  const [rota, setRota] = useState(false);
  return url && !rota
    ? <img src={url} alt="" className={clase} onError={() => setRota(true)} />
    : <span className={clase ?? "pf-iniciales"} aria-hidden="true">{iniciales(nombre)}</span>;
}

const ESTADO = {
  revision: { s: "mirar", icono: Hourglass, texto: "En revisión" },
  aprobada: { s: "al-dia", icono: ShieldCheck, texto: "Cuenta aprobada" },
  desactivada: { s: "retirado", icono: Ban, texto: "Desactivada" },
} as const;

export function CabeceraPerfil({ user, alEditar }: { user: CuentaPropia; alEditar: (enfocar?: "email") => void }) {
  const foto = useSubirFoto();
  const entrada = useRef<HTMLInputElement>(null);
  const correoActivo = useCorreoActivo();
  const enlace = useEnviarEnlace(user.email);
  const nombre = nombreDe(user);
  const estado = ESTADO[user.pendienteRevision ? "revision" : user.isActive ? "aprobada" : "desactivada"];
  const IconoEstado = estado.icono;

  const elegida = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (archivo) void foto.subir(archivo);
  };

  return (
    <section className="ps-tarjeta pf-quien" aria-labelledby="pf-quien-nombre" data-testid="perfil-quien">
      <div className="pf-yo">
        <div className="pf-foto">
          <Imagen key={user.avatarUrl ?? ""} url={user.avatarUrl} nombre={nombre} />
          {foto.subiendo && <span className="pf-subiendo" aria-hidden="true"><Loader2 className="animate-spin" /></span>}
          <button type="button" className="pf-camara" onClick={() => entrada.current?.click()} disabled={foto.subiendo} aria-label="Cambiar mi foto" title="Cambiar mi foto" data-testid="button-change-avatar">
            <Camera aria-hidden="true" />
          </button>
          <input ref={entrada} type="file" accept="image/*" className="hidden" tabIndex={-1} aria-hidden="true" onChange={elegida} data-testid="input-avatar-file" />
        </div>
        <div>
          <h2 id="pf-quien-nombre" className="pf-nombre" translate="no" data-testid="text-profile-name">{nombre}</h2>
          <p className="pf-dato">
            {user.username && !pareceCorreo(user.username) && <span translate="no">{`@${user.username}`}</span>}
            {user.country && <span data-testid="text-profile-country">{withAccents(user.country)}</span>}
          </p>
          <div className="pf-chips">
            <RolDe rol={user.role} className="ps-pide" testId="perfil-rol" />
            <span className="pa-chip" data-s={estado.s} data-testid="badge-estado-cuenta"><IconoEstado aria-hidden="true" />{estado.texto}</span>
          </div>
        </div>
      </div>
      {/* la región viva está siempre (vacía mientras no sube nada) y solo cambia su texto: VoiceOver no lee una que aparece
          ya escrita. Vacía no suma otro hueco a la tarjeta (perfil.css, «cabecera») */}
      <p className="pf-estado-foto" role="status">{foto.subiendo ? "Subiendo tu foto…" : null}</p>
      {foto.error && <p className="pf-error" role="alert" data-testid="perfil-foto-error"><CircleAlert aria-hidden="true" />{foto.error}</p>}

      <FilaIglesia user={user} />

      <button type="button" className="ps-boton pf-ancho" onClick={() => alEditar()} data-testid="perfil-editar">
        <Pencil aria-hidden="true" />Editar mis datos
      </button>

      {user.pendienteRevision && (
        <div className="pf-nota" data-testid="perfil-en-revision">
          <Hourglass aria-hidden="true" />
          <div>
            <p>Tu cuenta está en revisión. Ya puedes estudiar en la academia; la comunidad, los mensajes y Jerusalén en línea se abren cuando la Administración la apruebe.</p>
            {pidioSerMaestro(user) && <p data-testid="perfil-pidio-maestro">Pediste entrar como maestro: la Administración lo revisa junto con tu cuenta.</p>}
          </div>
        </div>
      )}
      {user.email && !user.emailVerified && correoActivo === true && (
        <div className="pf-nota" data-tono="info" data-testid="perfil-confirmar-correo">
          <Mail aria-hidden="true" />
          <div>
            <p>Confirma tu correo: así podrás recuperar tu contraseña si la olvidas.</p>
            <BotonEnlace enlace={enlace} testId="perfil-enviar-enlace" />
          </div>
        </div>
      )}
      {!user.email && (
        <div className="pf-nota" data-testid="perfil-sin-correo">
          <MailWarning aria-hidden="true" />
          <div>
            <p>No tienes correo: si olvidas tu contraseña no la podrás recuperar.</p>
            <button type="button" className="ps-suave" onClick={() => alEditar("email")} data-testid="perfil-agregar-correo"><Mail aria-hidden="true" />Agregar mi correo</button>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * La iglesia: su nombre sale de la ficha pública de la iglesia. Quien no tiene, mira si pidió una con la misma llave de
 * «Mi iglesia» (panel-iglesia.tsx), también la cuenta en revisión, que puede pedir unirse. Nunca se pide /api/mi-iglesia
 * para la Administración: le trae todas las iglesias. Una cuenta en revisión nunca cuenta como Administración (`administra`
 * en server/admin-resumen.ts), así que a ella solo le trae su pedido.
 *
 * (27-dic-2026) Solo dice «Todavía no estás en una iglesia de la red» cuando lo sabe. Mientras no llega la respuesta dice
 * «Cargando…» (también sin internet, cuando la consulta queda en pausa) y, si falló, «No se pudo cargar.», como las otras
 * filas; en los dos casos lleva a «Mi iglesia», que dice lo que haya y deja probar otra vez. Y si /api/mi-iglesia ya trae
 * su iglesia (el pastor aceptó el pedido) pero la cuenta guardada en el navegador todavía no la tiene, la muestra como suya
 * y pide otra vez la cuenta, para que se pongan al día esta cabecera y el menú.
 */
function FilaIglesia({ user }: { user: CuentaPropia }) {
  const qc = useQueryClient();
  const administracion = isAdminRole(user.role);
  const suya = useQuery<{ name?: string | null } | null>({
    queryKey: ["/api/ministry-churches", user.churchId],
    queryFn: async () => {
      const r = await fetch(`/api/ministry-churches/${user.churchId}`, { credentials: "include" });
      return r.ok ? r.json() : null;
    },
    enabled: !!user.churchId,
    staleTime: 5 * 60_000,
    retry: false,
  });
  const buscaPedido = !user.churchId && !administracion;
  const pedido = useQuery<MiIglesia>({
    queryKey: ["/api/mi-iglesia", ""],
    queryFn: () => pedir<MiIglesia>("GET", "/api/mi-iglesia"),
    enabled: buscaPedido,
    staleTime: 60_000,
    // con mala señal, un solo fallo todavía no es «No se pudo cargar.»
    retry: 1,
  });
  // ya es de una iglesia aunque la cuenta guardada todavía no lo sepa. (A quien el servidor trata como Administración le
  // trae todas en `iglesias`: la de `iglesia` no es la suya.)
  const aceptadaId = buscaPedido && !pedido.data?.iglesias.length ? pedido.data?.iglesia?.id ?? null : null;
  useEffect(() => {
    if (aceptadaId != null) void qc.invalidateQueries({ queryKey: ["/api/user"] });
  }, [aceptadaId, qc]);

  const churchId = user.churchId ?? aceptadaId;
  // el nombre sale de la ficha pública; mientras llega, el que ya trajo «Mi iglesia», si es la misma iglesia
  const deLaRed = pedido.data?.iglesia;
  const nombre = suya.data?.name || (deLaRed && deLaRed.id === churchId ? deLaRed.nombre : null);
  const linea = lineaDeIglesia({ churchId, nombre, pendiente: pedido.data?.pendiente?.iglesia, administracion });
  if (!linea) return null;
  // solo se mira la consulta encendida: una apagada se queda pendiente para siempre. isPending y no isLoading: sin internet
  // la consulta queda en pausa, con isLoading en false, y todavía no se sabe nada
  const cargando = user.churchId ? suya.isPending && !nombre : buscaPedido && pedido.isPending;
  // el fallo, solo si no se sabe nada: una recarga que falla deja lo que ya se sabía (react-query lo guarda), que sigue
  // sirviendo
  const fallo = buscaPedido && pedido.isError && pedido.data === undefined;

  let estado: string = linea.estado;
  let enlace: string = linea.enlace;
  let titulo = "Mi iglesia";
  let partes: ReactNode = null;
  if (cargando || fallo) {
    estado = cargando ? "cargando" : "error";
    enlace = "/mi-iglesia";
    partes = <span>{cargando ? "Cargando…" : "No se pudo cargar."}</span>;
  } else if (linea.estado === "suya") partes = linea.nombre ? <span translate="no">{linea.nombre}</span> : null;
  else if (linea.estado === "pedida") {
    titulo = "Tu solicitud está en camino";
    partes = <><span>Pediste unirte a <b translate="no">{linea.nombre}</b>.</span><span>Esperando respuesta</span></>;
  } else partes = <><span>Todavía no estás en una iglesia de la red</span><span>Buscar una iglesia</span></>;

  return (
    <Link href={enlace} className="pf-iglesia" data-testid={`perfil-iglesia-${estado}`}>
      <i aria-hidden="true"><HouseHeart /></i>
      <span><b>{titulo}</b>{partes && <small>{partes}</small>}</span>
      <ChevronRight className="pf-flecha" aria-hidden="true" />
    </Link>
  );
}
