import {aspectoInicial,COLORES_PELO_3D,COLORES_OJOS_3D,PIELES_3D,type Aspecto} from "@shared/academia-personaje";
import {RETRATOS_ALUMNO} from "@shared/academia-retratos";
import {Check} from "lucide-react";

export function Personalizar({a,cambiar,rasgos=false}:{a:Aspecto;cambiar:(p:Partial<Aspecto>)=>void;rasgos?:boolean}){
 const caras=RETRATOS_ALUMNO.filter(r=>r.base===a.base);
 const n=Math.max(0,caras.findIndex(r=>r.id===(a.rostro??a.ilustracion)));
 const b=a.base;
 const grupo=(titulo:string,nombres:string[],actual:number,accion:(i:number)=>void,iconos?:string[],colores?:string[])=>
 <div role="group" aria-label={titulo}><h3>{titulo}<span>{nombres[actual]}</span></h3>
 <div className={colores?"ed-colores":"taller-cartas"} style={colores?{}:{gridTemplateColumns:"repeat("+nombres.length+",minmax(0,1fr))"}}>
 {nombres.map((nombre,i)=><button key={nombre} type="button" aria-label={nombre} title={nombre} aria-pressed={i===actual} onClick={()=>accion(i)}>
 {colores?<span style={{backgroundColor:colores[i]}}/>:iconos?<img alt="" src={"/personajes/taller/"+iconos[i]+".webp"}/>:<i style={{width:[33,39,36,29,41,31][i],height:[39,38,37,44,35,40][i],borderRadius:i===2?"40%":"50%",background:PIELES_3D[a.piel]}}/>}
 {!colores&&actual===i&&<Check aria-hidden/>}</button>)}</div></div>;
 return <div className="ed-rasgos">{rasgos?<>
 {grupo("Peinado",["Ondas","Rizos","Moño","Corto"],(a.peinado??0)%4,i=>cambiar({pelo:b==="h"?(i===3?"rapado":"raya"):(i===2?"monos":"largo"),peinado:i}),[0,1,2,3].map(i=>b+"p"+i))}
 {grupo("Cabello",COLORES_PELO_3D.map(c=>c.nombre),a.colorPelo,i=>cambiar({colorPelo:i}),undefined,COLORES_PELO_3D.map(c=>c.color))}
 {b==="h"&&grupo("Barba y bigote",["Afeitado","Barba","Bigote","Barba y bigote"],Number(a.barba)+2*Number(!!a.bigote),i=>cambiar({barba:!!(i&1),bigote:!!(i&2)}),["b0","b1","b2","b3"])}
 {grupo("Ojos",COLORES_OJOS_3D.map(c=>c.nombre),a.ojos??0,i=>cambiar({ojos:i}),undefined,COLORES_OJOS_3D.map(c=>c.color??"#79422c"))}
 {grupo("Lentes",["Sin lentes","Con lentes"],Number(!!a.lentes),i=>cambiar({lentes:!!i}),[b+"l0",b+"l1"])}
 </>:<>
 {grupo("Figura",["Femenina","Masculina"],a.base==="m"?0:1,i=>{
 const base=i?"h":"m";if(base===a.base)return;
 const id=RETRATOS_ALUMNO.filter(r=>r.base===base)[n].id;
 cambiar({base,rostro:id,ilustracion:id,barba:false,bigote:false,pelo:aspectoInicial(base).pelo});
 },["mp1","hp3"])}
 {grupo("Edad",["Joven",b==="m"?"Adulta":"Adulto","Mayor"],a.edadVisual??0,i=>cambiar({edadVisual:i as 0|1|2}),[0,1,2].map(i=>b+"a"+i))}
 {grupo("Estilo",["Aventura","Mini","Clásico"],a.estilo3d??0,i=>cambiar({estilo3d:i as 0|1|2}),[0,1,2].map(i=>b+"s"+i))}
 {grupo("Piel",PIELES_3D.map((_,i)=>"Tono "+(i+1)),a.piel,i=>cambiar({piel:i}),undefined,[...PIELES_3D])}
 {grupo("Rostro",["Ovalado","Redondo","Angular","Alargado","Ancho","Fino"],n,i=>cambiar({rostro:caras[i].id}))}
 </>}</div>;
}
