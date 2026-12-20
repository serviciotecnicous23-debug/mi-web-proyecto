import type { PropsCuerpo } from "./tintas";
import { Distintivos } from "./adornos";

type Color = PropsCuerpo["p"]["piel"];
const tinta = "#38212a", avellana = "#633123", oro = "#efad44", claro = "#ffe4a1";
const lino: Color = { base:"#ffedcc", sombra:"#e7be96", profundo:"#a66752", luz:"#fff9e9" };
const miel: Color = { base:"#f6ab37", sombra:"#d47723", profundo:"#984022", luz:"#ffda72" };
const noche: Color = { base:"#383351", sombra:"#25213d", profundo:"#19172e", luz:"#645576" };
const cuero: Color = { base:"#9b4c2b", sombra:"#713425", profundo:"#4f251c", luz:"#cf7642" };

// Todas las piezas comparten la misma luz, desde arriba a la izquierda.
function plana(d:string, fill:string, opacity=1) {
  return <path d={d} stroke="none" fill={fill} opacity={opacity}/>;
}
function borde(d:string, fill:string, grosor=3.5, stroke=tinta) {
  return <path d={d} fill={fill} strokeWidth={grosor} stroke={stroke}/>;
}
function linea(d:string, color=tinta, grosor=2, opacity=1) {
  return <path d={d} fill="none" stroke={color} strokeWidth={grosor} opacity={opacity}/>;
}
function Remache({x,y,r=5}:{x:number;y:number;r?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${r/5})`}>
    <circle r={5} fill={oro} stroke={avellana} strokeWidth={1.6}/>
    {plana("M-4 1Q0 4 4 -1Q2 6 -4 1","#bf632b")}
    {linea("M-3 -1Q-2 -3 0 -3",claro,1.9)}
  </g>;
}
function Llama({x,y,s=1}:{x:number;y:number;s?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {borde("M-4 -23Q9 -15 8 -3Q13 -7 11 -12C30 12 3 29 -11 15Q-22 6 -10 -9Q-9 -4 -6 -3Q1 -11 -4 -23", "#ef7123",1.4,"#ac461e")}
    {plana("M2 -12Q0 -1 -8 1Q-11 13 -3 16Q12 20 12 3L6 6Z",oro)}
    {plana("M1 4Q-8 16 1 16Q8 13 1 4",claro)}
  </g>;
}
function Cuello({s}:{s:Color}) {
  return <>
    {borde("M211 146L282 145Q279 213 300 223Q298 266 261 277L189 221Q222 202 211 146",s.base)}
    {plana("M212 156L281 152L283 196Q256 221 226 203L206 217Q220 197 212 156",s.sombra)}
    {plana("M215 164L280 155L281 187Q249 210 216 185",s.profundo)}
    {linea("M207 215Q216 209 218 196",s.luz,4)}
    {linea("M242 220L256 224M277 221L273 224",s.sombra,2.5)}
  </>;
}

function Hebilla({x,y,giro=0}:{x:number;y:number;giro?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x="-16" y="-13" width="32" height="26" rx="4" fill="none" stroke={tinta} strokeWidth="7"/>
    <rect x="-16" y="-13" width="32" height="26" rx="4" fill="none" stroke={oro} strokeWidth="4"/>
    {linea("M-16 -4L-16 -10Q-16 -13 -13 -13H6",claro,2.5)}
    {linea("M7 -1H17",avellana,4)}{linea("M7 -2H17",claro)}
  </g>;
}

function Mochila({x,y,c=cuero}:{x:number;y:number;c?:Color}) {
  return <g transform={`translate(${x} ${y})`}>
    {borde("M68 48Q68 -9 125 5L141 33H111Q86 19 83 62Z",c.sombra)}
    {borde("M61 65Q89 21 149 39L217 86L198 307Q121 343 54 318Q20 309 22 240V118Z",c.base)}
    {plana("M125 43L199 81L198 300Q125 339 67 320Q105 284 91 135Q89 55 125 43",c.sombra)}
    {linea("M130 38Q100 39 90 77Q76 111 89 217Q95 311 62 317",c.profundo,4)}
    {linea("M122 40Q94 46 86 79Q71 109 84 219",c.luz,2)}
    {borde("M34 92Q59 65 71 88L78 260Q84 316 25 294Q1 274 15 203Z",c.base)}
    {plana("M61 86Q70 104 74 262Q77 300 48 294Q57 277 48 218Z",c.sombra)}
    {linea("M28 130Q37 82 59 81M18 221Q12 258 22 280",c.luz,4)}
    {[109,206].map((t,i)=><g key={t} transform={`translate(${i?17:23} ${t}) rotate(${i?-5:8})`}>
      {borde("M-2 8L41 -7Q46 10 39 32Q27 48 -10 42Z",c.base,3)}
      {linea("M-7 36Q24 40 36 27",c.luz)}
      {borde("M4 24H21L19 74Q11 80 1 75Z",c.sombra,2.5)}
      <rect x="1" y="40" width="22" height="16" rx="3" stroke={oro} strokeWidth="3" fill="none"/>
      <Remache x={12} y={28} r={3}/>
    </g>)}
  </g>;
}

function Bandolera({x,y}:{x:number;y:number}) {
  return <g transform={`translate(${x} ${y}) rotate(10)`}>
    {borde("M30 23L96 -116L131 -100L63 35Z",cuero.sombra)}
    {borde("M1 38Q1 4 28 3Q100 -2 143 10L130 147Q128 165 103 166L9 159Q-5 158 -5 132Z",cuero.base)}
    {plana("M121 11L140 11L127 150Q122 167 90 162L9 157Q104 154 104 142Z",cuero.sombra)}
    {linea("M4 141Q11 150 72 149Q96 149 98 131L121 15",cuero.luz,2)}
    {borde("M8 21Q12 0 44 1L133 6Q114 11 107 66Q101 98 77 94L8 90Q-10 88 -6 69Z",cuero.base)}
    {linea("M-1 69Q-3 84 15 84L79 88Q98 94 101 63",cuero.luz,3)}
    {borde("M31 79H53L50 130Q42 136 26 131Z",cuero.sombra,2)}
    <Hebilla x={39} y={102}/>
    <Llama x={50} y={47} s={.86}/>
  </g>;
}

// El lomo, las hojas y la cinta quedan detrás de los dedos.
function Libro({x,y,giro=18,s=1}:{x:number;y:number;giro?:number;s?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    {borde("M13 -9H110Q115 -8 114 0L111 172L97 182L0 174L1 2Z",cuero.profundo)}
    {borde("M4 0L17 -4H110V168L95 177H7Z",lino.base,1.8)}
    {plana("M94 5L110 -3V169L94 177Z",lino.sombra)}
    {linea("M102 15L101 159M108 30L106 151M20 -1L93 -1",lino.profundo,1.2,.8)}
    {borde("M32 168H46L45 217L38 209L30 219Z","#a63839",1.6)}
    {borde("M4 0H95Q101 0 100 7L97 177Q97 182 91 182L0 180Q-5 180 -5 171L-3 10Q-3 0 4 0","#7e3d2a")}
    {plana("M-1 132Q65 62 97 25L95 176L0 178Z","#59272a",.53)}
    {linea("M7 0L5 179","#512420",4)}
    {linea("M15 7H91L90 172H13Z",oro,1.2,.8)}
    {linea("M22 10L15 17M82 7L90 15M15 165L22 172",oro,1.5)}
    {linea("M1 6V103M4 2H58",cuero.luz,2.5)}
    {linea("M45 49H66M55 41V69",oro,3,.84)}
  </g>;
}

function PunoLibro({x,y,s,angulo=0}:{x:number;y:number;s:Color;angulo?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angulo})`}>
    {borde("M0 2L46 -3Q53 -4 64 -23Q72 -36 85 -44Q90 -46 93 -41Q98 -33 82 -18L80 -13L105 -17Q119 -17 114 -4L110 1Q118 12 107 18Q111 28 100 35Q99 45 90 48Q72 53 56 48L43 46L-1 52Q-16 30 0 2",s.base)}
    {plana("M-5 38Q44 32 59 38Q83 45 97 38L92 48Q80 53 46 44L0 50Z",s.sombra)}
    {plana("M55 3Q61 -13 73 -25Q67 -8 63 1M90 -16L78 -12L95 -10Z",s.sombra)}
    {linea("M109 1L94 4M107 17L94 20M101 34L88 36M80 -13L75 -10",s.profundo,2.2)}
    {linea("M10 5L43 0M88 -37L84 -33M100 -12L109 -12M103 7L108 6M99 24L104 23",s.luz,3)}
  </g>;
}

function Agarre({x,y,s,giro=0,espejo=false}:{x:number;y:number;s:Color;giro?:number;espejo?:boolean}) {
  return <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${espejo?-1:1} 1)`}>
    {borde("M-16 61Q-5 49 -6 27Q-8 3 3 -5Q10 -13 13 -2L35 -10Q48 -14 52 -3Q54 1 51 5Q64 9 59 21Q69 27 61 38Q66 45 56 51L47 52Q42 63 32 65L18 82Q-6 86 -16 61",s.base)}
    {plana("M4 65Q34 57 37 40L53 44L61 41Q62 49 47 50Q45 58 32 63L19 78Q9 82 -2 71Z",s.sombra)}
    {linea("M13 -1Q4 5 4 15M51 5L28 8M59 21L33 23M61 38L40 38M47 52L46 45",s.profundo,2.2)}
    {linea("M18 1L36 -6M34 12L47 10M41 27L54 27M-1 13L-1 31",s.luz,3.1)}
  </g>;
}

// Botas y deportivas en dos perspectivas. El punto de apoyo es el tobillo.
function Calzado({x,y,c,frente=false,bota=false,giro=0,s=1}:{
  x:number; y:number; c:Color; frente?:boolean; bota?:boolean; giro?:number; s?:number;
}) {
  const suela=bota?"#64382d":"#ffedcf";
  return <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    {frente ? <>
      {borde("M-32 -17Q-5 -25 33 -16L33 19Q31 34 39 53Q44 66 41 79Q7 91 -39 80Q-45 62 -38 46L-32 16Z",c.base)}
      {plana("M9 -11L31 -16L31 26L39 56Q23 40 14 45L10 10Z",c.sombra)}
      {linea("M-31 -8L-33 18L-39 53",c.luz,3)}
      {borde("M-21 -14Q-1 -29 19 -13L17 42Q0 34 -17 42Z",bota?c.base:c.luz,2.5)}
      {borde("M-33 68Q-33 40 -1 40Q32 39 36 68Q0 78 -33 68",bota?c.base:lino.base,2)}
      {linea("M-26 57Q-17 43 0 45",bota?c.luz:lino.luz,3.5)}
      {borde("M-42 66Q-5 76 42 66L43 83Q1 94 -43 83Z",suela)}
      {linea("M-40 79Q3 87 40 78",bota?"#281c1d":lino.sombra,3)}
      {[-5,6,17,28].map(v=><g key={v} transform={`translate(0 ${v})`}>
        {linea("M-19 0L19 10M19 0L-19 10",tinta,5,.55)}
        {linea("M-19 -1L19 9M19 -1L-19 9",bota?oro:lino.base,3)}
      </g>)}
    </> : <>
      {borde("M-34 -13Q-4 -21 34 -11L40 -1Q43 17 67 34Q99 38 106 61L103 73L-38 67Q-42 52 -37 32Z",c.base)}
      {plana("M-35 25Q-15 48 9 45L40 53Q79 67 103 56L103 70L-37 65Z",c.sombra)}
      {linea("M-31 -7L-34 31M-28 42Q-16 40 -2 47",c.luz,3)}
      {!bota && <>
        {borde("M-35 13L-13 2L40 36L32 47L-9 23L-34 33",lino.base,2.2)}
        {borde("M46 67Q49 35 81 40Q102 44 106 61L97 71Z",lino.base,2.5)}
      </>}
      {linea("M-4 -5Q4 31 20 39L39 52L39 63M-5 51L10 59",tinta,2,.6)}
      {[0,1,2,3].map(i=><g key={i} transform={`translate(${15+i*7} ${-5+i*10})`}>
        {linea("M0 6Q13 -3 23 2",tinta,6,.65)}
        {linea("M0 5Q13 -4 23 1",bota?oro:lino.base,3.6)}
      </g>)}
      {borde("M-39 57L9 61Q51 71 108 58L111 76Q59 92 12 78L5 74L1 79L-40 76Z",suela)}
      {linea("M-37 71L5 74M18 73Q62 83 106 71",bota?"#281c1d":lino.sombra,3.5)}
      {linea("M-36 59L8 63Q49 73 105 60",bota?oro:lino.luz,2.2)}
    </>}
  </g>;
}

function Piernas({id,p}:PropsCuerpo) {
  const c=p.pantalon, zapato=p.zapato;
  if (id==="mateo") return <>
    <Calzado x={209} y={925} c={zapato} s={.92}/>
    <g transform="translate(334 879) rotate(84) scale(1 -1)">
      <Calzado x={0} y={0} c={zapato} s={.97}/>
    </g>
    {borde("M229 492L364 482Q379 547 347 675L302 822Q289 859 273 883L269 930Q241 923 185 941L182 914Q172 900 193 876Q197 800 226 733L219 614Z",c.base)}
    {plana("M263 525L341 519L299 546L364 537Q329 580 339 610L304 694L266 816L264 877L211 901L266 896L264 924L241 918L216 754Z",c.sombra)}
    {plana("M289 568Q335 573 341 603L292 577L328 612L277 782L269 862L219 761Z",c.profundo,.65)}
    {linea("M198 878L205 801L219 762M187 909Q184 898 200 887",c.luz,4)}
    {linea("M184 923Q213 914 267 913M274 881L248 889",c.profundo,2)}
    {borde("M140 497L306 490L299 567Q275 607 275 664Q286 683 282 692Q303 696 311 729L340 795Q361 806 355 819Q368 838 352 860Q324 884 303 884L292 864Q274 860 273 843L194 727Q178 710 183 685Q173 672 168 632Q151 561 140 497",c.base)}
    {plana("M149 511L305 492L295 558L252 612L282 549L190 567L169 613Z",c.sombra)}
    {plana("M289 566L273 653L280 692L234 683L297 711L333 790L313 779L337 802L353 812L353 824L312 809L274 781L292 785L243 712L209 693Z",c.sombra)}
    {plana("M187 701L209 721L212 712Q271 818 333 828L308 841L352 830Q349 856 301 876L292 861L279 854Z",c.sombra)}
    {linea("M166 555L180 637Q177 650 186 664L203 615M187 692Q186 700 196 716L245 781M263 699L298 711",c.luz,5)}
    {linea("M297 865Q329 862 358 832M299 547L300 521M282 692L257 686",c.profundo,2.2)}
  </>;

  const bota=id==="andres" || id==="elias";
  const cargo=id==="david";
  const dx=cargo?-30:id==="joel"?18:id==="andres"?-18:0;
  const der=id==="joel"?16:id==="elias"?-18:0;
  return <>
    <Calzado x={128+dx} y={922} c={zapato} frente bota={bota} s={.95}/>
    <Calzado x={281+der} y={926} c={zapato} bota={bota} s={.95}/>
    <g transform={`translate(${der} 0)`}>
      {borde("M201 479L373 474Q392 538 367 592L335 702Q336 722 321 741L303 836Q329 861 307 885L307 915Q274 927 232 929L230 900Q212 885 228 869L240 843Q230 807 246 768L247 738Q240 722 254 699L241 606Z",c.base)}
      {plana("M246 578L271 546L378 513L374 555L318 557L366 578L335 581L350 599L306 706L274 724L316 717L278 775L296 715L253 746L247 734L257 700Z",c.sombra)}
      {plana("M249 633L269 580L324 610L289 603L275 626L252 704L274 696L249 724Z",c.profundo,.67)}
      {plana("M242 845L310 747L301 835L274 855L303 848L309 864L272 876L304 881L304 908L234 923L232 893L253 882L232 883Z",c.sombra)}
      {linea("M262 763L246 809L244 842M234 863L265 841M231 893L266 883",c.luz,4)}
      {linea("M269 563Q280 634 267 695L264 733L249 865L246 923M231 899Q273 886 310 889",c.profundo,2.2,.78)}
      {linea("M273 567Q284 630 271 694L268 733L254 865L250 922",oro,1.5,.62)}
      {cargo && <>{borde("M330 606L366 616L344 697Q337 706 319 699Z",c.sombra,3)}
        {borde("M329 605L370 611Q367 651 325 642Z",c.base,2)}
        {linea("M332 612L364 617M326 644L321 690",oro,1.6)}
      </>}
    </g>
    <g transform={`translate(${dx} 0)`}>
      {borde("M156 473L353 470L311 551Q299 565 278 581L223 708Q217 732 203 753L158 846Q183 877 163 891L163 924Q129 916 92 928L88 902Q70 894 86 874L83 853L119 741Q115 730 132 711L134 688Q124 675 143 646L151 542Z",c.base)}
      {plana("M158 480H341L300 548L260 578L297 566L280 579L210 717L183 734L222 711L197 752L155 843L167 872L124 858L101 866L128 824L175 754L150 756L200 712L154 716L210 676L253 576L193 612L260 543L149 576Z",c.sombra)}
      {plana("M90 879Q121 846 164 882L141 879L161 896L161 920Q115 913 94 925L90 900L127 886Z",c.sombra)}
      {linea("M159 563L150 645M143 660Q134 671 140 689L161 669M128 730L166 706M126 745L92 844M85 892L110 880",c.luz,5)}
      {linea("M90 905Q115 890 164 899M169 520L154 654L147 712L94 865M217 504Q198 547 155 565M287 503L277 567L272 576",c.profundo,2.3,.81)}
      {linea("M174 526L158 655L151 709L99 861M212 530L183 559M91 908Q132 892 161 901",oro,1.5,.57)}
      {cargo && <g transform="translate(134 594) rotate(9)">
        {borde("M-2 1H70L66 92Q67 105 54 106H0Q-7 105 -7 88Z",c.sombra)}
        {plana("M3 24L35 26L22 97L-1 95ZM41 38L63 30L59 98H28Z",c.base)}
        {borde("M0 0H76L70 33Q61 40 -6 33Z",c.base,3)}
        {linea("M4 6H69L65 28L0 27ZM-2 91L-1 100L56 101L62 95",oro,2,.69)}
      </g>}
    </g>
    <g transform="translate(0 3)">
      {borde("M146 459Q249 470 371 460L368 496Q279 516 146 495Z",cuero.sombra,3)}
      <Hebilla x={275} y={483}/>
      {linea("M199 462L195 498M330 465L334 499",c.base,12)}
    </g>
  </>;
}

function Solapas({c}:{c:Color}) {
  return <>
    {borde("M198 196L175 221L220 251L210 261L269 310L256 259Z",c.sombra,3)}
    {borde("M284 197L310 226L291 245L306 258L269 310L255 257Z",c.sombra,3)}
    {linea("M182 220L224 250L216 261L269 303L300 258L287 245L304 226",oro,3)}
    {linea("M185 215L220 239M298 226L288 238",c.luz,3)}
  </>;
}

function Bolsillo({x,y,c,escala=1}:{x:number;y:number;c:Color;escala?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${escala})`}>
    {borde("M-37 1H37L34 63Q0 80 -34 63Z",c.sombra,2.6)}
    {linea("M-28 28V58Q0 70 28 58V28",c.luz,2)}
    {borde("M-38 0H38V17L0 28L-38 17Z",c.base,2.7)}
    {linea("M-36 5L36 5",oro,2)}
    <Remache x={0} y={14}/>
  </g>;
}

function Chaqueta({p}:PropsCuerpo) {
  const c=p.ropa;
  return <>
    {borde("M191 209L116 239Q78 258 103 364L134 419L125 533Q188 556 256 550L269 525L280 550Q357 552 393 527L376 423Q421 248 365 234L303 207L258 259Z",c.base)}
    {plana("M337 229L367 238L380 329L367 435L390 524L302 539L280 492L304 481L310 450L337 427L307 408L356 396Z",c.sombra)}
    {plana("M136 242Q184 289 154 358L195 393L166 452L202 462L169 467L159 534L129 531L137 407L129 357Z",c.sombra)}
    {linea("M142 246L183 223M146 296L152 389M345 274L343 315",c.luz,4)}
    {linea("M264 291L269 520M131 525Q188 546 252 543L268 511L285 544Q338 543 389 523",oro,3.5)}
    <Solapas c={c}/>
    <Bolsillo x={193} y={334} c={c} escala={.96}/>
    <Bolsillo x={329} y={334} c={c} escala={.9}/>
    <Bolsillo x={194} y={458} c={c}/>
    <Bolsillo x={330} y={456} c={c}/>
    {[325,362,398,475,508].map(y=><Remache x={276} y={y} r={6} key={y}/>)}
    {borde("M134 416Q252 436 377 411L382 442Q263 466 130 448Z",cuero.profundo,3)}
    <Hebilla x={274} y={439}/>
    {[0,1].map(i=><g key={i} transform={i?"translate(366 232) rotate(19)":"translate(122 238) rotate(-20)"}>
      {borde("M-28 -7H23L32 1L23 9H-29Z",c.sombra,2.8)}
      {linea("M-26 -4H20M-25 5H20",oro,2)}
      <Remache x={20} y={1} r={4}/>
    </g>)}
  </>;
}

function Capucha({c,interior}:{c:Color;interior:Color}) {
  return <>
    {borde("M125 242Q100 229 123 199Q122 166 163 163Q217 152 306 182Q342 199 332 228L316 249L269 275Z",c.base)}
    {borde("M140 190Q159 152 302 192Q326 203 312 234L263 248Z",interior.sombra,2.8)}
    {linea("M122 207Q135 174 164 172L202 171",c.luz,4)}
  </>;
}
function Cordones({x,y}:{x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`}>
    {[0,1].map(i=><g transform={i?"translate(54 0) rotate(8)":"rotate(-5)"} key={i}>
      <Remache x={0} y={2}/>
      {linea("M0 2Q8 39 3 78",tinta,6)}
      {linea("M0 2Q8 39 3 78",claro,3.5)}
      {linea("M3 75L3 84",oro,4)}
    </g>)}
  </g>;
}

function Camiseta({s}:{s:Color}) {
  return <>
    {borde("M124 239L188 214Q228 249 291 220L353 244L360 507Q290 530 198 516Z",lino.base)}
    {plana("M173 280L267 307L334 258L336 488L219 506L278 489L306 458L235 476L291 447L305 418L250 351Z",lino.sombra)}
    <Cuello s={s}/>
    {borde("M188 213Q246 246 296 217L307 233Q260 266 185 226Z",lino.base,2.4)}
    {linea("M191 222Q238 251 290 228",lino.luz,4)}
    {linea("M229 495Q283 490 315 472",lino.profundo,2,.6)}
  </>;
}

function Mateo(props:PropsCuerpo) {
  const {p,a}=props, c=p.ropa, s=p.piel;
  return <>
    <g transform="translate(483 227) scale(-.95 .95) rotate(2)">
      <Mochila x={0} y={0}/>
    </g>
    {borde("M342 243Q385 246 395 311Q422 323 425 347Q449 360 438 392Q431 429 407 431Q365 441 339 393Z",c.base)}
    {plana("M372 272L392 326L420 343L392 335L426 379L411 419L364 411L349 367Z",c.sombra)}
    {linea("M388 329Q414 339 418 353M416 353L431 368",c.luz,4)}
    {!p.uniforme && <Capucha c={c} interior={lino}/>}
    <Camiseta s={s}/>
    {p.uniforme?<Chaqueta {...props}/>:<>
      {borde("M128 197Q175 191 241 243Q290 345 249 559Q178 547 129 565L116 532Q108 500 120 458L110 315L111 238Z",c.base)}
      {plana("M118 245Q156 225 164 298L153 424L216 408L170 471L118 492Z",c.sombra)}
      {plana("M119 509L238 480L212 503L249 483L241 522L129 536Z",c.sombra)}
      {borde("M324 204L359 235Q379 272 362 367L371 433Q395 457 383 498L389 536L340 544Q285 416 285 245Q311 233 324 204",c.base)}
      {plana("M318 227L315 333L334 401L362 424L379 491L329 449L300 359Z",c.sombra)}
      {linea("M128 522Q185 505 252 520M333 511L382 503",tinta,3)}
      {[0,11].map(i=><g key={i} transform={`translate(0 ${i})`}>
        {linea("M127 536Q180 518 245 533M344 519L383 515",oro,5)}
      </g>)}
      {linea("M237 242Q280 344 242 553M290 246Q293 421 346 539",oro,3.8)}
      {linea("M127 211Q169 199 229 236M304 270L305 323",c.luz,4)}
      <Cordones x={232} y={247}/>
      <Llama x={309} y={283} s={.57}/>
    </>}
    <g transform="translate(192 284) scale(.90)"><Distintivos a={a} x={0} y={0} giro={4}/></g>
    {borde("M312 228Q339 213 350 267Q363 440 407 468L415 504Q343 478 312 228",cuero.base,3)}
    {linea("M319 231Q350 476 407 496",cuero.luz,3)}
    <Hebilla x={360} y={401} giro={-19}/>
    <Remache x={399} y={482} r={4}/>
    <Libro x={154} y={329} giro={17} s={1.03}/>
    <Agarre x={351} y={294} s={s} espejo giro={-16}/>
    {borde("M366 370Q397 361 388 333Q425 338 413 389Q383 420 366 370",c.base)}
    {linea("M371 376Q404 366 395 337M377 385Q410 375 404 341",oro,4)}
    <PunoLibro x={128} y={416} s={s} angulo={11}/>
    {borde("M115 234Q143 228 161 268Q171 301 142 373Q159 377 164 407Q139 431 149 467Q120 479 105 469Q75 480 60 444Q30 432 44 401Q29 371 58 335Q77 268 94 248Q102 236 115 234Z",c.base)}
    {plana("M144 252Q169 282 151 328L127 366Q98 347 64 371Q85 341 122 333L128 298L136 325Z",c.sombra)}
    {plana("M146 386Q71 366 51 418Q69 394 110 402Q84 415 90 459L113 462Z",c.profundo)}
    {linea("M52 357L78 334M80 312Q100 254 116 245M48 401Q57 364 112 374M69 437Q66 405 100 397",c.luz,5)}
    {linea("M43 398Q70 350 143 373M60 444Q48 389 126 389",tinta,3)}
    {borde("M104 469Q88 427 128 395Q151 396 164 407Q140 432 150 467Q128 476 104 469",c.sombra,2.6)}
    {linea("M116 469Q104 435 137 399M128 470Q117 434 149 403",oro,5)}
  </>;
}

function Samuel(props:PropsCuerpo) {
  const {p,a}=props, c=p.ropa, s=p.piel, manga=p.uniforme?c:miel;
  return <>
    <Mochila x={24} y={207} c={noche}/>
    {borde("M364 243Q410 247 418 328Q435 359 434 377Q456 390 448 418Q464 443 437 479L386 504L350 428L331 287Z",manga.base)}
    {plana("M373 269L393 313L394 388L428 370L408 396L440 393L388 428L435 443L403 482L372 481Z",manga.sombra)}
    {linea("M399 417Q427 408 449 421M396 394Q425 381 436 384",manga.profundo,3)}
    {borde("M369 497Q394 482 393 453Q418 425 439 453Q437 481 381 533L347 512Z",s.base)}
    {plana("M394 455L401 487L380 529L428 469L438 451Q414 432 394 455",s.sombra)}
    {linea("M326 489Q357 525 379 531",p.pantalon.profundo,5)}
    {linea("M324 495Q356 532 374 536",oro,1.8)}
    {!p.uniforme && <Capucha c={miel} interior={miel}/>}
    <Cuello s={s}/>
    {p.uniforme?<Chaqueta {...props}/>:<>
      {borde("M153 182Q204 172 278 238L309 205L362 245L368 429Q386 464 379 491Q319 519 245 519L164 566L145 265Z",miel.base)}
      {plana("M277 255L327 277L360 411L324 400L340 441L292 481L365 448L375 485L240 519Z",miel.sombra)}
      {linea("M261 421L330 418L367 452M260 493Q310 496 378 469",miel.profundo,2.7,.68)}
      <Cordones x={265} y={247}/>
      {borde("M144 205Q208 194 267 264Q296 322 274 548Q175 531 148 553Q132 551 146 519Q132 502 147 476Q134 460 145 416L128 239Z",c.base)}
      {borde("M314 216Q377 206 386 288L382 332Q392 350 382 374Q397 400 390 420Q404 444 391 496L377 504Q338 430 324 295L305 238Z",c.base)}
      {plana("M175 236L224 292L193 411L250 394L176 463L202 452L177 512L255 528L157 530L154 403Z",c.sombra)}
      {linea("M171 274L269 292M192 337L276 348M144 417L274 410M147 476Q185 458 272 477M146 519Q172 503 268 514M337 316L381 330M345 368L383 373M358 420L389 419M369 457L390 452",c.profundo,3)}
      {linea("M157 493Q196 476 258 491M163 522Q192 515 233 519M316 234L341 221",c.luz,3)}
      {linea("M250 254Q303 308 267 541M310 232L331 257",oro,2.5)}
      <Llama x={364} y={281} s={.74}/>
    </>}
    {borde("M142 212Q241 213 219 332L188 459L143 486Q196 248 112 237Z",noche.base)}
    {linea("M138 221Q203 215 211 300L192 410",noche.luz,4)}
    <Hebilla x={202} y={309} giro={9}/>
    <g transform={p.uniforme?"translate(332 289) scale(.9)":"translate(245 280) scale(.81)"}><Distintivos a={a} x={0} y={0} giro={3}/></g>
    {borde("M100 253Q159 187 190 290Q197 335 175 366L184 412Q190 459 134 456Q119 460 114 446Q84 430 89 405Q77 384 94 363Q85 340 100 253",manga.base)}
    {plana("M144 245Q186 258 182 324Q162 299 164 276L148 315L177 353Q138 339 100 374Q135 356 174 369L166 433L128 452Q92 435 95 399L109 407L99 376L138 308Z",manga.sombra)}
    {linea("M94 344Q114 290 127 261M94 399Q109 360 155 362M112 431Q108 412 125 391",manga.luz,5)}
    {linea("M94 365Q130 334 175 361M110 444Q90 366 172 365",manga.profundo,3)}
    {borde("M164 374Q238 356 254 334L271 302Q279 287 286 297Q296 308 284 330L303 330Q319 331 316 345Q325 353 315 363Q323 371 312 379Q315 391 301 394L274 397Q250 402 210 429L179 443Q144 432 164 374",s.base)}
    {plana("M157 407Q170 432 188 421L254 386L313 376L307 390L269 394Q222 417 181 440Q170 447 157 407",s.sombra)}
    {linea("M284 331L273 333M316 345L291 346M315 362L291 361M312 379L288 377",s.profundo,2.5)}
    {linea("M177 376Q221 365 246 347M280 299L276 310M279 336L303 335",s.luz,3.4)}
    {linea("M164 371Q136 426 181 445",manga.profundo,4)}
  </>;
}

function Elias(props: PropsCuerpo) {
  const {p,a}=props, c=p.ropa, s=p.piel;
  return <>
    <Mochila x={31} y={212}/>
    {borde("M334 337L400 329Q409 377 424 396Q451 438 455 509Q460 566 424 582Q397 595 383 574L373 519L374 478L382 440L340 393Z",s.base)}
    {plana("M350 358L402 348L405 378L380 394L410 417L432 504L452 483L453 524L414 569L380 576L384 433L346 395Z",s.sombra)}
    {linea("M410 381L429 407M434 422L443 458",s.luz,4)}
    {linea("M373 381L393 392M407 493L414 504",s.profundo,3)}
    <Cuello s={s}/>
    {borde("M324 240Q380 228 395 287L404 320Q414 332 409 345Q386 370 346 376L320 323Z",c.base)}
    {plana("M346 261Q382 301 365 335L398 324L402 340L341 367Z",c.sombra)}
    {linea("M349 362Q387 349 405 333",oro,3.5)}
    {p.uniforme?<Chaqueta {...props}/>:<>
      {borde("M193 207L262 255L288 210L354 241Q392 253 361 358L355 458Q280 484 163 460Q152 407 143 384L117 249Z",c.base)}
      {plana("M149 261L227 312L205 390L268 359L202 422L311 405L214 451L320 422L358 312L365 322L354 457L291 445L256 463L168 456Z",c.sombra)}
      {linea("M339 256Q364 293 347 336M281 406L322 378M281 448Q321 435 338 418",c.luz,3)}
      {borde("M202 192L178 217L227 253L248 234L263 254L281 233L310 250L291 208L282 197L263 251Z",c.sombra,3)}
      {linea("M185 218L227 248L245 231M283 229L304 243L291 214M263 257L268 305L285 303",oro,2.5)}
      <Remache x={268} y={267}/>
      <Remache x={271} y={290}/>
      <Llama x={222} y={287} s={.68}/>
    </>}
    <Distintivos a={a} x={327} y={290} giro={-4}/>
    <Libro x={327} y={449} giro={-16} s={.78}/>
    {borde("M450 500Q425 506 412 517L393 535Q386 545 397 548Q404 550 418 538L414 551L388 569Q384 578 396 579Q402 586 413 581Q425 584 440 570L451 550Q458 532 455 502",s.base,3)}
    {plana("M449 527Q437 559 397 575L406 581L431 574L444 564L451 546Z",s.sombra)}
    {linea("M397 578L421 563M413 580L431 564M418 538L421 534",s.profundo,2.4)}
    {linea("M396 539L414 522",s.luz,3)}
    {borde("M73 498Q174 417 209 314Q188 222 138 234L158 215Q216 217 238 307Q221 415 88 516Z",cuero.base)}
    {linea("M86 492L165 410Q200 370 214 308Q193 229 148 229",cuero.luz,3.5)}
    <Hebilla x={188} y={409} giro={31}/>
    {borde("M131 227Q184 218 200 307L184 359Q150 344 84 348Q76 335 87 321Q85 245 131 227",c.base)}
    {plana("M151 239L186 288L189 311L169 295L181 334Q134 307 89 319Q131 297 157 310Z",c.sombra)}
    {linea("M95 292Q102 240 138 237M102 312L130 303",c.luz,4)}
    {linea("M86 325Q123 314 185 345",oro,4)}
    {borde("M88 339Q122 332 167 350L202 310L239 345Q201 414 120 442Q69 452 88 339",s.base)}
    {plana("M86 373Q112 341 155 353L131 359Q108 362 92 386ZM91 404Q107 425 143 403Q190 380 221 336L235 345Q175 431 120 439Q95 445 91 404",s.sombra)}
    {linea("M91 372L94 350M111 384Q118 364 155 357",s.luz,4)}
    {linea("M126 357L160 351",s.profundo,2.5)}
    <Agarre x={199} y={284} s={s} giro={-5}/>
    {plana("M183 338L196 324L216 339L211 364L189 376Z",s.base)}
    {linea("M154 351L167 350L195 315M196 386L230 348",tinta,3.2)}
  </>;
}

function David(props:PropsCuerpo) {
  const {p,a}=props, c=p.ropa,s=p.piel;
  return <>
    <Mochila x={27} y={221}/>
    {borde("M334 243Q384 237 393 304L412 367Q426 381 418 410Q430 432 414 450L399 482L355 477L327 349Z",c.base)}
    {plana("M377 267Q379 351 406 355L376 384L409 373L381 404L415 389L405 412L363 442L350 363Z",c.sombra)}
    {linea("M369 427Q396 405 416 419M380 383L407 364M371 411L400 393",c.profundo,3)}
    {borde("M360 451Q385 432 413 455L402 489L356 482Z",noche.base,3)}
    {linea("M361 465Q383 455 405 476",oro,4)}
    {borde("M363 478Q380 459 401 479L380 545L337 513Z",s.base)}
    {plana("M362 479L369 475L376 511L392 496L381 540L356 516Z",s.sombra)}
    {!p.uniforme && <Capucha c={noche} interior={noche}/>}
    <Cuello s={s}/>
    {p.uniforme?<Chaqueta {...props}/>:<>
      {borde("M155 221L261 247L314 214Q384 249 377 307L364 424Q385 469 362 493L371 516Q319 555 213 520Q192 506 146 523L146 499Q125 486 151 463L136 345L100 270Z",c.base)}
      {plana("M167 253L229 274L318 274L352 258Q347 302 364 325L343 342L355 397L345 419L376 461L362 445L311 423L330 472L360 480Q290 522 209 479L164 487L216 500L192 501Q283 545 343 519L371 516L353 492L312 496L270 489L320 483L313 446L247 453L168 422Z",c.sombra)}
      {linea("M225 417H320Q329 450 345 463M212 434L190 463M148 517Q192 502 213 514Q309 549 368 509",oro,3.5)}
      {linea("M168 478L191 459M236 504Q277 521 313 515M351 428L362 461",lino.luz,4,.63)}
      {borde("M113 220Q150 176 266 240Q291 232 311 191L333 222L291 256Q251 269 177 240Z",noche.base,3)}
      {linea("M135 208Q160 199 218 224M288 242L313 213",noche.luz,4)}
      <Cordones x={239} y={247}/>
    </>}
    {[0,1].map(i=><g key={i} transform={i?"translate(214 10) scale(.82 .88)":"translate(0 0)"}>
      {borde(i?"M113 240Q180 194 208 308Q205 466 112 479L79 463Q182 421 178 311Q174 249 109 258Z":"M113 240Q180 194 208 308Q198 444 114 474L87 457Q215 305 109 258Z",cuero.base)}
      {linea("M127 237Q179 239 191 295L184 350",cuero.luz,4)}
      <Hebilla x={188} y={307}/>
    </g>)}
    <g transform="translate(319 283) scale(.85)"><Distintivos a={a} x={0} y={0} giro={-4}/></g>
    <Libro x={219} y={307} giro={19} s={.9}/>
    <PunoLibro x={199} y={393} s={s} angulo={-5}/>
    {borde("M105 254Q151 221 178 273Q192 315 160 351Q192 350 180 372Q209 366 221 392L205 448Q168 463 144 452Q118 463 102 441Q84 419 95 403Q72 385 91 361Q81 338 96 315Q88 272 105 254",c.base)}
    {plana("M143 257Q166 294 150 334L114 351L144 346L169 353L103 373Q136 364 169 373L123 410L108 407L130 446L103 437L98 402L85 389L90 377L111 360L89 364L108 344L161 310Z",c.sombra)}
    {plana("M182 369Q143 384 148 427L131 417L141 449L120 442Q128 456 151 448L175 436Z",c.sombra)}
    {linea("M111 270Q116 253 135 251M94 340L135 312M95 384Q118 365 138 365M118 403L151 381",c.luz,5)}
    {linea("M92 361L119 346M96 404Q121 381 155 375M144 450Q125 414 167 384",c.profundo,2.4,.7)}
    {borde("M150 449Q138 398 181 372Q202 371 218 390Q191 414 203 448Q178 455 150 449",noche.base)}
    {linea("M214 387Q183 414 197 449",oro,5)}
    {linea("M160 411Q167 384 182 381",noche.luz,3)}
    <Llama x={119} y={304} s={.66}/>
  </>;
}

function CamisaAbierta({id,p}:PropsCuerpo) {
  const c=p.ropa, joel=id==="joel";
  return <>
    {borde("M129 232L191 202L230 220Q278 281 280 369L269 562Q197 557 123 530L143 486L118 441L132 418L118 385Z",c.base)}
    {borde("M295 203L382 234L361 369L405 546L334 564L305 377Q294 304 295 203",c.base)}
    {plana("M142 252L180 333L148 360L209 370L224 459L193 484L244 466L202 513L266 548L132 527L159 495L130 440L154 402Z",c.sombra)}
    {plana("M301 266L354 310L347 373L400 539L345 550L335 447L358 473L327 396Z",c.sombra)}
    {linea("M138 515L260 548Q281 314 226 230M309 234L345 548L397 536",c.luz,2.6)}
    {linea("M143 517L258 541L266 457M343 483L354 542L394 532",oro,1.6,.8)}
    {joel ? <>
      {borde("M187 204L204 186Q224 215 263 265L231 244L216 256Z",c.sombra,3)}
      {linea("M194 204L216 247L231 238",c.luz,3)}
      <Bolsillo x={200} y={419} c={c}/>
      <Bolsillo x={363} y={337} c={c} escala={.78}/>
      <Bolsillo x={372} y={432} c={c} escala={.72}/>
      {linea("M242 254Q296 341 270 557M298 230L337 559",oro,4)}
    </> : <>
      {borde("M196 185L165 212L205 251L229 224L248 255L232 216ZM281 190L314 215L327 242L301 229L293 269Z",c.sombra,3)}
      {linea("M173 214L206 243L221 227M301 224L319 232",oro)}
      {[263,305,443,488,531].map((y,i)=><Remache x={[243,253,264,260,256][i]} y={y} r={6} key={i}/>)}
    </>}
    <Llama x={352} y={282} s={.79}/>
  </>;
}

function Reloj({x,y,giro,s=1}:{x:number;y:number;giro:number;s?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    {borde("M-12 -18H9Q24 4 10 47H-13Q-2 15 -12 -18",cuero.sombra,3)}
    {linea("M-6 42L-3 18",cuero.luz,2)}
    <circle r={18} stroke={tinta} strokeWidth={3} fill={oro}/>
    <circle r={14} fill={lino.luz} stroke={avellana} strokeWidth={2}/>
    {linea("M-6 -5L0 0L7 -4",tinta,2.2)}
    {linea("M0 -11V-9M10 0H8M0 11V9M-10 0H-8",avellana,1.7)}
  </g>;
}

function Andres(props:PropsCuerpo) {
  const {p,a}=props, c=p.ropa, s=p.piel;
  return <>
    {borde("M367 234Q395 228 410 283Q440 298 440 337Q473 362 444 398Q435 427 385 431L358 369Z",c.base)}
    {plana("M379 272L413 293L393 289L425 319L392 308L442 362L433 404L383 425L364 340Z",c.sombra)}
    {linea("M390 311Q428 312 437 344M407 298L394 289M430 343Q457 365 442 390",c.luz,3.4)}
    <Camiseta s={s}/>
    {p.uniforme?<Chaqueta {...props}/>:<CamisaAbierta {...props}/>}
    {borde("M316 214L343 227Q279 397 211 473L179 510L150 489Q298 301 316 214",cuero.base)}
    {linea("M335 227L292 320L184 489",cuero.luz,2.8)}
    <Hebilla x={192} y={464} giro={34}/>
    <Bandolera x={76} y={465}/>
    <g transform="translate(190 266) scale(.83)"><Distintivos a={a} x={0} y={0} giro={-5}/></g>
    {borde("M166 321L201 308Q225 313 245 337L345 365L395 341Q439 351 418 414Q379 452 233 399L191 359Z",s.base)}
    {plana("M219 342L334 389L406 369L417 411Q375 445 237 395Z",s.sombra)}
    {linea("M266 397Q364 410 393 403",s.luz,4)}
    {borde("M146 308Q159 293 181 300L223 315L247 346L189 345L151 326Z",s.base,3)}
    {linea("M159 304L194 313M163 316L190 323M166 326L185 331",s.profundo)}
    {linea("M177 302L205 310",s.luz,3)}
    {borde("M379 342Q428 316 437 377Q447 433 392 431Q425 380 379 342",lino.sombra)}
    {plana("M399 344Q432 350 426 386Q422 365 403 353L425 387L399 427Q416 377 399 344",lino.profundo,.7)}
    {linea("M394 341Q415 335 428 356",lino.base,4)}
    {borde("M206 339Q260 346 316 322Q343 313 366 336L386 347L338 360Q288 409 198 414Z",s.base)}
    {plana("M213 395L297 357L289 374L344 331L381 346L335 357Q281 409 205 411Z",s.sombra)}
    {linea("M228 348Q271 341 298 333",s.luz,5)}
    <Reloj x={319} y={329} giro={-8} s={.86}/>
    {borde("M132 231Q78 229 87 314Q74 340 106 371Q126 431 210 416Q183 372 220 333Q168 313 160 275Q157 239 132 231",c.base)}
    {plana("M142 245L158 290L186 314L139 308L178 321Q117 329 152 400L183 413Q126 401 106 368L114 375L116 349L128 328L99 331L116 321L90 313L112 301L147 307Z",c.sombra)}
    {linea("M95 292Q91 248 118 243M97 317Q113 302 139 306M124 372Q134 332 176 329",c.luz,4)}
    {linea("M89 296Q120 278 152 304M105 369Q98 338 131 322M135 395Q126 369 145 349",c.profundo,3)}
    {borde("M190 328Q221 321 240 338Q199 391 220 418Q193 431 170 411Q153 368 190 328",lino.sombra)}
    {plana("M206 330L180 374L183 356L168 392L178 410L212 418L201 398L205 355L185 379Z",lino.profundo,.66)}
    {linea("M176 359L199 334M191 397L207 359",lino.luz,4)}
  </>;
}

function Joel(props:PropsCuerpo) {
  const {p,a}=props, c=p.ropa,s=p.piel,manga=p.uniforme?c:lino;
  return <>
    {borde("M366 242Q417 259 414 348Q450 375 453 414Q455 453 422 463L365 462L342 347Z",manga.base)}
    {plana("M385 273L412 349L381 355L430 372L389 384L443 394L377 420L361 391Z",manga.sombra)}
    {linea("M382 371Q406 344 429 371M366 418Q404 382 439 387",manga.profundo,2.5)}
    <Camiseta s={s}/>
    {p.uniforme?<Chaqueta {...props}/>:<CamisaAbierta {...props}/>}
    {borde("M368 438Q401 396 435 442Q428 502 380 558L347 537L327 560Q314 567 308 555Q312 537 357 514Z",s.base)}
    {plana("M363 476L375 433L403 419L393 467L386 449L372 526L326 550L369 504Z",s.sombra)}
    {linea("M407 434L411 440L400 467M317 552L324 546",s.luz,4)}
    <Reloj x={397} y={518} giro={119} s={.85}/>
    {linea("M344 538L379 560",tinta,4)}
    {linea("M348 546L378 566",oro,1.8)}
    <Bandolera x={64} y={473}/>
    {borde("M318 219L349 228Q306 370 166 510L144 488Q275 327 318 219",cuero.base)}
    {linea("M338 227L291 336L157 493",cuero.luz,3)}
    <Hebilla x={197} y={441} giro={32}/>
    <g transform="translate(188 276) scale(.9)"><Distintivos a={a} x={0} y={0} giro={-5}/></g>
    <g transform="translate(304 278) rotate(19)">
      {borde("M-18 20H18L11 147Q0 154 -11 147Z","#362d37")}
      {linea("M-9 37L-5 137","#817378",3)}
      <circle r={34} fill="#524754" stroke={tinta} strokeWidth={4}/>
      {plana("M-26 17Q25 13 23 -21Q41 1 20 25Q-9 42 -26 17","#302735")}
      {linea("M-25 -9Q-17 -27 4 -26","#847483",5)}
      {linea("M-33 -2Q0 4 32 -2",tinta,4)}
      {linea("M-33 -5Q0 1 32 -5","#a79999",1.6)}
      {linea("M-17 35H17M-11 138H11",oro,3)}
    </g>
    {borde("M116 229Q92 224 73 251Q45 273 44 330Q19 355 33 374Q11 407 58 426L149 390Q166 321 143 271Q130 250 116 229",manga.base)}
    {plana("M114 239L145 305L130 351L89 339L122 311L74 327L130 272Z",manga.sombra)}
    {linea("M56 314Q65 265 96 243M36 358L67 336M40 383Q69 353 104 352",manga.luz,5)}
    {linea("M45 331Q104 297 151 359M33 374Q89 314 147 367",manga.profundo,2.9)}
    {borde("M45 405Q65 350 135 359Q191 364 227 335L269 374L163 429Q132 454 61 454Q31 450 45 405",s.base)}
    {plana("M46 414Q71 446 137 416L233 370L260 375Q181 402 154 431Q72 465 46 443Z",s.sombra)}
    {linea("M59 393Q85 363 122 364M143 365L200 356",s.luz,4)}
    <Agarre x={245} y={309} s={s} giro={14}/>
    {plana("M205 351L237 322L261 369L234 388L210 368Z",s.base)}
    {linea("M192 353L225 335L239 313",tinta,3.1)}
  </>;
}

const poses:Record<string, (props: PropsCuerpo) => React.JSX.Element> = {
  mateo:Mateo, samuel:Samuel, elias:Elias, david:David, andres:Andres, joel:Joel,
};
export function CuerpoH(props:PropsCuerpo) {
  const Pose=poses[props.id] ?? Mateo;
  return <g strokeLinejoin="round" strokeLinecap="round">
    <Piernas {...props}/>
    <Pose {...props}/>
  </g>;
}
