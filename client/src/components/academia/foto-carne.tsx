// La foto del carné: el alumno elige una foto, la encuadra en el marco del carné (4:5: se arrastra para moverla y se
// acerca con la barra) y se guarda recortada a 600 × 750 (POST /api/upload/file en la carpeta «academia» y después
// POST /api/academia/foto). Se puede quitar para volver a la foto del perfil o a las iniciales.
import { useEffect, useRef, useState } from "react";
import { Camera, Check, ZoomIn, ZoomOut } from "lucide-react";
import { uploadFile } from "@/components/media/upload";
import { guardarFotoCarne } from "@/components/academia/api";
import "@/components/academia/salon/salon.css";
import "@/components/academia/carne/carne.css";

const ANCHO = 600;
const ALTO = 750;
const VISTA = 200;
const PROPORCION = ANCHO / ALTO;

type Encuadre = { zoom: number; cx: number; cy: number };

/** El mayor rectángulo 4:5 que cabe en la foto (con zoom 1). */
function base(b: ImageBitmap) {
  return b.width / b.height > PROPORCION ? { w: b.height * PROPORCION, h: b.height } : { w: b.width, h: b.width / PROPORCION };
}
function limitar(b: ImageBitmap, e: Encuadre): Encuadre {
  const { w, h } = base(b);
  const ww = w / e.zoom;
  const hh = h / e.zoom;
  return { zoom: e.zoom, cx: Math.min(b.width - ww / 2, Math.max(ww / 2, e.cx)), cy: Math.min(b.height - hh / 2, Math.max(hh / 2, e.cy)) };
}
function recorte(b: ImageBitmap, e: Encuadre) {
  const { w, h } = base(b);
  const sw = w / e.zoom;
  const sh = h / e.zoom;
  return { sx: e.cx - sw / 2, sy: e.cy - sh / 2, sw, sh };
}

export function FotoCarne({ foto, propia, iniciales, alGuardar }: { foto: string | null; propia: boolean; iniciales: string; alGuardar: () => void }) {
  const [img, setImg] = useState<ImageBitmap | null>(null);
  const [enc, setEnc] = useState<Encuadre | null>(null);
  const [ocupado, setOcupado] = useState<"" | "subiendo" | "guardando" | "quitando">("");
  const [error, setError] = useState<string | null>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const arrastre = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);

  useEffect(() => {
    if (!img || !enc || !lienzo.current) return;
    const c = lienzo.current;
    const r = recorte(img, enc);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, c.width, c.height);
  }, [img, enc]);

  const elegir = async (file?: File) => {
    setError(null);
    if (entrada.current) entrada.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Elige una foto (JPG, PNG o WEBP).");
      return;
    }
    try {
      const b = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (b.width < 240 || b.height < 240) {
        setError("La foto es muy pequeña: elige una más grande, de al menos 240 × 240.");
        return;
      }
      setImg(b);
      setEnc(limitar(b, { zoom: 1, cx: b.width / 2, cy: b.height * 0.42 }));
    } catch {
      setError("No se pudo abrir esa foto. Prueba con otra en JPG o PNG.");
    }
  };

  const cancelar = () => {
    img?.close?.();
    setImg(null);
    setEnc(null);
    setError(null);
  };

  const guardar = async () => {
    if (!img || !enc) return;
    setOcupado("subiendo");
    setError(null);
    try {
      const c = document.createElement("canvas");
      c.width = ANCHO;
      c.height = ALTO;
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      const r = recorte(img, enc);
      ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, ANCHO, ALTO);
      const blob: Blob | null = await new Promise((ok) => c.toBlob(ok, "image/webp", 0.9));
      if (!blob) throw new Error("No se pudo preparar la foto. Intenta de nuevo.");
      const tipo = blob.type || "image/webp";
      const subida = await uploadFile(new File([blob], tipo === "image/webp" ? "foto-carne.webp" : "foto-carne.png", { type: tipo }), { folder: "academia" });
      setOcupado("guardando");
      await guardarFotoCarne(subida.url);
      cancelar();
      alGuardar();
    } catch (e: any) {
      setError(e?.message || "No se pudo guardar la foto. Intenta de nuevo.");
    } finally {
      setOcupado("");
    }
  };

  const quitar = async () => {
    setOcupado("quitando");
    setError(null);
    try {
      await guardarFotoCarne(null);
      alGuardar();
    } catch (e: any) {
      setError(e?.message || "No se pudo quitar la foto.");
    } finally {
      setOcupado("");
    }
  };

  const tocar = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!enc) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    arrastre.current = { x: e.clientX, y: e.clientY, cx: enc.cx, cy: enc.cy };
  };
  const mover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const a = arrastre.current;
    if (!a || !img || !enc) return;
    const escala = base(img).w / enc.zoom / VISTA;
    setEnc(limitar(img, { zoom: enc.zoom, cx: a.cx - (e.clientX - a.x) * escala, cy: a.cy - (e.clientY - a.y) * escala }));
  };
  const soltar = () => {
    arrastre.current = null;
  };

  return (
    <section id="foto-del-carne" className="scroll-mt-24" data-testid="foto-carne" aria-labelledby="foto-carne-titulo">
      <div className="sa-titulo"><h2 id="foto-carne-titulo">La foto de tu carné</h2></div>
      <input ref={entrada} type="file" accept="image/*" className="hidden" onChange={(e) => elegir(e.target.files?.[0])} data-testid="foto-carne-archivo" />
      <div className="sa-tarjeta">
        {img && enc ? (
          <div className="cn-encuadre">
            <canvas
              ref={lienzo}
              width={VISTA * 2}
              height={(VISTA * 2) / PROPORCION}
              style={{ width: VISTA, height: VISTA / PROPORCION }}
              onPointerDown={tocar}
              onPointerMove={mover}
              onPointerUp={soltar}
              onPointerCancel={soltar}
              aria-label="Vista previa de la foto del carné: arrástrala para moverla"
              data-testid="foto-carne-encuadre"
            />
            <p>Arrastra la foto para centrar tu rostro y acércala con la barra.</p>
            <label>
              <ZoomOut aria-hidden />
              <input
                type="range" min={1} max={3} step={0.01} value={enc.zoom} aria-label="Acercar"
                onChange={(e) => setEnc(limitar(img, { ...enc, zoom: Number(e.target.value) }))}
                data-testid="foto-carne-zoom"
              />
              <ZoomIn aria-hidden />
            </label>
            <div className="cn-botones">
              <button type="button" className="sa-boton" onClick={guardar} disabled={!!ocupado} data-testid="foto-carne-guardar">
                <Check aria-hidden /> <span>{ocupado === "subiendo" ? "Subiendo…" : ocupado === "guardando" ? "Guardando…" : "Guardar esta foto"}</span>
              </button>
              <button type="button" className="sa-boton" data-tono="suave" onClick={() => entrada.current?.click()} disabled={!!ocupado}><span>Elegir otra</span></button>
              <button type="button" className="sa-boton" data-tono="suave" onClick={cancelar} disabled={!!ocupado}><span>Cancelar</span></button>
            </div>
          </div>
        ) : (
          <div className="cn-foto">
            <div className="cn-foto-marco">{foto ? <img src={foto} alt="" /> : <span>{iniciales}</span>}</div>
            <div className="flex-1 min-w-0">
              <strong data-testid="foto-carne-estado">{propia ? "Tienes tu foto en el carné." : foto ? "Tu carné usa la foto de tu perfil." : "Tu carné muestra tus iniciales."}</strong>
              <small>De frente, con buena luz y el rostro despejado. Solo se usa en tu carné.</small>
              <div className="cn-botones">
                <button type="button" className="sa-boton" data-tono={foto ? "suave" : undefined} onClick={() => entrada.current?.click()} disabled={!!ocupado} data-testid="foto-carne-elegir">
                  <Camera aria-hidden /> <span>{propia ? "Cambiar la foto" : "Poner mi foto"}</span>
                </button>
                {propia && (
                  <button type="button" className="sa-boton" data-tono="suave" onClick={quitar} disabled={!!ocupado} data-testid="foto-carne-quitar"><span>{ocupado === "quitando" ? "Quitando…" : "Quitar"}</span></button>
                )}
              </div>
            </div>
          </div>
        )}
        {error && <p className="cn-error" role="alert">{error}</p>}
      </div>
    </section>
  );
}
