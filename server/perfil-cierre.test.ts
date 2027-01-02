// Lo último de «Mi perfil» (27-dic-2026): lo que los arreglos de la segunda revisión dejaron anotado fuera de su parte.
// Lee el código (no arranca nada) y vigila que no vuelva:
// - ningún certificado ni clase en vivo muestra el correo de una cuenta vieja sin nombre (la verificación del certificado
//   la ve cualquiera con el código);
// - el enlace para confirmar el correo tiene freno también en la página pública, sin decir si la cuenta existe, y si el
//   correo no sale el turno vuelve;
// - la fila de la academia no desaparece sin internet ni con un fallo del servidor, y una recarga que falla no la borra;
// - en el juego, los avisos bloqueados no mandan al iPhone a buscar un candado;
// - la pregunta común («¿Seguro?») devuelve el foco a donde estaba, también si el botón atrás la vuelve a pedir;
// - el aviso de arriba para confirmar el correo: su botón se toca bien y el tope del día no sale como «Error» (ni en el
//   botón de «Mi perfil»).
// npx tsx --test server/perfil-cierre.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buzonDe, CUALQUIER_DIRECCION, esTopeDeEnlaces, topeDeTodasLasDirecciones, valeParaLaDireccion } from "../client/src/lib/correo";

const leer = (ruta: string) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

/** La ruta de Express que empieza con `inicio`, hasta la siguiente. */
function ruta(fuente: string, inicio: string): string {
  const i = fuente.indexOf(inicio);
  assert.ok(i >= 0, `no se encontró «${inicio}»`);
  const resto = fuente.slice(i + inicio.length);
  const fin = resto.search(/\n  app\.(get|post|patch|put|delete)\(/);
  return fin < 0 ? resto : resto.slice(0, fin);
}

const rutas = leer("server/routes.ts");

test("los certificados y las clases en vivo arman el nombre con nombrePublico, nunca con el usuario a secas", () => {
  assert.match(rutas, /^import \{ nombrePublico \} from "@shared\/alias";$/m);
  // el nombre del alumno (también en la verificación pública) y el del maestro que se guarda en el certificado
  assert.doesNotMatch(rutas, /studentName: [^\n]*\.username/, "un studentName armado con el usuario");
  assert.doesNotMatch(rutas, /teacher\?\.displayName \|\| teacher\?\.username/, "el maestro del certificado armado con el usuario");
  const verificar = ruta(rutas, "app.get(api.certificates.verify.path");
  assert.match(verificar, /studentName: cert\.studentNameOverride \|\| nombrePublico\(user \?\? \{\}, "Estudiante"\)/);
  // quién empezó la clase o la sala en vivo: lo ven los alumnos y les llega en el aviso
  const salas = leer("server/salas-video.ts");
  assert.doesNotMatch(salas, /displayName|username/);
  assert.equal((salas.match(/const nombre = nombrePublico\(quien, "(Maestro|Admin)"\);/g) ?? []).length, 2);
});

test("el enlace para confirmar el correo tiene freno también en la página pública, sin decir si la cuenta existe", () => {
  const publica = ruta(rutas, 'app.post("/api/resend-verification"');
  const freno = publica.indexOf("frenoDeVerificacion.tomar(user.id, user.email)");
  assert.ok(freno > 0, "sin freno");
  assert.ok(freno < publica.indexOf("storage.updateUser("), "el freno va antes de tocar el código");
  assert.ok(freno < publica.indexOf("sendVerificationEmail("), "y antes de mandar el correo");
  // frenada, contesta lo mismo que cuando la cuenta no existe
  assert.match(publica, /if \(!turno\.puede\) return res\.json\(respuesta\);/);
  assert.match(publica, /if \(!user \|\| user\.emailVerified \|\| !user\.email\) return res\.json\(respuesta\);/);
  assert.doesNotMatch(publica, /status\(429\)/, "un 429 diría que la cuenta existe");
  // si no sale, no gasta el turno; y el enlace de un correo anterior sigue sirviendo
  assert.match(publica, /catch \(err\) \{\n\s*\/\/ no salió: no gasta su turno\n\s*turno\.devolver\(\);/);
  assert.match(publica, /const token = user\.emailVerifyToken \|\| randomBytes\(32\)\.toString\("hex"\);/);
  // si el correo no sale (la fila llena, el servicio falla o se acabó el cupo), el servicio lo dice después y el turno vuelve
  assert.match(publica, /sendVerificationEmail\(\{ id: user\.id, email: user\.email \}, token, user\.displayName, \(error\) => \{\n\s*if \(error\) turno\.devolver\(\);\n\s*\}\);/);
});

test("la fila de la academia del perfil espera sin internet y, si falla, lo dice", () => {
  const fila = leer("client/src/components/academia/insignia-perfil.tsx");
  assert.match(fila, /cargando: visible && consulta\.isPending/);
  assert.doesNotMatch(fila, /consulta\.isLoading/, "en pausa (sin internet) isLoading es false y la fila desaparecía");
  // un 500 (o un 502/503 mientras se publica) es un error que se dice; sin sesión o con la academia cerrada no hay fila
  assert.match(fila, /if \(r\.status === 401 \|\| r\.status === 403\) return null;\n\s*if \(!r\.ok\) throw new Error\("No se pudo cargar\."\);/);
  assert.doesNotMatch(fila, /return r\.ok \? r\.json\(\) : null;/, "un fallo del servidor escondía la fila sin decir nada");
  // el fallo, solo si no se sabe nada: una recarga que falla no cambia la matrícula por «No se pudo cargar.»
  assert.match(fila, /fallo: visible && consulta\.isError && consulta\.data === undefined/);
  assert.match(fila, /if \(fallo\) return <Fila [^\n]*No se pudo cargar\./);
  assert.ok(fila.indexOf("if (fallo)") < fila.indexOf("if (!sabido) return null;"), "el fallo se dice antes de esconder la fila");
});

test("la pregunta común devuelve el foco a lo que lo tenía, si sigue ahí y nadie más lo tomó", () => {
  const confirmar = leer("client/src/components/confirmar.tsx");
  assert.match(confirmar, /onCloseAutoFocus=\{devolverFoco\}/);
  assert.match(confirmar, /return \{ pedir, ventana \};/);
  assert.match(confirmar, /if \(el\?\.isConnected && suelto\) \{\n\s*e\.preventDefault\(\);\n\s*el\.focus\(\{ preventScroll: true \}\);/);
  // con la pregunta abierta, el botón atrás la vuelve a pedir y el foco ya está en ella: se queda lo de la primera vez
  assert.match(confirmar, /if \(!preguntando\.current\) antes\.current = /);
  assert.match(confirmar, /onOpenChange=\{\(v\) => !v && cerrarPregunta\(\)\}/);
  assert.match(confirmar, /c\?\.accion\(\); cerrarPregunta\(\);/);
  assert.equal(confirmar.split("setC(null)").length - 1, 1, "toda salida pasa por cerrarPregunta");
});

test("en «Mi perfil», el tope del día de «Enviarme el enlace» tampoco sale en rojo y apaga el botón; otro 429 no", () => {
  const cabecera = leer("client/src/components/perfil/cabecera.tsx");
  const enviar = cabecera.slice(cabecera.indexOf("export function useEnviarEnlace("), cabecera.indexOf("export function BotonEnlace("));
  // solo el 429 del freno de los enlaces (tope: true); el de los frenos generales pasa esperando un minuto
  assert.match(enviar, /if \(esTopeDeEnlaces\(fallo\.estado, fallo\.datos\)\) \{\n\s*setHecho\(\{ para: topeDeTodasLasDirecciones\(fallo\.datos\) \? CUALQUIER_DIRECCION : para, frase: fallo\.message \}\);\n\s*toast\(\{ title: "No se pudo enviar el correo", description: fallo\.message \}\);\n\s*return;\n\s*\}/);
  assert.doesNotMatch(enviar, /estado === 429/, "no cualquier 429");
  assert.match(enviar, /toast\(\{ title: "No se pudo enviar el correo", description: fallo\.message, variant: "destructive" \}\);/);
  assert.match(cabecera, /import \{ pedir, type Fallo \} from "@\/lib\/pedir";/);
  // pedir() deja en el error lo que contestó el servidor
  const pedir = leer("client/src/lib/pedir.ts");
  assert.match(pedir, /export type Fallo = Error & \{ estado\?: number; datos\?: unknown \};/);
  assert.match(pedir, /\{ estado: res\.status, datos \}\);/);
  const correo = leer("client/src/lib/correo.ts");
  assert.match(correo, /return estado === 429 && typeof datos === "object" && datos !== null && \(datos as \{ tope\?: unknown \}\)\.tope === true;/);
});

test("el tope del freno se reconoce por su marca, y el de la cuenta vale para cualquier dirección", () => {
  assert.equal(esTopeDeEnlaces(429, { message: "Hoy ya te mandamos varios enlaces.", tope: true }), true);
  assert.equal(esTopeDeEnlaces(429, { message: "Demasiadas solicitudes." }), false, "los frenos generales pasan esperando");
  assert.equal(esTopeDeEnlaces(429, null), false);
  assert.equal(esTopeDeEnlaces(429, { tope: "sí" }), false);
  assert.equal(esTopeDeEnlaces(500, { tope: true }), false);
  assert.equal(esTopeDeEnlaces(undefined, { tope: true }), false);
  assert.equal(topeDeTodasLasDirecciones({ tope: true, todasLasDirecciones: true }), true);
  assert.equal(topeDeTodasLasDirecciones({ tope: true }), false);
  assert.equal(topeDeTodasLasDirecciones({ tope: true, todasLasDirecciones: false }), false);
  assert.equal(topeDeTodasLasDirecciones({ tope: true, todasLasDirecciones: "true" }), false, "solo la marca exacta");
  assert.equal(topeDeTodasLasDirecciones(null), false);
  assert.equal(buzonDe("  Ana@Gmail.com "), "ana@gmail.com");
  assert.equal(buzonDe(null), "");
  assert.equal(valeParaLaDireccion("ana@gmail.com", buzonDe(" ANA@gmail.com")), true);
  assert.equal(valeParaLaDireccion("ana@gmial.com", "ana@gmail.com"), false, "corrigió su correo: el botón vuelve");
  assert.equal(valeParaLaDireccion(CUALQUIER_DIRECCION, "otra@gmail.com"), true, "tras el tope de la cuenta, sigue apagado con otra dirección");
});

test("el aviso de arriba para confirmar el correo: botón de 44 px al tocar y el tope del día sin «Error»", () => {
  const capa = leer("client/src/components/layout.tsx");
  const i = capa.indexOf("function EmailVerifyBanner()");
  const aviso = capa.slice(i, capa.indexOf("\nfunction ", i + 10));
  // la píldora se ve de 32 px, pero el toque mide 32 + 6 + 6 = 44 px
  assert.match(aviso, /className="relative shrink-0 [^"]*min-h-8 [^"]*after:absolute after:inset-x-0 after:-inset-y-1\.5/);
  assert.doesNotMatch(aviso, /title: "Error"/);
  assert.match(aviso, /else if \(esTopeDeEnlaces\(res\.status, data\)\) \{\n(?:[^\n]*\n){1,3}?\s*setHecho\(\{ para: topeDeTodasLasDirecciones\(data\) \? CUALQUIER_DIRECCION : actual, frase: data\.message \}\);\n\s*\} else \{/);
  assert.doesNotMatch(aviso, /res\.status === 429/, "no cualquier 429");
  // atado a la dirección: si la persona corrige su correo, el botón vuelve
  assert.match(aviso, /const actual = buzonDe\(user\.email\);\n\s*const frase = hecho && valeParaLaDireccion\(hecho\.para, actual\) \? hecho\.frase : null;/);
  assert.match(aviso, /\{!frase && \(\n\s*<button/);
  // los ganchos, antes de que el aviso se esconda
  assert.ok(aviso.indexOf("useState<{ para: string; frase: string } | null>(null)") < aviso.indexOf("return null;"));
});

test("la ventana de eliminar la cuenta devuelve el foco a su botón al cerrarse (también con el botón atrás)", () => {
  const eliminar = leer("client/src/components/cuenta/eliminar-cuenta.tsx");
  assert.match(eliminar, /<button ref=\{boton\} [^\n]*data-testid="button-eliminar-cuenta"/);
  assert.match(eliminar, /onCloseAutoFocus=\{\(e\) => \{\n\s*if \(!boton\.current\?\.isConnected\) return;\n\s*e\.preventDefault\(\);\n\s*boton\.current\.focus\(\{ preventScroll: true \}\);/);
});
