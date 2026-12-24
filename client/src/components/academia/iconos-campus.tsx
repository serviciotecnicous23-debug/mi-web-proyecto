import {useId} from "react";

// Las claves son independientes del texto visible y se comparten entre el salón y la portada.
const tonos = {
  practica: ["#ffad46","#e5441b"], repaso: ["#65dcdc","#087683"],
  versos: ["#b384ff","#6831c1"], cuaderno: ["#ff9972","#d04053"],
  notas: ["#61c6fc","#2850bc"], carne: ["#8b9eff","#4732bd"],
  biblia: ["#ffbd54","#be5421"], recursos: ["#49d399","#076f57"],
  catalogo: ["#66baff","#3550ba"], honor: ["#bb7cfa","#7026af"],
  vivo: ["#ff809b","#bf1f54"], reglas: ["#5abacb","#105975"],
  hoy:["#ff9c60","#cc3a39"], materias:["#51ccc2","#08786f"],
  camino:["#ffd156","#d46512"], herramientas:["#a882fc","#5527ac"],
  logros:["#ffc94d","#c25a0c"],
} as const;
export type ClaveCampus=keyof typeof tonos;
const rutas:Record<string,ClaveCampus>={
 "/academia/practicar":"practica","/academia/tutor":"repaso","/academia/logros":"logros",
 "/academia/cuaderno":"cuaderno","/academia/expediente":"notas",
 "/academia/carne":"carne","/biblioteca":"biblia","/academia/recursos":"recursos",
 "/academia/catalogo":"catalogo","/academia/cuadro-de-honor":"honor",
 "/capacitaciones":"vivo","/academia/reglamento":"reglas","/academia/diagnostico":"camino"
};
export const claveCampus=(href:string)=>rutas[href];

const blanco="#fff9ec", oro="#ffda63", tinta="#37204d", coral="#f75744";
const estrella="M32 12l6 12 13 2-10 10 2 14-11-7-12 7 3-14-10-10 13-2Z";

function Emblema({tipo}:{tipo:ClaveCampus}){
 switch(tipo){
 case "practica":return <>
  <circle cx="29" cy="35" r="21" fill={blanco}/><circle cx="29" cy="35" r="14.5" fill={coral}/>
  <circle cx="29" cy="35" r="9" fill={blanco}/><circle cx="29" cy="35" r="4" fill={coral}/>
  <path d="m29 35 20-20" stroke={tinta} strokeWidth="4"/><path d="M42 22v-8l9-7v7l7 1-8 8Z" fill={oro}/>
 </>;
 case "repaso":return <>
  <rect x="12" y="14" width="30" height="37" rx="5" transform="rotate(-14 27 32)" fill="#a9fff0"/>
  <g transform="rotate(10 36 33)"><rect x="20" y="14" width="32" height="38" rx="5" fill={blanco}/>
  <path d="M43 29a9 9 0 1 0 1 9M43 23v7h-7" fill="none" stroke="#067b81" strokeWidth="4"/></g>
 </>;
 case "versos":case "biblia":return <>
  <path d="M7 19q14-4 25 3 11-7 25-3v31q-13-3-25 3-12-6-25-3Z" fill={tinta}/>
  <path d="M10 15q12-3 22 4 10-7 22-4v30q-11-2-22 4-11-6-22-4Z" fill={blanco}/>
  <path d="M32 19v30" stroke="#d2b789" strokeWidth="2"/>
  <path d="M15 23l11 2m-11 5 11 2m-11 5 8 1" stroke="#bb906b" strokeWidth="2.5"/>
  {tipo==="versos"?<path d="M39 16l9-2v25l-5-4-4 5Z" fill={coral}/>:<path d={estrella} transform="translate(30 16) scale(.42)" fill="#bc5520"/>}
 </>;
 case "cuaderno":case "notas":case "hoy":return <>
  <rect x="12" y="14" width="39" height="40" rx="6" fill={blanco}/>
  <path d="M12 24v-5q0-6 6-6h27q6 0 6 6v5Z" fill={tipo==="hoy"?tinta:oro}/>
  <path d="M22 11v7m19-7v7" stroke={blanco} strokeWidth="5"/>
  {tipo==="hoy"?<path d="m22 37 6 6 13-14" stroke="#25875a" strokeWidth="5" fill="none"/>:
  tipo==="notas"?<><path d="M22 44v-6m9 6V33m9 11V28" stroke="#3364b4" strokeWidth="5"/></>:
  <><path d="M19 31h15m-15 8h9" stroke="#ae8c70" strokeWidth="3"/><path d="m30 48 2-9 19-20 7 7-20 20Z" fill={tinta}/><path d="m37 41 16-17" stroke={oro} strokeWidth="5"/></>}
 </>;
 case "carne":return <>
  <rect x="7" y="17" width="50" height="34" rx="6" fill={blanco}/>
  <path d="M32 11v11" stroke={oro} strokeWidth="7"/><circle cx="22" cy="31" r="5" fill="#7050c9"/>
  <path d="M13 44q9-15 18 0Z" fill="#7050c9"/><path d="M36 30h14m-14 7h10" stroke="#9884c8" strokeWidth="3"/>
 </>;
 case "recursos":case "herramientas":return <>
  <path d="M8 47V20q0-5 5-5h13l6 6h18q5 0 5 5v21Z" fill={oro}/>
  <path d="M14 40V24h34v16" fill={blanco}/>
  <path d="M7 29h50l-4 21H11Z" fill={tipo==="recursos"?"#bfffe9":"#e7ddff"}/>
  <path d={estrella} transform="translate(18 25) scale(.45)" fill={tipo==="recursos"?"#008777":"#7241c1"}/>
 </>;
 case "catalogo":return <>
  <circle cx="28" cy="27" r="15.5" fill="#8ce1ff" stroke={blanco} strokeWidth="6"/>
  <path d="M20 27q0-6 7-8" fill="none" stroke={blanco} strokeWidth="3"/>
  <path d="m41 40 11 12" stroke={oro} strokeWidth="9"/>
 </>;
 case "honor":return <>
  <path d="M16 19H9q0 16 15 16m24-16h7q0 16-15 16" fill="none" stroke={oro} strokeWidth="4"/>
  <path d="M16 13h32q-1 25-13 27v6l9 3v4H20v-4l9-3v-6Q17 38 16 13" fill={oro}/>
  <path d="M19 15h13v22Q21 36 19 15" fill="#fff1aa"/><path d={estrella} transform="translate(19 13) scale(.4)" fill="#d58412"/>
 </>;
 case "logros":return <>
  <path d="M14 8h13l9 21-10 5Z" fill="#fff1c9"/><path d="M50 8H37l-9 21 10 5Z" fill={coral}/>
  <circle cx="32" cy="40" r="17" fill={tinta}/><circle cx="32" cy="39" r="16" fill={oro}/><circle cx="32" cy="39" r="11.5" fill="#fff3bd"/>
  <path d={estrella} transform="translate(17.6 24.6) scale(.45)" fill="#e2761b"/>
 </>;
 case "vivo":return <>
  <rect x="7" y="15" width="50" height="33" rx="6" fill={blanco}/>
  <path d="m27 22 15 9-15 10Z" fill="#ce2148"/><path d="M22 54h20" stroke={blanco} strokeWidth="4"/>
 </>;
 case "reglas":return <>
  <path d="M15 11h32q9 0 9 11h-8v23q0 8-7 8H16Z" fill="#ffda83"/>
  <path d="M15 11h30q-5 2-5 9v26H15Z" fill={blanco}/><path d="M8 43h30q0 9 5 10H17q-9 0-9-10" fill={oro}/>
  <path d="M21 21h13m-13 7h13m-13 7h9" stroke="#9e653a" strokeWidth="3"/>
 </>;
 case "materias":return <>
  <path d="M16 28v14q16 13 32 0V28Z" fill="#a2f6ea"/>
  <path d="m5 24 27-13 27 13-27 13Z" fill={blanco}/><path d="m33 24 18 6v12" stroke="#eca524" strokeWidth="3" fill="none"/><circle cx="51" cy="44" r="4" fill={oro}/>
 </>;
 case "camino":return <>
  <circle cx="32" cy="32" r="22" fill={blanco}/><circle cx="32" cy="32" r="17" fill="#473269"/>
  <path d="m19 45 8-18 18-8-8 18Z" fill={blanco}/><path d="m27 27 18-8-8 18Z" fill={coral}/><circle cx="32" cy="32" r="3" fill={oro}/>
 </>;
 }
}
export function IconoCampus({tipo}:{tipo:ClaveCampus}){
 const id="ac"+useId().replace(/[^a-zA-Z0-9]/g,"");
 const [arriba,abajo]=tonos[tipo];
 return <svg aria-hidden="true" focusable="false" viewBox="0 0 64 67" className="campus-pieza" strokeLinecap="round" strokeLinejoin="round">
   <defs><linearGradient id={id} x1="0" y1="0" x2=".25" y2="1"><stop stopColor={arriba}/><stop offset="1" stopColor={abajo}/></linearGradient></defs>
   <rect x="2" y="5" width="60" height="60" rx="18" fill={abajo}/>
   <rect x="2" y="5" width="60" height="60" rx="18" fill="#21102b" opacity=".28"/>
   <rect x="2" y="1" width="60" height="60" rx="18" fill={"url(#"+id+")"}/>
   <path d="M8 13Q12 5 21 5h21" fill="none" stroke="white" opacity=".4" strokeWidth="3"/>
   <g className="campus-dibujo"><Emblema tipo={tipo}/></g>
 </svg>
}
