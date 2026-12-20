import { COLORES_OJOS_3D, COLORES_PELO_3D, type Aspecto } from "@shared/academia-personaje";
import type { RetratoAlumno } from "@shared/academia-retratos";
import type { Zonas } from "./zonas";

type RGB = [number, number, number];
const rgb = (s: string): RGB => [parseInt(s.slice(1,3),16), parseInt(s.slice(3,5),16), parseInt(s.slice(5,7),16)];
const limite = (v: number) => Math.max(0, Math.min(1, v));
// Los tonos del selector bajo la luz cálida del patio.
const PIELES = ["#ffe2c6","#ffc596","#ffb37b","#fca369","#ed8e58","#d87c4b","#c96940","#ae5632","#864021","#642b16"];
export const TEJIDOS: Record<string,string> = {
  estudio:"#ead3ac", bosque:"#557249", marino:"#335586", grana:"#932c48",
  radio:"#932a43", honor:"#653792", graduacion:"#232c52",
  "piernas:estudio-oscuro":"#323749", "piernas:camino":"#576448", "piernas:camino-arena":"#c6a879",
  "piernas:camino-jacinto":"#425688", "piernas:camino-grana":"#923349",
  "pies:botas-oscuras":"#3d302d", "pies:camino":"#92603c", "pies:camino-arena":"#d2b98a",
};

function mezclar(p: Uint8ClampedArray, i: number, c: RGB, k: number) {
  for (let j=0;j<3;j++) p[i+j] += (c[j]-p[i+j])*k;
}

/** Remapea sombras, medios tonos y brillos por separado, conservando
 * costuras, mechones y pliegues. Cada tabla se calcula una vez por material. */
function paleta(hex: string | undefined, luz: number) {
  if (!hex) return;
  const base = rgb(hex);
  const tabla: RGB[] = [];
  for (let i=0;i<256;i++) {
    const sombra = Math.pow(Math.min(1,i/luz),.86);
    const brillo = Math.pow(Math.max(0,(i-luz)/(255-luz)),1.12);
    tabla.push(base.map((v,j) => v*sombra+(255-j*9-v)*brillo) as RGB);
  }
  return tabla;
}

function iris(datos: ImageData, x: number, y: number, color: number) {
  const {data:p,width:w} = datos;
  const tabla = paleta(COLORES_OJOS_3D[color]?.color ?? "#754026",54)!;
  for (let v=-10;v<=10;v++) for (let u=-10;u<=10;u++) {
    const i=((y+v)*w+x+u)*4;
    const d = Math.hypot(u,v*.96);
    // Conservar pupila, borde, esclerótica y los reflejos pintados.
    if (d<3.2 || d>9.8 || p[i+1]>151 || p[i+2]>155) continue;
    const l = (p[i]+2*p[i+1]+p[i+2])>>2;
    const k = limite((d-3.2)*.9)*limite(9.8-d)*limite(l/17);
    mezclar(p,i,tabla[Math.min(240,l+20)],k);
  }
}

function ceja(datos: ImageData, x: number, y: number, ang: number, estilo: number) {
  if (!estilo) return;
  const {data:p,width:w}=datos;
  const inicio=(y-17)*w*4;
  const zona=p.slice(inicio,inicio+34*w*4);
  for(let u=-19;u<=19;u++) {
    const eje=ang*u + .009*u*u-1;
    for(let v=-13;v<=13;v++) {
      const d=v-eje;
      const fuerza=limite((19-Math.abs(u))/4)*limite((11-Math.abs(d))/3);
      if (!fuerza) continue;
      const i=((y+v)*w+x+u)*4;
      const delta=estilo===1 ? d*.65 : estilo===2 ? -d*.37 : 4.4*(1-u*u/270);
      const k=limite((16-Math.abs(v+delta))/2)*fuerza;
      const t=Math.min(32,Math.max(0,17+v+delta));
      const j=(Math.floor(t)*w+x+u)*4;
      const f=t%1;
      for(let c=0;c<3;c++){
        let valor=zona[j+c]*(1-f)+zona[j+c+w*4]*f;
        if(estilo===2 && valor<97) valor*=.78;
        if(estilo===1) valor=valor*.85+p[i+c]*.15;
        p[i+c]+=(valor-p[i+c])*k;
      }
    }
  }
}

/** Cada modificación se calcula desde la lámina limpia, nunca sobre el cambio anterior. */
export function personalizar(ctx: CanvasRenderingContext2D, origen: number, a: Aspecto,
  modelo: RetratoAlumno, z: Zonas, uniforme: boolean, desfaseCara: number) {
  const id=modelo.id;
  const {width:w,height:h}=ctx.canvas;
  const datos=ctx.getImageData(0,0,w,h);
  const p=datos.data;
  const piel=paleta(a.piel!==modelo.piel ? PIELES[a.piel] : undefined,z.luz[0]);
  const pelo=paleta(a.colorPelo!==modelo.colorPelo ? COLORES_PELO_3D[a.colorPelo]?.color : undefined,z.luz[1]);
  const ropa=paleta(TEJIDOS[a.traje ?? ""],uniforme ? 42 : z.luz[2]);
  const piernas=paleta(TEJIDOS[a.piernas],z.luz[3]);
  const pies=paleta(TEJIDOS[a.pies],z.luz[4]);
  const [x1,y1,x2,y2]=z.ojos;
  const [b1,c1,b2,c2]=z.cejas;
  if (piel || pelo || ropa || piernas || pies) {
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate(-origen,0);
    // Una sola lectura de píxeles para todas las zonas, incluso en teléfonos.
    const zona=(d:string,n:number)=>{
      ctx.fillStyle="rgb("+n+",0,0)";
      ctx.fill(new Path2D(d));
    };
    zona(z.pantalon,40);
    if (uniforme) {
      if (id==="ester") zona("M1050 897L1119 537 1387 538 1435 890Z",40);
      if (id==="ruth") zona("M693 615L736 511 840 509 860 610Z",40);
      if (id==="mateo") zona("M210 515H397V590H210Z",40);
      if (id==="noemi") zona("M560 938L667 613 744 574 755 859 643 948Z",40);
    }
    zona(z.zapatos,80);
    zona(z.manos,120);
    ctx.translate(desfaseCara,0);
    zona(z.pelo,160);
    zona(z.cara,200);
    // Probabilidad de piel en la frontera con el peinado. El contorno de la
    // cara cambia unos píxeles con el flequillo, las sienes y el corte.
    ctx.globalCompositeOperation="source-over";
    const region=new Path2D(z.cara);
    ctx.filter="blur(6px)";
    ctx.fillStyle="#00ff00";
    ctx.fill(region);
    ctx.filter="none";
    ctx.restore();
    const mask=ctx.getImageData(0,0,w,h).data;
    for(let i=0;i<p.length;i+=4) {
      if(p[i+3]<8)continue;
      const r=p[i],g=p[i+1],b=p[i+2];
      const l=(r+2*g+b)>>2;
      const x=(i>>2)%w+origen, y=Math.floor((i>>2)/w);
      const m=mask[i]+mask[i+1]*.8;
      const cabeza=m>140 || mask[i+1]>18;
      const u=x-desfaseCara;
      const calido=r-g>15 && g-b>6;
      const verde=g>r && b>r-4 && g>b-6;
      if (cabeza || m>100) {
        if (!cabeza) {
          if(piel && calido) mezclar(p,i,piel[l],.95*limite((r-g-12)/24)*limite((r-g+22-(g-b))/24));
          continue;
        }
        const centro=mask[i+1]/255;
        const rb=r-b, rg=r-g, gb=g-b;
        const saturacion=limite((rb-16)/37);
        const dorado=limite((gb-.93*rg-3)/28)*limite((r-120)/40);
        const enCuello=y>y1+52 && centro>.4;
        const ojo=Math.min(((u-x1)/15)**2+((y-y1)/10)**2,((u-x2)/14)**2+((y-y2)/10)**2);
        const cejas=Math.min(((u-b1)/20)**2+((y-c1)/10)**2,((u-b2)/19)**2+((y-c2)/10)**2);
        const debajo=y>y1+12 && y<y1+88;
        const barba=modelo.barba && debajo && u>x1-30 && u<x2+36;
        // Gafas, pestañas, comisuras y cejas conservan sus trazos oscuros.
        const trazo=limite((l-z.luz[0]*.27)/(z.luz[0]*.32));
        const protegido=ojo<1.7 || cejas<1.5 || barba;
        const enOjo=limite((1.7-ojo)*1.6);
        const rasgo=limite((1.5-cejas)*1.5);
        const rasurado=barba ? limite((.91-rg/(g+1))/.46)*limite((88-rg)/51) : 0;
        let afinidad=centro;
        if(id==="andres" || id==="ester"){
          afinidad=limite((rg-23)/28);
        }else if(id==="ines" || id==="david"){
          afinidad=limite((g-107)/40)*limite((b-38)/42);
        }else{
          afinidad=limite((r-z.luz[0]*.76)/(z.luz[0]*.32))*saturacion;
        }
        let esPiel=limite(centro*1.36+afinidad*1.15-.73);
        if(y>y1+64)esPiel=limite((centro-.28)*3.2);
        if(centro<.12) esPiel=0;
        if(centro>.88 || (centro>.32 && protegido))esPiel=1;
        if (enCuello && calido) esPiel=1;
        if (id==="samuel" && y>150 && gb>.56*rg && r>120) esPiel*=limite((rg-gb-3)/25);
        const peloPermitido=!(barba || verde || (protegido && centro>.25));
        const oro=id==="noemi" && !a.peinado && y<y1-7 && u>684 && u<834;
        const ponderacionOro=oro ? limite((g-64)/70)*limite((gb-20)/45) : 0;
        if(pelo && peloPermitido && b<g+12 && (mask[i]>115 || centro>.55) && (centro<.98 || y<y1+56)) {
          const peso=(1-esPiel)*(1-ponderacionOro)*(id==="david" || y<y1+5 ? 1 : 1-dorado);
          const brillo = modelo.colorPelo===8 && a.colorPelo<8 ? Math.max(0,l-z.luz[1]) : 0;
          mezclar(p,i,pelo[l-Math.round(brillo*.48)],peso*.97);
        }
        if(piel && esPiel>0 && !verde){
          const brillo=limite((255-g)/24);
          const borde=1-Math.max(enOjo,rasgo)*(1-trazo);
          const labio=debajo && u>x1-9 && u<x2+9 && y<y1+61 ? limite((rg*.48-gb)/36) : 0;
          const detalle=(1-rasurado)*(1-.55*labio)*(1-dorado)*borde;
          const peso=esPiel*saturacion*brillo*detalle*limite((l-14)/28);
          const tono=piel[l];
          const matiz=limite((rg-75)/48)*limite((40-gb)/25);
          mezclar(p,i,tono,peso*.91);
          p[i]+=matiz*10*peso;
          p[i+2]+=matiz*6*peso;
        }
        continue;
      }
      if(m>60) {
        if(pies) mezclar(p,i,pies[l],.92);
        continue;
      }
      if(uniforme && verde && y<595){
        if(ropa) mezclar(p,i,ropa[l],.97);
        continue;
      }
      const frio=b>=g && b>r-14;
      const vino=b>g-6 && r>b+4;
      const pantalonClaro=id==="mateo" || id==="elias" || id==="ruth" || id==="andres";
      if((m>20 || (id==="ester" && y>528 && y<910 && uniforme)) && (pantalonClaro ? r>g && g>b : id==="ester" ? vino : frio)){
        if(piernas) mezclar(p,i,piernas[l],.95);
        continue;
      }
      if(uniforme || !ropa || y<154 || y>(id==="ester"?702:621)) continue;
      const tela=id==="david" ? r>g && l>110 && g-b>8 && (x>227 || x>145 && y<455)
        : id==="ines" ? g-b>.77*(r-g) && r-g>30 && b<95
        : id==="sara" || id==="noemi" || id==="ruth" || id==="joel" ? vino && y<=(id==="noemi"?350:570)
        : frio && !(id==="samuel" && x<1145);
      if(tela) mezclar(p,i,ropa[l],.95);
    }
  }
  const dx=desfaseCara-origen;
  if(a.ojos!==modelo.ojos){
    iris(datos,x1+dx,y1,a.ojos);
    iris(datos,x2+dx,y2,a.ojos);
  }
  const ang=(c2-c1)/(b2-b1);
  ceja(datos,b1+dx,c1,ang,a.cejas??0);
  ceja(datos,b2+dx,c2,ang,a.cejas??0);
  ctx.putImageData(datos,0,0);
}
