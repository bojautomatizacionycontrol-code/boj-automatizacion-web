import { autocadLevel, diagnosisLevel, prices, s7Level, arsPerUsd } from "../../shared/tia-prices.js";
import { solidworksPrice } from "../../shared/solidworks.js";

export const products = Object.freeze(Object.fromEntries([
  ["n1","TIA Portal · Nivel 1","tia-portal",1],
  ["n2","TIA Portal · Nivel 2","tia-portal-nivel-2",2],
  ["n3","TIA Portal · Nivel 3","tia-portal-nivel-3",3],
  ["diag","Diagnóstico en TIA Portal","diagnostico-tia-portal",diagnosisLevel,"diagnosis"],
  ["s7","Diagnóstico S7-300/400","s7-300-400",s7Level,"s7"],
  ["sw","SolidWorks · Nivel 1","solidworks",1],
  ["cad","AutoCAD · Nivel 1","autocad",autocadLevel,"autocad"],
].map(([id,name,slug,level,feature])=>{
  const product=id==="sw"?"solidworks":"tia";
  const ars=product==="solidworks"?solidworksPrice:prices[level];
  return [id,Object.freeze({id,name,slug,level,feature,product,ars,usd:ars/arsPerUsd,url:"/cursos/"+slug,path:"/aprende/"+slug})];
})));

const courses=Object.values(products);
export const landingPaths=courses.map(p=>p.path);
export const landingFor=route=>courses.find(p=>p.path===route);
export const ars=amount=>"ARS "+amount.toLocaleString("es-AR");
