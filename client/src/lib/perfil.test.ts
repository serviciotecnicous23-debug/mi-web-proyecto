// Pruebas de las cuentas de «Mi perfil» (lib/perfil.ts): npx tsx --test client/src/lib/perfil.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  asiTeVen, cambiosDelFormulario, datosDe, destinoDeTab, estadoDelTelefono, lineaDeIglesia, pidioSerMaestro,
  resumenDeAmigos, resumenDeClases, resumenDeGrupos,
} from "./perfil";

test("«Mis datos» manda solo lo que cambió, sin espacios de más", () => {
  const antes = datosDe({ displayName: "Luis", username: "luis perez", country: "Mexico", email: "luis@correo.com", bio: null });
  assert.deepEqual(cambiosDelFormulario(antes, { ...antes }), {});
  // un usuario viejo con espacio que no se toca no viaja (el servidor ya no lo dejaría guardar de nuevo)
  assert.deepEqual(cambiosDelFormulario(antes, { ...antes, displayName: "  Luis Pérez " }), { displayName: "Luis Pérez" });
  assert.deepEqual(cambiosDelFormulario(antes, { ...antes, bio: "   " }), {});
  assert.deepEqual(cambiosDelFormulario(antes, { ...antes, phone: "+1 555", email: "" }), { phone: "+1 555", email: "" });
  assert.deepEqual(cambiosDelFormulario(antes, { ...antes, displayName: "Luis " }), {});
});

test("«Mis datos» nunca manda lo que el formulario no tiene (la iglesia, la foto, el rol), aunque haya cambiado", () => {
  // si alguien sumara uno de estos a shared/perfil-campos.ts, la ventana lo mandaría y el servidor (para quien no es la
  // Administración) lo ignoraría sin decir nada: esto lo frena antes
  const otros = { churchId: "3", avatarUrl: "/fotos/1.webp", role: "miembro", memberType: "", rolSolicitado: "" };
  const antes = { ...datosDe({ displayName: "Luis", username: "luis perez" }), ...otros };
  const ahora = { ...antes, username: "luis", website: "https://x.org", churchId: "9", avatarUrl: "https://otro.sitio/x.png", role: "admin", memberType: "pastor", rolSolicitado: "obrero" };
  const enviados = cambiosDelFormulario(antes, ahora);
  assert.deepEqual(enviados, { username: "luis", website: "https://x.org" });
  for (const campo of Object.keys(otros)) assert.ok(!(campo in enviados), `«Mis datos» no puede mandar ${campo}`);
});

test("«Así te ven»: si tu usuario es un correo, los demás ven un alias", () => {
  assert.deepEqual(asiTeVen({ id: 7, displayName: "Ana María", username: "ana@correo.com", country: "Peru" }), { nombre: "Ana María", arroba: "ana-maria", cargo: "", pais: "Perú" });
  assert.equal(asiTeVen({ id: 7, displayName: "", username: "ana@correo.com" }).nombre, "miembro-7");
  assert.equal(asiTeVen({ id: 7, displayName: null, username: "anita" }).nombre, "anita");
  assert.equal(asiTeVen({ id: 7, displayName: "Ana", username: "anita", cargo: "Lider de Jovenes" }).cargo, "Líder de Jóvenes");
});

test("la fila de la iglesia: la suya, la que pidió o ninguna; la Administración sin iglesia no la ve", () => {
  assert.deepEqual(lineaDeIglesia({ churchId: 3, nombre: "Betel", administracion: false }), { estado: "suya", nombre: "Betel", enlace: "/mi-iglesia" });
  assert.deepEqual(lineaDeIglesia({ churchId: 3, administracion: true }), { estado: "suya", nombre: null, enlace: "/mi-iglesia" });
  assert.deepEqual(lineaDeIglesia({ churchId: null, pendiente: "Betel", administracion: false }), { estado: "pedida", nombre: "Betel", enlace: "/mi-iglesia" });
  assert.deepEqual(lineaDeIglesia({ churchId: null, administracion: false }), { estado: "sin", enlace: "/buscar-iglesia" });
  assert.equal(lineaDeIglesia({ churchId: null, administracion: true }), null);
});

test("una cuenta en revisión también pide unirse a una iglesia: ve su pedido o «Buscar una iglesia»", () => {
  // el servidor la deja pedir (server/cuenta-en-revision.ts: /api/member-channeling) y la trata como miembro, así que la
  // fila no la distingue: nunca le dice que la iglesia se abre al aprobar su cuenta
  const enRevision = { churchId: null, administracion: false, pendienteRevision: true };
  assert.deepEqual(lineaDeIglesia({ ...enRevision, pendiente: "Betel" }), { estado: "pedida", nombre: "Betel", enlace: "/mi-iglesia" });
  assert.deepEqual(lineaDeIglesia(enRevision), { estado: "sin", enlace: "/buscar-iglesia" });
});

test("«Mis clases en vivo» dice «Cargando…» mientras carga y nunca que no estás inscrito", () => {
  assert.deepEqual(resumenDeClases({ cargando: true, enRevision: false }), ["Cargando…"]);
  assert.deepEqual(resumenDeClases({ inscripciones: [], cargando: false, enRevision: false }), ["Mira las clases que hay y anótate."]);
  assert.deepEqual(resumenDeClases({ cargando: false, enRevision: true }), ["Podrás anotarte cuando aprueben tu cuenta."]);
  assert.deepEqual(resumenDeClases({ cargando: false, fallo: true, enRevision: false }), ["No se pudo cargar."]);
  const lista = [{ status: "aprobado" }, { status: "aprobado" }, { status: "completado" }, { status: "solicitado" }, { status: "rechazado" }];
  assert.deepEqual(resumenDeClases({ inscripciones: lista, cargando: false, enRevision: false }), ["2 clases en curso", "1 terminada", "1 esperando aprobación"]);
  assert.deepEqual(resumenDeClases({ inscripciones: [{ status: "aprobado" }], cargando: false, enRevision: false }), ["1 clase en curso"]);
  for (const caso of [{ cargando: true }, { inscripciones: [] }, { fallo: true }]) {
    const texto = resumenDeClases({ cargando: false, enRevision: false, ...caso }).join(" ");
    assert.doesNotMatch(texto, /no est[aá]s inscrito/i);
  }
});

test("amigos y grupos: frases enteras, con su plural", () => {
  assert.deepEqual(resumenDeAmigos({ amigos: 5, piden: 1, cargando: false, enRevision: false }), ["5 amigos", "1 persona te pidió amistad"]);
  assert.deepEqual(resumenDeAmigos({ amigos: 1, piden: 3, cargando: false, enRevision: false }), ["1 amigo", "3 personas te pidieron amistad"]);
  assert.deepEqual(resumenDeAmigos({ amigos: 0, cargando: false, enRevision: false }), ["Todavía no tienes amigos aquí"]);
  assert.deepEqual(resumenDeAmigos({ cargando: false, enRevision: true }), ["Se abre cuando aprueben tu cuenta."]);
  // si no llegó la lista, no dice que no tienes amigos
  assert.deepEqual(resumenDeAmigos({ cargando: false, fallo: true, enRevision: false }), ["No se pudo cargar."]);
  assert.equal(resumenDeGrupos({ cargando: false, fallo: true, enRevision: false }), "No se pudo cargar.");
  assert.equal(resumenDeGrupos({ grupos: 2, cargando: false, enRevision: false }), "Estás en 2 grupos");
  assert.equal(resumenDeGrupos({ grupos: 1, cargando: false, enRevision: false }), "Estás en 1 grupo");
  assert.equal(resumenDeGrupos({ grupos: 0, cargando: false, enRevision: false }), "Mira los grupos que hay.");
  assert.equal(resumenDeGrupos({ cargando: true, enRevision: false }), "Cargando…");
});

test("los avisos en este teléfono: cada caso con su estado", () => {
  const base = { configurado: true, enLaApp: false, soportado: true, permiso: "default", suscrito: false };
  assert.equal(estadoDelTelefono({ ...base, configurado: false }), "sin-servidor");
  assert.equal(estadoDelTelefono({ ...base, configurado: undefined }), "cargando");
  assert.equal(estadoDelTelefono({ ...base, enLaApp: true }), "en-la-app");
  assert.equal(estadoDelTelefono({ ...base, permiso: "denied" }), "bloqueado");
  assert.equal(estadoDelTelefono({ ...base, permiso: "denied", suscrito: true }), "bloqueado");
  assert.equal(estadoDelTelefono({ ...base, soportado: false }), "sin-navegador");
  assert.equal(estadoDelTelefono({ ...base, permiso: "granted", suscrito: true }), "activado");
  assert.equal(estadoDelTelefono(base), "apagado");
  assert.equal(estadoDelTelefono({ ...base, suscrito: null }), "cargando");
  assert.equal(estadoDelTelefono({ ...base, suscrito: null, permiso: "denied" }), "bloqueado");
  // el trabajador de fondo no llegó a tiempo: no es un navegador sin avisos (nada de «En iPhone…»), y se puede reintentar
  assert.equal(estadoDelTelefono({ ...base, suscrito: null, sinTrabajador: true }), "sin-trabajador");
  assert.equal(estadoDelTelefono({ ...base, suscrito: null, sinTrabajador: true, permiso: "denied" }), "bloqueado");
  assert.equal(estadoDelTelefono({ ...base, soportado: false, suscrito: null, sinTrabajador: true }), "sin-navegador");
  // si el navegador contesta tarde, vale lo que contestó
  assert.equal(estadoDelTelefono({ ...base, suscrito: true, sinTrabajador: true }), "activado");
});

test("los enlaces viejos con pestañas", () => {
  assert.equal(destinoDeTab("?tab=notificaciones"), "avisos");
  assert.equal(destinoDeTab("?tab=amigos"), "/amigos");
  assert.equal(destinoDeTab("?tab=capacitaciones"), "/mis-capacitaciones");
  assert.equal(destinoDeTab("?tab=perfil"), null);
  assert.equal(destinoDeTab(""), null);
});

test("pidió entrar como maestro: solo mientras la cuenta está en revisión", () => {
  assert.equal(pidioSerMaestro({ pendienteRevision: true, rolSolicitado: "obrero" }), true);
  assert.equal(pidioSerMaestro({ pendienteRevision: true, rolSolicitado: "miembro" }), false);
  assert.equal(pidioSerMaestro({ pendienteRevision: false, rolSolicitado: "obrero" }), false);
});
