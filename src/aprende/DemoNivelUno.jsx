import { useEffect, useRef, useState } from "react";
import { Cpu } from "lucide-react";

const delay = 3000;

function Fan({running}) {
  return <svg className="gu-fan" viewBox="0 0 174 174" aria-hidden="true">
    <defs>
      <linearGradient id="gu-edge" x2=".65" y2="1">
        <stop stopColor="#89bed1"/><stop offset=".4" stopColor="#25455d"/><stop offset=".67" stopColor="#0d263a"/><stop offset="1" stopColor="#6095aa"/>
      </linearGradient>
      <linearGradient id="gu-fin" x2=".7" y2="1">
        <stop stopColor="#dbf8ff"/><stop offset=".34" stopColor="#97c4d4"/><stop offset=".8" stopColor="#457895"/><stop offset="1" stopColor="#244b65"/>
      </linearGradient>
      <radialGradient id="gu-hub" cx=".35" cy=".24" r=".83">
        <stop stopColor="#5485a4"/><stop offset="1" stopColor="#0b1e32"/>
      </radialGradient>
    </defs>
    <rect x="2" y="2" width="170" height="170" rx="19" stroke="url(#gu-edge)" strokeWidth="2" fill="#10293d"/>
    {[0,90,180,270].map(deg=><g key={deg} transform={'rotate('+deg+' 87 87)'}>
      <circle cx="16" cy="16" r="5" fill="#081522" stroke="#587d94"/><path stroke="#628299" d="M14 14l4 4m-4 0 4-4"/>
    </g>)}
    <circle cx="87" cy="87" r="76" stroke="url(#gu-edge)" strokeWidth="6" fill="#03131f"/>
    <circle cx="87" cy="87" r="71" stroke={running?'#57ffcb':'#216284'} strokeWidth="2" fill="none"/>
    <g className={running?"gu-spin":""}>
      {Array.from({length:7},(_,i)=><path key={i} transform={'rotate('+(360*i/7)+' 87 87)'}
        d="M78 73 C56 60 54 33 66 24 Q82 17 101 22 Q112 25 103 34 C93 46 91 56 94 71 Z" fill="url(#gu-fin)" stroke="#ade0f1" strokeWidth=".65"/>)}
    </g>
    <circle cx="87" cy="87" r="21" fill="url(#gu-hub)" stroke="#89b6ca" strokeWidth="2"/>
    <circle cx="87" cy="87" r="8" fill="#081b2a" stroke="#466981"/>
    <circle cx="87" cy="87" r="4" fill={running?"#66f4bc":"#48758c"}/>
  </svg>
}

// A small educational TON example, independent of the two full workshop lessons.
export default function TimerDemo() {
  const [start,setStart]=useState(null);
  const [elapsed,setElapsed]=useState(0);
  const [result,setResult]=useState("ready");
  const frame=useRef(0);
  const on=start!==null;
  const running=elapsed===delay;
  useEffect(()=>{
    if(start===null)return;
    const tick=()=>{
      const ms=Math.min(delay, performance.now()-start);
      setElapsed(ms);
      if(ms<delay)frame.current=requestAnimationFrame(tick);
    };
    tick();
    return ()=>cancelAnimationFrame(frame.current);
  },[start]);
  function toggle() {
    if(on) {
      cancelAnimationFrame(frame.current);
      setResult(performance.now()-start>=delay?"stopped":"early");
      setStart(null);
      setElapsed(0);
    } else {
      setStart(performance.now());
      setResult("ready");
    }
  }
  const instructions = running?"El ventilador arrancó. Desactiva el selector para detenerlo."
    :on?"Mantén la señal activa hasta llegar a 3 segundos."
    :result==="early"?"Cortaste la señal antes de 3 s. El tiempo volvió a cero. Prueba otra vez."
    :result==="stopped"?"La salida se apagó y el tiempo volvió a cero. Puedes repetir la prueba."
    :"Activa el selector. ¿Cuánto tarda en arrancar el ventilador?";
  return <div className={"gu-demo"+(running?" gu-run":"")}>
    <div className="gu-demo-head"><span><Cpu size={17}/> SIMULADOR BOJ</span><span className="gu-led">S7-1200 · RUN</span></div>
    <div className="gu-demo-body">
      <div className="gu-clock">
        <div>Temporizador TON</div>
        <strong>{(Math.floor(elapsed/10)/100).toFixed(2).replace(".",",")} <small>s</small></strong>
        <div className="gu-meter" role="progressbar" aria-label="Tiempo transcurrido" aria-valuemin={0} aria-valuemax={3} aria-valuenow={Math.floor(elapsed/100)/10}>
          <svg width="100%" height="9" aria-hidden="true"><rect width={(elapsed/delay*100)+"%"} height="9" fill="currentColor"/></svg>
        </div>
        <div className="gu-scale"><span>0</span><span>1</span><span>2</span><span>3 s</span></div>
      </div>
      <div className="gu-machine"><Fan running={running}/><span>{running?"En marcha":"Detenido"}</span></div>
    </div>
    <div className="gu-console">
      <button type="button" role="switch" aria-label="Selector del ventilador" aria-checked={on} onClick={toggle}>
        <span className="gu-knob"><i/></span>{on?"Desactivar":"Activar"} selector
      </button>
      <p role="status">{instructions}</p>
    </div>
  </div>;
}
