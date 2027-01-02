/** El final de la memoria: las parejas que juntó cada quien caen en cascada desde su letrero, rebotan y se van. Un toque la corta. */
import { useEffect, useRef } from "react";
import { memoriaSonido } from "./memoria-sonido";

export type CartaCae = { imagen: CanvasImageSource; x: number; y: number; gana: boolean };
const DURA = 3500;

export function Cascada({ cartas, alFin }: { cartas: () => CartaCae[]; alFin: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fin = useRef(alFin);
  fin.current = alFin;
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d")!, dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    c.scale(dpr, dpr);
    const w = Math.min(86, Math.max(48, Math.min(W, H) * 0.19)), h = (w * 4) / 3, piso = H - h / 2 - 6;
    // siempre igual para las mismas cartas: los dos teléfonos ven la misma cascada
    const az = (i: number, k: number) => (i * 0.618034 + k * 0.381966) % 1;
    const todas = cartas().map((q, i, l) => ({ ...q, sale: (i * 1500) / l.length, vx: (i % 2 ? 1 : -1) * (50 + 190 * az(i, 1)), vy: -(60 + 300 * az(i, 2)), botes: 0, giro: 0 }));
    let antes = performance.now(), t = 0, id = 0, sono = -1e3;
    const paso = (ya: number) => {
      const dt = Math.min(40, Math.max(0, ya - antes));
      antes = ya;
      t += dt;
      c.clearRect(0, 0, W, H);
      let quedan = false;
      for (const q of todas) {
        if (t < q.sale) {
          quedan = true;
          continue;
        }
        const s = dt / 1000;
        q.vy += 1700 * s;
        q.x += q.vx * s;
        q.y += q.vy * s;
        q.giro += q.vx * s * 0.006;
        // dos rebotes y a la tercera se va por abajo (o antes, si se le acaba el tiempo)
        if (q.y > piso && q.vy > 0 && q.botes < 2 && t < DURA - 1100) {
          q.y = piso;
          q.vy *= -0.58;
          if (t - sono > 55) memoriaSonido.rebota(Math.min(1, t / DURA)), (sono = t);
          q.botes++;
        }
        if (q.y > H + h || q.x < -w || q.x > W + w) continue;
        quedan = true;
        c.save();
        c.translate(q.x, q.y);
        c.rotate(q.giro);
        c.shadowColor = q.gana ? "#ffcf5c" : "rgba(0,0,0,.55)";
        c.shadowBlur = (q.gana ? 18 : 9) * dpr;
        c.beginPath();
        if (c.roundRect) c.roundRect(-w / 2, -h / 2, w, h, w * 0.08);
        else c.rect(-w / 2, -h / 2, w, h);
        c.fillStyle = "#f6ecd4";
        c.fill();
        c.shadowBlur = 0;
        c.clip();
        c.drawImage(q.imagen, -w / 2, -h / 2, w, h);
        c.restore();
      }
      if (!quedan || t >= DURA) return fin.current();
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={ref} className="mem-cascada" aria-hidden="true" onPointerUp={() => fin.current()} data-testid="memoria-cascada" />;
}
