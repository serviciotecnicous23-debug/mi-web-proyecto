import { memo, useId } from "react";
import type { Aspecto } from "@shared/academia-personaje";
import { conRetratoAlumno, retratoAlumno } from "@shared/academia-retratos";
import { Adorno } from "./adornos";
import { FondoPelo, FrentePelo, Patillas } from "./cabello";
import { cortesDe } from "./cortes";
import { CuerpoH } from "./cuerpos-h";
import { CuerpoM } from "./cuerpos-m";
import { Rostro } from "./rostro";
import { tintasAlumno } from "./tintas";

type Vista = "cuerpo" | "cara" | "busto" | "medio" | "foto" | "muestra";
type Props = { aspecto: Aspecto; className?: string; vista?: Vista; etiqueta?: string };
const GIRO: Record<string,number> = {
  mateo: 7, noemi: -13, samuel: -8, sara: -12, elias: -5, ines: -10,
  david: -7, ruth: -9, andres: -8, miriam: -14, joel: -6, ester: -9,
};

function encuadre(vista:Vista, alto:boolean, y:number) {
  if(vista==="muestra")return [123,y-129,254,254];
  const margen=alto ? (vista==="foto"?46:34) : 0;
  if(vista==="foto" || vista==="cara") {
    const lado = (vista==="foto"?232:268)+margen;
    return [250-lado/2,y-(vista==="foto"?125:133)-margen,lado,lado];
  }
  if(vista==="busto")return [43,-margen,418,435+margen];
  if(vista==="medio")return [0,-margen,512,565+margen];
  return [0,-margen,512,1024+margen];
}

/** El cuerpo y el retrato comparten la misma geometría. Los adornos se insertan entre
 * los planos que los sujetan. Ni la identidad ni el encuadre dependen del color. */
export const IlustracionAlumno = memo(function IlustracionAlumno({aspecto,className,vista="cuerpo",etiqueta}:Props) {
  const recorte="sombrero"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
  const modelo=retratoAlumno(aspecto);
  if(!modelo) return null;
  const id=modelo.id;
  const a=aspecto.ilustracion ? aspecto : conRetratoAlumno(aspecto,modelo);
  const p=tintasAlumno(id,a);
  const cortes=cortesDe(id);
  const corte=(cortes[a.peinado??0]??cortes[0]).corte;
  const mujer=a.base==="m";
  const y=mujer?136:124;
  const cabeza="translate(256 "+y+") rotate("+GIRO[id]+")";
  const birrete=a.accesorio==="birrete";
  const vistaAlta=birrete || a.accesorio==="corona";
  const clip=birrete ? "url(#"+recorte+")" : undefined;
  const cuerpo={id,a,p};
  const pelo={h:p.pelo,corte,diadema:!["birrete","laurel","auriculares","corona"].includes(a.accesorio??"")};
  return <svg xmlns="http://www.w3.org/2000/svg" data-listo={id} data-corte={corte}
    viewBox={encuadre(vista,vistaAlta,y).join(" ")} preserveAspectRatio={vista==="foto"?"xMidYMid meet":"xMidYMax meet"}
    role={etiqueta?"img":undefined} aria-label={etiqueta} aria-hidden={!etiqueta}
    className={className} style={{display:"block",width:"100%",height:"100%"}}
    strokeLinecap="round" strokeLinejoin="round">
    {birrete && <defs><clipPath id={recorte}><path d="M-230 -63L-99 -80 -78 -85 -68 -64 54 -64 68 -87 230 -60V360H-230Z"/></clipPath></defs>}
    <g transform={cabeza} clipPath={clip}><FondoPelo {...pelo}/></g>
    {vista==="muestra" ? <g transform={"translate(256 "+y+")"}><path d="M-40 22H28V91L63 125H-81L-39 88Z" fill={p.piel.sombra}/><path d="M-42 88 Q-13 118 31 87L88 118V129H-93L-89 108Z" fill={p.ropa.base}/></g> : mujer ? <CuerpoM {...cuerpo}/> : <CuerpoH {...cuerpo}/>}
    <g transform={cabeza}>
      <Adorno id={id} a={a} capa="fondo"/>
      <Rostro {...cuerpo} id={a.rostro ?? id}/>
      <Adorno id={id} a={a} capa="sienes"/>
      <g clipPath={clip}><FrentePelo {...pelo}/></g>
      <Adorno id={id} a={a} capa="frente"/>
      <Patillas {...pelo}/>
      <Adorno id={id} a={a} capa="superior"/>
    </g>
  </svg>;
});
