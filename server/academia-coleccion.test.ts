import { test } from "node:test";
import assert from "node:assert/strict";
import { COLECCION } from "@shared/academia-coleccion";
import type { Abiertos } from "@shared/academia-logros";
import { aspectoInicial, aspectoQueSeVe, vestirSolo3D } from "@shared/academia-personaje";
import { conRetratoAlumno, RETRATOS_ALUMNO, retratoAlumno } from "@shared/academia-retratos";
import { prepararAspecto } from "./academia-coleccion";

const sinLogros: Abiertos = { rangos: {}, especiales: [], fuego: 1 };
const inicio = { lecciones: 0, materias: 0, niveles: 0 };
const tres = { ...inicio, lecciones: 3 };
const modelo = { ...aspectoInicial("h"), ilustracion: "mateo", cejas: 3, peinado: 1, traje: "mision", accesorio: "insignia" };

test("el permiso se comprueba al guardar, aunque el alumno nunca haya creado un personaje", () => {
  for (const premio of COLECCION) {
    const aspecto = { ...aspectoInicial("m"), [premio.tipo]: premio.id };
    const permiso = { ...inicio, [premio.unidad]: premio.meta };
    const esperado = { guardado: aspecto, auto: true };
    assert.deepEqual(prepararAspecto({ aspecto }, null, sinLogros, permiso), esperado, premio.id);
    if (!premio.meta) continue;
    const anterior = { ...permiso, [premio.unidad]: premio.meta - 1 };
    for (const auto of [false, true]) {
      const r = prepararAspecto({ aspecto, auto, avance: permiso, rangos: { practicas: 5 } }, null, sinLogros, anterior);
      assert.ok("error" in r, premio.id);
    }
  }
});

test("la primera ilustración elegida se mantiene al personalizar cualquier rasgo o activar la selección automática", () => {
  const abiertos: Abiertos = { ...sinLogros, rangos: { lector: 2, constancia: 3, dias: 2 } };
  const progreso = { ...inicio, lecciones: 25 };
  for (const r of RETRATOS_ALUMNO) {
    const aspecto = { ...conRetratoAlumno(modelo, r), piel: 7, ojos: 5, colorPelo: 8 };
    for (const auto of [false, true]) {
      const guardado = prepararAspecto({ aspecto, auto }, null, abiertos, progreso);
      assert.ok("guardado" in guardado && guardado.auto === auto);
      const perfil = aspectoQueSeVe({ ...guardado.guardado, auto }, abiertos, progreso);
      assert.deepEqual(perfil, auto ? vestirSolo3D(aspecto, abiertos) : aspecto);
      assert.equal(retratoAlumno(perfil)?.id, r.id);
    }
  }
});

test("una pestaña antigua puede cambiar una prenda o solo el modo sin perder la personalización", () => {
  const antes = Object.freeze({ ...modelo, auto: false });
  const { ilustracion, cejas, peinado, traje, accesorio, ...antiguo } = modelo;
  const ropa = { ...antiguo, piernas: "piernas:estudio-oscuro" };
  assert.deepEqual(prepararAspecto({ aspecto: ropa }, antes, sinLogros, tres),
    { guardado: { ...modelo, piernas: ropa.piernas }, auto: false });
  assert.deepEqual(prepararAspecto({ auto: true }, antes, sinLogros, tres), { guardado: modelo, auto: true });
  const cambio = prepararAspecto({ aspecto: { ...antiguo, base: "m", pelo: "largo" } }, antes, sinLogros, tres);
  assert.ok("guardado" in cambio && cambio.guardado.base === "m" && !cambio.guardado.ilustracion);
  const quitar = { ...modelo, cejas: 0, peinado: 0, accesorio: "nada", traje: "original" };
  assert.deepEqual(prepararAspecto({ aspecto: quitar }, antes, sinLogros, tres), { guardado: quitar, auto: false });
  assert.deepEqual(prepararAspecto({ auto: true }, { ...antiguo, auto: false }, sinLogros, inicio),
    { guardado: aspectoInicial("h"), auto: true });
  assert.ok("error" in prepararAspecto({ auto: true }, antes, sinLogros, inicio));
});

test("la petición no puede dar acceso por sí misma ni sustituir un traje por un accesorio", () => {
  const aspecto = { ...aspectoInicial("h"), torso: "torso:camino", traje: "bosque", rangos: { practicas: 1 }, lecciones: 10 };
  assert.ok("error" in prepararAspecto({ aspecto }, null, sinLogros, inicio));
  const ok = prepararAspecto({ aspecto }, null, { ...sinLogros, rangos: { practicas: 1 } }, inicio);
  assert.ok("guardado" in ok);
  assert.equal(ok.guardado.traje, "bosque");
  assert.ok(!("rangos" in ok.guardado || "lecciones" in ok.guardado));
  for (const invalido of [
    { base: "otro" }, { ilustracion: "ines" }, { ilustracion: "fuera" }, { peinado: 12 }, { formaOjos: 4 }, { cejas: 0.5 },
    { cejas: -1 }, { traje: "gafas" }, { accesorio: "bosque" }, { traje: false }, { accesorio: ["gafas"] },
  ]) assert.ok("error" in prepararAspecto({ aspecto: { ...modelo, ...invalido } }, null, sinLogros, tres));
  for (const cuerpo of [null, "mal", [], {}, { auto: 1 }, { aspecto: null }, { aspecto: [] }, { auto: true }]) {
    assert.ok("error" in prepararAspecto(cuerpo, null, sinLogros, tres));
  }
});

test("al guardar se conservan solo prendas y prendedores de la colección clásica que estén abiertos", () => {
  const a = { ...modelo, piernas: "piernas:camino", pies: "pies:camino",
    pecho: ["pecho:boton-libro", "pecho:boton-libro", "pecho:boton-llama", "torso:camino"] };
  const resultado = prepararAspecto({ aspecto: a, auto: false }, null,
    { ...sinLogros, rangos: { lector: 1, tiempo: 1 } }, { ...inicio, lecciones: 5 });
  assert.deepEqual(resultado, { auto: false, guardado: { ...modelo, piernas: a.piernas, pecho: ["pecho:boton-libro"] } });
});

test("cambiar y retirar trajes y accesorios en los doce personajes deja intactos el resto de rasgos y premios", () => {
  const avance = { lecciones: 12, materias: 3, niveles: 2 };
  const abiertos: Abiertos = { ...sinLogros, rangos: { lector: 1, tiempo: 1, dias: 2 } };
  for (const r of RETRATOS_ALUMNO) {
    const antes = { ...conRetratoAlumno(modelo, r), ojos: 6, piel: 4, colorPelo: 7, piernas: "piernas:camino",
      pies: "pies:camino", pecho: ["pecho:boton-libro"], auto: false };
    for (const traje of COLECCION.filter((p) => p.tipo === "traje")) {
      for (const accesorio of COLECCION.filter((p) => p.tipo === "accesorio")) {
        const { auto, ...aspecto } = { ...antes, traje: traje.id, accesorio: accesorio.id };
        const elegido = prepararAspecto({ aspecto }, antes, abiertos, avance);
        assert.ok("guardado" in elegido && elegido.auto === auto);
        assert.deepEqual(aspectoQueSeVe({ ...elegido.guardado, auto }, abiertos, avance), aspecto);
        const retirar = { ...aspecto, traje: "original", accesorio: "nada", piernas: "piernas:estudio", pies: "pies:botas", pecho: [] };
        assert.deepEqual(prepararAspecto({ aspecto: retirar }, { ...elegido.guardado, auto }, abiertos, avance),
          { guardado: retirar, auto });
      }
    }
  }
});

test("la edad, los lentes y el rostro se guardan aparte del cuerpo y sobreviven al modo automático", () => {
  for (const base of ["h","m"] as const) {
    const [cuerpo,cara] = RETRATOS_ALUMNO.filter(r => r.base===base);
    for (const edadVisual of [0,1,2] as const) for (const lentes of [true,false]) {
      const rasgos = {ilustracion:cuerpo.id, rostro:cara.id, edadVisual, lentes, peinado:10};
      const aspecto = {...aspectoInicial(base), ...rasgos};
      const resultado = prepararAspecto({aspecto},null,sinLogros,inicio);
      assert.ok("guardado" in resultado);
      assert.deepEqual(resultado.guardado,aspecto);
      const auto = vestirSolo3D(resultado.guardado,sinLogros);
      assert.deepEqual(auto,{...auto,...rasgos});
    }
  }
});
test("rechaza rasgos fuera del catálogo", () => {
  for (const cambio of [{edadVisual:3},{rostro:"ines"},{lentes:"sí"}]) {
    const aspecto = {...aspectoInicial("h"),ilustracion:"mateo",...cambio};
    assert.ok("error" in prepararAspecto({aspecto},null,sinLogros,inicio));
  }
});

test("el uniforme requiere una materia y los rasgos se guardan de forma independiente", () => {
  const aspecto = {...aspectoInicial("h"), bigote:true, barba:false, estilo3d:2, traje:"ministerio"};
  assert.ok("error" in prepararAspecto({aspecto},null,sinLogros,inicio));
  const progreso = {...inicio,materias:1};
  for(const barba of [true,false])for(const bigote of [true,false]){
    const pedido={...aspecto,barba,bigote};
    assert.deepEqual(prepararAspecto({aspecto:pedido,auto:false},null,sinLogros,progreso),{guardado:pedido,auto:false});
  }
  assert.ok("error" in prepararAspecto({aspecto:{...aspecto,estilo3d:5}},null,sinLogros,progreso));
});
test("Bosque se gana con la primera lección o el primer rango de prácticas",()=>{
  const aspecto={...aspectoInicial("m"),traje:"bosque"};
  assert.ok("error" in prepararAspecto({aspecto},null,sinLogros,inicio));
  assert.ok("guardado" in prepararAspecto({aspecto},null,sinLogros,{...inicio,lecciones:1}));
  assert.ok("guardado" in prepararAspecto({aspecto},null,{...sinLogros,rangos:{practicas:1}},inicio));
});
