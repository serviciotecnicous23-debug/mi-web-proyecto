import {IconoCampus} from "./iconos-campus";
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {ArrowLeft, ArrowRight, Check, CircleHelp, Compass, Sparkles, X} from "lucide-react";
import {Actor, ELENCO, FotoActor, type IdActor} from "./actor";
import "./campus.css";

type Lugar = "academia" | "salon";
type Paso = {donde:string; actor:IdActor; titulo:string; texto:string};
const portada:Paso[]=[
  {donde:'[data-guia="inscribirse"]',actor:"bernabe",titulo:"Inscríbete aquí",texto:"Con este botón llenas tu ficha y recibes tu matrícula y tu carné. Es gratis."},
  {donde:'[data-guia="entrar"]',actor:"bernabe",titulo:"Entra para estudiar",texto:"Entra con tu cuenta o crea una. Así te inscribes y guardas tu avance."},
  {donde:'[data-guia="buscar"]',actor:"priscila",titulo:"Busca un tema",texto:"Escribe una palabra, por ejemplo «oración». Si dejas la búsqueda vacía, verás el catálogo completo."},
  {donde:'#plan > h2',actor:"aguila",titulo:"Explora los niveles",texto:"Abre un nivel para ver sus materias. Cada tarjeta te muestra el maestro y las lecciones que incluye."},
  {donde:'[data-guia="especialidades"]',actor:"debora",titulo:"Elige una especialidad",texto:"Puedes consultar las opciones desde ahora. Al terminar el segundo nivel podrás cursarlas."},
  {donde:'#metodo > h2',actor:"pablo",titulo:"Conoce la evaluación",texto:"Aquí tienes los pasos de estudio, las calificaciones y los requisitos para obtener tu certificado."},
];
function pasosSalon(maestro:IdActor,animal:IdActor):Paso[]{
 return [
  {donde:'[data-guia="continuar"],[data-guia="al-dia"]',actor:maestro,titulo:"Tu próximo paso",texto:"Este botón te lleva al siguiente paso de tu formación. El texto cambia según lo que te toque hacer."},
  {donde:'#salon-hoy',actor:animal,titulo:"Organiza tu día",texto:"En Para hoy se reúnen las prácticas, los repasos y las tareas pendientes. Pulsa una actividad para abrirla."},
  {donde:'#salon-materias',actor:"priscila",titulo:"Retoma tus materias",texto:"Consulta lo que llevas de cada materia. En Mis notas encontrarás tu expediente."},
  {donde:'#salon-camino-titulo',actor:"aguila",titulo:"Mira tu camino",texto:"Aquí puedes consultar los niveles de la Academia y ubicarte en tu formación."},
  {donde:'#salon-herramientas',actor:"abeja",titulo:"Ten tus recursos a mano",texto:"Desde aquí puedes practicar, abrir la Biblia o escribir en tu cuaderno. Repite esta guía cuando quieras."}
 ];
}
const memoria=(lugar:Lugar)=>"academia:visita:v1:"+lugar;
function visto(lugar:Lugar){try{return localStorage.getItem(memoria(lugar))==="1"}catch{return false}}

const VISTA="academia:visita";
/** Solo la invitación se recuerda. No se envía ninguna acción al perfil del alumno.
 *  La invitación se ve hasta que se abre o se omite; después queda «Repetir guía» con los enlaces del final (`enlace`). */
export function GuiaCampus({lugar,maestro="bernabe",animal="leon",enlace=false}:{lugar:Lugar;maestro?:IdActor;animal?:IdActor;enlace?:boolean}){
 const [mostrar,invitar]=useState(()=>!visto(lugar));
 const [pasos,abrir]=useState<Paso[]>([]);
 const boton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   const alVer=(e:Event)=>{if((e as CustomEvent<Lugar>).detail===lugar)invitar(false)};
   window.addEventListener(VISTA,alVer);
   return ()=>window.removeEventListener(VISTA,alVer);
 },[lugar]);
 function cerrar(){
   abrir([]);
   try{localStorage.setItem(memoria(lugar),"1")}catch{/* navegación privada */}
   window.dispatchEvent(new CustomEvent(VISTA,{detail:lugar}));
   requestAnimationFrame(()=>(boton.current??document.querySelector<HTMLElement>("[data-guia-foco]"))?.focus({preventScroll:true}));
 }
 function iniciar(){
   const lista=lugar==="academia"?portada:pasosSalon(maestro,animal);
   const disponibles=lista.filter(p=>document.querySelector(p.donde));
   if(lugar==="salon" && document.querySelector('[data-guia="al-dia"]')){
     disponibles[0]={...disponibles[0],titulo:"Estás al día",texto:"Cuando tengas una actividad pendiente, podrás retomarla desde aquí."};
   }
   abrir(disponibles);
 }
 const recorrido=pasos.length>0&&createPortal(<Recorrido pasos={pasos} salir={cerrar}/>,document.body);
 if(enlace)return <>
   <button type="button" ref={boton} onClick={iniciar} className="inline-flex items-center gap-1.5 hover:underline" data-testid={"repetir-guia-"+lugar}>
     <CircleHelp className="w-4 h-4"/> {mostrar?"Ver recorrido":"Repetir guía"}
   </button>{recorrido}
 </>;
 if(!mostrar&&!recorrido)return null;
 return <div className="campus-guia bienvenida" data-testid={"guia-"+lugar}>
   <FotoActor id={lugar==="academia"?"bernabe":animal} tam={46} pose="feliz"/>
   <div><strong>{lugar==="academia"?"¿Primera vez en la Academia?":"¿Te enseño tu salón?"}</strong>
     <p>{lugar==="academia"?"Te mostramos dónde empezar y cómo encontrar una materia.":"Descubre dónde continuar, practicar y consultar tus notas."}</p>
   </div>
   <button type="button" ref={boton} onClick={iniciar} className="campus-ayuda" data-testid="iniciar-guia"><Compass/>Ver recorrido</button>
   <button type="button" aria-label="Omitir invitación" className="campus-omitir" onClick={cerrar}><X/></button>
   {recorrido}
 </div>
}

function Recorrido({pasos,salir}:{pasos:Paso[];salir:()=>void}){
 const [n,ir]=useState(0);
 const modal=useRef<HTMLDialogElement>(null),foco=useRef<HTMLDivElement>(null);
 const paso=pasos[n],fin=n===pasos.length-1;
 useLayoutEffect(()=>{
   const dialogo=modal.current!,y=window.scrollY;
   dialogo.showModal();
   return ()=>{dialogo.close();window.scrollTo({top:y,behavior:"instant"})};
 },[]);
 useLayoutEffect(()=>{
   const objetivo=document.querySelector<HTMLElement>(paso.donde);
   if(!objetivo)return;
   const caja=modal.current!,marca=foco.current!;
   const posicion=()=>{
     const alto=innerHeight,ancho=innerWidth,h=caja.offsetHeight;
     const r=objetivo.getBoundingClientRect();
     const centro=Math.min(alto-h-46,Math.max(95,alto*.35));
     const ajuste=r.top+(r.height/2)-centro;
     if(Math.abs(ajuste)>1)window.scrollBy({top:ajuste,behavior:"instant"});
     const rect=objetivo.getBoundingClientRect();
     const x=Math.max(10,Math.min(ancho-caja.offsetWidth-10,rect.left+rect.width/2-caja.offsetWidth/2));
     const debajo=rect.bottom+22;
     const top=debajo+h<alto-8?debajo:rect.top>h+28?rect.top-h-20:alto-h-8;
     Object.assign(caja.style,{top:Math.max(6,top)+"px",left:x+"px"});
     Object.assign(marca.style,{left:rect.x-5+"px",top:rect.y-5+"px",width:rect.width+10+"px",height:rect.height+10+"px"});
   };
   posicion();
   const obs=new ResizeObserver(posicion);obs.observe(caja);obs.observe(objetivo);
   window.addEventListener("resize",posicion);
   const t=setTimeout(posicion,380);
   return ()=>{clearTimeout(t);obs.disconnect();window.removeEventListener("resize",posicion)};
 },[paso]);
 return <dialog className="campus-tour" ref={modal} onCancel={e=>{e.preventDefault();salir()}} aria-labelledby="guia-titulo" aria-describedby="guia-texto" onKeyDown={e=>{
   if(e.key==="ArrowLeft"&&n>0)ir(n-1);
   if(e.key==="ArrowRight"&&!fin)ir(n+1);
 }}>
   <div ref={foco} className="campus-foco" aria-hidden/>
   <div className="campus-ficha">
     <div className="campus-turno"><span>{ELENCO[paso.actor].nombre} · {n+1} de {pasos.length}</span><button onClick={salir} type="button">Omitir <X size={16}/></button></div>
     <div className="campus-explica" aria-live="polite" aria-atomic>
       <div key={paso.actor} className="campus-interprete"><Actor id={paso.actor} alto={105} ancho={99} estado={fin?"celebra":"explica"} principal sinSignos/></div>
       <div><h2 id="guia-titulo">{paso.titulo}</h2><p id="guia-texto">{paso.texto}</p></div>
     </div>
     <div className="campus-pasos">
       {n>0&&<button type="button" onClick={()=>ir(n-1)} aria-label="Anterior"><ArrowLeft size={18}/></button>}
       <div aria-hidden>{pasos.map((p,i)=><i key={p.donde} className={i<=n?"lleno":""}/>)}</div>
       <button type="button" className="campus-sig" data-testid="guia-avanzar" onClick={()=>fin?salir():ir(n+1)}>{fin?"Listo":"Siguiente"}{fin?<Check size={17}/>:<ArrowRight size={17}/>}</button>
     </div>
   </div>
 </dialog>;
}

export function PatioAcademia({entrada=false}:{entrada?:boolean}){
 const [compacto,ajustar]=useState(()=>typeof window!=="undefined" && window.innerWidth<760);
 useEffect(()=>{const media=matchMedia("(max-width:759px)");const f=()=>ajustar(media.matches);media.addEventListener("change",f);return()=>media.removeEventListener("change",f)},[]);
 const alto=entrada?180:compacto?160:354;
 return <div className="campus-patio">
   <span className="campus-maestro"><Actor id="bernabe" alto={alto} ancho={Math.round(alto*1.08)} estado="saluda" principal tocable etiqueta="Saludar a Bernabé" sinSignos/></span>
   <span className="campus-leon"><Actor id="leon" alto={Math.round(alto*.49)} estado="feliz" tocable etiqueta="Saludar al león" sinSignos/></span>
   <Sparkles aria-hidden className="campus-lucero"/>
 </div>
}
/** Los atajos a lo que sigue en el salón: van después de «Para hoy» y por eso no lo nombran. */
export function AtajosSalon(){
 return <nav aria-label="Secciones de mi salón" className="campus-atajos">
  {([["salon-materias","Materias","materias"],["salon-camino-titulo","Camino","camino"],["salon-herramientas","Herramientas","herramientas"],["salon-cuaderno","Mi cuaderno","cuaderno"]] as const).map(([id,titulo,tipo])=>
   <button key={id} type="button" onClick={()=>{
    const destino=document.getElementById(id);
    destino?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    destino?.focus({preventScroll:true});
   }}><IconoCampus tipo={tipo}/><span>{titulo}</span></button>)}
 </nav>
}
