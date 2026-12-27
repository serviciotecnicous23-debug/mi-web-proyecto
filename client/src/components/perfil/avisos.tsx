// «Avisos» (26-dic-2026): los avisos en este aparato (los mismos de Jerusalén en línea) y qué correos recibes. Cada
// interruptor de los correos se guarda solo y marca «Guardado» debajo; si no cargan, no se muestran encendidos a ciegas.
// (27-dic-2026) «Activados» solo si el servidor dice que la suscripción de este aparato es de la cuenta de ahora: en un
// teléfono que usan varios puede ser de otra persona (lib/avisos-telefono.ts).
import { Fragment, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellOff, BellRing, Check, CircleAlert, Loader2, Mail, MonitorSmartphone, RefreshCw, Smartphone } from "lucide-react";
import { aparatoDe } from "@shared/app-movil";
import { Cargando, VentanaLado } from "@/components/admin/campos";
import { Switch } from "@/components/ui/switch";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import { useToast } from "@/hooks/use-toast";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { esDeEstaCuenta, navegadorConAvisos, registrarTrabajadorSiFalta } from "@/lib/avisos-telefono";
import { enLaApp } from "@/lib/en-la-app";
import { pedir } from "@/lib/pedir";
import { estadoDelTelefono, type CuentaPropia } from "@/lib/perfil";
import "./perfil.css";

export function VentanaAvisos({ user, alCerrar, alAgregarCorreo }: { user: CuentaPropia; alCerrar: () => void; alAgregarCorreo: () => void }) {
  return (
    <VentanaLado titulo="Avisos" detalle="Qué correos y avisos recibes." icono={Bell} alCerrar={alCerrar} testId="ventana-avisos">
      {() => ({
        cuerpo: (
          <>
            <EnEsteAparato cuenta={user.id} />
            <PorCorreo user={user} alAgregarCorreo={alAgregarCorreo} />
          </>
        ),
        pie: null,
      })}
    </VentanaLado>
  );
}

/**
 * Dónde se vuelven a permitir los avisos bloqueados. En el iPhone solo llegan desde el ícono de la pantalla de inicio, sin
 * barra de dirección: el permiso está en sus Ajustes, con el nombre corto de client/public/manifest.json. Igual en un
 * Android que la abre desde su ícono. En los demás, junto a la dirección.
 */
function dondeSePermiten(): string {
  const aparato = aparatoDe(navigator.userAgent, navigator.maxTouchPoints);
  if (aparato === "iphone") return "Los avisos están bloqueados en este aparato. Para permitirlos, abre Ajustes → Notificaciones → «Avivando» y activa «Permitir notificaciones».";
  if (aparato === "android" && window.matchMedia?.("(display-mode: standalone)").matches) return "Los avisos están bloqueados en este aparato. Para permitirlos, abre la configuración del teléfono → Aplicaciones → «Avivando» → Notificaciones.";
  return "Tu navegador tiene los avisos bloqueados para esta página. Para permitirlos, toca el ícono junto a la dirección (el candado o el de ajustes) y permite las notificaciones.";
}

/** Los avisos en este aparato (teléfono o computadora). Dentro de la aplicación, o si el servidor no los tiene encendidos, no se muestra. */
function EnEsteAparato({ cuenta }: { cuenta: number }) {
  const push = usePushNotifications();
  const { toast } = useToast();
  const soportado = navegadorConAvisos();
  // null mientras se averigua (así no asoma «Activar» a quien ya los tiene); true solo si el servidor confirma que la
  // suscripción de este navegador es de esta cuenta: en un teléfono que usan varios puede ser de otra persona, o de nadie
  const [suscrito, setSuscrito] = useState<boolean | null>(null);
  // el servidor no contestó de quién es: no se dice «activados» ni se ofrece «Activar» a ciegas
  const [sinRespuesta, setSinRespuesta] = useState(false);
  // si el trabajador de fondo no está listo en 8 segundos (internet lento en la primera visita, o uno que no se pudo
  // instalar), no se queda «Cargando…»: se dice y se puede reintentar. Si contesta después, se arregla solo.
  const [sinTrabajador, setSinTrabajador] = useState(false);
  const [intento, setIntento] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState(false);
  const clave = useQuery<{ configured: boolean }>({
    queryKey: ["/api/push/vapid-key"],
    queryFn: async () => {
      const r = await fetch("/api/push/vapid-key");
      return r.ok ? r.json() : { configured: false };
    },
    staleTime: 10 * 60_000,
    retry: false,
    enabled: !enLaApp(),
  });
  useEffect(() => {
    if (!soportado) return;
    let vivo = true;
    setSuscrito(null);
    setSinRespuesta(false);
    const espera = window.setTimeout(() => vivo && setSinTrabajador(true), 8000);
    const contesto = () => {
      window.clearTimeout(espera);
      setSinTrabajador(false);
    };
    (async () => {
      // «Reintentar»: si el trabajador de fondo no quedó registrado al abrir la página (main.tsx solo lo anota en la
      // consola), se registra otra vez antes de esperarlo
      if (intento > 0 && !(await registrarTrabajadorSiFalta())) {
        if (vivo) {
          window.clearTimeout(espera);
          setSinTrabajador(true);
        }
        return;
      }
      const registro = await navigator.serviceWorker.ready;
      if (!vivo) return;
      contesto();
      const s = await registro.pushManager.getSubscription();
      const mia = s ? await esDeEstaCuenta(s.endpoint) : false;
      if (!vivo) return;
      if (mia === null) setSinRespuesta(true);
      else setSuscrito(mia);
    })().catch(() => {
      if (!vivo) return;
      contesto();
      setSuscrito(false);
    });
    return () => {
      vivo = false;
      window.clearTimeout(espera);
    };
  }, [soportado, intento, cuenta]);

  // el permiso se lee al dibujar: «Ya los permití» vuelve a dibujar y a mirar todo
  const permiso = soportado ? Notification.permission : push.permission;
  const estado = estadoDelTelefono({ configurado: clave.isError ? false : clave.data?.configured, enLaApp: enLaApp(), soportado, sinTrabajador, permiso, suscrito });
  if (estado === "en-la-app" || estado === "sin-servidor") return null;

  const reintentar = () => {
    setSinTrabajador(false);
    setIntento((n) => n + 1);
  };
  const yaLosPermiti = () => {
    reintentar();
    if (Notification.permission === "denied") toast({ title: "Los avisos siguen bloqueados.", description: "Si ya los permitiste, recarga la página." });
  };

  const activar = async () => {
    setOcupado(true);
    setFallo(false);
    // la suscripción que ya tenga este navegador se manda otra vez (si era de otra cuenta, pasa a esta); si no hay, se crea
    const ok = await push.subscribe();
    setOcupado(false);
    if (ok) setSuscrito(true);
    // si dijo que no en la pregunta del navegador, ya sale el aviso de bloqueados
    else if (typeof Notification === "undefined" || Notification.permission !== "denied") setFallo(true);
  };
  const apagar = async () => {
    setOcupado(true);
    setFallo(false);
    if (await push.unsubscribe()) setSuscrito(false);
    setOcupado(false);
  };

  return (
    <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-avisos-telefono" data-testid="avisos-telefono">
      <h3 id="pf-avisos-telefono" className="pf-h3"><i aria-hidden="true"><MonitorSmartphone /></i>En este aparato</h3>
      {estado === "cargando" && !sinRespuesta && <p className="pf-cargando" role="status"><Loader2 className="animate-spin" aria-hidden="true" />Cargando…</p>}
      {estado === "cargando" && sinRespuesta && (
        <div className="pf-nota" data-tono="mal" data-testid="avisos-telefono-error">
          <CircleAlert aria-hidden="true" />
          <div>
            <p>No pudimos cargar tus avisos.</p>
            <button type="button" className="ps-suave" onClick={reintentar} data-testid="avisos-telefono-preguntar">
              <RefreshCw aria-hidden="true" />Reintentar
            </button>
          </div>
        </div>
      )}
      {estado === "apagado" && (
        <button type="button" className="ps-boton pf-ancho" onClick={() => void activar()} disabled={ocupado} data-testid="avisos-activar">
          {ocupado ? <Loader2 className="animate-spin" aria-hidden="true" /> : <BellRing aria-hidden="true" />}Activar avisos en este aparato
        </button>
      )}
      {estado === "activado" && (
        <div className="pf-nota" data-tono="bien" data-testid="avisos-activos">
          <Check aria-hidden="true" />
          <div>
            <p>Los avisos están activados en este aparato.</p>
            <button type="button" className="ps-suave" onClick={() => void apagar()} disabled={ocupado} data-testid="avisos-apagar">
              {ocupado ? <Loader2 className="animate-spin" aria-hidden="true" /> : <BellOff aria-hidden="true" />}Apagar los avisos
            </button>
          </div>
        </div>
      )}
      {estado === "bloqueado" && (
        <div className="pf-nota" data-testid="avisos-bloqueados">
          <BellOff aria-hidden="true" />
          <div>
            <p>{dondeSePermiten()}</p>
            <button type="button" className="ps-suave" onClick={yaLosPermiti} data-testid="avisos-ya-permitidos">
              <RefreshCw aria-hidden="true" />Ya los permití
            </button>
          </div>
        </div>
      )}
      {estado === "sin-navegador" && (
        <p className="pf-nota" data-tono="info" data-testid="avisos-sin-navegador"><Smartphone aria-hidden="true" /><span>Este navegador no permite avisos. En iPhone: abre la página en Safari, toca Compartir → «Agregar a inicio» y entra desde ese ícono.</span></p>
      )}
      {estado === "sin-trabajador" && (
        <div className="pf-nota" data-tono="info" data-testid="avisos-sin-trabajador">
          <CircleAlert aria-hidden="true" />
          <div>
            <p>No pudimos preparar los avisos en este navegador. Toca «Reintentar»; si sigue igual, recarga la página.</p>
            <button type="button" className="ps-suave" onClick={reintentar} data-testid="avisos-telefono-reintentar">
              <RefreshCw aria-hidden="true" />Reintentar
            </button>
          </div>
        </div>
      )}
      {fallo && <p className="pf-error" role="alert" data-testid="avisos-fallo"><CircleAlert aria-hidden="true" />No se pudieron activar. Intenta otra vez.</p>}
      <p className="pf-letra mt-0!">Jerusalén en línea usa estos mismos avisos: si los apagas aquí, se apagan también allá.</p>
    </section>
  );
}

type ClaveCorreo = "emailNotifyAcademia" | "emailNotifyDirectMessage" | "emailNotifyNewCourse" | "emailNotifyEventReminder" | "emailNotifyAccountApproved";
type Preferencias = Partial<Record<ClaveCorreo, boolean | null>>;
const LLAVE = ["/api/email-preferences"];

const CORREOS: { clave: ClaveCorreo; nombre: string; detalle: string }[] = [
  { clave: "emailNotifyAcademia", nombre: "Recordatorios de la academia", detalle: "Recibir un correo cuando te falte un paso o lleves días sin estudiar." },
  { clave: "emailNotifyDirectMessage", nombre: "Mensajes directos", detalle: "Recibir un correo cuando alguien te envíe un mensaje directo." },
  { clave: "emailNotifyNewCourse", nombre: "Nuevos cursos", detalle: "Recibir un correo cuando se publique un nuevo curso o capacitación." },
  { clave: "emailNotifyEventReminder", nombre: "Al anotarte a un evento", detalle: "Recibir un correo de confirmación cuando te anotes a un evento." },
  { clave: "emailNotifyAccountApproved", nombre: "Cuando aprueben tu cuenta", detalle: "Recibir un correo cuando la Administración apruebe tu cuenta." },
];

/** Los correos que recibes. Lo que nunca se eligió llega vacío del servidor y cuenta como encendido (así se mandan). */
function PorCorreo({ user, alAgregarCorreo }: { user: CuentaPropia; alAgregarCorreo: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const academia = useAcademiaVisible();
  const [guardando, setGuardando] = useState<Partial<Record<ClaveCorreo, boolean>>>({});
  const [listo, setListo] = useState<{ clave: ClaveCorreo; vez: number } | null>(null);
  const prefs = useQuery<Preferencias>({
    queryKey: LLAVE,
    queryFn: () => pedir<Preferencias>("GET", "/api/email-preferences"),
    enabled: !!user.email,
    retry: 1,
  });
  // la marca de «Guardado» se queda un rato debajo del que cambiaste
  useEffect(() => {
    if (!listo) return;
    const t = window.setTimeout(() => setListo(null), 2500);
    return () => window.clearTimeout(t);
  }, [listo]);

  const cambiar = async (clave: ClaveCorreo, valor: boolean) => {
    // una lectura que ya iba en camino traería el valor de antes y pisaría este cambio (el interruptor saltaba, o quedaba
    // encendido aunque el servidor ya lo tenía apagado y había dicho «Guardado»): se detiene antes de poner el nuevo
    await qc.cancelQueries({ queryKey: LLAVE });
    qc.setQueryData<Preferencias>(LLAVE, (p) => ({ ...p, [clave]: valor }));
    setGuardando((g) => ({ ...g, [clave]: true }));
    try {
      const nuevas = await pedir<Preferencias>("PATCH", "/api/email-preferences", { [clave]: valor });
      // solo lo que cambió: si a la vez se guarda otro, no se pisa
      qc.setQueryData<Preferencias>(LLAVE, (p) => ({ ...p, [clave]: nuevas?.[clave] ?? valor }));
      setListo({ clave, vez: Date.now() });
    } catch {
      qc.setQueryData<Preferencias>(LLAVE, (p) => ({ ...p, [clave]: !valor }));
      toast({ title: "No se pudo guardar la preferencia.", description: "Revisa tu conexión e inténtalo otra vez.", variant: "destructive" });
    } finally {
      setGuardando((g) => ({ ...g, [clave]: false }));
    }
  };

  const lista = CORREOS.filter((c) => (c.clave !== "emailNotifyAcademia" || academia) && (c.clave !== "emailNotifyAccountApproved" || !!user.pendienteRevision));
  return (
    <section className="ps-tarjeta pf-bloque" aria-labelledby="pf-correos" data-testid="avisos-correo">
      <h3 id="pf-correos" className="pf-h3"><i aria-hidden="true"><Mail /></i>Por correo</h3>
      {!user.email ? (
        <div className="pf-nota" data-testid="avisos-sin-correo">
          <CircleAlert aria-hidden="true" />
          <div>
            <p>Agrega tu correo en «Mis datos» para recibirlos.</p>
            <button type="button" className="ps-suave" onClick={alAgregarCorreo} data-testid="avisos-agregar-correo"><Mail aria-hidden="true" />Agregar mi correo</button>
          </div>
        </div>
      ) : prefs.isLoading ? (
        <Cargando que="tus avisos" />
      ) : prefs.isError || !prefs.data ? (
        <div className="pf-nota" data-tono="mal" data-testid="avisos-correo-error">
          <CircleAlert aria-hidden="true" />
          <div>
            <p>No pudimos cargar tus avisos.</p>
            <button type="button" className="ps-suave" onClick={() => void prefs.refetch()} disabled={prefs.isFetching} data-testid="avisos-reintentar">
              {prefs.isFetching ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}Reintentar
            </button>
          </div>
        </div>
      ) : (
        lista.map((c) => (
          <div key={c.clave} className="ca-si pf-correo" data-testid={`aviso-correo-${c.clave}`}>
            <label htmlFor={`pf-${c.clave}`}><b>{c.nombre}</b><small>{c.detalle}</small></label>
            <Switch id={`pf-${c.clave}`} checked={prefs.data?.[c.clave] !== false} disabled={!!guardando[c.clave]} onCheckedChange={(v: boolean) => void cambiar(c.clave, v)} data-testid={`switch-${c.clave}`} />
            {/* «Guardado»: una marca debajo del interruptor, fuera del flujo (perfil.css), así no le quita ancho a la frase ni
                alto a la fila; la palabra es para el lector de pantalla. La región viva está desde antes y solo cambia su
                texto: así el lector de pantalla (VoiceOver también) la lee. */}
            <span className="pf-guardado" role="status" data-testid={`guardado-${c.clave}`}>
              {listo?.clave === c.clave ? <Fragment key={listo.vez}><Check aria-hidden="true" /><span className="sr-only">Guardado</span></Fragment> : null}
            </span>
          </div>
        ))
      )}
    </section>
  );
}
