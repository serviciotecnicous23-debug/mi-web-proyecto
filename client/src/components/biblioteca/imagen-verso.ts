// Un versículo como imagen (1080×1350, la medida de las historias y los estados) para compartirlo. Se dibuja en el aparato.
const W = 1080;
const H = 1350;
const M = 104;

/** El texto en renglones que caben, con la letra más grande que entre en el alto. */
function acomodar(c: CanvasRenderingContext2D, texto: string, alto: number): { talla: number; renglones: string[] } {
  for (let talla = 78; ; talla -= 3) {
    c.font = `600 ${talla}px Fraunces, Georgia, serif`;
    const renglones: string[] = [];
    let r = "";
    for (const p of texto.split(/\s+/)) {
      const n = r ? `${r} ${p}` : p;
      if (r && c.measureText(n).width > W - 2 * M) { renglones.push(r); r = p; } else r = n;
    }
    if (r) renglones.push(r);
    if (renglones.length * talla * 1.32 <= alto || talla <= 27) return { talla, renglones };
  }
}

async function dibujar(texto: string, cita: string): Promise<Blob> {
  await document.fonts?.load('600 60px "Fraunces"').catch(() => undefined);
  const lienzo = document.createElement("canvas");
  lienzo.width = W;
  lienzo.height = H;
  const c = lienzo.getContext("2d")!;
  const fondo = c.createLinearGradient(0, 0, W, H);
  fondo.addColorStop(0, "#2a0f3f");
  fondo.addColorStop(0.55, "#7a2a0a");
  fondo.addColorStop(1, "#e06a16");
  c.fillStyle = fondo;
  c.fillRect(0, 0, W, H);
  const luz = c.createRadialGradient(W * 0.86, H * 0.92, 30, W * 0.86, H * 0.92, 820);
  luz.addColorStop(0, "#ffd58a99");
  luz.addColorStop(1, "#ffd58a00");
  c.fillStyle = luz;
  c.fillRect(0, 0, W, H);

  c.fillStyle = "#fff";
  c.textBaseline = "alphabetic";
  const { talla, renglones } = acomodar(c, `«${texto}»`, H - 470);
  const paso = talla * 1.32;
  let y = (H - 150 - renglones.length * paso) / 2 + talla;
  c.font = `600 ${talla}px Fraunces, Georgia, serif`;
  for (const r of renglones) { c.fillText(r, M, y); y += paso; }
  c.fillStyle = "#ffd9a0";
  c.font = '700 40px Archivo, "DM Sans", system-ui, sans-serif';
  c.fillText(cita, M, y + 34);
  c.fillStyle = "#ffffffcc";
  c.font = '600 30px Archivo, "DM Sans", system-ui, sans-serif';
  c.fillText("Avivando el Fuego", M, H - 84);
  return new Promise((si, no) => lienzo.toBlob((b) => (b ? si(b) : no(new Error("sin imagen"))), "image/png"));
}

/** La comparte con lo que tenga el teléfono; si no puede, la guarda. */
export async function compartirImagen(texto: string, cita: string): Promise<"compartida" | "guardada"> {
  const archivo = new File([await dibujar(texto, cita)], `${cita.replace(/[^\p{L}\p{N}]+/gu, "-")}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [archivo] })) {
    await navigator.share({ files: [archivo] });
    return "compartida";
  }
  const url = URL.createObjectURL(archivo);
  const a = document.createElement("a");
  a.href = url;
  a.download = archivo.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 20_000);
  return "guardada";
}
