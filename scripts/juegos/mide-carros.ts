// Mide «Los carros de Salomón» con el motor de verdad y pilotos con pulso de persona:
//   npx tsx scripts/juegos/mide-carros.ts [carreras]            tiempos, puestos y patinazos por pista y nivel
//   npx tsx scripts/juegos/mide-carros.ts capitulos [carreras]  cuántas veces se gana cada capítulo y sus estrellas
// Los pilotos también los usa la prueba (shared/arcade-nuevos.test.ts).
import { azarConSemilla, type NivelBot } from "../../shared/mesa";
import { CAMINOS_DE_ACCION } from "../../shared/arcade/caminos-accion";
import { CARROS, HUELLA, PISTAS, RETOS, circuito, dif, ideal, orden, perfil, segura, type EstadoCarros } from "../../shared/arcade/carros";

/**
 * Cómo maneja cada quien. `error`: segundos que se adelanta o se atrasa al soltar; `olvida`: en cuántas curvas suelta muy tarde;
 * `mira`: a qué parte de lo seguro apunta; `suelta` y `corre`: lo menos que dura cada toque; `piensa`: cada cuánto mira las huellas;
 * `dentro`, `esquiva` y `ve`: cuántas veces va por dentro, se quita de un charco y ve que alguien lo tapa.
 */
type Pulso = { error: number; olvida: number; mira: number; suelta: number; corre: number; piensa: number; dentro: number; esquiva: number; ve: number; arre: number };
export const PULSOS = {
  nuevo: { error: 0.13, olvida: 0.1, mira: 0.94, suelta: 0.24, corre: 0.3, piensa: 0.9, dentro: 0.3, esquiva: 0.6, ve: 0.7, arre: 2.5 },
  regular: { error: 0.075, olvida: 0.03, mira: 0.98, suelta: 0.15, corre: 0.22, piensa: 0.5, dentro: 0.6, esquiva: 0.85, ve: 0.9, arre: 1.2 },
  bueno: { error: 0.04, olvida: 0.006, mira: 1.02, suelta: 0.09, corre: 0.15, piensa: 0.3, dentro: 0.92, esquiva: 0.98, ve: 1, arre: 0.4 },
  siempre: { error: 0, olvida: 1, mira: 9, suelta: 0, corre: 9, piensa: 0.5, dentro: 0.6, esquiva: 0.85, ve: 0.9, arre: 1.2 },
} satisfies Record<string, Pulso>;
export type Quien = keyof typeof PULSOS;

/** Una mano que juega como `quien`: solo mira el estado y aprieta como se puede con un dedo. */
export function piloto(quien: Quien, semilla: number): (e: EstadoCarros) => number {
  const u = PULSOS[quien], az = azarConSemilla(semilla * 13 + 7), normal = () => (az() + az() + az() + az() - 2) * 1.73;
  let corre = true, va = 0, curva = -2, tau = 0, huella = 1, mira = 0, lleno = 0, dentro = 1;
  return (e) => {
    const c = e.carros[0], p = e.c, f = perfil(p, e.agarre, e.nivel.v), s = c.s - Math.floor(c.s / p.largo) * p.largo;
    // la curva que viene (o en la que ya está): qué tan a tiempo le va a salir
    const i = p.curvas.reduce((m, x, j) => (dif(p, s, x.s + x.largo) > 0 && dif(p, s, x.s + x.largo) < dif(p, s, p.curvas[m].s + p.curvas[m].largo) + (dif(p, s, p.curvas[m].s + p.curvas[m].largo) <= 0 ? p.largo : 0) ? j : m), 0);
    if (i !== curva) {
      curva = i;
      tau = normal() * u.error * (e.raya ? 1 : 1.35) - (az() < u.olvida ? 0.3 : 0);
      dentro = az() < u.dentro ? p.curvas[i].lado + 1 : Math.floor(az() * 3);
    }
    const seguro = segura(p, f, c.s + c.v * tau, c.d) * u.mira;
    va += 1 / 60;
    if (corre ? c.v > seguro && va > (tau < -0.2 ? u.corre : 0.05) : c.v < seguro * 0.97 && va > u.suelta) (corre = !corre), (va = 0);
    if (e.reto?.junto) {
      // al lado del carro, ni adelante ni atrás
      const o = e.carros[1], g = dif(p, c.s, o.s);
      if (corre && (g < -0.5 - normal() * u.error * 4 || c.v > seguro)) corre = false;
      else if (!corre && g > 0.4 && c.v < seguro) corre = true;
    }
    if (++mira >= u.piensa * 60) {
      mira = 0;
      const hay = (h: number, lejos: number) => e.carros.some((o, j) => j > 0 && Math.abs(o.d - (h - 1) * HUELLA) < 0.8 && dif(p, c.s, o.s) > -2.2 && dif(p, c.s, o.s) < lejos && (o.v < c.v + 0.4 || dif(p, c.s, o.s) < 2.3));
      const cosa = (h: number, t: string[], lejos: number) => e.cosas.some((q) => !q.ya && t.includes(q.t) && q.huella === h && dif(p, c.s, q.s) > 0 && dif(p, c.s, q.s) < lejos);
      const vale = [0, 1, 2].map((h) => -Math.abs(h - huella) * 0.3 + (h === dentro ? 1 : 0) + az() * 0.3 - (hay(h, 5) && az() < u.ve ? 3 : 0) - (cosa(h, ["charco", "bache"], 10) && az() < u.esquiva ? 3 : 0) + (cosa(h, ["cebada"], 9) && az() < u.esquiva && c.aliento < 0.95 ? 0.9 : 0) + (cosa(h, ["carta"], 16) ? 5 : 0));
      if (e.reto?.junto) vale.forEach((_, h) => (vale[h] = -Math.abs(Math.abs(h - e.carros[1].huella) - 1) * 4 - Math.abs(h - huella)));
      huella = vale.indexOf(Math.max(...vale));
    }
    lleno = c.aliento >= 1 ? lleno + 1 / 60 : 0;
    const arre = lleno > u.arre && segura(p, f, c.s + (quien === "bueno" ? 7 : 3), c.d) > e.nivel.v;
    return (corre ? 1 : 0) + huella * 2 + (arre ? 6 : 0);
  };
}
export function carrera(o: { semilla: number; nivel: NivelBot; opciones: Record<string, string> }, quien: Quien, cada?: (e: EstadoCarros) => void): EstadoCarros {
  const e = CARROS.empezar(o), mano = piloto(quien, o.semilla);
  while (e.fin === null && e.n < 60 * 60 * 6) {
    CARROS.cuadro(e, mano(e));
    cada?.(e);
    e.sucesos.length = 0;
  }
  return e;
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("mide-carros.ts")) {
  const caps = process.argv[2] === "capitulos", veces = Number(process.argv[caps ? 3 : 2] ?? 30), QUIEN = Object.keys(PULSOS) as Quien[], med = (l: number[]) => l.reduce((s, x) => s + x, 0) / (l.length || 1), seg = (ms: number) => `${Math.floor(ms / 60000)}:${((ms / 1000) % 60).toFixed(0).padStart(2, "0")}`;
  if (caps) {
    const cam = CAMINOS_DE_ACCION.carros;
    for (const [k, r] of RETOS.entries()) {
      const cap = cam.historia!.capitulos[k];
      console.log(`${k + 1}. ${cap.titulo} (${r.pista}, ${cap.nivel}) · ${cam.historia!.capitulos[k].metas.map((m) => m.join(" ")).join(" · ")}`);
      for (const q of QUIEN) {
        const l = Array.from({ length: veces }, (_, s) => carrera({ semilla: 90 + s * 11, nivel: cap.nivel, opciones: cap.opciones! }, q)), h = l.map((e) => CARROS.hechos(e)), gana = h.filter((x) => x.gano === 1);
        const meta = cap.metas.map(([m, n]) => gana.filter((x) => (cam.hechos[m].tipo === "menor" ? x[m] <= n : (x[m] ?? 0) >= n)).length);
        console.log(`   ${q.padEnd(8)} gana ${Math.round((gana.length / veces) * 100)}% · estrellas ${meta.map((x) => Math.round((x / veces) * 100) + "%").join(" ")} · ${seg(med(l.map((e) => e.ms)))} · patina ${med(h.map((x) => x.patinazos ?? 0)).toFixed(1)} · puntos ${Math.round(med(l.map((e) => e.puntos)))} · sacos ${med(l.map((e) => e.sacos)).toFixed(1)} · junto ${med(l.map((e) => e.junto / 60)).toFixed(0)} · cartas ${med(l.map((e) => e.cartas)).toFixed(1)} · ventaja ${med(gana.map((x) => x.ventaja ?? 0)).toFixed(1)} · cadena ${med(h.map((x) => x.cadena ?? 0)).toFixed(0)}`);
      }
    }
  } else
    for (const nivel of ["facil", "normal", "dificil"] as NivelBot[]) for (const id of Object.keys(PISTAS).flatMap((x) => [x, `${x}-r`])) {
      const c = circuito(id), e0 = CARROS.empezar({ semilla: 1, nivel, opciones: { pista: id } });
      console.log(`${id} ${nivel} · ${c.largo.toFixed(1)} de largo, ${c.curvas.length} curvas · sin errores ${ideal(e0).toFixed(1)} s`);
      for (const q of QUIEN) {
        const puestos = [0, 0, 0, 0], ms: number[] = [], pat: number[] = [], pts: number[] = [], h: Record<string, number>[] = [], riv: number[] = [], rpat: number[] = [], roces: number[] = [], tapado: number[] = [], cambios: number[] = [], brecha: number[] = [];
        for (let s = 0; s < veces; s++) {
          let pr = 0, ro = 0, ta = 0, ca = 0, antes = "", br = -1;
          const e = carrera({ semilla: 90 + s * 11, nivel, opciones: { pista: id } }, q, (x) => {
            for (const y of x.sucesos) (y.t === "patina" && y.k !== "0" && pr++), (y.t === "roza" && y.k === "0" && ro++), (y.t === "ultima" && (br = Math.min(...x.carros.slice(1).map((o) => Math.abs(o.s - x.carros[0].s)))));
            const yo = x.carros[0];
            if (x.fase === "corre" && x.carros.some((o, j) => j && Math.abs(o.d - yo.d) < 0.88 && dif(x.c, yo.s, o.s) > 0 && dif(x.c, yo.s, o.s) < 2.3)) ta++;
            const oo = orden(x).join("");
            if (x.fase === "corre" && x.f > 300 && oo !== antes) ca++;
            antes = oo;
          });
          puestos[e.puesto - 1]++;
          ms.push(e.ms), pat.push(e.cuenta.patinazos ?? 0), pts.push(e.puntos), h.push(CARROS.hechos(e)), rpat.push(pr), roces.push(ro), tapado.push(ta / 60), cambios.push(ca), brecha.push(br);
          riv.push(...e.carros.slice(1).map((o) => (o.s / e.ms) * 1000));
        }
        const m = (k: string) => med(h.map((x) => x[k] ?? 0));
        console.log(`   ${q.padEnd(8)} ${seg(med(ms))} (${(ideal(e0) * 1000 / med(ms)).toFixed(2)}) puestos ${puestos.map((x) => String(Math.round((x / veces) * 100)).padStart(3)).join(" ")} · patina ${med(pat).toFixed(1)}, rivales ${med(rpat).toFixed(1)} · puntos ${Math.round(med(pts))} · pasa ${m("adelantos").toFixed(1)} · arre ${m("arres").toFixed(1)} · finas ${m("finas").toFixed(0)}/${m("limpias").toFixed(0)} cadena ${m("cadena").toFixed(0)} · abrigo ${m("abrigo").toFixed(0)} · roces ${med(roces).toFixed(1)} tapado ${med(tapado).toFixed(1)} s · cambios ${med(cambios).toFixed(0)} · a ${med(brecha).toFixed(1)} en la última · rivales a ${med(riv).toFixed(2)}/s, tú ${med(ms.map((x) => (c.largo * 5000) / x)).toFixed(2)}`);
      }
    }
}
