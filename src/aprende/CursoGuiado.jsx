import FreeModule from "../components/FreeModule.jsx";
import { useEffect } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, MousePointerClick, Plus } from "lucide-react";
import { contact } from "../content.js";
import { tiaPreviewAnchors } from "../routes/course-tia-links.js";
import { products, ars } from "./cursos.js";
import instructor from "../assets/walter-boj-avatar-field.jpeg";
import logo from "../assets/boj-logo-real-cropped.png";
import { guideFor } from "./guiaOfertas.js";
import "./guiado.css";

function Materials({url,cover,course}) {
  return <div className="gu-material">
    <div className="gu-books" aria-hidden="true">
      <img loading="lazy" decoding="async" width="1100" height="1556" src={course.page} alt=""/><img loading="lazy" decoding="async" width="1100" height="1556" src={cover} alt=""/>
    </div>
    <div><h3>{course.lessons && course.count===10?"Guía":"Manual"} de {course.pages} páginas</h3>
    <p>{course.preview}</p>
    <a href={url(course.anchor)}>Hojear {course.count} páginas <ArrowUpRight size={16}/></a></div>
  </div>;
}

function authorFor(id,course) {
  if (id==="sw") return {
    name:"Sabrina Daniela Chaile", role:"Autora del manual", note:"Diseñadora industrial · Autora del manual",
    bio:"Diseñadora industrial. En el manual te guía desde las primeras relaciones de un croquis hasta el armado de un conjunto y su documentación técnica.",
    initials:"SC",
  };
  if (id==="cad") return {
    name:"BOJ Automatización y Control", role:"Formación técnica", note:"Taller de dibujo técnico en 2D",
    bio:"Cada práctica tiene una tarea de dibujo concreta. Aprende a situar puntos, copiar geometrías y acotar un plano. Usa los archivos DWG para continuar en AutoCAD.",
    initials:"BOJ",
  };
  return {
    name:contact.responsible, role:"Tu instructor", note:"Más de 15 años en automatización industrial",
    bio:"Más de 15 años de experiencia en mantenimiento, programación y diagnóstico de PLC Siemens. "+course.bio,
    photo:instructor, profile:contact.linkedin,
  };
}
function Avatar({author}) {
  return author.photo?<img width="166" height="166" src={author.photo} alt="" decoding="async" fetchPriority="low"/>:<span aria-hidden="true" className="gu-monogram">{author.initials}</span>;
}

export default function CursoGuiado({id, onPractice, onBuy, url, content, video, Demo, syllabus}) {
  const product=products[id];
  const course=guideFor(id,content,syllabus);
  const author=authorFor(id,course);
  const [brand,level]=content.label.split(" · ");
  const delivery=id==="s7"?"Recibes por correo el enlace al ZIP con los manuales, el simulador y el proyecto.":"Recibes los enlaces al ZIP y al PDF por correo al aprobarse el pago.";
  useEffect(()=>{
    // The page can mount after the browser has tried to resolve a deep link.
    const hash=window.location.hash.slice(1);
    if(hash)document.getElementById(hash)?.scrollIntoView();
  },[]);
  return <div className="boj-camp gu-page">
    <header className="gu-head"><div className="gu-wrap">
      <a href="#inicio" aria-label="BOJ · Inicio"><img width="139" height="44" src={logo} alt="BOJ Automatización y Control"/></a>
      <nav aria-label="Secciones del curso"><a href="#practicas">Módulo 1 gratis</a><a href="#programa">Programa</a><a href="#preguntas">Preguntas</a></nav>
      <a href="#curso" className="gu-price-link">Ver precio <ArrowDown size={16}/></a>
    </div></header>
    <main id="main-content">
      <section id="inicio" className="gu-hero"><div className="gu-wrap">
        <div className="gu-intro">
          <p className="gu-label">{brand} <i/> {level}</p>
          <h1>{course.title[0]} <span>{course.title[1]}</span></h1>
          <p>{course.lead}</p>
        </div>
        <Demo id={id}/>
        <div className="gu-entry">
          <a className="boj-camp-cta" href="#practicas">Probar el módulo 1 gratis <ArrowRight size={19}/></a>
          <a className="gu-author" href="#instructor"><Avatar author={author}/><span><b>{author.name}</b>{author.note}</span></a>
        </div>
      </div></section>
      <div className="gu-stats"><div className="gu-wrap">
        {[...content.features,id==="s7"?"Español y portugués":"En español"].map(t=><span key={t}><Check size={17}/>{t}</span>)}
      </div></div>
      <section id="practicas" className="gu-pale"><div className="gu-wrap gu-row">
        <div className="gu-try">
          <FreeModule slug={product.slug} guided onStart={onPractice} />
          <h2>{course.lessons ? "Dos prácticas adicionales" : "Manual y programa del curso"}</h2>
          <p>{course.sampleText || (id==="cad"? "Elige un dibujo y sigue los comandos. Para trabajar con precisión en el taller, usa una computadora con ratón.":"Explora otras lecciones del curso. Estas prácticas son independientes del primer módulo.")}</p>
          {course.practices.map(({Icon,tag,title,path})=>
            <a key={path} href={url(path)} onClick={()=>onPractice()} className="gu-lesson">
              <Icon size={23}/><span><small>{tag}</small>{title}</span><ArrowRight size={19}/>
            </a>)}
        </div>
        {video}
      </div></section>
      <section id="programa" className="gu-white"><div className="gu-wrap gu-row">
        <div className="gu-learn"><p className="gu-label">EL CURSO COMPLETO</p>
          <h2>{course.heading}</h2>
          <p>{course.detail}</p>
          <div className="gu-modules">{course.blocks.map(([title,list],i)=>
            <details key={title}><summary><span>{'0'+(i+1)}</span>{title}<Plus size={19}/></summary>
              <ul>{list.map(l=><li key={l}>{l}</li>)}</ul>
            </details>)}</div>
        </div>
        <div className="gu-show">
          <figure><a href={course.image} target="_blank" rel="noopener" aria-label={"Ampliar imagen · "+course.caption}><img loading="lazy" decoding="async" width={course.size[0]} height={course.size[1]} src={course.image} alt={course.caption}/><span><ArrowUpRight size={18}/></span></a>
          <figcaption>{course.caption}</figcaption></figure>
          <Materials url={url} cover={content.cover} course={course}/>
        </div>
      </div></section>
      <section id="instructor"><div className="gu-wrap gu-bio">
        <Avatar author={author}/>
        <div><p className="gu-label">{author.role}</p><h2>{author.name}</h2>
        <p>{author.bio}</p>
        {author.profile&&<a href={author.profile} target="_blank" rel="noreferrer">Ver perfil profesional <ArrowUpRight size={16}/></a>}</div>
      </div></section>
      <section id="curso"><div className="gu-wrap gu-row">
        <div><p className="gu-label">{content.label}</p><h2>Todo listo para practicar a tu ritmo.</h2>
        <ul>{[...course.benefits, id==="sw" ? "Certificado de BOJ en el taller de Mercado Pago o por soporte para Hotmart" : "Certificado de BOJ al completar todas las lecciones"].map(t=><li key={t}><Check size={17}/>{t}</li>)}</ul></div>
        <div className="gu-pay">
          <p><span className="gu-mobile-name">{product.name}</span>Argentina · Mercado Pago</p><strong>{ars(product.ars)}</strong>
          <p>Hasta 3 cuotas. Los intereses dependen de tu tarjeta.</p>
          {onBuy?<button className="boj-camp-cta" type="button" onClick={onBuy}>{id==="n1"||id==="n2"||id==="n3"?"Comprar el "+level:"Comprar el curso"} <ArrowRight size={18}/></button>:<a className="boj-camp-cta" href={url("#"+(content.priceAnchor || tiaPreviewAnchors.purchase))}>Ver opciones de compra <ArrowRight size={18}/></a>}
          <small>{delivery}</small>
          <a href={url('#'+(content.priceAnchor || tiaPreviewAnchors.purchase))}><Globe2 size={17}/> {id==="sw"?"Manual y ejercicios en Hotmart":"Internacional · Hotmart"} · USD {product.usd} <ArrowRight size={16}/></a>
        </div>
      </div></section>
      <section id="preguntas" className="gu-white"><div className="gu-wrap gu-row">
        <div><p className="gu-label">ANTES DE COMPRAR</p><h2>Preguntas frecuentes</h2>
        <a href="/contacto" className="gu-contact">Consultar a BOJ <ArrowUpRight size={17}/></a></div>
        <div className="gu-questions">
          {[...course.faq,
            ["¿Cómo conservo mi avance del módulo gratuito?", "Abre «Mi avance» o «Continuar» si terminaste el módulo. Pulsa «Descargar mi avance». Abre el taller completo, entra en «Mi avance» y selecciona «Importar avance del módulo 1». Elige el archivo que guardaste." + (id==="sw"?" En SolidWorks, el taller completo se incluye con Mercado Pago.":"")],
            ["¿Cómo obtengo el certificado?", id==="sw"
              ? <>Si compraste con Mercado Pago, completa las 30 lecciones del taller y abre «Certificado» para generar tu PDF. Si compraste en Hotmart, completa los 6 módulos y <a href={url("#certificado-hotmart")}>solicita tu certificado a BOJ</a>. Soporte verifica la compra y la finalización antes de enviarlo al correo de compra. Es una constancia privada de BOJ.</>
              : "Con Mercado Pago o Hotmart, completa el taller, abre «Certificado» y pulsa «Generar certificado». Escribe tu nombre y guarda tu PDF en español. Es una constancia privada de BOJ. El módulo gratuito por sí solo no da derecho al certificado."],
            ["¿Dónde recibo el material?", "Con Mercado Pago recibes los enlaces por correo cuando se aprueba el pago. Tienes 7 días para descargar los archivos y puedes renovar los enlaces desde «Recuperar mi acceso». Con Hotmart accedes al material de esa edición desde tu cuenta de comprador."]].map(([q,a])=>
          <details key={q}><summary>{q}<ChevronDown size={18}/></summary><p>{a}</p></details>)}
          <details><summary>¿Cómo solicito un reembolso?<ChevronDown size={18}/></summary><p>Consulta las condiciones según tu medio de pago en <a href="/reembolsos#mercado-pago">Mercado Pago</a> o <a href="/reembolsos#hotmart">Hotmart</a>.</p></details>
        </div>
      </div></section>
      <aside className="gu-last"><div className="gu-wrap"><h2>{course.last}</h2><a className="boj-camp-cta" href="#practicas">Probar el módulo 1 gratis <MousePointerClick size={18}/></a><a className="boj-camp-link" href="#curso">Ver precio <ArrowRight size={17}/></a></div></aside>
    </main>
    <footer className="boj-camp-wrap boj-camp-foot"><span>BOJ Automatización y Control</span><a href="/cursos">Todos los cursos</a><a href={url(product.url)}>Ficha completa</a><a href="/privacidad">Privacidad</a><a href="/terminos">Términos</a></footer>
  </div>
}
