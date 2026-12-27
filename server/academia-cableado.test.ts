// La prueba del cableado de la academia (13-dic-2026, pedido de Luis: «verificar … todos los otros cables, botones, que
// todo funcione bien… tanto con el sistema que sale de la academia y conecta al panel de administración y viceversa»).
// Lee el código (no arranca nada) y revisa tres cosas:
//   1. cada llamada del cliente a /api/academia tiene su ruta en el servidor, con el mismo método;
//   2. cada enlace a la academia o a sus paneles (del cliente, de los avisos del servidor y de shared) lleva a una página
//      que existe en client/src/App.tsx (o a una redirección del servidor);
//   3. cada ruta de la academia en el servidor se usa desde el cliente (o está en USO_APARTE con su motivo): así no
//      quedan rutas sueltas, como la de las prácticas de un alumno que no cuidaba el alcance de cada iglesia.
// Si falla: conecta la llamada o el enlace, o (para 3) agrega la ruta a USO_APARTE diciendo quién la usa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Las rutas del servidor que el cliente no llama con su texto, y por qué está bien. */
const USO_APARTE: Record<string, string> = {
  "POST /api/academia/direccion/contenido/:materiaId/observacion": "el cliente la arma con baseContenido()",
  "POST /api/academia/direccion/contenido/:materiaId/aprobar": "el cliente la arma con baseContenido()",
  "POST /api/academia/direccion/contenido/:materiaId/desaprobar": "el cliente la arma con baseContenido()",
  "GET /api/academia/carne/salud": "la revisa el servidor y el monitoreo, no una página",
  "GET /api/academia/carne/frente.png": "el servidor da su dirección en la vista del carné",
  "GET /api/academia/carne/reverso.png": "el servidor da su dirección en la vista del carné",
  "GET /api/academia/carne/carne.pdf": "el servidor da su dirección en la vista del carné",
  "GET /api/academia/dev/correcta/:materiaId": "solo para las pruebas en desarrollo",
  "POST /api/academia/dev/adelantar": "solo para las pruebas en desarrollo",
};

function archivos(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) {
      if (n === "node_modules" || n.startsWith("__qa")) continue;
      out.push(...archivos(p, exts));
    } else if (exts.some((e) => n.endsWith(e)) && !n.includes(".test.") && !n.startsWith("__qa")) out.push(p);
  }
  return out;
}
const leer = (f: string) => readFileSync(f, "utf8");
const donde = (f: string, s: string, pos: number) => `${relative(RAIZ, f).replace(/\\/g, "/")}:${s.slice(0, pos).split("\n").length}`;

type Literal = { txt: string; pos: number; antes: string; despues: string };
/** Los textos ("…", '…' y `…` con cada ${…} cambiado por «§») que empiezan con el prefijo, sin los comentarios. */
function literales(s: string, prefijo: string): Literal[] {
  const out: Literal[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "/" && s[i + 1] === "/") {
      const f = s.indexOf("\n", i);
      i = f < 0 ? s.length : f;
      continue;
    }
    if (c === "/" && s[i + 1] === "*") {
      const f = s.indexOf("*/", i + 2);
      i = f < 0 ? s.length : f + 2;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      let txt = "";
      while (j < s.length && s[j] !== c) {
        if (s[j] === "\\") {
          txt += s[j + 1] ?? "";
          j += 2;
          continue;
        }
        if (c === "`" && s[j] === "$" && s[j + 1] === "{") {
          let prof = 1;
          let k = j + 2;
          while (k < s.length && prof > 0) {
            if (s[k] === "{") prof++;
            else if (s[k] === "}") prof--;
            k++;
          }
          txt += "§";
          j = k;
          continue;
        }
        if (c !== "`" && s[j] === "\n") break;
        txt += s[j];
        j++;
      }
      if (txt.startsWith(prefijo)) out.push({ txt, pos: i, antes: s.slice(Math.max(0, i - 60), i), despues: s.slice(j + 1, j + 4) });
      i = j + 1;
      continue;
    }
    i++;
  }
  return out;
}
const limpiar = (r: string) => r.split("#")[0].split("?")[0];
const partes = (r: string) => r.replace(/\/+$/, "").split("/");
const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type Ruta = { metodo: string; ruta: string; archivo: string; usada: boolean };
const ARCH_SERVIDOR = archivos(join(RAIZ, "server"), [".ts"]);
const ARCH_CLIENTE = archivos(join(RAIZ, "client", "src"), [".ts", ".tsx"]);
const ARCH_SHARED = archivos(join(RAIZ, "shared"), [".ts"]);

const rutas: Ruta[] = [];
const paginasServidor: string[] = [];
for (const f of ARCH_SERVIDOR) {
  const s = leer(f);
  const archivo = relative(RAIZ, f).replace(/\\/g, "/");
  for (const m of s.matchAll(/\b(?:app|router)\.(get|post|put|patch|delete|all)\(\s*(["'`])(\/[^"'`]*)\2/g)) {
    if (m[3].startsWith("/api/")) rutas.push({ metodo: m[1].toUpperCase(), ruta: m[3], archivo, usada: false });
    else paginasServidor.push(m[3]);
  }
  // rutasDeEvaluacion(app, "/api/…", …): el cliente arma `${base}/…` sobre esa base
  for (const m of s.matchAll(/rutasDeEvaluacion\(\s*app\s*,\s*"(\/api\/[^"]*)"/g)) rutas.push({ metodo: "ALL", ruta: m[1], archivo, usada: false });
}

/** Si la ruta del cliente (con «§» donde va algo variable) cae en la del servidor (con «:parámetros»). */
function casa(cliente: string, servidor: string): boolean {
  const a = partes(cliente);
  const b = partes(servidor);
  if (a.length !== b.length) return false;
  return a.every((x, k) => {
    const y = b[k];
    if (y.startsWith(":") || y === "*") return true;
    if (x.includes("§")) return new RegExp(`^${x.split("§").map(escapar).join(".*")}$`).test(y);
    return x === y;
  });
}

type Llamada = { metodo: string | null; ruta: string; donde: string; rutas: Ruta[] };
const llamadas: Llamada[] = [];
for (const f of ARCH_CLIENTE) {
  const s = leer(f);
  for (const l of literales(s, "/api/academia")) {
    let r = limpiar(l.txt);
    if (r.endsWith("/")) r += "§";
    const m = /(?:pedir(?:<[^>]*>)?|apiRequest)\(\s*"(GET|POST|PUT|PATCH|DELETE)"\s*,\s*$/.exec(l.antes);
    const metodo = m ? m[1] : /queryKey:\s*\[\s*$/.test(l.antes) ? "GET" : null;
    let cand = rutas.filter((x) => casa(r, x.ruta));
    // una clave de consulta con más partes (["/api/x", id]) se une con «/»
    if (!cand.length && /^\s*,/.test(l.despues)) cand = rutas.filter((x) => casa(`${r}/§`, x.ruta) || casa(`${r}/§/§`, x.ruta));
    cand.forEach((x) => (x.usada = true));
    llamadas.push({ metodo, ruta: l.txt, donde: donde(f, s, l.pos), rutas: cand });
  }
}

test("cableado: cada llamada de la academia en el cliente tiene su ruta en el servidor", () => {
  assert.ok(rutas.filter((x) => x.ruta.startsWith("/api/academia")).length > 100, "no se leyeron las rutas del servidor");
  assert.ok(llamadas.length > 100, "no se leyeron las llamadas del cliente");
  const sinRuta = llamadas.filter((l) => !l.rutas.length).map((l) => `${l.metodo ?? "?"} ${l.ruta} ← ${l.donde}`);
  assert.deepEqual(sinRuta, [], "llamadas sin ruta en el servidor");
  const metodoMal = llamadas
    .filter((l) => l.metodo && l.rutas.length && !l.rutas.some((x) => x.metodo === l.metodo || x.metodo === "ALL"))
    .map((l) => `${l.metodo} ${l.ruta} (el servidor: ${[...new Set(l.rutas.map((x) => x.metodo))].join("/")}) ← ${l.donde}`);
  assert.deepEqual(metodoMal, [], "llamadas con otro método que el del servidor");
});

test("cableado: cada enlace a la academia y a sus paneles lleva a una página que existe", () => {
  const app = leer(join(RAIZ, "client", "src", "App.tsx"));
  const paginas = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]).concat(paginasServidor);
  assert.ok(paginas.length > 50, "no se leyeron las páginas de App.tsx");
  const casaPagina = (destino: string, patron: string) => {
    const a = partes(destino);
    const b = partes(patron);
    if (b[b.length - 1] === "*") return a.slice(0, b.length - 1).join("/") === b.slice(0, -1).join("/");
    const opcionales = b.filter((y) => y.endsWith("?")).length;
    if (a.length > b.length || a.length < b.length - opcionales) return false;
    return a.every((x, k) => b[k].startsWith(":") || x.includes("§") || x === b[k]);
  };
  const rotos: string[] = [];
  for (const f of [...ARCH_CLIENTE, ...ARCH_SERVIDOR, ...ARCH_SHARED]) {
    const s = leer(f);
    for (const zona of ["/academia", "/admin/academia", "/maestro", "/mi-iglesia"]) {
      for (const l of literales(s, zona)) {
        const d = limpiar(l.txt).replace(/\/$/, "");
        if (!d || !/^\/[a-z0-9-]/i.test(d) || /\.(png|jpg|webp|svg|mp3|pdf|json)$/.test(d)) continue;
        if (!paginas.some((p) => casaPagina(d, p))) rotos.push(`${l.txt} ← ${donde(f, s, l.pos)}`);
      }
    }
  }
  assert.deepEqual([...new Set(rotos)], [], "enlaces a páginas que no existen");
});

test("cableado: cada ruta de la academia en el servidor se usa (o dice quién la usa)", () => {
  const sueltas = rutas
    .filter((x) => x.ruta.startsWith("/api/academia") && !x.usada && !USO_APARTE[`${x.metodo} ${x.ruta}`])
    .map((x) => `${x.metodo} ${x.ruta} (${x.archivo})`);
  assert.deepEqual(sueltas, [], "rutas del servidor que nadie llama");
  const viejas = Object.keys(USO_APARTE).filter((k) => !rutas.some((x) => `${x.metodo} ${x.ruta}` === k));
  assert.deepEqual(viejas, [], "USO_APARTE nombra rutas que ya no existen");
});

// (27-dic) Si el servidor no contesta un momento, la página lo intenta sola y, si no, lo dice y deja intentarlo otra vez.
// «Practicar» pedía el estado más de cien veces por segundo; otras decían «no encontramos…» y el cuaderno, «no tienes notas».
test("cableado: la página que espera sus datos avisa cuando no llegan", () => {
  const nombre = (f: string) => relative(RAIZ, f).replace(/\\/g, "/");
  // (el panel tiene sus propios avisos; la declaración se lee entera aunque no llegue quién la aprobó)
  const paginas = ARCH_CLIENTE.filter((f) => /\/pages\/academia(?!-direccion|-declaracion)[^/]*\.tsx$/.test(nombre(f)));
  const esperan = paginas.filter((f) => /\.isLoading\) return <Cargando/.test(leer(f)));
  assert.ok(esperan.length >= 20, `solo se reconocieron ${esperan.length} páginas que esperan sus datos`);
  assert.deepEqual(esperan.filter((f) => !/<NoCargo |Intentar otra vez/.test(leer(f))).map(nombre), [], "páginas que no avisan");
  const deUna = ARCH_CLIENTE.filter((f) => /\/(components\/(academia|practicas|cuaderno)\/|pages\/academia)/.test(nombre(f)) && /retry: false/.test(leer(f)));
  assert.deepEqual(deUna.map(nombre), [], "piden una sola vez: usa `reintentar` (academia/api.ts o cuaderno/api.ts)");
});

// (27-dic) Sin señal, un pedido se queda esperándola: no hay datos ni error. Quien solo miraba el error decía «todavía no hay
// alumnos» o esperaba sin fin. Se pregunta al revés: si ya no carga y no hay datos, no llegó.
test("cableado: ninguna pantalla mira solo el error para saber si algo no llegó", () => {
  const nombre = (f: string) => relative(RAIZ, f).replace(/\\/g, "/");
  const mias = ARCH_CLIENTE.filter((f) => /\/(components\/(academia|practicas|cuaderno)\/|pages\/academia)/.test(nombre(f)));
  assert.ok(mias.length > 100, `solo se reconocieron ${mias.length} archivos`);
  // (la fila de «Mi perfil» dice «Cargando…» mientras espera la señal, como las demás de esa página)
  const malas = mias.filter((f) => !/insignia-perfil\.tsx$/.test(f)).flatMap((f) =>
    [...leer(f).matchAll(/(?:if \(|\{)\w+\.error(?:\)| && | \? )|\.isError\b/g)].map((m) => `${nombre(f)}: ${m[0]}`));
  assert.deepEqual(malas, [], "usa `!q.isLoading && !q.data` (o NoCargo / ParteNoCargo)");
});
