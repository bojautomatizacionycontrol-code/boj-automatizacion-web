(()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kb=s=>s.split(' ').map(k=>`<kbd>${k}</kbd>`).join(' ');
/* ---------- unidades (tema 1.4): el modelo siempre está en mm; solo cambia cómo se muestra ---------- */
const UNITS={MMGS:{n:'MMGS (milímetro, gramo, segundo)',u:'mm',f:1,d:2},CGS:{n:'CGS (centímetro, gramo, segundo)',u:'cm',f:.1,d:2},MKS:{n:'MKS (metro, kilogramo, segundo)',u:'m',f:.001,d:4},IPS:{n:'IPS (pulgada, libra, segundo)',u:'in',f:1/25.4,d:2}};
const num=(v,d=2)=>{const s=(+v.toFixed(d)).toString();return s.replace('.',',')};
const fmtLen=(mm,un='MMGS')=>num(mm*UNITS[un].f,UNITS[un].d)+' '+UNITS[un].u;
/* ---------- iconos (SVG en línea, sin archivos externos) ---------- */
const IC={
 fit:'<svg viewBox="0 0 20 20"><circle cx="8" cy="8" r="5.5" fill="none" stroke="#1d5f8f" stroke-width="1.8"/><path d="M12 12l5 5" stroke="#1d5f8f" stroke-width="2.2" stroke-linecap="round"/><rect x="5.3" y="5.3" width="5.4" height="5.4" fill="none" stroke="#c8102e" stroke-width="1.3"/></svg>',
 ori:'<svg viewBox="0 0 20 20"><path d="M10 2l7 4v8l-7 4-7-4V6z" fill="#dbe8f3" stroke="#1d5f8f" stroke-width="1.3"/><path d="M3 6l7 4 7-4M10 10v8" fill="none" stroke="#1d5f8f" stroke-width="1.3"/><path d="M10 10l7-4v8l-7 4z" fill="#8fbfe3"/></svg>',
 sty:'<svg viewBox="0 0 20 20"><path d="M10 2l7 4v8l-7 4-7-4V6z" fill="#b9c6d3" stroke="#222" stroke-width="1.3"/><path d="M3 6l7 4 7-4M10 10v8" fill="none" stroke="#222" stroke-width="1.3"/><path d="M3 6l7 4v8l-7-4z" fill="#e6ecf2"/></svg>',
 eye:'<svg viewBox="0 0 20 20"><path d="M1.5 10s3.2-5.5 8.5-5.5S18.5 10 18.5 10s-3.2 5.5-8.5 5.5S1.5 10 1.5 10z" fill="#fff" stroke="#1d5f8f" stroke-width="1.5"/><circle cx="10" cy="10" r="2.8" fill="#1d5f8f"/></svg>',
 reb:'<svg viewBox="0 0 20 20"><rect x="6" y="1" width="8" height="18" rx="2.5" fill="#333"/><circle cx="10" cy="5" r="2" fill="#e5484d"/><circle cx="10" cy="10" r="2" fill="#f5b400"/><circle cx="10" cy="15" r="2" fill="#2fbf52"/></svg>',
 save:'<svg viewBox="0 0 20 20"><path d="M3 2h11l3 3v13H3z" fill="#1d5f8f"/><rect x="6" y="2" width="7" height="5" fill="#dbe8f3"/><rect x="5.5" y="11" width="9" height="6" fill="#fff"/></svg>',
 plane:'<svg viewBox="0 0 16 16"><path d="M1.5 5.5l5-3h8l-5 3z M1.5 5.5v8h8v-8 M9.5 13.5l5-3v-8" fill="#eaf2f9" stroke="#5b7da0" stroke-width="1"/></svg>',
 origin:'<svg viewBox="0 0 16 16"><path d="M8 8V2M8 8h6M8 8l-5 5" stroke="#3a6fb8" stroke-width="1.6" fill="none"/><circle cx="8" cy="8" r="1.6" fill="#3a6fb8"/></svg>',
 part:'<svg viewBox="0 0 16 16"><path d="M8 1.5l6 3.2v6.6L8 14.5l-6-3.2V4.7z" fill="#e2c46c" stroke="#8a6d18" stroke-width="1"/><path d="M2 4.7L8 8l6-3.3M8 8v6.5" fill="none" stroke="#8a6d18"/></svg>',
 asm:'<svg viewBox="0 0 16 16"><rect x="1.5" y="7" width="7" height="7" fill="#e2c46c" stroke="#8a6d18"/><rect x="7.5" y="2" width="7" height="7" fill="#9cc3e6" stroke="#2f5f8f"/></svg>',
 ext:'<svg viewBox="0 0 16 16"><path d="M2 11l4-2 8 0-4 2z" fill="#f0d27a" stroke="#8a6d18"/><path d="M2 11v3h8v-3M10 14l4-2v-3" fill="#e2c46c" stroke="#8a6d18"/><path d="M8 8V2M6 4l2-2 2 2" stroke="#2f7d32" stroke-width="1.4" fill="none"/></svg>',
 cut:'<svg viewBox="0 0 16 16"><path d="M1.5 6l5-2.5h8l-5 2.5zM1.5 6v8h8V6M9.5 14l5-2.5v-8" fill="#e2c46c" stroke="#8a6d18"/><ellipse cx="7" cy="6" rx="2.6" ry="1.2" fill="#fff" stroke="#8a6d18"/></svg>',
 sk:'<svg viewBox="0 0 16 16"><path d="M1.5 13.5h13" stroke="#8a97a5"/><path d="M3 11l3-6 4 3 3-5" stroke="#1d5f8f" stroke-width="1.4" fill="none"/></svg>',
 mat:'<svg viewBox="0 0 16 16"><path d="M3 3h10v10H3z" fill="#c9d1da" stroke="#6b7785"/><path d="M3 13L13 3" stroke="#fff"/></svg>',
 note:'<svg viewBox="0 0 16 16"><path d="M3 2h7l3 3v9H3z" fill="#fff" stroke="#6b7785"/><path d="M5 7h6M5 9.5h6M5 12h4" stroke="#6b7785"/></svg>',
 sens:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" fill="#fff" stroke="#6b7785"/><path d="M8 8l3-2" stroke="#c8102e" stroke-width="1.5"/></svg>',
 hist:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" fill="#fff" stroke="#6b7785"/><path d="M8 4.5V8h3" stroke="#6b7785" fill="none"/></svg>',
 fmtab:'<svg viewBox="0 0 16 16"><path d="M2 2h4v3H2zM6 3.5h8M4 5v8h3M7 9h7M7 13h7" stroke="currentColor" fill="none" stroke-width="1.3"/></svg>',
 pmtab:'<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5 6h6M5 9h6M5 12h3" stroke="currentColor"/></svg>',
 cfgtab:'<svg viewBox="0 0 16 16"><path d="M2 3h12M2 8h12M2 13h12" stroke="currentColor" stroke-width="1.3"/><circle cx="5" cy="3" r="1.6" fill="currentColor"/><circle cx="10" cy="8" r="1.6" fill="currentColor"/><circle cx="6" cy="13" r="1.6" fill="currentColor"/></svg>',
 dimx:'<svg viewBox="0 0 16 16"><path d="M2 4v8M14 4v8M2 8h12M2 8l2.5-1.5M2 8l2.5 1.5M14 8l-2.5-1.5M14 8l-2.5 1.5" stroke="#1b2430" fill="none" stroke-width="1.2"/></svg>'
};

const MESH={"M1_Modelo_Referencia_100":{"name":"M1_Modelo_Referencia_100","type":"part","tree":[{"n":"Alzado","t":"RefPlane"},{"n":"Planta","t":"RefPlane"},{"n":"Vista lateral","t":"RefPlane"},{"n":"Origen","t":"OriginProfileFeature"},{"n":"Croquis_Base","t":"ProfileFeature"},{"n":"Extrusion_Base","t":"Extrusion","sub":["Croquis_Base"]},{"n":"Croquis_Corte","t":"ProfileFeature"},{"n":"Corte_Central","t":"ICE","sub":["Croquis_Corte"]}],"box":[-50,-30,0,50,30,20],"mat":"","mass":{"kg":0.1137,"mm3":113716.81,"mm2":19028.32,"dens":1000,"cg":[0,0,10]},"tris":132,"faces":[{"k":"pl","p":[50,30,20,50,-30,20,50,30,0,50,30,0,50,-30,20,50,-30,0],"n":[1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0]},{"k":"pl","p":[-50,30,20,50,30,20,-50,30,0,-50,30,0,50,30,20,50,30,0],"n":[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]},{"k":"pl","p":[-50,-30,20,-50,30,20,-50,-30,0,-50,-30,0,-50,30,20,-50,30,0],"n":[-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0]},{"k":"pl","p":[50,-30,20,-50,-30,20,50,-30,0,50,-30,0,-50,-30,20,-50,-30,0],"n":[0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0]},{"k":"pl","p":[50,30,20,10,0,20,50,-30,20,50,-30,20,10,0,20,9.766,-2.15,20,50,-30,20,9.766,-2.15,20,9.076,-4.199,20,9.076,-4.199,20,7.961,-6.052,20,50,-30,20,50,-30,20,7.961,-6.052,20,6.474,-7.622,20,50,-30,20,6.474,-7.622,20,4.684,-8.835,20,-3.701,-9.29,20,-5.612,-8.277,20,-50,-30,20,-50,-30,20,-5.612,-8.277,20,-7.26,-6.877,20,-50,-30,20,-9.941,-1.081,20,-50,30,20,-50,30,20,-9.941,-1.081,20,-9.941,1.081,20,-50,30,20,-9.941,1.081,20,-9.477,3.193,20,4.684,-8.835,20,2.675,-9.635,20,50,-30,20,50,-30,20,2.675,-9.635,20,0.541,-9.985,20,50,-30,20,0.541,-9.985,20,-50,-30,20,-50,-30,20,0.541,-9.985,20,-1.618,-9.868,20,-50,-30,20,-1.618,-9.868,20,-3.701,-9.29,20,-7.26,-6.877,20,-8.569,-5.156,20,-50,-30,20,-50,-30,20,-8.569,-5.156,20,-9.477,-3.193,20,-50,-30,20,-9.477,-3.193,20,-9.941,-1.081,20,-9.477,3.193,20,-8.569,5.156,20,-50,30,20,-50,30,20,-8.569,5.156,20,-7.26,6.877,20,-50,30,20,-7.26,6.877,20,-5.612,8.277,20,2.675,9.635,20,4.684,8.835,20,50,30,20,50,30,20,4.684,8.835,20,6.474,7.622,20,50,30,20,6.474,7.622,20,7.961,6.052,20,-5.612,8.277,20,-3.701,9.29,20,-50,30,20,-50,30,20,-3.701,9.29,20,-1.618,9.868,20,-50,30,20,-1.618,9.868,20,50,30,20,50,30,20,-1.618,9.868,20,0.541,9.985,20,50,30,20,0.541,9.985,20,2.675,9.635,20,7.961,6.052,20,9.076,4.199,20,50,30,20,50,30,20,9.076,4.199,20,9.766,2.15,20,50,30,20,9.766,2.15,20,10,0,20],"n":[0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1]},{"k":"pl","p":[-9.477,3.193,0,-9.941,1.081,0,-50,30,0,-50,30,0,-9.941,1.081,0,-50,-30,0,-50,-30,0,-9.941,1.081,0,-9.941,-1.081,0,-50,-30,0,-9.941,-1.081,0,-9.477,-3.193,0,2.675,-9.635,0,4.684,-8.835,0,50,-30,0,-9.477,-3.193,0,-8.569,-5.156,0,-50,-30,0,-50,-30,0,-8.569,-5.156,0,-7.26,-6.877,0,-50,-30,0,-7.26,-6.877,0,-5.612,-8.277,0,4.684,-8.835,0,6.474,-7.622,0,50,-30,0,50,-30,0,6.474,-7.622,0,7.961,-6.052,0,50,-30,0,7.961,-6.052,0,9.076,-4.199,0,9.076,-4.199,0,9.766,-2.15,0,50,-30,0,50,-30,0,9.766,-2.15,0,10,0,0,50,-30,0,10,0,0,50,30,0,50,30,0,10,0,0,9.766,2.15,0,50,30,0,9.766,2.15,0,9.076,4.199,0,-5.612,-8.277,0,-3.701,-9.29,0,-50,-30,0,-50,-30,0,-3.701,-9.29,0,-1.618,-9.868,0,-50,-30,0,-1.618,-9.868,0,50,-30,0,50,-30,0,-1.618,-9.868,0,0.541,-9.985,0,50,-30,0,0.541,-9.985,0,2.675,-9.635,0,9.076,4.199,0,7.961,6.052,0,50,30,0,50,30,0,7.961,6.052,0,6.474,7.622,0,50,30,0,6.474,7.622,0,4.684,8.835,0,4.684,8.835,0,2.675,9.635,0,50,30,0,50,30,0,2.675,9.635,0,0.541,9.985,0,50,30,0,0.541,9.985,0,-50,30,0,0.541,9.985,0,-1.618,9.868,0,-50,30,0,-50,30,0,-1.618,9.868,0,-3.701,9.29,0,-50,30,0,-3.701,9.29,0,-5.612,8.277,0,-5.612,8.277,0,-7.26,6.877,0,-50,30,0,-50,30,0,-7.26,6.877,0,-8.569,5.156,0,-50,30,0,-8.569,5.156,0,-9.477,3.193,0],"n":[0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1,0,0,-1]},{"k":"cy","p":[10,0,0,10,0,20,9.766,2.15,0,9.766,2.15,0,10,0,20,9.766,2.15,20,9.766,2.15,0,9.766,2.15,20,9.076,4.199,0,9.076,4.199,0,9.766,2.15,20,9.076,4.199,20,9.076,4.199,0,9.076,4.199,20,7.961,6.052,0,7.961,6.052,0,9.076,4.199,20,7.961,6.052,20,7.961,6.052,0,7.961,6.052,20,6.474,7.622,0,6.474,7.622,0,7.961,6.052,20,6.474,7.622,20,6.474,7.622,0,6.474,7.622,20,4.684,8.835,0,4.684,8.835,0,6.474,7.622,20,4.684,8.835,20,4.684,8.835,0,4.684,8.835,20,2.675,9.635,0,2.675,9.635,0,4.684,8.835,20,2.675,9.635,20,2.675,9.635,0,2.675,9.635,20,0.541,9.985,0,0.541,9.985,0,2.675,9.635,20,0.541,9.985,20,0.541,9.985,0,0.541,9.985,20,-1.618,9.868,0,-1.618,9.868,0,0.541,9.985,20,-1.618,9.868,20,-1.618,9.868,0,-1.618,9.868,20,-3.701,9.29,0,-3.701,9.29,0,-1.618,9.868,20,-3.701,9.29,20,-3.701,9.29,0,-3.701,9.29,20,-5.612,8.277,0,-5.612,8.277,0,-3.701,9.29,20,-5.612,8.277,20,-5.612,8.277,0,-5.612,8.277,20,-7.26,6.877,0,-7.26,6.877,0,-5.612,8.277,20,-7.26,6.877,20,-7.26,6.877,0,-7.26,6.877,20,-8.569,5.156,0,-8.569,5.156,0,-7.26,6.877,20,-8.569,5.156,20,-8.569,5.156,0,-8.569,5.156,20,-9.477,3.193,0,-9.477,3.193,0,-8.569,5.156,20,-9.477,3.193,20,-9.477,3.193,0,-9.477,3.193,20,-9.941,1.081,0,-9.941,1.081,0,-9.477,3.193,20,-9.941,1.081,20,-9.941,1.081,0,-9.941,1.081,20,-9.941,-1.081,0,-9.941,-1.081,0,-9.941,1.081,20,-9.941,-1.081,20,-9.941,-1.081,0,-9.941,-1.081,20,-9.477,-3.193,0,-9.477,-3.193,0,-9.941,-1.081,20,-9.477,-3.193,20,-9.477,-3.193,0,-9.477,-3.193,20,-8.569,-5.156,0,-8.569,-5.156,0,-9.477,-3.193,20,-8.569,-5.156,20,-8.569,-5.156,0,-8.569,-5.156,20,-7.26,-6.877,0,-7.26,-6.877,0,-8.569,-5.156,20,-7.26,-6.877,20,-7.26,-6.877,0,-7.26,-6.877,20,-5.612,-8.277,0,-5.612,-8.277,0,-7.26,-6.877,20,-5.612,-8.277,20,-5.612,-8.277,0,-5.612,-8.277,20,-3.701,-9.29,0,-3.701,-9.29,0,-5.612,-8.277,20,-3.701,-9.29,20,-3.701,-9.29,0,-3.701,-9.29,20,-1.618,-9.868,0,-1.618,-9.868,0,-3.701,-9.29,20,-1.618,-9.868,20,-1.618,-9.868,0,-1.618,-9.868,20,0.541,-9.985,0,0.541,-9.985,0,-1.618,-9.868,20,0.541,-9.985,20,0.541,-9.985,0,0.541,-9.985,20,2.675,-9.635,0,2.675,-9.635,0,0.541,-9.985,20,2.675,-9.635,20,2.675,-9.635,0,2.675,-9.635,20,4.684,-8.835,0,4.684,-8.835,0,2.675,-9.635,20,4.684,-8.835,20,4.684,-8.835,0,4.684,-8.835,20,6.474,-7.622,0,6.474,-7.622,0,4.684,-8.835,20,6.474,-7.622,20,6.474,-7.622,0,6.474,-7.622,20,7.961,-6.052,0,7.961,-6.052,0,6.474,-7.622,20,7.961,-6.052,20,7.961,-6.052,0,7.961,-6.052,20,9.076,-4.199,0,9.076,-4.199,0,7.961,-6.052,20,9.076,-4.199,20,9.076,-4.199,0,9.076,-4.199,20,9.766,-2.15,0,9.766,-2.15,0,9.076,-4.199,20,9.766,-2.15,20,9.766,-2.15,0,9.766,-2.15,20,10,0,0,10,0,0,9.766,-2.15,20,10,0,20],"n":[-1,0,0,-1,0,0,-0.977,-0.215,0,-0.977,-0.215,0,-1,0,0,-0.977,-0.215,0,-0.977,-0.215,0,-0.977,-0.215,0,-0.908,-0.42,0,-0.908,-0.42,0,-0.977,-0.215,0,-0.908,-0.42,0,-0.908,-0.42,0,-0.908,-0.42,0,-0.796,-0.605,0,-0.796,-0.605,0,-0.908,-0.42,0,-0.796,-0.605,0,-0.796,-0.605,0,-0.796,-0.605,0,-0.647,-0.762,0,-0.647,-0.762,0,-0.796,-0.605,0,-0.647,-0.762,0,-0.647,-0.762,0,-0.647,-0.762,0,-0.468,-0.884,0,-0.468,-0.884,0,-0.647,-0.762,0,-0.468,-0.884,0,-0.468,-0.884,0,-0.468,-0.884,0,-0.268,-0.964,0,-0.268,-0.964,0,-0.468,-0.884,0,-0.268,-0.964,0,-0.268,-0.964,0,-0.268,-0.964,0,-0.054,-0.999,0,-0.054,-0.999,0,-0.268,-0.964,0,-0.054,-0.999,0,-0.054,-0.999,0,-0.054,-0.999,0,0.162,-0.987,0,0.162,-0.987,0,-0.054,-0.999,0,0.162,-0.987,0,0.162,-0.987,0,0.162,-0.987,0,0.37,-0.929,0,0.37,-0.929,0,0.162,-0.987,0,0.37,-0.929,0,0.37,-0.929,0,0.37,-0.929,0,0.561,-0.828,0,0.561,-0.828,0,0.37,-0.929,0,0.561,-0.828,0,0.561,-0.828,0,0.561,-0.828,0,0.726,-0.688,0,0.726,-0.688,0,0.561,-0.828,0,0.726,-0.688,0,0.726,-0.688,0,0.726,-0.688,0,0.857,-0.516,0,0.857,-0.516,0,0.726,-0.688,0,0.857,-0.516,0,0.857,-0.516,0,0.857,-0.516,0,0.948,-0.319,0,0.948,-0.319,0,0.857,-0.516,0,0.948,-0.319,0,0.948,-0.319,0,0.948,-0.319,0,0.994,-0.108,0,0.994,-0.108,0,0.948,-0.319,0,0.994,-0.108,0,0.994,-0.108,0,0.994,-0.108,0,0.994,0.108,0,0.994,0.108,0,0.994,-0.108,0,0.994,0.108,0,0.994,0.108,0,0.994,0.108,0,0.948,0.319,0,0.948,0.319,0,0.994,0.108,0,0.948,0.319,0,0.948,0.319,0,0.948,0.319,0,0.857,0.516,0,0.857,0.516,0,0.948,0.319,0,0.857,0.516,0,0.857,0.516,0,0.857,0.516,0,0.726,0.688,0,0.726,0.688,0,0.857,0.516,0,0.726,0.688,0,0.726,0.688,0,0.726,0.688,0,0.561,0.828,0,0.561,0.828,0,0.726,0.688,0,0.561,0.828,0,0.561,0.828,0,0.561,0.828,0,0.37,0.929,0,0.37,0.929,0,0.561,0.828,0,0.37,0.929,0,0.37,0.929,0,0.37,0.929,0,0.162,0.987,0,0.162,0.987,0,0.37,0.929,0,0.162,0.987,0,0.162,0.987,0,0.162,0.987,0,-0.054,0.999,0,-0.054,0.999,0,0.162,0.987,0,-0.054,0.999,0,-0.054,0.999,0,-0.054,0.999,0,-0.268,0.964,0,-0.268,0.964,0,-0.054,0.999,0,-0.268,0.964,0,-0.268,0.964,0,-0.268,0.964,0,-0.468,0.884,0,-0.468,0.884,0,-0.268,0.964,0,-0.468,0.884,0,-0.468,0.884,0,-0.468,0.884,0,-0.647,0.762,0,-0.647,0.762,0,-0.468,0.884,0,-0.647,0.762,0,-0.647,0.762,0,-0.647,0.762,0,-0.796,0.605,0,-0.796,0.605,0,-0.647,0.762,0,-0.796,0.605,0,-0.796,0.605,0,-0.796,0.605,0,-0.908,0.42,0,-0.908,0.42,0,-0.796,0.605,0,-0.908,0.42,0,-0.908,0.42,0,-0.908,0.42,0,-0.977,0.215,0,-0.977,0.215,0,-0.908,0.42,0,-0.977,0.215,0,-0.977,0.215,0,-0.977,0.215,0,-1,0,0,-1,0,0,-0.977,0.215,0,-1,0,0]}],"edges":[[50,30,20,50,30,0],[-50,30,20,-50,30,0],[-50,-30,20,-50,-30,0],[50,-30,20,50,-30,0],[-50,-30,20,50,-30,20],[-50,30,20,-50,-30,20],[50,30,20,-50,30,20],[50,-30,20,50,30,20],[-50,-30,0,50,-30,0],[-50,30,0,-50,-30,0],[50,30,0,-50,30,0],[50,-30,0,50,30,0],[10,0,0,9.659,2.588,0,8.66,5,0,7.071,7.071,0,5,8.66,0,2.588,9.659,0,0,10,0,-2.588,9.659,0,-5,8.66,0,-7.071,7.071,0,-8.66,5,0,-9.659,2.588,0,-10,0,0,-9.659,-2.588,0,-8.66,-5,0,-7.071,-7.071,0,-5,-8.66,0,-2.588,-9.659,0,0,-10,0,2.588,-9.659,0,5,-8.66,0,7.071,-7.071,0,8.66,-5,0,9.659,-2.588,0,10,0,0],[10,0,20,9.659,2.588,20,8.66,5,20,7.071,7.071,20,5,8.66,20,2.588,9.659,20,0,10,20,-2.588,9.659,20,-5,8.66,20,-7.071,7.071,20,-8.66,5,20,-9.659,2.588,20,-10,0,20,-9.659,-2.588,20,-8.66,-5,20,-7.071,-7.071,20,-5,-8.66,20,-2.588,-9.659,20,0,-10,20,2.588,-9.659,20,5,-8.66,20,7.071,-7.071,20,8.66,-5,20,9.659,-2.588,20,10,0,20]]}};
/* ======================================================================
   Visor 3D con la navegación de SolidWorks (tema 1.6 del manual)
   Rueda presionada y arrastrar: girar · Ctrl + rueda presionada: desplazar
   Rueda hacia el usuario: acercar · F: ajustar · barra espaciadora: Orientación de vista
   Con touchpad: arrastrar con el botón izquierdo gira y Mayús + arrastrar desplaza.
   Coordenadas en mm, Y hacia arriba, igual que una pieza de SolidWorks.
   ====================================================================== */
const VIEWS={front:{n:'Frontal',k:'Ctrl+1',d:[0,0,1],u:[0,1,0]},back:{n:'Posterior',k:'Ctrl+2',d:[0,0,-1],u:[0,1,0]},left:{n:'Izquierda',k:'Ctrl+3',d:[-1,0,0],u:[0,1,0]},right:{n:'Derecha',k:'Ctrl+4',d:[1,0,0],u:[0,1,0]},
  top:{n:'Superior',k:'Ctrl+5',d:[0,1,0],u:[0,0,-1]},bottom:{n:'Inferior',k:'Ctrl+6',d:[0,-1,0],u:[0,0,1]},iso:{n:'Isométrica',k:'Ctrl+7',d:[1,1,1],u:[0,1,0]}};
const VKEY=['front','back','left','right','top','bottom','iso'];
const STYLES={sca:'Sombreado con aristas',sha:'Sombreado',hlv:'Líneas ocultas visibles',hlr:'Sin líneas ocultas',wire:'Estructura alámbrica'};
const PLANES={alz:{n:'Alzado',ax:2},pla:{n:'Planta',ax:1},lat:{n:'Vista lateral',ax:0}};
let VISORS=[];

/* ---- geometría: formato común para piezas exportadas y piezas generadas ----
   pieza = {faces:[{p:Float32Array (x,y,z por vértice, 3 por triángulo), n:Float32Array, k:'pl'|'cy'|...}], edges:[Float32Array polilínea]} */
function partFromMesh(j){return{faces:j.faces.map(f=>({p:new Float32Array(f.p),n:new Float32Array(f.n),k:f.k})),edges:j.edges.map(e=>new Float32Array(e)),box:j.box}}
// prisma extruido en Z (de z0 a z1) a partir de un contorno y agujeros; contorno y agujeros: [[x,y],...] o {c:[x,y],r}
function prism(outer,holes,z0,z1){
  const T=THREE,ring=s=>s.c?Array.from({length:64},(_,i)=>{const a=i/64*Math.PI*2;return[s.c[0]+s.r*Math.cos(a),s.c[1]+s.r*Math.sin(a)]}):s;
  const O=ring(outer),H=holes.map(ring),sh=new T.Shape(O.map(p=>new T.Vector2(...p)));
  H.forEach(h=>sh.holes.push(new T.Path(h.map(p=>new T.Vector2(...p)))));
  const g=new T.ShapeGeometry(sh),pa=g.attributes.position.array,ix=g.index.array,faces=[],edges=[];
  const cap=(z,flip)=>{const p=[],n=[];for(let i=0;i<ix.length;i+=3){const t=flip?[ix[i],ix[i+2],ix[i+1]]:[ix[i],ix[i+1],ix[i+2]];t.forEach(k=>{p.push(pa[k*3],pa[k*3+1],z);n.push(0,0,flip?-1:1)})}faces.push({p:new Float32Array(p),n:new Float32Array(n),k:'pl'})};
  cap(z1,false);cap(z0,true);
  const side=(pts,closed,inward,curved)=>{const m=pts.length;
    if(curved){const p=[],n=[];for(let i=0;i<m;i++){const a=pts[i],b=pts[(i+1)%m];const na=norm2(a,inward,pts,i),nb=norm2(b,inward,pts,(i+1)%m);
        p.push(a[0],a[1],z0,b[0],b[1],z0,b[0],b[1],z1,a[0],a[1],z0,b[0],b[1],z1,a[0],a[1],z1);n.push(...na,0,...nb,0,...nb,0,...na,0,...nb,0,...na,0)}
      faces.push({p:new Float32Array(p),n:new Float32Array(n),k:'cy'});return}
    for(let i=0;i<m;i++){const a=pts[i],b=pts[(i+1)%m];let nx=b[1]-a[1],ny=-(b[0]-a[0]);const L=Math.hypot(nx,ny);nx/=L;ny/=L;if(inward){nx=-nx;ny=-ny}
      faces.push({p:new Float32Array([a[0],a[1],z0,b[0],b[1],z0,b[0],b[1],z1,a[0],a[1],z0,b[0],b[1],z1,a[0],a[1],z1]),n:new Float32Array(Array(6).fill([nx,ny,0]).flat()),k:'pl'});
      edges.push(new Float32Array([a[0],a[1],z0,a[0],a[1],z1]))}};
  const ccw=pts=>pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+(p[0]*q[1]-q[0]*p[1])},0)>0;
  const norm2=(a,inward,pts,i)=>{const c=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);let nx=a[0]-c[0],ny=a[1]-c[1];const L=Math.hypot(nx,ny);return inward?[-nx/L,-ny/L]:[nx/L,ny/L]};
  const Oc=ccw(O)?O:[...O].reverse();side(Oc,true,false,!!outer.c);
  H.forEach((h,i)=>side(ccw(h)?h:[...h].reverse(),true,true,!!holes[i].c));
  [O,...H].forEach(r=>[z0,z1].forEach(z=>edges.push(new Float32Array([...r,r[0]].flatMap(p=>[p[0],p[1],z])))));
  g.dispose();
  const xs=O.map(p=>p[0]),ys=O.map(p=>p[1]);
  return{faces,edges,box:[Math.min(...xs),Math.min(...ys),z0,Math.max(...xs),Math.max(...ys),z1]};
}

class WebGLUnavailable extends Error{}

class Visor{
  constructor(gv,opt={}){
    const T=THREE;this.T=T;this.gv=gv;this.opt=opt;this.units=opt.units||'MMGS';this.style='sca';this.st={};
    try{this.ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}
    catch(cause){throw new WebGLUnavailable('El navegador no pudo iniciar WebGL.',{cause})}
    this.ren.setPixelRatio(Math.min(2,devicePixelRatio));
    gv.prepend(this.ren.domElement);gv.tabIndex=0;gv.setAttribute('role','group');gv.setAttribute('aria-label','Área gráfica 3D');
    this.sc=new T.Scene();this.cam=new T.OrthographicCamera(-1,1,1,-1,-1e5,1e5);
    this.sc.add(new T.HemisphereLight(0xffffff,0x8a96a6,1.15));this.key=new T.DirectionalLight(0xffffff,1.6);this.sc.add(this.key);this.sc.add(this.key.target);
    this.root=new T.Group();this.sc.add(this.root);this.aux=new T.Group();this.sc.add(this.aux);
    this.target=new T.Vector3();this.q=new T.Quaternion();this.half=60;this.dirty=true;
    this.mat={face:new T.MeshPhongMaterial({color:0xb8c2cd,specular:0x333333,shininess:40,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,side:T.DoubleSide}),
      sel:new T.MeshPhongMaterial({color:0x3d8ee8,specular:0x222222,shininess:30,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,side:T.DoubleSide}),
      white:new T.MeshBasicMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,side:T.DoubleSide}),
      edge:new T.LineBasicMaterial({color:0x111111}),hid:new T.LineDashedMaterial({color:0x7d8794,dashSize:2.2,gapSize:1.6,depthFunc:T.GreaterDepth,depthWrite:false})};
    this.lab=document.createElement('div');this.lab.className='vlab';gv.append(this.lab);this.labels={};
    this.tri=document.createElement('canvas');this.tri.className='triad';this.tri.width=148;this.tri.height=148;gv.append(this.tri);
    this.parts=[];this.sel=null;this.planes={};
    this.bind();this.ro=new ResizeObserver(()=>{this.resize();this.draw()});this.ro.observe(gv);
    this.q.setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(...VIEWS.iso.d).normalize(),new T.Vector3(),new T.Vector3(...VIEWS.iso.u)));
    VISORS.push(this);this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  }
  dispose(){if(this.dead)return;this.dead=true;window.removeEventListener('blur',this.stopDrag);this.ro.disconnect();this.ren.dispose();this.ren.forceContextLoss();this.parts.forEach(p=>p.obj.traverse(o=>o.geometry&&o.geometry.dispose()))}
  resize(){const r=this.gv.getBoundingClientRect();if(!r.width)return;this.W=r.width;this.H=r.height;this.ren.setSize(r.width,r.height,false);if(!this.touched&&!this.tw){const p=this.fitParams(this.q);this.target.copy(p.t);this.half=p.h}this.dirty=true}
  /* ---- contenido ---- */
  clear(){this.parts.forEach(p=>this.root.remove(p.obj));this.parts=[];this.sel=null;this.dirty=true}
  add(part,o={}){
    const T=this.T,g=new T.Group();g.userData.part=part;
    part.faces.forEach((f,i)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(f.p,3));geo.setAttribute('normal',new T.BufferAttribute(f.n,3));
      const m=new T.Mesh(geo,o.mat||this.mat.face);m.userData={fi:i,k:f.k,n:f.k==='pl'?new T.Vector3(f.n[0],f.n[1],f.n[2]):null,part:o.name};g.add(m)});
    const seg=[];part.edges.forEach(e=>{for(let i=0;i+5<e.length;i+=3)seg.push(e[i],e[i+1],e[i+2],e[i+3],e[i+4],e[i+5])});
    const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(seg,3));
    const el=new T.LineSegments(eg,this.mat.edge);el.userData.edge=1;g.add(el);
    const hl=new T.LineSegments(eg,this.mat.hid);hl.computeLineDistances();hl.userData.hid=1;g.add(hl);
    if(o.m)g.matrix.fromArray(o.m),g.matrixAutoUpdate=false;
    this.root.add(g);const P={obj:g,part,name:o.name};this.parts.push(P);this.applyStyle();this.dirty=true;return P;
  }
  replace(P,part){const o={name:P.name};const m=P.obj.matrixAutoUpdate?null:P.obj.matrix.toArray();this.root.remove(P.obj);P.obj.traverse(x=>x.geometry&&x.geometry.dispose());this.parts.splice(this.parts.indexOf(P),1);
    if(m)o.m=m;const N=this.add(part,o);Object.assign(P,N);this.parts.splice(this.parts.indexOf(N),1,P);if(this.sel)this.select(null);return P}
  box(withAux){const b=new this.T.Box3();this.root.updateMatrixWorld(true);this.root.traverse(o=>{if(o.isMesh)b.expandByObject(o)});if(withAux&&this.st.planes){this.aux.updateMatrixWorld(true);Object.values(this.planes).forEach(p=>b.expandByObject(p))}return b}
  applyStyle(){const s=this.style;
    this.root.traverse(o=>{if(o.isMesh){o.visible=s!=='wire';o.material=s==='hlv'||s==='hlr'?this.mat.white:(o===this.sel?this.mat.sel:this.mat.face)}
      else if(o.userData.edge)o.visible=s!=='sha';else if(o.userData.hid)o.visible=s==='hlv'||s==='wire';});
    this.mat.hid.depthFunc=s==='wire'?this.T.AlwaysDepth:this.T.GreaterDepth;this.mat.hid.color.set(s==='wire'?0x111111:0x7d8794);this.mat.hid.needsUpdate=true;
    this.dirty=true}
  setStyle(s){this.style=s;this.applyStyle();this.emit('style',s)}
  /* ---- planos y origen (tema 1.4) ---- */
  showPlanes(on,size){const T=this.T;Object.values(this.planes).forEach(p=>this.aux.remove(p));this.planes={};this.st.planes=on;
    if(on){const s=size||this.planeSize();
      for(const[k,P]of Object.entries(PLANES)){const g=new T.Group();
        const geo=new T.PlaneGeometry(2*s,2*s),m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x9ec7ea,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}));g.add(m);
        const e=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0x5b86b0}));g.add(e);
        if(P.ax===1)g.rotation.x=-Math.PI/2;if(P.ax===0)g.rotation.y=Math.PI/2;
        g.userData.plane=k;this.aux.add(g);this.planes[k]=g;
        const c=P.ax===2?[-s,s,0]:P.ax===1?[-s,0,-s]:[0,s,s];this.label('pl'+k,c,P.n,'pl')}}
    else Object.keys(PLANES).forEach(k=>this.unlabel('pl'+k));
    this.dirty=true;this.emit('planes',on)}
  planeSize(){const b=this.box();if(b.isEmpty())return 50;const v=Math.max(...['x','y','z'].flatMap(a=>[Math.abs(b.min[a]),Math.abs(b.max[a])]));return Math.max(20,Math.ceil(v*1.15/5)*5)}
  showOrigin(on){const T=this.T;if(this.org)this.aux.remove(this.org);this.org=null;this.st.origin=on;
    if(on){const L=Math.max(8,this.planeSize()*.22),g=new T.Group(),m=new T.LineBasicMaterial({color:0x2f63b0,depthTest:false});
      [[L,0,0],[0,L,0],[0,0,L]].forEach(v=>{const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(...v)]);const l=new T.Line(geo,m);l.renderOrder=5;g.add(l)});
      const d=new T.Mesh(new T.SphereGeometry(L*.08,12,8),new T.MeshBasicMaterial({color:0x2f63b0,depthTest:false}));d.renderOrder=5;g.add(d);this.org=g;this.aux.add(g)}
    this.dirty=true}
  /* ---- etiquetas HTML ancladas a puntos 3D (cotas, nombres de planos) ---- */
  label(id,p,html,cls=''){let e=this.labels[id];if(!e){e={el:document.createElement('span')};this.lab.append(e.el);this.labels[id]=e}
    e.p=new this.T.Vector3(...p);e.el.className=cls;e.el.innerHTML=html;e.el.dataset.lab=id;this.dirty=true;return e.el}
  unlabel(id){const e=this.labels[id];if(e){e.el.remove();delete this.labels[id]}}
  /* ---- cámara ---- */
  aspect(){return(this.W||1)/(this.H||1)}
  place(){const c=this.cam,a=this.aspect();c.left=-this.half*a;c.right=this.half*a;c.top=this.half;c.bottom=-this.half;
    c.quaternion.copy(this.q);c.position.copy(new this.T.Vector3(0,0,1).applyQuaternion(this.q).multiplyScalar(5000).add(this.target));c.updateProjectionMatrix();c.updateMatrixWorld();
    this.key.position.copy(c.position).add(new this.T.Vector3(.4,.6,0).applyQuaternion(this.q).multiplyScalar(3000));this.key.target.position.copy(this.target)}
  axes(){const T=this.T;return{r:new T.Vector3(1,0,0).applyQuaternion(this.q),u:new T.Vector3(0,1,0).applyQuaternion(this.q),f:new T.Vector3(0,0,1).applyQuaternion(this.q)}}
  fitParams(q){const T=this.T,b=this.box(true);if(b.isEmpty())return{t:new T.Vector3(),h:60};
    const r=new T.Vector3(1,0,0).applyQuaternion(q),u=new T.Vector3(0,1,0).applyQuaternion(q);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(let i=0;i<8;i++){const p=new T.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z);const x=p.dot(r),y=p.dot(u);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const c=b.getCenter(new T.Vector3()),f=new T.Vector3().crossVectors(r,u);const cz=c.dot(f);
    const t=r.clone().multiplyScalar((x0+x1)/2).add(u.clone().multiplyScalar((y0+y1)/2)).add(f.multiplyScalar(cz));
    return{t,h:Math.max((y1-y0)/2,(x1-x0)/2/this.aspect())*1.32}}
  fit(anim=true){const p=this.fitParams(this.q);this.anim(this.q.clone(),p.t,p.h,anim?260:0);this.st.fit=(this.st.fit||0)+1;this.emit('fit')}
  orient(d,u,name){const T=this.T,dv=new T.Vector3(...d).normalize(),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(dv,new T.Vector3(),new T.Vector3(...u)));
    const p=this.fitParams(q);this.anim(q,p.t,p.h,380,name)}
  view(k,ms){const v=VIEWS[k];if(ms===0){const T=this.T;this.q.setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(...v.d).normalize(),new T.Vector3(),new T.Vector3(...v.u)));const p=this.fitParams(this.q);this.target.copy(p.t);this.half=p.h;this.st.view=k;this.dirty=true;return}this.touched=true;this.orient(v.d,v.u,k)}
  normalTo(){const s=this.sel;if(!s||!s.userData.n){this.emit('msg','Normal a: selecciona primero una cara plana.');return false}
    const n=s.userData.n.clone().transformDirection(s.parent.matrixWorld);let u=[0,1,0];if(Math.abs(n.y)>.9)u=n.y>0?[0,0,-1]:[0,0,1];
    this.orient([n.x,n.y,n.z],u,'normal');this.st.normal=(this.st.normal||0)+1;return true}
  anim(q,t,h,ms,name){const q0=this.q.clone(),t0=this.target.clone(),h0=this.half,T0=performance.now();
    this.tw=k=>{const e=k<1?1-Math.pow(1-k,3):1;this.q.slerpQuaternions(q0,q,e);this.target.lerpVectors(t0,t,e);this.half=h0+(h-h0)*e;this.dirty=true;if(k>=1){this.tw=null;if(name)this.st.view=name,this.emit('view',name)}};
    if(!ms){this.tw(1)}else this.tw.T0=T0,this.tw.ms=ms}
  curView(){const f=this.axes().f;for(const k of VKEY){const d=new this.T.Vector3(...VIEWS[k].d).normalize();if(f.dot(d)>.9995)return k}return null}
  rotate(ax,ang){this.touched=true;const T=this.T,a=this.axes(),v=ax==='x'?a.u:a.r;this.q.premultiply(new T.Quaternion().setFromAxisAngle(v,ang));this.st.view=null;this.dirty=true}
  pan(dx,dy){this.touched=true;const a=this.axes(),s=2*this.half/this.H;this.target.add(a.r.multiplyScalar(-dx*s)).add(a.u.multiplyScalar(dy*s));this.dirty=true}
  zoom(f,cx,cy){this.touched=true;const a=this.axes(),nx=cx==null?0:(cx/this.W*2-1),ny=cy==null?0:-(cy/this.H*2-1);
    const p=this.target.clone().add(a.r.clone().multiplyScalar(nx*this.half*this.aspect())).add(a.u.clone().multiplyScalar(ny*this.half));
    this.half=Math.min(5e4,Math.max(.5,this.half*f));const p2=this.target.clone().add(a.r.multiplyScalar(nx*this.half*this.aspect())).add(a.u.multiplyScalar(ny*this.half));
    this.target.add(p.sub(p2));this.dirty=true;this.st.zoomed=1}
  /* ---- selección ---- */
  pick(cx,cy){const T=this.T,rc=new T.Raycaster();this.place();rc.setFromCamera(new T.Vector2(cx/this.W*2-1,-(cy/this.H*2-1)),this.cam);
    const hits=rc.intersectObjects(this.root.children,true).filter(h=>h.object.isMesh&&h.object.visible!==false||this.style==='wire'&&h.object.isMesh);return hits[0]||null}
  select(m){if(this.sel&&this.style!=='hlv'&&this.style!=='hlr')this.sel.material=this.mat.face;this.sel=m;if(m&&this.style!=='hlv'&&this.style!=='hlr')m.material=this.mat.sel;this.dirty=true;this.emit('select',m)}
  /* ---- eventos ---- */
  emit(t,v){if(this.opt.on)this.opt.on(t,v,this)}
  bind(){const gv=this.gv;let drag=null;
    const overControl=target=>target.closest('.hud,.dd,.mod,.cfm,.dim,.swdlg,.mbox,.dlg,button,input,select,textarea,[contenteditable]');
    gv.addEventListener('contextmenu',e=>{if(!overControl(e.target))e.preventDefault()});
    gv.addEventListener('pointerdown',e=>{if(overControl(e.target)||drag)return;gv.focus({preventScroll:true});
      const mid=e.button===1,left=e.button===0;if(!mid&&!left)return;e.preventDefault();
      drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,mode:(e.ctrlKey&&mid)||(e.shiftKey&&left)?'pan':'rot',mid,moved:false,id:e.pointerId};gv.setPointerCapture(e.pointerId)});
    gv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
      if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<4)return;drag.moved=true;
      if(drag.mode==='pan'){this.pan(dx,dy);this.st.panned=1;this.emit('pan',drag.mid)}else{this.rotate('x',-dx*.009);this.rotate('y',-dy*.009);this.st.rotated=1;if(drag.mid)this.st.rotMid=1;this.emit('rotate',drag.mid)}});
    const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;
      if(!d.moved&&!d.mid){const r=gv.getBoundingClientRect(),h=this.pick(e.clientX-r.left,e.clientY-r.top);this.select(h?h.object:null);this.emit('tap',h)}};
    gv.addEventListener('pointerup',up);this.stopDrag=e=>{if(e.type==='blur'||drag?.id===e.pointerId)drag=null};
    gv.addEventListener('pointercancel',this.stopDrag);gv.addEventListener('lostpointercapture',this.stopDrag);
    window.addEventListener('blur',this.stopDrag);
    gv.addEventListener('dblclick',e=>{if(overControl(e.target))return;const r=gv.getBoundingClientRect(),h=this.pick(e.clientX-r.left,e.clientY-r.top);this.emit('dbl',h)});
    gv.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey||overControl(e.target))return;e.preventDefault();const r=gv.getBoundingClientRect();this.zoom(e.deltaY>0?.88:1/.88,e.clientX-r.left,e.clientY-r.top);this.emit('zoom')},{passive:false});
  }
  key_(e){// teclas de SolidWorks con el área gráfica enfocada
    const k=e.key,c=e.ctrlKey||e.metaKey;
    if(e.altKey)return false;
    if(c&&k>='1'&&k<='8'){e.preventDefault();if(k==='8')this.normalTo();else this.view(VKEY[+k-1]);return true}
    if(!c&&!e.altKey&&(k==='f'||k==='F')){e.preventDefault();this.fit();return true}
    if(k==='z'&&!c){this.zoom(1/.85);return true}if(k==='Z'&&!c){this.zoom(.85);return true}
    if(k.startsWith('Arrow')){e.preventDefault();const a=(e.shiftKey?90:15)*Math.PI/180,s=k==='ArrowLeft'||k==='ArrowUp'?1:-1;
      if(c){this.pan(k==='ArrowLeft'?-30:k==='ArrowRight'?30:0,k==='ArrowUp'?-30:k==='ArrowDown'?30:0)}else this.rotate(k==='ArrowLeft'||k==='ArrowRight'?'x':'y',s*a);this.st.rotated=1;this.emit('rotate',false);return true}
    return false}
  /* ---- dibujo ---- */
  loop(now){if(this.dead)return;if(this.tw){const k=Math.min(1,(now-this.tw.T0)/this.tw.ms);this.tw(k)}if(this.dirty&&this.W){this.draw()}requestAnimationFrame(this.loop)}
  draw(){if(!this.W)return;this.dirty=false;this.place();this.ren.render(this.sc,this.cam);
    const v=new this.T.Vector3();for(const id in this.labels){const e=this.labels[id];v.copy(e.p).project(this.cam);e.el.style.left=((v.x+1)/2*this.W)+'px';e.el.style.top=((1-v.y)/2*this.H)+'px'}
    this.triad();
    // ¿la pieza quedó fuera de la pantalla o diminuta? (tema 1.9: «Perdí de vista la pieza»)
    const b=this.box();if(!b.isEmpty()){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<8;i++){v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(this.cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
      const out=x1<-1||x0>1||y1<-1||y0>1,tiny=(x1-x0)<.06&&(y1-y0)<.06,huge=(x1-x0)>14;const lost=out||tiny||huge;if(lost&&!this.st.lost){this.st.lost=1;this.emit('lost')}if(!lost&&this.st.lost===1&&this.st.fitAfter!==true){}this.lostNow=lost}
    const cv=this.curView();if(cv!==this.lastCv){this.lastCv=cv;this.emit('cv',cv)}
    if(this.opt.after)this.opt.after(this)}
  triad(){const c=this.tri.getContext('2d'),S=148,O=S/2,a=this.axes();c.clearRect(0,0,S,S);
    const ax=[['X','#d32f2f',[1,0,0]],['Y','#2e9a3a',[0,1,0]],['Z','#2155c4',[0,0,1]]].map(([n,col,d])=>{const v=new this.T.Vector3(...d);return{n,col,x:v.dot(a.r),y:v.dot(a.u),z:v.dot(a.f)}}).sort((p,q)=>p.z-q.z);
    c.lineWidth=5;c.lineCap='round';c.font='700 22px Montserrat';c.textAlign='center';c.textBaseline='middle';
    ax.forEach(p=>{const L=46;c.strokeStyle=p.col;c.beginPath();c.moveTo(O,O);c.lineTo(O+p.x*L,O-p.y*L);c.stroke();c.fillStyle=p.col;c.fillText(p.n,O+p.x*(L+14),O-p.y*(L+14))})}
}

/* ======================================================================
   Ventana de SolidWorks simplificada, compartida por todas las lecciones:
   título del documento, árbol de diseño, área gráfica con la barra de
   herramientas de vista directa y barra de estado con el menú de unidades.
   ====================================================================== */
const FICON={RefPlane:'plane',OriginProfileFeature:'origin',Extrusion:'ext',ICE:'cut',HoleWzd:'cut',ProfileFeature:'sk',Reference:'part',MateGroup:'asm',Material:'mat',Sensor:'sens',Notes:'note',History:'hist'};
const treeOptions=name=>`<button type="button" class="tree-options" data-tree-options aria-label="Opciones de ${esc(name)}" title="Opciones">⋯</button>`;
const treeToggle=(attr,open,name)=>`<button type="button" class="tw" ${attr} aria-expanded="${!!open}" aria-label="${open?'Contraer':'Expandir'} ${esc(name)}">${open?'▾':'▸'}</button>`;
function placeTreeMenu(menu,anchor,event){
  menu.style.position='fixed';document.body.append(menu);
  const r=anchor.getBoundingClientRect(),x=event?.clientX??r.left,y=event?.clientY??r.bottom;
  menu.style.left=Math.max(4,Math.min(x,innerWidth-menu.offsetWidth-4))+'px';
  menu.style.top=Math.max(4,Math.min(y,innerHeight-menu.offsetHeight-4))+'px';
  menu.querySelector('button')?.focus({preventScroll:true});
}
// árbol de diseño: nodos {n, t (tipo de operación o icono), k:[hijos], id, open, mut, rb (requiere reconstruir), sel}
function treeHTML(nodes){return`<ul class="ft">${nodes.map(nd=>`<li${nd.dis?' class="dis"':''}><div data-node="${esc(nd.id||nd.n)}" class="${nd.sel?'sel':''}" title="${esc(nd.tip||'')}"><span class="tw">${nd.k&&nd.k.length?(nd.open?'▾':'▸'):''}</span><span class="ic">${IC[FICON[nd.t]||nd.t]||''}</span><span class="${nd.mut?'mut':''}">${esc(nd.n)}</span>${nd.rb?`<span class="rb" title="Se requiere reconstruir">${IC.reb}</span>`:''}</div>${nd.k&&nd.k.length&&nd.open?treeHTML(nd.k).replace('<ul class="ft">','<ul>'):''}</li>`).join('')}</ul>`}
const stdTree=(doc,feats,o={})=>[{n:doc+' (Predeterminado<Predeterminado>)',t:o.asm?'asm':'part',id:'_doc'},{n:'Historial',t:'History',mut:1},{n:'Sensores',t:'Sensor',mut:1},{n:'Anotaciones',t:'Notes',mut:1},
  ...(o.asm?[]:[{n:o.mat||'Material <sin especificar>',t:'Material',mut:1}]),{n:'Alzado',t:'RefPlane',id:'alz'},{n:'Planta',t:'RefPlane',id:'pla'},{n:'Vista lateral',t:'RefPlane',id:'lat'},{n:'Origen',t:'OriginProfileFeature',id:'org'},...feats];

function swWin(o){
  return`<div class="sw" id="swwin"><div class="tit"><span class="lg">SW</span><span class="doc" id="docname">${esc(o.doc)}</span>${o.title||''}</div>
  <div class="body">${o.fm!==false?`<div class="fm" role="region" aria-label="Árbol de diseño y administrador de propiedades" tabindex="0"><div class="ftabs"><span class="cur" title="Árbol de diseño (FeatureManager)">${IC.fmtab}</span><span title="Administrador de propiedades (PropertyManager)">${IC.pmtab}</span><span title="ConfigurationManager">${IC.cfgtab}</span></div><div id="fmc"></div></div>`:''}
  <div class="gv" id="gv">${o.hud!==false?`<div class="hud" role="toolbar" aria-label="Barra de herramientas de vista directa">
    <button data-hud="fit" title="Zoom para ajustar (F)" aria-label="Zoom para ajustar">${IC.fit}</button><span class="sep"></span>
    ${o.zoom?'<button data-hud="in" title="Acercar" aria-label="Acercar">+</button><button data-hud="out" title="Alejar" aria-label="Alejar">−</button><span class="sep"></span>':''}
    <button data-hud="ori" title="Orientación de vista (barra espaciadora)" aria-label="Orientación de vista" aria-controls="dd-ori" aria-expanded="false">${IC.ori}</button>
    <button data-hud="sty" title="Estilo de visualización" aria-label="Estilo de visualización" aria-controls="dd-sty" aria-expanded="false">${IC.sty}</button>
    <button data-hud="hid" title="Ocultar/mostrar elementos" aria-label="Ocultar o mostrar elementos" aria-controls="dd-hid" aria-expanded="false">${IC.eye}</button></div>
    <div class="dd" id="dd-ori" hidden><h4>Orientación de vista</h4><div class="cube">
      <span class="e"></span><button data-v="top">Superior<br><kbd>Ctrl 5</kbd></button><span class="e"></span>
      <button data-v="left">Izquierda<br><kbd>Ctrl 3</kbd></button><button data-v="front">Frontal<br><kbd>Ctrl 1</kbd></button><button data-v="right">Derecha<br><kbd>Ctrl 4</kbd></button>
      <button data-v="back">Posterior<br><kbd>Ctrl 2</kbd></button><button data-v="bottom">Inferior<br><kbd>Ctrl 6</kbd></button><button data-v="iso">Isométrica<br><kbd>Ctrl 7</kbd></button></div>
      <button data-v="normal">Normal a <kbd>Ctrl 8</kbd></button></div>
    <div class="dd" id="dd-sty" hidden>${Object.entries(STYLES).map(([k,n])=>`<button data-sty="${k}">${n}</button>`).join('')}</div>
    <div class="dd" id="dd-hid" hidden><button data-hid="planes">Planos <span class="small" data-hst="planes"></span></button><button data-hid="origin">Origen <span class="small" data-hst="origin"></span></button></div>`:''}
    ${o.cfm?'<div class="cfm"><button class="ok" data-cfm="ok" title="Aceptar">✔</button><button class="no" data-cfm="no" title="Cancelar">✖</button></div>':''}
    <p class="hint">${o.hint||'Girar: rueda presionada (o arrastrar) · Desplazar: Ctrl + rueda presionada (o Mayús + arrastrar) · Zoom: girar la rueda · F: ajustar'}</p></div></div>
  <div class="stb"><span class="msg" id="stmsg" role="status">${esc(o.msg||'Editando Pieza')}</span>${o.units!==false?`<button class="un" id="unbtn" title="Sistema de unidades del documento" aria-controls="dd-un" aria-expanded="false">MMGS ▾</button>
    <div class="dd" id="dd-un" hidden>${Object.entries(UNITS).map(([k,u])=>`<button data-un="${k}">${u.n}</button>`).join('')}</div>`:''}</div></div>`;
}
// conecta la ventana con un Visor y devuelve el visor
function mountWin(o={}){
  const gv=$('#gv'),V=new Visor(gv,{on:(t,v,vis)=>{if(t==='msg')stmsg(v);if(o.on)o.on(t,v,vis)},after:o.after});
  const win=gv.closest('.sw'),dds=()=>win.querySelectorAll('.dd');
  const controller=d=>win.querySelector(`[aria-controls="${d.id}"]`);
  const closeAll=(except,restore=false)=>dds().forEach(d=>{if(d===except||d.hidden)return;const button=controller(d);const hadFocus=d.contains(document.activeElement);d.hidden=true;button?.setAttribute('aria-expanded','false');if(hadFocus&&restore)(button||gv).focus({preventScroll:true})});
  const setPressed=(button,active)=>{button.classList.toggle('cur',active);button.setAttribute('aria-pressed',String(active))};
  const markChoice=(d,key,value)=>d.querySelectorAll(`button[data-${key}]`).forEach(b=>setPressed(b,b.dataset[key]===value));
  const refreshHid=()=>gv.querySelectorAll('[data-hid]').forEach(b=>{
    const visible=!!V.st[b.dataset.hid];
    setPressed(b,visible);
    b.querySelector('[data-hst]').textContent=visible?'· visible':'· oculto';
  });
  const toggle=id=>{
    const d=$('#dd-'+id),opening=d.hidden;
    closeAll();
    if(!opening)return;
    d.hidden=false;controller(d)?.setAttribute('aria-expanded','true');
    if(id==='hid')refreshHid();
    if(id==='ori')markChoice(d,'v',V.st.view);
    if(id==='sty')markChoice(d,'sty',V.style);
    if(id==='un')markChoice(d,'un',V.units);
    d.querySelector('button').focus({preventScroll:true});
  };
  V.toggleOri=()=>toggle('ori');
  win.addEventListener('keydown',e=>{if(e.key==='Escape'&&[...dds()].some(d=>!d.hidden)){e.preventDefault();closeAll(null,true)}});
  win.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(!e.target.closest('.dd'))closeAll();return}
    if(b.dataset.hud){const k=b.dataset.hud;if(k==='fit'){V.fit();closeAll()}else if(k==='in'||k==='out'){V.zoom(k==='in'?.7:1/.7);V.emit('zoom');closeAll()}else toggle(k);return}
    if(b.dataset.v){closeAll(null,true);if(b.dataset.v==='normal')V.normalTo();else V.view(b.dataset.v);return}
    if(b.dataset.sty){closeAll(null,true);V.setStyle(b.dataset.sty);stmsg('Estilo de visualización: '+STYLES[b.dataset.sty]);return}
    if(b.dataset.hid){const k=b.dataset.hid;if(k==='planes')V.showPlanes(!V.st.planes);else V.showOrigin(!V.st.origin);refreshHid();return}
    if(b.id==='unbtn'){toggle('un');return}
    if(b.dataset.un){V.units=b.dataset.un;V.st.units=b.dataset.un;$('#unbtn').textContent=b.dataset.un+' ▾';closeAll(null,true);V.emit('units',b.dataset.un);stmsg('Unidades del documento: '+UNITS[b.dataset.un].n+'. La pieza no cambió de tamaño.');return}
  });
  return V;
}
function stmsg(t){const e=$('#stmsg');if(e)e.textContent=t}
function setDoc(name,dirty){const e=$('#docname');if(e)e.innerHTML=esc(name)+(dirty?' <i>*</i>':'')}
// teclas comunes del área gráfica (F, flechas, Ctrl+1…8, barra espaciadora)
function visorKeys(V,e){if(e.key===' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();V.toggleOri();return true}return V.key_(e)}

const readMillimeters=value=>{
  const text=value.trim().replace(/\s*mm$/i,'').replace(',','.');
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)?Number(text):NaN;
};
/* ======================================================================
   MÓDULO I · Introducción a SolidWorks (manual 1.1 a 1.9 · guía M1)
   ====================================================================== */
// grupos del taller: [título, lecciones de etapas futuras (null = ya disponibles)]
const G=[['I · Introducción a SolidWorks',null]];
const LS=[];

/* ---------- 1 · Modelado paramétrico ---------- */
// M1_Modelo_Referencia: placa ancho × alto × espesor, extruida desde Alzado hacia +Z, con orificio central Ø20 pasante
const m1Plate=(W,H,T)=>prism([[-W/2,-H/2],[W/2,-H/2],[W/2,H/2],[-W/2,H/2]],[{c:[0,0],r:10}],0,T);
// Vista acotada alternativa para poder realizar la primera práctica sin WebGL.
function plateDrawing(s,reveal){
  const gv=$('#gv'),drawing=document.createElement('div');
  gv.querySelector('.hud').remove();$('#unbtn').hidden=true;gv.prepend(drawing);
  gv.querySelector('.hint').textContent='Vista 2D sin WebGL. Selecciona la placa y edita las medidas en la barra superior.';
  drawing.className='plate2d';drawing.addEventListener('click',reveal);
  function render(){
    const {W,H,T}=s;
    drawing.innerHTML=`<svg role="img" aria-label="Placa de ${W} por ${H} mm y vista lateral de ${T} mm" viewBox="-8 -8 ${W+T+32} ${H+16}"><g fill="#a4afbb" stroke="#172e42" stroke-width=".5">
      <path fill-rule="evenodd" d="M0 0h${W}v${H}H0Z M${W/2-10} ${H/2}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z"/>
      <rect x="${W+16}" width="${T}" height="${H}"/><path stroke-dasharray="3 1" d="M${W+16} ${H/2-10}h${T} M${W+16} ${H/2+10}h${T}"/></g></svg>`;
  }
  return {units:'MMGS',flat:true,add:render,replace:render,unlabel(){},label(){},view(){},fit(){},showPlanes(){}};
}
const DIMS1={W:{n:'D1@Croquis_Base',lab:'ancho',min:30},H:{n:'D2@Croquis_Base',lab:'alto',min:30},T:{n:'D1@Extrusion_Base',lab:'espesor',min:1}};
LS.push({id:'parametrico',g:0,n:'Modelado paramétrico',ref:'Manual 1.1, 1.2, 1.5 y 1.7 · Guía M1, ejercicios 1, 2 y 6',
title:'Modelado paramétrico: cambiar una cota, reconstruir y guardar',
key:'Cambia el ancho de la placa de 100 a 120 mm. Al reconstruir el modelo, observa cómo se mantiene centrado el orificio. Esa es la ventaja de definir las medidas y sus relaciones.',
win:()=>swWin({doc:'M1_Modelo_Referencia.SLDPRT',title:`<button data-act="undo1" title="Deshacer cambio de cota (Ctrl+Z)">↶ Deshacer</button><button data-act="dims">${IC.dimx}Ver cotas</button><button data-act="reb" title="Reconstruir (Ctrl+B)">${IC.reb}Reconstruir</button><button data-act="save" title="Simular Guardar (Ctrl+S)">${IC.save}Guardar</button>`,
  hint:'Haz clic en la placa para mostrar las cotas. Selecciona el ancho para modificarlo. Arrastra para girar.'}),
side:()=>`<div class="box act"><h3>¿Qué documento usarías?</h3><table class="cls">${CLS1.map(([prompt,answer],i)=>{
  const selected=readAttempt('cls',i)??(mDone(L).includes(4)?answer:undefined);
  const options=['Pieza','Ensamblaje','Dibujo'].map(option=>attemptButton('cls',`${i}|${option}`,option,option===selected,option===answer)).join('');
  return `<tr><td>${prompt}</td><td><div class="opts">${options}</div></td></tr>`;
}).join('')}</table><p class="small">Pieza <code>.SLDPRT</code> · Ensamblaje <code>.SLDASM</code> · Dibujo <code>.SLDDRW</code></p></div>`,
mount(){
  const st=L.st;Object.assign(st,{W:100,H:60,T:20,pv:{},pend:false,dirty:false,dims:false,open:{ext:true},rebuilt:0});
  const history=[],bar=document.createElement('div');
  bar.className='m1-edit';bar.hidden=true;$('#swwin .tit').after(bar);
  const reveal=()=>{if(finishEdit()){showDims();checkMs()}};
  let V;
  try{
    V=mountWin({on:(t,h)=>{if(t==='tap')reveal();if(t==='units'){if(st.dims)showDims();else if(st.sel==='cut'||st.sel==='skc')showHole()}}});
  }catch(error){
    if(!(error instanceof WebGLUnavailable))throw error;
    V=plateDrawing(st,reveal);
  }
  L.V=V;
  const P=V.add(m1Plate(st.W,st.H,st.T),{name:'Placa'});V.view('iso',0);
  const val=k=>st.pv[k]??st[k],saved={W:st.W,H:st.H,T:st.T};
  const showDims=()=>{st.dims=true;st.sel='ext';const W=st.W,H=st.H,T=st.T;
    const positions={W:[0,H/2+7,T],H:[W/2+9,4,T],T:[W/2+5,-H/2-5,T/2]};
    V.unlabel('dD');
    bar.hidden=false;$('#gv .hint').hidden=true;
    bar.innerHTML=Object.keys(DIMS1).map(k=>`<button data-edit="${k}" class="${st.pv[k]==null?'':'pend'}">${DIMS1[k].lab} <strong>${fmtLen(val(k),V.units)}</strong></button>`).join('');
    bar.querySelector('button').title='Selecciona el ancho y escribe 120 mm';
    for(const k of Object.keys(positions))V.label('d'+k,positions[k],`<button class="dim${st.pv[k]!=null?' pend':''}" data-dim="${k}" aria-label="Modificar ${DIMS1[k].lab}: ${num(val(k))} milímetros">${V.units==='MMGS'?num(val(k)):fmtLen(val(k),V.units)}</button>`);
    tree()};
  const hideDims=()=>{bar.hidden=true;$('#gv .hint').hidden=false;st.dims=false;['dW','dH','dT'].forEach(id=>V.unlabel(id));closeMod()};
  const showHole=()=>{hideDims();V.label('dD',[0,0,st.T],`<span class="dim">Ø${V.units==='MMGS'?num(20):fmtLen(20,V.units)}</span>`)};
  const tree=()=>{$('#fmc').innerHTML=treeHTML(stdTree('M1_Modelo_Referencia',[
    {n:'Extrusion_Base',t:'Extrusion',id:'ext',open:st.open.ext,rb:st.pend,sel:st.sel==='ext',tip:'Mostrar cotas de la placa',k:[{n:'Croquis_Base',t:'ProfileFeature',id:'skb',sel:st.sel==='skb'}]},
    {n:'Corte_Central',t:'ICE',id:'cut',open:st.open.cut,sel:st.sel==='cut',k:[{n:'Croquis_Corte',t:'ProfileFeature',id:'skc',sel:st.sel==='skc'}]}]));setDoc('M1_Modelo_Referencia.SLDPRT',st.dirty)};
  let mod=null;
  const closeMod=()=>{if(mod){mod.remove();mod=null}};
  const openMod=(k,el)=>{closeMod();const gv=$('#gv'),r=gv.getBoundingClientRect(),e=el.getBoundingClientRect();
    mod=document.createElement('div');mod.className='mod';mod.setAttribute('role','dialog');mod.setAttribute('aria-label','Modificar cota');mod.innerHTML=`<div class="mt">Modificar <small>${DIMS1[k].n}</small></div><div class="mr"><input type="text" inputmode="decimal" value="${num(val(k))}mm" aria-label="Valor de la cota ${DIMS1[k].lab} en milímetros"></div>
      <div class="mb"><button class="ok" data-m="ok" title="Guardar el valor actual y salir del cuadro">✔</button><button class="no" data-m="no" title="Restablecer el valor inicial y salir">✖</button><button data-m="reb" title="Reconstruir con el valor actual">${IC.reb}</button></div>`;
    gv.append(mod);mod.style.left=Math.max(4,Math.min(r.width-212,e.left-r.left-20))+'px';mod.style.top=Math.max(44,Math.min(r.height-110,e.top-r.top+22))+'px';
    const inp=mod.querySelector('input');inp.focus();inp.select();
    const take=()=>{const v=readMillimeters(inp.value);
      if(!Number.isFinite(v)){toast('Escribe una medida en milímetros, por ejemplo 120 o 120,5 mm.');inp.focus();return null}
      if(v<DIMS1[k].min||v>500){toast(`El ${DIMS1[k].lab} debe estar entre ${DIMS1[k].min} y 500 mm.`);inp.focus();return null}return v};
    const refocus=()=>gv.querySelector(`[data-dim="${k}"]`)?.focus({preventScroll:true});
    mod.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===inp){e.preventDefault();mod.querySelector('[data-m=ok]').click()}if(e.key==='Escape'){e.preventDefault();closeMod();refocus()}});
    mod.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.m==='no'){closeMod();refocus();return}const v=take();if(v==null)return;
      if(v!==val(k)){
        history.push({W:val('W'),H:val('H'),T:val('T')});
        if(history.length>80)history.shift();
      }
      if(v!==st[k])st.pv[k]=v;else delete st.pv[k];
      st.pend=Object.keys(st.pv).length>0;st.dirty=st.pend||Object.keys(saved).some(d=>st[d]!==saved[d]);if(k==='W')st.wSet=v;
      closeMod();if(b.dataset.m==='reb'&&st.pend)rebuild(false);else{showDims();stmsg(st.pend?'Cota modificada: la geometría se actualiza al reconstruir (Ctrl+B o el semáforo).':'Sin cotas pendientes de reconstruir.')}refocus();checkMs()})};
  const finishEdit=()=>{if(!mod)return true;toast('Acepta o cancela la cota antes de continuar.');mod.querySelector('input').focus();return false};
  const rebuild=force=>{if(!finishEdit())return;if(!st.pend&&!force){stmsg('Reconstruir: no hay operaciones que necesiten reconstruirse.');toast('Nada que reconstruir: el modelo ya está actualizado');return}
    Object.assign(st,st.pv);st.pv={};st.pend=false;st.rebuilt++;V.replace(P,m1Plate(st.W,st.H,st.T));V.fit(false);
    if(st.dims)showDims();else{if(st.sel==='cut'||st.sel==='skc')showHole();tree()}
    stmsg((force?'Reconstrucción forzada (Ctrl+Q): se recalcularon todas las operaciones. ':'Reconstrucción terminada (Ctrl+B). ')+`Placa ${num(st.W)} × ${num(st.H)} × ${num(st.T)} mm, orificio Ø20 centrado.`);
    if(st.dirty)toast('Reconstrucción terminada. El asterisco indica que falta guardar.');checkMs()};
  const saveDoc=()=>{if(!finishEdit())return;
    if(st.pend){const msg='Reconstruye antes de guardar. Pulsa Ctrl+B o el semáforo.';stmsg(msg);toast(msg);return}
    Object.keys(saved).forEach(k=>saved[k]=st[k]);st.dirty=false;st.savedW=st.W;tree();
    const msg='Guardado simulado. El taller registra tu misión.';stmsg(msg);toast(msg);checkMs()};
  st.undoAction=()=>{
    if(mod){closeMod();stmsg('Edición cancelada.');return}
    const previous=history.pop();
    if(!previous){toast('No hay cambios de cota para deshacer.');return}
    Object.assign(st,previous,{wSet:previous.W,pv:{},pend:false});
    st.dirty=Object.keys(saved).some(k=>st[k]!==saved[k]);
    V.replace(P,m1Plate(st.W,st.H,st.T));V.fit(false);showDims();
    stmsg(`Cambio deshecho. Placa de ${num(st.W)} × ${num(st.H)} × ${num(st.T)} mm.`);
  };
  L.rebuild=rebuild;L.saveDoc=saveDoc;L.showDims=reveal;
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-edit]');if(b&&finishEdit())openMod(b.dataset.edit,b)});
  const gv=$('#gv');
  gv.addEventListener('click',e=>{const d=e.target.closest('[data-dim]');if(d&&finishEdit()){st.modOpen=1;openMod(d.dataset.dim,d)}});
  const fm=$('#fmc');
  fm.addEventListener('click',e=>{const d=e.target.closest('[data-node]');if(!d)return;const id=d.dataset.node;
    if(e.target.closest('.tw')&&(id==='ext'||id==='cut')){st.open[id]=!st.open[id];tree();return}
    if(!finishEdit())return;
    if(id==='ext'||id==='skb'){reveal();return}
    if(id==='cut'||id==='skc'){showHole();stmsg('Corte central de Ø20 mm, centrado en el origen del croquis.')}
    st.sel=id;fm.querySelectorAll('[data-node]').forEach(x=>x.classList.toggle('sel',x===d));if(['alz','pla','lat'].includes(id)){V.showPlanes(true);stmsg('Plano '+d.textContent.trim()+' seleccionado')}});
  fm.addEventListener('dblclick',e=>{const d=e.target.closest('[data-node]');if(!d)return;const id=d.dataset.node;
    if(!finishEdit())return;if(id==='ext'||id==='skb')showDims();else if(id==='cut'||id==='skc'){showHole();stmsg('Corte_Central: el orificio Ø20 está acotado en Croquis_Corte y centrado con el origen')}});
  tree();
},
keys(e){const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(c&&k==='b'){e.preventDefault();L.rebuild(false);return true}
  if(c&&k==='q'){e.preventDefault();L.rebuild(true);return true}
  if(c&&k==='s'){e.preventDefault();L.saveDoc();return true}
  return !L.V.flat&&visorKeys(L.V,e)},
click(t){
  if(t.dataset.act==='undo1'){L.st.undoAction();return true}
  if(t.dataset.act==='dims'){L.showDims();return true}
  if(t.dataset.act==='reb'){L.rebuild(false);return true}
  if(t.dataset.act==='save'){L.saveDoc();return true}
  if(t.dataset.cls){
    const [row,option]=t.dataset.cls.split('|');
    const [,answer,explanation]=CLS1[Number(row)];
    const correct=option===answer;
    markAttempt(t,correct);
    saveAttempt('cls',row,option);
    if(!correct)toast(explanation);
    return true;
  }
},
ms:[['Haz clic en la placa, en <b>Extrusion_Base</b> o en <b>Ver cotas</b>',s=>s.dims],
 ['Selecciona el <b>ancho de 100 mm</b> y escribe <b>120</b> en el cuadro <b>Modificar</b>; acepta con ✔',s=>s.wSet===120],
 ['Reconstruye con <kbd>Ctrl</kbd> <kbd>B</kbd> o con el semáforo y comprueba que el orificio sigue centrado',s=>s.W===120&&s.rebuilt>0],
 ['Pulsa <b>Guardar</b> para simular el comando: el asterisco del título desaparece',s=>s.savedW===120&&!s.dirty],
 ['Clasifica las cinco situaciones en Pieza, Ensamblaje o Dibujo',()=>CLS1.every(([,answer],i)=>readAttempt('cls',i)===answer)]],
q:[['¿Qué tiene de especial un modelo <b>paramétrico</b>?',['Que se dibuja con mucha precisión, como en un tablero','Que su geometría está controlada por cotas y relaciones: al cambiar un valor, el modelo se recalcula','Que solo sirve para piezas de chapa'],1,'Un dibujo convencional solo representa el objeto. En el modelo paramétrico la cota manda: cambias 100 por 120 y SolidWorks actualiza la geometría según las relaciones y operaciones existentes.'],
 ['¿Cuál es la extensión de un archivo de <b>ensamblaje</b>?',['.SLDPRT','.SLDASM','.SLDDRW'],1,'.SLDPRT es pieza, .SLDASM es ensamblaje y .SLDDRW es dibujo. Los tres pueden estar vinculados: si cambias la pieza, el ensamblaje y el plano que la usan se actualizan.'],
 ['Cambiaste una cota con el cuadro Modificar y la pieza no cambió; en el árbol aparece un semáforo. ¿Qué falta?',['Guardar con Ctrl+S','Reconstruir con Ctrl+B','Volver a dibujar el croquis'],1,'El semáforo indica que hay operaciones que necesitan reconstruirse. Ctrl+B recalcula las que cambiaron. Guardar no reconstruye: escribe el archivo en el disco.'],
 ['¿Qué comando fuerza una reconstrucción más completa del modelo?',['Ctrl + S','Ctrl + Q','Ctrl + O'],1,'Ctrl+Q es Forzar reconstrucción: recalcula todas las operaciones, no solo las que cambiaron. Ctrl+S guarda y Ctrl+O abre un archivo.'],
 ['¿Reconstruir guarda el archivo?',['Sí, siempre','No: reconstruir recalcula el modelo; guardar escribe los cambios en el archivo','Solo si la recuperación automática está activada'],1,'Son dos cosas distintas. Después de reconstruir, el asterisco del título sigue ahí hasta que guardas. La recuperación automática tampoco reemplaza a Guardar.']],
th:()=>`<h3>Dibujo convencional y modelo paramétrico</h3><p>En un dibujo convencional, una línea de 100 mm es solo una línea. En SolidWorks, esa longitud la controla una <b>cota</b>. El modelo se construye con <b>croquis</b> (perfiles 2D con cotas y relaciones) y <b>operaciones</b> (extrusiones, cortes…) que usan esos croquis. Por eso, para pasar de 100 a 120 mm no se vuelve a dibujar: se cambia la cota y el programa recalcula lo que depende de ella.</p>
<p>En esta placa, <code>Croquis_Base</code> tiene el rectángulo con sus cotas de ancho y alto, y <code>Extrusion_Base</code> le da el espesor. El orificio está en otro croquis, <code>Croquis_Corte</code>, relacionado con el origen: por eso sigue centrado cuando la placa se agranda.</p>
<h3>Tres tipos de documento</h3><table class="t"><tr><th>Documento</th><th>Extensión</th><th>Para qué</th></tr><tr><td>Pieza</td><td><code>.SLDPRT</code></td><td>Un componente individual: un eje, una placa, una carcasa.</td></tr><tr><td>Ensamblaje</td><td><code>.SLDASM</code></td><td>Varias piezas montadas con relaciones de posición.</td></tr><tr><td>Dibujo</td><td><code>.SLDDRW</code></td><td>El plano 2D con vistas, cotas y cajetín, vinculado al modelo 3D.</td></tr></table>
<p>Los documentos se relacionan: el ensamblaje y el dibujo <b>apuntan</b> a los archivos de pieza. Si mueves o renombras una pieza desde el Explorador de Windows, el ensamblaje puede perder el vínculo y pedirte que la busques. La forma correcta de moverlos se ve en el tema 5.14 (Pack and Go).</p>
<h3>Reconstruir y guardar</h3><table class="t"><tr><th>Acción</th><th>Atajo</th><th>Qué hace</th></tr><tr><td>Reconstruir</td><td>${kb('Ctrl B')}</td><td>Recalcula las operaciones que cambiaron.</td></tr><tr><td>Forzar reconstrucción</td><td>${kb('Ctrl Q')}</td><td>Recalcula todas las operaciones del modelo.</td></tr><tr><td>Guardar</td><td>${kb('Ctrl S')}</td><td>Escribe los cambios en el archivo. El asterisco <b>*</b> del título indica que hay cambios sin guardar.</td></tr></table>
<p>Dos ayudas que <b>no</b> reemplazan a Guardar: la <b>recuperación automática</b> (guarda información cada cierto tiempo; si el programa se cierra de golpe, al volver a abrirlo los documentos aparecen en el Panel de tareas, en Recuperación de documentos) y la <b>copia de seguridad</b> (conserva una versión anterior del archivo antes de guardar cambios).</p>
<p>En el taller, <b>Guardar</b> simula el comando y registra el avance de la misión. En SolidWorks, guarda la copia en tu carpeta de prácticas.</p>
<div class="note"><b>Comprueba el cambio</b>La placa comienza con 100 mm de ancho. Después de reconstruirla, debe medir 120 mm y conservar el orificio centrado.</div>`,
sw:`Para ver las cotas de una operación, haz doble clic sobre ella en el árbol de diseño o sobre la pieza. Doble clic en una cota abre el cuadro <b>Modificar</b>: ✔ guarda el valor, ✖ lo descarta y el botón del semáforo reconstruye en el momento. La copia de seguridad se activa en <b>Herramientas → Opciones → Opciones de sistema → Copia de seguridad/recuperar</b>.`,
shot:{"src":"/muestras/solidworks/modulo-1-img/l1-modificar.png","sub":"cuadro Modificar sobre M1_Modelo_Referencia","alt":"Cuadro Modificar abierto sobre la cota de ancho de la placa","need":"busca <code>M1_Modelo_Referencia.SLDPRT</code> en <b>Recursos_M1</b> del Módulo 1. Copia el archivo a tu carpeta de prácticas, renombra la copia <code>E6_Pieza_Modificada.SLDPRT</code> y conserva el original.","steps":["Abre SolidWorks. Con <b>Archivo → Abrir</b> (<kbd>Ctrl</kbd> <kbd>O</kbd>) abre la copia <code>E6_Pieza_Modificada.SLDPRT</code>.","En el árbol de diseño (panel izquierdo), haz <b>doble clic</b> sobre <code>Extrusion_Base</code>. Comprueba las tres cotas de la placa en MMGS: ancho, alto de 60 mm y espesor de 20 mm.","Haz <b>doble clic sobre el número del ancho</b>. El cuadro <b>Modificar</b> muestra <code>D1@Croquis_Base</code>. Si el ancho inicial es 120 mm, escribe <b>100</b>, acepta y reconstruye con <kbd>Ctrl</kbd> <kbd>B</kbd>.","Desde <b>100 mm</b>, vuelve a abrir <code>D1@Croquis_Base</code>, escribe <b>120</b> y pulsa <kbd>Enter</kbd> o el <b>✔</b> verde. El título de la ventana muestra un asterisco <b>*</b> mientras haya cambios sin guardar.","Reconstruye con <kbd>Ctrl</kbd> <kbd>B</kbd> o con el semáforo de la barra superior. La placa cambia de ancho y el orificio sigue centrado.","Guarda la copia con <kbd>Ctrl</kbd> <kbd>S</kbd>. El asterisco del título desaparece."],"pts":["El cuadro <b>Modificar</b> está pegado a la cota que se editó.","Botones de izquierda a derecha: <b>✔</b> guardar el valor, <b>✖</b> descartarlo, <b>semáforo</b> reconstruir en el momento.","La pieza se ve azul porque <code>Extrusion_Base</code> está seleccionada en el árbol.","La captura muestra 120 mm en el archivo de referencia. Prepara la copia a 100 mm antes de completar el ejercicio."],"ok":"ves el nombre <code>D1@Croquis_Base</code> en el cuadro y, después de reconstruir, la copia mide 120 × 60 × 20 mm y conserva el orificio Ø20 centrado.","fix":["<b>Se abrió el croquis en vez de mostrar cotas</b>: hiciste doble clic en <code>Croquis_Base</code>. Sal con la esquina de confirmación (arriba a la derecha del área gráfica) y repite sobre <code>Extrusion_Base</code>.","<b>No se abre Modificar</b>: apunta al número, no a las flechas ni a la línea de cota.","<b>La pieza no cambió</b>: falta reconstruir (<kbd>Ctrl</kbd> <kbd>B</kbd>). Si el semáforo sigue encendido, prueba <kbd>Ctrl</kbd> <kbd>Q</kbd> (reconstrucción forzada)."]},
err:'Creer que reconstruir guarda el archivo, o cerrar SolidWorks confiando en la recuperación automática. Reconstruir solo recalcula: si no guardas con <kbd>Ctrl</kbd> <kbd>S</kbd>, los cambios se pierden.'});
const CLS1=[['Modelar un eje individual','Pieza','Un eje solo es un componente: va en un archivo de pieza (.SLDPRT).'],['Unir un eje, un soporte y tornillos','Ensamblaje','Varias piezas montadas forman un ensamblaje (.SLDASM).'],['Crear un plano con vistas y cotas','Dibujo','Las vistas, cotas y el cajetín van en un dibujo (.SLDDRW).'],['Diseñar una carcasa','Pieza','Aunque sea grande, una carcasa es un solo componente: pieza (.SLDPRT).'],['Documentar un conjunto mecánico','Dibujo','Documentar es hacer el plano: dibujo (.SLDDRW) del ensamblaje.']];

/* ---------- 2 · La interfaz de SolidWorks ---------- */
// Zonas sobre capturas reales (SW 2024 SP3.1, pieza M1_Modelo_Referencia). Posiciones en % de la imagen.
const IFV=[
 {k:'pieza',lab:'Pieza abierta',src:'/muestras/solidworks/modulo-1-img/l2-interfaz.png',ar:1920/1040,alt:'Interfaz de SolidWorks con la pieza M1_Modelo_Referencia abierta'},
 {k:'edit',lab:'Editando una operación',src:'/muestras/solidworks/modulo-1-img/l2-propertymanager.png',ar:1370/1040,alt:'SolidWorks editando la operación Extrusion_Base: el PropertyManager ocupa el panel izquierdo'}];
const IFZ=[
 {k:'cm',v:0,n:'Administrador de comandos',r:[0,3.4,82,7.8],d:'La cinta de herramientas (CommandManager). Sus pestañas <b>Operaciones</b>, <b>Croquis</b>, <b>Calcular</b>… cambian los botones que ves. Es de donde sale casi todo comando.'},
 {k:'fm',v:0,n:'Gestor de diseño (árbol)',r:[0,15.4,12,80],d:'El <b>FeatureManager</b>: la historia de la pieza, de arriba abajo. Planos, origen, croquis y operaciones en el orden en que se crearon. Se lee y se edita desde aquí.'},
 {k:'gv',v:0,n:'Área gráfica',r:[12.3,14.4,68.5,81],d:'Donde se ve y se selecciona el modelo. Abajo a la izquierda está la tríada de ejes (X rojo, Y verde, Z azul) y el nombre de la vista actual.'},
 {k:'hud',v:0,n:'Barra de vista directa',r:[46.4,11.4,19,2.6],d:'La <b>barra de herramientas de vista directa</b>, flotando arriba del área gráfica: zoom, orientación, estilo de visualización y ocultar/mostrar elementos.'},
 {k:'tp',v:0,n:'Panel de tareas',r:[82.7,11.3,17.3,86],d:'El <b>Panel de tareas</b> de la derecha: Recursos de SOLIDWORKS, biblioteca de diseño, explorador de archivos y apariencias. Se pliega con la flecha doble.'},
 {k:'sb',v:0,n:'Barra de estado',r:[0,97,100,3],d:'La franja inferior: dice qué estás editando (<b>Editando Pieza</b>) y muestra el sistema de unidades (<b>MMGS</b>). Un clic en las unidades las cambia.'},
 {k:'pm',v:1,n:'Administrador de propiedades',r:[0,18.4,16.7,35.5],d:'El <b>PropertyManager</b>: aparece en el lugar del árbol cuando creas o editas algo. Aquí se ve <code>Extrusion_Base</code> con su profundidad de 20 mm; ✔ acepta y ✖ cancela.'}];
LS.push({id:'interfaz',g:0,n:'La interfaz de SolidWorks',ref:'Manual 1.3 · Guía M1, ejercicio 3 (actividad 4)',
title:'La interfaz: dónde está cada cosa',
key:'Antes de modelar hay que saber dónde mirar. Esta es la pantalla real de SolidWorks 2024 con la pieza <code>M1_Modelo_Referencia</code>. El taller te pide una zona por vez: haz clic donde creas que está.',
win:()=>`<div class="sw" id="swwin"><div class="tit"><span class="lg">SW</span><span class="doc">M1_Modelo_Referencia.SLDPRT · captura real</span><span class="chips" id="ifv">${IFV.map((v,i)=>`<button data-ifv="${i}">${v.lab}</button>`).join('')}</span></div>
 <button id="ifzoom" type="button" aria-pressed="false">Ampliar interfaz</button><div class="ifz" id="ifz"></div><div class="stb"><span id="ifp"></span><span class="un" id="ife"></span></div></div>`,
side:()=>`<div class="box"><h3>Zona encontrada</h3><div id="ifd"><p class="hint0">Todavía ninguna. Busca la que pide la barra de abajo de la ventana.</p></div></div>
 <div class="box"><h3>Recorrido <span class="mc" id="ifc"></span></h3><ol class="ifl" id="ifl">${IFZ.map(z=>`<li data-z="${z.k}">${z.n}</li>`).join('')}</ol><button class="btn2" data-undo-step title="Deshacer (Ctrl+Z)">↶ Deshacer</button> <button class="btn2" data-act="ifr">Reiniciar recorrido</button></div>`,
mount(){
  const st=L.st;Object.assign(st,{v:0,i:0,found:{},runErr:0,clean:false});
  const history=[];
  st.rememberStep=()=>{
    history.push({i:st.i,v:st.v,found:{...st.found},runErr:st.runErr,clean:st.clean});
    if(history.length>60)history.shift();
  };
  st.undoAction=()=>{
    if(!history.length){toast('No hay pasos para deshacer.');return}
    Object.assign(st,history.pop());
    if(!st.i)$('#ifd').textContent='Selecciona la primera zona.';
    this.remember();this.paint();
  };
  const saved=readAttempt('interfaz','recorrido');
  if(saved===undefined){
    // Una misión del recorrido anterior confirma solo las zonas encontradas hasta ella.
    const done=mDone(L);
    st.i=Math.max(0,...[2,4,6,7,7].filter((_,i)=>done.includes(i)));
    st.v=st.i===IFZ.length?1:0;
    if(st.i)st.runErr=null;
  }else{
    const [idx,view,errors]=String(saved).split('|').map(Number);
    if(Number.isInteger(idx)&&idx>=0&&idx<=IFZ.length&&(view===0||view===1)&&Number.isSafeInteger(errors)&&errors>=-1){
      st.i=idx;st.v=view;st.runErr=errors===-1?null:errors;
    }
  }
  IFZ.slice(0,st.i).forEach(z=>st.found[z.k]=1);
  this.paint();
},
remember(){
  const s=L.st;saveAttempt('interfaz','recorrido',[s.i,s.v,s.runErr??-1].join('|'));
},
paint(){
  const st=L.st,V=IFV[st.v],box=$('#ifz');if(!box)return;
  box.innerHTML=`<div class="wrapz" data-view="${V.k}"><img src="${V.src}" alt="${esc(V.alt)}" draggable="false">${IFZ.filter(z=>z.v===st.v).map(z=>`<button class="z${st.found[z.k]?' ok':''}" data-z="${z.k}" aria-label="${st.found[z.k]?z.n:'Zona de la interfaz'}">${st.found[z.k]?`<b>${z.n}</b>`:''}</button>`).join('')}</div>`;
  box.querySelector('.wrapz').style.setProperty('--ar',String(V.ar));
  for(const z of IFZ.filter(z=>z.v===st.v)){
    const el=box.querySelector('[data-z="'+z.k+'"]');
    ['left','top','width','height'].forEach((k,i)=>{el.style[k]=z.r[i]+'%'});
  }
  document.querySelectorAll('#ifv button').forEach((b,i)=>{b.classList.toggle('cur',i===st.v);b.setAttribute('aria-pressed',String(i===st.v))});
  const last=IFZ[st.i-1];if(last)$('#ifd').innerHTML=`<h4>${last.n}</h4><p>${last.d}</p>`;
  const cur=IFZ[st.i];
  $('#ifp').innerHTML=cur?`Busca: <b>${cur.n}</b>${cur.v!==st.v?` · <i>no está en esta vista: cambia arriba a «${IFV[cur.v].lab}»</i>`:''}`:'<b>Recorrido completo.</b> Reinícialo para intentarlo sin errores.';
  $('#ife').textContent=st.runErr===null?'Reinicia para contar errores':`Errores: ${st.runErr}`;
  document.querySelectorAll('#ifl li').forEach(li=>{li.classList.toggle('ok',!!st.found[li.dataset.z]);li.classList.toggle('cur',!!cur&&li.dataset.z===cur.k)});
  $('#ifc').textContent=`${Object.keys(st.found).length} de ${IFZ.length}`;
},
click(t){
  const st=L.st;
  if(t.dataset.ifv!=null){if(st.v!==+t.dataset.ifv)st.rememberStep();st.v=+t.dataset.ifv;this.remember();this.paint();return true}
  if(t.dataset.act==='ifr'){st.rememberStep();Object.assign(st,{i:0,v:0,found:{},runErr:0,clean:false});this.remember();$('#ifd').innerHTML='<p class="hint0">Recorrido reiniciado. Empieza por la primera zona.</p>';this.paint();return true}
  if(t.id==='ifzoom'){
    const zoomed=$('#ifz').classList.toggle('enlarge');
    t.setAttribute('aria-pressed',String(zoomed));t.textContent=zoomed?'Ajustar al ancho':'Ampliar interfaz';
    return true;
  }
  if(t.dataset.z&&t.closest('#ifz')){
    const cur=IFZ[st.i];if(!cur)return false;st.rememberStep();
    if(t.dataset.z===cur.k){st.found[cur.k]=1;st.i++;
      if(st.i===IFZ.length&&st.runErr!==null&&st.runErr<=2)st.clean=true;
      this.remember();this.paint();return true}
    if(st.runErr!==null)st.runErr++;
    this.remember();this.paint();
    const wrong=$(`#ifz [data-z="${t.dataset.z}"]`);if(wrong)wrong.classList.add('bad');
    toast(`Eso no es ${cur.n.toLowerCase()}. Prueba otra zona.`);return true}
  return false;
},
ms:[['Encuentra el <b>Administrador de comandos</b> y el <b>árbol de diseño</b>',s=>s.found.cm&&s.found.fm],
 ['Encuentra el <b>área gráfica</b> y la <b>barra de vista directa</b>',s=>s.found.gv&&s.found.hud],
 ['Encuentra el <b>Panel de tareas</b> y la <b>barra de estado</b>',s=>s.found.tp&&s.found.sb],
 ['Cambia a «Editando una operación» y encuentra el <b>Administrador de propiedades</b>',s=>s.found.pm],
 ['Completa un recorrido de las 7 zonas con 2 errores o menos',s=>s.clean]],
q:[['¿Dónde aparece el <b>PropertyManager</b> cuando editas una operación?',['En una ventana flotante en el centro de la pantalla','En el panel izquierdo, en el lugar del árbol de diseño','En la barra de estado','En el Panel de tareas de la derecha'],1,'Ocupa el panel izquierdo mientras dura la edición; al aceptar con ✔ o cancelar con ✖ vuelve el árbol.'],
 ['¿Qué muestra el <b>árbol de diseño</b> (FeatureManager)?',['Los archivos recientes','La lista de comandos disponibles','La historia de la pieza: planos, origen, croquis y operaciones en orden','Las propiedades del material'],2,'Es la receta de la pieza, en el orden en que se construyó. Por eso un error arriba puede afectar todo lo de abajo.'],
 ['Las pestañas <b>Operaciones</b> y <b>Croquis</b> pertenecen a…',['El Administrador de comandos','El Panel de tareas','La barra de vista directa','La barra de estado'],0,'El CommandManager agrupa los comandos en pestañas: según la pestaña activa cambian los botones.'],
 ['¿Dónde se ve el sistema de unidades del documento?',['En el título de la ventana','En la barra de estado, abajo a la derecha','En el árbol, debajo de Material','Solo en Opciones del sistema'],1,'La barra de estado muestra MMGS (u otro sistema) y permite cambiarlo con un clic.']],
th:()=>`<h3>Las seis zonas de siempre</h3><p>La pantalla de SolidWorks se organiza igual en piezas, ensamblajes y dibujos. Arriba, el <b>Administrador de comandos</b> con sus pestañas. A la izquierda, el <b>árbol de diseño</b>, que comparte lugar con el <b>Administrador de propiedades</b>: cuando editas algo, el árbol se esconde y aparecen las propiedades de esa operación.</p><p>En el centro, el <b>área gráfica</b>, con la <b>barra de vista directa</b> flotando arriba. A la derecha, el <b>Panel de tareas</b>, que se puede plegar para ganar espacio. Abajo, la <b>barra de estado</b>: qué estás editando y en qué unidades.</p><h3>Atajos que conviene conocer</h3><p>La flecha junto al logotipo <b>SOLIDWORKS</b> despliega los menús clásicos (Archivo, Ver, Insertar, Herramientas). Al seleccionar algo aparece una <b>barra contextual</b> con los comandos más usados para ese elemento, y el <b>clic derecho</b> ofrece un menú distinto según lo que tengas seleccionado: una cara, una arista, una operación del árbol.</p><p>En cualquier comando, <b>✔</b> acepta y <b>✖</b> cancela. Están arriba del Administrador de propiedades y también en la esquina superior derecha del área gráfica.</p>`,
sw:'Si una zona desaparece no se perdió: en los menús clásicos (flecha junto al logotipo) <b>Ver → Barras de herramientas</b> y <b>Ver → Interfaz de usuario</b> la vuelven a mostrar. Pasar el mouse sobre un ícono muestra su nombre.',
err:'Buscar un ícono por su posición en lugar de por su nombre. La cinta cambia de forma con el tamaño de la ventana y la pestaña activa; el nombre (que aparece al pasar el mouse) es siempre el mismo. También: buscar las opciones de una operación en la cinta, cuando mientras editas están en el Administrador de propiedades.',
shot:{"src":["/muestras/solidworks/modulo-1-img/l2-interfaz.png","/muestras/solidworks/modulo-1-img/l2-propertymanager.png"],"views":["Pieza abierta","Editando Extrusion_Base"],"sub":"M1_Modelo_Referencia","alt":"Captura real de la interfaz de SolidWorks 2024","need":"una copia de <code>M1_Modelo_Referencia.SLDPRT</code> (carpeta <b>Recursos_M1</b>). Cualquier pieza sirve para reconocer las zonas.","steps":["Abre la pieza con <b>Archivo → Abrir</b> (<kbd>Ctrl</kbd> <kbd>O</kbd>). La pantalla queda como en la primera captura: cinta arriba, árbol a la izquierda, pieza al centro.","Recorre las zonas en este orden: la <b>cinta</b> de arriba con sus pestañas, el <b>árbol</b> de la izquierda, el <b>área gráfica</b>, la <b>barra de vista directa</b> flotando arriba del modelo, el <b>Panel de tareas</b> de la derecha y la <b>barra de estado</b> de abajo.","Pasa el mouse sobre los íconos sin hacer clic: cada uno muestra su nombre. Así se buscan los comandos, por nombre y no por posición.","Para ver el <b>Administrador de propiedades</b>: haz un clic (uno solo) sobre <code>Extrusion_Base</code> en el árbol. Aparece una barra pequeña al lado; elige el primer ícono, <b>Editar operación</b>.","El árbol se reemplaza por el PropertyManager de la extrusión, con <b>Hasta profundidad especificada</b> y <b>20 mm</b>, como en la segunda captura.","Sal con la <b>✖</b> roja (cancelar) para no cambiar nada. Vuelve el árbol."],"pts":["La pestaña <b>Operaciones</b> está activa en el Administrador de comandos.","El árbol muestra <code>Extrusion_Base</code> y <code>Corte_Central</code>, las dos operaciones de la pieza.","Al editar la extrusión, el lugar del árbol lo ocupa el PropertyManager; el árbol queda plegado arriba del área gráfica.","La barra de estado dice <b>Editando Pieza</b> y <b>MMGS</b>."],"ok":"al cancelar con ✖ vuelve a verse el árbol y el título de la ventana no tiene asterisco.","fix":["<b>No ves la cinta de comandos</b>: clic derecho sobre la zona de pestañas o barras de arriba y marca <b>CommandManager</b>.","<b>No ves el árbol</b>: pulsa <kbd>F9</kbd>, que muestra u oculta el panel del árbol.","<b>No ves el Panel de tareas</b>: está plegado; haz clic en los íconos del borde derecho de la ventana.","<b>No aparece la barra contextual</b>: hiciste doble clic. Haz un clic simple o usa clic derecho sobre <code>Extrusion_Base</code> → <b>Editar operación</b>."]}});

/* ---------- 3 · Unidades, planos y navegación 3D ---------- */
const MOD3=[{k:'M1_Modelo_Referencia_100',n:'Placa de referencia (M1)',doc:'M1_Modelo_Referencia.SLDPRT'}];
LS.push({id:'navegacion',g:0,n:'Unidades, planos y navegación',ref:'Manual 1.4, 1.6 y 1.9 · Guía M1, ejercicios 4 y 5',
title:'Unidades, planos de referencia y navegación en 3D',
key:'Girar, acercar o cambiar las unidades nunca modifica la pieza: solo cambia cómo la miras o cómo se muestran sus números. Practica con la placa de referencia hasta que mover la vista sea automático.',
win:()=>swWin({doc:MOD3[0].doc,zoom:true,title:`<button data-undo-step title="Deshacer (Ctrl+Z)">↶ Deshacer</button><select hidden id="m3sel"><option value="0">Placa de referencia</option></select>`}),
side:()=>`<div class="box"><h3>Medidas de la pieza <span class="mc" id="m3un">MMGS</span></h3><table class="t" id="m3dims"></table><p class="small">Medidas del cuadro que encierra la pieza. Cambia las unidades en la barra de estado (abajo a la derecha) y compara.</p></div>
<div class="box"><h3>Mouse y teclado</h3><table class="t"><tr><td>Girar</td><td>rueda presionada y arrastrar, o arrastra sobre la pieza · ${kb('←')} ${kb('→')} ${kb('↑')} ${kb('↓')} (15°)</td></tr><tr><td>Desplazar</td><td>${kb('Ctrl')} + rueda presionada</td></tr><tr><td>Zoom</td><td>girar la rueda (hacia ti acerca) o usar los botones + y −</td></tr><tr><td>Ajustar</td><td>${kb('F')}</td></tr><tr><td>Vistas</td><td>${kb('Ctrl 1')} a ${kb('Ctrl 7')} · ${kb('Barra espaciadora')}</td></tr><tr><td>Normal a</td><td>cara plana seleccionada + ${kb('Ctrl 8')}</td></tr></table><p class="small">Con touchpad: arrastra con el botón izquierdo para girar y con ${kb('Mayús')} para desplazar. Para usar los atajos del taller, enfoca el área gráfica. Si el navegador reserva ${kb('Ctrl 1')}…${kb('Ctrl 8')}, usa el botón <b>Orientación de vista</b>.</p></div>`,
mount(){
  const st=L.st;st.seq=[];let V,cur=0;const expanded=new Set();
  const show=i=>{cur=i;expanded.clear();const m=MOD3[i];V.clear();
    V.add(partFromMesh(MESH[m.k]),{name:m.k});
    setDoc(m.doc,false);st.model=m.k;V.touched=false;V.view('iso',0);if(V.st.planes)V.showPlanes(true);if(V.st.origin)V.showOrigin(true);tree();dims()};
  const tree=()=>{const m=MOD3[cur],j=MESH[m.k];
    $('#fmc').innerHTML=treeHTML(stdTree(m.doc.replace(/\.SLD...$/,''),j.tree.filter(f=>!/RefPlane|OriginProfile|MaterialFolder/.test(f.t)&&!(f.t==='ProfileFeature'&&j.tree.some(g=>(g.sub||[]).includes(f.n)))).map(f=>({id:f.n,open:expanded.has(f.n),n:f.n.replace(/-1$/,'<1>').replace(/-2$/,'<2>'),t:f.t,k:(f.sub||[]).map(s=>({n:s,t:/Coincid|Bloque|Distan|ngulo/.test(s)?'asm':'ProfileFeature'}))})),{asm:!!m.asm,mat:m.asm?null:'Material <sin especificar>'}))};
  $('#fmc').addEventListener('click',e=>{
    const row=e.target.closest('[data-node]');if(!row)return;
    const id=row.dataset.node;
    if(row.querySelector('.tw')?.textContent){
      if(expanded.has(id))expanded.delete(id);else expanded.add(id);tree();
    }
    document.querySelectorAll('#fmc [data-node]').forEach(node=>node.classList.toggle('sel',node.dataset.node===id));
    if(['alz','pla','lat'].includes(id))V.showPlanes(true);
    if(id==='org')V.showOrigin(true);
  });
  const dims=()=>{const b=V.box(),u=V.units,s=b.getSize(new THREE.Vector3());
    $('#m3un').textContent=u;$('#m3dims').innerHTML=[['Ancho (X)',s.x],['Alto (Y)',s.y],['Profundidad (Z)',s.z]].map(([n,v])=>`<tr><td>${n}</td><td>${fmtLen(v,u)}</td></tr>`).join('');
    const c=b.getCenter(new THREE.Vector3());V.label('mx',[c.x,b.min.y-4,b.max.z],`<span class="dim">${fmtLen(s.x,u)}</span>`)};
  V=mountWin({on:(t,v)=>{
    if(t==='view'){st.seq.push(v);if(st.seq.length>12)st.seq.shift()}
    if(t==='units'){st.units=v;dims()}
    if(t==='lost')st.lost=1;
    if(t==='fit'&&st.lost)st.recovered=1;
    if(t==='select'&&v)stmsg(v.userData.k==='pl'?'Cara plana seleccionada: aplica Normal a (Ctrl+8 o la barra espaciadora)':'Cara curva seleccionada: Normal a necesita una cara plana o un plano');
    if(t==='planes'){st.planes=v}
    if(t==='rotate')st.rotated=1;
    checkMs()}});
  L.V=V;
  const ori=V.showOrigin.bind(V);V.showOrigin=on=>{ori(on);st.origin=on};
  $('#m3sel').addEventListener('change',e=>{show(+e.target.value);stmsg('Abierto: '+MOD3[+e.target.value].doc)});
  show(0);
  // Aquí la tarea es navegar. Guarda una posición por gesto, no por píxel.
  const views=[],win=$('#swwin');
  let restoring=false,dragging=false,lastWheel=-Infinity;
  const noteView=()=>{
    if(restoring)return;
    views.push({cur,q:V.q.clone(),target:V.target.clone(),half:V.half,units:V.units,style:V.style,
      planes:!!V.st.planes,origin:!!V.st.origin,view:V.st.view});
    if(views.length>60)views.shift();
  };
  win.addEventListener('click',e=>{
    if(e.target.closest('[data-un],[data-hid],[data-v],[data-sty],[data-hud=fit],[data-hud=in],[data-hud=out]'))noteView();
  },true);
  $('#m3sel').addEventListener('change',noteView,true);
  const gv=$('#gv');
  gv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.target.closest('.hud,.dd,button')){
    if(e.timeStamp-lastWheel>240)noteView();lastWheel=e.timeStamp;
  }},true);
  gv.addEventListener('pointerdown',()=>{dragging=false},true);
  gv.addEventListener('pointermove',e=>{if(!dragging&&e.buttons&&gv.hasPointerCapture(e.pointerId)&&(e.movementX||e.movementY)){dragging=true;noteView()}},true);
  gv.addEventListener('keydown',e=>{if(e.target===gv&&(/^(Arrow|[zZfF]$)/.test(e.key)&&!(e.ctrlKey||e.metaKey)||((e.ctrlKey||e.metaKey)&&/^[1-8]$/.test(e.key))))noteView()});
  st.undoAction=()=>{
    const a=views.pop();if(!a){toast('No hay cambios de vista para deshacer.');return}
    restoring=true;
    try{
      V.tw=null;
      if(cur!==a.cur){$('#m3sel').value=String(a.cur);show(a.cur)}
      V.units=V.st.units=st.units=a.units;$('#unbtn').textContent=a.units+' ▾';
      V.setStyle(a.style);V.showPlanes(a.planes);V.showOrigin(a.origin);
      V.q.copy(a.q);V.target.copy(a.target);V.half=a.half;V.st.view=a.view;V.dirty=true;
      win.querySelectorAll('.dd').forEach(d=>d.hidden=true);
      win.querySelectorAll('[aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));
      dims();stmsg('Vista anterior recuperada.');
    }finally{restoring=false;lastWheel=-Infinity}
  };
  const nt=V.normalTo.bind(V);V.normalTo=()=>{const ok=nt();if(ok)st.normal=1;return ok};
},
keys(e){return visorKeys(L.V,e)},
ms:[['Gira la pieza arrastrando sobre el área gráfica',s=>s.rotated],
 ['Pasa por las vistas <b>Isométrica</b>, <b>Frontal</b> y <b>Superior</b>, en ese orden',s=>{const q=s.seq||[];const a=q.lastIndexOf('top'),b=q.lastIndexOf('front',a),c=q.lastIndexOf('iso',b);return a>0&&b>0&&c>=0&&c<b&&b<a}],
 ['Selecciona una cara plana y aplica <b>Normal a</b> desde <b>Orientación de vista</b>',s=>s.normal],
 ['Aleja la vista con <b>−</b> o la rueda hasta perder la pieza y recupérala con <b>Zoom para ajustar</b>',s=>s.recovered],
 ['Con la placa de referencia, pasa las unidades a <b>IPS</b>: el ancho de 100 mm se muestra como 3,94 in y la pieza no cambia de tamaño',s=>s.units==='IPS'&&s.model==='M1_Modelo_Referencia_100'],
 ['Muestra los planos <b>Alzado</b>, <b>Planta</b> y <b>Vista lateral</b> y el <b>origen</b> (ojo de la barra de vista directa)',s=>s.planes&&s.origin]],
q:[['Una placa mide 100 mm. Pasas el documento de MMGS a IPS. ¿Qué ocurre?',['La pieza se agranda 25,4 veces','La pieza sigue midiendo lo mismo; el valor se muestra como 3,94 in','SolidWorks pide volver a modelarla'],1,'Cambiar las unidades modifica cómo se expresan los valores, no las dimensiones reales: 100 mm y 3,94 in son la misma longitud.'],
 ['¿Qué hace la tecla <kbd>F</kbd>?',['Guarda el archivo','Ajusta el modelo completo al área gráfica','Reconstruye el modelo'],1,'F es Zoom para ajustar: la salida rápida cuando perdiste de vista la pieza.'],
 ['Giraste la vista y la pieza quedó en una posición rara. ¿La modificaste?',['Sí, cambió su orientación en el archivo','No: girar, desplazar y acercar solo cambian desde dónde la miras','Solo si después guardas'],1,'La vista es tu punto de observación. La geometría y su posición respecto del origen no cambian.'],
 ['¿Para qué sirve <b>Normal a</b> (<kbd>Ctrl</kbd> <kbd>8</kbd>)?',['Para poner de frente, paralela a la pantalla, la cara plana, el plano o el croquis seleccionado','Para volver a la vista isométrica','Para medir una cara'],0,'Es la vista más usada al dibujar croquis: miras el plano de trabajo de frente, sin distorsión.'],
 ['¿Dónde se cortan los planos Alzado, Planta y Vista lateral?',['En el centro de la pieza, sea cual sea','En el origen','No se cortan: son paralelos'],1,'Los tres planos son perpendiculares entre sí y se intersectan en el origen, el punto de referencia principal del documento.'],
 ['¿Cuál es la vista isométrica?',['Ctrl + 1','Ctrl + 5','Ctrl + 7'],2,'Ctrl+1 es Frontal, Ctrl+5 es Superior y Ctrl+7 es Isométrica. La barra espaciadora abre el cuadro Orientación de vista con todas.']],
th:()=>`<h3>Sistemas de unidades</h3><table class="t"><tr><th>Sistema</th><th>Longitud</th><th>Masa</th></tr><tr><td><b>MMGS</b> (el del curso)</td><td>milímetro</td><td>gramo</td></tr><tr><td>CGS</td><td>centímetro</td><td>gramo</td></tr><tr><td>MKS</td><td>metro</td><td>kilogramo</td></tr><tr><td>IPS</td><td>pulgada</td><td>libra</td></tr></table>
<p>Cambio rápido: clic en el sistema activo, en la <b>barra de estado</b> (abajo a la derecha). Cambio completo: <b>Herramientas → Opciones → Propiedades de documento → Unidades</b>. Revisa las unidades <b>antes</b> de escribir la primera cota.</p>
<h3>Tamaño real, zoom y escala</h3><p>La pieza se modela con sus medidas reales: una placa de 100 × 80 × 10 mm se dibuja con esos números. El zoom solo cambia lo grande que la ves. La <b>escala</b> (1:1, 1:2, 2:1) aparece recién en los planos, en el Módulo VI.</p>
<h3>Origen y planos principales</h3><p>Toda pieza nueva trae tres planos perpendiculares que se cortan en el <b>origen</b>: <b>Alzado</b> (Front Plane), <b>Planta</b> (Top Plane) y <b>Vista lateral</b> (Right Plane). Sobre cualquiera se puede empezar un croquis. Conviene elegir el que represente la vista principal de la pieza y apoyar el primer croquis en el origen.</p>
<p>En una pieza nueva los planos no se ven. Aparecen al seleccionarlos en el árbol o al empezar el primer croquis. Para dejarlos visibles: clic sobre el plano en el árbol → <b>Mostrar</b> (el ojo).</p>
<h3>Vistas estándar</h3><table class="t"><tr><td>${kb('Ctrl 1')} Frontal</td><td>${kb('Ctrl 2')} Posterior</td></tr><tr><td>${kb('Ctrl 3')} Izquierda</td><td>${kb('Ctrl 4')} Derecha</td></tr><tr><td>${kb('Ctrl 5')} Superior</td><td>${kb('Ctrl 6')} Inferior</td></tr><tr><td>${kb('Ctrl 7')} Isométrica</td><td>${kb('Ctrl 8')} Normal a</td></tr></table>`,
sw:'La rueda del mouse hace casi todo: presionada gira, con <kbd>Ctrl</kbd> desplaza y al girarla acerca o aleja tomando como centro el cursor. La <b>barra espaciadora</b> abre <b>Orientación de vista</b>, que también está en la barra de herramientas de vista directa, arriba del área gráfica.',
shot:{"src":["/muestras/solidworks/modulo-1-img/l3-unidades.png","/muestras/solidworks/modulo-1-img/l3-orientacion.png"],"views":["Unidades","Orientación de vista"],"sub":"barra de estado y barra espaciadora","alt":"Menú de unidades de la barra de estado y cuadro Orientación de SolidWorks","need":"cualquier pieza abierta; la captura usa <code>M1_Modelo_Referencia.SLDPRT</code>.","steps":["Mira la <b>barra de estado</b>, abajo a la derecha de la ventana: dice <b>MMGS</b> (milímetro, gramo, segundo).","Haz <b>clic sobre MMGS</b>. Se abre la lista de la primera captura: MKS, CGS, MMGS, IPS y Editar unidades de documento.","Elige <b>IPS</b>. Haz doble clic en <code>Extrusion_Base</code>: las cotas ahora se leen en pulgadas (el ancho de 120 mm del archivo entregado se lee 4,72 in). La pieza no cambió de tamaño.","Vuelve a <b>MMGS</b> de la misma forma: clic en la barra de estado y elige MMGS.","Haz un clic en una zona vacía del área gráfica y pulsa la <b>barra espaciadora</b>. Se abre el cuadro <b>Orientación</b> y alrededor de la pieza aparece el selector de vistas (la segunda captura).","Haz clic en una cara del selector o en un botón del cuadro (Frontal, Superior, Isométrica). <kbd>Esc</kbd> lo cierra. Si te pierdes, <kbd>F</kbd> ajusta la pieza a la pantalla."],"pts":["Con la tilde: el sistema activo (<b>MMGS</b>).","<b>Editar unidades de documento…</b> lleva a la configuración completa (decimales, unidades de ángulo).","En el cuadro Orientación, la fila de cubos son las vistas estándar; la fila de abajo, las distribuciones de 2 y 4 ventanas.","El selector de vistas son las caras transparentes que rodean la pieza."],"ok":"después del paso 3 el ancho se lee en pulgadas (4,72 in), y después del paso 6 la pieza queda mirada de frente o desde arriba, según el botón que elegiste.","fix":["<b>No ves MMGS abajo</b>: la barra de estado está oculta. Actívala en los menús clásicos (flecha junto al logotipo) <b>Ver → Interfaz de usuario → Barra de estado</b>.","<b>La barra espaciadora no abre nada</b>: el foco está en otro panel. Haz clic en una zona vacía del área gráfica y repite.","<b>Quieres cambiar las unidades de forma permanente</b>: <b>Herramientas → Opciones → Propiedades de documento → Unidades</b>, y guarda la pieza."]},
err:'Pensar que el zoom o el cambio de unidades modifica la pieza. Una placa de 100 mm sigue midiendo 100 mm aunque ocupe toda la pantalla o se muestre como 3,94 in.'});

/* ======================================================================
   Núcleo del taller: navegación, progreso, misiones, cuestionario y capturas
   (misma mecánica que el taller de TIA Portal Nivel 2)
   ====================================================================== */
const KEY='boj-solidworks-modulo1-v1';
const record=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
function readProgress(){
  try{
    const stored=record(JSON.parse(localStorage.getItem(KEY)||'{}'));
    const progress={m:{},q:{},a:{},last:''};
    for(const lesson of LS){
      const id=lesson.id,missions=record(stored.m)[id];
      if(Array.isArray(missions))progress.m[id]=[...new Set(missions.filter(i=>Number.isInteger(i)&&i>=0&&i<lesson.ms.length))];
      const questions=record(record(stored.q)[id]);
      if(Object.keys(questions).length)progress.q[id]=Object.fromEntries(lesson.q.flatMap((_,i)=>questions[i]===true?[[i,true]]:[]));
      const attempts=record(record(stored.a)[id]);
      if(Object.keys(attempts).length)progress.a[id]=Object.fromEntries(Object.entries(attempts).map(([group,values])=>[
        group,Object.fromEntries(Object.entries(record(values)).filter(([,value])=>typeof value==='string')),
      ]));
    }
    if(typeof stored.last==='string')progress.last=stored.last;
    return progress;
  }catch(e){return null}
}
let L=null;
const prog=readProgress()||{m:{},q:{},a:{},last:''};
let storageAvailable=true;
function updateProgress(change){
  // Aplica solo el cambio actual sobre el progreso más reciente de este navegador.
  const latest=storageAvailable&&readProgress();
  if(latest)Object.assign(prog,latest);
  const result=change();
  if(storageAvailable){
    try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){
      storageAvailable=false;
      const notice=$('#storage-note');
      if(notice)notice.hidden=false;
    }
  }
  return result;
}
const mDone=l=>prog.m[l.id]||(prog.m[l.id]=[]);
const qDone=l=>prog.q[l.id]||(prog.q[l.id]={});
const isDone=l=>l.ms.every((_,i)=>mDone(l).includes(i))&&l.q.every((_,i)=>qDone(l)[i]);

function readAttempt(group,row){return prog.a[L.id]?.[group]?.[row]}
function setAttempt(group,row,value){
  const lesson=prog.a[L.id]??={};
  const answers=lesson[group]??={};
  if(value==null||value==='')delete answers[row];
  else answers[row]=String(value);
}
function saveAttempt(group,row,value){updateProgress(()=>setAttempt(group,row,value))}
function attemptButton(attr,token,label,selected,correct,disabled=false){
  const status=selected?(correct?' class="yes"':' class="no"'):'';
  return `<button type="button" data-${attr}="${esc(token)}" data-review="${esc(`${attr}:${token}`)}"${status} aria-pressed="${!!selected}"${disabled?' aria-disabled="true"':''}>${label}</button>`;
}
function markAttempt(button,correct){
  for(const option of button.parentElement.querySelectorAll('button')){
    const selected=option===button;
    option.classList.toggle('yes',selected&&correct);
    option.classList.toggle('no',selected&&!correct);
    option.setAttribute('aria-pressed',String(selected));
  }
}
function quizHTML(question,index){
  const [prompt,options,answer,explanation]=question;
  const passed=!!qDone(L)[index];
  const selected=passed?String(answer):readAttempt('quiz',index);
  const feedback=selected===undefined?'':`${passed?'Correcto. ':'No exactamente. '}${explanation}`;
  const buttons=qOrd(L.id,index,options.length).map(j=>attemptButton('o',j,options[j],String(j)===selected,j===answer,passed&&j!==answer)).join('');
  return `<div class="q" data-q="${index}"><p>${prompt}</p>${buttons}<p class="ex" aria-live="polite"${feedback?'':' hidden'}>${feedback}</p></div>`;
}
function syncReviewControls(target,fresh){
  const byKey=new Map([...fresh.querySelectorAll('[data-review]')].map(e=>[e.dataset.review,e]));
  for(const control of target.querySelectorAll('[data-review]')){
    const next=byKey.get(control.dataset.review);
    if(!next)continue;
    for(const status of ['yes','no'])control.classList.toggle(status,next.classList.contains(status));
    for(const name of ['aria-pressed','aria-disabled','aria-invalid']){
      const value=next.getAttribute(name);
      if(value===null)control.removeAttribute(name);else control.setAttribute(name,value);
    }
    if(control.tagName==='SELECT')control.value=next.value;
  }
}
function syncQuiz(question,index){
  const template=document.createElement('template');
  template.innerHTML=quizHTML(L.q[index],index);
  syncReviewControls(question,template.content);
  const prev=question.querySelector('.ex'),next=template.content.querySelector('.ex');
  prev.hidden=next.hidden;
  if(prev.innerHTML!==next.innerHTML)prev.innerHTML=next.innerHTML;
}
function syncStoredProgress(event){
  if(event.key!==KEY||!event.newValue||!L||!storageAvailable)return;
  const latest=readProgress();
  if(!latest)return;
  Object.assign(prog,latest);
  const side=$('.lab > .side');
  if(L.side&&side.querySelector('[data-review]')){
    const template=document.createElement('template');
    template.innerHTML=L.side();
    syncReviewControls(side,template.content);
  }
  document.querySelectorAll('.q').forEach(q=>syncQuiz(q,Number(q.dataset.q)));
  paintMissions();checkDone();
}

// orden completo del taller: lecciones disponibles y las que llegan en las próximas etapas
const ORD=()=>G.flatMap((g,gi)=>g[1]?g[1].map(t=>{const l=LS.find(x=>x.g===gi&&x.n===t);return l?{g:gi,l}:{g:gi,soon:t}}):LS.filter(l=>l.g===gi).map(l=>({g:gi,l})));
const TOT=()=>ORD().length;
const lessonNo=l=>ORD().findIndex(x=>x.l===l)+1;
function nav(){
  let o='',gi=-1;ORD().forEach((x,i)=>{if(x.g!==gi){gi=x.g;o+=`<h3>${G[gi][0]}${G[gi][1]&&!LS.some(l=>l.g===gi)?' · próximamente':''}</h3>`}
    o+=x.l?`<a href="#${x.l.id}" class="${x.l===L?'cur ':''}${isDone(x.l)?'ok':''}"${x.l===L?' aria-current="page"':''}><span class="n">${isDone(x.l)?'✓':i+1}</span><span class="t">${esc(x.l.n)}</span></a>`:`<a class="soon" aria-disabled="true"><span class="n">${i+1}</span><span class="t">${esc(x.soon)}</span></a>`});
  const dn=LS.filter(isDone).length,tot=TOT();
  $('#nav').innerHTML=`<div class="nh"><b>Diseño en SolidWorks · Nivel 1</b><small class="by">Módulo 1 · BOJ Automatización y Control</small><div class="bar"><i id="sample-bar"></i></div><small>${dn} de ${tot} lecciones completadas</small></div>`+o;
  $('#sample-bar').style.width=dn/tot*100+'%';$('#pct').textContent=Math.round(dn/tot*100)+' %';$('#pcs').textContent=`${dn} de ${tot} lecciones completadas`;$('#pbar').style.width=dn/tot*100+'%';
}
function disposePractice(){
  VISORS.forEach(v=>v.dispose());VISORS=[];
  document.querySelectorAll('.cmenu').forEach(m=>m.remove());
}
function load(id,focus=false,reset=false){
  clearTimeout(toast.h);$('#toast').classList.remove('show');
  disposePractice();
  $('#zoom')?.close();
  L=LS.find(l=>l.id===id)||LS[0];updateProgress(()=>{
    if(reset)for(const group of [prog.m,prog.q,prog.a])delete group[L.id];
    prog.last=L.id;
  });L.st={};
  try{sessionStorage.setItem(KEY+'-tab',L.id)}catch{}
  render();window.scrollTo(0,0);
  if(focus)$('#lesson-title').focus({preventScroll:true});
  const n=$('#nav'),a=n.querySelector('[aria-current]');
  if(a&&n.clientHeight<n.scrollHeight){const top=a.offsetTop,bottom=top+a.offsetHeight;if(top<n.scrollTop||bottom>n.scrollTop+n.clientHeight)n.scrollTop=top}
  if(a&&n.clientWidth<n.scrollWidth){const r=a.getBoundingClientRect(),nr=n.getBoundingClientRect();if(r.left<nr.left||r.right>nr.right)n.scrollLeft+=r.left-nr.left}
}
function render(){
  const ix=LS.indexOf(L),tot=TOT();
  $('#main').innerHTML=`<div class="lh"><h2 id="lesson-title" tabindex="-1">${esc(L.title)}</h2><span class="tag">Lección ${lessonNo(L)} de ${tot} · Módulo 1</span></div><p class="key">${L.key}</p>
  <div class="lab">${L.win()}<div class="side">${L.side?L.side():''}<div class="box msb"><h3>Misiones <span class="mc" id="mcnt"></span></h3><ul class="ms" id="ms">${L.ms.map((m,i)=>`<li data-i="${i}" class="${mDone(L).includes(i)?'ok':''}"><i>${mDone(L).includes(i)?'✓':''}</i><span>${m[0]}</span></li>`).join('')}</ul><div class="done" id="done" hidden><span>Lección completada</span>${LS[ix+1]?`<a href="#${LS[ix+1].id}">Siguiente: ${esc(LS[ix+1].n)}</a>`:''}</div></div></div></div>
  <div class="cols"><div class="th">${L.th()}<div class="note"><b>En SolidWorks</b>${L.sw}</div><div class="note bad"><b>Error típico</b>${L.err}</div></div>
  <div><div class="box"><h3>Comprueba lo aprendido</h3>${L.q.map(quizHTML).join('')}</div></div></div>
  ${L.shot?shotHTML(L.shot):''}
  <div class="nx">${LS[ix-1]?`<a href="#${LS[ix-1].id}">← ${esc(LS[ix-1].n)}</a>`:'<span></span>'}${LS[ix+1]?`<a href="#${LS[ix+1].id}">${esc(LS[ix+1].n)} →</a>`:''}</div>
  <p class="foot">Simulador didáctico para practicar los temas del manual con la terminología de SolidWorks 2024 en español. El navegador conserva el avance, el cuestionario y las respuestas de las actividades de repaso. Al volver a la lección, el modelo se inicia de nuevo. Con Ctrl+Z puedes deshacer cambios en la práctica. «Repetir lección» borra únicamente los logros y respuestas de la lección abierta.</p><p class="foot">Material de uso personal del alumno: prohibida su copia, reventa o distribución. © 2026 BOJ Automatización &amp; Control. Curso independiente, sin relación con Dassault Systèmes. SOLIDWORKS es una marca registrada de Dassault Systèmes SolidWorks Corporation; las capturas de pantalla se muestran con fines educativos. <a href="/muestras/solidworks/modulo-1-licencias.txt" target="_blank" rel="noopener">Licencias</a></p>`;
  document.title='Lección '+lessonNo(L)+' · '+L.n+' | '+document.querySelector('h1').textContent;
  if(L.mount)runPractice(()=>L.mount());updMs();checkDone();
  const tree=document.querySelector('.sw .fm');
  if(tree && L.g===0){
    const button=document.createElement('button');
    tree.classList.add('is-folded');
    button.className='cad-tree';button.type='button';
    button.setAttribute('aria-expanded','false');button.textContent='Ver árbol';
    button.addEventListener('click',()=>{
      const fold=tree.classList.toggle('is-folded');
      button.textContent=fold?'Ver árbol':'Ocultar árbol';button.setAttribute('aria-expanded',String(!fold));
    });
    document.querySelector('.sw .tit').appendChild(button);
  }
}
function runPractice(action){
  try{return action()}
  catch(error){
    if(!(error instanceof WebGLUnavailable))throw error;
    disposePractice();L.st.unavailable=true;
    const win=$('#swwin'),notice=document.createElement('section');
    notice.className='box lab-fallback';notice.setAttribute('role','status');
    notice.innerHTML=`<h3>Práctica 3D no disponible</h3><p>Esta práctica necesita WebGL2. Para realizar sus misiones, abre el taller en una computadora con un navegador compatible y aceleración gráfica habilitada.</p><p>Desde aquí puedes seguir con ${L.shot?'<a href="#captura-real" data-here>las capturas</a>, ':''}la teoría, el cuestionario y el temario.</p>`;
    win.replaceWith(notice);
    document.querySelectorAll('.lab > .side > :not(.msb)').forEach(el=>el.hidden=true);
    $('#ms').insertAdjacentHTML('beforebegin','<p class="small">La práctica 3D debe estar disponible para avanzar en estas misiones.</p>');
    if(document.activeElement===document.body)$('#lesson-title').focus({preventScroll:true});
  }
}
const shotHTML=s=>`<section class="real" id="captura-real" tabindex="-1"><h3>Así se ve en SolidWorks <small>${esc(s.sub)}</small></h3><div class="rg"><figure>${[].concat(s.src).map((u,i)=>`<button data-zoom="${u}" class="shv"${i?' hidden':''} aria-label="Ampliar captura"><img src="${u}" alt="${esc(s.alt)}" loading="lazy"></button>`).join('')}${[].concat(s.src).length>1?`<div class="shs" role="group" aria-label="Capturas disponibles">${[].concat(s.src).map((u,i)=>`<button data-shv="${i}" class="${i?'':'cur'}" aria-pressed="${!i}">${esc((s.views||[])[i]||'Vista '+(i+1))}</button>`).join('')}</div>`:''}<figcaption>Captura real de SolidWorks 2024 SP3.1 · clic para ampliar</figcaption></figure><div class="sinfo"><p class="need"><b>Para practicar aquí</b><br>La pieza de práctica ya está en el simulador. Para repetir el ejercicio en SolidWorks, sigue estos pasos. Los archivos de Recursos_M1 se entregan con el curso completo.</p>${s.need?`<p class="need"><b>En SolidWorks necesitas</b> ${s.need}</p>`:''}${s.steps?`<h4>Cómo llegar, paso a paso</h4><ol class="steps">${s.steps.map(p=>`<li>${p}</li>`).join('')}</ol>`:''}<h4>Qué mirar en la captura</h4><ul class="pts">${s.pts.map(p=>`<li>${p}</li>`).join('')}</ul>${s.ok?`<p class="okc"><b>Llegaste bien si…</b> ${s.ok}</p>`:''}${s.fix?`<div class="fix"><b>Si no te aparece</b><ul>${s.fix.map(p=>`<li>${p}</li>`).join('')}</ul></div>`:''}</div></div></section>`;
function qOrd(id,i,n){let h=2166136261;for(const c of id+'#'+i)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const o=[...Array(n).keys()];for(let k=n-1;k>0;k--){h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h^(h>>>13))>>>0;const r=h%(k+1);[o[k],o[r]]=[o[r],o[k]]}return o}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2800)}
function updMs(){const e=$('#mcnt');if(e)e.textContent=mDone(L).length+' de '+L.ms.length}
function paintMissions(){
  const completed=mDone(L);
  document.querySelectorAll('#ms li').forEach(li=>{
    const active=completed.includes(Number(li.dataset.i));
    li.classList.toggle('ok',active);
    li.firstElementChild.textContent=active?'✓':'';
  });
  updMs();
}
function checkMs(){
  if(!L||L.st.unavailable)return;
  const done=mDone(L),passed=[];
  L.ms.forEach((mission,i)=>{
    if(done.includes(i))return;
    try{if(mission[1](L.st))passed.push(i)}catch(e){}
  });
  if(!passed.length)return;
  updateProgress(()=>{for(const i of passed)if(!mDone(L).includes(i))mDone(L).push(i)});
  paintMissions();
  let message=L.ms[passed.at(-1)][0].replace(/<[^>]+>/g,'');
  const separator=message.search(/[:(]/);
  if(separator>20)message=message.slice(0,separator);
  message=message.trim();
  if(message.length>64)message=message.slice(0,62).replace(/\s\S*$/,'')+'…';
  toast('Misión cumplida: '+message);
  checkDone();
}
function checkDone(){const d=$('#done');if(d)d.hidden=!isDone(L);nav()}

/* ---------- eventos ---------- */
document.addEventListener('keydown',e=>{
  if(!L||L.st.unavailable||e.defaultPrevented||e.isComposing||e.altKey)return;
  const t=e.target,win=t.closest('#swwin');
  const edit=t.closest('input:not([type=button],[type=checkbox],[type=radio],[type=range]),textarea,[contenteditable],dialog[open]');
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){
    if(edit)return;
    if(L.st.undoAction){e.preventDefault();L.st.undoAction();checkMs()}
    else if(L.keys&&L.keys(e)){e.preventDefault();checkMs()}
    return;
  }
  if(!win&&!(L.id==='parametrico'&&!edit&&(e.ctrlKey||e.metaKey)&&['b','q','s'].includes(e.key.toLowerCase())))return;
  if(e.key==='Escape'&&t.closest('.mod,.dlg'))return;
  const command=(e.ctrlKey||e.metaKey)&&['b','q','s'].includes(e.key.toLowerCase());
  if(e.key!=='Escape'&&t!==$('#gv')&&(!command||t.closest('input,textarea,select,[contenteditable],.mod,.swdlg')))return;
  if(L.keys&&L.keys(e)){e.preventDefault();checkMs()}
});
document.addEventListener('click',e=>{
  const local=e.target.closest('a[data-here]');if(local){e.preventDefault();const el=$(local.hash);el.scrollIntoView();el.focus({preventScroll:true});return}
  const t=e.target.closest('button');if(!t)return;
  if(t.hasAttribute('data-undo-step')&&L?.st.undoAction){L.st.undoAction();checkMs();return}
  if(t.dataset.shv){const f=t.closest('figure'),k=+t.dataset.shv;f.querySelectorAll('.shv').forEach((b,i)=>b.hidden=i!==k);f.querySelectorAll('[data-shv]').forEach((b,i)=>{b.classList.toggle('cur',i===k);b.setAttribute('aria-pressed',i===k)});return}
  if(t.dataset.zoom){let d=$('#zoom');if(!d){d=document.createElement('dialog');d.id='zoom';d.className='zoom';d.setAttribute('aria-label','Captura de SolidWorks ampliada');d.innerHTML='<form method="dialog"><button autofocus>Cerrar ✕</button></form><img alt="">';d.addEventListener('click',e=>{if(e.target===d||e.target.tagName==='IMG')d.close()});document.body.append(d)}const img=d.querySelector('img');img.src=t.dataset.zoom;img.alt=t.querySelector('img').alt;d.showModal();d.addEventListener('close',()=>{if(t.isConnected)t.focus({preventScroll:true})},{once:true});return}
  if(t.dataset.o!=null&&t.closest('.q')){
    const q=t.closest('.q'),i=+q.dataset.q,j=+t.dataset.o,Q=L.q[i];
    if(!qDone(L)[i])updateProgress(()=>{
      const answered=qDone(L);
      if(answered[i])return;
      if(j===Q[2])answered[i]=true;
      setAttempt('quiz',i,j);
    });
    syncQuiz(q,i);
    if(qDone(L)[i]){checkDone();if(isDone(L))toast('¡Lección completada!')}
    return;
  }
  if(L&&!L.st.unavailable&&L.click&&runPractice(()=>L.click(t,e)))checkMs();
});
addEventListener('hashchange',()=>load(location.hash.slice(1),true));
addEventListener('storage',syncStoredProgress);
setInterval(checkMs,300);
// Restaurar el avance en esta pestaña incluso después de actualizar.
const navType=performance.getEntriesByType?.('navigation')[0]?.type;
const reloading=navType?navType==='reload':performance.navigation?.type===1;
let tabLesson='';
if(reloading)try{tabLesson=sessionStorage.getItem(KEY+'-tab')||''}catch{}
load(location.hash.slice(1)||tabLesson||prog.last||LS[0].id,false,false);

const BOJ_SAMPLE = LS.filter(l=>l.g===0);
const lessonId = lesson=>String(LS.indexOf(lesson)+1);
const courseSlug = 'solidworks';
const anchor = document.querySelector('.course-resources');
const menu = document.getElementById('cad-menu');
const closeNav = () => {
  menu.setAttribute('aria-expanded','false');
  $('#nav').classList.remove('cad-visible');
};
menu.addEventListener('click',()=>{
  const opened=$('#nav').classList.toggle('cad-visible');
  menu.setAttribute('aria-expanded',String(opened));
});
$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))closeNav()});
addEventListener('hashchange',closeNav);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeNav();menu.focus()}});
const resetActivity = document.createElement('button');
resetActivity.type='button';
resetActivity.className='cad-restart';
resetActivity.textContent='Repetir lección';
resetActivity.addEventListener('click',()=>{
  if(!L || !confirm('¿Volver a empezar esta lección? Se borrarán sus misiones y respuestas. Las demás lecciones conservarán su avance.'))return;
  load(L.id,true,true);
});
document.querySelector('.top').append(resetActivity);
const completedLessons=()=> LS.filter(isDone).map(lessonId);
const basics = {slug:courseSlug,total:30,ancla:anchor,completadas:completedLessons};


function placeReset(){
  if(matchMedia('(min-width:821px)').matches)anchor.insertBefore(resetActivity,document.getElementById('boj-advance'));
  else document.querySelector('.top').append(resetActivity);
}
matchMedia('(min-width:821px)').addEventListener('change',placeReset);
placeReset();
window.bojModulo?.({...basics,
  lecciones: BOJ_SAMPLE.map(l=>({id:lessonId(l),titulo:l.n})),
  abrir:id=>{const l=BOJ_SAMPLE.find(l=>lessonId(l)===String(id));if(l){
    if(l===L)document.getElementById('lesson-title').scrollIntoView();
    else location.hash=l.id;
  }},
  activa:()=>lessonId(L),
  exportar:()=>({
    formato:'boj-cad-1',curso:courseSlug,
    lecciones:BOJ_SAMPLE.map(l=>({
      id:l.id,
      misiones:[...mDone(l)],
      preguntas:l.q.flatMap((_,i)=>qDone(l)[i]?[i]:[])
    }))
  })
});


const returnLink=anchor.querySelector('a');
const params=new URLSearchParams(location.search);
const target=params.get('checkout')==='impultienda'
  ?new URL('https://boj-'+courseSlug+'-nivel-1.impultienda.ar/')
  :new URL(returnLink.href);
for(const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id']){
  const items=params.getAll(name);
  if(items.length===1&&/^[\p{L}\p{N}][\p{L}\p{N} _|.#()+-]{0,99}$/u.test(items[0]))target.searchParams.set(name,items[0]);
}
returnLink.referrerPolicy='no-referrer';
returnLink.href=target.href;
function endModule(){
  const end=document.querySelector('#main .nx');
  if(!end || !L || L!==BOJ_SAMPLE.at(-1))return;
  const next=document.createElement('button');
  next.className='cad-next';next.type='button';next.textContent='Ver mi avance y continuar →';
  next.addEventListener('click',()=>document.getElementById('boj-advance')?.click());
  end.appendChild(next);
}
addEventListener('hashchange',endModule);
endModule();
})();
