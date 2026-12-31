// La aplicación en la web: adónde lleva «Descarga nuestra aplicación», quién la prueba y qué se comparte.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import QR from "qrcode";
import {
  DIAS_QUE_PIDE_GOOGLE, ENLACES_DE_LA_APP, ENLACE_PRUEBA, ENLACE_TIENDA, ESTADOS_APP, ESTADO_INICIAL, HUELLAS_APP, PAQUETE_APP, PERSONAS_QUE_PIDE_GOOGLE, RUTA_APP, RUTA_DESCARGAR,
  aparatoDe, correosPorAgregar, cuantosProbadores, destinoDeDescarga, esLaAplicacion, leerCorreoGoogle, leerEstadoApp, mensajeParaCompartir, quisoDecirGmail,
} from "./app-movil";
import { MOTIVO_SIN_APROBAR, MOTIVO_SIN_GMAIL, avanceDeLaPrueba, avanceDeLosDias, comoVaLaGente, cuantosLaAbrieron, diasDeLaPrueba, quienesEntran } from "./app-panel";

const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15";
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

test("se reconoce el teléfono, y el iPad aunque se anuncie como una Mac", () => {
  assert.equal(aparatoDe(ANDROID), "android");
  assert.equal(aparatoDe(IPHONE), "iphone");
  assert.equal(aparatoDe(MAC), "computadora");
  assert.equal(aparatoDe(MAC, 5), "iphone");
  assert.equal(aparatoDe(WINDOWS, 10), "computadora", "una computadora con pantalla táctil");
  assert.equal(aparatoDe(""), "computadora");
});

test("solo con la aplicación publicada y en un Android se va directo a Google Play", () => {
  for (const estado of ESTADOS_APP) {
    for (const aparato of ["android", "iphone", "computadora"] as const) {
      const directo = estado === "publicada" && aparato === "android";
      assert.equal(destinoDeDescarga(estado, aparato), directo ? ENLACE_TIENDA : RUTA_APP, `${estado} en ${aparato}`);
    }
  }
  assert.equal(ESTADO_INICIAL, "prueba");
  assert.equal(leerEstadoApp("publicada"), "publicada");
  for (const malo of ["", "otra", null, undefined, 1]) assert.equal(leerEstadoApp(malo), null);
});

test("el nombre y la firma del navegador son los de la aplicación de verdad", () => {
  const config = readFileSync("app-movil/capacitor.config.ts", "utf8");
  assert.ok(config.includes(`appId: "${PAQUETE_APP}"`));
  assert.match(readFileSync("app-movil/android/app/build.gradle", "utf8"), new RegExp(`applicationId "${PAQUETE_APP.replace(/\./g, "\\.")}"`));
  const firma = config.match(/appendUserAgent: "([^"]+)"/)![1];
  assert.equal(esLaAplicacion(`${ANDROID} ${firma}`), true);
  for (const otro of [ANDROID, IPHONE, "", null, undefined, "MiAvivandoAppx/1.0"]) assert.equal(esLaAplicacion(otro), false, String(otro));
  assert.ok(ENLACE_TIENDA.endsWith(PAQUETE_APP) && ENLACE_PRUEBA.endsWith(PAQUETE_APP));
});

test("los enlaces de la web se abren en la aplicación: su nombre y las huellas de sus llaves", () => {
  const [{ relation, target }] = ENLACES_DE_LA_APP;
  assert.deepEqual([relation[0], target.namespace, target.package_name], ["delegate_permission/common.handle_all_urls", "android_app", PAQUETE_APP]);
  assert.equal(new Set(HUELLAS_APP).size, HUELLAS_APP.length);
  for (const h of target.sha256_cert_fingerprints) assert.match(h, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});

test("el correo de Google: limpio, o no se guarda; y se avisa del error de dedo de siempre", () => {
  assert.equal(leerCorreoGoogle("  Ana.Torres@Gmail.com "), "ana.torres@gmail.com");
  assert.equal(leerCorreoGoogle("ana+app@iglesia.org.ve"), "ana+app@iglesia.org.ve");
  // van separados por comas al cuadro de Google Play: nada que los parta o les agregue otro
  for (const malo of ["", "ana", "ana@", "@gmail.com", "ana@gmail", "a b@gmail.com", "ana@gmail.com,otro@gmail.com", "ana@gmail.com;otro@x.com", "<ana@gmail.com>", '"ana"@gmail.com', null, undefined, 7, {}, `${"a".repeat(250)}@gmail.com`]) assert.equal(leerCorreoGoogle(malo), null, String(malo));
  for (const casi of ["ana@gmial.com", "ana@gmai.com", "ana@gmal.com", "ana@gmail.co", "ana@gmail.con", "ana@gmaill.com", "ana@hmail.com", "ana@gnail.com"]) assert.equal(quisoDecirGmail(casi), "ana@gmail.com", casi);
  for (const bien of ["ana@gmail.com", "ana@googlemail.com", "ana@hotmail.com", "ana@yahoo.com", "ana@iglesia.org"]) assert.equal(quisoDecirGmail(bien), null, bien);
});

test("a Google Play van los correos que faltan, sin repetir; y dos cuentas con el mismo correo son una persona", () => {
  const p = [{ correo: "a@gmail.com", agregada: null }, { correo: "b@gmail.com", agregada: "2026-12-26T10:00:00.000Z" }, { correo: "a@gmail.com", agregada: null }, { correo: "c@gmail.com", agregada: null }];
  assert.deepEqual(correosPorAgregar(p), ["a@gmail.com", "c@gmail.com"]);
  assert.equal(cuantosProbadores(p), 3);
  assert.deepEqual(correosPorAgregar([]), []);
  assert.deepEqual([PERSONAS_QUE_PIDE_GOOGLE, DIAS_QUE_PIDE_GOOGLE], [12, 14]);
});

test("el mensaje para WhatsApp dice lo que es verdad en cada momento, con su enlace", () => {
  const base = "https://ejemplo.test";
  const prueba = mensajeParaCompartir("prueba", base);
  assert.ok(prueba.endsWith(`${base}${RUTA_APP}`) && prueba.includes("12 personas") && prueba.includes("14 días"));
  assert.doesNotMatch(prueba, /[Dd]escárgala|ya está en Google Play/);
  const lista = mensajeParaCompartir("publicada", base);
  assert.ok(lista.endsWith(`${base}${RUTA_DESCARGAR}`));
  for (const m of [prueba, lista]) assert.match(m, /^\*[^*]+\*\n\n/, "el título en negrita");
});

test("el código QR lleva al enlace corto, que no cambia cuando se publique", async () => {
  const enlace = `https://ministerioavivandoelfuego.com${RUTA_DESCARGAR}`;
  const dibujo = await QR.toString(enlace, { type: "svg", errorCorrectionLevel: "M", margin: 0, color: { dark: "#1b1210", light: "#0000" } });
  assert.equal(readFileSync("client/public/app/qr.svg", "utf8").trim(), dibujo.trim());
  assert.ok(existsSync("client/public/app/qr.png"));
});

test("sumar desde el panel: solo cuentas activas, aprobadas y con Gmail, y un correo es una sola fila", () => {
  const c = (id: number, correo: string | null, x: { activa?: boolean; aprobada?: boolean } = {}) => ({ id, nombre: `P${id}`, correo, activa: true, aprobada: true, ...x });
  const { entran, fuera } = quienesEntran(
    [c(1, " Ana@Gmail.com "), c(2, "beto@googlemail.com"), c(3, "ana@gmail.com"), c(4, "carla@hotmail.com"), c(5, null), c(6, "dan@gmail.com", { activa: false }),
      c(7, "eva@gmail.com", { aprobada: false }), c(8, "otra@gmail.com"), c(9, "vieja@gmail.com"), c(10, "f g@gmail.com"), c(11, "x@gmail.com.ve")],
    [{ id: 8, correo: "distinta@gmail.com" }, { id: 90, correo: "Vieja@gmail.com" }],
  );
  assert.deepEqual(entran, [{ id: 1, nombre: "P1", correo: "ana@gmail.com" }, { id: 2, nombre: "P2", correo: "beto@googlemail.com" }]);
  assert.deepEqual(fuera.map((x) => [x.id, x.motivo]), [
    [3, "Otra persona de la prueba tiene ese mismo correo."], [4, MOTIVO_SIN_GMAIL], [5, MOTIVO_SIN_GMAIL], [6, "Esa cuenta no está activa."], [7, MOTIVO_SIN_APROBAR],
    [8, "Ya está en la lista de la prueba."], [9, "Otra persona de la prueba tiene ese mismo correo."], [10, MOTIVO_SIN_GMAIL], [11, MOTIVO_SIN_GMAIL],
  ]);
  assert.deepEqual(quienesEntran([c(1, "a@gmail.com"), c(1, "a@gmail.com")], []).entran.length, 1, "la misma persona dos veces entra una");
});

test("los contadores avanzan con quienes ya la abrieron, en singular, en cero y al llegar", () => {
  const p = (correo: string, abierta: string | null) => ({ correo, abierta });
  assert.equal(cuantosLaAbrieron([p("a@gmail.com", "x"), p("a@gmail.com", "y"), p("b@gmail.com", null), p("c@gmail.com", "z")]), 2);
  assert.equal(avanceDeLaPrueba(0, 0), "Todavía no hay nadie en la lista. Faltan 12.");
  assert.equal(avanceDeLaPrueba(1, 0), "Hay 1 en la lista y todavía no la abre. Faltan 12.");
  assert.equal(avanceDeLaPrueba(20, 0), "Hay 20 en la lista y ninguna la ha abierto todavía. Faltan 12.");
  assert.equal(avanceDeLaPrueba(1, 1), "Hay 1 en la lista y la abrió 1. Faltan 11.");
  assert.equal(avanceDeLaPrueba(20, 3), "Hay 20 en la lista y la abrieron 3. Faltan 9.");
  assert.equal(avanceDeLaPrueba(20, 11), "Hay 20 en la lista y la abrieron 11. Falta 1.");
  assert.equal(avanceDeLaPrueba(12, 12), "Hay 12 en la lista y la abrieron 12: ya alcanza.");
  assert.equal(avanceDeLaPrueba(20, 15), "Hay 20 en la lista y la abrieron 15: ya alcanza.");
  assert.equal(cuantosLaAbrieron([{ id: 1, ...p("", "x") }, { id: 2, ...p("", "y") }]), 2, "dos cuentas sin correo son dos personas");
});

test("los catorce días se cuentan en días de Texas desde que Google contó a las doce", () => {
  const desde = "2026-12-31T21:00:00.000Z"; // las tres de la tarde del 31 en Texas
  const van = (iso: string) => diasDeLaPrueba(desde, new Date(iso)).van;
  assert.deepEqual([van("2027-01-01T05:59:00Z"), van("2027-01-01T06:00:00Z"), van("2027-01-13T12:00:00Z"), van("2027-01-14T06:00:00Z"), van("2027-02-20T12:00:00Z")], [0, 1, 13, 14, 14]);
  assert.equal(van("2026-12-30T12:00:00Z"), 0, "con el reloj del aparato atrasado, no van días de menos");
  assert.equal(avanceDeLosDias(desde, new Date("2027-01-01T03:00:00Z")), "Empezaron hoy. Si nadie se sale, se cumplen el jueves 14 de enero.");
  assert.equal(avanceDeLosDias(desde, new Date("2027-01-01T18:00:00Z")), "Va 1 día. Si nadie se sale, se cumplen el jueves 14 de enero.");
  assert.equal(avanceDeLosDias(desde, new Date("2027-01-05T18:00:00Z")), "Van 5 días. Si nadie se sale, se cumplen el jueves 14 de enero.");
  assert.equal(avanceDeLosDias(desde, new Date("2027-01-14T18:00:00Z")), "Ya se cumplieron.");
});

test("la gente de la prueba sale en dos partes: quien ya la abrió (la última que entró, primero) y quien todavía no", () => {
  const p = (id: number, abierta: string | null) => ({ id, abierta });
  const { yaLaAbrieron, todaviaNo } = comoVaLaGente([p(1, null), p(2, "2026-12-30T10:00:00.000Z"), p(3, null), p(4, "2026-12-31T09:00:00.000Z")]);
  assert.deepEqual([yaLaAbrieron.map((x) => x.id), todaviaNo.map((x) => x.id)], [[4, 2], [1, 3]]);
  assert.deepEqual(comoVaLaGente([]), { yaLaAbrieron: [], todaviaNo: [] });
});
