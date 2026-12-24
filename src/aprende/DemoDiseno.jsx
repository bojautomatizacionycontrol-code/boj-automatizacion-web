import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight, Box, Check, Circle, Copy, DraftingCompass, Minus, Plus,
  RotateCcw, Rotate3d, Ruler, Undo2,
} from "lucide-react";
import "./demo-diseno.css";

function DrawingBar({ icon: Icon, title, status, reset }) {
  return <div className="gu-demo-head bd-bar">
    <span><Icon size={17} aria-hidden="true"/>{title}</span>
    <small>{status}</small>
    <button className="bd-reset" type="button" onClick={reset} title="Reiniciar ejemplo" aria-label="Reiniciar ejemplo">
      <RotateCcw size={18} aria-hidden="true"/>
    </button>
  </div>;
}

const commands = [
  [Circle, "CÍRCULO", "Traza un agujero de Ø12 mm en el centro marcado."],
  [Copy, "COPIA", "Repite el agujero en los dos centros restantes."],
  [Ruler, "ACOTA", "Añade las medidas de la pieza al plano."],
  [Check, "Repetir", "Tres agujeros iguales. Las cotas están en milímetros."],
];

// Orthographic plan at 2.5 viewBox units per millimeter. Origin at the lower left.
function Bracket({step}) {
  const id = useId().replace(/:/g,"");
  const arrow = "url(#"+id+"-arrow)";
  const centers = [[96,82],[96,162],[316,162]];
  return <svg className="bd-bracket" viewBox="0 0 416 238" role="img"
    aria-label={"Soporte en L de 120 por 60 milímetros. "+["Centros de referencia.","Primer agujero de 12 milímetros.","Tres agujeros de 12 milímetros.","Plano acotado con tres agujeros."][step]}>
    <defs>
      <marker id={id+"-arrow"} markerWidth="9" markerHeight="6" refX="9" refY="3" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
        <path d="M0 0 9 3 0 6Z" fill="#69e3ff"/>
      </marker>
      <pattern id={id+"-mesh"} width="25" height="25" patternUnits="userSpaceOnUse" x="6" y="17">
        <path d="M25 0H0V25" fill="none" stroke="#31607a" strokeWidth=".8"/>
        <circle cx="0" cy="0" r="1.9" fill="#598eaa"/>
      </pattern>
    </defs>
    <rect x="0" width="416" height="238" fill={"url(#"+id+"-mesh)"}/>
    <path d="M56 182V52Q56 42 66 42H126Q136 42 136 52V112A20 20 0 0 0 156 132H346Q356 132 356 142V182Q356 192 346 192H66Q56 192 56 182Z"
      stroke="#eefbff" strokeWidth="2.5" fill="#194865" fillOpacity=".73"/>
    <g stroke="#92cce3" strokeDasharray="13 4 2 4" strokeWidth="1">
      <path d="M96 32V201M46 82H146M46 162H366M316 124V201"/>
    </g>
    {centers.map(([x,y],i)=>{
      const drawn = step>=2 || (step===1 && i===0);
      const target = !drawn && (step===1 || i===0);
      return <g key={i} transform={'translate('+x+' '+y+')'}>
        <circle r="15" fill={drawn?"#042037":"none"} stroke={drawn?"#effbff":target?"#64ffca":"#97c5d6"}
          strokeDasharray={drawn?"none":"4 3"} strokeWidth={drawn?"2.4":"1.6"}/>
        <path d="M-20 0H20M0 -20V20" stroke={target?"#6cffce":"#a0d6ec"} strokeWidth="1.1"/>
        {target&&<g stroke="#62ffbf" fill="none">
          <rect x="-5" y="-5" width="10" height="10" strokeWidth="2"/>
          <circle r="23" strokeOpacity=".42" strokeWidth="1.8"/>
        </g>}
      </g>;
    })}
    <g stroke="#69e3ff" strokeWidth="1.3" fill="none" markerStart={arrow} markerEnd={arrow}>
      <path d="M56 215H356"/>
      {step===3&&<>
        <path d="M27 42V192"/>
        <path d="M56 19H136"/>
        <path d="M385 132V192"/>
      </>}
    </g>
    <g stroke="#69e3ff" strokeWidth="1.1" fill="none">
      <path d="M56 192V222M356 192V222"/>
      {step===3&&<path d="M56 42H20M56 192H20M56 42V12M136 42V12M356 132H392M356 192H392"/>}
      <path d={step===3?"M327 151 369 99H254":"M108 73 167 44H271"} markerStart={arrow}/>
    </g>
    <g className="bd-dims" textAnchor="middle">
      <text x="206" y="221">120</text>
      {step===3?<><text x="96" y="25">32</text><text transform="translate(33 117) rotate(-90)">60</text>
        <text transform="translate(391 162) rotate(-90)">24</text>
        <text x="308" y="92">3 × Ø12</text></>:<text x="219" y="37">Ø12</text>}
    </g>
  </svg>;
}

function CadDemo() {
  const [step,setStep]=useState(0);
  const [Icon,command,hint]=commands[step];
  return <div className="gu-demo bd-demo bd-cad">
    <DrawingBar icon={DraftingCompass} title="SOPORTE 2D" status={step===3?"Listo":"Paso "+(step+1)+" de 3"} reset={()=>setStep(0)}/>
    <div className="bd-drawing"><Bracket step={step}/></div>
    <div className="bd-footer">
      <p role="status">{hint}</p>
      <div className="bd-controls">
        <button className="bd-undo" aria-label="Deshacer último comando" type="button" disabled={!step} onClick={()=>setStep(s=>Math.max(0,s-1))}>
          <Undo2 size={18} aria-hidden="true"/>
        </button>
        <button className="bd-primary" type="button" onClick={()=>setStep(s=>(s+1)%4)}>
          <Icon size={18} aria-hidden="true"/>{command}<ArrowRight size={17} aria-hidden="true"/>
        </button>
      </div>
    </div>
  </div>;
}


const steel = ["#526578","#9aafbf","#eaf6ff","#829bad","#597289","#c5d8e6","#f3faff","#778fa4","#395065"];
const polish = ["#b6cadc","#e8f3fd","#92aabd","#536d84","#fafdff","#8ca6bc"];
const face = ["#708ca1","#d7e7f1","#f6fbff","#adc0d0","#6f8aa1","#eff7fc","#a0b9ca"];
const wall = ["#728ea5","#365269","#172a3b","#435c72","#9eb6c6"];
function SteelGradient({id,stops,angle=0}) {
  return <linearGradient id={id} gradientTransform={'rotate('+angle+' .5 .5)'}>
    {stops.map((color,index)=><stop key={index} offset={index/(stops.length-1)} stopColor={color}/>)}
  </linearGradient>;
}

function useInclination(front) {
  const current=useRef(1);
  const [amount,setAmount]=useState(1);
  useEffect(()=>{
    const start=current.current, end=front?0:1;
    if(start===end) return;
    let frame;
    const begin=performance.now();
    const instant=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function update(now) {
      const progress=instant?1:Math.max(0,Math.min(1,(now-begin)/360));
      current.current=start+(end-start)*progress*progress*(3-2*progress);
      setAmount(current.current);
      if(progress<1) frame=requestAnimationFrame(update);
    }
    frame=requestAnimationFrame(update);
    return ()=>cancelAnimationFrame(frame);
  },[front]);
  return amount;
}

// Orthographic view of the cylinders. An aperture shows only the intersection
// between its upper and lower rims. Its apparent depth varies with inclination.
function Flange({count,front}) {
  const id=useId().replace(/:/g,"");
  const paint=key=>"url(#"+id+key+")";
  const amount=useInclination(front);
  const tilt=amount*Math.PI/4;
  const c=Math.cos(tilt), s=Math.sin(tilt), thickness=23*s;
  const holes=Array.from({length:count},(_,i)=>{
    const angle=i*Math.PI*2/count-Math.PI/2;
    return [83*Math.cos(angle),83*Math.sin(angle)*c];
  });
  function cylinder(r,base,depth,material) {
    if(!depth) return null;
    const top=base-depth, radius=r+' '+(r*c);
    const bottomArc='M'+(-r)+' '+base+'A'+radius+' 0 0 0 '+r+' '+base;
    return <g>
      <path d={bottomArc+'V'+top+'A'+radius+' 0 0 1 '+(-r)+' '+top+'Z'} fill={paint(material)}/>
      <path d={bottomArc} stroke="#2b4257" strokeWidth=".85" fill="none"/>
      <path d={bottomArc} transform="translate(0 -1.3)" stroke="#c1e5f3" strokeWidth=".65" strokeOpacity=".73" fill="none"/>
    </g>;
  }
  function bore(key,x,y,r,h) {
    return <g key={key} transform={'translate('+x+' '+y+')'}>
      <ellipse cy=".7" rx={r+1.7} ry={(r+1.7)*c} fill={paint("chamfer")}/>
      <ellipse rx={r} ry={r*c} fill={paint("inside")} stroke="#1c3449" strokeWidth=".95"/>
      <clipPath id={id+key}><ellipse rx={r} ry={r*c}/></clipPath>
      <g clipPath={paint(key)}><ellipse cy={h*s} rx={r} ry={r*c} fill="#061829" stroke="#21384b" strokeWidth=".9"/></g>
    </g>;
  }
  const hub=24*s;
  return <svg viewBox="0 0 376 254" className="bd-flange" role="img" aria-label={'Brida de '+count+' agujeros en vista '+(front?'frontal':'oblicua')}>
    <defs>
      <SteelGradient id={id+"steel"} stops={steel}/>
      <SteelGradient id={id+"polish"} stops={polish} angle={20}/>
      <SteelGradient id={id+"face"} stops={face} angle={-34}/>
      <SteelGradient id={id+"inside"} stops={wall} angle={-18}/>
      <SteelGradient id={id+"chamfer"} stops={["#142c40","#667c8c","#effcff"]} angle={73}/>
      <radialGradient id={id+"shade"}>
        <stop offset=".74" stopColor="#02172b" stopOpacity=".68"/><stop offset="1" stopColor="#02172b" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g transform={"translate(188 "+(127-11*amount)+") rotate("+(-13*amount)+") scale("+(1+.12*amount)+")"}>
      <ellipse rx="125" ry={122*c} cy={thickness+8} fill={paint("shade")}/>
      {cylinder(111,thickness,thickness,"steel")}
      <ellipse rx="111" ry={111*c} fill={paint("polish")} stroke="#d7f4ff" strokeWidth=".65"/>
      <ellipse rx="108.5" ry={108.5*c} fill={paint("face")} stroke="#768ea1" strokeWidth=".85"/>
      <g fill="none" stroke="#38556b" strokeWidth=".4">
        {Array.from({length:27},(_,i)=><ellipse key={i} rx={54+i*2} ry={(54+i*2)*c} opacity=".18"/>)}
      </g>
      <ellipse rx="101" ry={101*c} fill="none" stroke="#f2fbff" strokeWidth=".75"/>
      <ellipse rx="100" ry={100*c} fill="none" stroke="#5e748b" strokeWidth=".65"/>
      <ellipse rx="83" ry={83*c} stroke="#254e66" opacity=".58" strokeWidth=".85" strokeDasharray="4 2 1 2" fill="none"/>
      {holes.map(([x,y],i)=>bore("bolt"+i,x,y,10.2,23))}
      <ellipse rx="68" ry={68*c} cx={3*amount} cy={3*amount} fill={paint("shade")}/>
      {cylinder(55,0,4*s,"steel")}
      <ellipse rx="55" ry={55*c} cy={-4*s} fill={paint("polish")} stroke="#5e788d" strokeWidth=".8"/>
      <ellipse rx="51" ry={51*c} cy={-4*s} fill="none" stroke="#59778c" strokeWidth="1.4"/>
      {cylinder(48,-4*s,hub-4*s,"steel")}
      <ellipse rx="48" ry={48*c} cy={-hub} fill={paint("polish")} stroke="#f6fcff" strokeWidth=".7"/>
      <ellipse rx="46.5" ry={46.5*c} cy={-hub} fill={paint("face")} stroke="#678194" strokeWidth=".6"/>
      <ellipse rx="39" ry={39*c} cy={-hub} fill="none" stroke="#7490a7" strokeWidth=".6"/>
      {bore("center",0,-hub,30,47)}
    </g>
    <g transform="translate(34 220)" strokeWidth="1.8" fill="none" strokeLinecap="round">
      <path stroke="#66dbf9" d="M0 0V-26M-3 -22 0 -26 3 -22"/>
      <path stroke="#6ee7b5" d="M0 0 23 -6M18 -8 23 -6 20 -2"/>
      <path stroke="#ff9479" d="M0 0 -15 11M-14 6 -15 11 -10 11"/>
    </g>
  </svg>;
}

function SolidDemo() {
  const [count,change]=useState(6);
  const [front,setFront]=useState(false);
  const angle=Number((360/count).toFixed(1)).toLocaleString("es");
  const reset=()=>{change(6);setFront(false)};
  return <div className="gu-demo bd-demo bd-solid">
    <DrawingBar icon={Box} title="MATRIZ CIRCULAR" status={(360%count?"≈ ":"")+angle+"°"} reset={reset}/>
    <div className="bd-drawing"><Flange count={count} front={front}/></div>
    <div className="bd-footer">
      <p role="status">{count===6?"Prueba con 8 agujeros y observa el ángulo.":count+" agujeros a "+(360%count?"unos ":"")+angle+"° entre sí."}</p>
      <div className="bd-controls">
        <div className="bd-stepper" role="group" aria-label="Número de agujeros">
          <button type="button" disabled={count===4} aria-label="Quitar un agujero" onClick={()=>change(k=>Math.max(4,k-1))}><Minus size={18}/></button>
          <output>{count}</output>
          <button type="button" disabled={count===12} aria-label="Agregar un agujero" onClick={()=>change(k=>Math.min(12,k+1))}><Plus size={18}/></button>
        </div>
        <button className="bd-primary" type="button" onClick={()=>setFront(f=>!f)}>
          <Rotate3d size={19} aria-hidden="true"/>{front?"Vista 3D":"Vista frontal"}
        </button>
      </div>
    </div>
  </div>;
}

export default function DemoDiseno({id}) {
  return id==="cad"?<CadDemo/>:<SolidDemo/>;
}
