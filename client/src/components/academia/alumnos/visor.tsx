import {useEffect,useRef,useState} from "react";
import type {Aspecto} from "@shared/academia-personaje";
import type {Encuadre} from "../personaje3d/motor";
import {IlustracionAlumno} from "./ilustracion";

export function Visor({aspecto,vista}:{aspecto:Aspecto;vista:Encuadre}){
  const lienzo=useRef<HTMLCanvasElement>(null);
  const [motor,poner]=useState<ReturnType<typeof import("./estudio.js").estudio>|null>(null);
  const [fallo,error]=useState(false);
  useEffect(()=>{
    const c=lienzo.current!;
    let fin=false,instancia:typeof motor=null;
    const perder=(ev:Event)=>{ev.preventDefault();error(true)};
    c.addEventListener("webglcontextlost",perder);
    import("./estudio.js").then(({estudio})=>{
      if(fin)return;
      instancia=estudio(c);poner(instancia);
    }).catch(()=>{if(!fin)error(true)});
    return ()=>{fin=true;c.removeEventListener("webglcontextlost",perder);instancia?.liberar()};
  },[]);
  useEffect(()=>{if(motor)motor.cambiar(aspecto,vista)},[motor,aspecto,vista]);
  if(fallo)return <IlustracionAlumno aspecto={aspecto} vista={vista==="cara"?"cara":vista==="busto"?"busto":"cuerpo"}/>;
  return <canvas ref={lienzo} tabIndex={0} aria-label="Personaje 3D. Arrastra o usa las flechas para girar"
    style={{width:"100%",height:"100%",display:"block",pointerEvents:"auto",cursor:"grab",touchAction:"pan-y"}}/>;
}
