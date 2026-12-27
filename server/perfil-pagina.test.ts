// «Mi perfil» rehecho el 26-dic-2026 (pedido de Luis: «acomoda, acomoda»): una sola pantalla, sin pestañas, con sus
// ventanas «Mis datos», «Avisos» y «Cuenta y seguridad». Esta prueba lee el código (no arranca nada) y vigila lo que no
// puede volver atrás: lo que gasta la bienvenida de «Mis logros», las pestañas, «Eliminar mi cuenta» al final, los
// enlaces viejos de los correos y que solo se mande lo que cambió. Las cuentas puras están en client/src/lib/perfil.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const leer = (ruta: string) => readFileSync(new URL(`../client/src/${ruta}`, import.meta.url), "utf8");
const PIEZAS = readdirSync(new URL("../client/src/components/perfil/", import.meta.url)).filter((f) => f.endsWith(".tsx")).map((f) => `components/perfil/${f}`);
const PANTALLA = ["pages/profile.tsx", ...PIEZAS];
const TODO = [...PANTALLA, "components/academia/insignia-perfil.tsx", "lib/perfil.ts"];

test("el perfil nunca abre ni pide «Mis logros» ni el resumen del club", () => {
  assert.ok(PIEZAS.length >= 5, "faltan las piezas de components/perfil");
  for (const ruta of TODO) {
    const fuente = leer(ruta);
    for (const prohibido of ["/api/academia/logros", "/academia/logros", "/api/club/summary"]) {
      assert.ok(!fuente.includes(prohibido), `${ruta} no puede usar ${prohibido}: abrirlo gasta la bienvenida de «Mis logros»`);
    }
  }
});

test("una sola pantalla: sin pestañas ni las tarjetas viejas, con la raíz del sitio", () => {
  for (const ruta of PANTALLA) {
    const fuente = leer(ruta);
    assert.ok(!/from "@\/components\/ui\/(tabs|card)"/.test(fuente), `${ruta}: el perfil ya no usa pestañas ni Card`);
  }
  assert.match(leer("pages/profile.tsx"), /className="pa pa-sitio pf"/);
});

test("«Eliminar mi cuenta» va siempre, al final de la pantalla", () => {
  const fuente = leer("pages/profile.tsx");
  const ajustes = fuente.indexOf("<Ajustes");
  const eliminar = fuente.indexOf("<EliminarCuenta");
  assert.ok(ajustes > 0 && eliminar > ajustes, "«Eliminar mi cuenta» va después de «Ajustes»");
  assert.ok(fuente.indexOf("<LoTuyo") < ajustes && fuente.indexOf("<CabeceraPerfil") < fuente.indexOf("<LoTuyo"), "quién eres, lo tuyo y ajustes, en ese orden");
  // la misma pieza vive en /eliminar-cuenta: no pierde lo que la prueban
  const pieza = leer("components/cuenta/eliminar-cuenta.tsx");
  for (const id of ["card-eliminar-cuenta", "button-eliminar-cuenta", "input-eliminar-clave", "input-eliminar-confirmar", "button-confirmar-eliminar"]) {
    assert.ok(pieza.includes(`data-testid="${id}"`), `eliminar-cuenta.tsx perdió ${id}`);
  }
  assert.match(pieza, /<section className=\{?[`"]pa pa-sitio\b/, "la tarjeta lleva su propia raíz del sitio (en /eliminar-cuenta no hay otra)");
  // en /eliminar-cuenta va en una rejilla de dos columnas: llena el alto de su fila, como «¿No puedes entrar?»
  assert.match(pieza, /enSuPagina \? "h-full content-start/, "en su página, la tarjeta llena el alto de su fila");
});

test("los enlaces viejos con ?tab= siguen llevando a su lugar", () => {
  const cuentas = leer("lib/perfil.ts");
  for (const tab of ["notificaciones", "amigos", "capacitaciones"]) assert.ok(cuentas.includes(`tab === "${tab}"`), `falta ?tab=${tab}`);
  const pagina = leer("pages/profile.tsx");
  assert.match(pagina, /destinoDeTab\(busqueda\)/);
  assert.match(pagina, /navegar\("\/perfil", \{ replace: true \}\)/, "?tab=notificaciones deja /perfil limpio");
});

test("la cuenta en revisión tiene su propio aviso (no el mismo testid de la barra de arriba)", () => {
  const fuente = PANTALLA.map(leer).join("\n");
  assert.ok(!fuente.includes('"aviso-en-revision"'), "aviso-en-revision es el de layout.tsx");
  assert.ok(fuente.includes('data-testid="perfil-en-revision"'));
});

test("«Mis datos» manda solo lo que cambió y no pide los datos de la iglesia a la Administración", () => {
  assert.match(leer("components/perfil/mis-datos.tsx"), /cambiosDelFormulario\(antes, datos\)/);
  const cabecera = leer("components/perfil/cabecera.tsx");
  // la línea entera: así no pasa una que también lo pida a la Administración («!user.churchId || !administracion»)
  assert.match(cabecera, /const buscaPedido = !user\.churchId && !administracion;/, "/api/mi-iglesia a la Administración le trae todas las iglesias");
  assert.match(cabecera, /"\/api\/mi-iglesia"\),\s*enabled: buscaPedido,/);
  // una cuenta en revisión puede pedir unirse (server/cuenta-en-revision.ts deja /api/member-channeling): ve su pedido
  assert.doesNotMatch(cabecera, /const buscaPedido = [^;]*(enRevision|pendienteRevision)/, "a la cuenta en revisión también se le busca su pedido de iglesia");
  assert.ok(!cabecera.includes("EN_REVISION_SE_ABRE"), "la fila de la iglesia no dice que se abre al aprobar la cuenta: ya se puede pedir unirse");
});

test("«Mis datos» y el servidor usan la misma lista de campos y los mismos topes (shared/perfil-campos.ts)", () => {
  const servidor = readFileSync(new URL("./cuenta-datos.ts", import.meta.url), "utf8");
  for (const [ruta, fuente] of [["server/cuenta-datos.ts", servidor], ["client/src/lib/perfil.ts", leer("lib/perfil.ts")]]) {
    assert.match(fuente, /from "@shared\/perfil-campos"/, `${ruta} toma la lista de shared/perfil-campos.ts`);
    assert.doesNotMatch(fuente, /\b(const|let|var) (CAMPOS_DEL_PERFIL|TOPES)\b/, `${ruta} no puede tener su propia copia de la lista ni de los topes`);
  }
  assert.doesNotMatch(servidor, /\b(const|let|var) PARECE_CORREO\b/, "la forma del correo es la de shared/alias.ts");
  // cada campo de la ventana corta donde corta el servidor: ninguno con un número escrito a mano
  assert.doesNotMatch(leer("components/perfil/mis-datos.tsx"), /(maxLength|tope)=\{\d+\}/, "los topes de «Mis datos» salen de TOPES");
});

test("los avisos al teléfono solo quedan activados si el servidor guardó la suscripción y es de la cuenta de ahora", () => {
  const gancho = leer("hooks/use-push-notifications.ts");
  const ayudas = leer("lib/avisos-telefono.ts");
  // (27-dic-2026) la manda siempre al servidor y mira su respuesta antes de marcar «activado»
  const guardar = ayudas.slice(ayudas.indexOf("export async function guardarEnElServidor"), ayudas.indexOf("export async function quitarDelServidor"));
  assert.match(guardar, /fetch\("\/api\/push\/subscribe"[\s\S]*return r\.ok;/, "se mira la respuesta del servidor");
  const suscribir = gancho.slice(gancho.indexOf("const subscribe = useCallback"), gancho.indexOf("const unsubscribe = useCallback"));
  const enviar = suscribir.indexOf("await guardarEnElServidor(subscription)");
  assert.ok(enviar > 0 && enviar < suscribir.indexOf("setIsSubscribed(true)"), "antes de marcar «activado»");
  assert.doesNotMatch(suscribir.slice(0, enviar), /return true/, "aunque el navegador ya estuviera suscrito, se manda (podía ser de otra cuenta)");
  // «activados» solo con la confirmación del servidor, en la ventana y en el gancho (Jerusalén en línea): no basta con que el
  // navegador tenga una suscripción, que en un teléfono que usan varios puede ser de otra persona
  const ventana = leer("components/perfil/avisos.tsx");
  assert.match(ventana, /const mia = s \? await esDeEstaCuenta\(s\.endpoint\) : false;/);
  assert.match(ventana, /else setSuscrito\(mia\);/);
  assert.deepEqual([...ventana.matchAll(/setSuscrito\(([^)]*)\)/g)].map((m) => m[1]).sort(), ["false", "false", "mia", "null", "true"], "nadie más marca «activados»");
  assert.match(ventana, /const ok = await push\.subscribe\(\);[\s\S]{0,60}if \(ok\) setSuscrito\(true\);/, "«activados» tras guardarla el servidor");
  assert.match(gancho, /const mia = sub \? await esDeEstaCuenta\(sub\.endpoint\) : false;/);
  assert.doesNotMatch(gancho, /setIsSubscribed\(!!sub\)/);
  // al salir, /api/logout quita la suscripción de la cuenta que sale en el mismo paso: el navegador le da la dirección
  const auth = leer("hooks/use-auth.ts");
  const salir = auth.slice(auth.indexOf("const logoutMutation"));
  const direccion = salir.indexOf("await direccionParaSalir()");
  assert.ok(direccion > 0 && direccion < salir.indexOf("fetch(RUTAS.auth.logout"), "antes de /api/logout");
  // y /api/push/unsubscribe borra solo las de la propia cuenta
  const rutas = readFileSync(new URL("./routes.ts", import.meta.url), "utf8");
  const quitar = rutas.slice(rutas.indexOf('app.post("/api/push/unsubscribe"'), rutas.indexOf('app.get("/api/push/es-mia"'));
  assert.match(quitar, /storage\.deletePushSubscription\(req\.user!\.id, endpoint\)/);
  // el juego usa el mismo gancho: lo que devuelve no cambia
  assert.match(gancho, /return \{\s*isSupported,\s*isSubscribed,\s*permission,\s*loading,\s*subscribe,\s*unsubscribe,\s*\};/);
});

test("las personas bloqueadas: el perfil dice cuando no hay nadie; en «Amigos» se ve como antes", () => {
  assert.match(leer("components/perfil/cuenta.tsx"), /<PersonasBloqueadas conVacio=/);
  const bloquear = leer("components/moderacion/bloquear.tsx");
  assert.match(bloquear, /<Card data-testid="card-bloqueadas">/, "la tarjeta de «Amigos» sigue igual");
  assert.match(bloquear, /if \(!bloqueadas\.length\) return null;/, "en «Amigos», sin nadie bloqueado no sale");
});

// Lo que vigila de verdad: ningún ícono de lucide con «Church» o «Cross» dentro de su nombre en los archivos del perfil
// (Church dibuja una iglesia con su cruz: aquí va HouseHeart). Mira el nombre que se importa, también con otro nombre
// encima («Church as Iglesia») o con sus otros nombres («ChurchIcon», «LucideChurch»), y que nadie los traiga todos con
// «import * as». La regla de CLAUDE.md («Nada que parezca una cruz…») es de «Lo visual del juego»; en la web, la X de
// cerrar de las ventanas comunes y el «+» de agregar son los de todo el sitio y se quedan (UserRoundPlus es el ícono de
// «Amigos» en toda la web). Así quedó decidido el 27-dic-2026.
test("ningún ícono con «Church» o «Cross» en su nombre en los archivos del perfil", () => {
  const iconosDe = (fuente: string) =>
    [...fuente.matchAll(/import\s*\{([^}]*)\}\s*from\s*"lucide-react"/g)]
      .flatMap((m) => m[1].split(","))
      .map((s) => s.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim())
      .filter(Boolean);
  const pareceCruz = (nombre: string) => /Church|Cross/.test(nombre);
  // la prueba se prueba a sí misma: si dejara de ver estos nombres, ya no vigilaría nada
  const muestra = 'import { Ban, ChurchIcon,\n  Cross as Cruz, type LucideIcon } from "lucide-react";\nimport { Church as Iglesia } from "lucide-react";';
  assert.deepEqual(iconosDe(muestra).filter(pareceCruz), ["ChurchIcon", "Cross", "Church"]);
  for (const ruta of [...TODO, "components/cuenta/eliminar-cuenta.tsx", "components/moderacion/bloquear.tsx"]) {
    const fuente = leer(ruta);
    assert.doesNotMatch(fuente, /import\s*\*\s*as\s+\w+\s+from\s*"lucide-react"/, `${ruta}: los íconos se traen por su nombre`);
    for (const i of iconosDe(fuente)) assert.ok(!pareceCruz(i), `${ruta}: el ícono ${i} lleva una cruz (para una iglesia va HouseHeart)`);
  }
});
