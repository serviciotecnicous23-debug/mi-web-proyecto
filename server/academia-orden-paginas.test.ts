// El orden de la academia por fuera lo fijó Luis el 22-dic-2026: «que las materias estén a la vista, que cuando entre
// alguien nuevo sepa de una vez dónde inscribirse». Primero la materia que toca, con un solo botón dorado, y enseguida
// las materias con su resumen y su botón. Nada grande va antes, y los personajes solo guían. El diseño puede mejorar; el
// orden no cambia sin su permiso.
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

test("el salón: la materia que toca con su botón y, enseguida, todas las materias", () => {
  enOrden("pages/academia-salon.tsx", '<div className="campus-salon', [
    ["<CabeceraSalon", "quién soy"],
    ["<MenuAcademia", "el menú"],
    ["<CarteleraSalon", "la cartelera"],
    ["<MateriaPrincipal", "la materia que toca"],
    ['data-testid="salon-avisos"', "los avisos del nivel"],
    ["<GuiaCampus", "la invitación al recorrido"],
    ['id="salon-materias"', "«Mis materias»"],
    ['id="salon-camino-titulo"', "«Mi camino»"],
    ["<TarjetaTutor", "el tutor"],
    ["<TarjetaMisLogros", "«Mis logros»"],
    ["<TarjetaAcompanados", "a quién acompaño"],
    ['id="salon-herramientas"', "«Mis herramientas»"],
    ["<MiCuaderno", "«Mi cuaderno»"],
    ['id="salon-certificados"', "«Mis certificados»"],
  ]);
  // Luis pidió quitarlo del salón ese mismo día
  assert.doesNotMatch(leer("pages/academia-salon.tsx"), /Para hoy|salon-hoy/);
});

test("la tarjeta principal: qué es, qué hacer y el botón, antes de los detalles", () => {
  enOrden("components/academia/salon/materia-principal.tsx", "function Tarjeta(", [
    ["{titulo}", "la materia"],
    ["{children}", "el resumen y el botón"],
    ["{lado}", "lo que aprende y sus lecciones"],
    ["{pie}", "los recursos y la nota"],
  ]);
});

test("«Mis materias»: el buscador, el nivel, cada materia con su botón y lo aprobado al final", () => {
  enOrden("components/academia/salon/mis-materias.tsx", 'data-testid="mis-materias"', [
    ["<BuscarAcademia", "el buscador"],
    ['data-testid="salon-nivel-actual"', "el nivel en que va"],
    ['data-testid="salon-lista-materias"', "las materias del nivel"],
    ["materia-inscribirme-", "el botón «Inscribirme»"],
    ["<Aprobadas", "las aprobadas"],
    ['data-testid="salon-ver-catalogo"', "el catálogo"],
  ]);
});

test("la portada: qué es, el botón de inscribirse, cómo empezar y las materias", () => {
  enOrden("pages/academia.tsx", '<div className="campus-portada">', [
    ['data-testid="academia-titulo"', "el título"],
    ["{LEMA.frase}", "el lema"],
    ["<BotonEntrada", "el botón de inscribirse"],
    ['data-testid="portada-entrar"', "«Ya tengo cuenta: entrar»"],
    ['className="campus-cifras"', "las cifras"],
    ["<EmpiezaAqui", "«Empieza en 3 pasos»"],
    ["<GuiaCampus", "la invitación al recorrido"],
    ["<RecienAbiertas", "lo recién abierto"],
    ['id="plan"', "el plan de estudios"],
    ["<BuscarAcademia", "el buscador"],
    ["<NivelPlegable", "los niveles con sus materias"],
    ["<Especialidades", "las especialidades"],
    ['id="metodo"', "cómo se estudia"],
  ]);
});

test("el estilo no cambia el orden por su cuenta", () => {
  assert.doesNotMatch(leer("components/academia/campus.css"), /[{;\s]order\s*:|grid-template-areas/);
});

test("«Practicar» y la materia: el camino de estrellas a la vista, y la práctica final siempre al fondo", () => {
  // (24-dic) Luis: «ese sistema devuélvelo… acuérdate que eso sí lleva punto… hay una práctica final, vuélvelo a poner»
  enOrden("pages/academia-practicar.tsx", 'data-testid="practicar"', [
    ["<MenuAcademia", "el menú"],
    ["<LoQueToca", "la próxima práctica"],
    ["<CaminoDeEstrellas", "«Tu camino de estrellas»"],
    ["<ComoFuncionanLasPracticas", "cómo funcionan"],
    ["<TarjetaMisLogros", "«Mis logros»"],
  ]);
  enOrden("pages/academia-materia.tsx", 'data-testid="materia"', [
    ["<PortadaMateria", "la portada con lo que toca"],
    ["<IndiceMateria", "el índice de la materia"],
    ["<TuNota", "su nota"],
    ["<LeccionesMateria", "las lecciones"],
    ["<CaminoPracticas", "su camino de estrellas"],
    ["<VersiculoMateria", "el versículo"],
    ["<ExamenMateria", "el examen final"],
  ]);
  enOrden("components/academia/materia/portada.tsx", "export function PortadaMateria(", [
    ['data-testid="materia-titulo"', "el nombre de la materia"],
    ["<BotonInscribirme", "el botón de inscribirse"],
    ['className="campus-cta" data-testid="materia-continuar"', "el botón dorado para seguir"],
    ["<AccesoCamino", "el atajo a su camino"],
  ]);
  assert.match(leer("components/academia/materia/partes.tsx"), /data-testid=\{`leccion-\$\{l\.id\}`\}/);
  // la práctica final se dibuja siempre (cerrada dice qué falta): su renglón no lleva condición
  assert.match(leer("components/practicas/camino.tsx"), /\n\s*<PracticaFinal c=\{c\}/);
});

test("la lección: la portada, la voz, el camino que se queda arriba y, en orden, leer, responder, repasar y practicar", () => {
  enOrden("pages/academia-leccion.tsx", 'data-testid="leccion"', [
    ["<PortadaLeccion", "la portada con lo que toca"],
    ["<HerramientasLectura", "la voz y el tamaño de la letra"],
    ["<Indice", "el camino de la lección"],
    ["<ObjetivosLeccion", "lo que va a aprender"],
    ["<LecturaLeccion", "la lectura"],
    ["<ParaLaVida", "«Para la vida»"],
    ["<RepasoLeccion", "el repaso"],
    ['data-testid="leccion-completar"', "el botón para completarla"],
    ["<PracticaDeLaLeccion", "su práctica"],
    ["<LoQueSigue", "lo que sigue"],
    ["<Vecinas", "la lección anterior y la siguiente"],
  ]);
});
