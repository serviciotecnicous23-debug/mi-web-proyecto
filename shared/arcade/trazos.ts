/** Los contornos con esquinas redondas: los usan el minigolf y las carreras. */
import { entre } from "./base";

export type P = readonly [number, number];
/** x, z y qué tan redonda es la esquina. */
export type Esquina = readonly [number, number, number?];

/** Un contorno con sus esquinas redondas, en tramos rectos y cortos. Solo con raíces, para que salga igual en todas partes. */
export function redondea(e: readonly Esquina[], paso = 0.32): P[] {
  const o: P[] = [], n = e.length;
  for (let i = 0; i < n; i++) {
    const [x, z, r = 0] = e[i], a = e[(i + n - 1) % n], b = e[(i + 1) % n];
    if (!r) {
      o.push([x, z]);
      continue;
    }
    let ux = a[0] - x, uz = a[1] - z, vx = b[0] - x, vz = b[1] - z;
    const lu = Math.sqrt(ux * ux + uz * uz), lv = Math.sqrt(vx * vx + vz * vz);
    ux /= lu; uz /= lu; vx /= lv; vz /= lv;
    const c = ux * vx + uz * vz, cot = Math.sqrt((1 + c) / (1 - c)), lado = Math.min(r * cot, lu * 0.499, lv * 0.499), radio = lado / cot;
    const sx = ux + vx, sz = uz + vz, ls = Math.sqrt(sx * sx + sz * sz), h = radio / Math.sqrt((1 - c) / 2);
    const cx = x + (sx / ls) * h, cz = z + (sz / ls) * h, ax = x + ux * lado - cx, az = z + uz * lado - cz, bx = x + vx * lado - cx, bz = z + vz * lado - cz;
    const cuerda = Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz)), m = entre(Math.floor((cuerda * 1.15) / paso) + 1, 2, 16);
    for (let k = 0; k <= m; k++) {
      const t = k / m, dx = ax + (bx - ax) * t, dz = az + (bz - az) * t, l = Math.sqrt(dx * dx + dz * dz);
      o.push([cx + (dx / l) * radio, cz + (dz / l) * radio]);
    }
  }
  return o;
}
export function dentro(p: readonly P[], x: number, z: number): boolean {
  let si = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[i], [bx, bz] = p[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) si = !si;
  }
  return si;
}
