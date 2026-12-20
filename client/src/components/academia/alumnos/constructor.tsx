import { RotateCcw } from "lucide-react";
import { aspectoInicial, COLORES_OJOS_3D, COLORES_PELO_3D, type Aspecto } from "@shared/academia-personaje";
import { RETRATOS_ALUMNO, type RetratoAlumno } from "@shared/academia-retratos";
import { IlustracionAlumno } from "./ilustracion";
import { cortesDe } from "./cortes";
import { CABELLO, CUTIS } from "./tintas";

type Cambio = (parche: Partial<Aspecto>, manual?: boolean) => void;


export function Constructor({a,cambiar}:{a:Aspecto; cambiar:Cambio}) {
  const figuras=RETRATOS_ALUMNO.filter(r=>r.base===a.base);
  const cuerpo=a.ilustracion ?? figuras[0].id;
  const cara=a.rostro ?? cuerpo;
  const edad=a.edadVisual ?? (["andres","ester"].includes(cara)?1:0);
  const lentes=a.lentes ?? ["andres","sara"].includes(cuerpo);
  const fijo={rostro:cara,edadVisual:edad,lentes} as const;
  function silueta(id:string) {
    const corte=cortesDe(cuerpo)[a.peinado??0]?.corte;
    return {...fijo,ilustracion:id,peinado:Math.max(0,cortesDe(id).findIndex(c=>c.corte===corte))};
  }

  return <div className="ed-rasgos">
    <h2>Crea tu personaje</h2>
    <h3>Figura</h3>
    <div className="ed-estilos">{(["m","h"] as const).map(base=>
      <button type="button" key={base} data-testid={"figura-"+base} aria-pressed={a.base===base} onClick={()=>{
        if(base===a.base)return;
        const otras=RETRATOS_ALUMNO.filter(r=>r.base===base);
        const par=(id:string)=>otras[Math.max(0,figuras.findIndex(r=>r.id===id))].id;
        cambiar({base,ilustracion:par(cuerpo),rostro:par(cara),edadVisual:edad,lentes,pelo:aspectoInicial(base).pelo,barba:false});
      }}>{base==="m"?"Femenina":"Masculina"}</button>)}</div>
    <h3>Edad del personaje</h3>
    <div className="ed-estilos">{([0,1,2] as const).map(i=>
      <button type="button" key={i} data-testid={"edad-"+i} aria-pressed={edad===i}
        onClick={()=>cambiar({edadVisual:i})}>{["Joven",a.base==="m"?"Adulta":"Adulto","Mayor"][i]}</button>)}</div>
    <h3>Forma del rostro</h3>
    <div className="ed-cortes ed-seis">{figuras.map(({id},i)=>
      <button type="button" key={id} aria-label={"Rostro "+(i+1)} data-testid={"cara-"+i} aria-pressed={cara===id}
        onClick={()=>cambiar({...fijo,rostro:id})}>
        <span><IlustracionAlumno aspecto={{...a,...fijo,rostro:id}} vista="foto"/></span></button>)}</div>
    <h3>Lentes de uso diario</h3>
    <div className="ed-estilos">{[false,true].map(v=><button type="button" key={String(v)} aria-pressed={lentes===v}
      onClick={()=>cambiar({lentes:v})}>{v?"Con lentes":"Sin lentes"}</button>)}</div>
    <h3>Postura y ropa de base</h3>
    <div className="ed-cortes ed-seis">{figuras.map(({id},i)=>
      <button type="button" key={id} aria-label={"Postura "+(i+1)} data-testid={"postura-"+i} aria-pressed={cuerpo===id}
        onClick={()=>cambiar(silueta(id))}>
        <span style={{aspectRatio:"1/2"}}><IlustracionAlumno aspecto={{...a,...silueta(id)}} vista="cuerpo"/></span></button>)}</div>
    <p>En Rasgos puedes elegir la piel, los ojos y el cabello.</p>
  </div>;
}

export function Rasgos({ a, modelo, cambiar }: { a: Aspecto; modelo: RetratoAlumno; cambiar: Cambio }) {
  const paleta = (id: "piel" | "ojos" | "colorPelo", nombre: string, colores: readonly { color: string | null; nombre: string }[]) => (
    <div role="group" aria-label={nombre}>
      <h3>{nombre}<span>{colores[a[id]]?.nombre}</span></h3>
      <div className="ed-colores">
        {colores.map(({ color, nombre: tono }, i) =>
          <button type="button" key={i} onClick={() => cambiar({ [id]: i })} aria-pressed={a[id] === i}
            title={tono} aria-label={id === "piel" ? nombre + " " + (i + 1) : tono} data-testid={(id === "colorPelo" ? "color-pelo" : id) + "-" + i}>
            <span className={id === "ojos" ? "ed-iris" : ""} style={{ backgroundColor: color ?? "#734927" }} />
          </button>)}
      </div>
    </div>
  );
  const estilos = (id: "formaOjos" | "cejas", nombre: string, opciones: string[]) => (
    <div role="group" aria-label={nombre}>
      <h3>{nombre}</h3>
      <div className="ed-estilos">
        {opciones.map((opcion, i) =>
          <button key={i} type="button" aria-pressed={(a[id] ?? 0) === i} onClick={() => cambiar({ [id]: i })} data-testid={id + "-" + i}>
            {opcion}
          </button>)}
      </div>
    </div>
  );
  const cortes=cortesDe(modelo.id);
  return <div className="ed-rasgos">
    <div className="ed-fila">
      <h2>Rasgos</h2>
      <button type="button" className="ed-link" onClick={() => cambiar({piel:3,colorPelo:2,ojos:0,cejas:0,formaOjos:0,barba:false,peinado:0})}><RotateCcw />Restaurar rasgos</button>
    </div>
    {paleta("piel", "Tono de piel", CUTIS.map(({base}, i) => ({ color:base, nombre: String(i + 1) })))}
    {paleta("ojos", "Color de los ojos", COLORES_OJOS_3D)}
    {estilos("cejas", "Cejas", ["Originales", "Suaves", "Marcadas", "Arqueadas"])}
    {estilos("formaOjos", "Forma de los ojos", ["Original", "Almendrados", "Redondos", "Finos"])}
    {a.base==="h" && <div role="group" aria-label="Barba">
      <h3>Barba</h3>
      <div className="ed-estilos">{[false,true].map(b=>
        <button type="button" key={String(b)} data-testid={"barba-"+Number(b)} aria-pressed={a.barba===b} onClick={()=>cambiar({barba:b})}>
          {b ? "Con barba" : "Sin barba"}
        </button>)}</div>
    </div>}
    {paleta("colorPelo", "Color de pelo", COLORES_PELO_3D.map((c,i)=>({...c,color:CABELLO[i].base})))}
    <h3>Peinado<span>{cortes[a.peinado??0]?.nombre}</span></h3>
    <div className="ed-cortes" role="group" aria-label="Peinado">
      {cortes.map(({corte,nombre},i)=>
        <button type="button" key={corte} aria-pressed={(a.peinado??0)===i} data-testid={"peinado-"+i}
          onClick={()=>cambiar({peinado:i})}>
          <span><IlustracionAlumno aspecto={{...a,peinado:i,accesorio:"nada"}} vista="muestra"/></span>{nombre}
        </button>)}
    </div>
  </div>;
}
