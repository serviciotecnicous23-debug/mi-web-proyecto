import { MAX_PECHO, type Aspecto } from "@shared/academia-personaje";

// Coordenadas locales, con el origen entre los ojos. Las piezas que abrazan el
// cráneo tienen un lado lejano detrás de la cabeza y otro próximo a la cámara.
type Capa = "fondo" | "sienes" | "frente" | "superior";
const tinta = "#37202a", cuero = "#663320", oro = "#f5b244", reflejo = "#ffed9b";
const azul = "#373653", azulClaro = "#575780", profundo = "#221d36";
const marfil = "#fff5cd", cobre = "#b85e23";

function Llama() {
  return <>
    <path d="M-4 -14Q5 -9 5 -1Q8 -3 9 -6C17 10 4 17 -5 12Q-14 8 -9 -6L-6 -1Q-2 -6 -4 -14" fill="#f88a24"/>
    <path d="M-4 -14Q4 -9 2 -2Q1 3 -3 5Q-2 1 -6 -1Q-2 -6 -4 -14M4 10Q11 4 9 -6Q14 2 9 9Z" fill="#ffcf40"/>
    <path d="M-4 12Q-6 9 0 3Q6 9 2 13Z" fill={marfil}/>
  </>;
}

function Gafas({id, premio}: {id: string; premio: boolean}) {
  const rectas = id === "andres";
  const color = premio ? oro : rectas ? "#474167" : "#78432b";
  const borde = premio ? "#5e321f" : rectas ? "#191629" : "#30191b";
  const brillo = premio ? marfil : rectas ? "#a09dbc" : "#e7aa6d";
  const ancho = premio ? 3.3 : rectas ? 4.6 : 3.8;
  const cristal = rectas
    ? "M-20 -12Q-6 -16 17 -13Q22 -12 19 5Q18 15 3 16Q-15 17 -18 9Q-22 -3 -20 -12Z"
    : id === "sara"
    ? "M-20 -4C-19 -24 17 -24 20 -6C25 23 -15 28 -20 5Z"
    : "M-21 -10Q-13 -20 8 -16Q23 -14 20 2C18 22 -14 25 -19 6Z";
  const puente = "M-5 -5Q1 -11 7 -5";
  const patilla = "M-45 -7L-67 0Q-70 1 -71 5M45 -7L54 -3";
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d={patilla+" "+puente} transform="translate(1 3)" fill="none" stroke="#592317" strokeWidth="4.5" opacity=".28"/>
    <path d={patilla+" "+puente} fill="none" stroke={borde} strokeWidth={ancho+.5}/>
    <path d={patilla+" "+puente} fill="none" stroke={color} strokeWidth={ancho-1.9}/>
    <path d="M-48 -6L-60 -2M-4 -6Q1 -10 5 -7" fill="none" stroke={brillo} strokeWidth="1.2"/>
    {[-1,1].map(lado =>
      <g key={lado} transform={lado===-1 ? "translate(-25 0)" : "translate(25 -1) scale(-.9 .96)"}>
        <path d={cristal} transform="translate(1.2 2.8)" fill="none" stroke="#611c12" opacity=".29" strokeWidth={ancho}/>
        <path d={cristal} fill="#9bc7ec" fillOpacity=".09" stroke={borde} strokeWidth={ancho}/>
        <path d={cristal} fill="none" stroke={color} strokeWidth={ancho-1.8}/>
        <path d={rectas ? "M-18 -12Q-9 -14 0 -13" : "M-18 -9Q-15 -16 -3 -16"} fill="none" stroke={brillo} strokeWidth="1.55"/>
        <path d="M7 15Q12 14 15 10" fill="none" stroke={brillo} strokeWidth="1.05"/>
        <path d={lado===-1 ? "M-16 -8Q-12 -12 -4 -12L-16 -2Z" : "M14 -8Q10 -12 2 -12L14 -2Z"} fill="#fffde9" opacity=".5"/>
        <ellipse cx="-20.2" cy="-6.5" rx="2.6" ry="2.9" fill={borde}/>
        <circle cx="-20.5" cy="-7.1" r="1.25" fill={premio ? marfil : oro}/>
      </g>)}
  </g>;
}

function Auriculares({capa}: {capa: Capa}) {
  if (capa === "fondo") return <g stroke={tinta} strokeWidth="2">
    <path d="M44 -84Q77 -65 66 -1L57 8Q68 -54 37 -77Z" fill={azul}/>
    <path d="M56 -41Q67 -33 62 -6" fill="none" stroke={oro}/>
    <ellipse cx="59" cy="14" rx="16" ry="30" fill={profundo}/>
    <path d="M63 -14C80 -12 80 40 61 42Q68 36 68 19Q71 -2 63 -14Z" fill={oro}/>
  </g>;
  if (capa === "frente") return <g strokeLinejoin="round">
    <path d="M35 -87Q75 -70 67 -11L61 -12Q63 -47 35 -87Z" fill={azul} stroke={tinta} strokeWidth="2.1"/>
    <path d="M49 -74Q66 -55 64 -17" stroke={oro} strokeWidth="2.3" fill="none"/>
    <path d="M-78 -5C-94 -93 -38 -121 23 -91Q-53 -110 -64 -12Z" fill="#231424" opacity=".46"/>
    <path d="M-83 -7C-100 -83 -45 -132 28 -97Q44 -90 51 -74Q33 -87 19 -88C-37 -102 -71 -59 -68 -11Z" fill={azul} stroke={tinta} strokeWidth="2.4"/>
    <path d="M-80 -48Q-61 -117 20 -98Q-42 -107 -80 -48" fill="#8e82a0"/>
    <path d="M-78 -8C-90 -90 -21 -120 38 -89" stroke={oro} fill="none" strokeWidth="2.5"/>
    <path d="M-75 -48Q-61 -85 -26 -94" stroke={reflejo} fill="none" strokeWidth="1.9"/>
    <path d="M-86 -31L-70 -34L-66 -11L-82 -8Z" fill={oro} stroke={tinta} strokeWidth="2"/>
    <path d="M-83 -29L-82 -14M-80 -28L-79 -15" stroke={reflejo} strokeWidth="1.5"/>
  </g>;
  if (capa !== "superior") return null;
  return <>
    <g stroke={tinta} strokeLinejoin="round" strokeWidth="2">
      <path d="M58 -20L66 -21L69 -5C79 22 70 45 51 42Q62 19 58 -20Z" fill={profundo}/>
      <path d="M62 -11Q69 11 60 32Q69 30 69 11Q69 -4 62 -11" fill={azulClaro} stroke="none"/>
      <path d="M62 -18L64 -7M69 0Q74 25 64 34" stroke={oro} strokeWidth="2.7" fill="none"/>
    </g>
    <g transform="translate(-70 15) rotate(-13)">
    <ellipse cx="7" cy="4" rx="21" ry="31" fill="#371426" opacity=".42"/>
    <ellipse rx="23" ry="32" fill={profundo} stroke={tinta} strokeWidth="2.2"/>
    <path d="M3 -29C23 -27 27 15 6 28Q17 -4 3 -29" fill="#5f5065"/>
    <ellipse cx="-6" rx="20" ry="30" fill={oro} stroke={tinta} strokeWidth="2"/>
    <path d="M-24 1Q-23 -29 -4 -28Q-18 -21 -24 1" fill={marfil}/>
    <path d="M10 8Q8 28 -6 28Q5 24 10 8" fill={cobre}/>
    <ellipse cx="-9" cy="-1" rx="15" ry="24" fill={azul} stroke={tinta} strokeWidth="2.2"/>
    <path d="M-23 -1Q-21 -23 -7 -23Q-14 -20 -17 -7L-23 6Z" fill={azulClaro}/>
    <path d="M-19 13Q0 31 5 -4Q6 14 -6 20Q-13 24 -19 13" fill={profundo}/>
      <g transform="translate(-10 0) scale(.72 1)"><Llama/></g>
    </g>
  </>;
}

function Birrete({capa}: {capa: Capa}) {
  if (capa === "frente") return <g strokeLinejoin="round">
    <path d="M-74 -59L-64 -19Q-26 -44 31 -42Q53 -41 60 -30L63 -65Z" fill="#2d101b" opacity=".37"/>
    <path d="M-79 -91L-68 -25Q-22 -51 30 -48Q49 -47 61 -36L67 -88Z" fill={azul} stroke={tinta} strokeWidth="2.5"/>
    <path d="M-78 -89L-70 -35L-61 -31Q-7 -64 61 -50L66 -81Z" fill={profundo}/>
    <path d="M-63 -32L-66 -71L-57 -54L-50 -61L-50 -40Z" fill={azulClaro}/>
    <path d="M-67 -32C-30 -54 37 -63 62 -43L61 -36Q26 -63 -68 -25Z" fill={oro} stroke={tinta} strokeWidth="1.7"/>
    <path d="M-55 -36Q-31 -47 -9 -49" fill="none" stroke={reflejo} strokeWidth="2"/>
  </g>;
  if (capa !== "superior") return null;
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-117 -100L-4 -139L103 -103V-97L-13 -61L-117 -94Z" stroke={tinta} strokeWidth="2.5" fill={cobre}/>
    <path d="M-116 -98L-12 -68L102 -102L102 -98L-12 -63L-116 -95Z" fill={oro}/>
    <path d="M-117 -100L-4 -139L103 -103L-13 -67Z" fill={azul} stroke={tinta} strokeWidth="2.5"/>
    <path d="M-111 -100L-4 -136L68 -113L-75 -89Z" fill={azulClaro}/>
    <path d="M-106 -100L-4 -134L90 -103L-12 -72Z" fill="none" stroke="#a69ab5" strokeWidth="1.2" strokeDasharray="3 3"/>
    <path d="M-5 -100Q31 -102 79 -93Q83 -91 80 -46" stroke={tinta} strokeWidth="5.4" fill="none"/>
    <path d="M-5 -100Q31 -102 79 -93Q83 -91 80 -46" stroke={oro} strokeWidth="3" fill="none"/>
    <path d="M9 -101Q35 -101 66 -96" stroke={reflejo} strokeWidth="1.6" fill="none"/>
    <ellipse cx="-6" cy="-101" rx="8" ry="4.3" fill={oro} stroke={tinta} strokeWidth="1.8"/>
    <ellipse cx="-8" cy="-102" rx="4" ry="1.5" fill={reflejo}/>
    <path d="M79 -46Q71 -39 72 -8Q78 -5 87 -8Q88 -39 81 -46Z" fill={oro} stroke={tinta} strokeWidth="2"/>
    <path d="M75 -11L78 -36M79 -8L80 -33M84 -12L82 -37" stroke={cobre} strokeWidth="1.5"/>
    <path d="M73 -16Q73 -32 78 -40" fill="none" stroke={reflejo} strokeWidth="1.8"/>
    <circle cx="80" cy="-44" r="6" fill={oro} stroke={tinta} strokeWidth="2"/>
    <circle cx="78" cy="-46" r="2" fill={reflejo}/>
  </g>;
}

function Corona({capa}: {capa: Capa}) {
  if (capa === "fondo") return <g strokeLinejoin="round">
    <path d="M-66 -75L-55 -109L-39 -103L-20 -128L7 -109L25 -122L51 -102L57 -110L61 -81Z" fill="#ad5321" stroke={cuero} strokeWidth="2.5"/>
    <path d="M-40 -101L-20 -126L4 -109M10 -109L25 -120L49 -101" fill="none" stroke={oro} strokeWidth="3"/>
    <path d="M-19 -124L-15 -106L-34 -100ZM24 -118L24 -103L14 -110Z" fill={cobre}/>
  </g>;
  if (capa !== "frente") return null;
  const silueta = "M-75 -105Q-52 -63 -40 -115Q-7 -79 5 -134Q29 -90 42 -117Q44 -86 68 -105L59 -56Q10 -82 -65 -45Z";
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-70 -72L-66 -39Q6 -77 59 -50L61 -78Z" fill="#331421" opacity=".42"/>
    <path d={silueta} fill={oro} stroke={cuero} strokeWidth="2.8"/>
    <path d="M-71 -96L-58 -54L-44 -60L-40 -110L-50 -78L-56 -87L-62 -82ZM8 -123Q18 -94 32 -96L13 -78L2 -96ZM48 -102L54 -64L59 -63L65 -99Z" fill="#d97e2c"/>
    <path d="M-38 -109Q-9 -79 4 -126L-23 -69L-34 -65ZM19 -76L32 -91L42 -113L37 -74Z" fill={reflejo}/>
    <path d="M-67 -60Q6 -96 62 -68L59 -56Q10 -82 -65 -45Z" fill="#e69734" stroke={cuero} strokeWidth="2"/>
    <path d="M-65 -58Q9 -93 60 -67M-63 -49Q11 -85 58 -58" fill="none" stroke={reflejo} strokeWidth="2.5"/>
    {[[ -75,-105],[-40,-115],[5,-134],[42,-117],[68,-105]].map(([x,y]) =>
      <g transform={"translate("+x+" "+y+")"} key={x}>
        <circle r="4" fill={oro} stroke={cuero} strokeWidth="1.8"/>
        <circle cx="-1" cy="-1.1" r="1.7" fill={marfil}/>
      </g>)}
    {[-1,0,1].map(i => <g key={i} transform={i===0 ? "translate(6 -86)" : i===-1 ? "translate(-39 -74) rotate(-17) scale(.62)" : "translate(43 -78) rotate(13) scale(.54)"}>
      <path d="M-14 0L0 -19L14 0L0 18Z" fill={oro} stroke={cuero} strokeWidth="2.3"/>
      <path d="M-10 0L0 -14L10 0L0 14Z" fill={i===0 ? "#862f52" : "#206771"} stroke={tinta} strokeWidth="1.4"/>
      <path d="M0 -12L-8 0H0ZM0 12L8 0H0Z" fill={i===0 ? "#dd5673" : "#4ec4bd"}/>
      <path d="M-6 -2L-1 -9V-3Z" fill={marfil}/>
    </g>)}
  </g>;
}

function Laurel({capa}: {capa: Capa}) {
  if (capa === "fondo") return <path d="M-51 -14Q-99 -39 -56 -49M61 -16Q80 -41 49 -48" fill="none" stroke={cuero} strokeWidth="5"/>;
  if (capa !== "frente") return null;
  return <>
    {[-1,1].map(lado => <g key={lado} transform={lado===-1 ? "translate(6 -6)" : "translate(6 -6) scale(-.82 .91)"}>
      <path d="M-75 -1Q-94 -46 -11 -68" strokeWidth="7" fill="none" stroke="#311422" opacity=".42"/>
      <path d="M-76 -3Q-91 -51 -12 -71" strokeWidth="4.6" fill="none" stroke={cuero}/>
      <path d="M-76 -3Q-91 -51 -12 -71" strokeWidth="2.4" fill="none" stroke={oro}/>
      {([[-77,-7,-14],[-78,-21,6],[-74,-33,21],[-65,-45,35],[-54,-55,50],[-39,-62,59],[-25,-68,64]] as const).map(([x,y,r],n) =>
        <g key={n} transform={"translate("+x+" "+y+") rotate("+r+") scale("+(n===6 ? .8 : 1)+")"}>
          {[-1,1].map(i => <g key={i} transform={"rotate("+(i===1 ? 47 : -28)+")"}>
            <path d="M0 0Q-10 -9 0 -24Q11 -12 0 0" fill={i===1 ? "#de8726" : oro} stroke={cuero} strokeWidth="1.5"/>
            <path d="M-1 -2Q-7 -11 0 -22L0 -6Z" fill={i===1 ? oro : reflejo}/>
            <path d="M0 0L0 -16" stroke={cobre} strokeWidth="1.3"/>
          </g>)}
          {n%2===1 && <circle r="3" fill={reflejo} stroke={cuero} strokeWidth="1.4"/>}
        </g>)}
    </g>)}
  </>;
}

function Cabeza({id, pieza, capa, lentes}: {lentes?: boolean; id: string; pieza: string; capa: Capa}) {
  if (capa === "sienes") {
    return pieza === "gafas" || (lentes ?? (id === "sara" || id === "andres")) ? <Gafas id={id} premio={pieza==="gafas"} /> : null;
  }
  switch (pieza) {
    case "auriculares": return <Auriculares capa={capa}/>;
    case "birrete": return <Birrete capa={capa}/>;
    case "corona": return <Corona capa={capa}/>;
    case "laurel": return <Laurel capa={capa}/>;
    default: return null;
  }
}

export function Adorno({id, a, capa}: {id: string; a: Aspecto; capa: Capa}) {
  return <Cabeza id={a.rostro ?? id} lentes={a.lentes} pieza={a.accesorio ?? "nada"} capa={capa}/>;
}

// Los distintivos usan los identificadores existentes de los logros. El escudo
// se borda a la altura de la solapa y los alfileres cuelgan justo debajo de él.
function Escudo() {
  const borde = "M0 -27Q10 -21 22 -21L20 2Q18 19 0 27Q-19 18 -20 2L-22 -21Q-9 -21 0 -27Z";
  return <g strokeLinejoin="round">
    <path transform="translate(1.8 2.8)" d={borde} fill="#281521" stroke="#281521" strokeWidth="4" opacity=".39"/>
    <path d={borde} fill={azul} stroke={tinta} strokeWidth="3"/>
    <path transform="scale(.9)" d={borde} fill={profundo} stroke={oro} strokeWidth="3.8"/>
    <path transform="scale(.9)" d={borde} fill="none" stroke={marfil} strokeWidth="2.4" strokeDasharray=".9 2.3"/>
    <path transform="scale(.78)" d={borde} fill={azul}/>
    <path d="M-14 6L-15 -14L8 -18Z" fill={azulClaro}/>
    <g transform="translate(0 -7) scale(.67)"><Llama/></g>
    <path d="M-13 1Q-8 -1 0 5Q7 -1 13 1L12 8Q6 8 0 14Q-7 8 -12 8Z" fill={marfil} stroke={tinta} strokeWidth="1.6"/>
    <path d="M-11 8Q-7 7 0 12Q6 7 11 8M0 5V12" fill="none" stroke={oro} strokeWidth="1.7"/>
  </g>;
}

const esmaltes: Record<string, string> = {
  llama: "#ac3520", libro: "#285b95", diana: "#287056", radio: "#35304f", estrella: "#b76119",
  voz: "#72428b", brujula: "#196e78", arbol: "#536c31", reloj: "#873c36",
};
const cintas: Record<string, string> = {
  n1: "#3964ab", n2: "#287560", n3: "#623e74", n4: "#ae2840", n5: "#702158",
  mision: "#ad263e", dominio: "#205446", oro: "#b76916", camino: "#3e7a53",
  botones: "#2a5093", vencedor: "#982f47", materias: "#3a60a3", maestria: "#602a7b",
};
const emblemas: Record<string, string> = {
  libro: "M-12 -10Q-5 -11 -1 -7V12Q-7 7 -12 9ZM12 -10Q5 -11 1 -7V12Q7 7 12 9Z",
  estrella: "M0 -14L4 -5L14 -4L7 3L9 14L0 8L-9 14L-7 3L-14 -4L-4 -5Z",
  arbol: "M-2 13V6Q-16 9 -11 -3Q-12 -9 -7 -9Q0 -18 6 -9Q13 -9 12 -1Q16 9 2 6V13Z",
  dominio: "M-14 10L-3 -12L3 -3L6 -7L14 10Z",
  camino: "M-6 -13C20 -6 1 1 -10 8L-11 12H7Q-2 8 7 1Q18 -11 -6 -13",
  mision: "M-10 13V-12Q-5 -16 2 -11Q6 -8 11 -12V2Q6 6 1 2Q-4 -1 -6 2V13Z",
  vencedor: "M-13 -9L-5 -3L0 -13L6 -3L13 -9L10 9H-10Z",
  n1: "M-6 -8L-1 -13H3V8H8V12H-7V8H-2V-6L-6 -4Z",
  n2: "M-9 -6Q-7 -16 4 -12Q14 -7 0 5L-3 8H9V12H-10V8L1 -3Q7 -11 -5 -6Z",
  n3: "M-9 -8Q-5 -16 5 -12Q12 -9 6 -1Q14 7 4 12Q-6 15 -10 7L-5 5Q-1 10 3 7Q8 2 -4 2V-2Q6 -3 2 -8Q-4 -9 -5 -5Z",
  n4: "M2 -13L-11 2V6H2V12H7V6H10V2H7V-13ZM2 -7V2H-5Z",
  n5: "M-8 -13H9V-8H-4V-4Q9 -7 9 4Q9 13 -2 13Q-7 13 -10 8L-5 5Q0 10 4 5Q6 -3 -8 1Z",
};

function Sello({nombre, color}: {nombre: string; color: string}) {
  if (emblemas[nombre]) return <path d={emblemas[nombre]} fillRule="evenodd" fill={color}/>;
  switch (nombre) {
    case "llama": return <Llama/>;
    case "reloj": case "diana": case "brujula":
      return <g stroke={color} strokeWidth="2.8" fill="none">
        <circle r="12"/>
        {nombre === "diana" ? <><circle r="6"/><circle r="1" fill={color}/></>
          : nombre === "brujula" ? <path d="M-7 7L-2 -3L7 -7L3 2Z" fill={color} strokeWidth="1"/>
          : <path d="M0 -7V0L5 3"/>}
      </g>;
    case "radio": return <g stroke={color} strokeWidth="2.6" fill="none">
      <circle r="2" fill={color}/>
      <path d="M5 -5Q10 0 5 5M8 -9Q17 0 8 9M-5 -5Q-10 0 -5 5M-8 -9Q-17 0 -8 9"/>
    </g>;
    case "voz": return <>
      <rect x="-5" y="-13" width="10" height="19" rx="5" fill={color}/>
      <path d="M-9 0C-9 13 9 13 9 0M0 9V13M-4 13H4" fill="none" stroke={color} strokeWidth="2.6"/>
    </>;
    case "botones": return <g fill={color}>
      <circle cy="-6" r="5"/><circle cx="-6" cy="5" r="5"/><circle cx="6" cy="5" r="5"/>
    </g>;
    case "maestria": return <g strokeLinejoin="round">
      <path d="M-13 -3L-7 -10H7L13 -3L0 12Z" fill={color}/>
      <path d="M-13 -3H13M-6 -3L0 11L6 -3L0 -10L-6 -3Z" fill="none" stroke={oro} strokeWidth="1.7"/>
    </g>;
    case "materias": return <g fill={color}>
      {[-7,0,7].map(y=><path key={y} transform={"translate(0 "+y+") scale("+(y ? 1 : -1)+" 1)"} d="M10 -2H-9Q-13 0 -9 2H10V1H-8V-1H10Z" stroke={color} strokeWidth="1.5"/>)}
    </g>;
    case "oro": return <g fill={color}>
      <path d={emblemas.estrella} transform="translate(0 -4) scale(.55)"/>
      {[-1,1].map(i=><path key={i} transform={"scale("+i+" 1)"} d="M0 12Q15 9 11 -7L8 -2L9 2L6 0L6 5L3 4Z"/>)}
    </g>;
    default: return null;
  }
}

function Broche({id, prendido = true}: {id: string; prendido?: boolean}) {
  const medalla=id.startsWith("pecho:medalla-");
  const nombre=id.split("-")[1];
  const color=(medalla ? cintas : esmaltes)[nombre];
  if(typeof color!=="string") return null;
  const metal=nombre==="n1" ? "#d08351" : ["n2","mision","camino"].includes(nombre) ? "#c4c2d3" : oro;
  return <g strokeLinejoin="round" strokeLinecap="round">
    {/* La costura hunde el tejido ligeramente alrededor del alfiler. */}
    {prendido && <path d={medalla ? "M-24 -29Q-7 -35 23 -29M-23 -23L-12 -27M25 -23L13 -27" : "M-25 -5L-12 -2M-23 9L-13 3M24 -7L14 -2M24 9L15 7"} stroke="#321728" strokeWidth="3.2" fill="none" opacity=".48"/>}
    {medalla && <>
      <path d="M-19 -31H19L10 -8H-9Z" stroke={tinta} strokeWidth="2.6" fill={color}/>
      <path d="M-13 -30L-6 -11M13 -30L6 -11" stroke={marfil} strokeWidth="3" opacity=".82"/>
      <rect x="-20" y="-34" width="40" height="5" rx="2" fill={metal} stroke={tinta} strokeWidth="1.8"/>
      <path d="M-16 -32H2" stroke={marfil} strokeWidth="1.4"/>
    </>}
    <ellipse cx="2" cy="3" rx="21.7" ry="21.5" fill="#2d1423" opacity=".47"/>
    <circle r="20.5" stroke={tinta} strokeWidth="2.4" fill={metal}/>
    <path d="M-19 0A19 19 0 0 1 0 -19L-9 -5Z" fill={marfil}/>
    <path d="M18 0A18 18 0 0 1 -2 18L7 6Z" fill={cuero} opacity=".46"/>
    <circle r="16.5" fill={medalla ? metal : color} stroke={cuero} strokeWidth="1.7"/>
    <path d="M-14 7Q3 14 16 -1Q12 21 -8 13Z" fill={tinta} opacity=".24"/>
    <path d="M-14 -5Q-8 -16 5 -14Q-4 -7 -14 -5Z" fill={marfil} opacity=".46"/>
    <Sello nombre={nombre} color={medalla ? "#642c1d" : marfil}/>
  </g>;
}

export function Distintivos({a, x, y, giro=0}: {a: Aspecto; x: number; y: number; giro?: number}) {
  const escudo=a.accesorio==="insignia";
  const piezas=a.pecho?.slice(0,MAX_PECHO) ?? [];
  if(!escudo && !piezas.length) return null;
  // En un pecho estrecho la tercera pieza se desplaza a la fila superior
  // para que los brazos, libros y correas no oculten los broches de los lados.
  const doble=piezas.length===3;
  const escala=escudo || doble ? .58 : piezas.length===2 ? .71 : .9;
  const paso=escudo || doble ? 31 : 36;
  return <g transform={"translate("+x+" "+y+") rotate("+giro+") skewX(-4) scale(.96 1)"}>
    {escudo && <g transform={doble ? "translate(-16 -16) scale(.56)" : piezas.length ? "translate(0 -18) scale(.61)" : "scale(.97)"}><Escudo/></g>}
    {piezas.map((id,i) => {
      const arriba=doble && i===2;
      const col=arriba ? (escudo ? .5 : 0) : i-(Math.min(2,piezas.length)-1)/2;
      const altura=arriba ? -15 : (escudo || doble ? 20 : 3)+Math.abs(col)*1.8;
      return <g key={id} transform={"translate("+col*paso+" "+altura+") rotate("+col*5+") scale("+escala+")"}>
        <Broche id={id}/>
      </g>;
    })}
  </g>;
}

const encuadre: Record<string,string> = {
  gafas: "-80 -71 144 144", auriculares: "-110 -138 210 210", birrete: "-132 -200 250 250",
  corona: "-86 -172 166 166", laurel: "-106 -152 204 204", insignia: "-35 -35 70 70",
};

export function MiniaturaAccesorio({id, tam=72, className}: {id:string; tam?:number; className?:string}) {
  const broche=id.startsWith("pecho:");
  const vista=encuadre[id] ?? (id.startsWith("pecho:medalla-") ? "-33 -39 66 66" : "-29 -29 58 58");
  return <svg aria-hidden="true" viewBox={vista} className={className} style={{width:tam,height:tam}}>
    {id==="nada" ? <g fill="none" stroke="#927e93" strokeWidth="3.2" strokeLinecap="round">
      <circle r="17"/><path d="M-13 13L13 -13"/>
    </g> : id==="insignia" ? <Escudo/> : broche ? <Broche id={id} prendido={false}/> :
      (["fondo","sienes","frente","superior"] as const).map(capa=><Cabeza id="" pieza={id} capa={capa} key={capa}/>)}
  </svg>;
}
