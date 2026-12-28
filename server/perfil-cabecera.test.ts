// «Mi perfil» por dentro (27-dic-2026): la cabecera, «Lo tuyo», los estados de carga y «Eliminar mi cuenta», arreglados
// tras una revisión. Como server/perfil-pagina.test.ts, lee el código (no arranca nada) y vigila que no vuelvan:
// - con mala señal o sin internet, ninguna fila dice «no tienes» antes de saberlo;
// - la fila de la iglesia dice la verdad después de pedir unirse y cuando el pastor ya aceptó;
// - lo que el lector de pantalla tiene que oír, y dónde se queda el foco;
// - «Eliminar mi cuenta» se cierra con el botón atrás y, al terminar, Inicio toma el lugar de la página.
// npx tsx --test server/perfil-cabecera.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { QueryClient, QueryObserver, onlineManager } from "@tanstack/react-query";

const leer = (ruta: string) => readFileSync(new URL(`../client/src/${ruta}`, import.meta.url), "utf8");

/** Lo que hay entre `desde` y `hasta`; sin `hasta`, hasta la siguiente pieza de primer nivel del archivo. */
function trozo(fuente: string, desde: string, hasta?: string): string {
  const i = fuente.indexOf(desde);
  assert.ok(i >= 0, `no se encontró «${desde}»`);
  const resto = fuente.slice(i + desde.length);
  const fin = hasta ? resto.indexOf(hasta) : resto.search(/\n(?:export )?(?:async )?(?:function|const|let) /);
  if (hasta) assert.ok(fin >= 0, `no se encontró «${hasta}» después de «${desde}»`);
  return fin < 0 ? resto : resto.slice(0, fin);
}

const cabecera = leer("components/perfil/cabecera.tsx");
const filaIglesia = trozo(cabecera, "function FilaIglesia(");
const hoja = leer("components/perfil/perfil.css");

test("sin internet, react-query deja la consulta en pausa: isLoading en false e isPending en true", () => {
  // por eso el perfil dice «Cargando…» con isPending: con isLoading, una fila en pausa diría que no tienes nada
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  onlineManager.setOnline(false);
  try {
    const observador = new QueryObserver(cliente, { queryKey: ["prueba-sin-internet"], queryFn: async () => [] as number[] });
    const quitar = observador.subscribe(() => {});
    const r = observador.getCurrentResult();
    quitar();
    assert.equal(r.fetchStatus, "paused");
    assert.equal(r.isLoading, false);
    assert.equal(r.isPending, true);
  } finally {
    onlineManager.setOnline(true);
    cliente.clear();
  }
});

test("«Mis clases», «Amigos» y «Grupos» dicen «Cargando…» también sin internet, y solo con la consulta encendida", () => {
  const loTuyo = leer("components/perfil/lo-tuyo.tsx");
  assert.doesNotMatch(loTuyo, /\.isLoading\b/, "en pausa isLoading es false: diría «Todavía no tienes amigos aquí» sin saberlo");
  for (const q of ["clases", "amigos", "grupos"]) {
    // `aprobada` es lo que enciende la consulta: apagada, isPending se queda en true para siempre
    assert.match(loTuyo, new RegExp(`cargando: aprobada && ${q}\\.isPending,`), `${q}: «Cargando…» con isPending, y solo si está encendida`);
  }
  for (const gancho of ["useMyEnrollments", "useAmigos", "useMisGrupos"]) assert.match(loTuyo, new RegExp(`${gancho}\\(aprobada\\)`));
});

test("«Personas que bloqueaste» no dice «No has bloqueado a nadie.» antes de saberlo", () => {
  const delPerfil = trozo(leer("components/moderacion/bloquear.tsx"), "function BloqueadasDelPerfil(");
  assert.match(delPerfil, /useListaDeBloqueos\(true\)/, "la consulta está siempre encendida (apagada, isPending no serviría)");
  assert.match(delPerfil, /\{lista\.isPending \? \(/);
  assert.doesNotMatch(delPerfil, /\.isLoading\b/);
});

test("el perfil manda a entrar solo cuando el servidor dijo que no hay sesión, no mientras carga o espera la conexión", () => {
  const pagina = leer("pages/profile.tsx");
  assert.match(pagina, /if \(cuenta === null && !error\) navegar\(saliendo\.current \|\| cuentaRecienEliminada\(\) \? "\/" : loginUrl\(\), \{ replace: true \}\);/);
  assert.doesNotMatch(pagina, /!isLoading && !error && !cuenta/, "en pausa isLoading es false y la cuenta todavía no está: mandaría a entrar a quien sí tiene sesión");
  // null quiere decir «el servidor contestó que no hay sesión»: si esto cambia, el perfil ya no sabría cuándo mandar a entrar
  assert.match(leer("hooks/use-auth.ts"), /if \(res\.status === 401\) return null;/);
});

test("la fila de la iglesia dice «Cargando…» o «No se pudo cargar.» antes que «Todavía no estás…»", () => {
  assert.match(filaIglesia, /queryKey: \["\/api\/mi-iglesia", ""\],[\s\S]*?retry: 1,\s*\}\);/, "con mala señal reintenta una vez");
  assert.match(filaIglesia, /const cargando = user\.churchId \? suya\.isPending && !nombre : buscaPedido && pedido\.isPending;/);
  assert.match(filaIglesia, /const fallo = buscaPedido && pedido\.isError && pedido\.data === undefined;/, "una recarga que falla no borra lo que ya se sabía");
  assert.doesNotMatch(filaIglesia, /\.isLoading\b/);
  const decide = filaIglesia.indexOf("if (cargando || fallo)");
  assert.ok(decide > 0 && decide < filaIglesia.indexOf("Todavía no estás en una iglesia de la red"), "primero se mira si todavía no se sabe");
  assert.match(filaIglesia, /"No se pudo cargar\."/);
  // sin saber qué tiene, lleva a «Mi iglesia», que dice lo que haya y deja probar otra vez (no a buscar otra iglesia)
  assert.match(filaIglesia, /enlace = "\/mi-iglesia";/);
});

test("si /api/mi-iglesia ya trae su iglesia, la fila la muestra como suya y pide otra vez la cuenta", () => {
  assert.match(
    filaIglesia,
    /const aceptadaId = buscaPedido && !pedido\.data\?\.iglesias\.length \? pedido\.data\?\.iglesia\?\.id \?\? null : null;/,
    "solo si se le busca su pedido; a la Administración le trae todas en `iglesias`, y esa no es la suya",
  );
  assert.match(filaIglesia, /const churchId = user\.churchId \?\? aceptadaId;/);
  assert.match(filaIglesia, /lineaDeIglesia\(\{ churchId, nombre,/);
  assert.match(
    filaIglesia,
    /useEffect\(\(\) => \{\s*if \(aceptadaId != null\) void qc\.invalidateQueries\(\{ queryKey: \["\/api\/user"\] \}\);\s*\}, \[aceptadaId, qc\]\);/,
    "la cabecera y el menú se ponen al día",
  );
});

test("al pedir unirse a una iglesia, el perfil y «Mi iglesia» vuelven a preguntar, sin mostrar la respuesta vieja", () => {
  const alEnviar = trozo(leer("pages/buscar-iglesia.tsx"), "const requestMutation = useMutation(", "onError:");
  assert.match(
    alEnviar,
    /onSuccess: \(\) => \{[\s\S]*queryClient\.resetQueries\(\{ queryKey: \["\/api\/mi-iglesia"\] \}\)/,
    "con invalidate, la fila diría «Todavía no estás…» mientras pregunta otra vez, y sin internet se quedaría así",
  );
  // la llave de la fila del perfil empieza igual: el reset la alcanza
  assert.match(filaIglesia, /queryKey: \["\/api\/mi-iglesia", ""\]/);
});

test("«Subiendo tu foto…» va en una región viva que está siempre y solo cambia su texto", () => {
  assert.match(cabecera, /<p className="pf-estado-foto" role="status">\{foto\.subiendo \? "Subiendo tu foto…" : null\}<\/p>/);
  assert.doesNotMatch(cabecera, /\{foto\.subiendo && <p/, "VoiceOver no lee una región viva que aparece ya escrita");
  // vacía no suma otro hueco a la rejilla de la tarjeta
  assert.match(hoja, /\.pf-estado-foto:empty\{position:absolute\}/);
});

test("«Enviarme el enlace» se queda apagado al enviarse: el foco no cae al principio de la página", () => {
  // se llama igual que antes: también lo usa «Mis datos»
  assert.match(cabecera, /export function BotonEnlace\(\{ enlace, testId \}: \{ enlace: ReturnType<typeof useEnviarEnlace>; testId: string \}\)/);
  const boton = trozo(cabecera, "export function BotonEnlace(");
  assert.doesNotMatch(boton, /&&\s*\(?\s*<button/, "el botón no se quita");
  assert.match(boton, /aria-disabled=\{apagado \|\| undefined\}/);
  assert.doesNotMatch(boton, /\sdisabled=\{/, "con disabled, algunos navegadores le quitan el foco");
  assert.match(boton, /if \(!apagado\) void enlace\.enviar\(\);/, "apagado no vuelve a mandar el correo");
  assert.match(boton, /role="status" data-testid=\{`\$\{testId\}-listo`\}>\{enlace\.frase\}<\/p>/);
  assert.match(hoja, /\.pf-pedir-enlace\[aria-disabled='true'\]/, "y se ve apagado");
});

test("lo que pasó con el enlace vale para esa dirección: si la persona corrige su correo, el botón vuelve", () => {
  const enviar = trozo(cabecera, "export function useEnviarEnlace(");
  assert.match(cabecera, /export function useEnviarEnlace\(correo: string \| null \| undefined\) \{/);
  assert.match(enviar, /const actual = buzonDe\(correo\);/);
  assert.match(enviar, /const estado: "listo" \| "enviando" \| "enviado" = enviando \? "enviando" : hecho && valeParaLaDireccion\(hecho\.para, actual\) \? "enviado" : "listo";/);
  // salvo el tope de la cuenta, que vale para todas sus direcciones: cambiar de correo no lo abre
  assert.match(enviar, /setHecho\(\{ para: topeDeTodasLasDirecciones\(fallo\.datos\) \? CUALQUIER_DIRECCION : para, frase: fallo\.message \}\);/);
  assert.match(enviar, /const para = actual;/, "la dirección del momento en que se tocó");
  assert.match(enviar, /setHecho\(\{ para, frase: "Te enviamos el enlace: revisa tu correo" \}\);/);
  assert.match(enviar, /return \{ enviar, estado, frase: estado === "enviado" && hecho \? hecho\.frase : null \};/);
  // las dos que lo usan le pasan la dirección guardada en la cuenta (a la que el servidor manda el correo)
  assert.match(cabecera, /const enlace = useEnviarEnlace\(user\.email\);/);
  assert.match(leer("components/perfil/mis-datos.tsx"), /const enlace = useEnviarEnlace\(user\.email\);/);
  // como el freno del servidor: sin espacios alrededor ni mayúsculas
  assert.match(leer("lib/correo.ts"), /export const buzonDe = \(correo: string \| null \| undefined\): string => \(correo \?\? ""\)\.trim\(\)\.toLowerCase\(\);/);
});

test("«¿Eliminar tu cuenta para siempre?» se cierra con el botón atrás, como las otras ventanas del perfil", () => {
  const pieza = leer("components/cuenta/eliminar-cuenta.tsx");
  assert.match(pieza, /import \{ CerrarConAtras \} from "@\/components\/cerrar-con-atras";/);
  // solo mientras está abierta: al cerrarse por su cuenta, la pieza se va y quita la entrada que sumó al historial
  assert.match(pieza, /\{abierto && <CerrarConAtras alCerrar=\{cerrar\} \/>\}/);
  assert.match(pieza, /onOpenChange=\{\(v\) => \(v \? setAbierto\(true\) : cerrar\(\)\)\}/);
  assert.match(pieza, /onClick=\{cerrar\}>Cancelar<\/Button>/, "Cancelar también borra lo escrito");
  assert.match(leer("components/cerrar-con-atras.tsx"), /useCerrarConAtras\(alCerrar\);/);
});

test("al eliminar la cuenta, Inicio toma el lugar de la página y «atrás» no vuelve al perfil ni a la ventana", () => {
  const alTerminar = trozo(leer("components/cuenta/eliminar-cuenta.tsx"), "onSuccess: () => {", "onError:");
  assert.doesNotMatch(alTerminar, /setLocation\("\/"\)/, "con una entrada nueva, «atrás» vuelve al perfil, que manda a entrar con la cuenta recién borrada");
  const orden = ["cerrar();", "trasCerrarCapa(() => {", 'setLocation("/", { replace: true });', "queryClient.clear();"].map((paso) => {
    const i = alTerminar.indexOf(paso);
    assert.ok(i >= 0, `falta «${paso}»`);
    return i;
  });
  // primero se cierra la ventana (y sale su entrada del historial), después Inicio reemplaza la página y al final se borra
  // lo guardado de la cuenta: antes, la página se quedaría sin cuenta y quitaría la ventana a destiempo
  assert.deepEqual([...orden].sort((a, b) => a - b), orden, "en ese orden");
});

test("si se eliminó la cuenta y «atrás» vuelve al perfil, va a Inicio y no a «Entrar»", async () => {
  // se llegó a /eliminar-cuenta desde el perfil («Qué se borra y qué queda»): Inicio reemplaza esa página y atrás vuelve al perfil
  const alTerminar = trozo(leer("components/cuenta/eliminar-cuenta.tsx"), "onSuccess: () => {", "onError:");
  const marca = alTerminar.indexOf("marcarCuentaEliminada();");
  assert.ok(marca >= 0 && marca < alTerminar.indexOf("queryClient.clear();"), "la marca va antes de borrar la cuenta guardada");
  // al entrar o crear otra cuenta en la misma pestaña se olvida: si después vence su sesión, el perfil manda a entrar
  const auth = leer("hooks/use-auth.ts");
  for (const [que, desde] of [["entrar", "const loginMutation"], ["crear la cuenta", "const registerMutation"]] as const) {
    assert.match(trozo(auth, desde, "onError:"), /onSuccess: \(data\) => \{[^}]*olvidarCuentaEliminada\(\);/, `al ${que}`);
  }
  const { cuentaRecienEliminada, marcarCuentaEliminada, olvidarCuentaEliminada } = await import("../client/src/lib/cuenta-eliminada");
  assert.equal(cuentaRecienEliminada(), false);
  marcarCuentaEliminada();
  assert.equal(cuentaRecienEliminada(), true);
  olvidarCuentaEliminada();
  assert.equal(cuentaRecienEliminada(), false);
});
