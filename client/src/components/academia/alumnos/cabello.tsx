import type { Tinta } from "./tintas";
type Pelo = { corte: string; h: Tinta; diadema?:boolean };
type Mecha = { h:Tinta; t?:string };

function Onda({h,t}:Mecha) {
  return <g transform={t}>
    <path d="M-56 5 Q-50 16 -29 3 C-10 -12 0 -29 22 -27 Q50 -26 50 -4 Q48 2 44 6 Q45 -8 33 -8 C10 -11 7 19 -25 22 Q-48 24 -56 5Z" fill={h.base} stroke={h.profundo} strokeWidth="2.5"/>
    <path d="M-52 10 Q-32 26 -7 7 C10 -6 14 -16 31 -14 Q38 -14 44 -7 Q27 -13 15 0 C-9 26 -38 30 -52 10Z" fill={h.sombra}/>
    <path d="M-35 9 C-11 4 -8 -24 23 -24 Q41 -22 46 -11 Q20 -34 1 -5 L4 -15 Q-16 8 -35 9" fill={h.luz}/>
    <path d="M-38 14 Q-19 18 0 -6 M19 -10 Q39 -19 46 0" fill="none" stroke={h.profundo} strokeWidth="1.3"/>
    <path d="M-51 9 Q-41 16 -25 4 M11 -23 Q21 -27 30 -24" fill="none" stroke="#ffdb8c" strokeWidth="1.7" opacity=".75"/>
  </g>;
}

function Bucle({h,t}:Mecha) {
  return <g transform={t}>
    <path d="M-7 -11 C-5 -20 9 -19 12 -11 C25 -9 23 10 12 13 Q2 21 -8 14 Q-24 13 -19 0 Q-18 -10 -7 -11Z" fill={h.base} stroke={h.profundo} strokeWidth="1.9"/>
    <path d="M-12 10 C-5 12 5 9 4 2 Q4 -4 -3 -1 Q7 -13 11 -2 C14 9 0 22 -12 10Z M9 12Q18 8 15 -7 Q25 4 9 12" fill={h.sombra}/>
    <path d="M-16 2 Q-13 -9 -5 -8 Q-3 -18 7 -13 Q-4 -11 -3 -5 Q-13 -4 -16 2" fill={h.luz}/>
    <path d="M-15 -4Q-12 -9 -6 -9" fill="none" stroke="#ffd990" opacity=".48" strokeWidth="1.7"/>
  </g>;
}

function Trenza({h,t,n=8}:Mecha & {n?:number}) {
  return <g transform={t}>
    {Array.from({length:n},(_,i)=><g key={i} transform={"translate(0 "+(i*12)+") scale("+(i%2===0?1:-1)+" 1)"}>
      <path d="M-9 -8 Q16 0 9 14 Q-9 12 -9 -8Z" fill={h.base} stroke={h.profundo} strokeWidth="2.1"/>
      <path d="M-6 -4Q5 2 6 8 Q-2 5 -6 -4" fill={i%2===0?h.luz:h.sombra}/>
    </g>)}
  </g>;
}

const rizos="M-86 13 Q-105 -6 -100 -39 Q-104 -64 -77 -80 Q-69 -109 -38 -105 Q-9 -123 15 -104 Q52 -108 72 -80 Q105 -66 97 -33 C110 -4 91 35 80 45 L18 69 -64 64Z";
const melena="M-78 87 Q-99 105 -121 95 Q-106 94 -101 79 C-158 79 -156 42 -144 31 Q-149 50 -131 49 C-151 24 -129 6 -136 -16 Q-130 -7 -127 1 C-118 -42 -105 -52 -91 -68 Q-68 -105 -48 -137 C-16 -195 -45 -165 -16 -216 L55 -195 C117 -157 91 -123 124 -90 Q139 -78 132 -55 Q134 -73 118 -77 C139 -36 176 -48 156 0 Q145 20 163 31 Q142 34 137 23 Q156 74 99 88 Q84 97 52 90Z";
const cogote="M-79 -8 Q-86 -87 -19 -93 Q58 -100 67 -43 Q76 -9 60 19 L48 4 -39 32 Q-54 55 -71 59 L-65 51 Q-81 51 -84 28Z";

/** Lo que cae detrás de los hombros se dibuja antes de la ropa. */
export function FondoPelo({corte,h}:Pelo) {
  const largo=["noemi0","noemi1","ines0","miriam0"].includes(corte);
  const bob=["sara1","miriam1"].includes(corte);
  const alto=["ruth0","sara0"].includes(corte);
  return <g fill={h.sombra} stroke={h.profundo} strokeWidth="3.1" strokeLinejoin="round">
    {largo && (corte==="noemi1" ?
      <g>
        <path d="M-65 -56 Q-83 -39 -87 12 C-98 110 -173 116 -151 214 Q-139 239 -117 232 L78 157 Q118 170 126 140 Q137 122 118 85 C92 39 93 -42 56 -59Z"/>
        <path d="M-62 -48 C-89 13 -67 79 -132 146 Q-161 176 -138 215 Q-140 179 -124 168 C-57 114 -76 66 -25 27 L-48 -58 M54 -50 C77 30 55 69 114 129 Q119 135 115 147 C145 127 76 86 78 -1Z" fill={h.base} stroke="none"/>
        <path d="M-75 -39 C-93 20 -74 79 -135 151 M62 -40 C88 26 65 40 108 111" stroke={h.luz} strokeWidth="3.4" fill="none"/>
      </g>
      : <g>
        <path d={melena} transform="translate(-14 102) scale(.98 .93)" fill={h.sombra} />
        {[-1,1].map(d=><g key={d} transform={"scale("+d+" 1)"}>
          <path d="M56 -49 Q102 -40 104 -1 C103 27 139 39 127 75 Q146 80 137 96 Q131 78 119 78 Q155 121 121 139 Q138 126 115 109 Q103 97 100 81 C100 50 64 66 73 26Z" fill={h.base}/>
          <path d="M83 -25 C109 0 81 10 108 29 Q133 49 119 73 Q121 51 93 35 Q79 23 89 11Z" fill={h.luz} stroke="none"/>
          {[0,1,2].map(i=><Onda key={i} t={"translate("+(89+i*14)+" "+(34+47*i)+") rotate("+(110+i*7)+") scale(.86 .8)"} h={h}/>)}
          {corte==="noemi0" && [0,1,2].map(i=><Bucle key={"c"+i} t={"translate("+(83+i*15)+" "+(84+i*28)+") rotate("+(69*i)+") scale(1.65)"} h={h}/>)}
          {corte==="noemi0" && [0,1,2,3,4,5].map(i=>
            <Bucle key={i} t={"translate("+(98+Math.sin(i*.54)*54)+" "+(7+32*i)+") rotate("+(i*42)+") scale(1.52)"} h={h}/>)}
        </g>)}
        <Onda h={h} t="translate(-111 156) scale(1.1) rotate(-40)"/>
      </g>)}
    {corte==="ines1" && [-1,1].map(d=><g key={d} transform={"scale("+d+" 1)"}>
      <path d="M41 -43 Q93 -35 84 30 Q76 57 105 75 L81 94 Q44 63 41 37Z"/>
      <Trenza h={h} n={8} t="translate(79 43) rotate(-27) scale(1.77)"/>
    </g>)}
    {bob && <g>
      <path fill={h.base} d={corte==="sara1"?"M-57 -59 Q-80 -48 -81 -5 C-88 23 -125 81 -58 93 Q-39 97 -11 80 L16 76 Q102 111 82 26 Q72 -51 43 -60Z":"M-62 -65 Q-82 -53 -85 15 Q-86 80 -102 82 Q-85 99 -47 95 Q-14 83 6 84 Q73 97 91 80 Q81 74 79 18 Q74 -61 49 -70Z"}/>
      <path d="M-76 -16 Q-88 22 -90 54 Q-87 36 -73 28 L-73 63 Q-60 46 -63 36Z M58 1Q79 41 68 73Q88 49 67 -15Z" stroke="none" fill={h.luz}/>
      <path d="M-73 29 Q-90 89 -29 83 L46 73 Q74 70 71 44 L60 4Z" stroke="none" />
    </g>}
    {alto && <g transform="translate(-47 -85) rotate(-22)">
      <ellipse rx="50" ry="43" fill={h.base}/>
      {corte==="ruth0" ? [0,1,2,3,4].map(i=><Trenza t={"translate("+(-35+i*17)+" "+(-21-Math.sin(i*.79)*13)+") rotate(14) scale(.99)"} n={5} h={h} key={i}/>)
        : <><Onda h={h} t="translate(5 -9) rotate(-11) scale(.85)"/><Onda h={h} t="translate(-5 7) rotate(159) scale(.9 .88)"/></>}
      <path d="M-31 27Q0 42 38 19L36 33Q-4 52 -31 34Z" fill="#f6ad34" strokeWidth="1.7"/>
    </g>}
    {corte==="ester0" && <g transform="translate(-90 43)">
      <circle r="39" fill={h.base}/><Onda h={h} t="rotate(-60) scale(.76)"/><Onda h={h} t="translate(9 5) rotate(120) scale(.64)"/>
    </g>}
    {corte==="ruth1" && <g>
      <path d={rizos} fill={h.base}/>
      {Array.from({length:18},(_,i)=><Bucle key={i} h={h} t={"translate("+(93*Math.cos(.58+i*.235))+" "+(-21+76*Math.sin(.58+i*.235))+") rotate("+(28*i)+") scale(1.42)"}/>)}
    </g>}
    {!["joel0","joel1","samuel0","samuel1","elias1","david1","mateo1","ruth0","ester1"].includes(corte) && <path d={cogote}/>}
  </g>;
}

const baseCorta="M-67 2 Q-66 -4 -76 -8 C-87 -44 -71 -95 -7 -93 C42 -93 71 -65 61 -8 L54 -3 C53 -46 30 -57 17 -56 Q-20 -55 -44 -44 Q-59 -33 -56 13Z";
const lateral="M-76 -1 Q-99 -69 -48 -88 Q-9 -107 28 -86 Q65 -71 70 -26 L61 -4 Q50 -51 18 -56 Q-9 -42 -37 -31 Q-56 -29 -58 10Z";
export function FrentePelo({corte,h,diadema}: Pelo) {
  const rizo=["samuel0","joel0","andres1","ruth1"].includes(corte);
  const liso=["mateo1","david1","elias1","joel1","samuel1"].includes(corte);
  const corto=["elias1","joel1"].includes(corte);
  const largo=["noemi1","ines1","miriam1","sara1"].includes(corte);
  const limpio=corte==="samuel1" || corte==="ruth0";
  const suelto=["ines0","miriam0","ester0","ester1","sara0"].includes(corte);
  return <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.6" fill={h.base} stroke={h.profundo}>
    <path d={largo||suelto?lateral:baseCorta} fill={liso||rizo?h.sombra:h.base}/>
    <path d="M-57 6L-65 -12Q-74 -13 -77 -25L-73 -17 Q-70 -19 -58 -30Z" fill={h.sombra} stroke="none"/>
    {liso && <g>
      <path d="M-78 -21Q-65 -24 -54 -31L-58 9L-67 -4L-76 -8Z" stroke="none" fill={h.base}/>
      <path d="M-75 -18L-66 -21 M-68 -15 L-60 -18 M-68 -26 L-63 -28" fill="none" stroke={h.luz} strokeWidth="1.35"/>
      <path d="M-77 -50Q-52 -54 -41 -43" fill="none" stroke="#fcd494" strokeWidth="2.2"/>
      {!corto&&!limpio&&<g>
        <path d="M-56 -40 Q-65 -69 -23 -91 C4 -110 60 -101 63 -55 Q56 -72 27 -61 Q-7 -64 -56 -40Z"/>
        <path d="M-50 -46 Q-28 -88 25 -79 Q6 -75 -5 -68 Q20 -76 41 -66 Q7 -67 -50 -46" stroke="none" fill={h.luz}/>
        <path d="M-42 -54Q-7 -89 39 -82M-55 -61Q-22 -92 8 -91" fill="none" stroke={h.sombra} strokeWidth="2"/>
        {corte==="david1" && <Onda t="translate(2 -66) rotate(192) scale(1 .67)" h={h}/>}
      </g>}
      {corto && <path d="M-73 -52Q-33 -110 26 -84Q-5 -81 -36 -63L-20 -67 -51 -50Z" fill={h.base} stroke="none"/>}
      {corte==="elias1" && Array.from({length:9},(_,i)=><Bucle key={i} h={h} t={"translate("+(-53+i*13)+" "+(-53-25*Math.sin(.39*i))+") rotate("+(16*i)+") scale(.67)"}/>)}
    </g>}
    {rizo && <g>
      {Array.from({length:12},(_,i)=><Bucle key={i} h={h} t={"translate("+(-68+i*11.6)+" "+(-47-39*Math.sin(.27*(i+.3)))+") rotate("+(31*i)+") scale("+(corte==="joel0"?.63:.99)+")"}/>)}
      {Array.from({length:8},(_,i)=><Bucle key={i} h={h} t={"translate("+(-59+i*15)+" "+(-43-21*Math.sin(i*.35+.25))+") rotate("+(17*i)+") scale("+(corte==="joel0"?.53:.8)+")"}/>)}
    </g>}
    {limpio && <g>{[0,1,2,3,4].map(i=>
      <Trenza key={i} n={5} h={h} t={"translate("+(-68+i*18)+" "+(-67-17*Math.sin(.79*i))+") rotate("+(-43-i*3)+") scale(.83 .81)"}/>)}
      {corte==="ruth0" && <Trenza n={7} t="translate(-65 -22) rotate(168) scale(1.05)" h={h}/>}
    </g>}
    {largo && <g>
      <path d="M-71 2 Q-94 -47 -65 -74 C-31 -107 -11 -93 5 -85 C34 -101 62 -75 65 -46 Q77 -22 69 12 L55 -11 Q49 -50 6 -62 C-25 -57 -49 -18 -71 2Z"/>
      <path d="M-77 -27Q-64 -71 -15 -81Q-44 -72 -52 -49Q-33 -72 -9 -70 Q-48 -53 -65 -19L-65 -35 -77 -12Z M15 -81 Q51 -80 58 -46 Q41 -69 20 -72 L36 -70Z" fill={h.luz} stroke="none"/>
      <path d="M4 -84L4 -63 M-69 -26Q-50 -62 -17 -69 M-65 -47Q-53 -75 -29 -81 M18 -66Q39 -64 54 -40" fill="none" stroke={h.sombra} strokeWidth="2"/>
      {corte==="sara1" && <Onda h={h} t="translate(-30 -52) rotate(-22) scale(1.1 .9)"/>}
    </g>}
    {suelto && <g>
      {corte==="sara0" ? <>
        <path d="M-74 -2 Q-86 -80 -29 -86 Q22 -102 48 -68 C35 -79 0 -75 -11 -61 Q-21 -28 -74 -2Z"/>
        <Onda t="translate(-40 -48) rotate(-23) scale(1.07 1.26)" h={h}/>
        <Onda t="translate(30 -65) rotate(59) scale(-.86 .65)" h={h}/>
      </> : corte==="miriam0" ? <>
        <path d="M-43 -82 Q14 -125 45 -68 Q35 -75 11 -68 Q-19 -13 -81 -27 Q-65 -30 -43 -82Z"/>
        <path d="M-52 -53 Q-20 -112 22 -83 Q-14 -85 -25 -66 L-21 -78 Q-35 -73 -52 -53Z" fill={h.luz} stroke="none"/>
        <Onda t="translate(-45 -49) rotate(-26) scale(1.4 .94)" h={h}/>
        <Onda t="translate(46 -51) rotate(54) scale(-1 .85)" h={h}/>
      </> : <>
        <Onda t={corte==="ines0" ? "translate(50 -52) rotate(57) scale(-1.07 .8)" : "translate(40 -57) rotate(78) scale(-1 .77)"} h={h}/>
        <Onda t="translate(-27 -64) rotate(-18) scale(1.26 1.2)" h={h}/>
        <Onda t="translate(-41 -37) rotate(-30) scale(1.15 .82)" h={h}/>
        {corte==="ines0" && <Onda t="translate(-43 -61) rotate(-35) scale(1.19 .84)" h={h}/>}
      </>}
      {corte!=="ester1" && <Onda t="translate(-79 -9) rotate(-65) scale(.98 .64)" h={h}/>}
      {corte==="miriam0" && <Onda t="translate(73 -5) rotate(55) scale(-1 .76)" h={h}/>}
    </g>}
    {corte==="noemi0" && <g>
      {[-1,1].map(d=><g key={d} transform={"scale("+d+" 1)"}>
        <Onda t="translate(64 -41) rotate(-109) scale(.92 1.06)" h={h}/>
        <Onda t="translate(78 0) rotate(-86) scale(.77 1.08)" h={h}/>
      </g>)}
      <Onda t="translate(-28 -61) rotate(-20) scale(.95)" h={h}/>
      {diadema && <><path d="M-76 2 C-119 -107 -3 -143 54 -65 Q-15 -111 -61 -37 Q-69 -25 -70 0Z" fill="#ef9a1f" stroke="#69291d"/>
      <path d="M-80 -37Q-59 -113 19 -89Q-40 -99 -80 -37" fill="#ffe080" stroke="none"/>
      <path d="M-75 -39Q-58 -91 1 -87" fill="none" stroke="#ffd057"/></>}
    </g>}
    {!largo && !suelto && !rizo && !limpio && !liso && corte!=="noemi0" && <g>
      <Onda h={h} t="translate(37 -59) scale(-.88 1) rotate(-43)"/>
      <Onda h={h} t="translate(-44 -51) rotate(-25) scale(.95 1)"/>
      {corte==="andres0" ? <g>
        {[0,1,2,3].map(i=><Onda h={h} key={i} t={"translate("+(-53+i*26)+" "+(-57-i*4)+") rotate("+(-52+i*4)+") scale(.71 .81)"}/>)}
      </g>:<g>
        <Onda h={h} t={corte==="elias0"?"translate(-11 -71) rotate(-8) scale(1.32 1.26)":"translate(-13 -78) rotate(6) scale(1.12 1.03)"}/>
        <Onda h={h} t={corte==="mateo0"?"translate(-31 -63) rotate(166) scale(.89 .91)":"translate(-27 -59) rotate(-13) scale(1.1 .87)"}/>
        {corte==="david0" && <Onda h={h} t="translate(-46 -47) rotate(-9) scale(1 .76)"/>}
      </g>}
    </g>}
  </g>;
}

/** Mechones que sujetan parcialmente patillas, cintas y hojas. */
export function Patillas({h,corte}:Pelo) {
  return <g fill={h.base} stroke={h.profundo} strokeWidth="1.5" strokeLinecap="round">
    {["ines0","noemi0","sara0","ester0","miriam0"].includes(corte) &&
      <path d="M-72 -29 Q-75 -17 -64 -11 C-54 -6 -61 10 -50 16 Q-55 12 -55 -1 Q-52 -15 -59 -20Z" />}
    {["sara0","ester0"].includes(corte) && <path d="M63 -24 Q84 -13 67 11 Q58 20 66 32 Q74 43 66 54 Q81 45 69 26 Q65 21 71 11 Q91 -13 65 -35" />}
    {corte==="ruth0" && <><Trenza h={h} t="translate(-71 -44) rotate(-14) scale(.44)" n={13}/><Trenza h={h} t="translate(60 -35) rotate(-9) scale(.4)" n={22}/></>}
    {corte==="noemi1" && <path d="M-55 -35 Q-64 -21 -60 1 Q-57 33 -77 58 Q-63 28 -71 2 L-66 -33" />}
  </g>;
}
