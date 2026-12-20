import { useEffect, useRef, useState } from "react";
import type { Aspecto } from "@shared/academia-personaje";
import { retratoAlumno, type RetratoAlumno } from "@shared/academia-retratos";
import { pintarAccesorios } from "./accesorios";
import { personalizar } from "./materiales";
import { ZONAS } from "./zonas";

type Vista = "cuerpo" | "cara" | "busto" | "medio";
type Props = { aspecto: Aspecto; className?: string; vista?: Vista; etiqueta?: string };
const uniformes = new Set(["mision", "radio", "honor", "graduacion"]);
const imagenes = new Map<string, Promise<HTMLImageElement>>();
const laminas = new Map<string, HTMLCanvasElement>();

function cargar(url: string) {
  const previa = imagenes.get(url);
  if (previa) return previa;
  const img = new Image();
  const lista = new Promise<HTMLImageElement>((resolve, reject) => {
    img.onload = () => resolve(img);
    img.onerror = () => { imagenes.delete(url); reject(new Error("No se pudo abrir la lámina")); };
    img.src = url;
  });
  if (imagenes.size >= 10) imagenes.delete(imagenes.keys().next().value!);
  imagenes.set(url, lista);
  return lista;
}

function variante(a: Aspecto) {
  return uniformes.has(a.traje ?? "") ? (a.peinado ? "ambos" : "ropa") : a.peinado ? "pelo" : "";
}

function dibujar(canvas: HTMLCanvasElement, img: HTMLImageElement, modelo: RetratoAlumno, a: Aspecto, vista: Vista) {
  const id = modelo.id, z = ZONAS[id];
  const [izq,arriba,cx,lado] = z.recorte;
  const col = Math.floor(cx/512)*512;
  const varianteActual = variante(a);
  const uniforme = varianteActual === "ropa" || varianteActual === "ambos";
  // Registro de las láminas alternativas con respecto a la posición de los ojos.
  const ajuste = uniforme ? ({elias:26, ines:20, ester:23} as Record<string,number>)[id] ?? 0
    : a.peinado && (id==="mateo" || id==="noemi") ? 2 : 0;
  const desfaseCara = varianteActual === "ambos" ? (id==="sara" ? -15 : id==="david" ? -4 : 0) : 0;
  const llave = JSON.stringify([id,varianteActual,a.piel,a.colorPelo,a.ojos,a.cejas,a.traje,a.piernas,a.pies,vista==="cara"]);
  let lamina = laminas.get(llave);
  const origen=col-10;
  if (!lamina) {
    lamina = document.createElement("canvas");
    lamina.width = 544;
    lamina.height = vista==="cara" ? 330 : 1024;
    const ctx = lamina.getContext("2d",{willReadFrequently:true})!;
    const x = varianteActual ? col+ajuste-(id==="ines" && uniforme ? 24 : 0) : izq;
    ctx.drawImage(img, x-origen, varianteActual ? 0 : arriba);
    personalizar(ctx, origen, a, modelo, z, uniforme, desfaseCara);
    if (laminas.size>=8) laminas.delete(laminas.keys().next().value!);
    laminas.set(llave,lamina);
  }
  const alto = a.accesorio==="corona" || a.accesorio==="birrete";
  const margen = alto ? 48 : 12;
  const cara = vista==="cara";
  const ancho = cara ? lado+margen : vista==="busto" ? 390 : 512;
  canvas.width = ancho;
  canvas.height = cara ? ancho : (vista==="busto" ? 442 : vista==="medio" ? 570 : 1024) + margen;
  const ctx = canvas.getContext("2d")!;
  const centro = cara ? cx+desfaseCara : vista==="busto" ? cx : col+256;
  ctx.translate(Math.round(ancho/2-centro), margen-(cara ? arriba : 0));
  ctx.drawImage(lamina,origen,0);
  ctx.translate(izq+desfaseCara,arriba);
  pintarAccesorios(ctx,id,a);
}

/** El editor y la Academia usan el mismo dibujo. En listas solo se cargan
 * los retratos cercanos. Un archivo lento no puede sustituir una elección posterior. */
export function IlustracionAlumno({ aspecto, className, vista="cuerpo", etiqueta }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallo, error] = useState("");
  const modelo = retratoAlumno(aspecto);
  const varianteActual = variante(aspecto);
  const base = "/personajes/alumno/v3/"+modelo?.id;
  const url = varianteActual ? "/personajes/alumno/v4/"+modelo?.id+"-"+varianteActual+".webp" : base+".webp";
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !modelo) return;
    let activo=true;
    delete canvas.dataset.listo;
    const iniciar = () => {
      cargar(url).then(img => {
        if (!activo) return;
        dibujar(canvas,img,modelo,aspecto,vista);
        canvas.dataset.listo=modelo.id;
        error("");
      }).catch(() => { if (activo) error(url); });
    };
    let observador: IntersectionObserver | undefined;
    if (!etiqueta && vista==="cara" && typeof IntersectionObserver!=="undefined") {
      observador = new IntersectionObserver(entries => {
        if(entries.some(e=>e.isIntersecting)) { observador?.disconnect(); iniciar(); }
      },{rootMargin:"200px"});
      observador.observe(canvas);
    } else iniciar();
    return () => { activo=false; observador?.disconnect(); };
  },[modelo,aspecto,vista,url,etiqueta]);

  if (!modelo) return null;
  const style = { width:"100%", height:"100%", display:"block", objectFit:"contain" as const };
  return <>
    <canvas ref={ref} role={etiqueta ? "img" : undefined} aria-label={etiqueta} aria-hidden={!etiqueta}
      className={className} style={{...style,display:fallo===url ? "none" : "block"}} />
    {fallo===url && <img src={base+(vista==="cara" ? "-cara.webp" : ".webp")} style={style} alt={etiqueta??""} />}
  </>;
}
