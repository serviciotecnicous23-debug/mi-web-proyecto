import { useId } from "react";

// Capas de esmalte en un lienzo de 64 × 64, de atrás hacia delante.
const oro = "#ffbc20", luz = "#fff5a4", rojo = "#ff484c", azul = "#428aff", mar = "#35dfbe", tinta = "#30316d", blanco = "#fff";
const estrella = "M32 3 41 21 61 24 46 39 50 60 32 50 14 60 18 39 3 24 23 21Z";
const bien = "M12 32 20 24 28 32 45 14 53 22 28 49Z";
const escudo = "M32 3Q44 11 58 11Q61 49 32 62Q3 49 6 11Q20 11 32 3";
const disco = "M32 4a28 28 0 1 0 .01 0";
const obras: Record<string, [string,string][]> = {
  Flame:[[rojo,"M28 2Q49 13 44 30L53 20C79 69 -2 76 9 32L17 20 20 31Q33 18 28 2"],[oro,"M34 20C36 36 51 39 45 52C35 69 8 53 22 37L24 43Z"],[luz,"M33 39Q48 58 32 59Q20 55 33 39"]],
  CalendarCheck:[[blanco,"M6 14H58V54Q58 59 52 59H12Q6 59 6 54Z"],[rojo,"M6 25V14Q6 9 12 9H52Q58 9 58 14V25Z"],[tinta,"M15 4H21V17H15ZM43 4H49V17H43Z"],["#05ae83","M17 40 23 34 29 40 41 28 47 34 29 52Z"]],
  Hourglass:[[blanco,"M12 8H52Q52 23 38 32Q52 41 52 56H12Q12 41 26 32Q12 23 12 8"],[oro,"M18 17H46L34 31V40L48 54H16L30 40V31Z"],[rojo,"M7 4H57V11H7ZM7 53H57V60H7Z"]],
  Target:[[rojo,disco],[blanco,"M32 12a20 20 0 1 0 .01 0"],[rojo,"M32 20a12 12 0 1 0 .01 0"],[tinta,"M27 32 53 6 58 11 32 37Z"],[oro,"M42 16 43 8 53 1 53 11 63 11 55 21 45 22Z"]],
  BadgeCheck:[[oro,"M32 1 42 8 55 9 56 22 63 32 56 43 55 55 42 56 32 63 21 56 9 55 8 43 1 32 8 22 9 9 22 8Z"],[tinta,bien]],
  Star:[[oro,estrella],[luz,"M32 3V32L3 24 23 21ZM32 32 50 60 32 50Z"],["#ff821c","M32 32 61 24 46 39 50 60Z"]],
  Compass:[[oro,disco],[tinta,"M32 10a22 22 0 1 0 .01 0"],[blanco,"M13 51 24 24 41 40Z"],[rojo,"M24 24 51 13 41 40Z"],[luz,"M32 27a5 5 0 1 0 .01 0"]],
  MessageSquareText:[[mar,"M5 19Q5 8 16 8H48Q59 8 59 19V39Q59 49 48 49H30L12 61 15 49Q5 48 5 39Z"],[tinta,"M15 21H49V27H15ZM15 33H39V39H15Z"]],
  Crown:[[oro,"M3 14 20 27 32 5 44 27 61 14 53 53H11Z"],[luz,"M3 14 20 27 15 44ZM32 5 32 28 20 27Z"],[rojo,"M32 24 40 33 32 42 24 33Z"],["#ff8421","M11 47H53V55H11Z"]],
  Brain:[["#fa6aa1","M30 9C26 0 11 6 12 18Q2 20 6 32Q0 44 12 48Q14 61 30 55ZM34 9C38 0 53 6 52 18Q62 20 58 32Q64 44 52 48Q50 61 34 55Z"],["#ffbbd6","M12 18Q13 6 25 9L22 16ZM7 31Q6 20 19 22L20 29ZM39 9Q50 6 52 18L43 16ZM43 26Q60 19 57 33L47 32Z"],["#bd306e","M12 48Q11 36 22 36L23 42Q16 42 17 51ZM52 48Q53 36 42 36L41 42Q48 42 47 51Z"]],
  Flag:[[oro,"M9 4H16V60H9Z"],[rojo,"M16 9Q29 2 40 10Q50 16 59 9V38Q48 45 37 38Q26 32 16 38Z"],[luz,"M29 12 32 19 40 20 34 25 35 32 29 28 22 32 24 25 18 20 26 19Z"]],
  Mountain:[[azul,"M1 54 17 20 24 29 37 4 63 54Z"],[tinta,"M37 4 63 54H41Z"],[blanco,"M21 35 37 4 53 35 42 29 37 36 31 29Z"]],
  BookOpen:[[rojo,"M2 15H62V54Q45 50 32 58Q20 50 2 54Z"],[blanco,"M6 9Q20 6 32 14Q44 6 58 9V48Q44 44 32 52Q20 44 6 48Z"],[oro,"M29 13H35V51H29Z"],[azul,"M41 10 50 8V33L45 28 41 33Z"]],
  GraduationCap:[[azul,"M12 26H52V46Q32 62 12 46Z"],["#6954ef","M1 22 32 6 63 22 32 38Z"],[oro,"M30 19H36L58 27V43L62 51H50L54 43V30L30 23Z"]],
  Medal:[[rojo,"M5 4H24L39 30H21Z"],[azul,"M59 4H40L25 30H43Z"],[oro,"M32 17a22 22 0 1 0 .01 0"],[luz,"M32 22 37 33 49 35 40 43 42 54 32 48 22 54 24 43 15 35 27 33Z"]],
  Footprints:[[oro,"M6 42Q0 20 14 18Q31 17 23 39ZM8 48L23 45Q26 61 16 61Q10 61 8 48Z"],[mar,"M40 25Q33 3 49 3Q64 4 57 29ZM40 31L55 35Q53 49 44 46Q38 45 40 31Z"]],
  Sprout:[["#81e338","M30 40Q4 41 3 14Q31 12 30 40"],[mar,"M30 55V32Q29 5 61 5Q58 32 36 32V55Z"],[oro,"M8 57Q32 34 56 57Z"]],
  CircleCheck:[[mar,disco],[blanco,bien]],
  Heart:[[rojo,"M32 59C-29 16 22 -7 32 17C42 -7 93 16 32 59"],["#ffaba5","M11 26Q10 10 24 15L21 20Q17 20 17 26Z"]],
  ShieldCheck:[[azul,escudo],[tinta,"M32 3Q44 11 58 11Q61 49 32 62Z"],[luz,bien]],
  Gem:[["#ab73ff","M2 22 15 6H49L62 22 32 59Z"],["#eacfff","M2 22 15 6 21 22 32 6 44 22 49 6 62 22Z"],["#6737d9","M44 22H62L32 59Z"],["#f6acff","M21 22H44L32 59Z"]],
  Timer:[[oro,"M23 1H41V10H23ZM45 18 54 8 61 15 51 24Z"],[azul,"M32 9a26 26 0 1 0 .01 0"],[blanco,"M32 15a20 20 0 1 0 .01 0"],[rojo,"M32 15Q50 15 52 35H32Z"],[tinta,"M26 35 44 21 35 39Q26 44 26 35"]],
  Zap:[[oro,"M32 2H54L39 24H56L15 63 24 37H7Z"],[luz,"M32 2H44L22 30 7 37Z"]],
  Trophy:[[oro,"M17 13H3Q3 35 23 36V30Q10 29 10 19H17ZM47 13H61Q61 35 41 36V30Q54 29 54 19H47Z"],[oro,"M13 6H51Q51 35 36 39V47L47 51V57H17V51L28 47V39Q13 35 13 6"],[luz,"M18 10H24Q24 25 29 32Q18 28 18 10"],[rojo,"M15 52H49V60H15Z"]],
};

const metales = [
  ["#d9e2f1","#8794b0","#47526d"], ["#ffe0a8","#df8851","#8e4026"],
  ["#ffffff","#c0d3ed","#566997"], ["#fffbd1","#ffc424","#ad5307"],
  ["#a2fcff","#358fff","#2d32b6"], ["#fff682","#ff772b","#c11836"],
  ["#bcfff2","#22d5ab","#046775"],
];
export function Medallon({motivo, tam, nivel=3, bloqueado=false}: {
  motivo?:string; tam:number; nivel?:number; bloqueado?:boolean;
}) {
  const id = useId().replace(/:/g,"");
  const [alto,medio,bajo] = metales[bloqueado ? 0 : nivel];
  const capas = obras[motivo ?? ""] ?? obras.Trophy;
  const pintura = (n:string) => `url(#${id}-${n})`;
  return <svg aria-hidden="true" viewBox="0 0 100 100" width={tam} height={tam}
    style={{width:tam,height:tam,flexShrink:0,display:"inline-block",verticalAlign:"middle",filter:"drop-shadow(0 2px 1px #15123438)"}}>
    <defs>
      <linearGradient id={id+"-metal"} x2=".35" y2="1">
        <stop stopColor={alto}/><stop offset=".36" stopColor={medio}/><stop offset=".68" stopColor={bajo}/><stop offset="1" stopColor={medio}/>
      </linearGradient>
      <linearGradient id={id+"-brillo"} x2=".25" y2="1">
        <stop stopColor="white" stopOpacity=".55"/><stop offset=".45" stopColor="white" stopOpacity="0"/>
        <stop offset=".54" stopColor="#591440" stopOpacity="0"/><stop offset="1" stopColor="#591440" stopOpacity=".22"/>
      </linearGradient>
      <g id={id+"-arte"}>{capas.map(([fill,d],i)=><path key={i} d={d} fill={fill}/>)}</g>
    </defs>
    <circle cx="50" cy="51" r="48" fill={bajo}/>
    <circle cx="50" cy="48" r="47" fill={pintura("metal")}/>
    <circle cx="50" cy="48" r="40" fill={alto}/>
    <circle cx="50" cy="47" r="38" fill={bloqueado?"#58617b":"#252050"}/>
    <circle cx="50" cy="47" r="37" fill={pintura("metal")} opacity=".36"/>
    <path fill="#fff" opacity=".72" d="M13 25Q27 3 52 4Q28 10 13 25"/>
    <g transform="translate(18 15)" style={bloqueado?{filter:"saturate(.48)"}:undefined}>
      <path d={capas[0][1]} transform="translate(0 3)" fill="#160e39" opacity=".65"/>
      <use href={"#"+id+"-arte"}/>
      {capas.map(([,d],i)=><path key={i} d={d} fill={pintura("brillo")}/>)}
    </g>
    {bloqueado ? <g transform="translate(78 77)">
      <circle r="21" fill="#252544"/><path fill={blanco} fillRule="evenodd" d="M-10 0V-5A10 10 0 1 1 10-5V0H5V-5A5 5 0 1 0-5-5V0Z"/>
      <rect x="-13" y="-3" width="26" height="17" rx="4" fill={oro}/><circle cy="5" r="3" fill={tinta}/>
    </g> : <path fill="white" d="M79 7 82 15 90 18 82 21 79 30 76 21 68 18 76 15Z"/>}
  </svg>;
}
