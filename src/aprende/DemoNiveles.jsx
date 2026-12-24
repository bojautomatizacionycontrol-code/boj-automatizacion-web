import { useEffect, useId, useState } from "react";
import { Activity, ArrowRight, GitBranch, Play, RotateCcw, StepForward, TriangleAlert } from "lucide-react";
import "./demo-niveles.css";

function PanelHead({ drill, reset }) {
  return <div className="dn-head">
    <span>{drill ? <GitBranch size={17}/> : <Activity size={17}/>}
      {drill ? "GRAPH · S7-1500" : "ANALÓGICA · S7-1200"}
    </span>
    <button type="button" onClick={reset} title="Reiniciar" aria-label={drill ? "Reiniciar el taladro" : "Restablecer a 5 voltios"}>
      <RotateCcw size={17}/>
    </button>
  </div>;
}

function Steel({ id }) {
  return <linearGradient id={id}>
    <stop stopColor="#365670"/><stop offset=".09" stopColor="#89b6ce"/>
    <stop offset=".25" stopColor="#d6edf5"/><stop offset=".46" stopColor="#90b4c9"/>
    <stop offset=".75" stopColor="#4e7189"/><stop offset=".91" stopColor="#27465e"/>
    <stop offset="1" stopColor="#6f9eb3"/>
  </linearGradient>;
}

function Vessel({ fraction, high, low }) {
  const prefix=useId().replace(/:/g, "");
  const ref=name=>"url(#"+prefix+name+")";
  const surface=185-136*fraction;
  return <svg className="dn-vessel" viewBox="0 0 190 220" aria-hidden="true">
    <defs>
      <Steel id={prefix+"metal"}/>
      <linearGradient id={prefix+"liquid"} x2="0" y2="1">
        <stop stopColor="#23daff"/><stop offset=".5" stopColor="#008fd7"/><stop offset="1" stopColor="#035b9e"/>
      </linearGradient>
      <linearGradient id={prefix+"glass"}>
        <stop stopColor="#0a2436" stopOpacity=".8"/><stop offset=".08" stopColor="#83deff" stopOpacity=".15"/>
        <stop offset=".19" stopColor="#9ce1ff" stopOpacity=".24"/><stop offset=".28" stopColor="#adf2ff" stopOpacity=".05"/>
        <stop offset=".75" stopColor="#071b37" stopOpacity=".12"/><stop offset=".95" stopColor="#041626" stopOpacity=".52"/>
        <stop offset="1" stopColor="#58d7ff" stopOpacity=".35"/>
      </linearGradient>
      <clipPath id={prefix+"view"}><rect x="33" y="49" width="112" height="136" rx="4"/></clipPath>
    </defs>
    <ellipse cx="88" cy="211" rx="80" ry="7" fill="#03111d" fillOpacity=".65"/>
    {[43,118].map(x=><g key={x}>
      <rect x={x} y="188" width="17" height="22" fill={ref("metal")}/>
      <rect x={x-5} y="207" width="27" height="5" rx="1.5" fill="#597f99" stroke="#a5ccda"/>
    </g>)}
    <path d="M89 35V18H48Q21 18 21 43V97Q21 105 12 105" fill="none" stroke="#487991" strokeWidth="6"/>
    <path d="M89 34V17H48Q20 17 20 43V96Q20 104 12 104" fill="none" stroke="#b6dcea" strokeWidth="1.4"/>
    <path d="M34 46Q47 30 89 31Q131 30 144 46Z" fill={ref("metal")}/>
    <rect x="80" y="19" width="18" height="15" rx="2" fill={ref("metal")}/>
    <rect x="74" y="4" width="30" height="20" rx="5" fill="#066b91" stroke="#58ceee"/>
    <rect x="79" y="8" width="20" height="10" rx="2" fill="#08283a"/>
    <path d="M82 14h3l2-3 3 5 2-3h4" fill="none" stroke="#63ffe5" strokeWidth="1.5"/>
    <rect x="31" y="42" width="116" height="148" rx="5" fill="#041624" stroke="#81bdd3" strokeWidth="2"/>
    <g clipPath={ref("view")}>
      {fraction>0&&<>
        <rect x="33" y={surface} width="112" height={185-surface} fill={ref("liquid")}/>
        <ellipse cx="89" cy={surface} rx="56" ry={Math.min(5,(185-surface)/2)} fill="#76eeff" stroke="#cbfcff" strokeWidth=".9"/>
      </>}
      <rect x="33" y="49" width="112" height="136" fill={ref("glass")}/>
      <path d="M49 55V181 M53 55V181 M136 55V181" stroke="#cef3ff" strokeWidth="1.4" opacity=".35"/>
      {Array.from({length:21},(_,i)=>
          <path key={i} d={"M64 "+(49+i*6.8)+"h"+(i%4?6:15)} stroke="#d4f7ff" strokeWidth={i%4?1:1.8} opacity={i%4 ? .54 : .98}/>)}
    </g>
    {[43,184].map(y=><g key={y}>
      <rect x="25" y={y} width="128" height="10" rx="2.5" stroke="#aec9d6" strokeWidth=".7" fill={ref("metal")}/>
      <path d={"M27 "+(y+8)+"h124"} stroke="#0e344c" opacity=".68"/>
      {[32,60,89,118,146].map(x=><circle key={x} cx={x} cy={y+4} r="1.8" fill="#2c495d"/>)}
    </g>)}
    {[[62.6,high],[171.4,low]].map(([y,active])=><g key={y}>
      <path d={"M81 "+y+"H153"} stroke={active?"#ffb94a":"#e2f3fd"} strokeDasharray="4 3" strokeWidth="1.3" opacity={active?1:.68}/>
      <path d={"M145 "+y+"l9 -5v10Z"} fill={active?"#ffc058":"#79b7cd"}/>
      <rect x="154" y={y-8} width="21" height="16" rx="4" fill="#0c293c" stroke={active?"#ffc058":"#5c8ba1"}/>
      <circle cx="164.5" cy={y} r="4" fill={active?"#ffc058":"#4c687d"}/>
    </g>)}
  </svg>;
}

function Level() {
  const [tenths,setTenths]=useState(50);
  // Ideal linear signal over the nominal range. The full lesson also covers raw ADC counts.
  const fraction=tenths/100;
  const high=tenths>=90;
  const low=tenths<=10;
  const volts=(tenths/10).toFixed(1).replace(".",",");
  const metres=(tenths/20).toFixed(2).replace(".",",");
  const litres=(tenths*100).toLocaleString("es-AR");
  const alarm=high?"Nivel alto":low?"Nivel bajo":"Nivel normal";
  return <section className="gu-demo dn-card" aria-label="Simulador de nivel del tanque">
    <PanelHead reset={()=>setTenths(50)}/>
    <div className="dn-visual">
      <Vessel fraction={fraction} high={high} low={low}/>
      <div className="dn-info">
        <span className="dn-kicker">Nivel del tanque</span>
        <div className="dn-number">{metres} <small>m</small></div>
        <div className="dn-volume">{litres} L</div>
        <div role="status" className={"dn-state"+(low||high?" dn-warning":"")}>
          {low||high?<TriangleAlert size={15}/>:<i/>}{alarm}
        </div>
      </div>
    </div>
    <div className="dn-control">
      <label className="dn-slider">
        <span>Señal del transmisor <b>{volts} V</b></span>
        <input type="range" min="0" max="100" step="1" value={tenths}
          aria-label="Tensión del transmisor" aria-valuetext={volts+" voltios, "+metres+" metros, "+litres+" litros"}
          onChange={event=>setTenths(+event.target.value)} />
      </label>
      <div className="dn-tip">
        <span>0 V</span>
        <span>{high?"Alarma desde 4,50 m":low?"Alarma hasta 0,50 m":"Desliza para activar una alarma"}</span>
        <span>10 V</span>
      </div>
    </div>
  </section>;
}


function Press({ step, finished }) {
  const prefix=useId().replace(/:/g, "");
  const ref=name=>"url(#"+prefix+name+")";
  const held=step>=1&&step<=3;
  const motor=step===2||step===3;
  return <svg className="dn-press" viewBox="0 0 214 230" aria-hidden="true">
    <defs>
      <Steel id={prefix+"steel"}/>
      <linearGradient id={prefix+"enamel"} x2=".22" y2="1">
        <stop stopColor="#38b2d2"/><stop offset=".16" stopColor="#1278a0"/>
        <stop offset=".79" stopColor="#094568"/><stop offset="1" stopColor="#062d47"/>
      </linearGradient>
      <linearGradient id={prefix+"part"} x2="0" y2="1">
        <stop stopColor="#ffdc98"/><stop offset=".2" stopColor="#f2a348"/><stop offset="1" stopColor="#b45821"/>
      </linearGradient>
      <pattern id={prefix+"stripe"} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <rect width="12" height="12" fill="#0b2230"/><rect width="6" height="12" fill="#ffc054"/>
      </pattern>
    </defs>
    <ellipse cx="108" cy="220" rx="98" ry="8" fill="#000e19" opacity=".6"/>
    <rect x="150" y="18" width="38" height="188" rx="5" fill={ref("steel")}/>
    <rect x="161" y="35" width="15" height="146" fill="#193c54"/>
    {Array.from({length:25},(_,i)=><path key={i} stroke="#7094ac" d={"M163 "+(40+i*5.6)+"h11"} strokeWidth="2.7"/>)}
    <rect x="147" y="12" width="44" height="10" rx="3" fill="#688fa8"/>
    <path d="M158 75C195 75 201 78 201 111V151C201 166 187 169 187 169" stroke="#7297ac" fill="none" strokeWidth="5"/>
    <path d="M162 75C195 75 201 78 201 111V151C201 166 187 169 187 169" stroke="#092334" fill="none" strokeWidth="3"/>
    <rect x="136" y="177" width="59" height="27" rx="5" fill={ref("enamel")} stroke="#529cb7"/>
    <rect x="12" y="199" width="189" height="21" rx="4" fill={ref("enamel")} stroke="#639bb0"/>
    <rect x="13" y="198" width="187" height="5" rx="2" fill="#80aec2"/>
    <rect x="23" y="207" width="165" height="8" rx="1" fill={ref("stripe")}/>
    <path d="M39 198L48 187H132L141 198Z" fill="#5885a1"/>
    <rect x="20" y="181" width="137" height="10" rx="1.5" fill="#224966" stroke="#78a2b7"/>
    <path d="M22 183H156" stroke="#bfdcea" strokeWidth="2"/>
    <rect x="62" y="162" width="52" height="19" rx="1" fill={ref("part")}/>
    <path d="M65 166H111" stroke="#ffde91" strokeWidth="1"/>
    {(step>=3||finished)&&<path d="M83 162h10v12l-5 4-5-4Z" fill="#582f17" opacity=".78"/>}
    {[false,true].map(right=><g key={String(right)} transform={right?"translate(176 0) scale(-1 1)":undefined}>
      <g className={held?"dn-jaw dn-hold":"dn-jaw"}>
        <rect x="20" y="163" width="28" height="18" rx="2" fill={ref("steel")}/>
        <rect x="25" y="157" width="23" height="9" rx="1" fill="#92b9ce" stroke="#c7e6f5"/>
        <rect x="43" y="158" width="5" height="23" fill="#344e63"/>
        <circle cx="32" cy="173" r="3.5" fill="#29455c" stroke="#abcddd"/>
      </g>
    </g>)}
    <rect x="115" y="28" width="75" height="38" rx="5" fill={ref("enamel")} stroke="#4b98b4"/>
    <rect x="69" y="64" width="38" height="66" rx="4" fill={ref("steel")} className={step===2?"dn-quill":"dn-quill dn-up"}/>
    <g className={step===2?"dn-quill":"dn-quill dn-up"}>
      <rect x="65" y="116" width="46" height="10" rx="2" fill="#527991" stroke="#b7dcea"/>
      <path d="M68 126h40l-7 18H75Z" fill={ref("steel")}/>
      <path d="M77 144H99L96 150H80Z" fill="#385d75"/>
      <path d="M83 150H93V174L88 178L83 174Z" fill={ref("steel")}/>
      <g className={motor?"dn-spin":undefined} stroke="#223b52" strokeWidth="3">
        {[153,159,165,171].map(y=><path key={y} d={"M83 "+(y+4)+"l10 -6"}/>)}
      </g>
    </g>
    <path d="M55 14H114Q130 14 130 28V70L120 80H48V23Q48 14 55 14Z" fill={ref("enamel")} stroke="#82d5eb" strokeWidth="1.4"/>
    <rect x="55" y="22" width="67" height="33" rx="4" fill="#06263a" stroke="#5893ac"/>
    {[0,1,2,3].map(i=><path key={i} d={"M62 "+(28+i*6)+"h34"} stroke="#32546b" strokeWidth="3"/>)}
    <circle cx="110" cy="34" r="5.4" fill={motor?"#67ffc1":"#587387"} stroke="#091d2b" strokeWidth="2"/>
    <path d="M63 64H111" stroke="#52d9f8" strokeWidth="3"/>
    <path d="M64 70H92" stroke="#75a0b9" strokeWidth="2"/>
    <path d="M54 79H119" stroke="#09273c" strokeWidth="5"/>
    <circle cx="149" cy="48" r="10" fill="#628ca4" stroke="#254456" strokeWidth="3"/>
    <path d="M149 48L177 84" stroke="#b1cbd8" strokeWidth="5" strokeLinecap="round"/>
    <circle cx="177" cy="84" r="7" fill="#0a263e" stroke="#97c4d1"/>
  </svg>;
}

// S1..S5 correspond to the five steps in the introductory GRAPH workshop.
const steps=[
  ["Inicio", "Pieza colocada y cabezal arriba. Pulsa Marcha.",0],
  ["Sujetar", "La mordaza cierra. El sensor Sujetado permite bajar.",1100],
  ["Bajar", "La broca gira y baja hasta activar el sensor Abajo.",2350],
  ["Subir", "El cabezal sube hasta activar el sensor Arriba.",1750],
  ["Soltar", "La mordaza se abre. El ciclo vuelve al inicio.",1250],
];

function Drill() {
  const [step,setStep]=useState(0);
  const [auto,setAuto]=useState(false);
  const [finished,setFinished]=useState(false);
  function next() {
    const last=step===steps.length-1;
    if(last)setAuto(false);
    setFinished(last);
    setStep(last?0:step+1);
  }
  useEffect(()=>{
    if(!auto)return;
    const handle=setTimeout(next,steps[step][2]);
    return ()=>clearTimeout(handle);
  },[auto,step]);
  function toggle() {
    if(!auto&&step===0)next();
    setAuto(!auto);
  }
  function reset(){setAuto(false);setStep(0);setFinished(false)}
  return <section className="gu-demo dn-card" aria-label="Simulador de taladro en GRAPH">
    <PanelHead drill reset={reset}/>
    <div className="dn-visual dn-drill">
      <Press step={step} finished={finished}/>
      <ol className="dn-steps" aria-label="Pasos de la secuencia">
        {steps.map(([name],i)=>
          <li key={name} aria-current={step===i?"step":undefined}><b>S{i+1}</b>{name}</li>)}
      </ol>
    </div>
    <div className="dn-control dn-cycle">
      <p role="status">{finished?"Pieza terminada. Puedes repetir el ciclo paso a paso.":steps[step][1]}</p>
      <div>
        <button type="button" onClick={toggle}>
          {auto?<><StepForward size={17}/>Por pasos</>:<><Play size={16} fill="currentColor"/>{step?"Continuar":"Marcha"}</>}
        </button>
        <button type="button" onClick={()=>{setAuto(false);next()}}>{step?"Siguiente":"Paso a paso"}<ArrowRight size={17}/></button>
      </div>
    </div>
  </section>;
}

export default function DemoNiveles({id}) {
  return id==="n2"?<Level/>:<Drill/>;
}
