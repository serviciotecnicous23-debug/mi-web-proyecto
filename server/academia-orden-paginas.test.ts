// El orden de la academia por fuera lo fijó Luis el 22-dic-2026 («el orden que tú tenías está mejor, porque la gente
// sabía dónde tenía que inscribirse»; varios administradores pidieron lo mismo). El diseño puede mejorar; el orden no
// cambia sin su permiso. Lo nuevo va después de lo de siempre, nunca en medio.
// Lee el código de las dos páginas (no arranca nada). Si falla: devuelve cada parte a su lugar, no toques esta lista.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const leer = (ruta: string) => readFileSync(new URL(`../client/src/${ruta}`, import.meta.url), "utf8");

function enOrden(ruta: string, desde: string, partes: [marca: string, nombre: string][]) {
  const fuente = leer(ruta);
  const inicio = fuente.indexOf(desde);
  assert.ok(inicio >= 0, `${ruta}: no se encontró «${desde}»`);
  let lugar = inicio;
  let previa = "el principio";
  for (const [marca, nombre] of partes) {
    const aqui = fuente.indexOf(marca, inicio);
    assert.ok(aqui >= 0, `${ruta}: falta ${nombre} (${marca})`);
    assert.ok(aqui > lugar, `${ruta}: ${nombre} va después de ${previa}. El orden lo fijó Luis.`);
    lugar = aqui;
    previa = nombre;
  }
}

test("el salón conserva su orden, con el botón de seguir antes de todo lo demás", () => {
  enOrden("pages/academia-salon.tsx", '<div className="campus-salon', [
    ["<EscenaSalon", "la escena"],
    ['data-testid="salon-encabezado"', "quién soy"],
    ["<CarteleraSalon", "la cartelera"],
    ['data-testid="salon-continuar"', "«Sigue donde ibas»"],
    ['id="salon-hoy"', "«Para hoy»"],
    ["<AtajosSalon", "los atajos"],
    ["<TarjetaTutor", "el tutor"],
    ['id="salon-materias"', "«Mis materias»"],
    ["<TarjetaMisLogros", "«Mis logros»"],
    ['id="salon-camino-titulo"', "«Mi camino»"],
    ["<TarjetaAcompanados", "a quién acompaño"],
    ['id="salon-herramientas"', "«Mis herramientas»"],
    ["<MiCuaderno", "«Mi cuaderno»"],
    ['id="salon-certificados"', "«Mis certificados»"],
  ]);
});

test("la portada conserva su orden, con el botón de inscribirse junto a su recuadro", () => {
  enOrden("pages/academia.tsx", '<div className="campus-portada">', [
    ['data-testid="academia-titulo"', "el título"],
    ["{LEMA.frase}", "el lema"],
    ["<BuscarEnPortada", "el buscador"],
    ['className="campus-cifras"', "las cifras"],
    ['data-testid="academia-inscribirme"', "el botón de inscribirse"],
    ['className="campus-secundario"', "«Ver el plan de estudios»"],
    ["<RecienAbiertas", "lo recién abierto"],
    ['data-testid="academia-entrar-salon"', "«Entrar a mi salón»"],
    ['data-testid="inscripcion-invitacion"', "«Inscríbete en la academia»"],
    ['id="plan"', "el plan de estudios"],
    ["<Especialidades", "las especialidades"],
    ['id="metodo"', "cómo se estudia"],
  ]);
});

test("el estilo no cambia el orden por su cuenta", () => {
  assert.doesNotMatch(leer("components/academia/campus.css"), /[{;\s]order\s*:|grid-template-areas/);
});
