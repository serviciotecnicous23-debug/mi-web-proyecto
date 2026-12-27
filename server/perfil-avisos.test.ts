// Los avisos del perfil (27-dic-2026): npx tsx --test server/perfil-avisos.test.ts
// En un teléfono que usan varios, la suscripción del navegador puede ser de otra cuenta. Esta prueba vigila que:
//   - «activados» salga solo si el servidor dice que la suscripción es de la cuenta de ahora (se pregunta por GET, con la
//     huella de la dirección);
//   - al salir, el servidor quite la de la cuenta que sale, sin tocar la del navegador ni frenar la salida;
//   - esa misma cuenta la recupere al volver a entrar, una sola vez, solo si al salir el servidor confirmó que era suya (y
//     con el número que él dice), y otra cuenta no;
//   - si la sesión no se cerró, vuelvan a la cuenta que confirmó el servidor, y no si mientras tanto empezó otra salida;
//   - /api/push/unsubscribe borre solo lo de la propia cuenta;
//   - «Reintentar» registre otra vez el trabajador de fondo, y «Guardado» no haga saltar las filas de los correos.
// Las ayudas de client/src/lib/avisos-telefono.ts corren con un navegador de mentira; lo demás se lee del código.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  cuentaQueVuelve, devolverAvisosAlVolver, esDeEstaCuenta, huellaDeAviso, registrarTrabajadorSiFalta, soltarAvisosAlSalir,
} from "../client/src/lib/avisos-telefono";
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

test("al salir, el servidor quita la suscripción de la cuenta que sale, y la del navegador y el permiso se quedan", async () => {
  const a = aparato({ responde: servidor(true) });
  await soltarAvisosAlSalir();
  assert.deepEqual(a.pedidos, [{ url: "/api/push/unsubscribe", metodo: "POST", cuerpo: { endpoint: ENDPOINT } }]);
  assert.equal(a.soltadas(), 0, "nunca se llama a unsubscribe() del navegador");
  assert.equal(cuentaQueVuelve(), 7, "se anota solo el número de la cuenta (el que dice el servidor), para devolvérselos si vuelve");
});

test("si el servidor dice que no era de la cuenta que sale, no se anota, ni se pisa la de quien salió antes", async () => {
  // Ana activa los avisos y sale; entra su hijo, no los activa, y sale
  const a = aparato({ responde: servidor(true) });
  await soltarAvisosAlSalir();
  a.pedidos.length = 0;
  poner("fetch", async () => json({ quitada: false, cuenta: 8 }));
  await soltarAvisosAlSalir();
  assert.equal(cuentaQueVuelve(), 7, "el hijo no quedó anotado: al volver a entrar, no le llegan solos");
});

test("salir nunca se frena: espera como mucho 1,5 s si el servidor no contesta, y sigue aunque falle", async () => {
  aparato({ responde: () => "cuelga" });
  const antes = Date.now();
  await soltarAvisosAlSalir({ plazo: 1700 });
  const tardo = Date.now() - antes;
  assert.ok(tardo >= 1400 && tardo < 2500, `tardó ${tardo} ms`);
  const corto = Date.now();
  await soltarAvisosAlSalir({ tope: 40, plazo: 80 });
  assert.ok(Date.now() - corto < 1000);
  aparato({ responde: () => "falla" });
  await soltarAvisosAlSalir();
  assert.equal(cuentaQueVuelve(), null, "sin la confirmación del servidor no se anota a nadie");
  // sin avisos en el navegador, ni pregunta
  const b = aparato({ responde: servidor(true) });
  delete (globalThis as { PushManager?: unknown }).PushManager;
  await soltarAvisosAlSalir();
  assert.equal(b.pedidos.length, 0);
  assert.equal(cuentaQueVuelve(), null);
});

test("si no se supo de quién era (sin internet, el servidor caído, sin sesión), no se anota a nadie ni se pisa la marca de otra cuenta", async () => {
  // Ana (7) activó los avisos y salió bien: queda su marca
  aparato({ responde: servidor(true, 7) });
  await soltarAvisosAlSalir();
  assert.equal(cuentaQueVuelve(), 7);
  // entra Beto (8), que nunca tocó «Activar», y sale: sin internet, mientras el servidor se reinicia, con la sesión ya
  // cerrada en otra pestaña, o con una respuesta que no dice de quién era
  const fallas: Array<() => Promise<Response>> = [
    async () => Promise.reject(new TypeError("Failed to fetch")),
    async () => new Response("", { status: 502 }),
    async () => new Response("", { status: 429 }),
    async () => json({ message: "No autenticado" }, 401),
    async () => json({ message: "Suscripción eliminada" }),
    async () => json({ message: "Suscripción eliminada", quitada: true }),
  ];
  for (const falla of fallas) {
    poner("fetch", falla);
    await soltarAvisosAlSalir();
    assert.equal(cuentaQueVuelve(), 7, "la marca de Ana sigue: sus avisos vuelven a ella, no a Beto");
  }
  // ni cuando el servidor dice que no eran de Beto
  poner("fetch", async () => json({ message: "Suscripción eliminada", quitada: false, cuenta: 8 }));
  await soltarAvisosAlSalir();
  assert.equal(cuentaQueVuelve(), 7);
  assert.equal(await devolverAvisosAlVolver(8), false, "a Beto no le llegan solos");
});

test("con dos pestañas, se anota la cuenta de la sesión (la que dice el servidor), no la que esta pestaña tiene guardada", async () => {
  // en la otra pestaña Ana salió y entró Beto (8), que activó los avisos; esta todavía muestra a Ana, y aquí se sale
  const a = aparato({ responde: servidor(true, 8) });
  await soltarAvisosAlSalir();
  assert.equal(cuentaQueVuelve(), 8, "los avisos eran de Beto: vuelven a él");
  assert.equal(await devolverAvisosAlVolver(7), false, "y no a Ana");
  assert.equal(a.de("/api/push/subscribe").length, 0);
  assert.equal(await devolverAvisosAlVolver(8), true);
});

test("si la quita tarda más que la espera y la salida falla, los avisos vuelven a la cuenta cuando el servidor contesta", async () => {
  const a = aparato({ responde: servidor(true) });
  const delAparato = globalThis.fetch;
  // la quita contesta a los 300 ms (el servidor ya la borró), y la salida dejó de esperarla a los 50
  poner("fetch", async (url: string, init?: RequestInit) => {
    if (String(url) === "/api/push/unsubscribe") await new Promise((listo) => setTimeout(listo, 300));
    return delAparato(url, init);
  });
  const salida = await soltarAvisosAlSalir({ tope: 50 });
  assert.equal(cuentaQueVuelve(), null, "todavía no contestó");
  // /api/logout falló: use-auth.ts pide devolverlos enseguida; se espera la respuesta de la quita, que dice de quién eran
  assert.equal(await salida.devolver(), true);
  assert.equal(a.de("/api/push/subscribe").length, 1);
  assert.equal(cuentaQueVuelve(), null);
  // una quita que no contesta nunca se corta a su plazo: la vuelta no se queda esperando para siempre
  aparato({ responde: () => "cuelga" });
  const colgada = await soltarAvisosAlSalir({ tope: 20, plazo: 100 });
  const antes = Date.now();
  assert.equal(await colgada.devolver(), false);
  assert.equal(await devolverAvisosAlVolver(7), false);
  assert.ok(Date.now() - antes < 1000, "esperó solo hasta el plazo");
});

test("si la cuenta vuelve a entrar antes de que conteste la quita de su salida, la vuelta espera esa respuesta", async () => {
  const a = aparato({ responde: servidor(true) });
  const delAparato = globalThis.fetch;
  poner("fetch", async (url: string, init?: RequestInit) => {
    if (String(url) === "/api/push/unsubscribe") await new Promise((listo) => setTimeout(listo, 300));
    return delAparato(url, init);
  });
  await soltarAvisosAlSalir({ tope: 50 });
  // la sesión se cerró y Ana entra otra vez enseguida: la barra de abajo pide la vuelta antes de que conteste la quita
  assert.equal(await devolverAvisosAlVolver(7), true);
  assert.equal(a.de("/api/push/subscribe").length, 1);
  assert.equal(cuentaQueVuelve(), null);
});

test("si se toca otra vez «Cerrar sesión» mientras la primera quita no contesta, la vuelta de la primera ya no se manda", async () => {
  const a = aparato({ responde: servidor(true) });
  const delAparato = globalThis.fetch;
  poner("fetch", async (url: string, init?: RequestInit) => {
    if (String(url) === "/api/push/unsubscribe") await new Promise((listo) => setTimeout(listo, 300));
    return delAparato(url, init);
  });
  // la primera salida: su quita tarda y /api/logout falla (sin internet), así que use-auth.ts pide la vuelta
  const primera = await soltarAvisosAlSalir({ tope: 50 });
  const vuelta = primera.devolver();
  // vuelve el internet y Ana toca otra vez «Cerrar sesión» antes de que conteste la primera quita; esta vez sí sale
  await soltarAvisosAlSalir({ tope: 50 });
  assert.equal(await vuelta, false, "la vuelta de la primera salida no se manda");
  await new Promise((listo) => setTimeout(listo, 400));
  assert.equal(a.de("/api/push/unsubscribe").length, 2);
  assert.equal(a.de("/api/push/subscribe").length, 0, "los avisos de Ana no vuelven a su cuenta después de salir");
  assert.equal(cuentaQueVuelve(), 7, "y vuelven a ella cuando entre otra vez");
});

test("una salida que empieza mientras se devuelven los avisos pide su quita cuando el servidor ya terminó de guardarlos", async () => {
  const a = aparato({ responde: servidor(true) });
  const delAparato = globalThis.fetch;
  let guardada = false;
  const alQuitar: boolean[] = [];
  poner("fetch", async (url: string, init?: RequestInit) => {
    if (String(url) === "/api/push/unsubscribe") alQuitar.push(guardada);
    if (String(url) !== "/api/push/subscribe") return delAparato(url, init);
    const respuesta = await delAparato(url, init);
    await new Promise((listo) => setTimeout(listo, 300));
    guardada = true;
    return respuesta;
  });
  const primera = await soltarAvisosAlSalir();
  // /api/logout falló: se devuelven, y el servidor tarda en guardarlos
  const vuelta = primera.devolver();
  await new Promise((listo) => setTimeout(listo, 30));
  assert.equal(a.de("/api/push/subscribe").length, 1, "ya se mandó");
  // Ana toca otra vez «Cerrar sesión»
  await soltarAvisosAlSalir({ tope: 1000 });
  assert.deepEqual(alQuitar, [false, true], "la segunda quita sale después de la vuelta: el servidor no la deja puesta");
  await vuelta;
  assert.equal(cuentaQueVuelve(), 7, "la marca es la de la última salida");
});

test("con dos pestañas, si la sesión no se cerró, los avisos vuelven a la cuenta de la sesión (la que dijo el servidor)", async () => {
  // esta pestaña todavía muestra a Ana (7), pero en la otra entró Beto (8); aquí se toca «Cerrar sesión» y /api/logout falla
  const a = aparato({ responde: servidor(true, 8) });
  const salida = await soltarAvisosAlSalir();
  assert.equal(await salida.devolver(), true);
  assert.equal(a.de("/api/push/subscribe").length, 1, "vuelven a Beto, que sigue adentro");
  assert.equal(cuentaQueVuelve(), null);
  // si el servidor dijo que no eran de la cuenta de la sesión, no hay nada que devolver
  const b = aparato({ responde: servidor(false, 8) });
  const otra = await soltarAvisosAlSalir();
  assert.equal(await otra.devolver(), false);
  assert.equal(b.de("/api/push/subscribe").length, 0);
});

test("sin suscripción en el navegador, salir no le pide nada al servidor", async () => {
  const a = aparato({ suscrito: false });
  await soltarAvisosAlSalir();
  assert.equal(a.pedidos.length, 0);
  assert.equal(cuentaQueVuelve(), null);
});

test("la misma cuenta los recupera al volver a entrar, una sola vez; otra cuenta no los recibe sola", async () => {
  const a = aparato({ responde: servidor(true) });
  await soltarAvisosAlSalir();
  assert.equal(await devolverAvisosAlVolver(8), false);
  assert.equal(a.de("/api/push/subscribe").length, 0, "otra cuenta ve «Activar» en «Avisos»");
  assert.equal(cuentaQueVuelve(), 7, "la marca sigue esperando a su cuenta");
  assert.equal(await devolverAvisosAlVolver(7), true);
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
  await soltarAvisosAlSalir();
  a.notificacion.permission = "denied";
  assert.equal(await devolverAvisosAlVolver(7), false);
  assert.equal(a.de("/api/push/subscribe").length, 0);
  assert.equal(cuentaQueVuelve(), null);

  a = aparato({ responde: servidor(true) });
  await soltarAvisosAlSalir();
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

test("salir de la cuenta quita los avisos antes de cerrar la sesión, y si no se cerró se los devuelve", () => {
  const auth = leer("client/src/hooks/use-auth.ts");
  const salir = auth.slice(auth.indexOf("const logoutMutation"), auth.indexOf("return {", auth.indexOf("const logoutMutation")));
  const soltar = salir.indexOf("const salida = await soltarAvisosAlSalir().catch(() => null);");
  const cerrar = salir.indexOf("fetch(RUTAS.auth.logout");
  assert.ok(soltar > 0 && soltar < cerrar, "antes de /api/logout, que deja sin sesión para quitarla");
  // a la cuenta que confirmó el servidor al quitarlos (salida.devolver), no a la que esta pestaña tiene guardada
  assert.doesNotMatch(salir, /getQueryData|devolverAvisosAlVolver/);
  assert.match(salir.slice(cerrar), /if \(!res\?\.ok\) \{\s*(?:\/\/[^\n]*\n\s*)*void salida\?\.devolver\(\);/);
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
