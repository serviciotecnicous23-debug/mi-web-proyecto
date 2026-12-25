import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {ArrowLeft, ArrowRight, Check, CircleHelp, Compass, Sparkles, X} from "lucide-react";
import {Actor, ELENCO, FotoActor, type IdActor} from "./actor";
import "./campus.css";

type Lugar = "academia" | "salon";
type Paso = {donde:string; actor:IdActor; titulo:string; texto:string};
const portada:Paso[]=[
  {donde:'[data-guia="inscribirse"]',actor:"bernabe",titulo:"Inscríbete aquí",texto:"Con el botón dorado llenas tu ficha y recibes tu matrícula y tu carné. Es gratis."},
  {donde:'[data-guia="entrar"]',actor:"bernabe",titulo:"Inscríbete aquí",texto:"Primero creas tu cuenta y después llenas tu ficha. Es gratis. Si ya tienes cuenta, entra con ella."},
  {donde:'[data-guia="buscar"]',actor:"priscila",titulo:"Busca un tema",texto:"Escribe una palabra, por ejemplo «oración». Si dejas la búsqueda vacía, verás el catálogo completo."},
  {donde:'#plan > h2',actor:"aguila",titulo:"Mira lo que vas a estudiar",texto:"Aquí está cada nivel con sus materias. Toca «Ver qué trae» para leer lo que aprendes y sus lecciones."},
  {donde:'[data-guia="especialidades"]',actor:"debora",titulo:"Elige una especialidad",texto:"Míralas desde ahora. Al completar el Nivel 1 te inscribes en las que quieras."},
  {donde:'#metodo > h2',actor:"pablo",titulo:"Conoce la evaluación",texto:"Aquí tienes los pasos de estudio, las calificaciones y los requisitos para obtener tu certificado."},
];
// (22-dic) el recorrido del salón enseña a usarlo: dónde inscribirse, cómo abrir cada lección, dónde buscar y cómo volver
function pasosSalon(animal:IdActor):Paso[]{
 const paso=document.querySelector('[data-guia="continuar"]');
 const nuevo=!!paso?.matches('[data-paso="inscribirse"]');
 const primero:Paso=!paso
  ?{donde:'[data-guia="al-dia"]',actor:"bernabe",titulo:"Estás al día",texto:"Cuando tengas una actividad pendiente, podrás retomarla desde aquí."}
  :nuevo
   ?{donde:'[data-guia="continuar"]',actor:"bernabe",titulo:"Inscríbete aquí",texto:"Toca el botón dorado. Te inscribes en la materia y se abre tu primera lección."}
   :{donde:'[data-guia="continuar"]',actor:"bernabe",titulo:"Tu próximo paso",texto:"El botón dorado te lleva siempre a lo que te toca: una lección, una práctica o tu examen."};
 return [
  primero,
  nuevo
   ?{donde:'[data-testid="salon-lo-que-sigue"] [data-guia="lecciones"]',actor:"pablo",titulo:"Así ves cada lección",texto:"Aquí están las lecciones, en orden. Se abren al inscribirte, y puedes escucharlas o leerlas."}
   :{donde:'[data-testid="salon-lo-que-sigue"] [data-guia="pasos"]',actor:"pablo",titulo:"Los pasos para aprobar",texto:"Toca cualquiera y verás cómo vas. Si está cerrado, te dice qué falta y te lleva a hacerlo."},
  {donde:'#salon-materias',actor:"priscila",titulo:"Todas tus materias",texto:"Toca una materia y se abre ahí mismo, con lo que aprendes y sus lecciones. Con «Inscribirme» empiezas la que quieras."},
  {donde:'[data-testid="mis-materias"] [data-guia="buscar"]',actor:"aguila",titulo:"Busca un tema",texto:"Escribe una palabra, por ejemplo «oración», y verás las materias y las lecciones que hablan de eso."},
  {donde:'[data-guia="menu"]',actor:animal,titulo:"Muévete por la academia",texto:"Este menú te acompaña en cada página. «Mi salón» te trae aquí, y «Volver» te regresa a donde estabas."}
 ];
}
// (v3 en el salón: el 25-dic cambió lo que enseña, y se ofrece otra vez a quien ya había visto el anterior)
const memoria=(lugar:Lugar)=>`academia:visita:${lugar==="salon"?"v3":"v1"}:${lugar}`;
function visto(lugar:Lugar){try{return localStorage.getItem(memoria(lugar))==="1"}catch{return false}}

const VISTA="academia:visita";
/** Solo la invitación se recuerda. No se envía ninguna acción al perfil del alumno.
 *  La invitación se ve hasta que se abre o se omite; después queda «Repetir guía» con los enlaces del final (`enlace`).
 *  `sola`: a quien acaba de llegar el recorrido se le abre solo, una vez. */
export function GuiaCampus({lugar,animal="leon",enlace=false,sola=false}:{lugar:Lugar;animal?:IdActor;enlace?:boolean;sola?:boolean}){
 const [mostrar,invitar]=useState(()=>!visto(lugar));
 const [pasos,abrir]=useState<Paso[]>([]);
 const boton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   const alVer=(e:Event)=>{if((e as CustomEvent<Lugar>).detail===lugar)invitar(false)};
   window.addEventListener(VISTA,alVer);
   return ()=>window.removeEventListener(VISTA,alVer);
 },[lugar]);
 function recordar(){try{localStorage.setItem(memoria(lugar),"1")}catch{/* navegación privada */}}
 function cerrar(){
   abrir([]);
   recordar();
   window.dispatchEvent(new CustomEvent(VISTA,{detail:lugar}));
   requestAnimationFrame(()=>(boton.current??document.querySelector<HTMLElement>("[data-guia-foco]"))?.focus({preventScroll:true}));
 }
 function iniciar(){
   const lista=lugar==="academia"?portada:pasosSalon(animal);
   abrir(lista.filter(p=>document.querySelector(p.donde)));
 }
 const alLlegar=useRef(iniciar);
 // (se recuerda al abrirse: si se va a mitad, no se le abre solo otra vez)
 alLlegar.current=()=>{iniciar();recordar()};
 useEffect(()=>{
   if(!sola||enlace||visto(lugar))return;
   // (un momento para que vea su salón; si mientras tanto se abrió otra ventana, no se pone encima)
   const t=setTimeout(()=>{if(!visto(lugar)&&!document.querySelector('[role="dialog"],dialog[open]'))alLlegar.current()},1400);
   return ()=>clearTimeout(t);
 },[sola,enlace,lugar]);
 const recorrido=pasos.length>0&&createPortal(<Recorrido pasos={pasos} salir={cerrar}/>,document.body);
 if(enlace)return <>
   <button type="button" ref={boton} onClick={iniciar} className="inline-flex items-center gap-1.5 hover:underline" data-testid={"repetir-guia-"+lugar}>
     <CircleHelp className="w-4 h-4"/> {mostrar?"Ver recorrido":"Repetir guía"}
   </button>{recorrido}
 </>;
 if(!mostrar&&!recorrido)return null;
 return <div className="campus-guia bienvenida" data-testid={"guia-"+lugar}>
   <FotoActor id={lugar==="academia"?"bernabe":animal} tam={46} pose="feliz"/>
   <div><strong>{lugar==="academia"?"¿Primera vez en la Academia?":"¿Cómo funciona?"}</strong>
     <p>{lugar==="academia"?"Te mostramos dónde empezar y cómo encontrar una materia.":"Dónde inscribirte, cómo abrir cada lección, dónde buscar y cómo volver."}</p>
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
   // (en el teléfono las lecciones empiezan plegadas: se abren para que vea de qué le habla)
   objetivo.querySelector<HTMLButtonElement>('.campus-plegable[aria-expanded="false"]')?.click();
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
 const alto=entrada?180:compacto?108:354;
 return <div className="campus-patio">
   <span className="campus-maestro"><Actor id="bernabe" alto={alto} ancho={Math.round(alto*1.08)} estado="saluda" principal tocable etiqueta="Saludar a Bernabé" sinSignos/></span>
   <span className="campus-leon"><Actor id="leon" alto={Math.round(alto*.49)} estado="feliz" tocable etiqueta="Saludar al león" sinSignos/></span>
   <Sparkles aria-hidden className="campus-lucero"/>
 </div>
}
