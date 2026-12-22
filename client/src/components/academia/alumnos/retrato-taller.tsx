import {useState,useEffect,useRef,type ReactNode} from "react";
import {huellaAspecto,type Aspecto} from "@shared/academia-personaje";
import {IlustracionAlumno} from "./ilustracion";

const cache=new Map<string,string>();
let lienzo:HTMLCanvasElement|undefined;
let motor:ReturnType<typeof import("./estudio.js").estudio>|undefined;
let fila=Promise.resolve();
let descanso:ReturnType<typeof setTimeout>;
function liberar(){
 motor?.liberar();motor=undefined;lienzo=undefined;
}
/** `espera`: lo que se ve mientras se dibuja el retrato (en las fotos, la inicial del alumno). */
export function RetratoTaller({a,vista="cara",espera}:{a:Aspecto;vista?:string;espera?:ReactNode}){
 const key=huellaAspecto(a)+"/"+vista;
 const [url,actualizar]=useState(cache.get(key));
 const [fallo,marcarFallo]=useState(false);
 const ref=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  let fin=false;
  const render=()=>{
   if(cache.has(key)){actualizar(cache.get(key));return}
   fila=fila.then(async()=>{
    if(fin)return;
    if(cache.has(key)){actualizar(cache.get(key));return}
    const {estudio}=await import("./estudio.js");
    if(fin)return;
    if(!lienzo){lienzo=document.createElement("canvas");lienzo.width=lienzo.height=256}
    motor??=estudio(lienzo,true);
    motor.cambiar(a,vista);
    const src=lienzo.toDataURL("image/webp",.91);
    if(cache.size>=90)cache.delete(cache.keys().next().value!);
    cache.set(key,src);actualizar(src);
    clearTimeout(descanso);descanso=setTimeout(liberar,30000);
    await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
   }).catch(()=>{liberar();if(!fin)marcarFallo(true)});
  };
  marcarFallo(false);
  actualizar(cache.get(key));
  if(!window.IntersectionObserver){render();return ()=>{fin=true}}
  const obs=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){obs.disconnect();render()}},{rootMargin:"120px"});
  obs.observe(ref.current!);
  return ()=>{fin=true;obs.disconnect()};
 },[key]);
 return <span ref={ref} style={{display:"block",width:"100%",height:"100%"}}>
 {url?<img alt="" src={url} style={{width:"100%",height:"100%",objectFit:"contain"}}/>:fallo?<IlustracionAlumno aspecto={a} vista={vista==="cara"?"foto":"cuerpo"}/>:espera??<span className="miniatura-pendiente" aria-hidden/>}
 </span>;
}
