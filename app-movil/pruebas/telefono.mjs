// Usa la app en un teléfono simulado como lo haría una persona: la abre, escucha la radio con la pantalla apagada, la
// maneja desde la notificación, comparte, guarda, imprime, vuelve atrás y se queda sin internet. Deja fotos de cada paso
// y un video de la radio (el que Google Play pide para el audio en segundo plano).
//
//   node pruebas/telefono.mjs <app-debug.apk> <carpeta donde dejar las fotos> [parte: 1 la app, 2 el sonido, 3 los widgets; sin parte, todo]
//
// Abre la web en vivo como visitante: no entra con ninguna cuenta ni escribe nada en ella.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const APP = "com.ministerioavivandoelfuego.app";
const SITIO = "https://ministerioavivandoelfuego.com";
const [APK, SALIDA, PARTE] = process.argv.slice(2);
const parte = (n) => !PARTE || PARTE === String(n);
/** Con `AVISO=1` se espera además un aviso de verdad (.github/workflows/app-movil.yml, trabajo «aviso»). */
const AVISO = process.env.AVISO === "1";
mkdirSync(SALIDA, { recursive: true });

// ---------------------------------------------------------------- el teléfono

const adb = (...orden) => execFileSync("adb", orden, { encoding: "utf8", maxBuffer: 64 << 20 });
const tel = (orden) => adb("shell", orden).trim();
const tecla = (nombre) => tel(`input keyevent KEYCODE_${nombre}`);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const foto = (nombre) => writeFileSync(`${SALIDA}/${nombre}.png`, execFileSync("adb", ["exec-out", "screencap", "-p"], { maxBuffer: 64 << 20 }));

async function hasta(que, prueba, ms = 20_000) {
  const fin = Date.now() + ms;
  let ultimo;
  while (Date.now() < fin) {
    try {
      ultimo = await prueba();
      if (ultimo) return ultimo;
    } catch (e) {
      ultimo = e.message;
    }
    await espera(400);
  }
  throw new Error(`${que}: no llegó (lo último: ${JSON.stringify(ultimo)?.slice(0, 300)})`);
}

const alFrente = () => tel("dumpsys activity activities").match(/(?:topResumedActivity|mResumedActivity|ResumedActivity)[^\n]*/)?.[0] ?? "";
const abrir = (url) => tel(`am start -a android.intent.action.VIEW -d '${url}' ${APP}`);

/** Lo que el teléfono cree que suena en la app: el reproductor de la notificación y de la pantalla bloqueada. */
function reproductor() {
  const trozos = tel("dumpsys media_session").split(/\n(?=\s{4,}\S.*\(userId=)/);
  const mio = trozos.find((t) => t.includes("sonido-web") && t.includes(APP) && t.includes("state=PlaybackState"));
  if (!mio) return null;
  return {
    sonando: /state=(PLAYING|3)\b|state=PLAYING\(3\)/.test(mio),
    saltos: /custom actions=\[[^\]]*Action/i.test(mio),
    en: Number(mio.match(/position=(\d+)/)?.[1] ?? 0),
    ficha: mio.match(/description=([^\n]*)/)?.[1] ?? "",
  };
}
const servicioFirme = () => /ServicioSonidoWeb[\s\S]*?isForeground=true[^\n]*types=(?:0x)?0*2\b/.test(tel(`dumpsys activity services ${APP}`));

// ---------------------------------------------------------------- la página

let web;
async function conectar() {
  web?.cerrar();
  const pid = await hasta("la app", () => tel(`pidof ${APP}`));
  adb("forward", "tcp:9222", `localabstract:webview_devtools_remote_${pid}`);
  const objetivo = await hasta("la página de la app", async () => (await (await fetch("http://localhost:9222/json")).json()).find((o) => o.type === "page"));
  const ws = new WebSocket(objetivo.webSocketDebuggerUrl);
  await new Promise((bien, mal) => ((ws.onopen = bien), (ws.onerror = () => mal(new Error("no se pudo hablar con la página")))));
  let n = 0;
  const pendientes = new Map();
  const marcos = new Map(); // contexto → dirección de su marco
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) pendientes.get(m.id)?.(m);
    else if (m.method === "Runtime.executionContextCreated") marcos.set(m.params.context.id, m.params.context);
    else if (m.method === "Runtime.executionContextDestroyed") marcos.delete(m.params.executionContextId);
    else if (m.method === "Runtime.executionContextsCleared") marcos.clear();
  };
  const orden = (method, params = {}) =>
    new Promise((bien, mal) => {
      const id = ++n;
      const plazo = setTimeout(() => mal(new Error(`${method}: sin respuesta`)), 30_000);
      pendientes.set(id, (m) => {
        clearTimeout(plazo);
        pendientes.delete(id);
        if (m.error) mal(new Error(`${method}: ${m.error.message}`));
        else bien(m.result);
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  await orden("Runtime.enable");
  web = {
    cerrar: () => ws.close(),
    caer: () => void orden("Page.crash").catch(() => {}),
    async haz(js, origen) {
      const contextId = origen ? [...marcos.values()].find((c) => c.origin === origen && c.auxData?.isDefault)?.id : undefined;
      if (origen && !contextId) throw new Error(`no hay un marco de ${origen}`);
      const r = await orden("Runtime.evaluate", { expression: `(async () => { ${js} })()`, awaitPromise: true, returnByValue: true, userGesture: true, contextId });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
  };
}
const RADIO = "https://radio.ministerioavivandoelfuego.com";
const haz = (js, origen) => web.haz(js, origen);
const ruta = () => haz("return location.pathname");

/** Toca de verdad la pantalla, en el centro de un elemento (así salen los toques en el video). */
async function toca(selector, origen) {
  const zona = tel("uiautomator dump /sdcard/pantalla.xml >/dev/null; cat /sdcard/pantalla.xml").match(/class="android\.webkit\.WebView"[^>]*bounds="\[(\d+),(\d+)\]/);
  const [x0, y0] = zona ? [Number(zona[1]), Number(zona[2])] : [0, 0];
  const js = `const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; e.scrollIntoView({block:'center'}); await new Promise(r => setTimeout(r, 500)); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, devicePixelRatio];`;
  const donde = await hasta(`el botón ${selector}`, () => haz(js, origen));
  let [x, y] = donde;
  if (origen) {
    const marco = await haz(`const m = [...document.querySelectorAll('iframe')].find((f) => f.src.startsWith(${JSON.stringify(origen)})); const b = m.getBoundingClientRect(); return [b.x, b.y];`);
    x += marco[0];
    y += marco[1];
  }
  tel(`input tap ${Math.round(x0 + x * donde[2])} ${Math.round(y0 + y * donde[2])}`);
}

// ---------------------------------------------------------------- los pasos

/** Cuántas veces Android cerró la app porque se reinició Google Play Services mientras le pedía algo. */
const cerradaPorGoogle = () =>
  tel("logcat -d -v brief ActivityManager:I *:S").split("\n").filter((l) => l.includes(`:${APP}/`) && l.includes("depends on provider com.google.android.gms")).length;

const pasos = [];
async function paso(nombre, hacer) {
  const empezo = Date.now();
  try {
    adb("get-state");
  } catch {
    console.log("✖ el teléfono simulado se cerró (no la app): no se puede seguir");
    process.exit(1);
  }
  const cierres = cerradaPorGoogle();
  try {
    const nota = await hacer().catch((e) => {
      if (cerradaPorGoogle() === cierres) throw e;
      // Un teléfono recién encendido reinicia esos servicios a los dos minutos: si coincide con abrir la app, no es culpa de ella.
      console.log("  se reinició Google Play Services y Android cerró la app con él: el paso, otra vez");
      return hacer();
    });
    pasos.push({ bien: true, nombre });
    console.log(`✔ ${nombre} (${((Date.now() - empezo) / 1000).toFixed(1)} s)${nota ? ` · ${typeof nota === "string" ? nota : JSON.stringify(nota)}` : ""}`);
  } catch (e) {
    pasos.push({ bien: false, nombre });
    console.log(`✖ ${nombre} → ${e.message}`);
    try {
      foto(`fallo-${pasos.length}`);
    } catch {
      // Sin foto.
    }
  }
}
const cierto = (que, valor) => {
  if (!valor) throw new Error(que);
};

console.log(`Android ${tel("getprop ro.build.version.release")} · WebView ${tel("dumpsys webviewupdate").match(/Current WebView package[^\n]*/)?.[0] ?? "?"}`);
adb("install", "-r", APK);
tel("settings put system show_touches 1");
tel("settings put secure immersive_mode_confirmations confirmed"); // sin el cartel de «pantalla completa» de la primera vez
tel("settings put global hide_error_dialogs 1"); // si otra app del teléfono simulado se atasca, que no tape la pantalla (vale desde el cambio de tamaño)
tel("wm size 720x1600; wm density 280");
try {
  tel(`cmd locale set-app-locales ${APP} --user 0 --locales es-US`); // la app en español, como en el teléfono de la mayoría
} catch {
  // Antes de Android 13 no hay idioma por app.
}
await espera(3000);

/** El color de la pantalla pegado al borde de arriba (junto a la hora) y al de abajo (junto a los gestos). */
function orillas() {
  const crudo = execFileSync("adb", ["exec-out", "screencap"], { maxBuffer: 64 << 20 });
  const [ancho, alto] = [crudo.readUInt32LE(0), crudo.readUInt32LE(4)];
  const cabeza = crudo.length - ancho * alto * 4;
  const en = (x, y) => `#${crudo.subarray(cabeza + (y * ancho + x) * 4, cabeza + (y * ancho + x) * 4 + 3).toString("hex")}`;
  return { arriba: en(ancho >> 1, 6), abajo: en(12, alto - 6) };
}

/** Graba la pantalla mientras se hace algo. */
async function grabando(nombre, segundos, hacer) {
  const camara = spawn("adb", ["shell", `screenrecord --bit-rate 6000000 --time-limit ${segundos} /sdcard/${nombre}.mp4`], { stdio: "ignore" });
  await espera(1200);
  try {
    return await hacer();
  } finally {
    try {
      tel("pkill -2 screenrecord || true");
      await espera(2500);
      adb("pull", `/sdcard/${nombre}.mp4`, `${SALIDA}/${nombre}.mp4`);
    } catch (e) {
      console.log(`  sin el video ${nombre}: ${e.message}`);
    }
    camara.kill();
  }
}

const enPantalla = () => haz("return !!document.querySelector('#root h1, #root h2')");
/** La cabecera no queda debajo de la hora: o la app le quita ese alto a la página, o la página sabe cuánto dejar (vista web 140 o más). */
const dejaSitio = async () => {
  const d = await haz(`const p = document.createElement('div'); p.style.paddingTop = 'env(safe-area-inset-top)'; document.body.append(p);
    const sabe = parseFloat(getComputedStyle(p).paddingTop); p.remove(); return { alto: Math.round(innerHeight * devicePixelRatio), sabe }`);
  cierto(`la página queda debajo de la hora (${JSON.stringify(d)})`, d.sabe > 10 || d.alto < 1600 - 60);
  return d;
};

/** El teléfono simulado está en inglés y la web ofrece pasarse: se queda en español, como dirá la mayoría. */
const enEspanol = () => haz("const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Keep Spanish'); b?.click(); return !!b");

const visor = Number(tel("dumpsys webviewupdate").match(/Current WebView package[^\n]*?(\d+)\.\d+\.\d+/)?.[1] ?? 0);
if (visor && visor < 111) {
  await paso("un teléfono con el visor de páginas viejo lo explica, en vez de quedarse en blanco", async () => {
    tel(`am start -n ${APP}/.MainActivity`);
    await conectar();
    const texto = await hasta("la explicación", () => haz("const t = document.getElementById('titulo'); return t && /update|actualiza/i.test(t.textContent) ? t.textContent : null"));
    cierto("falta el emblema", await haz("return document.images[0].naturalWidth > 0"));
    await espera(2500);
    foto("00-visor-viejo");
    return `${visor}: ${texto}`;
  });
  terminar();
}

if (parte(1)) {
await paso("la primera vez, sin internet, lo dice; y al volver la señal se abre sola", async () => {
  tel("svc wifi disable; svc data disable");
  await espera(3000);
  tel(`am start -n ${APP}/.MainActivity`);
  await conectar();
  await hasta("la página «sin conexión»", () => haz("return !!document.getElementById('boton')"));
  cierto("falta el emblema", await haz("return document.images[0].naturalWidth > 0"));
  await espera(1500);
  foto("01-sin-conexion");
  tel("svc wifi enable; svc data enable");
  await hasta("la web", async () => {
    await conectar();
    return enPantalla();
  }, 60_000);
  web.cerrar();
  tel(`pm clear ${APP}`); // como recién instalada, para lo que sigue
});

await paso("se abre con el emblema y llega a la portada", async () => {
  await grabando("inicio", 20, async () => {
    tel(`am start -n ${APP}/.MainActivity`);
    await conectar();
    await hasta("la portada", enPantalla, 40_000);
    await espera(1500);
  });
  await hasta("el aviso del idioma", enEspanol, 8000).catch(() => {});
  await espera(2500);
  foto("02-portada");
});

await paso("la web sabe que está en la app, y el teléfono le da lo que falta", async () => {
  const d = await haz(`return {
    ua: navigator.userAgent, compartir: String(navigator.share).slice(0, 60), sesion: !!navigator.mediaSession, ficha: typeof MediaMetadata,
    telefono: Capacitor.PluginHeaders.find((c) => c.name === 'Telefono')?.methods.map((m) => m.name),
    arriba: getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top'), alto: innerHeight, dpr: devicePixelRatio, donaciones: !!document.querySelector('a[href*="donaciones"]') }`);
  cierto("falta AvivandoApp en el navegador", d.ua.includes("AvivandoApp"));
  for (const m of ["guardar", "abrir", "compartir", "descargar", "imprimir", "lista", "fondo"]) cierto(`falta Telefono.${m}`, d.telefono?.includes(m));
  cierto("sin mediaSession", d.sesion && d.ficha === "function");
  cierto("la app no lleva a las ofrendas", !d.donaciones);
  return d;
});

await paso("guarda un archivo creado por la web y otro del servidor", async () => {
  await haz(`const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['hola ñ'], { type: 'text/plain' })); a.download = 'prueba ñ.txt'; a.click();`);
  await hasta("el archivo en Descargas", () => tel("cat '/sdcard/Download/prueba ñ.txt'") === "hola ñ");
  await espera(700);
  foto("03-guardado");
  await haz(`return Capacitor.nativePromise('Telefono', 'descargar', { url: '${SITIO}/icons/icon-192.png', nombre: 'icono.png' })`);
  await hasta("la descarga del servidor", () => Number(tel("stat -c %s /sdcard/Download/icono.png")) > 1000, 40_000);
});

await paso("comparte con las aplicaciones del teléfono", async () => {
  await haz(`return Capacitor.nativePromise('Telefono', 'compartir', { titulo: 'Avivando el Fuego', texto: 'Escucha la radio', url: '${SITIO}/radio', archivos: [] })`);
  await hasta("la ventana de compartir", () => /[Cc]hooser|[Rr]esolver/.test(alFrente()));
  await espera(1500);
  foto("04-compartir");
  tecla("BACK");
  await hasta("volver a la app", () => alFrente().includes(APP));
});

const avisos = () => tel("dumpsys notification --noredact");
/** Como lo entrega Android cuando la persona toca un aviso de Firebase: abre la app con los datos del aviso. */
const tocarAviso = (adonde) => tel(`am start -n ${APP}/.MainActivity --es google.message_id prueba-${Date.now()} --es ruta '${adonde}'`);

await paso("se registra en Firebase y tocar un aviso abre su página", async () => {
  cierto("la app no trae los avisos", await haz("return Capacitor.isPluginAvailable('PushNotifications')"));
  await haz("window.__codigo = null; window.__toque = null; Capacitor.addListener('PushNotifications', 'registration', (d) => (window.__codigo = d.value)); Capacitor.addListener('PushNotifications', 'registrationError', (d) => (window.__codigo = 'error: ' + d.error)); Capacitor.addListener('PushNotifications', 'pushNotificationActionPerformed', (d) => (window.__toque = d.notification.data.ruta));");
  // el permiso, como lo da la persona al tocar «Permitir»
  void haz("window.__permiso = null; Capacitor.nativePromise('PushNotifications', 'requestPermissions', {}).then((r) => (window.__permiso = r.receive));");
  await hasta("la pregunta del teléfono", () => /permissioncontroller/i.test(alFrente()));
  await espera(800);
  foto("05-permiso-avisos");
  tel("uiautomator dump /sdcard/pantalla.xml >/dev/null");
  const [, x0, y0, x1, y1] = tel("cat /sdcard/pantalla.xml").match(/permission_allow_button"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]/).map(Number);
  tel(`input tap ${(x0 + x1) >> 1} ${(y0 + y1) >> 1}`);
  cierto("no quedó permitido", (await hasta("la respuesta", () => haz("return window.__permiso"))) === "granted");
  await haz("return Capacitor.nativePromise('PushNotifications', 'createChannel', { id: 'avisos', name: 'Avisos', importance: 4, visibility: 0, vibration: true })");
  await haz("return Capacitor.nativePromise('PushNotifications', 'register', {})");
  const codigo = await hasta("el código de Firebase", () => haz("return window.__codigo"), 60_000);
  cierto(codigo, !codigo.startsWith("error"));
  tocarAviso("/eventos");
  cierto("el toque no trajo su página", (await hasta("el toque", () => haz("return window.__toque"))) === "/eventos");
  // la página que ya trae app-avisos.ts, además, la abre
  if (await haz("return 'PushManager' in window")) await hasta("los eventos", async () => (await ruta()) === "/eventos");
  if (AVISO) await avisoDeVerdad(codigo);
  // se vuelve con «atrás», sin dejar páginas de más para el paso del botón
  await hasta("la portada", async () => (await ruta()) === "/" || (tecla("BACK"), false));
});

/** `AVISO=1` (a mano, trabajo «aviso»): dice el código en el commit, espera el aviso que se le manda desde fuera, y lo toca. */
async function avisoDeVerdad(codigo) {
  const { GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_TOKEN } = process.env;
  tecla("HOME");
  await hasta("el inicio del teléfono", () => !alFrente().includes(APP));
  const r = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/statuses/${GITHUB_SHA}`, {
    method: "POST",
    headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: "application/vnd.github+json" },
    body: JSON.stringify({ state: "success", context: "aviso de prueba", description: "Teléfono simulado esperando un aviso", target_url: `https://example.com/?codigo=${encodeURIComponent(codigo)}` }),
  });
  cierto(`no se pudo decir el código (${r.status})`, r.ok);
  await hasta("el aviso de verdad", () => new RegExp(`pkg=${APP}[\\s\\S]*?Aviso de prueba`).test(avisos()), 420_000);
  tel("cmd statusbar expand-notifications");
  await espera(2500);
  foto("05-aviso-de-verdad");
  tel("uiautomator dump /sdcard/pantalla.xml >/dev/null");
  const zona = tel("cat /sdcard/pantalla.xml").match(/text="Aviso de prueba"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]/)?.map(Number);
  cierto("el aviso no se ve", zona);
  await haz("window.__toque = null").catch(() => {});
  tel(`input tap ${(zona[1] + zona[3]) >> 1} ${(zona[2] + zona[4]) >> 1}`);
  await hasta("volver a la app", () => alFrente().includes(APP));
  cierto("el toque no trajo su página", (await hasta("el toque del aviso", () => haz("return window.__toque"), 30_000)) === "/radio");
  await espera(1500);
  foto("05-aviso-abierto");
}

await paso("imprime la página", async () => {
  await haz("window.__listo = 0; Capacitor.nativePromise('Telefono', 'imprimir', { nombre: 'Prueba' }).then(() => (window.__listo = 1), (e) => (window.__listo = String(e)));");
  await hasta("la ventana de imprimir", () => alFrente().includes("printspooler"), 30_000);
  await espera(6000);
  foto("05-imprimir");
  tecla("BACK");
  await hasta("volver a la app", () => alFrente().includes(APP));
  cierto("la web no supo que terminó", (await hasta("el aviso", () => haz("return window.__listo"))) === 1);
});

await paso("el botón atrás vuelve a la página anterior y, en la primera, deja la app en segundo plano", async () => {
  const pid = tel(`pidof ${APP}`);
  await toca('[data-testid="tab-biblia"]');
  await hasta("la Biblia", async () => (await ruta()) === "/biblioteca");
  await espera(2500);
  foto("06-biblia");
  tecla("BACK");
  await hasta("la portada", async () => (await ruta()) === "/");
  tecla("BACK");
  await hasta("el inicio del teléfono", () => !alFrente().includes(APP));
  cierto("la app se cerró", tel(`pidof ${APP}`) === pid);
  tel(`am start -n ${APP}/.MainActivity`);
  await hasta("volver a la app", () => alFrente().includes(APP));
  cierto("la página se perdió", (await ruta()) === "/");
});

await paso("un enlace del ministerio abre su página aquí, sin recargar", async () => {
  await haz("window.__sigue = true");
  abrir(`${SITIO}/academia`);
  await hasta("la academia", async () => (await ruta()) === "/academia");
  cierto("se recargó", await haz("return window.__sigue === true"));
  await espera(3000);
  foto("07-academia");
});

await paso("un enlace, con la app cerrada, también abre su página", async () => {
  web.cerrar();
  tel(`am force-stop ${APP}`);
  abrir(`${SITIO}/oracion`);
  await conectar();
  await hasta("la oración", async () => (await ruta()) === "/oracion" && (await enPantalla()), 40_000);
  await espera(2000);
  await dejaSitio();
  abrir(`${SITIO}/academia`);
  await hasta("la academia", async () => (await ruta()) === "/academia");
});

await paso("un aviso, con la app cerrada, también abre su página", async () => {
  web.cerrar();
  tel(`am force-stop ${APP}`);
  tocarAviso("/eventos");
  await conectar();
  await hasta("los eventos", async () => (await ruta()) === "/eventos" && (await enPantalla()), 40_000);
  await espera(2000);
  await dejaSitio();
  foto("07-aviso-app-cerrada");
  abrir(`${SITIO}/academia`);
  await hasta("la academia", async () => (await ruta()) === "/academia");
});

await paso("la pantalla completa se ve y «atrás» la cierra", async () => {
  await haz("const d = document.createElement('div'); d.id = 'cine'; d.style.background = '#123'; document.body.append(d); await d.requestFullscreen();");
  await hasta("la pantalla completa", () => haz("return document.fullscreenElement?.id === 'cine'"));
  await espera(1200);
  foto("08-pantalla-completa");
  tecla("BACK");
  await hasta("salir", () => haz("return !document.fullscreenElement"));
  cierto("«atrás» también cambió de página", (await ruta()) === "/academia");
  await haz("document.getElementById('cine').remove()");
});

await paso("graba una nota de voz (con el permiso del teléfono)", async () => {
  await haz("window.__voz = ''; navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => { window.__voz = 'bien'; s.getTracks().forEach((t) => t.stop()); }, (e) => (window.__voz = String(e)));");
  await hasta("la pregunta del permiso", () => alFrente().includes("permissioncontroller"));
  await espera(800);
  foto("09-permiso-microfono");
  const boton = tel("uiautomator dump /sdcard/pantalla.xml >/dev/null; cat /sdcard/pantalla.xml").match(/permission_allow_foreground_only_button"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
  cierto("no está el botón de permitir", boton);
  tel(`input tap ${(Number(boton[1]) + Number(boton[3])) / 2} ${(Number(boton[2]) + Number(boton[4])) / 2}`);
  cierto("no dejó grabar", (await hasta("el micrófono", () => haz("return window.__voz"))) === "bien");
});

await paso("si el teléfono cierra la página por falta de memoria, se abre otra vez donde iba", async () => {
  abrir(`${SITIO}/oracion`);
  await hasta("la oración", async () => (await ruta()) === "/oracion");
  const pid = tel(`pidof ${APP}`);
  web.caer();
  await espera(4000);
  await conectar();
  await hasta("la misma página", async () => (await ruta()) === "/oracion" && (await enPantalla()), 40_000);
  await espera(2000);
  await dejaSitio();
  cierto("la app se cerró", tel(`pidof ${APP}`) === pid);
});

await paso("oscuro y claro: la hora se lee", async () => {
  abrir(`${SITIO}/`);
  await hasta("la portada", async () => (await ruta()) === "/");
  await espera(1500);
  const antes = orillas();
  await haz("document.documentElement.classList.toggle('dark')");
  await espera(1500);
  foto("15-otro-tema");
  await dejaSitio();
  const despues = orillas();
  await haz("document.documentElement.classList.toggle('dark')");
  return { antes, despues };
});

await paso("si se va el internet, la web sigue abierta y lo dice", async () => {
  tel("svc wifi disable; svc data disable");
  await espera(3000);
  await haz("setTimeout(() => location.reload(), 50)");
  await espera(5000);
  foto("16-sin-internet");
  await conectar();
  await hasta("la página sin internet", () => haz("return /Sin conexión/.test(document.body.innerText) || !!document.querySelector('#root h1, #root h2')"), 20_000);
  tel("svc wifi enable; svc data enable");
  await hasta("que se quite el aviso", () => haz("return navigator.onLine && !/Sin conexión/.test(document.body.innerText)"), 60_000);
  foto("17-de-vuelta");
});
}

if (parte(2)) {
if (PARTE) {
  tel(`am start -n ${APP}/.MainActivity`);
  await conectar();
  await hasta("la portada", enPantalla, 60_000);
  await hasta("el aviso del idioma", enEspanol, 8000).catch(() => {});
}
const segundo = () => haz("return window.__afRadio._audio()?.currentTime ?? 0", RADIO);

// El video para Google Play: la persona abre la radio, le da play, sale de la app y la maneja desde la notificación.
await grabando("radio-en-segundo-plano", 120, async () => {
await paso("la radio suena y el teléfono sabe qué suena", async () => {
  abrir(`${SITIO}/`);
  await hasta("la portada", async () => (await ruta()) === "/");
  await espera(1500);
  await toca('[data-testid="tab-radio"]');
  await hasta("la página de la radio", () => haz("return !!document.querySelector('.radio-control-play-button')", RADIO), 40_000);
  await espera(2500);
  await toca(".radio-control-play-button", RADIO);
  await hasta("el reproductor del teléfono", () => reproductor()?.sonando, 40_000);
  await hasta("el servicio en primer plano", servicioFirme);
  await espera(3000);
  foto("10-radio");
  cierto("un directo no lleva saltos de 10 segundos", !reproductor().saltos);
  return reproductor();
});

await paso("sigue sonando fuera de la app, con sus botones en la notificación", async () => {
  tecla("HOME");
  await espera(2500);
  tel("cmd statusbar expand-notifications");
  await espera(8000);
  foto("11-notificacion");
  tecla("MEDIA_PAUSE");
  await hasta("la pausa", async () => !(await haz("return window.__afRadio.sonando()", RADIO)) && !reproductor()?.sonando);
  await espera(1500);
  tecla("MEDIA_PLAY");
  await hasta("volver a sonar", async () => (await haz("return window.__afRadio.estado()", RADIO)) === "playing" && reproductor()?.sonando, 30_000);
  await espera(2000);
  tel("cmd statusbar collapse");
  await espera(1500);
  tel(`am start -n ${APP}/.MainActivity`);
  await espera(2500);
});
});

await paso("suena con la pantalla apagada, también con el teléfono dormido", async () => {
  tecla("SLEEP");
  await espera(3000);
  const antes = await segundo();
  await espera(25_000);
  const despues = await segundo();
  cierto(`se detuvo (${antes} → ${despues})`, despues - antes > 15);
  tel("dumpsys battery unplug; dumpsys deviceidle force-idle");
  await espera(25_000);
  const dormido = await segundo();
  const conexion = await haz("return window.__afRadio.estado()", RADIO);
  tel("dumpsys deviceidle unforce; dumpsys battery reset");
  cierto(`se detuvo al dormirse (${despues} → ${dormido}, ${conexion})`, dormido - despues > 15);
  tecla("WAKEUP");
  await espera(2000);
  foto("12-pantalla-bloqueada");
  tel("wm dismiss-keyguard");
  await espera(1500);
  return { antes, despues, dormido };
});

await paso("la lección cuenta su avance, y al sonar se pausa la radio", async () => {
  tel(`am start -n ${APP}/.MainActivity`);
  abrir(`${SITIO}/academia/leccion/n1-oracion-1`);
  await hasta("la lección", () => haz("return !!document.querySelector('[data-testid=\"lectura-escuchar\"]')"), 30_000);
  await espera(2000);
  await toca('[data-testid="lectura-escuchar"]');
  const suena = await hasta("la lección en el teléfono", () => (reproductor()?.sonando && !/Radio/i.test(reproductor().ficha) ? reproductor() : null), 30_000);
  await hasta("que se calle la radio", async () => !(await haz("return window.__afRadio.sonando()", RADIO).catch(() => false)), 8000);
  await espera(4000);
  foto("13-leccion");
  tel("cmd statusbar expand-notifications");
  await espera(3000);
  foto("14-leccion-notificacion");
  cierto("faltan los saltos de 10 segundos", reproductor().saltos);
  tel("cmd statusbar collapse");
  await haz("document.querySelector('[data-testid=\"lectura-pausar\"]')?.click()");
  await hasta("la pausa", () => reproductor() && !reproductor().sonando);
  return suena;
});
}

// ---------------------------------------------------------------- los widgets, en la pantalla de inicio de verdad (docs/widgets-de-la-aplicacion.md)

if (parte(3)) {
/** Lo que se ve en la pantalla, con su sitio. */
const cosas = () =>
  [...tel("uiautomator dump /sdcard/pantalla.xml >/dev/null 2>&1; cat /sdcard/pantalla.xml").matchAll(/<node [^>]*>/g)].map(([n]) => {
    const de = (x) => (n.match(new RegExp(` ${x}="([^"]*)"`))?.[1] ?? "").replaceAll("&amp;", "&").replaceAll("&quot;", '"');
    const [x0, y0, x1, y1] = de("bounds").match(/\d+/g).map(Number);
    return { texto: de("text"), dice: de("content-desc"), medio: [(x0 + x1) >> 1, (y0 + y1) >> 1] };
  });
const buscar = (que) => cosas().find((c) => que.test(c.texto) || que.test(c.dice));
const tocaEn = (cosa) => tel(`input tap ${cosa.medio.join(" ")}`);
const widgets = (metodo, datos = {}) => haz(`return Capacitor.nativePromise('Widgets', ${JSON.stringify(metodo)}, ${JSON.stringify(datos)})`);
/** Lo que suena en el reproductor de la app (ServicioCarro), no en la página. */
const suenaSola = () => {
  const t = tel("dumpsys media_session");
  return t.split(/\n(?=\s{4,}\S.*\(userId=)/).some((s) => s.includes(APP) && !s.includes("sonido-web") && /state=(PLAYING|3)\b|state=PLAYING\(3\)/.test(s));
};
const sinQuejas = () => {
  const quejas = tel("logcat -d -v brief ActivityManager:W AudioService:I MediaFocusControl:I *:E")
    .split("\n")
    .filter((l) => /DidNotStartInTime|ForegroundServiceStartNotAllowed|Focus request DENIED/.test(l) || (/Process: |ANR in /.test(l) && l.includes(APP)));
  cierto(`Android se quejó: ${quejas[0]}`, !quejas.length);
};
/** Busca algo en la pantalla de inicio, también en las páginas de al lado: el teléfono pone cada widget donde le cabe. */
async function enElInicio(que, ms = 25_000) {
  return hasta(`«${que.source}» en la pantalla de inicio`, async () => {
    const esta = buscar(que);
    if (esta) return esta;
    tel("input swipe 620 900 100 900 250");
    await espera(900);
    const alLado = buscar(que);
    if (alLado) return alLado;
    tecla("HOME");
    await espera(900);
    return null;
  }, ms);
}
const manana = new Date(Date.now() + 86_400_000);
manana.setUTCHours(1, 0, 0, 0);
const dia = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date(Date.now() + n * 86_400_000));
const DATOS = {
  v: 1, lengua: "es", cuenta: { id: 1 },
  academia: { paso: "estudiar", materia: { titulo: "Introducción a la Biblia", nivel: 1, hechas: 2, lecciones: 8 }, leccion: { titulo: "Cómo nos llegó la Biblia", n: 3 }, racha: { dias: 5, ultima: dia(0), hasta: dia(1) }, ir: "/academia/leccion/n1-biblia-3" },
  viene: [{ tipo: "evento", titulo: "Noche de adoración", cuando: manana.toISOString(), hasta: new Date(+manana + 3 * 3_600_000).toISOString(), lugar: "Templo principal", ir: "/eventos" }],
  vivo: null,
  versos: [{ cita: "Salmos 23:1", texto: "Jehová es mi pastor; nada me faltará.", ir: "/biblioteca?libro=Salmos&cap=23&v=1" }],
};

await paso("la app deja agregar los cinco widgets a la pantalla de inicio", async () => {
  tel(`am start -n ${APP}/.MainActivity`);
  await conectar();
  await hasta("la portada", enPantalla, 60_000);
  await hasta("el aviso del idioma", enEspanol, 8000).catch(() => {});
  await espera(8000); // lo que manda la propia página al abrirse
  await widgets("poner", { json: JSON.stringify(DATOS) });
  cierto("este teléfono no deja agregarlos", (await widgets("puestos")).puede);
  for (const cual of ["radio", "academia", "accesos", "versiculo", "viene"]) {
    cierto(`no pidió ${cual}`, (await widgets("anadir", { cual })).pedido);
    const boton = await hasta(`la pregunta del teléfono por ${cual}`, () => cosas().find((c) => /^(add to home screen|add automatically|agregar a la pantalla|añadir a la pantalla)/i.test(c.texto)), 15_000);
    await espera(1200);
    foto(`20-pregunta-${cual}`);
    tocaEn(boton);
    await hasta(`${cual} puesto`, async () => (await widgets("puestos")).puestos[cual] === 1, 15_000);
  }
  tecla("HOME");
  await espera(2500);
  foto("21-inicio");
  tel("input swipe 620 900 100 900 250");
  await espera(1500);
  foto("22-inicio-al-lado");
  tecla("HOME");
});

await paso("con la app cerrada, el botón del widget pone la radio y el mismo botón la calla", async () => {
  web.cerrar();
  await espera(1500);
  tel(`am kill ${APP}`);
  await hasta("la app cerrada", () => tel(`pidof ${APP} || true`) === "", 10_000);
  const escuchar = await enElInicio(/^Escuchar la radio$/);
  await grabando("widget-de-la-radio", 60, async () => {
    tocaEn(escuchar);
    await hasta("la radio", suenaSola, 45_000);
    const servicio = tel(`dumpsys activity services ${APP}`);
    cierto("no está en primer plano", /ServicioCarro[\s\S]*?isForeground=true/.test(servicio));
    const pausar = await enElInicio(/^Pausar$/);
    await espera(6000); // la canción y su portada
    foto("23-widget-sonando");
    tocaEn(pausar);
    await hasta("la pausa", () => !suenaSola(), 10_000);
    await enElInicio(/^Escuchar la radio$/);
    foto("24-widget-en-pausa");
  });
  sinQuejas();
});

await paso("se abre la app con la radio sonando, la página pone y borra lo suyo, y nada se cierra ni se calla", async () => {
  tecla("HOME");
  tocaEn(await enElInicio(/^Escuchar la radio$/));
  await hasta("la radio", suenaSola, 45_000);
  const proceso = tel(`pidof ${APP}`);
  tel(`am start -n ${APP}/.MainActivity`);
  await conectar();
  await hasta("la portada", enPantalla, 60_000);
  await espera(8000); // lo que manda la propia página al abrirse
  await widgets("borrar");
  await widgets("poner", { json: JSON.stringify(DATOS) });
  await espera(1500);
  cierto("la app se cerró", tel(`pidof ${APP} || true`) === proceso);
  cierto("la radio se calló", suenaSola());
  web.cerrar();
  tecla("HOME");
  tocaEn(await enElInicio(/^Pausar$/));
  await hasta("la pausa", () => !suenaSola(), 10_000);
  sinQuejas();
});

await paso("el de la academia abre la lección, y al salir de la cuenta ya no dice nada suyo", async () => {
  tocaEn(await enElInicio(/^Lección 3: Cómo nos llegó la Biblia$/));
  await hasta("la app", () => alFrente().includes(APP));
  await conectar();
  await hasta("la lección", async () => (await ruta()).startsWith("/academia/leccion/n1-biblia-3") && (await enPantalla()), 40_000);
  await espera(2500);
  foto("25-leccion-desde-el-widget");
  await dejaSitio();
  await widgets("borrar");
  web.cerrar();
  tecla("HOME");
  await espera(1500);
  await enElInicio(/^Entra con tu cuenta$/);
  cierto("sigue su materia en la pantalla", !buscar(/Introducción a la Biblia/));
  foto("26-sin-cuenta");
});

await paso("en oscuro también se leen", async () => {
  tel("cmd uimode night yes");
  tecla("HOME");
  await espera(3000);
  foto("27-oscuro");
  tel("cmd uimode night no");
});
}

terminar();

function terminar() {
const mal = pasos.filter((p) => !p.bien);
console.log(`\n${pasos.length - mal.length} de ${pasos.length} pasos bien`);
writeFileSync(`${SALIDA}/registro.txt`, adb("logcat", "-d", "-v", "time", "*:W", "ActivityManager:I", "lowmemorykiller:I", "Zygote:I"));
writeFileSync(`${SALIDA}/telefono.txt`, `${tel("dumpsys media_session")}\n\n${tel(`dumpsys activity exit-info ${APP}`)}\n\n${tel("cat /proc/meminfo")}`);
  // De qué depende la app: si eso se cierra (los servicios de Google Play al actualizarse), Android la cierra también.
  writeFileSync(`${SALIDA}/dependencias.txt`, tel(`dumpsys activity providers | grep -B 12 '${APP}/' | grep -E 'ContentProviderRecord|${APP}/' || true`));
process.exit(mal.length ? 1 : 0);
}
