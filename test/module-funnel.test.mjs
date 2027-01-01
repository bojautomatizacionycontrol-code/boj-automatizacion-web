import assert from "node:assert/strict";
import test from "node:test";
import { moduleStep } from "../src/module-funnel.js";
import { firstModules } from "../src/first-modules.js";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

test("La atribución del módulo 1 nunca envía la identidad del alumno, un pedido ni un pago repetido", () => {
  const key = "boj-m1-out-tia-portal-nivel-2";
  const store = new Map([[key, JSON.stringify({time:100})]]);
  const data = [];
  const browser = {navigator:{},va:(event,item)=>data.push(item),sessionStorage:{
    getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k),
  }};
  const step=(name,mode="live",level=2,time=101)=>moduleStep(browser,"tia",level,mode,name,time);
  step("pago_aprobado");step("pago_inicio","demo");step("pago_inicio","live",1);
  browser.navigator.doNotTrack="1";step("pago_inicio");delete browser.navigator.doNotTrack;
  assert.equal(data.length,0);
  step("pago_inicio");step("pago_aprobado");step("pago_aprobado");
  assert.deepEqual(data,["m1_pago_inicio","m1_pago_aprobado"].map(name=>({name,data:{curso:"tia-portal-nivel-2",canal:"boj"}})));
  store.set(key, JSON.stringify({time:100}));step("pago_inicio","live",2,90000000);
  assert.equal(data.length,2);
});
test("Las siete muestras públicas contienen el primer módulo y excluyen generadores de certificados", async () => {
  const entries=Object.entries(firstModules);
  assert.deepEqual(entries.map(([,item])=>item.count),[7,4,2,2,3,4,3]);
  for (const [slug] of entries) {
    const sample = new URL("../public/muestras/"+slug+"/modulo-1.js", import.meta.url);
    const js=await readFile(sample,"utf8");
    assert.match(js,/window\.bojModulo/);
    assert.doesNotMatch(js,/window\.bojCertificado|window\.bojCurso|data:application\/zip/);
  }
});

test("Mi avance ofrece ambos medios en el cuadro del curso correcto, también al completar la última lección", async () => {
  const js = await readFile(new URL("../public/muestras/modulo-boj.js", import.meta.url), "utf8");
  const origin = "https://www.bojautomatizacion.com";
  const courses = [
    ["tia-portal", 23, "bojautomatizacion", "tia-comprar"],
    ["tia-portal-nivel-2", 22, "boj-tia-portal-nivel-2", "tia-comprar"],
    ["tia-portal-nivel-3", 22, "boj-tia-portal-nivel-3", "tia-comprar"],
    ["diagnostico-tia-portal", 20, "boj-diagnostico-tia-portal", "tia-comprar"],
    ["s7-300-400", 26, "boj-diagnostico-s7-300-400", "curso-s7-compra"],
    ["autocad", 30, "boj-autocad-nivel-1", "ac-compra"],
    ["solidworks", 30, "boj-solidworks-nivel-1", "sw-compra"],
  ];
  const campaign = "utm_source=Facebook&utm_medium=paid_social&utm_campaign=Prueba+1&utm_content=Historia&utm_term=PLC&utm_id=83";
  for (const [slug, total, store, anchor] of courses) {
    for (const channel of ["", "checkout=impultienda", "checkout=impultienda&checkout=otro"]) {
      const search = "?" + campaign + "&" + channel + "&email=privado&next=https://otro.example&fbclid=ignorar";
      const expected = channel === "checkout=impultienda"
        ? "https://" + store + ".impultienda.ar/?" + campaign + "#inscripcion"
        : origin + "/cursos/" + slug + "?" + campaign + "#" + anchor;
      const nodes = [];
      const noop = () => {};
      const element = tag => {
        const node = { tag, append: noop, setAttribute: noop, addEventListener: noop, classList: { add:noop, toggle:noop },
          replaceChildren() { nodes.length = 0; }, showModal() { this.open = true; }, close() { this.open = false; } };
        nodes.push(node);
        return node;
      };
      const document = {
        body:{...element("body"),dataset:{}}, head:element("head"), createElement:element, createTextNode: String,
        getElementById:noop, querySelector:noop, querySelectorAll:()=>[], addEventListener:noop,
      };
      const window = {};
      runInNewContext(js, { document, window, location:{origin,search}, URL, URLSearchParams,
        navigator:{doNotTrack:"1"}, setInterval:noop, setTimeout:fn=>fn() });
      const lecciones = Array.from({length:firstModules[slug].count}, (_,i)=>({id:String(i+1),titulo:"Lección "+(i+1)}));
      const ids = lecciones.map(x=>x.id);
      const completadas = ids.slice(0,-1);
      const taller = window.bojModulo({slug,total,lecciones,activa:()=>ids.at(-1),completadas:()=>completadas});
      const dialog = nodes.find(n=>n.tag==="dialog");
      function check() {
        assert.ok(dialog.open);
        const buttons = nodes.filter(n=>n.className==="bs-primary");
        assert.equal(buttons.length,1);
        assert.equal(buttons[0].href,expected);
        assert.equal(buttons[0].referrerPolicy,"no-referrer");
        assert.ok(nodes.some(n=>n.textContent==="Descargar mi avance"));
        assert.ok(nodes.every(n=>!n.href?.includes("/checkout")));
      }
      taller.mostrar();
      check();
      dialog.close();
      completadas.push(ids.at(-1));
      taller.actualizar();
      check();
      assert.ok(nodes.some(n=>n.textContent==="¡Completaste el módulo 1!"));
    }
  }
});
