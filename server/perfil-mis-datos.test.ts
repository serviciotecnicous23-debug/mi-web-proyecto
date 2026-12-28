// (27-dic-2026) La ventana «Mis datos» y la ventana de lado común (VentanaLado, admin/campos.tsx, que usan 27 ventanas
// del sitio). Esta prueba lee el código (no arranca nada) y vigila lo que se arregló: preguntar antes de perder
// lo escrito, el foco al abrir y al cerrar, el nombre obligatorio, el botón «Usar …» y el alto de los botones. Lo que
// queda guardado al guardar se prueba con el gancho de verdad en client/src/hooks/use-users.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const leer = (ruta: string) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");
const campos = leer("client/src/components/admin/campos.tsx");
const desde = campos.indexOf("export function VentanaLado");
const hasta = campos.indexOf("\n/**", desde);
const ventana = campos.slice(desde, hasta);
const misDatos = leer("client/src/components/perfil/mis-datos.tsx");

test("la ventana de lado pregunta antes de cerrar por sus cuatro salidas, si se lo piden", () => {
  assert.ok(desde > 0 && hasta > desde, "no se encontró VentanaLado en admin/campos.tsx");
  // el botón atrás del teléfono: si `quiereSalir` dice que no, la ventana sigue abierta
  assert.match(ventana, /useCerrarConAtras\(alCerrar, quiereSalir \? \(\) => quiereSalir\(cerrar\) : undefined\)/);
  // la X, Escape y tocar fuera pasan por lo mismo
  assert.match(ventana, /const salir = \(\) => \{\s*if \(quiereSalir\?\.\(cerrar\) !== false\) cerrar\(\);\s*\};/);
  assert.match(ventana, /onOpenChange=\{\(abierta\) => \{ if \(!abierta\) salir\(\); \}\}/);
  assert.match(ventana, /onClick=\{salir\} aria-label="Cerrar"/);
  assert.doesNotMatch(ventana, /onOpenChange=\{[^}]*cerrarYa|onClick=\{\(\) => cerrarYa\(\)\}/, "ninguna salida cierra sin preguntar");
  // lo que la ventana cierra por su cuenta (al terminar de guardar) no pregunta
  assert.match(ventana, /children\(cerrar\)/);
});

test("la ventana de lado lleva el foco al título al abrirse y lo devuelve al cerrarse", () => {
  // al abrir: el título (no un campo, para no abrir el teclado del teléfono); antes el foco se quedaba en la página de
  // atrás, que Radix esconde al lector
  assert.match(ventana, /<SheetTitle ref=\{tituloRef\} tabIndex=\{-1\}/);
  assert.match(ventana, /onOpenAutoFocus=\{\(e\) => \{\s*e\.preventDefault\(\);\s*tituloRef\.current\?\.focus\(/);
  // al cerrar: a lo que lo tenía al abrirla (antes caía al principio de la página), si no lo tomó otra ventana
  assert.match(ventana, /const \[deDonde\] = useState\(\(\) => \([^;]*document\.activeElement\)\)/);
  assert.match(ventana, /onCloseAutoFocus=\{\(e\) => \{[^]*?e\.preventDefault\(\);[^]*?ahora !== document\.body\) return;[^]*?deDonde\.focus\(/);
  // «Agregar mi correo» sigue dejando el cursor en el correo: «Mis datos» lo pone después de abrir, con su espera
  assert.match(misDatos, /window\.setTimeout\(\(\) => document\.getElementById\(ID\.email\)\?\.focus\(\), [1-9]\d*\)/);
});

test("«Mis datos» pregunta antes de perder lo que cambiaste", () => {
  assert.match(misDatos, /<VentanaLado [^>]*quiereSalir=\{quiereSalir\}/);
  const pregunta = misDatos.slice(misDatos.indexOf("const quiereSalir"), misDatos.indexOf("const quiereSalir") + 400);
  // sin cambios, o ya guardados, cierra sin preguntar
  // ni mientras se guarda: lo mandado se guarda igual («se pierde» no sería cierto) y, si la ventana ya se cerró, lo dice
  // un aviso (el gancho calla solo mientras la ventana sigue abierta)
  // (27-dic) salvo si cambiaste algo más después de tocar «Guardar»: eso sí se perdería
  assert.match(pregunta, /if \(!hayCambios \|\| \(guardar\.isPending && sinMasCambios\(\)\)\) return true;/);
  assert.match(misDatos, /const sinMasCambios = \(\) => !mandado\.current \|\| Object\.keys\(cambiosDelFormulario\(mandado\.current, ultimos\.current\)\)\.length === 0;/);
  assert.match(misDatos, /const ultimos = useRef\(datos\);\s*ultimos\.current = datos;/);
  assert.match(misDatos, /const guardar = useUpdateUser\(\{ silencioso: \(\) => abierta\.current && sinMasCambios\(\) \}\);/);
  assert.match(misDatos, /useEffect\(\(\) => \{\s*abierta\.current = true;\s*return \(\) => \{\s*abierta\.current = false;/);
  const gancho = leer("client/src/hooks/use-users.ts");
  assert.match(gancho, /const callado = \(\) => \(typeof silencioso === "function" \? silencioso\(\) : silencioso\);/);
  assert.equal(gancho.split("if (!callado()) toast(").length - 1, 2, "el aviso de guardado y el del error");
  assert.match(pregunta, /titulo: "¿Salir sin guardar\?", detalle: "Se pierde lo que cambiaste\."/);
  assert.match(pregunta, /accion: cerrar/);
  assert.match(pregunta, /return false;/);
  // al guardar: se anota lo mandado, y al contestar pasa a ser lo de la cuenta; si cambiaste algo más, la ventana sigue
  const enviar = misDatos.slice(misDatos.indexOf("const enviar = (cerrar"), misDatos.indexOf("const vista = asiTeVen("));
  assert.ok(enviar.indexOf("mandado.current = enviados;") > 0 && enviar.indexOf("mandado.current = enviados;") < enviar.indexOf("guardar.mutate("));
  assert.match(enviar, /onSuccess: \(\) => \{\s*mandado\.current = null;\s*setAntes\(enviados\);\s*\/\/[^\n]*\n\s*if \(Object\.keys\(cambiosDelFormulario\(enviados, ultimos\.current\)\)\.length\) return;\s*setGuardado\(true\);\s*cierre\.current = window\.setTimeout\(cerrar, 900\);/);
  // un error con cambios extra ya salió en el aviso flotante (encima de «¿Salir sin guardar?», y no se borra al escribir):
  // la ventana no lo repite ni mueve el cursor
  assert.match(enviar, /onError: \(err\) => \{\s*mandado\.current = null;\s*(?:\/\/[^\n]*\n\s*)+if \(Object\.keys\(cambiosDelFormulario\(enviados, ultimos\.current\)\)\.length\) return;\s*const campo = /);
  // escribir después de «Guardado» frena el cierre solo de la ventana
  assert.match(misDatos, /const pon = \(campo: CampoDelPerfil\) => \(valor: string\) => \{\s*\/\/[^\n]*\n\s*window\.clearTimeout\(cierre\.current\);/);
  assert.match(misDatos, /\{pregunta\}/, "la ventana de la pregunta tiene que estar dibujada");
});

test("«Mis datos» no guarda sin nombre, con el mismo mensaje que el servidor", () => {
  for (const [ruta, fuente] of [["mis-datos.tsx", misDatos], ["server/cuenta-datos.ts", leer("server/cuenta-datos.ts")]]) {
    assert.match(fuente, /import \{[^}]*\bFALTA_EL_NOMBRE\b[^}]*\} from "@shared\/perfil-campos"/, `${ruta} usa el mensaje de shared/perfil-campos.ts`);
  }
  const revisa = misDatos.indexOf("if (!datos.displayName.trim())");
  assert.ok(revisa > 0 && revisa < misDatos.indexOf("guardar.mutate("), "el nombre se revisa antes de mandar");
  assert.match(misDatos.slice(revisa, revisa + 250), /setFallos\(\{ displayName: \{ texto: FALTA_EL_NOMBRE \} \}\);\s*document\.getElementById\(ID\.displayName\)\?\.focus\(\);\s*return;/);
});

test("el botón «Usar …»: «Usar» se traduce, el usuario no, y el cursor queda en el campo", () => {
  assert.doesNotMatch(misDatos, /`Usar \$\{/, "en una sola frase el traductor la dejaba en español");
  assert.match(misDatos, /Usar <span translate="no">\{sugerencia\}<\/span>/);
  assert.match(misDatos, /onClick=\{\(\) => usar\(campo, sugerencia\)\}/);
  assert.match(misDatos, /const usar = \(campo: CampoDelPerfil, valor: string\) => \{\s*pon\(campo\)\(valor\);\s*document\.getElementById\(ID\[campo\]\)\?\.focus\(\);/);
});

test("los botones suaves de «Mis datos» miden al menos 44 px y crecen si bajan de renglón", () => {
  assert.match(misDatos, /<form id="pf-datos"[^>]*className="pf-datos\b/);
  const regla = leer("client/src/components/perfil/perfil.css").match(/\.pf-datos \.ps-suave\{([^}]*)\}/)?.[1] ?? "";
  assert.match(regla, /(^|;)min-height:44px(;|$)/, "falta la regla .pf-datos .ps-suave con min-height:44px");
  assert.match(regla, /(^|;)height:auto(;|$)/, "con alto fijo se recorta el botón de dos renglones");
  assert.match(regla, /(^|;)white-space:normal(;|$)/);
});
