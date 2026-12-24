import { useId, useState } from "react";
import { Check, Cpu, FileSearch, RefreshCw, RotateCcw } from "lucide-react";
import "./demo-diagnosticos.css";

function StationBar({ classic = false, reset }) {
  return <div className="dx-bar">
    <span><Cpu size={17} aria-hidden="true" />{classic ? "S7-300" : "S7-1500"}</span>
    <span className={classic ? "dx-ok" : "dx-warning"}>{classic ? "RUN" : "STOP"}</span>
    <button type="button" title="Reiniciar ejercicio" aria-label="Reiniciar ejercicio" onClick={reset}>
      <RotateCcw size={17} aria-hidden="true" />
    </button>
  </div>;
}

function Processor({ over }) {
  const id = useId().replace(/:/g, "");
  const fill = name => "url(#" + id + name + ")";
  return <svg viewBox="0 0 152 189" aria-hidden="true" className="dx-rack">
    <defs>
      <linearGradient id={id+"frame"} x2=".9" y2="1">
        <stop stopColor="#9db6c1"/><stop offset=".17" stopColor="#627685"/>
        <stop offset=".66" stopColor="#334957"/><stop offset="1" stopColor="#1a3446"/>
      </linearGradient>
      <linearGradient id={id+"panel"} x2=".23" y2="1">
        <stop stopColor="#445867"/><stop offset=".7" stopColor="#273a46"/><stop offset="1" stopColor="#1d303c"/>
      </linearGradient>
      <linearGradient id={id+"pad"} x2=".15" y2="1">
        <stop stopColor="#d4e4e9"/><stop offset=".8" stopColor="#8b9eaa"/><stop offset="1" stopColor="#657d8b"/>
      </linearGradient>
      <radialGradient id={id+"lamp"}>
        <stop stopColor="#fffac6"/><stop offset=".38" stopColor="#ffdc52"/><stop offset="1" stopColor="#f6be2300"/>
      </radialGradient>
      <pattern id={id+"vents"} width="5" height="10" patternUnits="userSpaceOnUse">
        <rect width="3" height="10" fill="#07121b" rx="1.5"/>
      </pattern>
    </defs>
    <rect x="2" y="80" width="149" height="30" fill={fill("pad")} rx="3"/>
    <path d="M3 85H150M3 104H150" stroke="#304f65" strokeWidth="2"/>
    <path d="M9 12 16 4H141L146 11V174L141 183H12Z" fill={fill("frame")} stroke="#8ea4ae"/>
    <rect x="19" y="5" width="120" height="6" fill={fill("vents")}/>
    <rect x="8" y="12" width="100" height="171" rx="3" fill={fill("panel")} stroke="#8296a2"/>
    <rect x="14" y="19" width="87" height="156" rx="3" fill="#162631" stroke="#506677"/>
    <rect x="18" y="24" width="78" height="4" rx="1" fill="#a3b4bc"/>
    <g transform="translate(18,35)">
      <circle cx="6" cy="0" r="8" fill={fill("lamp")}/>
      <circle cx="6" cy="0" r="3.5" fill="#ffe678"/>
      <circle cx="19" cy="0" r="3" fill="#35454b" stroke="#53646d"/>
      <circle cx="32" cy="0" r="3" fill="#35454b" stroke="#53646d"/>
      <text x="77" y="2.5" fontSize="8" textAnchor="end" fontWeight="700" fill="#c7dbe3">CPU</text>
    </g>
    <rect x="18" y="44" width="79" height="58" rx="2" fill="#04121d" stroke={over?"#53e8ff":"#78919f"}/>
    <rect x="21" y="47" width="73" height="12" rx="1" fill="#307891"/>
    <text x="57.5" y="56" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">PLC_1</text>
    <text x="57.5" y="83" textAnchor="middle" fontSize="20" letterSpacing="1" fontWeight="800" fill="#ffda77">STOP</text>
    <rect x="26" y="91" width="63" height="3" fill="#465d6b"/>
    <g stroke="#0d1e27" strokeWidth="1" fill={fill("pad")}>
      <rect x="48" y="108" width="19" height="18" rx="3"/>
      <rect x="28" y="127" width="19" height="18" rx="3"/>
      <rect x="68" y="127" width="19" height="18" rx="3"/>
      <rect x="48" y="146" width="19" height="18" rx="3"/>
      <rect x="48" y="127" width="19" height="18" rx="3" fill="#61a3c0"/>
    </g>
    <path d="M53 119l4.5-5 4.5 5M53 153l4.5 5 4.5-5M40 131l-5 5 5 5 M75 131l5 5-5 5" fill="#15232d"/>
    <text x="57.5" y="139" textAnchor="middle" fontWeight="800" fill="#0b212e" fontSize="9">OK</text>
    <rect x="111" y="12" width="35" height="171" rx="3" fill={fill("panel")} stroke="#81939c"/>
    <circle cx="119" cy="24" r="2.4" fill="#66f1b2"/>
    <rect x="125" y="22" width="15" height="4" rx="1" fill="#899ca6"/>
    <rect x="116" y="33" width="25" height="135" rx="1" fill="#11212d" stroke="#5b6e7c"/>
    {[0,1].map(group=><g key={group} transform={"translate(0,"+group*67+")"}>
      <rect x="122" y="37" width="13" height="60" fill="#99acb8"/>
      {Array.from({length:8},(_,i)=><g key={i} transform={"translate(0,"+i*7.23+")"}>
        <rect x="118" y="40" width="3" height="3.5" fill={i===1 && !group ? "#67f1bc":"#475963"}/>
        <path d="M124 42h9" stroke="#566b77"/>
        <rect x="136" y="40" width="3" height="3.5" fill="#475963"/>
      </g>)}
    </g>)}
  </svg>;
}

// Lección 3. El mismo indicador amarillo puede acompañar causas diferentes.
const cases = [
  { event:"Mode switch", time:"10:42:18", answer:"Selector", note:"El selector pasó a STOP." },
  { event:"Memory card removed", time:"13:07:53", answer:"Tarjeta", note:"Se retiró la tarjeta de memoria." },
];
function StopDemo() {
  const [index, setIndex] = useState(0);
  const [log, showLog] = useState(false);
  const [choice, choose] = useState(null);
  const entry = cases[index];
  const solved = choice === entry.answer;
  function begin(next) {
    choose(null);
    showLog(false);
    setIndex(next);
  }
  return <div className="gu-demo dx-demo" role="group" aria-label="Ejercicio de diagnóstico del S7-1500">
    <StationBar reset={()=>begin(0)}/>
    <div className="dx-processor">
      <Processor over={log}/>
      {log ? <div className="dx-log">
        <span>Búfer de diagnóstico</span>
        <time>{entry.time}</time>
        <strong lang="en">{entry.event}</strong>
        <span className="dx-mode">RUN → STOP</span>
      </div> : <div className="dx-lamps">
        <strong>Estado de la CPU</strong>
        <div><i className="dx-amber"/>RUN/STOP</div>
        <div><i/>ERROR</div>
        <div><i/>MAINT</div>
      </div>}
    </div>
    <div className="dx-controls">
      <p role="status">{!log ? "La CPU está en STOP. ¿Qué provocó la parada?" :
        solved ? <><b>¡Correcto!</b> {entry.note}</> :
        choice ? "Revisa el nombre del evento y elige otra opción." :
        "Según el evento, ¿qué provocó el cambio a STOP?"}</p>
      <div className="dx-actions">
        {!log ? <button type="button" className="dx-main" onClick={()=>showLog(true)}>
          <FileSearch size={18} aria-hidden="true"/> Ver búfer de diagnóstico
        </button> : solved ?
          <button type="button" className="dx-main" onClick={()=>begin(1-index)}>
            <RefreshCw size={17} aria-hidden="true"/> Probar otro caso
          </button> :
          cases.map(({answer})=><button type="button" key={answer}
            className={choice===answer?"dx-try":""} onClick={()=>choose(answer)}>{answer}</button>)}
      </div>
    </div>
  </div>;
}

// Lección 1 de STEP 7 Classic. Tres entradas observadas con la CPU en RUN.
const signals = [
  { label:"Paro", address:"I124.1", value:1, note:"Paro_OK vale 1. El pulsador está liberado." },
  { label:"Sensor B1", address:"I124.2", value:0, note:"B1 vale 0. La caja aún no llegó al final de la cinta." },
  { label:"Q1", address:"I124.4", value:0, note:"Q1_OK vale 0. Se disparó el guardamotor." },
];
function Conveyor({selected}) {
  const id = useId().replace(/:/g, "");
  const fill = name => "url(#" + id + name + ")";
  const mark = i => selected===i ? "#5fe8ff" : "transparent";
  return <svg className="dx-belt" viewBox="0 0 360 143" aria-hidden="true">
    <defs>
      <linearGradient id={id+"edge"} x2="0" y2="1">
        <stop stopColor="#f0fafc"/><stop offset=".21" stopColor="#afc6d1"/>
        <stop offset=".78" stopColor="#5b798b"/><stop offset="1" stopColor="#3f5c6e"/>
      </linearGradient>
      <linearGradient id={id+"box"} x2=".1" y2="1">
        <stop stopColor="#ffda89"/><stop offset="1" stopColor="#d18e42"/>
      </linearGradient>
      <linearGradient id={id+"panel"} x2=".44" y2="1">
        <stop stopColor="#718ca1"/><stop offset="1" stopColor="#3d5062"/>
      </linearGradient>
      <pattern id={id+"tread"} width="8" height="11" patternUnits="userSpaceOnUse" patternTransform="skewX(-39)">
        <rect width="8" height="11" fill="#556873"/><path d="M0 0V11" stroke="#91a9b2" strokeWidth="2"/>
      </pattern>
    </defs>
    <ellipse cx="174" cy="132" rx="165" ry="6" fill="#001222" opacity=".65"/>
    {[107,295].map(x=><g key={x} transform={"translate("+x+" 0)"}>
      <path d="M0 92h10v39H0zM-5 130h20v3H-5z" fill={fill("panel")} stroke="#91a9b7"/>
      <path d="M3 99v28" stroke="#20364b" strokeWidth="2"/>
    </g>)}
    <rect x="103" y="115" width="208" height="6" fill={fill("edge")} rx="1"/>
    <path d="M91 76l11-12h219q18 0 18 15t-13 20z" fill={fill("tread")} stroke="#92b2c3"/>
    <rect x="83" y="74" width="249" height="29" rx="14.5" fill="#10212c" stroke="#99b8c2" strokeWidth="1.5"/>
    <rect x="87" y="78" width="241" height="21" rx="10.5" fill={fill("edge")}/>
    {Array.from({length:11},(_,i)=><g key={i} transform={"translate("+(97.5+i*22)+" 88.5)"}>
      <circle r="8.5" fill="#3f5968" stroke="#bbd1db"/>
      <circle r="6" fill={fill("edge")}/>
      <circle r="2.2" fill="#163443"/>
    </g>)}
    <path d="M147 72h78l12-7h-82z" fill="#081723" opacity=".65"/>
    <rect x="153" y="26" width="55" height="45" rx="1" fill={fill("box")} stroke="#ffcd7e"/>
    <path d="M208 26l9-7v45l-9 7z" fill="#ae6d2b"/>
    <path d="M153 26l9-7h55l-9 7z" fill="#ffebb7"/>
    <path d="M175 26l9-7h11l-9 7v13l-3-2-3 2-3-2-2 2z" fill="#d39d52"/>
    <path d="M160 62h13M163 59v-8m-2.6 3 2.6-3 2.6 3M170 59v-8m-2.6 3 2.6-3 2.6 3" strokeWidth="1.6" stroke="#6c4a23" fill="none"/>
    <rect x="186" y="48" width="17" height="13" rx="1" fill="#fff2d8"/>
    <path d="M189 51v6m2-6v6m2-6v6m3-6v6m1-6v6m3-6v6" stroke="#533f31" strokeWidth="1.1"/>
    <g transform="translate(277 0)">
      <path d="M15 67V29H4" stroke={fill("edge")} strokeWidth="6" fill="none"/>
      <rect x="-11" y="21" width="21" height="16" rx="3" fill="#2788ac" stroke="#a6d9ed"/>
      <rect x="-4" y="37" width="8" height="5" rx="1" fill="#ced9d9"/>
      <path d="M0 42v27" stroke="#66edff" strokeWidth="2" strokeDasharray="4 3"/>
      <rect x="-15" y="17" width="29" height="30" rx="4" stroke={mark(1)} strokeWidth="2.4" fill="none"/>
      <text x="27" y="34" fontSize="14" fontWeight="800" fill="#d3faff">B1</text>
    </g>
    <path d="M46 91v26q0 8 9 8h35q8 0 8-8v-14" stroke="#7a9cb0" strokeWidth="3" fill="none"/>
    <rect x="14" y="16" width="61" height="99" rx="4" fill={fill("panel")} stroke="#c7e0e8"/>
    <rect x="24" y="24" width="41" height="47" rx="2" fill="#132735" stroke="#91a7b3"/>
    <text x="44" y="40" fontSize="13" fill="#fff" fontWeight="800" textAnchor="middle">Q1</text>
    <rect x="34" y="45" width="21" height="20" fill="#889ba8" rx="2"/>
    <circle cx="44" cy="55" r="8" fill="#122330"/>
    <path d="M41 51l6 8" stroke="#f8a04d" strokeWidth="3" strokeLinecap="round"/>
    <rect x="21" y="21" width="47" height="53" rx="4" stroke={mark(2)} strokeWidth="2.4" fill="none"/>
    {[["#39cc95",32],["#ff6863",57]].map(([tone,x])=><g key={tone}>
      <circle cx={x} cy="92" r="10" fill={fill("edge")} stroke="#233b4a"/>
      <circle cx={x} cy="92" r="7" fill={tone} stroke="#354957"/>
      <path d={"M"+(x-4)+" 90q4-5 8 0"} stroke="white" opacity=".52" fill="none"/>
    </g>)}
    <circle cx="57" cy="92" r="13" stroke={mark(0)} strokeWidth="2.4" fill="none"/>
  </svg>;
}

function BeltDemo() {
  const [read, inspect] = useState(0);
  const [selected, select] = useState(-1);
  const [summary, summarize] = useState(false);
  function showSignal(i) {
    const next = read | (1<<i);
    summarize(next !== read && next === (1 << signals.length)-1);
    inspect(next);
    select(i);
  }
  function reset() { inspect(0); select(-1); summarize(false); }
  return <div className="gu-demo dx-demo dx-classic" role="group" aria-label="Ejercicio de diagnóstico del S7-300">
    <StationBar classic reset={reset}/>
    <div className="dx-line">
      <Conveyor selected={selected}/>
    </div>
    <div className="dx-controls">
      <p role="status">{selected === -1 ? "La cinta está detenida. Revisa las tres entradas para saber por qué." :
        summary ? <><b><Check aria-hidden="true" size={16}/> Falta Q1_OK.</b> El guardamotor se disparó y bloquea la marcha.</> : signals[selected].note}</p>
      <div className="dx-actions">
        {signals.map(({label, address, value},i)=>{
          const seen = !!(read & (1<<i));
          return <button key={address} type="button" aria-pressed={selected===i}
            aria-label={label+", "+address+(seen ? ", valor "+value : ", consultar")}
            onClick={()=>showSignal(i)}>
            <span>{label}</span><span>{address}</span>
            <b className={seen ? (i===2 ? "dx-warning" : "dx-ok") : ""}>{seen ? value : "?"}</b>
          </button>;
        })}
      </div>
    </div>
  </div>;
}
export default function DemoDiagnosticos({id}) {
  return id === "diag" ? <StopDemo/> : <BeltDemo/>;
}
