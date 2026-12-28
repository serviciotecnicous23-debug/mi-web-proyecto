/**
 * La hoja de una práctica ya terminada (sin base de datos: se prueba en academia-practicas-hoja.test.ts): de cada
 * actividad, qué se le preguntó al alumno, qué respondió, qué se esperaba y cuánto valió, en partes con su peso
 * (shared/academia-practica-final.ts). Con ella la Administración revisa las prácticas finales que no llegaron a 100
 * (server/academia-practicas-revision.ts).
 *
 * Sale de lo que ya se guarda al responder: el estado del intento (las rondas, los órdenes mezclados y los puntos de cada
 * paso) y las respuestas (`resumenRespuesta`, aquí mismo para que lo que se guarda y cómo se lee vayan siempre juntos).
 * Si las partes no suman lo que sacó (la actividad se publicó después con otro texto o se retiró), no se inventa nada: se
 * muestra lo que quedó guardado, con sus puntos, y se dice.
 */
import { NOMBRE_FORMATO, NOMBRE_PIEZA, type RespuestaPractica } from "@shared/practicas";
import type { ActividadFinal, ParteFinal } from "@shared/academia-practica-final";
import { corregirEscrita, normalizar } from "./academia-correccion";
import { huecosDe } from "./academia/practicas/validar";
import { lugarPorId } from "./academia/atlas/index";
import { actividadPorId } from "./academia/practicas/index";
import type { Actividad, VersionCaso, VersionEscenario } from "./academia/practicas/tipos";
import { enLetras, escritoIgual, formatoDe, listaDe, opcionesCarrera, ordenDeLista, palabrasDePasaje, type EstadoItem } from "./academia-practicas-calificar";

// ---------------------------------------------------------------- lo que se guarda de cada respuesta

/** Lo que se guarda de cada respuesta para el panel (el texto de lo que eligió, no solo su número). */
export function resumenRespuesta(a: Actividad, e: EstadoItem, r: RespuestaPractica): unknown {
  const v: any = a.versiones[e.version];
  const res = r as any;
  const ronda = e.rondas?.[e.paso];
  switch (formatoDe(a, e)) {
    case "relampago":
      return { elegida: v.tarjetas[ronda?.opciones?.[res.opcion] ?? -1]?.reverso ?? null };
    case "elige-pareja":
      return { elegida: v.pares[ronda?.opciones?.[res.opcion] ?? -1]?.[1] ?? null };
    case "desliza":
      return { elegida: v.grupos[res.grupo] ?? null, frase: v.frases[e.orden.frases?.[e.paso] ?? -1]?.texto ?? null };
    case "intruso":
      return { elegida: v.frases[ronda?.frases?.[res.frase] ?? -1]?.texto ?? null };
    case "escalones":
      return { elegida: listaDe(a, v).textos[ordenDeLista(a, e).filter((k: number) => k >= e.paso)[res.opcion] ?? -1] ?? null };
    case "donde-va":
      return { elegida: Number.isInteger(res.opcion) ? `En el lugar ${res.opcion + 1}` : null };
    case "anagrama":
      return { elegida: String((res.huecos ?? [])[0] ?? "") || null };
    case "sopa":
      return { trazos: Array.isArray(res.trazos) ? res.trazos.length : 0 };
    case "crucigrama":
      return { huecos: Array.isArray(res.huecos) ? res.huecos.slice(0, 6) : [] };
    case "arma":
      return { orden: Array.isArray(res.orden) ? res.orden.slice(0, 8) : [] };
    case "memoria":
      return { cartas: Array.isArray(res.cartas) ? res.cartas.slice(0, 2) : [] };
    case "atrapa":
      return { atrapadas: Array.isArray(res.atrapadas) ? res.atrapadas.length : 0 };
    case "adivina":
      return { elegida: String(res.letra ?? "") || null };
    case "globos":
      return { reventadas: Array.isArray(res.reventadas) ? res.reventadas.length : 0 };
    case "laberinto": {
      const x = (Number.isInteger(res.puerta) ? e.rondas?.[0]?.cruces?.[e.paso]?.puertas?.[res.puerta] : undefined) as { v: number; i: number } | undefined;
      return { elegida: x ? ((a.versiones[x.v] as any)?.afirmaciones?.[x.i]?.texto ?? null) : null };
    }
    case "carrera":
      return { elegida: v.pares?.[opcionesCarrera(e)[res.opcion] ?? -1]?.[1] ?? null };
    case "lugar":
      return { elegida: lugarPorId(String(res.lugar ?? ""))?.nombre ?? null };
    case "cual-falsa": {
      const x = ronda?.items?.[res.frase];
      return { elegida: x ? (a.versiones[x.v] as any).afirmaciones[x.i].texto : null };
    }
    default:
      break;
  }
  switch (r.pieza) {
    case "situacion":
      return { elegida: v.opciones[e.orden.opciones?.[res.opcion] ?? -1]?.texto ?? null };
    case "error":
      return { elegida: v.frases[e.orden.frases?.[r.frase] ?? -1] ?? null };
    case "verdad":
      return { verdad: res.verdad };
    case "completa":
      return { huecos: r.huecos };
    case "explica":
      return { texto: String(r.texto ?? "").slice(0, 600) };
    case "escenario": {
      const esc = v.escenas.find((x: any) => x.id === e.escena);
      return { escena: e.escena, elegida: esc?.opciones[e.orden[`esc:${esc?.id}`]?.[res.opcion] ?? -1]?.texto ?? null };
    }
    default:
      return r;
  }
}

// ---------------------------------------------------------------- la hoja

/** Una respuesta guardada (academia_practicas_respuestas), en el orden en que llegó. */
export type RespuestaGuardada = { leccion: string; actividad: string; paso: number; respuesta: unknown };

type Parte = Omit<ParteFinal, "k" | "peso"> & { peso?: number };
type Cuerpo = { contexto: string[]; partes: Parte[] };

const lista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
/** Un texto que se puede mostrar, o null si no respondió nada. */
const dicho = (x: unknown): string | null => (typeof x === "string" && x.trim() ? x.trim() : null);
const numerada = (l: string[]) => l.map((x, i) => `${i + 1}. ${x}`).join("\n");
/** Entre comillas, sin que se repitan: las de adentro pasan a ser las altas. */
const entre = (t: string) => `«${t.replace(/«/g, "“").replace(/»/g, "”")}»`;
const entre01 = (x: number) => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
const igual = (x: unknown, y: string) => typeof x === "string" && normalizar(x) === normalizar(y);

/** La frase de una completa con sus espacios numerados: «Pedro confesó que Jesús es el (1) ____». */
function conEspacios(texto: string): string {
  const n = huecosDe(texto).length;
  let k = 0;
  return texto.replace(/\[\[[^\]]+\]\]/g, () => (n > 1 ? `(${++k}) ____` : "____"));
}
const espacio = (i: number, n: number) => (n > 1 ? `Espacio ${i + 1}` : "El espacio");

/** Lo escrito con sus palabras: lo que buscaba el corrector y lo que encontró. */
function escrita(clave: Parameters<typeof corregirEscrita>[0], texto: string | null, valor: number): Parte {
  const c = corregirEscrita(clave, texto ?? "");
  return { pregunta: clave.pregunta, respondio: texto, esperado: clave.modelo, valor, ideas: c.ideas, avisos: c.avisos };
}

/** Las partes de una actividad terminada (null: con lo guardado no se puede armar). */
function cuerpoDe(a: Actividad, e: EstadoItem, filas: RespuestaGuardada[]): Cuerpo | null {
  const v: any = a.versiones[e.version];
  const f = formatoDe(a, e);
  // (si un paso llegó dos veces, vale la última: es la que cerró el paso)
  const enPaso = new Map(filas.map((r) => [r.paso, (r.respuesta ?? {}) as any]));
  const de = (p: number) => enPaso.get(p) ?? {};
  const unica = (filas[filas.length - 1]?.respuesta ?? {}) as any;
  const valor = (p: number) => entre01(e.puntajes[p] ?? 0);
  const ultima = e.ultima?.devolucion?.correccion as any;
  const consigna = dicho(v.consigna);
  const conConsigna = consigna ? [consigna] : [];
  const entera = entre01(e.puntaje ?? 0);

  if (e.rondas) {
    switch (f) {
      case "anagrama": {
        const hs = huecosDe(v.texto);
        return { contexto: [conEspacios(v.texto)], partes: hs.map((h, i) => ({ pregunta: espacio(i, hs.length), respondio: dicho(de(i).elegida), esperado: h, valor: valor(i) })) };
      }
      case "crucigrama": {
        const hs = huecosDe(v.texto);
        const dadas = lista(unica.huecos);
        return {
          contexto: [conEspacios(v.texto)],
          partes: (e.rondas[0].palabras as { n: number; i: number; dir: string }[]).map((x, j) => ({
            pregunta: `Palabra ${x.n} ${x.dir === "h" ? "horizontal" : "vertical"} (${hs.length > 1 ? `espacio ${x.i + 1}` : "el espacio"})`,
            respondio: dicho(dadas[j]),
            esperado: hs[x.i],
            valor: typeof dadas[j] === "string" && enLetras(dadas[j] as string) === enLetras(hs[x.i]) ? 1 : 0,
          })),
        };
      }
      case "arma": {
        const { trozos, orden } = e.rondas[0] as { trozos: string[]; orden: number[] };
        const dadas = lista(unica.orden) as number[];
        return {
          contexto: [],
          partes: [{ pregunta: "Armar la frase en su orden", respondio: dadas.length ? dadas.map((d) => trozos[orden[d]] ?? "…").join(" / ") : null, esperado: trozos.join(" "), valor: entera }],
        };
      }
      case "sopa": {
        if (ultima?.formato !== "sopa") return null;
        const hs = huecosDe(v.texto);
        const halladas = lista(ultima.elegidas).filter((x: any) => x.bien).map((x: any) => String(x.texto));
        const faltan = lista(ultima.faltan).map((x: any) => String(x.texto));
        const buscar = {
          pregunta: "Encontrar las palabras en la sopa de letras",
          respondio: halladas.length ? `Encontró: ${halladas.join(", ")}` : "No encontró ninguna",
          esperado: faltan.length ? `Encontrar también: ${faltan.join(", ")}` : "Encontrarlas todas",
        };
        if (!Array.isArray(ultima.marcas)) return { contexto: [conEspacios(v.texto)], partes: [{ ...buscar, valor: entera }] };
        const marcas = ultima.marcas as boolean[];
        const frase = marcas.filter(Boolean).length / Math.max(1, hs.length);
        return {
          contexto: [conEspacios(v.texto)],
          partes: [
            { ...buscar, valor: entre01((entera - 0.6 * frase) / 0.4), peso: 0.4 },
            ...hs.map((h, i) => ({ pregunta: espacio(i, hs.length), respondio: dicho(lista(ultima.dadas)[i]), esperado: h, valor: marcas[i] ? 1 : 0, peso: 0.6 / hs.length })),
          ],
        };
      }
      case "adivina": {
        const hs = huecosDe(v.texto);
        const k = e.rondas[0].hueco as number;
        const letras = filas.map((r) => dicho((r.respuesta as any)?.elegida)).filter(Boolean).map((x) => x!.toUpperCase());
        let j = 0;
        return {
          contexto: [v.texto.replace(/\[\[([^\]]+)\]\]/g, (_: string, w: string) => (j++ === k ? "____" : w))],
          partes: [
            {
              pregunta: "Adivinar la palabra que falta, letra por letra",
              respondio: letras.length ? `${entera > 0 ? "La adivinó" : "No la adivinó"}. Dijo: ${letras.join(", ")}` : null,
              esperado: hs[k],
              valor: entera,
            },
          ],
        };
      }
      case "elige-pareja":
        return {
          contexto: [],
          partes: e.rondas.map((r, p) => ({ pregunta: v.pares[r.i][0], respondio: dicho(de(p).elegida), esperado: v.pares[r.i][1], valor: valor(p), opciones: r.opciones.map((k: number) => v.pares[k][1]) })),
        };
      case "carrera":
        return {
          contexto: conConsigna,
          partes: (e.rondas[0].salida as number[]).map((i, p) => ({ pregunta: v.pares[i][0], respondio: dicho(de(p).elegida), esperado: v.pares[i][1], valor: valor(p) })),
        };
      case "intruso":
        return {
          contexto: conConsigna,
          partes: e.rondas.map((r, p) => {
            const otra = (r.frases as number[]).find((x) => x !== r.intruso)!;
            return {
              pregunta: "¿Cuál no va con las otras?",
              respondio: dicho(de(p).elegida),
              esperado: v.frases[r.intruso].texto,
              valor: valor(p),
              porque: `Las otras van en ${entre(v.grupos[v.frases[otra].grupo])} y esa, en ${entre(v.grupos[v.frases[r.intruso].grupo])}.`,
              opciones: (r.frases as number[]).map((x) => v.frases[x].texto),
            };
          }),
        };
      case "atrapa": {
        if (ultima?.formato !== "atrapa") return null;
        const atrapadas = lista(ultima.atrapadas) as number[];
        const { grupo, frases } = e.rondas[0] as { grupo: number; frases: number[] };
        return {
          contexto: [`${consigna ? `${consigna} ` : ""}En la cesta iban las de ${entre(v.grupos[grupo])}.`],
          partes: frases.map((i, d) => ({
            pregunta: v.frases[i].texto,
            respondio: atrapadas.includes(d) ? "La puso en la cesta" : "La dejó fuera",
            esperado: v.frases[i].grupo === grupo ? "Iba en la cesta" : "Iba fuera",
            valor: (v.frases[i].grupo === grupo) === atrapadas.includes(d) ? 1 : 0,
            ...(v.frases[i].explica ? { porque: v.frases[i].explica } : {}),
          })),
        };
      }
      case "donde-va": {
        const l = listaDe(a, v).textos;
        return {
          contexto: conConsigna,
          partes: e.rondas.map((r, p) => ({
            pregunta: `¿Dónde va ${entre(l[r.hueco])}?`,
            respondio: dicho(de(p).elegida),
            esperado: `En el lugar ${r.hueco + 1}${r.hueco ? `, después de ${entre(l[r.hueco - 1])}` : ", al comienzo"}`,
            valor: valor(p),
          })),
        };
      }
      case "cual-falsa":
        return {
          contexto: [],
          partes: e.rondas.map((r, p) => {
            const af = (x: { v: number; i: number }) => (a.versiones[x.v] as any).afirmaciones[x.i];
            const buena = af(r.items[r.correcta]);
            return {
              pregunta: r.busca === "falsa" ? "¿Cuál de estas frases NO es verdad?" : "¿Cuál de estas frases SÍ es verdad?",
              respondio: dicho(de(p).elegida),
              esperado: buena.texto,
              valor: valor(p),
              porque: buena.explica,
              opciones: r.items.map((x: any) => af(x).texto),
            };
          }),
        };
      case "laberinto":
        return {
          contexto: [],
          partes: (e.rondas[0].cruces as { puertas: { v: number; i: number }[] }[]).map((c, p) => {
            const af = c.puertas.map((x) => (a.versiones[x.v] as any).afirmaciones[x.i]);
            return { pregunta: `Cruce ${p + 1}: ¿qué puerta dice la verdad?`, respondio: dicho(de(p).elegida), esperado: af.find((x) => x.verdad).texto, valor: valor(p), porque: af.find((x) => !x.verdad)?.explica };
          }),
        };
      case "relampago":
        return {
          contexto: [],
          partes: e.rondas.map((r, p) => ({
            pregunta: v.tarjetas[r.i].frente,
            respondio: dicho(de(p).elegida),
            esperado: v.tarjetas[r.i].reverso,
            valor: valor(p),
            porque: `Dice la lección: ${entre(v.tarjetas[r.i].apoyo)}`,
            opciones: r.opciones.map((k: number) => v.tarjetas[k].reverso),
          })),
        };
      case "memoria":
      case "globos":
        // (formas retiradas: sus puntos quedan, pero ya no se explica cada parte)
        return null;
      default:
        break;
    }
  }
  if (f === "desliza")
    return {
      contexto: conConsigna,
      partes: e.orden.frases.map((i, p) => ({ pregunta: v.frases[i].texto, respondio: dicho(de(p).elegida), esperado: v.grupos[v.frases[i].grupo], valor: valor(p), ...(v.frases[i].explica ? { porque: v.frases[i].explica } : {}) })),
    };
  if (f === "escalones") {
    const l = listaDe(a, v);
    return {
      contexto: conConsigna,
      partes: l.textos.slice(0, Math.max(1, l.textos.length - 1)).map((t, p) => ({ pregunta: `¿Qué va en el lugar ${p + 1}?`, respondio: dicho(de(p).elegida), esperado: l.fechas[p] ? `${t} (${l.fechas[p]})` : t, valor: valor(p) })),
    };
  }

  switch (a.pieza) {
    case "completa": {
      const hs = huecosDe(v.texto);
      const dadas = lista(unica.huecos);
      return {
        contexto: [conEspacios(v.texto)],
        partes: hs.map((h, i) => {
          const dada = dicho(dadas[i]);
          const bien = !!dada && (f === "escribe" ? escritoIgual(dada, h) : igual(dada, h));
          const tipica = bien || !dada ? undefined : Object.entries((v.errores ?? {}) as Record<string, string>).find(([k]) => igual(dada, k))?.[1];
          return { pregunta: espacio(i, hs.length), respondio: dada, esperado: h, valor: bien ? 1 : 0, ...(tipica ? { porque: tipica } : {}) };
        }),
      };
    }
    case "relaciona": {
      const dadas = lista(unica.pares) as number[];
      return {
        contexto: conConsigna,
        partes: (v.pares as [string, string][]).map(([x, y], i) => {
          const k = e.orden.derecha[dadas[i]];
          return { pregunta: x, respondio: dicho(v.pares[k ?? -1]?.[1]), esperado: y, valor: k === i ? 1 : 0 };
        }),
      };
    }
    case "clasifica": {
      const dadas = lista(unica.grupos) as number[];
      return {
        contexto: conConsigna,
        partes: e.orden.frases.map((i, k) => ({
          pregunta: v.frases[i].texto,
          respondio: dicho(v.grupos[dadas[k] ?? -1]),
          esperado: v.grupos[v.frases[i].grupo],
          valor: dadas[k] === v.frases[i].grupo ? 1 : 0,
          ...(v.frases[i].explica ? { porque: v.frases[i].explica } : {}),
        })),
      };
    }
    case "ordena":
    case "linea": {
      const l = listaDe(a, v);
      const perm = ordenDeLista(a, e);
      const dadas = lista(unica.orden) as number[];
      return {
        contexto: conConsigna,
        partes: [
          {
            pregunta: a.pieza === "linea" ? "Poner los hechos en su orden" : "Poner los pasos en su orden",
            respondio: dadas.length ? numerada(dadas.map((d) => l.textos[perm[d]] ?? "…")) : null,
            esperado: numerada(l.textos.map((t, i) => (l.fechas[i] ? `${t} (${l.fechas[i]})` : t))),
            valor: entera,
          },
        ],
      };
    }
    case "verdad":
      return {
        contexto: conConsigna,
        partes: (v.afirmaciones as { texto: string; verdad: boolean; explica: string }[]).map((x, p) => ({
          pregunta: x.texto,
          respondio: typeof de(p).verdad === "boolean" ? (de(p).verdad ? "Es verdad" : "Es un error") : null,
          esperado: x.verdad ? "Es verdad" : "Es un error",
          valor: valor(p),
          porque: x.explica,
        })),
      };
    case "error":
      return {
        contexto: conConsigna,
        partes: [
          {
            pregunta: "¿Qué frase tiene un error?",
            respondio: dicho(unica.elegida),
            esperado: v.frases[v.malo],
            valor: entera,
            porque: `Debía decir: ${v.correccion}`,
            opciones: e.orden.frases.map((i) => v.frases[i]),
          },
        ],
      };
    case "situacion": {
      const elegida = (v.opciones as { texto: string; bien?: boolean; explica: string }[]).find((o) => o.texto === unica.elegida);
      return {
        contexto: [v.caso],
        partes: [
          {
            pregunta: v.pregunta,
            respondio: dicho(unica.elegida),
            esperado: v.opciones.find((o: any) => o.bien).texto,
            valor: entera,
            ...(elegida && !elegida.bien ? { porque: elegida.explica } : {}),
            opciones: e.orden.opciones.map((i) => v.opciones[i].texto),
          },
        ],
      };
    }
    case "explica":
      return { contexto: [], partes: [escrita(v.clave, dicho(unica.texto), entera)] };
    case "mapa-ideas": {
      const dadas = lista(unica.relaciones) as number[];
      const banco = e.banco ?? [];
      const nombre = (id: string) => v.nodos.find((n: any) => n.id === id)?.texto ?? id;
      return {
        contexto: conConsigna,
        partes: (v.enlaces as { de: string; a: string; relacion: string }[]).map((x, i) => ({
          pregunta: `De ${entre(nombre(x.de))} a ${entre(nombre(x.a))}`,
          respondio: dicho(banco[dadas[i] ?? -1]),
          esperado: x.relacion,
          valor: banco[dadas[i] ?? -1] === x.relacion ? 1 : 0,
          opciones: banco,
        })),
      };
    }
    case "mapa":
      return {
        contexto: [],
        partes: e.orden.preguntas.map((i, p) => ({ pregunta: v.preguntas[i].texto, respondio: dicho(de(p).elegida), esperado: lugarPorId(v.preguntas[i].lugar)?.nombre ?? v.preguntas[i].lugar, valor: valor(p), porque: v.preguntas[i].explica })),
      };
    case "pasaje": {
      const { palabras, marcadas } = palabrasDePasaje(v.texto);
      const limpia = (w: string | undefined) => (w ?? "").replace(/^[«“"¿¡(]+|[.,;:!?»”")]+$/g, "");
      const juntas = (ks: number[]) => [...ks].sort((x, y) => x - y).map((k) => limpia(palabras[k])).filter(Boolean).join(", ");
      return {
        contexto: [`${v.ref}: ${palabras.join(" ")}`],
        partes: [{ pregunta: v.consigna, respondio: dicho(juntas(lista(unica.palabras) as number[])), esperado: juntas(marcadas), valor: entera }],
      };
    }
    case "escenario": {
      const ver = v as VersionEscenario;
      return {
        contexto: [ver.situacion],
        partes: e.puntajes.map((x, p) => {
          const r = de(p);
          const esc = ver.escenas.find((y) => y.id === r.escena);
          if (!esc) throw new Error("La escena ya no está.");
          const elegida = esc.opciones.find((o) => o.texto === r.elegida);
          return {
            pregunta: `${esc.narra} ${esc.pregunta}`,
            respondio: dicho(r.elegida),
            esperado: esc.opciones.find((o) => o.valor === 2)!.texto,
            valor: entre01(x),
            ...(elegida && elegida.valor < 2 ? { porque: elegida.explica } : {}),
            opciones: (e.orden[`esc:${esc.id}`] ?? []).map((i) => esc.opciones[i].texto),
          };
        }),
      };
    }
    case "caso": {
      const ver = v as VersionCaso;
      return {
        contexto: [ver.titulo, ...ver.relato],
        partes: ver.pasos.map((paso, p) => {
          const r = de(p);
          if (paso.tipo === "explica") return escrita(paso.clave, dicho(r.texto), valor(p));
          const perm = e.orden[`paso:${p}`] ?? [];
          const elegida = paso.opciones[perm[r.opcion] ?? -1];
          return {
            pregunta: paso.pregunta,
            respondio: elegida?.texto ?? null,
            esperado: paso.opciones.find((o) => o.bien)!.texto,
            valor: valor(p),
            ...(elegida && !elegida.bien ? { porque: elegida.explica } : {}),
            opciones: perm.map((i) => paso.opciones[i].texto),
          };
        }),
      };
    }
    default:
      return null;
  }
}

/** Lo que se eligió o escribió, tal como quedó guardado (cuando ya no se puede armar la actividad). */
function sueltas(filas: RespuestaGuardada[]): string | null {
  const partes = filas.flatMap((r) => {
    const x = (r.respuesta ?? {}) as Record<string, unknown>;
    return [x.elegida, x.texto, ...lista(x.huecos)].map(dicho).filter(Boolean) as string[];
  });
  return partes.length ? partes.join(" · ") : null;
}

/** La hoja de una práctica terminada: sus actividades en el orden en que las hizo. */
export function hojaDe(items: EstadoItem[], respuestas: RespuestaGuardada[], leccionDe: (id: string) => { n: number | null; titulo: string }): ActividadFinal[] {
  return items.map((e, n) => {
    const a = actividadPorId(e.leccion, e.actividad);
    const filas = respuestas.filter((r) => r.leccion === e.leccion && r.actividad === e.actividad);
    // (como al cerrar la práctica: lo que dejó a medias vale 0)
    const valor = e.terminada ? entre01(e.puntaje ?? 0) : 0;
    const f = a ? formatoDe(a, e) : null;
    const v: any = a?.versiones[e.version];
    const base = {
      n,
      leccion: { id: e.leccion, ...leccionDe(e.leccion) },
      forma: !a || !f ? "Actividad" : f === "normal" || (a.pieza === "linea" && f === "lista") ? NOMBRE_PIEZA[a.pieza] : NOMBRE_FORMATO[f],
      valor,
      explica: dicho(v?.explica) ?? "",
      apoyo: dicho(v?.apoyo) ?? "",
      ref: dicho(v?.ref),
    };
    const guardado = (aviso: ActividadFinal["aviso"], pregunta: string): ActividadFinal => ({
      ...base,
      contexto: [],
      partes: [{ k: 0, pregunta, respondio: sueltas(filas), esperado: "", valor, peso: 1 }],
      aviso,
    });
    if (!e.terminada) return guardado("sin-terminar", "La dejó sin terminar");
    let c: Cuerpo | null = null;
    try {
      c = a && v ? cuerpoDe(a, e, filas) : null;
    } catch {
      c = null;
    }
    if (!c || !c.partes.length) return guardado("cambio", "Lo que quedó guardado de esta actividad");
    const partes: ParteFinal[] = c.partes.map((p, k) => ({ ...p, k, peso: p.peso ?? 1 / c!.partes.length }));
    // si no suman lo que sacó, la actividad se publicó después con otro texto: no se puede decir en qué falló
    const suma = partes.reduce((s, p) => s + p.peso * p.valor, 0);
    if (Math.abs(suma - valor) > 0.006) return guardado("cambio", "Lo que quedó guardado de esta actividad");
    return { ...base, contexto: c.contexto.filter(Boolean), partes, aviso: null };
  });
}
