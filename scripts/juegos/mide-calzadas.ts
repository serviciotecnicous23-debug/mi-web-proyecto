// Juega solo miles de partidas de «Restaurador de calzadas» con las reglas de verdad, para ver si están parejas (docs/calzadas.md):
//   npx tsx scripts/juegos/mide-calzadas.ts <tabla> [partidas] [nivel] [cosechas: 5 o 3]
// Las tablas: puestos (¿gana más quien empieza?), niveles, maneras (¿hay una que siempre gana?), pueblos (cuántos se unen con
// Jerusalén, cuándo y quién), encargos e historia (los cinco capítulos). Cada una termina en cerca de un minuto.
import { azarConSemilla, esNivelBot, opcionesElegidas, type NivelBot } from "../../shared/mesa";
import { cumple } from "../../shared/mesa/avance";
import { CALZADAS, CUENTA, ENCARGOS, puntosDe, type EstadoCalzadas } from "../../shared/mesa/calzadas";
import { NIVELES, cuentas, piensa, type Nivel } from "../../shared/mesa/calzadas-bot";
import { mapaPara, REGIONES } from "../../shared/mesa/calzadas-mapa";
import { CAMINOS } from "../../shared/mesa/caminos";
import { rejuega } from "../../shared/mesa/hechos";
import { azarDeJugada } from "../../shared/mesa/repetir";

const [tabla, cuantas, niv, cos] = process.argv.slice(2), nivel: NivelBot = esNivelBot(niv) ? niv : "normal", cosechas = cos === "3" ? "3" : "5";
const pct = (v: number, de: number) => `${Math.round((100 * v) / de)} %`, num = (v: number) => v.toFixed(1).replace(".", ",");
const PARTIDAS = (n: number) => Number(cuantas) || n;

/** Una partida entera; `quien[a]` es cómo piensa cada persona. `mira` ve la mesa de antes y la de después de cada jugada. */
function juega(quien: Nivel[], semilla: number, mira?: (e: EstadoCalzadas, f: EstadoCalzadas) => void): EstadoCalzadas {
  const azar = azarConSemilla(semilla);
  let e = CALZADAS.estadoInicial(quien.map((_, n) => ({ n, nombre: `J${n}`, bot: null })), azar, { cosechas });
  while (!e.fin) {
    const a = CALZADAS.turnoDe(e)!, j = piensa(e, quien[a], azar), f = CALZADAS.aplicar(e, a, j, azar);
    if (f === e) throw new Error(`no vale ${j}: ${CALZADAS.porQueNo!(e, a, j)}`);
    mira?.(e, f);
    e = f;
  }
  return e;
}
/** Lo que le toca a cada quien de una victoria: entera, o una parte si empataron. */
const parte = (e: EstadoCalzadas, a: number) => {
  const g = CALZADAS.terminado(e)!.ganadores;
  return g.includes(a) ? 1 / g.length : 0;
};

const TABLAS: Record<string, () => void> = {
  puestos() {
    for (const n of [2, 3, 4]) {
      const N = PARTIDAS(1200), gana = Array(n).fill(0), cuenta = CUENTA.map(() => 0), mejor = CUENTA.map(() => 0), etapas: number[] = [];
      let jugadas = 0, dif = 0, cerca = 0, lluvias = 0, puntos = 0, mesas = 0, tope = 0;
      for (let s = 1; s <= N; s++) {
        let primero = -1;
        const e = juega(Array(n).fill(NIVELES[nivel]), s * 7919, (x, f) => {
          if (primero < 0) primero = x.orden[0];
          jugadas++;
          mesas += cuentas.mesas;
          tope = Math.max(tope, cuentas.mesas);
          lluvias += f.eventos.filter((y) => y.n > x.ev && ((y.t === "cosecha" && y.llueve) || (y.t === "fiesta" && y.entera))).length;
        });
        const p = e.orden.map((_, a) => puntosDe(e, a)), o = [...p].sort((a, b) => b - a);
        for (let k = 0; k < n; k++) gana[k] += parte(e, (primero + k) % n);
        dif += o[0] - o[1];
        cerca += +(o[0] - o[1] <= 5);
        etapas[e.etapa] = (etapas[e.etapa] ?? 0) + 1;
        puntos += o.reduce((a, b) => a + b, 0) / n;
        const g = CALZADAS.terminado(e)!.ganadores[0];
        e.cuenta.forEach((c, a) => c.forEach((v, i) => ((cuenta[i] += v / n), a === g && (mejor[i] += v))));
      }
      console.log(`${n} personas (${nivel}, ${cosechas} cosechas, ${N} partidas): ganan ${gana.map((v) => pct(v, N)).join(" · ")} | ${num(jugadas / N / n)} jugadas por persona | del 1.º al 2.º ${num(dif / N)} | a 5 o menos ${pct(cerca, N)} | lluvias ${num(lluvias / N)} | ${num(puntos / N)} puntos`);
      console.log(`   etapas hechas: ${etapas.map((v, k) => `${k}: ${pct(v ?? 0, N)}`).join("  ")} | mesas que imagina: ${Math.round(mesas / jugadas)}, la que más ${tope}`);
      console.log(`   de dónde salen: ${CUENTA.map((c, i) => `${c} ${num(cuenta[i] / N)} (${num(mejor[i] / N)})`).join(" · ")}  (entre paréntesis, quien gana)`);
    }
  },
  niveles() {
    const N = PARTIDAS(600);
    for (const [x, y] of [["normal", "facil"], ["dificil", "normal"], ["dificil", "facil"]] as [NivelBot, NivelBot][])
      for (const n of [2, 4]) {
        let g = 0;
        for (let s = 1; s <= N; s++) g += parte(juega(Array.from({ length: n }, (_, a) => NIVELES[a === s % n ? x : y]), s * 104729), s % n);
        console.log(`${x} contra ${n - 1} ${y}: gana ${pct(g, N)} (lo parejo, ${pct(1, n)})`);
      }
  },
  maneras() {
    const de = (...k: string[]) => (v: number) => (j: string) => (k.includes(j[0]) ? v : 0);
    const M: Record<string, NonNullable<Nivel["gusto"]>> = {
      "como los demás": () => 0, "explora de más": de("x")(3), "calzadas de más": de("c")(3), "calzadas a lo loco": (j) => (j[0] === "c" ? 40 + 20 * Math.random() : 0), "casas de más": de("k")(3), "aldeas de más": de("a")(3), "ayuda de más": de("o")(3),
      "solo la primera ayuda": (j, e) => (j[0] === "o" && e.ayudo[e.orden[e.van]] ? -99 : 0), "nunca ayuda": de("o")(-99), "sin calzadas": de("c")(-99), "sin aldeas": de("a")(-99), "sin explorar": de("x")(-99),
    };
    const N = PARTIDAS(400);
    for (const n of [2, 3, 4]) {
      const r = Object.entries(M).map(([k, gusto]) => {
        let g = 0;
        for (let s = 1; s <= N; s++) g += parte(juega(Array.from({ length: n }, (_, a) => (a === s % n ? { ...NIVELES[nivel], gusto } : NIVELES[nivel])), s * 15485863), s % n);
        return `${k} ${pct(g, N)}`;
      });
      console.log(`${n} personas, ${nivel} (lo parejo, ${pct(1, n)}): ${r.join(" · ")}`);
    }
  },
  pueblos() {
    for (const n of [2, 3, 4]) {
      const N = PARTIDAS(1200), M = mapaPara(n), cuantos = [0, 0, 0, 0, 0, 0], gente = Array(n + 1).fill(0), cuando = Array(Number(cosechas)).fill(0), cual = REGIONES.map(() => 0);
      let largo = 0, dan = 0, solos = 0, ajenos = 0;
      for (let s = 1; s <= N; s++) {
        const unen: number[] = [];
        juega(Array(n).fill(NIVELES[nivel]), s * 7919, (x, f) => {
          for (const y of f.eventos) if (y.n > x.ev && y.t === "pueblo") {
            unen.push(y.a), cual[y.r]++, cuando[x.cosecha - 1]++, (largo += y.l.length);
            const duenos = y.l.slice(0, -1).map((h) => f.via[h]);
            dan += new Set([y.a, ...duenos]).size, (solos += +duenos.every((q) => q === y.a)), (ajenos += +!duenos.includes(y.a));
          }
        });
        cuantos[unen.length]++, gente[new Set(unen).size]++;
      }
      const u = cuando.reduce((a, b) => a + b, 0);
      console.log(`${n} personas (${nivel}, ${cosechas} cosechas, ${N} partidas): se unen ${num(u / N)} por partida (${cuantos.map((v, k) => `${k}: ${pct(v, N)}`).join("  ")}) | los unen ${gente.map((v, k) => `${k}: ${pct(v, N)}`).slice(1).join("  ")} personas distintas`);
      console.log(`   el camino tiene ${num(largo / u)} calzadas, de ${num(dan / u)} personas; todo de quien lo une ${pct(solos, u)}, nada suyo antes ${pct(ajenos, u)} | en la cosecha ${cuando.map((v, k) => `${k + 1}: ${num(v / N)}`).join("  ")} | ${REGIONES.map((r, i) => `${r.nombre} ${pct(cual[i], N)}`).join(" · ")} (en ${M.pueblos.join(", ")})`);
    }
  },
  encargos() {
    for (const n of [2, 3, 4]) {
      const N = PARTIDAS(1500), sale: Record<string, number> = {}, uno: Record<string, number> = {}, todos: Record<string, number> = {};
      for (let s = 1; s <= N; s++) {
        const e = juega(Array(n).fill(NIVELES[nivel]), s * 32452843);
        e.encargos.forEach((id, i) => {
          sale[id] = (sale[id] ?? 0) + 1;
          uno[id] = (uno[id] ?? 0) + +(e.cumplidos[i].length > 0);
          todos[id] = (todos[id] ?? 0) + e.cumplidos[i].length / n;
        });
      }
      console.log(`${n} personas (${nivel}), lo cumple alguien y qué parte de la mesa: ${Object.keys(ENCARGOS).map((id) => `${id} ${pct(uno[id], sale[id])} y ${pct(todos[id], sale[id])}`).join(" · ")}`);
    }
  },
  historia() {
    const N = PARTIDAS(400), mitad = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1];
    for (const [i, c] of CAMINOS.calzadas.historia!.capitulos.entries())
      for (const yo of ["facil", "normal"] as const) {
        const n = 1 + (c.rivales ?? 1), opciones = c.opciones ?? {}, hizo: number[][] = [[], []], si = [0, 0];
        let gana = 0, todo = 0;
        for (let s = 1; s <= N; s++) {
          const semilla = (s * 49979687) >>> 0, azar = azarConSemilla(s), jugadas: [number, string][] = [];
          let e = CALZADAS.estadoInicial(Array.from({ length: n }, (_, k) => ({ n: k, nombre: `J${k}`, bot: null })), azarDeJugada(semilla, 0), opcionesElegidas(CALZADAS, opciones));
          while (!e.fin) {
            const a = CALZADAS.turnoDe(e)!, j = piensa(e, NIVELES[a ? c.nivel : yo], azar);
            e = CALZADAS.aplicar(e, a, j, azarDeJugada(semilla, jugadas.push([a, j])));
          }
          // se cuenta como lo cuenta el servidor
          const { h } = rejuega("calzadas", { nivel: c.nivel, semilla, sillas: n, opciones, jugadas })!, ok = c.metas.map((m) => cumple(CAMINOS.calzadas, m, h[m[0]]));
          gana += +(h.gano === 1);
          ok.forEach((x, k) => ((si[k] += +x), hizo[k].push(h[c.metas[k][0]] ?? 0)));
          todo += +(h.gano === 1 && ok.every(Boolean));
        }
        console.log(`${i + 1}. ${c.titulo}, ${n - 1} ${c.nivel}, jugando ${yo}: gana ${pct(gana, N)} | ${c.metas.map(([k, v], m) => `${k} ${v}: ${pct(si[m], N)} (lo común, ${mitad(hizo[m])})`).join(" | ")} | las tres ${pct(todo, N)}`);
      }
  },
};
if (!TABLAS[tabla]) console.log(`Tablas: ${Object.keys(TABLAS).join(", ")}`);
TABLAS[tabla]?.();
