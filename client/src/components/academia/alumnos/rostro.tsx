import { useId } from "react";
import type { PropsCuerpo, Tinta } from "./tintas";

// El punto (0,0) está entre las pupilas. La mandíbula, los pómulos, la mirada y el gesto
// distinguen a cada estudiante, incluso si dos eligen los mismos colores y el mismo corte.
const CARAS: Record<string, [mandibula: string, ancho: number, alto: number, nariz: number, sonrisa: number]> = {
  mateo: ["C-55 53 -28 70 -8 75 Q10 80 22 72 C42 55 53 33 54 10",1,1,1,1],
  noemi: ["C-54 51 -22 71 4 73 Q18 74 29 62 C45 45 56 32 55 11",1.1,1.08,.93,1],
  samuel:["Q-54 51 -27 63 Q-4 73 19 71 Q33 68 44 48 Q57 27 54 11",1.01,.91,1.19,.86],
  sara:  ["C-54 46 -32 72 3 76 Q16 78 29 69 C46 51 57 30 54 11",1.02,1.04,.86,.94],
  elias: ["C-57 54 -43 64 -15 73 Q15 82 33 67 C53 54 57 31 55 11",.99,.94,1.12,.9],
  ines:  ["C-53 45 -32 67 5 72 Q22 75 37 54 Q56 33 54 11",1.12,1.13,.94,.91],
  david: ["C-54 50 -24 72 -1 75 Q18 78 27 70 Q52 43 54 11",1.04,.97,.96,1.15],
  ruth:  ["Q-50 56 -17 70 Q1 78 18 74 C36 68 57 31 55 11",1.14,1.05,1.02,1.01],
  andres:["C-56 55 -34 69 -11 74 C38 88 57 54 55 11",.94,.78,1.18,1.05],
  miriam:["Q-54 50 -18 70 Q5 79 22 72 Q49 56 55 11",1.09,1,.92,1.06],
  joel:  ["Q-52 58 -27 68 L2 76 Q21 79 34 68 Q56 43 54 11",1,.9,1.09,.95],
  ester: ["C-56 48 -32 68 -3 76 Q23 82 36 63 Q57 36 55 11",1.04,.96,1,.98],
};
const TRAZO = "#33151e";
const pestaña = "#27121a";

function Ojo({lado, mujer, iris, ancho, alto, recorte}: {
  lado: number; mujer: boolean; iris: Tinta; ancho: number; alto: number; recorte: string;
}) {
  const interior = "M-14 4 C-11 -12 8 -15 15 -1 Q14 6 7 9 Q-5 13 -14 4Z";
  return <g transform={"translate("+25*lado+" "+(lado===1 ? -.35 : 0)+") scale("+((lado===1 ? -.92 : 1)*ancho)+" "+alto+")"}>
    <defs><clipPath id={recorte}><path d={interior}/></clipPath></defs>
    <path d="M-16 2 Q-14 -15 4 -13 Q12 -12 16 1 C10 -7 -6 -9 -16 2" fill="#651e28" opacity=".2" />
    <path d="M-14 -5 Q-5 -17 8 -11" stroke="#61131b" opacity=".55" strokeWidth="1.15" fill="none"/>
    <path d={interior} fill="#fff9e8"/>
    <g clipPath={"url(#"+recorte+")"}>
      <ellipse cy="-.7" rx="9.45" ry="10.65" fill="#29141b"/>
      <ellipse cy="-.1" rx="7.95" ry="9.25" fill={iris.base}/>
      <path d="M-7 3 Q0 9 7 3 Q5 9 0 9 Q-5 9 -7 3" fill={iris.luz}/>
      <path d="M-14 -10 H15 V2 Q1 -7 -15 2Z" fill="#371a32" opacity=".37"/>
      <ellipse cx={lado*.62} cy="-.6" rx="5.25" ry="7.15" fill="#160c18"/>
      <circle cx={lado*3.7} cy="-4.2" r="2.55" fill="white"/>
      <circle cx={-lado*3.5} cy="4.3" r="1.13" fill="#fff2cc"/>
    </g>
    <path d="M-13 5 Q-7 11 4 10 Q-8 13 -13 5" fill="#5b2228" />
    <path d={mujer
      ? "M-21 -5 Q-17 -1 -14 -4 C-6 -15 9 -13 16 0 Q4 -14 -12 2 L-14 5 Q-17 3 -20 1 L-16 1 Q-20 0 -21 -5 M-16 -8 Q-14 -5 -10 -6 L-13 -2 Q-17 -5 -16 -8"
      : "M-16 4 C-13 -12 7 -17 16 0 C6 -11 -7 -10 -14 5Z"} fill={pestaña} />
    <path d="M-11 10 Q-6 13 -1 13" fill="none" stroke="#fff0bb" strokeWidth="1.2" opacity=".53"/>
  </g>;
}

function Cejas({a,p,id}: PropsCuerpo) {
  const estilo = a.cejas ?? 0;
  const gruesa = a.base==="h" && !["david","mateo"].includes(id);
  const forma = [
    "M-18 6 Q-10 -9 11 -4 Q17 -2 15 4 C8 5 -6 -2 -18 6Z",
    "M-17 4 Q-5 -6 12 -2 Q16 -1 14 2 Q-4 -1 -17 4Z",
    "M-18 7 Q-12 -7 0 -6 L14 -4 Q18 2 14 5 L-6 2 Q-14 3 -18 7Z",
    "M-18 5 Q-9 -10 -2 -9 L14 -5 Q17 -2 14 1 L-3 -3 Q-10 -3 -18 5Z",
  ][estilo];
  return <>{[-1,1].map(lado=>
    <g key={lado} transform={"translate("+lado*26+" "+(-24+(lado>0&&["joel","sara","samuel","miriam"].includes(id)? -3:0))+") scale("+(lado===1 ? -.89 : 1)+" "+(gruesa?1.23:a.base==="m"?.74:1)+")"}>
      <path fill={p.pelo.sombra} stroke={p.pelo.profundo} strokeWidth="1.05" d={forma}/>
      <path fill="none" stroke={p.pelo.luz} strokeWidth=".85" opacity=".6" d={estilo===3?"M-10 -3L-3 -7 11 -4":estilo===1?"M0 -1L9 0":"M-10 -1 Q-3 -5 11 -2"}/>
    </g>)}</>;
}

function Boca({id,a,p}: PropsCuerpo) {
  const dientes=["mateo","noemi","samuel"].includes(id);
  const carmin=a.base==="m" && !dientes;
  const abierta=id==="samuel"?"M-28 -3 Q1 5 30 -2 Q19 11 -2 10 Q-21 8 -28 -3Z":"M-26 -4 Q1 4 28 -4 Q8 22 -12 13 Q-22 9 -26 -4Z";
  return <g transform={"translate(6 "+(dientes ? 38:40)+") rotate("+(["miriam","david","sara","ruth","ines"].includes(id)?-3:1)+") scale("+CARAS[id][4]+")"}>
    <path d="M-13 15 Q2 18 15 13 Q9 21 -7 19Z" fill={p.piel.profundo} opacity=".32"/>
    {dientes ? <>
      <path d={abierta} fill="#63212b" stroke="#681f1c" strokeWidth="2"/>
      <path d={id==="samuel"?"M-24 -1 Q0 4 26 0 Q19 7 1 8 Q-17 7 -24 -1":"M-23 -2 Q3 4 25 -2 L19 4 Q0 13 -19 5Z"} fill="#fffcf2"/>
      {id!=="samuel" && <path d="M-14 10 Q-2 6 10 12 Q-3 17 -14 10" fill="#e67367"/>}
      <path d="M-14 15 Q-3 20 9 16" fill="none" stroke="#ffe0ac" strokeWidth="1.6"/>
    </> : <>
      <path d="M-21 -1 Q-5 -3 0 -1 Q6 -4 22 -3 Q8 16 -6 10Z" fill={carmin?"#b13834":"#933c31"} opacity={carmin?.87:.47}/>
      <path d="M-12 4 Q2 7 16 1 Q4 14 -9 8Z" fill={carmin?"#f18466":p.piel.luz} opacity=".82"/>
      <path d="M-23 -3 Q-3 6 22 -5" stroke="#581e22" fill="none" strokeWidth="2.2"/>
      <path d="M-4 7 L3 6" fill="none" stroke="#ffe0b0" strokeWidth="1.6"/>
    </>}
    <path d={dientes?"M-29 -1q1 -4 5 -5 M25 -6q4 0 5 4":"M-25 -1q0 -3 4 -4 M20 -7q3 0 4 4"} fill="none" stroke={p.piel.profundo} strokeWidth="1.8"/>
  </g>;
}

function Barba({p:{pelo:h},id}:PropsCuerpo) {
  return <g fill={h.base} stroke={h.profundo} strokeWidth="1.7">
    {id==="joel" ? <path d="M-59 8 Q-49 31 -38 37 Q-15 53 1 51 L7 49 L13 52 Q42 48 54 24 Q60 55 30 72 C8 85 -28 76 -48 57 Q-60 40 -59 8Z"/> :
    <path d="M-61 11 Q-52 28 -50 27 L-48 23 Q-40 39 -22 45 Q-7 59 -1 49 Q5 54 13 49 Q15 57 27 52 Q48 44 54 20 L56 39 L53 38 Q53 61 35 71 L35 68 Q22 81 5 81 L-5 84 -5 81 Q-36 77 -50 57 L-51 60 Q-64 40 -61 11Z"/>}
    <path d="M-56 35 Q-49 47 -38 54 L-43 45 Q-31 55 -25 57 L-28 53 Q-16 68 -7 69 L-11 60 Q4 72 19 65 L15 70 Q33 67 43 58 Q25 83 -5 79 Q-52 71 -56 35" stroke="none" fill={h.sombra}/>
    <path d="M-29 49 Q-33 28 -10 30 Q1 32 6 30 Q13 30 24 28 Q43 25 39 45 Q35 34 26 35 Q7 40 5 35 Q2 40 -14 37 Q-25 36 -29 49Z"/>
    <path d="M-20 34L-9 33 M-36 50q2 7 8 10 M24 32l6 -1 M21 60l-6 5 M2 56l3 5 M39 52l-4 6" fill="none" stroke={h.luz} strokeWidth={id==="andres"?2.8:1.45} />
  </g>;
}

export function Rostro(props:PropsCuerpo) {
  const {id,p,a}=props;
  const s=p.piel;
  const mujer=a.base==="m";
  const [mandibula,ancho,alto,nariz] = CARAS[id];
  const marca="r"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
  const forma = [[ancho,alto],[1.12,.8],[.98,1.16],[1.03,.67]][a.formaOjos??0];
  const edad=a.edadVisual ?? (id==="andres"||id==="ester" ? 1 : undefined);
  const maduro=edad===1 || edad===2;
  const escala=edad===0 ? 1.08 : edad===2 ? .84 : 1;
  const silueta = "M-59 15 "+mandibula+" Q62 -52 22 -69 Q-21 -89 -54 -56 Q-76 -32 -59 15Z";
  return <g strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <clipPath id={marca+"cara"}><path d={silueta}/></clipPath>
      <radialGradient id={marca+"rubor"}>
        <stop stopColor={a.piel>6?"#e37254":"#e65849"} stopOpacity=".55"/>
        <stop offset="1" stopColor="#e9594d" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <path d="M50 8 C65 -16 73 9 61 24 Q57 34 48 31Z" fill={s.sombra} stroke={TRAZO} strokeWidth="2.6"/>
    <path d={silueta} fill={s.base} stroke={TRAZO} strokeWidth="2.8"/>
    <g clipPath={"url(#"+marca+"cara)"}>
      <path d="M-72 -13Q-48 -27 -28 -51 Q10 -42 40 -59 L36 -92 H-77Z" fill={s.sombra}/>
      <path d="M-46 -58 Q-66 -7 -44 30 Q-24 67 10 71 Q35 68 50 37 Q61 -9 44 -53 L70 -46 71 84 -70 92 -83 -47Z" fill={s.sombra}/>
      <path d="M-51 -19 Q-55 -7 -46 14 L-53 6 Q-51 19 -43 26 Q-62 18 -63 -9Z" fill={s.profundo} opacity=".48"/>
      <path d="M-33 -36 Q-10 -61 27 -46 Q16 -48 -1 -37Z M-39 21 Q-31 16 -22 18 Q-29 18 -36 23Z M33 17 Q45 14 46 10 Q46 17 33 17" fill={s.luz} opacity=".55"/>
      {[-1,1].map(d=><ellipse key={d} cx={d*35} cy={20} rx={22} ry={12} fill={"url(#"+marca+"rubor)"}/>)}
      {edad===2 && <g fill="none" stroke={s.profundo} opacity=".68" strokeWidth="1.35">
        <path d="M-24 -48 Q-6 -44 16 -48 M-19 -54 Q-2 -51 12 -54 M-43 15 Q-35 21 -24 16 M22 16 Q34 20 42 14 M-28 29 Q-37 40 -33 49 M33 28 Q41 37 39 44 M-9 59 Q2 62 13 58"/>
        {[-1,1].map(d=><path key={d} transform={"scale("+d+" 1)"} d="M45 3l7 -3 M45 6l8 2 M44 9l6 5"/>)}
      </g>}
      {maduro && <path d="M-17 -40 Q-4 -38 9 -40 M33 12q6 0 8 -3 M-36 12q4 3 9 3 M-24 33q-5 4 -6 10 M31 30q7 4 7 10" stroke={s.profundo} opacity=".6" fill="none" strokeWidth="1.05"/>}
      {(id==="ines" || id==="david") && [[-42,22],[-37,17],[-33,23],[-26,19],[-19,21],[-22,25],[28,20],[37,18],[42,22],[34,24]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.25" fill={s.profundo} opacity=".65"/>)}
      <Cejas {...props}/>
      {[-1,1].map(d=><Ojo key={d} lado={d} mujer={mujer} iris={p.iris} ancho={forma[0]} alto={forma[1]*escala} recorte={marca+"ojo"+d}/>)}
      <g transform={"translate(6 19) scale("+(nariz*(edad===0?.9:edad===2?1.09:1))+")"}>
        <path d="M3 -11 Q6 -6 10 -4 Q17 2 10 6 Q3 12 -8 7 Q-13 5 -12 1 Q-10 5 -1 3 Q12 1 6 -4Z" fill={s.sombra}/>
        <path d="M-10 5 Q-8 3 -5 5 M9 -4 Q17 3 8 5" fill="none" stroke={s.profundo} strokeWidth="1.5"/>
        <path d="M-5 -1 Q0 -5 5 -1 Q1 1 -5 -1" fill={s.luz}/>
        <ellipse cx="-1" cy="-2.1" rx="2.6" ry="1.15" fill="#fff9ce" opacity=".74"/>
      </g>
      <Boca {...props}/>
      <path d="M-3 61 Q6 59 12 61 Q6 64 -3 61" fill={s.luz} opacity=".62"/>
    </g>
    {a.barba && !mujer && <Barba {...props}/>}
    <path d="M-58 10 C-74 -15 -91 6 -80 22 Q-71 36 -57 33 L-51 25" fill={s.base} stroke={TRAZO} strokeWidth="2.5"/>
    <path d="M-75 18 Q-84 4 -72 5 Q-63 7 -61 22 Q-68 17 -71 24 Q-71 13 -67 14 Q-75 5 -75 18" fill={s.profundo}/>
    <path d="M-78 10Q-76 0 -67 4 M-72 27L-67 30" stroke={s.luz} fill="none" strokeWidth="2"/>
    {mujer && (id==="noemi"||id==="ruth"||id==="miriam" ? <>
      <ellipse cx="-66" cy="43" rx="9" ry="13" stroke="#703519" strokeWidth="6" fill="none"/>
      <ellipse cx="-66" cy="43" rx="9" ry="13" stroke="#ffb12c" strokeWidth="3.7" fill="none"/>
      <path d="M-74 46Q-78 34 -66 30" stroke="#fff1a1" strokeWidth="2.8" fill="none"/>
    </> : <g><circle cx="-65" cy="31" r={id==="ester"?7.8:4.4} fill="#f5a22b" stroke="#733220" strokeWidth="1.8"/><circle cx="-66" cy="29" r="2.2" fill="#fff5be"/></g>)}
  </g>;
}
