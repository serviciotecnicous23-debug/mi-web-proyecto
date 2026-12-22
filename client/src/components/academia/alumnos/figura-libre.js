import * as T from 'three'
import {prendedor} from '../personaje3d/accesorios'
import {texturaEscudo,texturaEspalda} from '../personaje3d/uniforme'
// Escultura paramétrica propia de la Academia. El eje horizontal de los ojos es y=0.
// Las vistas y los retratos utilizan la misma geometría y el mismo esquema de aspecto.
const tau=2*Math.PI, pi=Math.PI, {exp,sin,cos,abs,pow,sqrt,max,min}=Math
const vec=(...p)=>new T.Vector3(...p), clr=x=>new T.Color(x), mix=(c,d,q)=>clr(c).lerp(clr(d),q)
const sat=x=>min(1,max(0,x))
const bell=(x,y,w,h)=>exp(-((x/w)**2+(y/h)**2))
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function mesh(g,geo,c,x=0,y=0,z=0,props={}){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.69,color:c,...props}))
 m.position.set(x,y,z);g.add(m);return m
}
const esfera=new T.SphereGeometry(1,22,15)
function orb(g,c,x,y,z,w,h,d,angle=0,properties={}){
 const m=mesh(g,esfera,c,x,y,z,properties)
 m.scale.set(w,h,d);m.rotation.z=angle;return m
}
function surface(g,c,n,m,fn,props={}){
 const p=[],uv=[],rgb=[],index=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,[x,y,z,k]=fn(u,v)
  p.push(x,y,z);uv.push(u,v);if(k)rgb.push(k.r,k.g,k.b)
  if(i&&j){const b=j*(n+1)+i;index.push(b-n-2,b-n-1,b,b,b-1,b-n-2)}
 }
 const geo=new T.BufferGeometry()
 for(const [name,arr,stride] of [['position',p,3],['uv',uv,2],['color',rgb,3]])
  if(arr.length)geo.setAttribute(name,new T.Float32BufferAttribute(arr,stride))
 geo.setIndex(index);geo.computeVertexNormals()
 return mesh(g,geo,c,0,0,0,{side:T.DoubleSide,vertexColors:rgb.length>0,...props})
}
function interp(ys,t){
 const f=sat(t)*(ys.length-1),i=Math.min(ys.length-2,Math.floor(f)),v=f-i
 const a=ys[i-1]??ys[i],b=ys[i],c=ys[i+1],d=ys[i+2]??c
 return b+.5*v*(c-a+v*(2*a-5*b+4*c-d+v*(3*b-a-3*c+d)))
}
function sweep(g,c,pts,rr,depth=1,detail=false,props={}){
 const curve=new T.CatmullRomCurve3(pts.map(p=>vec(...p))),n=detail?24:16
 const frames=Array.from({length:n+1},(_,i)=>{
  const t=i/n,cen=curve.getPoint(t),tan=curve.getTangent(t)
  const ax=vec(0,0,1).cross(tan).normalize(),az=tan.clone().cross(ax).normalize()
  return {cen,ax,az,r:Array.isArray(rr)?max(.0001,interp(rr,t)):rr}
 })
 return surface(g,detail?0xffffff:c,detail?24:10,n,(u,v)=>{
  const {cen,ax,az,r}=frames[Math.round(v*n)]
  const a=u*tau,groove=sin(a*9+v*3.6)*.045+sin(a*19-v*2)*.014
  const w=detail?r*(1+groove):r
  const pt=cen.clone().addScaledVector(ax,w*cos(a)).addScaledVector(az,w*sin(a)*depth)
  return [pt.x,pt.y,pt.z,detail?clr(c).multiplyScalar(.88+groove*4+.11*sin(a*4+v)):null]
 },props)
}
function lathe(g,c,rows){
 return surface(g,c,72,42,(u,v)=>{
  const a=(u-.5)*tau
  return [sin(a)*interp(rows.map(r=>r[0]),v),interp(rows.map(r=>r[1]),v),cos(a)*interp(rows.map(r=>r[2]),v)]
 })
}
const gold=0xffbb45,ink=0x291123,ivory=0xfff4db
export function figure(scene,a){
 const base=group(scene),head=group(base,0,0,0),eyes=[]
 const f=!!a.f, elder=a.age===2, adult=a.age>0
 const {skin,iris}=a
 const hair=a.hair
 const blush=mix(skin,0xd32130,.31),shade=mix(skin,0x531325,.53),lip=mix(skin,0xa4102c,f?.71:.46)
 const jawX=(f?.93:1)*(adult?1.075:.98)*[1,1.066,1.104,.962,1.087,.912][a.forma]
 const estilo=[1,1.11,.94][a.estilo]
 head.scale.set(estilo*[1,1.09,1.01,.946,1.14,.914][a.forma],estilo*[1,.95,1,1.058,.995,1.02][a.forma],estilo)
 head.position.y=head.scale.y-1
 const shape=[
 [-.92,.022,.29,.29],[-.865,.25*jawX,.525,-.084],[-.76,.405*jawX,.63,-.26],[-.61,.554*jawX,.667,-.465],[-.39,.661*jawX,.689,-.647],[-.18,.719,.68,-.771],[.035,.717,.658,-.831],[.26,.738,.713,-.855],[.52,.732,.692,-.817],[.75,.63,.565,-.709],[.942,.406,.378,-.487],[1.04,.005,-.039,-.039]]
 const xs=shape.map(p=>p[1]),zs=shape.map(p=>p[2]),backs=shape.map(p=>p[3])
 function coords(y){
  let k=0;while(k<shape.length-2&&y>shape[k+1][0])k++
  const t=(k+(y-shape[k][0])/(shape[k+1][0]-shape[k][0]))/(shape.length-1)
  return [interp(xs,t),interp(zs,t),interp(backs,t)]
 }
 function relief(x,y){
  x=abs(x)
  return .072*bell(x-.41,y+.195,.21,.175)
   -.058*bell(x-.296,y-.016,.204,.114)
   +.049*bell(x-.29,y-.181,.22,.105)
   +.074*bell(x,y+.062,.088,.235)
   +(f?.123:.162)*bell(x,y+.197,.114,.087)
   +.062*bell(x-.102,y+.225,.058,.052)
   +.033*bell(x,y+.38,.281,.138)
   -.026*bell(x-.285,y+.38,.067,.061)
   +.035*bell(x,y+.696,.207,.125)
 }
 function zAt(x,y){
  const [w,z,b]=coords(y),q=sqrt(max(0,1-(x/w)**2))
  return .5*(b+z+(z-b)*q)+relief(x,y)*sat(3*q)
 }
 surface(head,0xffffff,124,110,(u,v)=>{
  const t=(u-.5)*tau,y=-.92+v*1.96,[w,z,b]=coords(y),x=w*sin(t),ax=abs(x)
  const front=sat(3*cos(t))
  let color=mix(skin,blush,front*sat(bell(ax-.414,y+.204,.19,.105)+.73*bell(x,y+.212,.107,.08)))
  color.lerp(shade,front*(.46*bell(ax-.31,y-.068,.24,.104)+.5*bell(x,y+.266,.13,.035)+.29*bell(x,y+.57,.2,.038)))
  color.multiplyScalar(1-.35*sat((y-.28)*3)-.32*sat((-y-.64)*4))
  return [x,y,.5*(b+z+(z-b)*cos(t))+front*relief(x,y),color]
 },{roughness:.79})
 for(const s of [-1,1]){
  const ear=group(head,.731*s,-.12,.035)
  ear.rotation.y=s*.41
  orb(ear,skin,0,0,0,.139,.212,.113,-s*.17)
  orb(ear,blush,.02*s,.01,.05,.091,.148,.071,-s*.174)
  orb(ear,shade,.026*s,.008,.087,.059,.085,.041,-s*.174)
  orb(ear,skin,0,-.049,.109,.039,.057,.033)
  if(f)orb(ear,gold,.043*s,-.165,.083,.039,.044,.035,0,{metalness:.38,roughness:.24})
  orb(head,mix(shade,ink,.58),s*.079,-.245,zAt(.079,-.245),.026,.011,.006,-s*.11)
  const ec=.303,ey=f?.004:-.006,rx=(f?.204:.187)*(elder?.832:adult?.934:1),ry=rx*(f?.722:.662)*(elder?.835:adult?.919:1)
  const e=group(head,ec*s,ey,0);eyes.push(e)
  function pos(h,v){
   const x=ec*s+rx*h,y=ey+ry*v+.018*h*s
   return [x-ec*s,y-ey,zAt(x,y)+.009+.061*max(0,1-h*h-v*v)]
  }
  surface(e,0xffffff,44,18,(u,v)=>{
   const h=2*u-1,w=sqrt(1-h*h)
   return [...pos(h,(v*2-1)*w),mix(0xfff9e9,0xaf7780,.26*v*v+.16*h*h)]
  })
  const radius=ry*.917
  surface(e,0xffffff,56,23,(u,v)=>{
   const th=u*tau,h=(v*radius*cos(th)-.021*s)/rx,yy=(v*radius*sin(th)+.003)/ry
   const [x,y,z]=pos(h,yy)
   const fiber=1+.098*sin(55*th+v*5)+.12*cos(24*th)+.06*sin(121*th)
   const co=mix(iris,ink,sat(.27+yy*.6)).multiplyScalar(fiber*(.88-yy*.58))
   co.lerp(clr(0x180f22),max(sat((v-.8)*5),sat((.62-v)*28)))
   return [x,y,z+.005,co]
  },{roughness:.41})
  for(const [h,v,w] of [[-.235,.37,.028],[.154,-.347,.011]]){
   const [x,y,z]=pos(h,v);orb(e,0xffffff,x,y,z+.013,w,w,.011,0,{emissive:0xffffff})
  }
  for(const up of [1,-1]){
   const pts=Array.from({length:11},(_,i)=>{
    const h=-cos(i*pi/10)*s,v=sin(i*pi/10)*up,[x,y,z]=pos(h,v)
    return [x,y,z+.003]
   })
   sweep(e,up===1?ink:mix(shade,ink,.32),pts,up===1?[.002,.009,.014,f?.024:.017,.005]:[.002,.005,.007,.007,.003])
  }
  if(f)for(let j=0;j<2;j++){
   const [x,y,z]=pos(.89*s,.456)
   sweep(e,ink,[[x,y,z],[x+.038*s,y+.012+j*.015,z-.01],[x+(.07-j*.021)*s,y+.05+j*.035,z-.024]],[.014,.011,.001])
  }
  function skinLine(pts,r,col,depth=.7){
   sweep(head,col,pts.map(([x,y])=>[x*s,y,zAt(x,y)+.011]),r,depth)
  }
  const yy=elder?.171:adult?.21:.228
  skinLine([[.115,yy],[.174,yy+.03],[.315,yy+.056],[.433,yy+.043],[.552,yy-.013]],[.008,f?.028:.04,f?.034:.045,.032,.003],mix(hair,ink,.25))
  if(elder){
    skinLine([[.16,-.109],[.25,-.139],[.342,-.137],[.422,-.109]],[.001,.006,.006,.001],mix(skin,shade,.48))
    skinLine([[.015,.298],[.14,.311],[.244,.308],[.312,.287]],[.002,.004,.004,.001],mix(skin,shade,.46))
    for(const j of [0,1])skinLine([[.46,-.055-j*.042],[.518,-.064-j*.046],[.571,-.056-j*.059]],[.001,.006,.001],mix(skin,shade,.68))
    skinLine([[.177,-.286],[.266,-.305],[.321,-.387],[.317,-.448]],[.001,.005,.008,.001],mix(skin,shade,.56))
  }
  if(!adult)for(const [x,y,r] of [[.363,-.211,.011],[.426,-.19,.013],[.469,-.223,.007],[.396,-.241,.009]])orb(head,mix(skin,shade,.52),x*s,y,zAt(x,y)+.003,r,r,.005)
 }
 const lipw=(f?.25:.271)*(elder?.914:1)
 function smile(h){
  const x=h*lipw,y=-.429+(elder?.041:.065)*h*h,open=(1-h*h)*(a.smile?(adult?.091:.114):.012)
  return [x,y,y-open]
 }
 function band(a1,a2,color,bump){
  surface(head,color,48,7,(u,v)=>{
   const h=u*2-1,[x,y,d]=smile(h),w=1-h*h
   const y1=a1(y,d,w,h),y2=a2(y,d,w,h),q=y1+(y2-y1)*v
   return [x,q,zAt(x,q)+.003+bump*w*(.76+.24*sin(pi*v))]
  })
 }
 band((y,d)=>d,y=>y,0x561729,.012)
 if(a.smile)band((y,d,w)=>y-.058*w,y=>y,0xfff8df,.026)
 if(a.smile)band((y,d)=>d,(y,d,w,h)=>d+.042*w*max(0,1-2*h*h),0xd65055,.024)
 band(y=>y,(y,d,w,h)=>y+w*(.022+.014*sin(abs(h)*pi*2)),lip,.031)
 band((y,d,w)=>d-.039*w,(y,d)=>d,mix(lip,0xff8c72,.4),.027)
 for(const s of [-1,1])orb(head,shade,s*lipw,elder?-.388:-.364,zAt(lipw,elder?-.388:-.364)+.008,.013,.016,.01)


 // Implantación y mechones continuos modelados sobre el cráneo.
 const hairHi=mix(hair,0xfca35a,.047)
 const lock=(pts,widths,d=.8,shade=hair)=>sweep(head,shade,pts,widths,d,true,{roughness:.51})
 const capped=a.acc==="birrete"
 const curls=a.cut===1&&!capped, up=a.cut===2&&!capped, crop=a.cut===3
 const temples=elder?mix(hair,0xbab3b1,.47):hair
 surface(head,hair,92,40,(u,v)=>{
  const t=(u-.5)*tau,edge=.47-1.132*sat((.91-cos(t))/1.04)+.036*sin(t*3)
  const angle=Math.acos((edge-.113)/1.04)*(1-v)
  return [.813*sin(angle)*sin(t),.113+1.043*cos(angle),-.055+.914*sin(angle)*cos(t)]
 },{roughness:.57})
 for(const s of [-1,1]){
  lock([[.403*s,.737,.513],[.652*s,.532,.345],[.713*s,.24,.226],[.69*s,-.123,.187]],[.1,.126,.09,.009],1.34,temples)
  if(f&&!up&&!crop)for(let i=0;i<4;i++){
   const z=.115-i*.19,x=.71-i*.025
   lock([[s*.4,.74,z],[s*x,.455,z],[s*(x+.062),.027,z],[s*(x+.101),-.377,z-.03],[s*(x+.06),-.95,z+.16],[s*(x+.204),-1.234+.21*cos(i*3),z+.21]],[.087,.167,.154,.164,.113,.002],1.21,i%2?hairHi:hair)
  }
 }
 if(f&&!up&&!crop){
  for(let i=-3;i<=3;i++){
   const x=i*.183
   lock([[x*.62,.7,-.38],[x,.12,-.615],[x*1.38,-.63,-.49],[x*1.65,-1.32+.067*sin(i),-.24]],[.136,.28,.209,.004],1.2)
  }
 }
 // Volumen continuo desde la coronilla hasta la nuca.
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const k=.113*j
  lock([[s*(.34+k*.4),.918-k*.38,.32-k],[s*(.626+k*.27),.676-k*.24,.41-k],[s*(.764+k*.139),.427-k*.38,.214-k],[s*(.784-k*.085),.206-k*.315,.025-k],[s*(.764-k*.112),-.025-k*.613,-.071-k]],[.03,.112,.109,.083,.006],1.34,j<2?temples:hair)
 }
 for(let j=-5;j<=5;j++){
  const x=j*.128,h=sqrt(1-(x/.833)**2)
  const fin=-.626+.09*x*x+.025*cos(j*3)
  lock([[x*.74,.532*h,.49*h],[x*.79+.055,.979*h,.347*h],[x*.91+.033,1.056*h,-.118],[x+.041,.787*h,-.686*h],[x,.343*h,-.931*h],[x-.053,-.176,-.924*h],[x*.842-.052,-.422,-.847*h],[x*.72-.031,fin,-.689*h]], [.062,.113,.122,.139,.124,.103,.081,.007],1.06,j===3||j===-3?hairHi:hair)
 }
 if(curls){
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){
   const x=(i-4)*.174,y=.777-.449*x*x+.132*j,z=.563-.57*x*x-j*.215
   lock([[x-.06,y-.19,z-.16],[x+.074,y-.12,z],[x+.087,y+.086,z+.073],[x-.093,y+.144,z+.122],[x-.126,y+.004,z+.147],[x,y-.023,z+.153]],[.011,.131,.187,.142,.087,.002],.92)
  }
 }else{
  for(let i=0;i<6;i++){
   const k=i*.059,dy=crop?i*.057:i*.061
   const tip=crop?-.705:-.768
   lock([[.29-k*.32,.689+dy*.3,.444-k],[.164-k,.646+dy,.742-k*.87],[-.169-k,(crop?.568:.482)+dy*(crop?.88:1),.741-k*.68],[tip+.224-k*.61,.427+dy,.567-k], [tip-.028*sin(i),.224+dy,.361-k]],[.064,.153,.137,.119,.002],1.02,i%3?hair:hairHi)
  }
  for(let i=0;i<4;i++){
   const k=i*.067
   lock([[.19,.62+k,.53-k],[.363,.559+k,.633-k],[.61,.42+k,.433-k],[.757,.181+k,.197-k]],[.049,.12,.126,.003],1,i===2?hairHi:hair)
  }
 }
 if(!crop&&!curls&&!up&&!capped){
   lock([[.293,.673,.556],[.105,.912,.666],[-.296,.832,.775],[-.485,.435,.612],[-.635,.225,.404]],[.014,.128,.184,.099,.002],.89)
   lock([[.376,.802,.315],[.014,1.012,.521],[-.313,.99,.548],[-.605,.664,.375]],[.019,.134,.156,.006],.91,hairHi)
   lock([[.272,.708,.521],[.436,.718,.561],[.646,.542,.408],[.806,.452,.198]],[.049,.153,.134,.002])
 }
 if(up){
  if(f){
   orb(head,hair,.035,1.126,-.375,.442,.424,.449)
   for(let i=0;i<9;i++){
    const angle=i*tau/9,x=sin(angle),z=cos(angle)
    lock([[0,.879,-.38],[.327*x,1.06,-.38+.327*z],[.294*x,1.342,-.38+.294*z],[.08,1.496,-.38]],[.061,.114,.119,.026])
   }
  }else{
   lock([[.42,.582,.392],[.13,.701,.741],[-.158,.929,.44],[-.347,1.185,-.046]],[.04,.187,.151,.004],1)
  }
 }
 if(a.acc==="auriculares"){
  sweep(head,ink,[[-.891,.044,-.056],[-.863,.674,-.092],[-.52,1.067,-.123],[0,1.213,-.133],[.52,1.067,-.123],[.863,.674,-.092],[.891,.044,-.056]],.063)
  for(const s of [-1,1]){
   orb(head,ink,s*.867,-.065,.045,.176,.283,.266)
   orb(head,gold,s*.997,-.066,.045,.074,.196,.198)
   orb(head,0x332743,s*1.02,-.066,.045,.068,.153,.16)
  }
 }
 if(a.acc==="corona"||a.acc==="laurel"){
  const band=a.acc==="corona"?gold:0x7f9841
  const hoop=mesh(head,new T.TorusGeometry(.925,.051,12,62),band,0,.674,-.015)
  hoop.rotation.x=pi/2
  for(let i=0;i<24;i++){
   const k=i*tau/24,high=i%2===0
   if(a.acc==="laurel"){
    const leaf=orb(head,band,sin(k)*.891,.747,cos(k)*.891,.066,.151,.036,0)
    leaf.rotation.order='YXZ';leaf.rotation.y=k;leaf.rotateZ(k<pi?.83:-.83)
   }else{
    mesh(head,new T.ConeGeometry(.142,high?.331:.207,12),gold,sin(k)*.931,high?.831:.776,cos(k)*.931)
    if(high)orb(head,0xffdb70,sin(k)*.931,.99,cos(k)*.931,.049,.05,.05)
   }
  }
 }
 if(a.acc==="birrete"){
  const y=1.194
  mesh(head,new T.CylinderGeometry(.868,.932,y-.586,52),0x211847,0,(y+.586)/2,-.028)
  mesh(head,new T.BoxGeometry(2.12,.088,2.12),0x393066,0,y,-.078).rotation.y=.64
  sweep(head,gold,[[0,y+.072,0],[.598,y+.067,.336],[1.013,y+.015,.442],[1.038,y-.61,.476]],.022)
  orb(head,gold,1.038,y-.656,.476,.077,.161,.077)
 }
 if(!f&&a.beard){
  surface(head,0xffffff,96,36,(u,v)=>{
   const t=(u-.5)*pi*.941
   const limit=-.595+.511*pow(abs(sin(t)),3.4)+.028*cos(9*t)
   const y=-.91+(limit+.91)*v,[w]=coords(y)
   const x=w*sin(t),edge=sin(pi*v)
   const r=.027+edge*.062+.004*sin(124*t+v)
   return [x+r*sin(t),y-.041*(1-v),zAt(x,y)+r*cos(t),clr(hair).multiplyScalar(.8+.2*v+.12*sin(t*102+v*2))]
  })
 }
 if(!f&&a.stache)for(const s of [-1,1]){
  lock([[0,-.307,.749],[s*.074,-.314,.757],[s*.165,-.327,.721],[s*.241,-.309,.661]],[.025,.046,.042,.002],.6)
 }
 if(a.glasses){
  const metal=0x352436
  for(const s of [-1,1]){
   const frame=group(head,s*.323,-.011,.749);frame.rotation.y=s*.34
   const ring=mesh(frame,new T.TorusGeometry(.276,.018,10,72),metal)
   ring.scale.y=.86
   const lens=mesh(frame,new T.CircleGeometry(.269,64),0xbcf0ff,0,0,0,{opacity:.083,transparent:true,depthWrite:false})
   lens.scale.y=.86
   sweep(head,metal,[[s*.575,.033,.652],[s*.684,.033,.563],[s*.772,.033,.148],[s*.788,-.061,-.079]],.015)
   orb(head,gold,s*.598,.04,.674,.021,.02,.021)
  }
  sweep(head,metal,[[-.064,.01,.837],[0,.045,.853],[.064,.01,.837]],.018)
 }
 // Busto articulado, tejido, costura y escudo de la Academia.
 const shirt=a.outfitColor,edge=mix(shirt,ink,.47)
 const polo=a.traje==="ministerio"||a.traje==="radio"
 const varsity=a.traje==="grana"||a.traje==="marino"
 const torso=group(base,0,-.002,0)
 surface(torso,0xffffff,64,22,(u,v)=>{
  const t=(u-.5)*tau,r=interp([.372,.284,.248,.246,.31],v)
  return [sin(t)*r,-1.354+.807*v,cos(t)*r*.93,mix(skin,shade,sat(.24+v*.86+.21*cos(t)))]
 })
 const w=(f?1:1.135)*[1,.945,1.026][a.estilo]
 lathe(torso,shirt,[[.38,-3.20,.246],[.729,-3.17,.423],[.742,-3.095,.436],[.722,-2.96,.409],[.747,-2.83,.42],[.724,-2.65,.41],[.81,-2.38,.452],[.912,-1.84,.512],[.883,-1.515,.451],[.801,-1.345,.382],[.535,-1.231,.303],[.326,-1.144,.278],[.268,-1.143,.246]].map(([x,y,z])=>[x*w,y,z]))
 for(const s of [-1,1]){
  sweep(torso,shirt,[[s*.481*w,-1.435,0],[s*.807*w,-1.611,.002],[s*1.014*w,-2.092,.038],[s*1.091*w,-2.624,.113],[s*1.067*w,-3.211,.181]],[.116,.299,.279,.239,.183],1.14)
  const palm=group(torso,1.067*w*s,-3.202,.181)
  palm.rotation.z=-.127*s;palm.rotation.y=-s*.665
  orb(palm,edge,0,.008,0,.19,.128,.222)
  orb(palm,skin,0,-.212,0,.169,.244,.125)
  for(let k=0;k<4;k++){
   const dy=.04*abs(k-1.3)
   orb(palm,skin,(k-1.5)*.078*s,-.41+dy,.049,.045,.159-dy,.064,(1.5-k)*s*.04)
  }
  orb(palm,skin,-.126*s,-.248,.106,.075,.159,.069,-s*.397)
  if(!polo){
   sweep(torso,edge,[[s*.184,-2.773,.413],[s*.34,-2.546,.395],[s*.489,-2.39,.345]],[.014,.028,.011])
  }else{
   for(let j=0;j<3;j++){
    const x=.408+j*.097
    const pt=(x,y,r)=>[s*x*w,y,r*sqrt(max(0,1-(x/.751)**2))+.008]
    sweep(torso,[0xff6227,0xffac28,0xd53124][j],[pt(x,-3.123,.438),pt(x+.031,-2.882,.421),pt(x-.041,-2.631,.414),pt(x+.004,-2.362-j*.139,.468)],[.006,.083,.048,.002],.43)
   }
  }
  if(!polo){
   sweep(torso,edge,[[s*.198,-1.048,-.241],[s*.394,-1.11,-.072],[s*.417,-1.213,.189],[s*.269,-1.396,.371],[s*.012,-1.605,.519]],[.139,.141,.165,.119,.022],.83)
   sweep(torso,shirt,[[s*.182,-1.031,-.203],[s*.39,-1.061,-.07],[s*.402,-1.141,.185],[s*.252,-1.343,.381],[s*.009,-1.563,.511]],[.127,.152,.149,.109,.015],.89)
   sweep(torso,ivory,[[s*.296,-1.363,.466],[s*.212,-1.488,.517],[s*.178,-1.749,.533],[s*.192,-1.93,.544]],.018)
   orb(torso,gold,s*.192,-1.926,.544,.027,.047,.024)
   if(varsity)for(const h of [-.107,.025]){
    sweep(torso,ivory,[[s*.769*w,-1.776+h,.265],[s*.963*w,-1.841+h,.36],[s*1.168*w,-1.894+h,.246],[s*1.245*w,-1.922+h,0]],.036)
   }
  }else{
   surface(torso,0x494258,18,14,(u,v)=>[(.055+.288*u+.078*v)*s,-1.381+.091*v-.136*u+v*.351*u,.437-.16*v-.123*u+.067*sin(u*pi)])
   sweep(torso,gold,[[s*.064,-1.375,.451],[s*.195,-1.438,.458],[s*.342,-1.504,.317]],.009)
  }
 }
 if(!polo){
  surface(torso,ivory,32,10,(u,v)=>[(2*u-1)*(.012+.329*v),-1.588+.405*v-.118*sin(pi*u)*v,.54-.1*v-.068*v*(2*u-1)**2])
  sweep(torso,edge,[[0,-1.552,.516],[0,-1.948,.531],[0,-2.543,.445],[0,-2.858,.421],[0,-3.132,.433]],.029)
 }else for(let i=0;i<3;i++)orb(torso,ivory,0,-1.439-i*.136,.435+i*.043,.025,.024,.021)
 const insignia=mesh(torso,new T.PlaneGeometry(.272,.274),0xffffff,.472*w,-1.776,.459,{map:texturaEscudo(a.traje==='radio'?'radio':'ministerio'),transparent:true,depthWrite:false,roughness:.87})
 insignia.rotation.y=.267
 if(polo){
  const back=mesh(torso,new T.PlaneGeometry(.694,.47),0xffffff,0,-1.882,-.526,{map:texturaEspalda(a.traje),transparent:true,depthWrite:false})
  back.rotation.y=pi
 }
 const trouser=a.pants
 const boot=a.shoes
 if(a.traje==="honor"||a.traje==="graduacion"){
  lathe(torso,shirt,[[.04,-3.57,.05],[.914,-3.554,.568],[.887,-3.344,.529],[.738,-2.883,.411],[.726,-2.599,.427]])
  for(const side of [-1,1]){
   sweep(torso,gold,[[side*.324,-1.088,.235],[side*.367,-1.438,.457],[side*.331,-1.94,.514],[side*.29,-2.74,.449],[side*.318,-3.195,.539]],[.046,.088,.078,.085,.084],.26)
   orb(torso,edge,side*.313,-3.126,.547,.072,.026,.034)
  }
 }
 if(a.traje==="bosque"||a.traje==="mision"){
  sweep(torso,0x653222,[[-.64,-1.294,.237],[-.502,-1.649,.477],[0,-2.18,.513],[.64,-2.746,.298]],.096,.61)
  orb(torso,0x804524,.762,-2.839,.224,.381,.328,.157,.23)
  orb(torso,0xba6c31,.777,-2.727,.257,.36,.186,.156,.23)
  orb(torso,gold,.779,-2.789,.41,.057,.057,.021)
 }
 // Reutilizamos el dibujo, la cinta y el metal de cada premio de la colección.
 const estola=a.traje==="honor"||a.traje==="graduacion"
 const morral=a.traje==="bosque"||a.traje==="mision"
 const pins=a.acc==="insignia"?["pecho:boton-libro",...a.pins]:a.pins
 for(const [i,id] of pins.entries()){
  const pieza=prendedor(id)
  if(!pieza)continue
  const pin=pieza.objeto
  // Los materiales de metal del catálogo pertenecen también a otras escenas.
  pin.traverse(o=>{
   if(!o.material)return
   if(!pieza.propios?.includes(o.material))o.material=o.material.clone()
   o.material.metalness=Math.min(.32,o.material.metalness)
  })
  const x=(estola?.524:.445)+.149*(i%2)
  pin.position.set(-w*x,-1.714-.287*Math.floor(i/2),.528*sqrt(1-(x/.91)**2)+(morral?.108:.016))
  pin.rotation.y=-.34-.107*(i%2)
  pin.scale.setScalar(3.85)
  torso.add(pin)
 }
 const pelvis=group(base,0,0,0)
 const ring=mesh(torso,new T.TorusGeometry(.706,.034,10,62),edge,0,-3.11,0)
 ring.rotation.x=pi/2;ring.scale.set(w*1.025,.60,1)
 lathe(pelvis,trouser,[[.093,-3.493,.112],[.343,-3.434,.345],[.582,-3.386,.396],[.731,-3.26,.409],[.709,-3.115,.39],[.621,-3.088,.327]].map(([x,y,z])=>[x*w,y,z]))
 for(const s of [-1,1]){
  const x=.535*w*s,z=s*.156
  sweep(pelvis,trouser,[[s*.354*w,-3.172,0],[s*.376*w,-3.735,.018],[x-.04,-4.586,z+.108],[x,-5.227,z+.015],[x,-5.91,z]],[.356*w,.364*w,.259,.251,.194],.987)
  const shoe=group(pelvis,x,-6.092,z);shoe.rotation.y=s*.22
  orb(shoe,boot,0,.141,0,.252,.335,.292)
  orb(shoe,boot,0,.031,.145,.288,.264,.509)
  orb(shoe,ivory,0,-.088,.158,.302,.187,.52)
  for(let k=0;k<3;k++)sweep(shoe,ivory,[[-.143,.213-k*.024,.267+k*.09],[0,.265-k*.023,.321+k*.09],[.143,.213-k*.024,.267+k*.09]],.018)
 }
 head.rotation.z=f?-.052:.033
 return {base,head,eyes,free(){base.removeFromParent();base.traverse(o=>{if(o.geometry!==esfera)o.geometry?.dispose();o.material?.dispose()})}}
}
