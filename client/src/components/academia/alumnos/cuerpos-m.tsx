import type { PropsCuerpo } from "./tintas";
import { Distintivos } from "./adornos";

type Tinta = PropsCuerpo["p"]["piel"];
type Prenda = { t: Tinta };
const tinta = "#341c22", cuero = "#a4542d", borde = "#603025", cueroSombra = "#6f3524", cueroLuz = "#d4864a";
const oro = "#efac45", brillo = "#ffdf86", papel = "#fff1da", canto = "#db9e64";
const lino: Tinta = { base: "#f8ddb2", luz: "#fff3d7", sombra: "#d4a27c", profundo: "#a86c55" };
const grana: Tinta = { base: "#893240", sombra: "#5b2233", profundo: "#441b2a", luz: "#bc575b" };

// Motivos pequeños sobre el cuero y las solapas.
function Llama({x,y,s=1}:{x:number; y:number; s?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke="none">
    <path d="M-2-19C6-13 10-7 8 0L12-6C22 17-5 24-13 10Q-18 1-9-10L-8-2Q1-8-2-19Z" fill="#ff892c" />
    <path d="M3-4Q4 1-1 6L6 2C11 14-6 19-7 9Q-7 5 3-4Z" fill="#ffe077"/>
  </g>;
}

function Hebilla({x,y,giro=0,s=1}:{x:number; y:number; giro?:number; s?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} fill="none">
    <rect x="-16" y="-14" width="32" height="28" rx="4" strokeWidth={8}/>
    <rect x="-16" y="-14" width="32" height="28" rx="4" stroke={oro} strokeWidth={4.6}/>
    <path d="M-15-4V-11Q-15-14-10-14H4M14 4V10M-15 0H-5" stroke={brillo} strokeWidth="2.5"/>
  </g>;
}

function Bolso({x,y,giro=9,s=1}:{x:number; y:number; giro?:number; s?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    <path fill="#31152e" opacity=".3" stroke="none" d="M8 8H147L134 110Q131 135 107 135H36Q0 135-3 99Z"/>
    <path fill={cueroSombra} d="M21 0H137Q149 3 145 22L137 97Q135 122 110 124H39L17 118Q2 112 2 98Z"/>
    <path fill={cuero} d="M12 18Q14 1 35 0H124L115 97Q112 119 94 119H19Q-2 119 0 98Z"/>
    <path d="M9 56L5 91Q2 113 20 113H93Q108 113 109 95L115 46" fill="none" stroke={cueroLuz} strokeWidth="2.5"/>
    <path fill={cueroSombra} stroke="none" d="M9 36L116 15L103 49Q96 70 71 70H5Z"/>
    <path fill="#b86435" d="M130 0H26Q12 0 6 12L-1 39Q-6 57 15 58H74Q94 58 99 39L106 14Q112-1 130 0Z"/>
    <path d="M103 7L33 6Q17 6 13 17L5 39Q3 51 18 51H74Q90 50 93 37L100 13" fill="none" stroke="#f5b464" strokeWidth="1.7" strokeDasharray="4 4"/>
    <path d="M55 53L83 53L80 88Q78 99 68 98L58 97Q49 96 51 86Z" fill={cuero} />
    <Hebilla x={67} y={60} s={.87} />
    <path d="M119 35L125 1H144L137 43Q123 51 119 35Z" fill={cuero} strokeWidth={2}/>
    <circle cx="129" cy="31" r="4.5" fill={oro} strokeWidth={1.7}/>
    <Llama x={56} y={27} s={.76}/>
  </g>;
}

function Cinturon({x,y,w,oscuro=false}:{x:number; y:number; w:number; oscuro?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${w/154} 1)`}>
    <path fill={oscuro?"#423043":cueroSombra} d="M1-8Q77 0 153-5L156 18Q81 26 0 15Z"/>
    <path fill="none" d="M4-4Q72 4 152-1" stroke={cueroLuz} strokeWidth={2}/>
    <path fill={oscuro?lino.base:"#5b3d48"} d="M15-10L25-9L22 21L12 20ZM129-7L139-8L143 21L132 22Z"/>
    <Hebilla x={102} y={9} s={.92}/>
    <path d="M34 7H35M46 8H47M58 9H59" strokeWidth="4"/>
  </g>;
}

function Tenis({t,frente=false}:Prenda & {frente?:boolean}) {
  if (frente) return <g>
    <path fill={t.base} d="M-30-52Q-32-76-13-79H19Q34-77 32-59L36-22L34-8Q32-1 22 0Q-25 6-35-7Q-40-20-30-52Z"/>
    <path fill={t.sombra} stroke="none" d="M20-73Q21-46 30-31L26-18H34L31-61Q29-71 20-73Z"/>
    <path d="M-19-65Q0-74 18-64L20-38Q0-50-20-39Z" fill={t.sombra} strokeWidth="2.3"/>
    <path d="M-16-60L17-52M17-60L-16-51M-18-47L18-38M18-47L-19-39" fill="none" stroke={papel} strokeWidth="4.5"/>
    <path d="M-34-24C-25-46 23-46 34-24Q29-9-5-11Q-33-11-34-24Z" fill={t.luz} strokeWidth="2"/>
    <path d="M-36-19Q-6-10 36-19V-8Q33 0 19 0H-18Q-36-1-36-8Z" fill={papel}/>
    <path d="M-31-10Q-6-4 30-10" fill="none" stroke={canto} strokeWidth="2"/>
  </g>;
  return <g>
    <path fill={t.base} d="M3-55Q3-70 15-67L51-58Q68-71 76-50Q89-34 111-32Q126-30 130-15L123-6H5Z"/>
    <path fill={t.sombra} d="M5-53Q28-38 46-41L49-21L4-19Z" stroke="none"/>
    <path d="M34-48Q36-25 51-19M86-39Q77-44 71-21M5-27L21-24" stroke={t.profundo} fill="none" strokeWidth="1.8"/>
    <path d="M50-46L65-55M57-39L74-48M64-34L80-42" fill="none" stroke={papel} strokeWidth="4.8"/>
    <path d="M89-32Q115-40 127-22L123-14L80-17Z" fill={t.luz} strokeWidth="2.2"/>
    <path d="M2-23L48-18Q89-10 131-22L132-6Q115 3 61 0L1-6Z" fill={papel}/>
    <path d="M8-14Q81-1 125-12" stroke={canto} strokeWidth="2.3" fill="none"/>
  </g>;
}

function Mocasines({t,piel,corto=false}:Prenda & {piel:Tinta; corto?:boolean}) {
  return <g>
    <path fill={piel.base} d={corto?"M112 849L166 858L144 962L91 963ZM208 866H256L269 956H211Z":"M128 797L178 819L130 961L72 962ZM219 851L266 852Q258 933 271 957L214 959Z"}/>
    <path fill={piel.sombra} stroke="none" d={corto?"M112 857L166 864L151 922L149 899L102 903ZM211 880L255 879L260 919L212 910Z":"M130 811L174 824L145 900L109 879ZM220 872L263 879V931L217 914Z"}/>
    <g transform={`translate(${corto?118:86} 992) rotate(${corto?4:23})`}>
      <path fill={t.sombra} d="M-29-69Q-18-49 8-49L27-55L34-24Q34-1 8 1H-10Q-36 0-35-27Z"/>
      <path fill={t.base} d="M-26-49Q-8-64 20-51L29-29Q30-8 5-7H-8Q-31-8-30-32Z"/>
      <path fill={t.luz} d="M-28-33Q0-41 28-32L26-44Q0-53-26-44Z" strokeWidth={2.5}/>
      <path d="M-21-25Q-19-7 11-15M-16-41Q5-47 21-40" fill="none" stroke={oro} strokeWidth="2.3"/>
    </g>
    <g transform={`translate(${corto?206:209} 991)`}>
      <path fill={t.sombra} d="M3-56Q36-28 54-46L74-33L114-26Q127-25 126-10Q116-2 74-4L6-13Z"/>
      <path fill={t.base} d="M40-22Q49-49 67-42Q76-30 111-29L122-16L67-11Z"/>
      <path d="M49-22Q53-41 68-40L80-34Q60-33 60-17Z" fill={t.luz} strokeWidth="2"/>
      <path d="M2-20L61-12Q92-6 127-16L128-5Q109 3 70 1L42-6V-1L3-6Z" fill="#432029"/>
      <path d="M76-25L107-23M51-29L58-34" fill="none" stroke={oro} strokeWidth="2"/>
    </g>
  </g>;
}

function Falda({ t, larga=false }: Prenda & { larga?:boolean }) {
  return <g transform={larga?"translate(0 44) scale(1 .966)":undefined}>
    {!larga && <path fill={t.profundo} d="M12 818Q100 900 212 902Q288 916 373 876L309 733L81 777Z"/>}
    <path fill={t.base} d={larga?
      "M111 408Q76 638 12 856Q14 875 44 873Q61 896 102 886Q135 872 179 893Q209 904 228 892Q270 907 309 885Q358 896 378 867Q328 624 296 410Z":
      "M171 420Q139 611 5 830Q21 815 55 842Q100 833 185 887Q231 918 293 897Q327 903 354 885Q388 891 402 862Q360 688 327 419Z"}/>
    <path fill={t.sombra} stroke="none" d={larga?
      "M127 472Q104 710 44 872L68 875Q102 788 127 472M188 455Q132 785 97 885L133 873Q167 686 188 455M231 439L206 892L229 886Q219 820 231 439M263 456Q261 800 309 880L332 881Q286 698 263 456":
      "M198 455Q170 716 54 841L82 839Q164 730 198 455M249 459Q221 732 153 864L184 881Q221 747 249 459M291 462Q261 771 282 896L305 894Q284 661 291 462M318 466Q334 812 354 883L378 881Q332 656 318 466"}/>
    <path fill={t.luz} stroke="none" opacity=".72" d={larga?
      "M92 588Q59 816 24 853L56 754ZM179 599Q174 743 129 862Q165 664 179 599M249 565L252 839L272 812ZM323 666L362 847L333 779Z":
      "M140 567Q81 795 28 812ZM220 563Q172 791 96 818Q173 732 220 563M263 632L251 839L207 870ZM307 543L332 810L301 762Z"}/>
    <path d={larga?"M37 855Q61 866 89 865M95 885Q138 846 190 882M221 878L222 749M282 879L292 836M338 867L333 805":"M18 812Q29 799 58 823Q91 813 181 864Q260 900 395 853"} stroke={oro} fill="none" opacity={larga?.43:.96} strokeWidth={2.4} strokeDasharray={larga?"4 6":"9 4"}/>
  </g>;
}


// Pantalones de pinzas, cruzados o anchos. Las costuras siguen la caída de cada pierna.
function Pantalon({id,p}:PropsCuerpo) {
  const t=p.pantalon;
  if (id==="sara") return <>
    <g transform="translate(145 981)"><Tenis t={p.zapato}/></g>
    <g transform="translate(67 981) rotate(-18) scale(.94 1.34)"><Tenis t={p.zapato} frente/></g>
    <path fill={t.sombra} d="M200 475H273Q284 498 267 602L232 755Q205 831 222 925Q180 939 138 935L154 784L181 661Z"/>
    <path fill={t.base} d="M109 475Q95 570 136 658L151 701Q133 707 136 733L58 867Q67 897 120 906L219 749Q237 718 225 654L201 524L213 481Z"/>
    <path fill={t.sombra} stroke="none" d="M202 541L223 661Q229 719 206 753L119 903L83 888L148 798L118 817L185 734L150 741Q193 721 192 672L171 601Z"/>
    <path fill={t.luz} stroke="none" d="M123 557L151 646L147 587ZM153 736Q171 716 183 717L150 768L116 809Z"/>
    <path stroke={canto} strokeWidth="2" strokeDasharray="6 5" fill="none" d="M118 548L163 681Q175 710 154 747L76 883M216 927L150 931L164 835"/>
    <path stroke={t.profundo} strokeWidth="2.6" fill="none" d="M65 859Q86 884 125 893M144 919L219 915M138 733Q158 712 180 714"/>
  </>;
  const m=id==="miriam", r=id==="ruth";
  return <>
    <g transform={`translate(${m?179:r?167:192} 987) scale(${r?.84:1} 1)`}><Tenis t={p.zapato}/></g>
    <g transform={`translate(${m?86:r?51:47} 991) rotate(${m?-21:r?4:13}) scale(1.05 1.28)`}><Tenis t={p.zapato} frente/></g>
    <path fill={t.base} d="M151 421Q116 478 114 555L158 717Q197 782 176 906L173 951Q208 965 242 948Q284 916 315 948L325 502Q325 462 294 421Z"/>
    <path fill={t.sombra} stroke="none" d="M171 498L260 534L236 558L285 546L239 591Q229 735 210 828L182 906L174 949L196 952L215 906L205 934L271 908L304 921L267 890Q235 906 244 843L278 673L273 610L317 533L318 508Z"/>
    <path fill={t.luz} stroke="none" d="M286 552L314 531L295 714L270 816L283 736L270 747ZM251 915L277 910L303 923L277 920Z"/>
    <path fill={t.base} d={m?"M139 433L230 433Q256 487 247 586L220 732L148 934Q73 925 51 860L114 703Q125 687 115 674Q92 581 139 433Z":
      "M154 420H244L239 577L164 962Q84 928 13 935Q5 893 54 804Q98 731 104 639Q110 495 154 420Z"}/>
    <path fill={t.sombra} stroke="none" d={m?
      "M201 494L241 544L245 592L218 733L147 931Q116 926 94 913Q151 856 191 696L154 719L211 628L187 656L192 579L150 542L227 566Z":
      "M190 459L228 507L236 569L163 960L123 945Q168 791 198 535L161 597L193 514L156 527Z"}/>
    <path fill={t.luz} stroke="none" d={m?
      "M131 508Q109 594 126 679L164 648L131 690L85 805L106 719L73 792Q103 704 117 682Q95 577 131 508Z":
      "M145 467Q119 544 112 644Q120 652 172 593Q112 668 105 714L101 763L72 829L115 790Q85 833 23 873Q33 840 62 801Q101 739 106 641Q109 515 145 467Z"}/>
    <path stroke={m?"#edd1a0":t.luz} fill="none" strokeWidth="2.6" strokeDasharray="6 4" d={m?"M156 495Q138 552 149 654L89 896M309 514L296 928":"M163 460Q115 793 53 934M303 479L292 932"}/>
    <path stroke={t.profundo} fill="none" strokeWidth={2} d="M233 467V513Q255 524 269 495V453M234 551L247 534L268 529M304 453Q299 485 325 498M176 928Q205 944 239 929Q287 902 317 929"/>
    <path stroke={t.luz} strokeWidth={3} fill="none" d={m?"M54 851Q86 912 151 916":"M17 915Q84 911 164 943"}/>
  </>;
}

function Cuello({t}:Prenda) {
  return <g>
    <path fill={t.base} d="M229 155H280Q276 218 296 232L264 288L210 230Q230 213 229 155Z"/>
    <path fill={t.sombra} stroke="none" d="M230 170H278V217Q261 217 229 206L225 216Q232 199 230 170Z"/>
    <path stroke={t.luz} strokeWidth={3} fill="none" d="M282 212L286 223"/>
  </g>;
}

// La cintura y las mangas quedan detrás de correas, objetos y manos.
function Chaqueta({id,p}:PropsCuerpo) {
  const {ropa:t,uniforme:u}=p;
  const uni=u || id==="sara" || id==="miriam";
  const suelta=id==="ester" || id==="ines";
  const y=u?525:id==="ester"?698:id==="ines"?602:id==="sara"?548:499;
  const corta=!u && (id==="noemi" || id==="ruth");
  const base=corta && id==="noemi"?lino:t;
  return <>
    <path fill={base.base} d="M219 219Q156 232 135 264Q116 293 156 371Q176 413 149 461Q216 486 346 460L342 395Q358 358 367 298Q373 246 293 226L282 214L261 247Z"/>
    <path fill={base.sombra} stroke="none" d="M144 268L197 346L176 358L252 390L208 391L242 410L174 422L274 444L153 459Q177 405 152 352Z"/>
    <path fill={base.luz} stroke="none" d="M213 238L251 293L225 355L231 296L194 250ZM332 290L348 341L339 367Z"/>
    <path fill="none" stroke={base.profundo} strokeWidth={2.3} d="M153 347Q188 377 212 402M151 427Q191 433 203 428M339 412L303 430"/>
    <Cuello t={p.piel}/>
    <path fill={lino.base} d="M202 227L216 221Q252 263 292 223L316 234L318 332L305 465Q265 478 216 461Z"/>
    <path fill={papel} d="M216 230Q253 266 295 224L300 235Q264 280 215 242Z" stroke={lino.sombra} strokeWidth={2}/>
    <path fill={lino.sombra} stroke="none" d="M224 259L248 319L243 381L284 363L260 385L293 390L226 433Z"/>
    {corta && id==="noemi" && <g>
      <path d="M202 233L218 207L251 231L258 281L232 243L215 260ZM285 213L310 233L286 239L263 277L275 234Z" fill={papel} />
      <path d="M259 271L268 425" stroke={lino.profundo} strokeWidth={2}/>
      <path fill={t.base} d="M198 215Q173 218 137 245L118 277Q130 258 157 272L264 370L370 267Q359 245 318 230L266 324Q241 249 198 215Z"/>
      <path stroke={t.sombra} d="M141 247Q180 224 266 338L335 239M166 235Q209 246 262 327" fill="none" strokeWidth={7}/>
      <path d="M145 255L260 355L359 260" fill="none" stroke={oro} strokeWidth={3} />
      {Array.from({length:9},(_,i)=><path key={i} d={`M${182+i*9} ${282+i*8}l-2 -11 8 10 9 2 -8 4Z`} fill={brillo} stroke="none"/>)}
    </g>}
    {corta && id==="ruth" && <g>
      <path fill={t.base} d="M201 226L219 209L266 263L291 214L310 234L315 427H200Z" stroke="none"/>
      <path fill={t.base} d="M208 224L220 213L259 258L247 254L219 268ZM290 213L310 237L286 243L271 266Z"/>
      <path stroke={oro} strokeWidth={3} fill="none" d="M208 222L221 267L246 252M293 218L306 234L287 241M266 267Q299 305 280 429M233 272L245 415"/>
      {[283,328,364,406].map(v=><circle key={v} cx={272} cy={v} r={4} fill={oro} strokeWidth={2}/>)}
    </g>}
    {!corta && <g>
      <path fill={t.base} d={`M216 216L136 246Q126 301 157 367Q167 404 130 ${y-21}L233 ${y}Q254 374 245 269ZM291 218Q336 229 359 251Q364 303 345 399L371 ${y-12}L311 ${y}Q306 407 311 333Q311 270 291 218Z`}/>
      <path fill={t.sombra} stroke="none" d={`M145 263L206 356L177 361L222 399L201 409L172 400L187 434L171 ${y-22}L133 ${y-23}Q177 375 145 263ZM347 321L332 388L363 ${y-16}L335 ${y-12}L318 403Z`}/>
      <path fill={t.luz} stroke="none" d={`M158 244Q203 219 216 228L221 243L195 235L160 266ZM216 404L229 450L220 ${y-11}L207 ${y-21}ZM333 251L349 272L350 300Z`}/>
      <path fill="none" stroke={uni?oro:t.luz} strokeWidth={uni?3.4:5} d={`M135 ${y-29}L226 ${y-10}Q243 361 237 268M304 270Q304 377 317 ${y-10}L366 ${y-20}`}/>
      {!uni && suelta && <>
        <path fill={t.base} d={`M155 ${y-129}L213 ${y-118}L203 ${y-57}Q170 ${y-44} 146 ${y-66}ZM333 ${y-129}L359 ${y-136}L367 ${y-62}L344 ${y-57}Z`}/>
        <path d={`M154 ${y-119}L210 ${y-108}M336 ${y-118}L359 ${y-126}`} stroke={oro} fill="none"/>
      </>}
      {uni && !u && <>
        <path fill={t.base} d={`M135 ${y-68}L238 ${y-49}L233 ${y}L129 ${y-19}ZM310 ${y-51}L363 ${y-62}L370 ${y-12}L311 ${y}Z`}/>
        {[13,28].map(n=><path key={n} d={`M137 ${y-61+n}L231 ${y-43+n}M319 ${y-44+n}L365 ${y-55+n}`} fill="none" stroke={oro} strokeWidth={5}/>)}
        <path fill={t.base} d="M245 272L209 243L216 208L236 224ZM289 211L303 228L306 263L295 273Z"/>
        <path fill="none" d="M217 220Q231 238 238 261M298 222L301 254" stroke={oro} strokeWidth={4}/>
      </>}
      {u && <>
        <path fill={t.base} d="M238 266L272 326L304 258L317 526L229 525Z"/>
        <path d="M272 315V515" stroke={oro} strokeWidth={4}/>
        <path fill={t.sombra} d="M214 202L274 311L197 264L215 252L186 246ZM285 203L269 312L331 262L307 253L328 246Z"/>
        <path stroke={oro} strokeWidth={3} fill="none" d="M214 207L271 306L204 263L222 250L191 243M286 209L272 304L325 263L302 251L321 245"/>
        <path fill={t.sombra} d="M128 247L190 218L197 239L142 265ZM312 222L369 242L362 259L307 239Z"/>
        <path d="M136 249L186 226M315 229L364 247" stroke={oro} strokeWidth={7}/>
        {[329,367,405,449,494].map(v=><circle key={v} cx={284} cy={v} r="6" fill={oro} strokeWidth={2}/>)}
        <Cinturon x={149} y={436} w={201} oscuro/>
      </>}
    </g>}
    {id==="ester" && !u && <g>
      <path fill={oro} d="M211 213Q208 202 221 200L276 233L283 207Q298 216 295 242L282 255L301 327Q275 309 269 266Q271 300 247 326Q235 302 253 255Q193 239 211 213Z"/>
      <path fill="#cc6c24" stroke="none" d="M212 219L267 247L245 242ZM275 255Q291 271 296 309L281 287ZM259 259Q248 279 248 301L265 260Z"/>
      <path fill={brillo} d="M253 236Q263 225 280 230Q291 238 280 260L265 259Z"/>
    </g>}
  </>;
}


// Encuadernación con lomo vuelto, hojas desiguales y guía de lectura.
function Abierto() {
  return <g>
    <path fill={canto} d="M11 15L21 0Q93 6 113 34Q143 6 207 4L226 24L179 73L55 61Z"/>
    <path fill={papel} stroke={borde} strokeWidth="2" d="M8 24L20 4Q100 16 113 37Q137 13 211 8L221 23Q152 17 114 57Q81 28 8 27Z"/>
    <path stroke={canto} strokeWidth="1.7" fill="none" d="M19 13Q89 22 108 42M15 20Q88 27 103 44M122 41Q147 20 210 15"/>
    <path fill={cueroSombra} d="M0 26Q51 21 108 46H120Q168 18 231 20L184 120Q145 116 77 131Q29 104-48 113Z"/>
    <path fill="#773820" stroke={cueroLuz} strokeWidth="2" d="M3 31Q47 28 101 50L68 119Q35 104-38 106ZM126 50L92 122Q136 109 181 114L222 26Q167 28 126 50Z"/>
    <path d="M-25 100L10 37L45 40M194 36L212 34L201 57" fill="none" stroke={oro} strokeWidth={1.5}/>
    <path fill="#512629" strokeWidth={2.6} d="M106 46L122 46L91 128L74 131Z"/>
    <path fill="#c84240" strokeWidth={1.8} d="M116 46L125 46L120 132L113 124L106 131Z"/>
  </g>;
}

function Libro({t,anilla=false}:Prenda & {anilla?:boolean}) {
  return <g>
    <path d="M56 121V172L64 164L72 171V114Z" fill="#bd3548" strokeWidth={2}/>
    <path d="M0 7L16-4H105Q111-4 111 4V134L96 146H6Q0 146 0 140Z" fill={t.profundo}/>
    <path fill={papel} strokeWidth="2" d="M5 9L17 0H104L96 10Z"/>
    <rect x="0" y="8" width="99" height="138" rx="6" fill={t.base}/>
    <rect x="7" y="14" width="84" height="125" rx="3" fill="none" stroke={oro} strokeWidth="1.6" strokeDasharray="4 3"/>
    <path d="M1 138V16Q1 9 10 10V144Q2 145 1 138Z" fill={t.sombra} strokeWidth="1.5"/>
    <path d="M102 14V128L109 121V6Z" fill={t.sombra} stroke="none"/>
    {anilla ? Array.from({length:10},(_,i)=><g transform={`translate(0 ${20+i*12})`} key={i}>
      <circle cx={11} cy={1} r={4} fill={borde} strokeWidth={1.7}/>
      <path d="M10 0C-12-6-11 6-5 6" stroke={brillo} fill="none" strokeWidth="3.5"/>
    </g>):<path d="M27 29H75M34 34H68M1 19H10M1 24H10M1 113H10M1 118H10" stroke={oro} fill="none" strokeWidth={2}/>}
  </g>;
}

// Mano izquierda recogida sobre un libro. La manga oculta el comienzo de la muñeca.
function ManoLibro({t}:Prenda) {
  return <g>
    <path fill={t.base} d="M-5 5L44-5Q52-10 63-25Q73-40 80-36Q88-32 73-13L96-21Q110-25 107-13Q116-9 111 0Q114 7 107 13Q109 23 97 29Q86 43 49 36L-3 51Z"/>
    <path fill={t.sombra} stroke="none" d="M0 39L41 28Q81 33 96 23L105 15L105 20Q95 42 49 34L-3 48Z"/>
    <path fill="none" stroke={t.profundo} strokeWidth={2} d="M105-12L82-5M111 0L86 7M107 13L88 18M73-12L61-6"/>
    <path stroke={t.luz} strokeWidth={3.6} fill="none" d="M11 5L40-1Q53-3 62-18M94-16L100-18"/>
  </g>;
}

function ManoCorrea({t}:Prenda) {
  return <g>
    <path fill={t.base} d="M2 81L22 57Q26 12 38 4Q59-8 78-1Q90 2 86 11Q94 16 88 25Q94 33 85 40Q84 50 71 48L59 48L50 66L29 101Z"/>
    <path fill={t.sombra} stroke="none" d="M14 88L38 63L46 28L56 37L82 38Q83 49 58 45L47 67L29 97Z"/>
    <path fill="none" stroke={t.profundo} strokeWidth={2.3} d="M86 11Q75 8 62 11M88 25Q78 19 64 22M85 40Q79 32 67 34M46 14Q52 12 56 8"/>
    <path stroke={t.luz} strokeWidth={4} fill="none" d="M28 40L31 20Q35 6 58 3"/>
  </g>;
}

function MangaLectora({t}:Prenda) {
  return <g>
    <path fill={t.base} d="M157 245Q122 241 106 287L88 355Q75 367 86 389Q83 441 131 453L190 459L205 388L168 379Q179 261 157 245Z"/>
    <path fill={t.sombra} stroke="none" d="M156 257Q169 298 146 333L112 342Q154 340 150 362L106 354Q75 396 104 418Q105 390 119 384L161 385Q124 413 142 437L108 429Q130 451 182 455L185 394L166 381Q180 261 156 257Z"/>
    <path fill={t.luz} stroke="none" d="M112 282Q124 252 150 249L129 269L102 349L133 339L96 359ZM121 376L100 389L102 402Q102 381 139 379Z"/>
    <path d="M86 389Q102 364 151 362M122 429Q119 391 164 380M90 352L120 342" fill="none" stroke={t.profundo} strokeWidth={2.3}/>
  </g>;
}

function Lectora({id,a,p}:PropsCuerpo) {
  const noemi=id==="noemi", t=p.piel, m=noemi&&!p.uniforme?lino:p.ropa;
  return <g>
    <path fill={m.base} d="M349 252Q377 252 388 329L406 383Q410 409 392 445Q359 487 311 446L312 381L332 363Q341 288 349 252Z"/>
    <path fill={m.sombra} stroke="none" d="M357 301L373 358L360 369L387 368L402 391L394 417L375 391Q395 443 356 448L312 423L323 451Q366 482 393 440L402 388L364 310Z"/>
    {noemi && <>
      <path fill={cuero} d="M318 232L336 244Q298 365 209 533L190 523Q268 383 318 232Z"/>
      <path fill="none" d="M322 240Q278 376 196 520" stroke={cueroLuz} strokeWidth="2.5" strokeDasharray="5 4"/>
      <Bolso x={84} y={476} giro={7} s={.95}/>
      <Hebilla x={205} y={500} giro={23} s={.78}/>
    </>}
    <MangaLectora t={m}/>
    <Distintivos a={a} x={noemi?196:175} y={noemi?288:307} giro={-9}/>
    <Llama x={noemi?354:344} y={284} s={.88}/>
    <path fill={lino.base} d="M354 409Q376 373 395 398Q408 425 382 450Q360 464 342 448Z"/>
    <path fill={lino.sombra} d="M354 417Q367 389 386 408Q392 421 372 442Q351 458 347 443Z" strokeWidth={2}/>
    <g transform={noemi?"translate(246 302) rotate(5)":"translate(223 309) rotate(-4)"}>
      <Abierto/>
    </g>
    <g transform={noemi?"translate(367 412) rotate(21)":"translate(379 393) rotate(39)"}>
      <path fill={t.base} d="M26-2L6-7Q-3-46-11-41Q-19-40-14-11L-63-10Q-79-10-73 1Q-90 5-74 16Q-76 23-64 28Q-56 36-34 35L7 31Q41 43 26-2Z"/>
      <path fill={t.sombra} stroke="none" d="M-72 16L3 22Q22 21 27 10Q31 36 12 29L-28 34L-58 30Z"/>
      <path d="M-74 1L-30 4M-73 15L-32 18M-63 27L-34 27M-15-10L-7 1" stroke={t.profundo} fill="none" strokeWidth={2.1}/>
      <path d="M-64-6L-41-5M-9-35L-6-24" stroke={t.luz} fill="none" strokeWidth={3}/>
    </g>
    {noemi ? <>
      <path fill={t.base} d="M136 381L200 352L228 313L241 292Q253 285 277 294L294 304Q301 318 282 314Q291 329 280 328Q279 339 266 335L245 339Q233 360 219 371L151 424Q123 418 136 381Z"/>
      <path fill={t.sombra} stroke="none" d="M147 406L203 370L228 339L219 360L239 330L267 325L277 331L241 337L224 364L150 422Z"/>
      <path d="M282 314L267 305L245 306M281 328L265 316L248 317M266 335L257 326L245 328" fill="none" stroke={t.profundo} strokeWidth={2.1}/>
      <path d="M152 379L199 356L220 328M246 295Q258 291 277 299" stroke={t.luz} strokeWidth={4} fill="none"/>
    </> : <g transform="translate(204 400) rotate(-14) scale(.98 1)"><ManoLibro t={t}/></g>}
    {noemi ? <>
      <path d="M139 361Q91 374 117 432Q130 452 185 458L200 411L169 411Q134 448 137 395Q140 373 177 364Z" fill={m.base}/>
      <path d="M165 442Q97 438 121 385L144 375Q114 437 174 427Z" fill={m.sombra} stroke="none"/>
      <path fill={m.base} d="M133 440Q146 445 184 423L206 389Q178 443 133 440Z" stroke="none"/>
    </> : <>
      <path d="M170 376Q196 371 214 391Q202 416 217 449Q203 466 170 460Q137 419 170 376Z" fill={m.base}/>
      <path d="M216 389Q203 404 219 447L206 452Q189 409 204 387Z" fill={lino.base}/>
      <path d="M165 387Q151 430 176 455" stroke={m.luz} strokeWidth={5} fill="none"/>
    </>}
  </g>;
}


function Colegial({a,p}:PropsCuerpo) {
  const m=p.uniforme?p.ropa:lino, t=p.piel;
  return <>
    <path fill={m.base} d="M339 247Q370 246 387 314L406 355L399 364Q426 435 377 462L328 453L345 395L331 356Z"/>
    <path fill={m.sombra} stroke="none" d="M354 280L356 361L391 330L373 365Q412 368 409 420L395 388L370 380L384 413L369 440L342 433L354 456Q393 465 404 427L395 364L402 351Z"/>
    <path fill={cuero} d="M117 264Q135 219 177 257Q211 294 186 418L154 544L136 532L171 407Q194 262 124 253Z"/>
    <Bolso x={72} y={491} giro={10} s={.86}/>
    <Hebilla x={151} y={511} giro={13} s={.72}/>
    <Distintivos a={a} x={241} y={287} giro={-3}/>
    <Llama x={334} y={283}/>
    <g transform="translate(238 336) rotate(-4)">
      <Libro t={{...lino,base:"#d78038",sombra:"#ad562f"}} anilla/>
      <path d="M69-2L59-30L69-34L79-2Z" fill={oro} strokeWidth={2.4}/>
      <path d="M60-27L71-31L69-37L57-33Z" fill="#d04140" strokeWidth={1.7}/>
    </g>
    <path d="M354 416Q296 443 256 430Q236 431 245 447L286 466L353 453Z" fill={t.base}/>
    <path d="M324 413Q344 427 327 459L354 465Q375 455 360 408Z" fill={p.ropa.base}/>
    <path d="M336 416Q350 431 339 460M345 413Q359 434 348 462" fill="none" stroke={oro} strokeWidth={4.5}/>
    <g transform="translate(252 385) scale(.96 .95)"><ManoLibro t={t}/></g>
    <path d="M209 372L281 378Q298 404 280 434L204 451Z" fill={p.ropa.base}/>
    <path d="M262 379Q274 405 265 436M249 378Q262 406 252 436" fill="none" stroke={oro} strokeWidth={5}/>
    <MangaLectora t={m}/>
    <path d="M127 443Q184 474 232 450Q267 427 237 386Q223 357 187 380L149 396Q126 412 127 443Z" stroke="none" fill={m.base}/>
    <path d="M128 452Q209 477 238 447Q260 421 235 381Q219 360 186 379" fill="none"/>
    <path d="M102 406L119 427Q148 449 187 438L233 413L212 441L239 435Q223 469 149 455Q113 447 102 406Z" stroke="none" fill={m.sombra}/>
    <path d="M163 399L196 375L212 372L225 379L200 381Z" fill={m.luz} stroke="none"/>
    <path d="M112 448L144 456L137 462L118 454Z" fill={m.sombra} stroke="none"/>
  </>;
}

function Cardigan({a,p}:PropsCuerpo) {
  const m=p.ropa,t=p.piel;
  return <>
    <path fill={m.base} d="M150 248Q126 236 101 313L65 374Q58 411 99 444L156 445L181 359Z"/>
    <path fill={m.sombra} stroke="none" d="M162 285L153 360Q114 345 81 374Q100 360 120 371Q71 391 98 435L73 408L97 437L129 440Q94 391 165 374Z"/>
    <path fill={m.luz} stroke="none" d="M143 247Q110 257 78 362L108 329L110 340Z"/>
    <path d="M149 354Q113 343 81 373M149 380Q113 364 92 402" fill="none" stroke={m.profundo} strokeWidth={2.8}/>
    <path fill={m.base} d="M349 248Q363 241 391 344Q429 369 407 421L377 453L335 441L328 362Z"/>
    <path fill={m.sombra} stroke="none" d="M359 273L331 387L359 357L393 353L355 364L347 391Q402 371 397 414L407 398Q402 447 351 445L371 412L370 390L344 401L329 358Z"/>
    <path fill={m.luz} d="M373 366Q406 362 408 392Q391 366 373 378Z" stroke="none"/>
    <path d="M367 438Q380 407 355 387L383 381Q413 400 391 442L375 450Z" fill={m.base}/>
    <path d="M365 388L385 383M371 394L392 389M376 401L397 397M381 409L399 406M383 418L401 416M380 425L398 425M376 432L392 433" fill="none" stroke={p.uniforme?oro:m.sombra} strokeWidth={3.4}/>
    <path fill={cuero} d="M317 227Q364 309 231 537L209 524Q331 313 295 223Z"/>
    <path d="M314 235Q346 328 214 531" fill="none" stroke={cueroLuz} strokeWidth={2} strokeDasharray="5 4"/>
    <Bolso x={98} y={492} giro={7} s={1.04}/>
    <Hebilla x={225} y={514} giro={28} s={.78}/>
    <Llama x={199} y={256} s={.84}/>
    <g transform="translate(362 321) scale(.7)"><Distintivos a={a} x={0} y={0} giro={-8}/></g>
    <g transform="translate(165 281) rotate(13)"><Libro t={grana}/></g>
    <g transform="translate(161 383) rotate(-7)"><ManoLibro t={t}/></g>
    <path fill={m.base} d="M134 369L167 375Q149 400 164 437L133 448Q104 430 114 398Z"/>
    <path d="M145 378L162 381M133 384L157 387M126 393H154M121 403H153M119 414L153 411M122 424L154 419M124 432L156 427M131 440L157 433" fill="none" stroke={p.uniforme?oro:m.sombra} strokeWidth={3.2}/>
    <path fill={t.base} d="M371 398L344 402L323 380Q317 375 289 388Q276 392 282 402Q274 407 284 417Q284 426 292 427Q297 437 316 434L340 440L366 438Q378 423 371 398Z"/>
    <path fill={t.sombra} stroke="none" d="M294 422Q322 417 345 430L368 424L365 436L340 438L319 431L299 433Z"/>
    <path d="M284 402L313 394M284 417L317 407M292 427L316 418" fill="none" stroke={t.profundo} strokeWidth={2.5}/>
  </>;
}

function Mochila() {
  return <g>
    <path fill={cueroSombra} d="M97 331Q64 327 49 375L34 429L44 444L36 512Q36 578 115 578Q197 577 196 548L176 348Z"/>
    <path d="M126 348Q80 322 76 369L58 460L52 522Q62 562 116 556L143 544Z" fill={cuero}/>
    <path d="M38 470Q46 435 85 444L113 524Q113 543 73 552Q45 554 38 522Z" fill={cueroSombra}/>
    <path stroke={cueroLuz} strokeWidth={4} fill="none" d="M41 491Q39 451 73 450Q80 445 97 513Q113 540 57 543M38 424Q83 288 121 354"/>
    <path d="M84 478L85 491L92 491M43 482V504M62 455L75 457" stroke={oro} fill="none" strokeWidth={3}/>
    <path fill={cuero} d="M99 469Q223 271 154 243Q174 227 189 242Q239 288 117 498Z"/>
  </g>;
}


function ConCorrea({a,id,p}:PropsCuerpo) {
  const r=id==="ruth",m=p.ropa,t=p.piel;
  return <>
    <path fill={r?t.base:m.base} d="M340 266Q365 258 376 298L393 389Q407 409 424 483L432 533L391 542Q330 422 340 356Z"/>
    <path fill={r?t.sombra:m.sombra} stroke="none" d="M350 348L380 327L391 377L372 397L422 523L395 530L357 445Q332 399 350 348Z"/>
    <path fill={m.base} d="M333 240Q363 240 373 282L407 345Q393 352 343 389L328 329Z"/>
    <path fill={m.sombra} d="M337 306L354 325L367 309L364 329L401 341L345 381Z" stroke="none"/>
    <path d="M344 366Q380 334 399 334" fill="none" stroke={oro} strokeWidth={4}/>
    {r ? <>
      <path d="M318 236Q316 322 212 494L193 485Q280 327 295 232Z" fill={cuero}/>
      <path d="M310 240Q313 303 205 491" stroke={cueroLuz} fill="none" strokeDasharray="8 5" strokeWidth={2}/>
      <Bolso x={86} y={472} giro={11}/>
      <Hebilla x={203} y={492} giro={25} s={.81}/>
      <g transform="translate(303 484) rotate(-21) scale(.96 .89)">
        <Libro t={{...grana,base:"#e28a26",sombra:"#a25a1e"}}/>
      </g>
      <path d="M345 381Q339 410 362 458L395 540Q376 552 368 584Q362 603 375 599L386 584Q372 606 390 607Q398 615 411 606Q430 601 434 559L418 465L396 445L394 504L363 402Z" fill={t.base}/>
      <path d="M345 380L387 354L417 463L432 546L387 527L354 444Z" fill={t.base} stroke="none"/>
      <path d="M350 380Q357 413 371 439L389 480L399 534L383 560L393 554L413 534Q380 438 380 392Z" fill={t.sombra} stroke="none"/>
      <path d="M392 605Q407 588 407 569M408 607L420 578M387 584L393 567" fill="none" stroke={t.profundo} strokeWidth="2"/>
      <Llama x={330} y={302} s={.74}/>
      <g transform="translate(223 335) rotate(13) scale(1 .92)"><ManoCorrea t={t}/></g>
      <path d="M129 319Q79 439 126 442Q175 447 259 398L249 372Q241 371 232 375Q184 390 162 381L190 322Z" fill={t.base}/>
      <path d="M109 393Q97 462 251 385L256 397Q179 445 116 437Z" fill={t.sombra} stroke="none"/>
      <path d="M203 390L255 367L265 389L242 403L221 407Z" stroke="none" fill={t.base}/><path d="M118 402Q127 380 165 382M252 354L235 375L198 382" fill="none" stroke={t.profundo} strokeWidth={2}/>
      <path fill={m.base} d="M160 244Q132 243 115 290Q104 310 85 344Q136 338 183 365Q198 345 193 300Q181 245 160 244Z"/>
      <path fill={m.sombra} stroke="none" d="M153 258Q122 279 100 338L125 335L141 304L161 350L178 360Q174 289 153 258Z"/>
      <path d="M95 327Q126 323 188 353" stroke={oro} fill="none" strokeWidth={4}/>
      <g transform="translate(217 300) scale(.88)"><Distintivos a={a} x={0} y={0} giro={-6}/></g>
    </> : <>
      <path d="M332 269Q379 233 402 346L430 427Q438 474 383 490L343 425L331 342" fill={m.base}/>
      <path d="M375 291L368 357L405 384L387 383L359 420L397 451L423 430Q403 351 375 291Z" fill={m.sombra} stroke="none"/>
      <g transform="translate(338 363) rotate(8) scale(.78 1.03)"><Libro t={grana}/></g>
      <g transform="translate(366 392) rotate(12) scale(.7 .92)"><Libro t={{...grana,base:"#a94a42"}}/></g>
      <path fill={m.base} d="M384 456Q397 449 408 483Q431 477 438 449Q434 415 397 418Z"/>
      <path d="M394 434Q419 422 432 461M392 442Q412 432 427 469" stroke={oro} strokeWidth={4} fill="none"/>
      <g transform="translate(404 451) scale(-.77 .82) rotate(24)"><ManoLibro t={t}/></g>
      <Distintivos a={a} x={320} y={305} giro={4}/>
      <Llama x={232} y={352} s={.7}/>
      <MangaLectora t={m}/>
      <path d="M93 359Q73 411 120 432Q166 454 207 351L160 317Z" fill={m.base}/>
      <path d="M89 373Q104 435 181 372Q124 469 89 392Z" fill={m.sombra} stroke="none"/>
      <g transform="translate(148 252) scale(.87 .96)"><ManoCorrea t={t}/></g>
      <path d="M136 339L152 313Q162 353 205 347L184 379Q149 381 136 339Z" fill={m.base}/>
      <path d="M145 332Q155 362 194 357M141 341Q151 369 190 367" fill="none" stroke={oro} strokeWidth={4}/>
      <Hebilla x={145} y={429} giro={21} s={.85}/>
    </>}
  </>;
}

export function CuerpoM(props:PropsCuerpo) {
  const {id,p}=props;
  const falda=id==="ines" || id==="ester";
  const alto=id==="ester";
  const offset=alto?64:id==="sara"?57:46;
  return <g stroke={tinta} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
    {id==="miriam" && <Mochila/>}
    {(id==="noemi" || id==="ruth" || id==="sara" || id==="ines") &&
      <path d="M167 298L100 519L118 528L188 307Z" fill={cueroSombra}/>}
    <g transform={`translate(${offset} 2)`}>
      {falda ? <>
        <Mocasines t={p.zapato} piel={p.piel} corto={alto}/>
        <Falda t={p.pantalon} larga={alto}/>
      </> : <Pantalon {...props}/>}
    </g>
    <Chaqueta {...props}/>
    {!p.uniforme && (id==="noemi" || id==="ruth") && <Cinturon x={177} y={433} w={171} oscuro={id==="ruth"}/>}
    {id==="noemi" || alto ? <Lectora {...props}/> : id==="sara" ? <Colegial {...props}/> :
      id==="ines" ? <Cardigan {...props}/> : <ConCorrea {...props}/>}
  </g>;
}
