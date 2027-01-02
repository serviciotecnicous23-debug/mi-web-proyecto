import { toast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { idiomaActual, pedirCatalogo, t } from "@/idioma/contexto";
import { prepararAvisos } from "./app-avisos";
import { prepararWidgets } from "./app-widgets";
import { queryClient } from "./queryClient";

/**
 * La web dentro de la aplicación de Android. La vista web del teléfono no trae varias cosas que el navegador sí:
 * compartir, guardar un archivo e imprimir. Aquí se ponen con sus nombres de siempre (`navigator.share`, un enlace con
 * `download`, `window.print`) y las hace el teléfono con el complemento «Telefono» (app-movil/android). El resto de la web
 * no cambia, y lo que haya que arreglar se arregla aquí, sin publicar otra versión de la aplicación.
 *
 * Solo se carga dentro de la aplicación (main.tsx).
 */
type Puente = {
  nativePromise<T>(complemento: string, metodo: string, datos?: unknown): Promise<T>;
  addListener(complemento: string, evento: string, aviso: (datos: any) => void): unknown;
  PluginHeaders?: { name: string; methods: { name: string }[] }[];
};

const puente = () => (window as unknown as { Capacitor?: Puente }).Capacitor;

/** Una aplicación instalada hace tiempo puede no tener algo nuevo: se pregunta antes. */
const sabe = (complemento: string, metodo: string) =>
  !!puente()?.PluginHeaders?.some((c) => c.name === complemento && c.methods.some((m) => m.name === metodo));

const nativo = <T,>(complemento: string, metodo: string, datos: unknown = {}) => puente()!.nativePromise<T>(complemento, metodo, datos);

const enBase64 = (archivo: Blob) =>
  new Promise<string>((bien, mal) => {
    const lector = new FileReader();
    lector.onload = () => bien(String(lector.result).split(",", 2)[1] ?? "");
    lector.onerror = () => mal(lector.error);
    lector.readAsDataURL(archivo);
  });

// ---------- Guardar archivos ----------

/** Los archivos que la web acaba de crear. Muchas veces se suelta su dirección apenas se toca el enlace: se guardan un rato. */
const creados = new Map<string, Blob>();

async function archivoDe(direccion: string): Promise<Blob> {
  const guardado = creados.get(direccion);
  if (guardado) return guardado;
  if (direccion.startsWith("data:")) {
    const coma = direccion.indexOf(",");
    const cabecera = direccion.slice(5, coma);
    const cuerpo = direccion.slice(coma + 1);
    const texto = /;base64$/i.test(cabecera) ? atob(cuerpo) : unescape(cuerpo);
    return new Blob([Uint8Array.from(texto, (c) => c.charCodeAt(0))], { type: cabecera.split(";")[0] });
  }
  return (await fetch(direccion)).blob();
}

async function guardar(direccion: string, nombre: string) {
  try {
    const archivo = await archivoDe(direccion);
    const { uri } = await nativo<{ uri: string }>("Telefono", "guardar", { nombre, tipo: archivo.type, base64: await enBase64(archivo) });
    toast({
      title: "Se guardó en Descargas",
      description: nombre || undefined,
      action: (
        <ToastAction altText="Abrir" onClick={() => void nativo("Telefono", "abrir", { uri, tipo: archivo.type }).catch(sinAplicacion)}>
          Abrir
        </ToastAction>
      ),
    });
  } catch {
    toast({ title: "No se pudo guardar el archivo", description: "Revisa que haya espacio en el teléfono e inténtalo de nuevo.", variant: "destructive" });
  }
}

const sinAplicacion = () =>
  toast({ title: "Este teléfono no tiene con qué abrirlo", description: "El archivo está en Descargas.", variant: "destructive" });

const avisarDescarga = () => toast({ title: "Descargando…", description: "Lo encontrarás en Descargas." });

/** Un enlace con `download`: lo que creó la web se guarda aquí; lo que está en el servidor lo baja el teléfono. */
function atender(enlace: HTMLAnchorElement): boolean {
  if (!enlace.hasAttribute("download") || !enlace.href) return false;
  if (/^(blob|data):/.test(enlace.href)) void guardar(enlace.href, enlace.download);
  else if (/^https?:/.test(enlace.href))
    void nativo("Telefono", "descargar", { url: enlace.href, nombre: enlace.download }).then(avisarDescarga, () =>
      toast({ title: "No se pudo descargar", description: "Revisa tu conexión e inténtalo de nuevo.", variant: "destructive" }),
    );
  else return false;
  return true;
}

function prepararDescargas() {
  const crear = URL.createObjectURL.bind(URL);
  const soltar = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = (objeto: Blob | MediaSource) => {
    const direccion = crear(objeto);
    if (objeto instanceof Blob) creados.set(direccion, objeto);
    return direccion;
  };
  URL.revokeObjectURL = (direccion: string) => {
    soltar(direccion);
    setTimeout(() => creados.delete(direccion), 60_000);
  };

  // Lo toca la persona…
  document.addEventListener(
    "click",
    (e) => {
      const enlace = e.target instanceof Element ? e.target.closest("a") : null;
      if (enlace && !e.defaultPrevented && atender(enlace)) e.preventDefault();
    },
    true,
  );
  // …o lo toca la propia web con un enlace que ni siquiera está en la página.
  const tocar = HTMLElement.prototype.click;
  HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
    if (this.isConnected || !atender(this)) tocar.call(this);
  };
  const enviar = EventTarget.prototype.dispatchEvent;
  HTMLAnchorElement.prototype.dispatchEvent = function (this: HTMLAnchorElement, e: Event) {
    if (e.type === "click" && !this.isConnected && atender(this)) return false;
    return enviar.call(this, e);
  };

  // Lo que llega por otro camino (`window.open` a un informe): el teléfono lo baja y avisa; si lo creó la web, lo pide aquí.
  puente()!.addListener("Telefono", "descarga", (d: { url?: string; nombre?: string }) => {
    if (d?.url) void guardar(d.url, d.nombre ?? "");
    else avisarDescarga();
  });
}

// ---------- Compartir, imprimir y las barras del teléfono ----------

async function compartir(datos: ShareData = {}) {
  const archivos = await Promise.all((datos.files ?? []).map(async (f) => ({ nombre: f.name, tipo: f.type, base64: await enBase64(f) })));
  await nativo("Telefono", "compartir", {
    titulo: datos.title ?? "",
    texto: datos.text ?? "",
    url: datos.url ? new URL(datos.url, window.location.href).href : "",
    archivos,
  });
}

async function imprimir() {
  window.dispatchEvent(new Event("beforeprint"));
  try {
    await nativo("Telefono", "imprimir", { nombre: document.title });
  } finally {
    window.dispatchEvent(new Event("afterprint"));
  }
}

/** Lo que hay junto al borde en cada tema: arriba `.navbar-glass`; abajo, la barra de secciones (`.tabbar`), oscura siempre en la radio. */
const BARRA = { DARK: "#090a12", LIGHT: "#faf9f5" };
const BARRA_DE_ABAJO = { DARK: "#15141b", LIGHT: "#fffdf9" };

/** La hora y la batería (y los gestos de abajo), claros u oscuros según lo que la web tiene al lado, no según el teléfono. */
function seguirElTema() {
  const { classList } = document.documentElement;
  const angosta = matchMedia("(max-width: 1023.98px)");
  let ultimo = "";
  const poner = () => {
    const tema = classList.contains("dark") ? "DARK" : "LIGHT";
    const conSecciones = classList.contains("has-tabbar") && angosta.matches;
    const abajo = conSecciones && classList.contains("tabbar-oscura") ? "DARK" : tema;
    if (`${tema} ${abajo} ${conSecciones}` === ultimo) return;
    ultimo = `${tema} ${abajo} ${conSecciones}`;
    void (async () => {
      // El iPhone no distingue la barra: manda la última, la de la hora.
      await nativo("SystemBars", "setStyle", { style: abajo, bar: "NavigationBar" });
      await nativo("SystemBars", "setStyle", { style: tema, bar: "StatusBar" });
      if (sabe("Telefono", "fondo")) await nativo("Telefono", "fondo", { color: BARRA[tema], abajo: conSecciones ? BARRA_DE_ABAJO[abajo] : BARRA[tema] });
    })().catch(() => {});
  };
  poner();
  angosta.addEventListener("change", poner);
  new MutationObserver(poner).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
}

// ---------- Los avisos al teléfono ----------

/** Abre una página de la web sin recargarla (lo mismo que hace main.tsx al tocar un aviso del navegador). */
function ir(ruta: string) {
  window.history.pushState({}, "", ruta);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

const avisosDeLaApp = () =>
  prepararAvisos({
    nativo: (metodo, datos) => nativo("PushNotifications", metodo, datos),
    oir: (evento, aviso) => void puente()!.addListener("PushNotifications", evento, aviso),
    canal: () => ({ name: t("Avisos"), description: t("Mensajes, academia, eventos y juegos") }),
    ir,
    mostrar: ({ titulo, texto, ruta }) =>
      void toast({
        title: titulo,
        description: texto,
        action: ruta ? (
          <ToastAction altText="Ver" onClick={() => ir(ruta)}>
            Ver
          </ToastAction>
        ) : undefined,
      }),
  });

/** El emblema del inicio se quita cuando ya hay una página que ver, no mientras carga. */
function avisarLista() {
  const lista = () => {
    if (!document.querySelector("#root h1, #root h2")) return false;
    requestAnimationFrame(() => requestAnimationFrame(() => void nativo("Telefono", "lista").catch(() => {})));
    return true;
  };
  const ojo = new MutationObserver(() => lista() && ojo.disconnect());
  ojo.observe(document.getElementById("root")!, { childList: true, subtree: true });
}

export async function prepararApp(): Promise<void> {
  if (!puente()) return;
  if (sabe("Telefono", "lista")) avisarLista();
  if (sabe("Telefono", "guardar")) prepararDescargas();
  if (sabe("Telefono", "compartir")) {
    Object.defineProperty(navigator, "share", { value: compartir, configurable: true });
    Object.defineProperty(navigator, "canShare", { value: (d?: ShareData) => !!d && !!(d.files?.length || d.text || d.url || d.title), configurable: true });
  }
  if (sabe("Telefono", "imprimir")) window.print = () => void imprimir();
  if (sabe("SystemBars", "setStyle")) seguirElTema();
  if (sabe("Widgets", "poner")) {
    const lengua = () => pedirCatalogo("academia").then(() => ({ codigo: idiomaActual().codigo, t }));
    prepararWidgets({ nativo: (metodo, datos) => nativo("Widgets", metodo, datos), lengua, consultas: queryClient });
  }
  if (sabe("PushNotifications", "register")) await avisosDeLaApp();
}
