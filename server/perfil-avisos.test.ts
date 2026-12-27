// Los avisos del perfil (27-dic-2026): npx tsx --test server/perfil-avisos.test.ts
// En un teléfono que usan varios, la suscripción del navegador puede ser de otra cuenta. Esta prueba vigila que:
//   - «activados» salga solo si el servidor dice que la suscripción es de la cuenta de ahora (se pregunta por GET, con la
//     huella de la dirección);
//   - al salir, /api/logout quite la de la cuenta que sale en el mismo paso, solo si la sesión se cerró, sin tocar la del
//     navegador ni frenar la salida (server/avisos-al-salir.ts);
//   - esa misma cuenta la recupere al volver a entrar, una sola vez, solo si al salir el servidor confirmó que era suya (y
//     con el número que él dice), y otra cuenta no;
//   - /api/push/unsubscribe borre solo lo de la propia cuenta;
//   - «Reintentar» registre otra vez el trabajador de fondo, y «Guardado» no haga saltar las filas de los correos.
// Las ayudas de client/src/lib/avisos-telefono.ts corren con un navegador de mentira; lo demás se lee del código.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  anotarSalida, cuentaQueVuelve, devolverAvisosAlVolver, direccionParaSalir, esDeEstaCuenta, huellaDeAviso, registrarTrabajadorSiFalta,
} from "../client/src/lib/avisos-telefono";
import { LARGO_MAXIMO_DE_DIRECCION, quitarAvisosAlSalir } from "./avisos-al-salir";
import { permitidoEnRevision } from "./cuenta-en-revision";

const leer = (ruta: string) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");

const ENDPOINT = "https://fcm.googleapis.com/fcm/send/aparato-de-prueba:APA91bQ";
const CLAVES = { p256dh: "clave-p256dh", auth: "clave-auth" };
type Pedido = { url: string; metodo: string; cuerpo?: unknown };
type Respuesta = Response | "cuelga" | "falla";
const json = (datos: unknown, status = 200) => new Response(JSON.stringify(datos), { status, headers: { "Content-Type": "application/json" } });
const poner = (nombre: string, valor: unknown) => Object.defineProperty(globalThis, nombre, { value: valor, configurable: true, writable: true });

/** Un navegador de mentira: con o sin suscripción, con su permiso, su caja (localStorage) y un servidor que contesta `responde`. */
function aparato(o: { suscrito?: boolean; permiso?: NotificationPermission; registrado?: boolean; responde?: (p: Pedido) => Respuesta } = {}) {
  const pedidos: Pedido[] = [];
  const registrados: string[] = [];
  const caja = new Map<string, string>();
  let soltadas = 0;
  const suscripcion = o.suscrito === false ? null : { endpoint: ENDPOINT, toJSON: () => ({ endpoint: ENDPOINT, keys: CLAVES }), unsubscribe: async () => (soltadas++, true) };
  const nuevoRegistro = () => ({ pushManager: { getSubscription: async () => suscripcion } });
  let registro: object | undefined = o.registrado === false ? undefined : nuevoRegistro();
  const notificacion = { permission: o.permiso ?? "granted" };
  poner("window", globalThis);
  poner("PushManager", class {});
  poner("Notification", notificacion);
  poner("navigator", {
    userAgent: "prueba",
    serviceWorker: {
      getRegistration: async () => registro,
      register: async (url: string) => (registrados.push(url), (registro = nuevoRegistro())),
    },
  });
  poner("localStorage", { getItem: (k: string) => caja.get(k) ?? null, setItem: (k: string, v: string) => void caja.set(k, String(v)), removeItem: (k: string) => void caja.delete(k) });
  poner("fetch", async (url: string | URL, init: RequestInit = {}) => {
    const p: Pedido = { url: String(url), metodo: init.method ?? "GET", cuerpo: typeof init.body === "string" ? JSON.parse(init.body) : undefined };
    pedidos.push(p);
    const r = o.responde?.(p) ?? json({});
    if (r === "falla") throw new TypeError("Failed to fetch");
    if (r === "cuelga") return new Promise<Response>((_, no) => init.signal?.addEventListener("abort", () => no(new DOMException("Se cortó", "AbortError"))));
    return r;
  });
  return { pedidos, registrados, notificacion, soltadas: () => soltadas, de: (url: string) => pedidos.filter((p) => p.url === url) };
}
/** El servidor de /api/push: al quitar una suscripción contesta si era de la cuenta de la sesión (`quitada`) y cuál es. */
const servidor = (quitada: boolean, cuenta = 7) => (p: Pedido) =>
  p.url === "/api/push/unsubscribe" ? json({ message: "Suscripción eliminada", quitada, cuenta }) : json({ message: "Suscripción guardada" });

test("al salir, el navegador da la dirección de su suscripción; la suscripción y el permiso se quedan", async () => {
  const a = aparato();
  assert.equal(await direccionParaSalir(), ENDPOINT);
  assert.equal(a.pedidos.length, 0, "no le pide nada al servidor: la quita /api/logout en el mismo paso");
  assert.equal(a.soltadas(), 0, "nunca se llama a unsubscribe() del navegador");
  // sin suscripción, o sin avisos en el navegador, no hay dirección
  aparato({ suscrito: false });
  assert.equal(await direccionParaSalir(), null);
  aparato();
  delete (globalThis as { PushManager?: unknown }).PushManager;
  assert.equal(await direccionParaSalir(), null);
});

test("salir nunca se frena: si el navegador no contesta, sigue sin la dirección al tope (1,5 s), y también si falla", async () => {
  aparato();
  poner("navigator", { userAgent: "prueba", serviceWorker: { getRegistration: () => new Promise(() => {}) } });
  const antes = Date.now();
  assert.equal(await direccionParaSalir({ tope: 80 }), null);
  assert.ok(Date.now() - antes < 1000);
  assert.match(leer("client/src/lib/avisos-telefono.ts"), /export async function direccionParaSalir\(\{ tope = 1500 \}/);
  poner("navigator", { userAgent: "prueba", serviceWorker: { getRegistration: async () => Promise.reject(new Error("no")) } });
  assert.equal(await direccionParaSalir(), null);
});

test("lo que contesta /api/logout: se anota la cuenta solo si el servidor confirma que eran suyos, con el número que él dice", () => {
  aparato();
  anotarSalida({ quitada: true, cuenta: 7 });
  assert.equal(cuentaQueVuelve(), 7, "se anota solo el número de la cuenta, para devolvérselos si vuelve");
  // con dos pestañas, la de la sesión (la que dice el servidor), no la que esta pestaña tiene guardada
  anotarSalida({ quitada: true, cuenta: 8 });
  assert.equal(cuentaQueVuelve(), 8);
});

test("si no eran de la cuenta que salió, o no se supo, no se anota a nadie ni se pisa la marca de otra cuenta", async () => {
  aparato({ responde: servidor(true) });
  // Ana (7) activó los avisos y salió bien: queda su marca
  anotarSalida({ quitada: true, cuenta: 7 });
  // entra Beto (8), que nunca tocó «Activar», y sale: el servidor dice que no eran suyos, o la respuesta no lo dice
  const respuestas: unknown[] = [
    { quitada: false, cuenta: 8 }, null, undefined, "OK", {}, { quitada: true }, { quitada: true, cuenta: "8" },
    { quitada: true, cuenta: 0 }, { quitada: true, cuenta: -8 }, { quitada: true, cuenta: 8.5 }, { quitada: "sí", cuenta: 8 },
  ];
  for (const respuesta of respuestas) {
    anotarSalida(respuesta);
    assert.equal(cuentaQueVuelve(), 7, `con ${JSON.stringify(respuesta)} la marca de Ana sigue: sus avisos vuelven a ella`);
  }
  assert.equal(await devolverAvisosAlVolver(8), false, "a Beto no le llegan solos");
});

test("/api/logout quita la suscripción de este aparato solo de la cuenta que sale, y dice si era suya", async () => {
  const borradas: Array<[number, string]> = [];
  const borrar = async (id: number, endpoint: string) => (borradas.push([id, endpoint]), id === 7 ? 1 : 0);
  assert.deepEqual(await quitarAvisosAlSalir(borrar, 7, ENDPOINT), { quitada: true, cuenta: 7 });
  assert.deepEqual(await quitarAvisosAlSalir(borrar, 8, ENDPOINT), { quitada: false, cuenta: 8 }, "no era de Beto");
  assert.deepEqual(borradas, [[7, ENDPOINT], [8, ENDPOINT]], "siempre con la cuenta: nunca por la dirección sola");
  // sin sesión (ya había salido, o salió en otra pestaña), sin dirección o con una que no sirve: no se toca nada
  const casos: Array<[number | null | undefined, unknown]> = [
    [null, ENDPOINT], [undefined, ENDPOINT], [0, ENDPOINT], [7, undefined], [7, ""], [7, 42], [7, { endpoint: ENDPOINT }],
    [7, "x".repeat(LARGO_MAXIMO_DE_DIRECCION + 1)],
  ];
  for (const [cuenta, endpoint] of casos) assert.equal(await quitarAvisosAlSalir(borrar, cuenta, endpoint), null);
  assert.equal(borradas.length, 2);
  // si la base falla, la salida ya se hizo: no se cae, y no dice que la quitó
  const callar = console.error;
  console.error = () => {};
  try {
    assert.equal(await quitarAvisosAlSalir(async () => Promise.reject(new Error("base caída")), 7, ENDPOINT), null);
  } finally {
    console.error = callar;
  }
});

test("/api/logout usa la salida de server/avisos-al-salir.ts con el borrado por cuenta, y una cuenta en revisión también puede salir", () => {
  const rutas = leer("server/routes.ts").replace(/\r\n/g, "\n");
  assert.match(rutas, /app\.post\(api\.auth\.logout\.path, salirDeLaCuenta\(\(id, endpoint\) => storage\.deletePushSubscription\(id, endpoint\)\)\);/);
  assert.match(rutas, /import \{ salirDeLaCuenta \} from "\.\/avisos-al-salir";/);
  assert.equal(permitidoEnRevision("POST", "/api/logout"), true);
  // en el registro, solo el código del fallo: el error entero de la base lleva la dirección (y al guardar, sus claves)
  for (const ruta of ["Push subscribe error:", "Push unsubscribe error:", "Push es-mia error:"]) {
    assert.ok(rutas.includes(`console.error("${ruta}", codigoDeLaBase(err));`), ruta);
  }
  assert.doesNotMatch(leer("server/avisos-al-salir.ts"), /console\.error\([^)]*, (?:err|fallo)\)/);
});

test("la misma cuenta los recupera al volver a entrar, una sola vez; otra cuenta no los recibe sola", async () => {
  const a = aparato({ responde: servidor(true) });
  anotarSalida({ quitada: true, cuenta: 7 });
  assert.equal(await devolverAvisosAlVolver(8), false);
  assert.equal(a.de("/api/push/subscribe").length, 0, "otra cuenta ve «Activar» en «Avisos»");
  assert.equal(cuentaQueVuelve(), 7, "la marca sigue esperando a su cuenta");
  // dos llamadas a la vez (la barra de abajo puede montarse dos veces): va un solo pedido
  assert.deepEqual(await Promise.all([devolverAvisosAlVolver(7), devolverAvisosAlVolver(7)]), [true, false]);
  assert.deepEqual(a.de("/api/push/subscribe"), [{ url: "/api/push/subscribe", metodo: "POST", cuerpo: { endpoint: ENDPOINT, keys: CLAVES } }]);
  assert.equal(cuentaQueVuelve(), null);
  assert.equal(await devolverAvisosAlVolver(7), false, "una sola vez");
  assert.equal(a.de("/api/push/subscribe").length, 1);
  // la barra de abajo (en todas las páginas, ya sabe si hay sesión) lo pide al entrar
  const barra = leer("client/src/components/MobileTabBar.tsx");
  const vuelta = barra.indexOf("useAvisosAlVolver(user?.id);");
  assert.ok(vuelta > 0 && vuelta < barra.indexOf("if (oculta) return null;"), "antes de que la barra se esconda (en /login también corre)");
  assert.match(leer("client/src/hooks/use-push-notifications.ts"), /export function useAvisosAlVolver\([^)]*\) \{\s*useEffect\(\(\) => \{\s*if \(cuenta\) void devolverAvisosAlVolver\(cuenta\);\s*\}, \[cuenta\]\);/);
});

test("al volver: sin permiso o sin suscripción no se manda nada y la marca se borra; si no se pudo mandar, queda para después", async () => {
  let a = aparato({ responde: servidor(true) });
  anotarSalida({ quitada: true, cuenta: 7 });
  a.notificacion.permission = "denied";
  assert.equal(await devolverAvisosAlVolver(7), false);
  assert.equal(a.de("/api/push/subscribe").length, 0);
  assert.equal(cuentaQueVuelve(), null);

  a = aparato({ responde: servidor(true) });
  anotarSalida({ quitada: true, cuenta: 7 });
  poner("fetch", async () => new Response("", { status: 503 }));
  assert.equal(await devolverAvisosAlVolver(7), false);
  assert.equal(cuentaQueVuelve(), 7, "se intenta otra vez la próxima vez que se abra la página");
});

test("«activados» se le pregunta al servidor por GET, con la huella de la dirección y nunca con la dirección", async () => {
  const a = aparato({ responde: () => json({ mia: true }) });
  assert.equal(await esDeEstaCuenta(ENDPOINT), true);
  assert.equal(a.pedidos.length, 1);
  const url = new URL(a.pedidos[0].url, "https://ministerio.test");
  assert.equal(a.pedidos[0].metodo, "GET");
  assert.equal(url.pathname, "/api/push/es-mia");
  assert.equal(url.searchParams.get("huella"), createHash("sha256").update(ENDPOINT).digest("hex"));
  assert.ok(!a.pedidos[0].url.includes("fcm.googleapis.com"), "la dirección no viaja en la URL");
  aparato({ responde: () => json({ mia: false }) });
  assert.equal(await esDeEstaCuenta(ENDPOINT), false);
  // si no se puede saber, no se dice «activados»
  aparato({ responde: () => new Response("", { status: 500 }) });
  assert.equal(await esDeEstaCuenta(ENDPOINT), null);
  aparato({ responde: () => "falla" });
  assert.equal(await esDeEstaCuenta(ENDPOINT), null);
  aparato({ responde: () => "cuelga" });
  assert.equal(await esDeEstaCuenta(ENDPOINT, 30), null);
  // la ventana y el gancho preguntan a la vez: va una sola pregunta
  const b = aparato({ responde: () => json({ mia: true }) });
  assert.deepEqual(await Promise.all([esDeEstaCuenta(ENDPOINT), esDeEstaCuenta(ENDPOINT)]), [true, true]);
  assert.equal(b.pedidos.length, 1);
});

test("la huella del navegador es la misma cuenta que hace el servidor, y una cuenta en revisión también puede preguntar", async () => {
  aparato();
  assert.equal(await huellaDeAviso(ENDPOINT), createHash("sha256").update(ENDPOINT).digest("hex"));
  const rutas = leer("server/routes.ts");
  const esMia = rutas.slice(rutas.indexOf('app.get("/api/push/es-mia"'), rutas.indexOf("// ========== AVATAR UPLOAD"));
  assert.ok(esMia.length > 100, "falta la ruta GET /api/push/es-mia");
  assert.match(esMia, /if \(!req\.isAuthenticated\(\)\) return res\.sendStatus\(401\);/);
  assert.match(esMia, /storage\.getPushSubscriptionsByUser\(req\.user!\.id\)/, "solo las de la cuenta de ahora");
  assert.match(esMia, /crypto\.subtle\.digest\("SHA-256", new TextEncoder\(\)\.encode\(endpoint\)\)\)\.toString\("hex"\)/);
  assert.match(esMia, /res\.json\(\{ mia: mias\.includes\(huella\) \}\)/);
  // es GET a propósito: server/cuenta-en-revision.ts le cierra a una cuenta sin aprobar todo lo que escribe
  assert.equal(permitidoEnRevision("GET", "/api/push/es-mia"), true);
  assert.equal(permitidoEnRevision("POST", "/api/push/es-mia"), false);
});

test("/api/push/unsubscribe borra solo la suscripción de la propia cuenta y dice si era suya", () => {
  const rutas = leer("server/routes.ts");
  const quitar = rutas.slice(rutas.indexOf('app.post("/api/push/unsubscribe"'), rutas.indexOf('app.get("/api/push/es-mia"'));
  assert.match(quitar, /const quitadas = await storage\.deletePushSubscription\(req\.user!\.id, endpoint\);/);
  assert.match(quitar, /quitada: quitadas > 0, cuenta: req\.user!\.id \}/, "y de qué cuenta: la de la sesión");
  const almacen = leer("server/storage.ts");
  assert.match(almacen, /deletePushSubscription\(userId: number, endpoint: string\): Promise<number>;/);
  const borrar = almacen.slice(almacen.indexOf("async deletePushSubscription("), almacen.indexOf("async getPushSubscriptionsByUser("));
  assert.match(borrar, /\.where\(and\(eq\(pushSubscriptions\.userId, userId\), eq\(pushSubscriptions\.endpoint, endpoint\)\)\)/);
  assert.doesNotMatch(borrar, /\.where\(eq\(pushSubscriptions\.endpoint, endpoint\)\)/, "nunca por la dirección sola");
});

test("«Cerrar sesión» le pasa a /api/logout la dirección de los avisos y anota lo que contesta, también si la sesión no se cerró", () => {
  const auth = leer("client/src/hooks/use-auth.ts").replace(/\r\n/g, "\n");
  const salir = auth.slice(auth.indexOf("const logoutMutation"), auth.indexOf("return {", auth.indexOf("const logoutMutation")));
  const direccion = salir.indexOf("const endpoint = await direccionParaSalir().catch(() => null);");
  const cerrar = salir.indexOf("fetch(RUTAS.auth.logout");
  assert.ok(direccion > 0 && direccion < cerrar);
  assert.match(salir, /\.\.\.\(endpoint \? \{ headers: \{ "Content-Type": "application\/json" \}, body: JSON\.stringify\(\{ endpoint \}\) \} : \{\}\)/);
  // el servidor los quita aunque la sesión no se pueda cerrar, y dice de qué cuenta eran: se anota antes de ver si salió
  assert.match(salir, /anotarSalida\(\(await res\?\.json\(\)\.catch\(\(\) => null\)\)\?\.avisos\);\n\s*if \(!res\?\.ok\) throw new Error\("Error al cerrar sesión"\);/);
  // ya no se pide aparte ni se devuelve nada desde aquí: el servidor los quita en el mismo pedido
  assert.doesNotMatch(salir, /getQueryData|devolverAvisosAlVolver|push\/unsubscribe|soltarAvisosAlSalir/);
});

test("«Reintentar» registra otra vez el trabajador de fondo si este navegador no lo tiene", async () => {
  const a = aparato({ registrado: false });
  assert.equal(await registrarTrabajadorSiFalta(), true);
  assert.deepEqual(a.registrados, ["/sw.js"], "igual que main.tsx");
  assert.equal(await registrarTrabajadorSiFalta(), true);
  assert.equal(a.registrados.length, 1, "si ya está, no se registra otra vez");
  assert.match(leer("client/src/main.tsx"), /navigator\.serviceWorker\.register\("\/sw\.js"\)/);
  poner("navigator", { serviceWorker: { getRegistration: async () => undefined, register: async () => Promise.reject(new Error("no")) } });
  assert.equal(await registrarTrabajadorSiFalta(), false);
  // la ventana lo hace antes de esperar al trabajador, solo al reintentar
  const ventana = leer("client/src/components/perfil/avisos.tsx");
  const reintento = ventana.indexOf("if (intento > 0 && !(await registrarTrabajadorSiFalta()))");
  assert.ok(reintento > 0 && reintento < ventana.indexOf("await navigator.serviceWorker.ready"));
});

test("«Guardado» no le quita ancho a la frase ni alto a la fila, y el lector de pantalla lo sigue oyendo", () => {
  const ventana = leer("client/src/components/perfil/avisos.tsx");
  const fila = ventana.slice(ventana.indexOf('className="ca-si pf-correo"'), ventana.indexOf("))", ventana.indexOf('className="ca-si pf-correo"')));
  assert.ok(fila.length > 0, "las filas de los correos llevan pf-correo");
  // el interruptor sigue siendo hijo directo de la fila (sus colores salen de `.pa .ca-si>[role='switch']`)
  assert.match(fila, /<\/label>\s*<Switch /);
  // la región viva está desde el principio y solo cambia su texto; la palabra es para el lector de pantalla
  assert.match(fila, /<span className="pf-guardado" role="status"[^>]*>\s*\{listo\?\.clave === c\.clave \? <Fragment key=\{listo\.vez\}><Check aria-hidden="true" \/><span className="sr-only">Guardado<\/span><\/Fragment> : null\}/);
  const css = leer("client/src/components/perfil/perfil.css");
  const regla = (selector: string) => css.match(new RegExp(`(?:^|\\n)${selector.replace(/[.[\]()>'*]/g, "\\$&")}\\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(regla(".pf-guardado"), /position:absolute/, "fuera del flujo: no ocupa lugar en la fila");
  assert.match(regla(".pf-guardado"), /pointer-events:none/, "no tapa el toque del interruptor");
  assert.match(regla(".pf-correo"), /position:relative/);
  assert.doesNotMatch(css, /\.pf-guardado:empty/, "ya no hace falta corregir el hueco de la vacía");
  // el toque del interruptor llega a 48 × 60 px sin mover nada (se mide desde adentro de su borde de 2 px: 20 × 40)
  assert.match(regla(".pf-correo>[role='switch']::after"), /position:absolute;inset:-14px -10px/);
});

test("cambiar un correo detiene la lectura que iba en camino antes de poner el valor nuevo", () => {
  const ventana = leer("client/src/components/perfil/avisos.tsx");
  const cambiar = ventana.slice(ventana.indexOf("const cambiar = async"), ventana.indexOf("const lista = CORREOS"));
  const detener = cambiar.indexOf("await qc.cancelQueries({ queryKey: LLAVE });");
  assert.ok(detener > 0, "falta detener la lectura de /api/email-preferences");
  assert.ok(detener < cambiar.indexOf("qc.setQueryData"), "antes del valor nuevo");
});

test("los textos de «Avisos» sirven en el teléfono y en la computadora, y en el iPhone dicen dónde está el permiso", () => {
  const ventana = leer("client/src/components/perfil/avisos.tsx");
  // dónde se permiten vive una sola vez (lib/avisos-telefono.ts) y lo usan el perfil y el juego
  const ayuda = leer("client/src/lib/avisos-telefono.ts");
  const juego = leer("client/src/games/templo/AvisosUI.tsx");
  assert.ok(ventana.includes("<p>{dondeSePermiten()}</p>"), "el perfil dice dónde se permiten");
  assert.ok(juego.includes("? dondeSePermiten()"), "el juego también");
  assert.doesNotMatch(juego, /el candado junto a la dirección\) y vuelve a intentar/, "ni el juego manda al iPhone a buscar un candado");
  for (const texto of [">En este aparato</h3>", "Activar avisos en este aparato", "Los avisos están activados en este aparato."]) assert.ok(ventana.includes(texto), texto);
  assert.doesNotMatch(ventana, /en este teléfono/i, "en la computadora no es un teléfono");
  assert.doesNotMatch(ventana, /el candado junto a la dirección\) y vuelve a intentar/, "en el iPhone no hay barra de dirección, ni nada que tocar para «volver a intentar»");
  // en el iPhone el permiso está en Ajustes, con el nombre corto de la app (el de su ícono)
  const { short_name } = JSON.parse(leer("client/public/manifest.json")) as { short_name: string };
  assert.ok(ayuda.includes(`abre Ajustes → Notificaciones → «${short_name}» y activa «Permitir notificaciones».`));
  assert.ok(ayuda.includes('if (aparato === "iphone") return'));
  // «Ya los permití» vuelve a leer el permiso (y lo mira todo otra vez)
  assert.match(ventana, /onClick=\{yaLosPermiti\}[^>]*>\s*<RefreshCw aria-hidden="true" \/>Ya los permití/);
  assert.match(ventana, /const yaLosPermiti = \(\) => \{\s*reintentar\(\);/);
});
