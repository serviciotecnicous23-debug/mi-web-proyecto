import * as T from "three";
import {figure} from "./figura-libre";
import {PIELES_3D,COLORES_PELO_3D,COLORES_OJOS_3D} from "@shared/academia-personaje";
import {RETRATOS_ALUMNO} from "@shared/academia-retratos";

const tejidos={
 original:0x155d68,estudio:0x335980,bosque:0x19765d,mision:0xd87526,
 marino:0x192e54,grana:0x92263a,honor:0x663590,graduacion:0x241a36,
 ministerio:0x1c1a24,radio:0x32244b
};
function estilo(a){
 const id=a.rostro??a.ilustracion;
 const forma=Math.max(0,RETRATOS_ALUMNO.filter(r=>r.base===a.base).findIndex(r=>r.id===id));
 const traje=a.traje??"original";
 return {
  f:a.base==="m", age:a.edadVisual??0, estilo:a.estilo3d??0, forma,
  cut:(a.peinado??0)%4, skin:PIELES_3D[a.piel]??PIELES_3D[3],
  hair:COLORES_PELO_3D[a.colorPelo]?.color??"#50251d",
  iris:COLORES_OJOS_3D[a.ojos??0]?.color??"#884320",
  stache:!!a.bigote,beard:!!a.barba,glasses:a.lentes||a.accesorio==="gafas",
  smile:true,acc:a.accesorio,traje,outfitColor:tejidos[traje]??tejidos.original,
  pants:({"estudio-oscuro":0x222034,camino:0x604535,"camino-arena":0xaa7442,"camino-jacinto":0x3d4383,"camino-grana":0x71233a})[a.piernas?.split(":")[1]]??0x313c62,
  shoes:({"botas-oscuras":0x292035,camino:0x5f3024,"camino-arena":0xcf8745})[a.pies?.split(":")[1]]??0x94432c,
  pins:a.pecho??[]
 };
}
export function estudio(canvas,mini=false){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:mini});
 renderer.setPixelRatio(mini?1:Math.min(devicePixelRatio,matchMedia("(pointer: coarse)").matches?1.25:1.65));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.03,34);
 scene.add(new T.HemisphereLight(0xfff4e1,0xffcbbd,1.27));
 for(const [x,y,z,color,p] of [[-4,5,6,0xffebd3,2.04],[4,1,2,0xffdcfc,.565],[2,4,-4,0xffb355,3.9],[-4,.1,-2,0x82dfff,2.2]]){
  const light=new T.DirectionalLight(color,p);
  light.position.set(x,y,z);
  scene.add(light);
 }
 const quiet=matchMedia("(prefers-reduced-motion: reduce)");
 let actor,actual,view,angle=mini?-.1:-.213,frame=0,last=0,grab=null,dirty=true,visible=true;
 function paint(t=0){
  if(!actor)return;
  actor.base.rotation.y=angle;
  actor.head.rotation.y=grab===null?.049*Math.sin(t*1.3):0;
  actor.head.rotation.z=(actual.f?-.045:.031)+.02*Math.sin(t*1.07);
  actor.head.position.y=actor.head.scale.y-1+.009*Math.sin(t*1.8);
  const blink=Math.max(.045,Math.min(1,Math.abs(t%4.71-3.16)*13));
  for(const eye of actor.eyes)eye.scale.y=blink;
  renderer.render(scene,camera);
  canvas.dataset.listo="3d";
  dirty=false;
 }
 function resize(){
  if(!actor)return;
  const width=canvas.clientWidth||canvas.width,height=canvas.clientHeight||canvas.height;
  if(!width||!height)return;
  const ratio=width/height;
  renderer.setSize(width,height,false);
  const extra=(actual.acc==="birrete"?.33:0)+(actual.f&&actual.cut===2&&actual.acc!=="birrete"?.35:0)+(actual.estilo===1?.15:0);
  const [y,dist,r]=({
   cara:[.135+extra*.48,5.65+extra*2,.98],
   cuerpo:[-2.397+extra*.5,17.77+extra*2,.442],
   torso:[-2.176,5.22,1.26],
   piernas:[-4.78,7.39,.77],
   medio:[-.905+extra*.43,10.63+extra*2,.69]
  })[view]??[-.39+extra*.45,7.94+extra*2,.79];
  camera.aspect=ratio;
  camera.position.set(0,y,dist*Math.max(1,r/ratio));
  camera.lookAt(0,y,0);
  camera.updateProjectionMatrix();
  paint();
 }
 function animate(ms){
  frame=0;
  if(!visible||document.hidden)return;
  if(dirty||(!quiet.matches&&ms-last>43)){
   paint(quiet.matches?0:ms*.001);
   last=ms;
  }
  if(!quiet.matches)schedule();
 }
 function schedule(){
  if(!mini&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(animate);
 }
 function wake(){dirty=true;schedule()}
 const handlers={
  pointerdown(ev){canvas.setPointerCapture(ev.pointerId);grab=ev.clientX},
  pointermove(ev){if(grab!=null){angle+=(ev.clientX-grab)*.015;grab=ev.clientX;wake()}},
  lostpointercapture(){grab=null;wake()},
  keydown(ev){
   if(["ArrowLeft","ArrowRight"].includes(ev.key)){
    ev.preventDefault();angle+=ev.key==="ArrowRight"?.34:-.34;wake()
   }
  }
 };
 let ro,io;
 if(!mini){
  ro=new ResizeObserver(resize);ro.observe(canvas);
  if(window.IntersectionObserver){
   io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()});io.observe(canvas)
  }
  for(const [name,cb] of Object.entries(handlers))canvas.addEventListener(name,cb);
  quiet.addEventListener("change",wake);
  document.addEventListener("visibilitychange",wake);
 }
 return {
  cambiar(a,v){
   view=v;
   const next=estilo(a);
   if(!actor||JSON.stringify(next)!==JSON.stringify(actual)){
    actor?.free();
    actor=figure(scene,next);
    actual=next;
   }
   resize();schedule()
  },
  liberar(){
   visible=false;cancelAnimationFrame(frame);ro?.disconnect();io?.disconnect();
   for(const [name,cb] of Object.entries(handlers))canvas.removeEventListener(name,cb);
   document.removeEventListener("visibilitychange",wake);
   quiet.removeEventListener("change",wake);
   actor?.free();renderer.dispose()
  }
 }
}
