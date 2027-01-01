// La fila del correo, contra un servicio de mentira en este mismo equipo: el orden, los errores y el cupo del día.
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

const llegaron: string[] = [];
const servicio = createServer((req, res) => {
  let cuerpo = "";
  req.on("data", (x) => (cuerpo += x));
  req.on("end", () => {
    const para = String(JSON.parse(cuerpo).to);
    llegaron.push(para.split("@")[0]);
    const error = para.startsWith("cupo") ? { statusCode: 429, name: "daily_quota_exceeded", message: "tope del día" } : para.startsWith("mala") ? { statusCode: 422, name: "validation_error", message: "Invalid `to` field." } : null;
    res.writeHead(error?.statusCode ?? 200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(error ?? { id: "correo-1" }));
  });
});
await new Promise<void>((listo) => servicio.listen(0, "127.0.0.1", listo));
process.env.RESEND_API_KEY = "re_prueba";
process.env.RESEND_BASE_URL = `http://127.0.0.1:${(servicio.address() as AddressInfo).port}`;
const { enviarCorreo } = await import("./email");
after(() => servicio.close());

const manda = (quien: string, cede: "grupo" | false = false) =>
  new Promise<string | null>((listo) => enviarCorreo({ to: `${quien}@ejemplo.test`, subject: "Prueba", html: "<p>Hola</p>" }, listo, cede));

test("el correo de una persona no espera detrás de los de un grupo", async () => {
  llegaron.length = 0;
  const fines = await Promise.all([manda("grupo-1", "grupo"), manda("grupo-2", "grupo"), manda("grupo-3", "grupo"), manda("clave"), manda("cuenta")]);
  assert.deepEqual(fines, [null, null, null, null, null]);
  // el primero ya había salido; después van las personas, en el orden en que lo pidieron
  assert.deepEqual(llegaron, ["grupo-1", "clave", "cuenta", "grupo-2", "grupo-3"]);
});

test("si se acaba el cupo del día, el grupo no insiste y una persona sí lo intenta", async () => {
  llegaron.length = 0;
  const [mala, cupo, resto, sola] = await Promise.all([manda("mala", "grupo"), manda("cupo", "grupo"), manda("resto", "grupo"), manda("sola")]);
  assert.match(mala ?? "", /^validation_error/);
  assert.match(cupo ?? "", /^daily_quota_exceeded/);
  assert.match(resto ?? "", /^daily_quota_exceeded/);
  assert.equal(sola, null);
  assert.deepEqual(llegaron, ["mala", "sola", "cupo"], "a «resto» no se le llama al servicio");
});
