import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {texturaEscudo,texturaEspalda,texturaMangas} from "../personaje3d/uniforme";
import {PIELES_3D,COLORES_PELO_3D,COLORES_OJOS_3D} from "@shared/academia-personaje";
export function estudio(canvas,mini=false){
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(mini?1:Math.min(2,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,50);
scene.add(new T.HemisphereLight(0xfff5ed,0xffd5cf,1.52));
for(const [x,y,z,c,p] of [[-4,6,5,0xffe2c5,2],[4,2,3,0xd6e4ff,.86],[2,4,-4,0xffcc86,3.8]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
const pi=Math.PI,vec=(...p)=>new T.Vector3(...p),mix=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
const sphere=new T.SphereGeometry(1,36,26);
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(g,geo,c,x=0,y=0,z=0,shine=.68){
 let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:shine,side:T.DoubleSide}));
 g.add(m);m.position.set(x,y,z);return m
}
function ball(g,c,x,y,z,w,h,d,r=0,s=.68){
 const m=mesh(g,sphere,c,x,y,z,s);m.scale.set(w,h,d);m.rotation.z=r;return m
}
function box(g,c,x,y,z,w,h,d,r=.04){return mesh(g,new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z)}
// Barrido de sección variable a lo largo de cada mechón o extremidad.
function line(g,c,pts,r,flat=1){
 const path=new T.CatmullRomCurve3(pts.map(p=>vec(...p))),N=24,M=12;
 const {normals,binormals}=path.computeFrenetFrames(N,false),v=[],idx=[];
 for(let i=0;i<=N;i++){
  const u=i/N,p=path.getPointAt(u),t=u*(pts.length-1),k=Math.min(pts.length-2,Math.floor(t));
  const rad=typeof r==='number'?r:T.MathUtils.lerp(r[k],r[k+1],t-k);
  for(let j=0;j<M;j++){
   const a=j*2*pi/M,b=p.clone().addScaledVector(normals[i],Math.cos(a)*rad).addScaledVector(binormals[i],Math.sin(a)*rad*flat);
   v.push(...b.toArray());if(i){let h=(i-1)*M+j,l=(i-1)*M+(j+1)%M;idx.push(h,l,h+M,l,l+M,h+M)}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(g,geo,c)
}
function oval(g,c,rows){
 const pts=new T.SplineCurve(rows.map(([y,x])=>new T.Vector2(x,y))).getPoints(48);
 const geo=new T.LatheGeometry(pts,64),m=mesh(g,geo,c);m.scale.z=.76;return m
}
const gold=0xffac32,ink=0x28162a,ivory=0xffefcf,denim=0x313c62;
let root,head,body,eyes,wave,angle=-.22,pitch=0,view=1,mode=0;
const opts={female:true,age:0,hair:0,skin:2,tone:1,iris:0,jacket:0,glasses:false,beard:false};
const skins=PIELES_3D,hairs=COLORES_PELO_3D.map(p=>p.color),irises=COLORES_OJOS_3D.map(p=>p.color||0x84461f);
function build(){
 if(root){scene.remove(root);root.traverse(m=>{if(m.geometry&&m.geometry!==sphere)m.geometry.dispose();m.material?.dispose()})}
 const {female:f,age,hair,glasses,beard}=opts,skin=skins[opts.skin],dark=mix(skin,0x7c1522,.38),h=hairs[opts.tone],hl=mix(h,0xd87242,.14),cloth=opts.cloth,trim=mix(cloth,0x130e28,.38),eye=irises[opts.iris];
 root=group(scene);body=group(root,0,1.38);head=group(body,0,2.09,.02);eyes=[];
 head.scale.setScalar((mode===1?1.15:mode===2?.88:1)*(age===0?1.035:.98));
 head.scale.x*=opts.width;
 const face=ball(head,skin,0,0,0,.775,.855,.725);
 face.geometry=sphere.clone();
 const pos=face.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
  pos.setX(i,x*(1-Math.max(0,-y-.24)*(f?.24:.12)));
  if(z>0)pos.setZ(i,z+.105*Math.max(0,-y)*z)
 }
 face.geometry.computeVertexNormals();
 const scale=(mode===1?1.11:mode===2?.89:1)*(age===0?1:age===1?.94:.85);
 for(const s of [-1,1]){
  ball(head,skin,s*.747,-.124,0,.15,.204,.117,s*-.2);
  ball(head,dark,s*.792,-.125,.085,.075,.115,.045);
  if(f)ball(head,gold,s*.797,-.267,.104,.048,.054,.042);
  const socket=group(head,.292*s,-.054,.665);socket.rotation.y=s*.34;socket.rotation.z=.045*s;
  const e=group(socket);eyes.push(e);e.scale.x=scale;e.userData.open=scale;
  ball(e,0xfff6e9,0,0,0,.198,.157,.067,0,.4);
  ball(e,ink,-.014*s,0,.049,.125,.15,.041);
  ball(e,eye,-.014*s,-.006,.057,.114,.134,.041,0,.32);
  ball(e,0x1d1021,-.014*s,.014,.079,.078,.105,.027,0,.29);
  ball(e,0xffffff,-.045,.068,.106,.036,.036,.014);
  ball(e,ivory,.044,-.047,.102,.014,.014,.008);
  line(e,ink,[[-.196*s,-.01,.005],[-.143*s,.112,.031],[0,.157,.037],[.136*s,.115,.033],[.216*s,.042,.005],[.25*s,.08,.01]],[.003,.012,.018,.024,.013,.001]);
  if(f)line(e,ink,[[.157*s,.104,.031],[.202*s,.123,.02],[.225*s,.158,.008]],[.017,.012,.001]);
  line(socket,h,[[-.172*s,.278,-.025],[-.077*s,.313,-.031],[.072*s,.299,-.053],[.197*s,.225,-.072]],[.018,.041,.037,.004]);
  if(age===2)for(let j=0;j<2;j++)line(socket,dark,[[s*.185,-.081-j*.035,-.023],[s*.23,-.09-j*.045,-.044],[s*.256,-.089-j*.05,-.061]],[.002,.007,.001]);
  if(glasses){
   const ring=mesh(socket,new T.TorusGeometry(.252,.018,12,60),ink,0,0,.128);ring.scale.y=.87;
   line(head,ink,[[s*.57,-.044,.683],[s*.71,-.032,.45],[s*.828,-.014,0]],.016)
  }
  for(const [x,y] of [[.33,-.261],[.4,-.248],[.37,-.294]]){
   const z=.725*Math.sqrt(1-(x/.77)**2-(y/.855)**2)+.023;ball(head,dark,s*x,y,z,.012,.012,.009)
  }
 }
 if(glasses)line(head,ink,[[-.101,-.04,.875],[0,.006,.889],[.101,-.04,.875]],.016);
 ball(head,skin,0,-.222,.704,.102,.075,.084);
 for(let s of [-1,1])ball(head,dark,s*.053,-.26,.757,.017,.009,.012);
 if(!f&&beard){
 ball(head,h,0,-.596,.24,.538,.322,.43);
 for(let s of [-1,1])line(head,h,[[s*.704,-.133,.203],[s*.524,-.52,.367],[s*.28,-.68,.451],[0,-.735,.5]],[.049,.116,.138,.139])
 }
 const mouth=group(head,0,-.419,.665);mouth.rotation.x=.48;
 const smile=(y,r,c)=>line(mouth,c,[[-.224,.062,0],[-.12,y+.02,.026],[0,y,.034],[.12,y+.02,.026],[.224,.062,0]],r);
 smile(-.044,[.006,.054,.069,.054,.006],0x691e2d);
 line(mouth,0xfff3e1,[[-.194,.046,.021],[-.11,.006,.077],[0,-.01,.104],[.11,.006,.077],[.194,.046,.021]],[.002,.018,.023,.018,.002]);
 line(mouth,0xd95a59,[[-.079,-.074,.083],[0,-.082,.095],[.079,-.074,.083]],[.002,.018,.002]);
 if(opts.mustache&&!f)for(const s of [-1,1])line(head,h,[[0,-.328,.719],[s*.074,-.338,.73],[s*.163,-.352,.701],[s*.227,-.317,.675]],[.019,.041,.035,.003]);
 // Casquete con contorno elevado en la frente y mechones esculpidos.
 const cap=ball(head,h,0,.045,-.053,.848,.916,.814);
 cap.geometry=sphere.clone();const hp=cap.geometry.attributes.position;
 for(let i=0;i<hp.count;i++){
  const z=hp.getZ(i),y=hp.getY(i);
  hp.setY(i,y+Math.max(0,z)*Math.max(0,.64-y)*.95);
 }
 cap.geometry.computeVertexNormals();
 const curl=hair===1,up=hair===2,short=hair===3;
 if(f&&!short&&!up){
  for(let i=-4;i<=4;i++){
   const x=i*.18,z=-.48+.29*(i/4)**2;
   line(head,i%3?h:hl,[[x*.72,.51,z],[x,.012,z],[x*1.1,-.48,z],[x*1.15,-.91,z+.1],[x*1.36,-1.14+.18*Math.cos(i),z+.16]],[.13,.235,.242,.201,.015])
  }
 }
 if(up){ball(head,h,0,.89,-.37,.51,.43,.44);ball(head,gold,0,.795,-.22,.4,.068,.36)}
 if(!short){
 for(let s of [-1,1]){
  const len=f&&!up?1.02:f?.38:.13;
  for(let i=0;i<3;i++){
   const z=.21-i*.178,x=.708+.053*i;
   line(head,i===1?hl:h,[[s*.46,.654,z],[s*x,.38,z],[s*(x+.057),.07,z],[s*(x+.08),-len*.56,z-.071],[s*(x+.19),-len,z+.07]],[.08,.143,.103,.117,.006])
  }
 }
 for(let i=0;i<5;i++){
  const k=i*.062;
  line(head,i===1||i===4?hl:h,[[.54,.61,.38-k],[.26,.77+k*.45,.48-k],[-.13,.62+k,.669-k],[-.51,.43+k,.499-k],[-.755,.125+k,.292-k]],[.06,.146,.123,.097,.006]);
 }
 line(head,h,[[.23,.728,.49],[.43,.604,.522],[.663,.381,.39],[.769,.054,.27]],[.08,.14,.099,.008]);
 }
 if(curl){
 for(let i=0;i<34;i++){
 const a=i*2.4,t=.25+1.23*Math.sqrt(i/34),x=Math.sin(t)*Math.cos(a),z=Math.sin(t)*Math.sin(a);
 ball(head,i%4?h:hl,.83*x,.9*Math.cos(t)+.35*Math.max(0,z),.748*z-.04,.22,.23,.208)
 }
 if(f)for(const s of [-1,1])for(let i=0;i<8;i++)ball(head,i%3?h:hl,s*(.82+.065*Math.sin(i*2)),.3-i*.165,.01+.07*Math.cos(i),.205,.214,.25)
 }
 if(age===2)for(const s of [-1,1])line(head,0xc8b9b1,[[s*.56,.567,.436],[s*.699,.37,.418],[s*.772,.11,.309],[s*.779,-.05,.258]],[.003,.037,.022,.002]);
 const acc=opts.acc;
 if(acc==="birrete"){
  ball(head,ink,0,.846,0,.79,.244,.73);
  box(head,ink,0,1.066,0,1.59,.089,1.59).rotation.y=.47;
  line(head,gold,[[0,1.126,0],[.726,1.12,.39],[.89,1.046,.393],[.919,.507,.409]],.021);
  ball(head,gold,.919,.492,.409,.067,.135,.067)
 }
 if(acc==="auriculares"){
  line(head,ink,[[-.91,-.09,0],[-.913,.56,0],[0,1.083,0],[.913,.56,0],[.91,-.09,0]],.067);
  for(let s of [-1,1]){ball(head,ink,s*.905,-.083,.024,.176,.302,.262);ball(head,gold,s*1.039,-.08,.021,.068,.182,.16)}
 }
 if(acc==="corona"||acc==="laurel"){
  const metal=acc==="corona"?gold:0x779b48;
  const r=mesh(head,new T.TorusGeometry(.761,.036,8,52),metal,0,.525,0);r.rotation.x=pi/2;
  for(let i=0;i<18;i++){
   const a=i*pi/9;
   ball(head,metal,Math.sin(a)*.786,.598,Math.cos(a)*.785,.065,i%2?.119:.172,.047,Math.cos(a)*.56)
  }
 }
 // Chaqueta, camisa y polo institucional.
 const uniform=opts.uniform;
 ball(body,skin,0,1.268,0,.22,.376,.197);
 const shirt=oval(body,cloth,[[-.074,0],[-.063,.447],[.039,.487],[.648,.455],[.965,.542],[1.096,.453],[1.164,.204],[1.162,0]]);
 for(const s of [-1,1]){
 const lapel=box(body,uniform?trim:ivory,s*.132,1.017,.365,.237,.189,.081,.031);lapel.rotation.z=s*.55;lapel.rotation.x=-.38;
 }
 if(!uniform){
  line(body,ivory,[[0,1.105,.283],[0,.884,.427],[0,.53,.346],[0,.012,.354]],[.104,.116,.063,.057],.32);
  for(let s of [-1,1]){
   line(body,trim,[[s*.204,1.08,.318],[s*.134,.838,.414],[s*.085,.488,.344],[s*.081,.006,.368]],.024);
   line(body,trim,[[s*.191,.227,.324],[s*.315,.31,.248],[s*.407,.397,.147]],.031)
  }
  for(let i=0;i<3;i++)ball(body,gold,.104,.192+.227*i,.364,.029,.03,.024)
 }else{
  for(let s of [-1,1])for(let i=0;i<4;i++){
   const x=.291+i*.044,z=.287-i*.049;
   line(body,i%2?0xff9621:0xdd3824,[[s*x,0,z],[s*(x-.023),.19,z],[s*(x+.023),.338,z-.012],[s*(x+.01),.45+.097*(i%3),z-.023]],[.052,.046,.033,.002]);
  }
  for(let i=0;i<2;i++)ball(body,ivory,0,.922-i*.102,.404,.018,.018,.018);
  const decal=(tex,x,y,z,w,t,ry)=>{const m=mesh(body,new T.PlaneGeometry(w,t),0xffffff,x,y,z);m.material.map=tex;m.material.transparent=true;m.material.depthWrite=false;m.rotation.y=ry;return m};
  decal(texturaEscudo(uniform),.235,.824,.36,.226,.226,.387);
  decal(texturaEspalda(uniform),0,.767,-.41,.58,.348,pi);
  for(const s of [-1,1]){
    const patch=decal(texturaMangas(uniform),s*.826,.842,0,.175,.175,s*pi/2);
    const uv=patch.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.5+(s===1?.5:0));
   }
 }
 const gala=opts.traje==="graduacion"||opts.traje==="honor";
 if(gala){
  oval(body,cloth,[[-.49,0],[-.488,.574],[-.41,.572],[.11,.478]]);
  for(const s of [-1,1]){
   line(body,gold,[[s*.21,1.134,.212],[s*.312,.943,.346],[s*.249,.61,.34],[s*.226,.018,.389],[s*.25,-.344,.417]],.068);
   ball(body,trim,s*.25,-.315,.481,.045,.048,.018)
  }
 }
 if(opts.traje==="bosque"||opts.traje==="mision"){
  line(body,trim,[[-.414,1.054,.128],[-.195,.874,.415],[.079,.523,.421],[.43,.103,.219]],.055);
  box(body,0x81402b,.442,.104,.182,.36,.363,.247,.07);
  box(body,0xb76935,.442,.187,.294,.36,.174,.062,.04);
  ball(body,gold,.442,.133,.33,.036,.033,.02);
 }
 if(opts.traje==="marino"||opts.traje==="grana"){
  line(body,ivory,[[-.41,.192,.196],[0,.174,.398],[.41,.192,.196]],.037);
  const collar=mesh(body,new T.TorusGeometry(.271,.072,10,36),trim,0,1.126,0);collar.rotation.x=pi/2;
 }
 if(!uniform||acc==="insignia"){ball(body,gold,.261,.811,.348,.086,.093,.029);ball(body,trim,.261,.815,.371,.054,.058,.018)}
 for(const [i,c] of (opts.pins||[]).entries()){
  const x=-.18-i*.071;ball(body,gold,x,.81,.39-i*.031,.046,.049,.022);ball(body,c,x,.81,.412-i*.031,.031,.034,.014)
 }
 ball(body,opts.pants,0,-.09,0,.463,.226,.312);
 for(const s of [-1,1]){
  const hip=s*.235,x=s*.342,z=s*.095;
  line(root,opts.pants,[[hip,1.342,0],[hip*1.14,1.053,.03],[x,.694,z+.059],[x,.218,z]],[.232,.228,.196,.152]);
  ball(root,opts.shoes,x,.213,z,.197,.2,.213);
  const shoe=group(root,x,.144,z+.096);shoe.rotation.y=.19*s;
  box(shoe,ivory,0,-.057,0,.411,.134,.657,.063);
  box(shoe,opts.shoes,0,.038,0,.404,.229,.639,.105);
  for(let j=0;j<3;j++)box(shoe,ivory,0,.158,.041+j*.062,.184,.017,.028,.008);
  const arm=group(body,.451*s,.934,0);
  ball(arm,cloth,.079*s,.023,0,.227,.211,.214);
  const raised=s===1;
  const elbow=[s*.304,raised?-.444:-.567,.112];
  line(arm,cloth,[[0,.05,0],[s*.169,-.106,0],elbow],[.189,.203,.154]);
  ball(arm,cloth,...elbow,.152,.155,.15);
  const fore=group(arm,...elbow);if(raised)wave=fore;
  fore.rotation.z=raised?-.456:3.19;
  line(fore,cloth,[[0,0,0],[0,.221,.12],[0,.459,.175]],[.148,.147,.124]);
  ball(fore,trim,0,.45,.172,.134,.069,.135);
  const hand=group(fore,0,.585,.188);
  ball(hand,skin,0,0,0,.132,.169,.086);
  for(let j=0;j<4;j++)ball(hand,skin,(j-1.5)*.062,.124+.022*Math.sin(j),0,.034,raised?.121-.014*Math.abs(j-1):.085,.046,(1.5-j)*.114);
  ball(hand,skin,-.132,.052,.016,.058,.105,.061,.6)
 }
}
function resize(){
 const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height,ratio=w/Math.max(h,1);
 if(w<1||h<1)return;
 renderer.setSize(w,h,false);
 const half=Math.max([2.61,1.89,1.33,.97,.96][view],[1.75,1.42,1.21,.97,.96][view]/ratio)+(mode===1?.09:0);
 camera.left=-half*ratio;camera.right=half*ratio;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
 const y=[2.365,2.994,3.6,1.974,.78][view];camera.position.set(0,y,10);camera.lookAt(0,y,0)
}
const ro=new ResizeObserver(resize);ro.observe(canvas);
let frame=0,last=0,grab=null,drag=false;
const down=e=>{canvas.setPointerCapture(e.pointerId);grab=e.clientX;drag=true};
const move=e=>{if(grab!==null){angle+=(e.clientX-grab)*.015;grab=e.clientX}};
const up=()=>{grab=null};
const key=e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();angle+=e.key==="ArrowLeft"?-.36:.36}};
for(const [n,f] of Object.entries({pointerdown:down,pointermove:move,lostpointercapture:up,keydown:key}))canvas.addEventListener(n,f);
const quiet=matchMedia("(prefers-reduced-motion: reduce)");
function draw(ms){
 if(!mini)frame=requestAnimationFrame(draw);
 if(!root||ms-last<33||document.hidden)return;
 last=ms;const t=quiet.matches?0:ms*.001;
 root.rotation.y=angle;
 body.rotation.z=.04+.015*Math.sin(t*1.93);body.position.y=1.38+.018*Math.sin(t*2.4);
 head.rotation.z=-.104+.035*Math.cos(t*1.67);head.rotation.y=.094*Math.cos(t*1.17);
 wave.rotation.z=-.38+.192*Math.sin(t*4.62);
 for(const e of eyes)e.scale.y=e.userData.open*Math.max(.055,Math.min(1,Math.abs(t%4.3-2.05)*11));
 renderer.render(scene,camera);
 canvas.dataset.listo="3d";
}
if(!mini)frame=requestAnimationFrame(draw);
return {
 cambiar(a,v){
  const prenda=a.traje||"original",uni=prenda==="ministerio"?"ministerio":prenda==="radio"?"radio":null;
  Object.assign(opts,{female:a.base==="m",age:a.edadVisual??0,hair:(a.peinado??0)%4,skin:a.piel,tone:a.colorPelo,iris:a.ojos||0,glasses:a.lentes||a.accesorio==="gafas",beard:a.barba,mustache:a.bigote,acc:a.accesorio,uniform:uni,
  cloth:uni?0x16151c:({original:0x8b2444,estudio:0x335980,bosque:0x19765d,mision:0xd87526,marino:0x192e54,grana:0xb71f40,honor:0x663590,graduacion:0x241a36}[prenda]??0x8b2444),
  pants:({"estudio":denim,"estudio-oscuro":0x222034,"camino":0x604535,"camino-arena":0xaa7442,"camino-jacinto":0x3d4383,"camino-grana":0x71233a})[a.piernas?.split(":")[1]]??denim,
  shoes:({"botas":0x94432c,"botas-oscuras":0x292035,"camino":0x5f3024,"camino-arena":0xcf8745})[a.pies?.split(":")[1]]??0x94432c,
  pins:(a.pecho||[]).map(id=>[0xff6533,0x325f94,0x277949,0x872965][id.length%4])});
  opts.width=({mateo:1,noemi:1,sara:1.09,samuel:1.09,elias:1.04,ines:1.04,david:.91,ruth:.91,andres:1.14,miriam:1.14,joel:.94,ester:.94})[a.rostro]??1;
  mode=a.estilo3d??0;
  view=v==="cara"?2:v==="cuerpo"?0:v==="torso"?3:v==="piernas"?4:1;
  opts.traje=prenda;
  build();head.visible=view<3;root.rotation.y=mini?-.09:angle;resize();renderer.render(scene,camera);
 },
 liberar(){cancelAnimationFrame(frame);ro.disconnect();for(const [n,f] of Object.entries({pointerdown:down,pointermove:move,lostpointercapture:up,keydown:key}))canvas.removeEventListener(n,f);root?.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});sphere.dispose();renderer.dispose()}
}
}
