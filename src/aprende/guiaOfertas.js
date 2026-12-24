import {
  Timer, Power, Waves, Boxes, Workflow, Code2, History, Flashlight,
  BookOpen, ListChecks, Terminal, Crosshair, CircleDot,
} from "lucide-react";
import { s7Course } from "../content.js";
import { autocadCopy } from "../routes/autocad-copy.js";
import { tiaPreviewAnchors } from "../routes/course-tia-links.js";
import timerCapture from "../assets/course-tia-preview/temporizador-ton.jpg";
import timerPage from "../assets/tia-guide-preview/level-1/page-16.jpg";
import tankPage from "../assets/tia-guide-preview/level-2/page-27.jpg";
import classicPage from "../assets/manual-preview/manual-05.jpg";
import classicPlc from "../assets/course-s7-400-planta.webp";
import brida from "../assets/solidworks-cad-flange.webp";
import patternPage from "../assets/solidworks-manual-preview/circular-pattern.webp";
import drawing from "../assets/autocad-hero.webp";
import coordinates from "../assets/autocad-manual-preview/coordinates.webp";

const data = {
  n1: {
    title:["Programa un PLC Siemens","desde cero."],
    lead:"Aprende Ladder con un S7-1200 simulado. Practica en tu navegador sin instalar software ni tener un PLC físico.",
    practices:[[Timer,"Lección 14 · 6 misiones","Arranca el ventilador con retardo"],[Power,"Lección 8 · 7 misiones","Mantén el motor en marcha"]],
    heading:"Del primer contacto a un arranque estrella-triángulo.",
    detail:"Lee el circuito, cambia las señales y comprueba el resultado. Después reproduce el ejercicio en TIA Portal.",
    size:[1366,720], image:timerCapture, caption:"El mismo temporizador en TIA Portal V20",
    pages:46, page:timerPage, preview:"Consulta las instrucciones de Ladder y compara tu lógica con las soluciones de ocho ejercicios.",
    bio:"En el taller sigues el recorrido de una señal desde el pulsador hasta la salida que controla el motor.",
    benefits:["Taller descargable con 23 lecciones en 6 módulos","Guía en PDF con 8 ejercicios resueltos","Proyectos de semáforo y arranque de motor","Avance guardado en tu computadora"],
    last:"¿Listo para tu primer circuito?",
  },
  n2: {
    title:["Convierte voltios","en metros."],
    lead:"Ajusta la señal del sensor de 0 a 10 V. ¿En qué nivel del tanque se activa una alarma?",
    practices:[[Waves,"Lección 8 · 5 misiones","Calcula el nivel con NORM_X y SCALE_X"],[Boxes,"Módulo 4 · 4 misiones","Controla dos motores con un mismo FB"]],
    heading:"Del sensor a la estación de llenado.",
    detail:"Escala señales analógicas, crea bloques reutilizables y coordina el llenado y el tapado de botellas en un S7-1200.",
    size:[1366,704], image:"/imagenes/cursos/tia-portal-nivel-2/escalado-analogico.webp", caption:"Del valor de entrada al nivel en metros en TIA Portal V18",
    pages:44, page:tankPage, preview:"Sigue la señal del transmisor y compara el cálculo del nivel con el programa en Ladder.",
    bio:"Aprende a organizar el programa de una máquina para reutilizar la lógica y localizar una falla en cada motor.",
    benefits:["22 lecciones interactivas en 7 módulos","Guía de 44 páginas con ejercicios y soluciones","Proyectos de mezcladora y estación de llenado","Simulador para practicar sin conexión"],
    last:"¿Qué nivel marca el tanque con 5 V?",
  },
  n3: {
    title:["Programa un taladro","paso a paso."],
    lead:"Inicia el ciclo o avanza por etapas. Observa cómo el taladro sujeta la pieza, baja, sube y la libera.",
    practices:[[Workflow,"Lección 6 · GRAPH","Sigue los cinco pasos del taladro"],[Code2,"Lección 3 · SCL","Compara el control de una cinta en LAD y SCL"]],
    heading:"De la primera secuencia al control de presión.",
    detail:"Combina SCL, GRAPH y PID en un S7-1500. En el proyecto final prueba una estación de bombeo y verifica la entrada de la bomba de reserva.",
    size:[1366,739], image:"/images/tia-nivel-3/tia-5.jpg", caption:"La secuencia del taladro en GRAPH en TIA Portal V20",
    pages:35, page:"/images/tia-nivel-3/guia-4.webp", preview:"Revisa la secuencia de lavado en GRAPH, el horno con PID y una válvula programada en SCL.",
    bio:"Trabaja con secuencias, alarmas y pantallas de operación. Comprueba qué sucede cuando falta una señal durante la puesta en marcha.",
    benefits:["22 lecciones en 8 módulos y 101 misiones","Guía PDF con cinco ejercicios resueltos","88 preguntas para comprobar lo aprendido","Proyecto de bombeo con pruebas de falla"],
    last:"¿Qué señal permite subir al taladro?",
  },
  diag: {
    title:["La CPU está en STOP.","¿Qué pasó?"],
    lead:"Abre el búfer de diagnóstico y busca la causa de la parada en el historial del S7-1500.",
    practices:[[History,"Lección 3 · CPU","Interpreta los LED y el búfer de diagnóstico"],[Flashlight,"Lección 9 · Turno de noche","Investiga por qué se reinicia la CPU"]],
    heading:"Del primer síntoma al informe de guardia.",
    detail:"Distingue una falla de campo de un problema de lógica o de red. Sigue las señales en LAD y comprueba tu diagnóstico con datos del simulador.",
    size:[1920,992], image:"/images/diagnostico-tia-portal/tia-1.webp", caption:"Historial de cambios de estado de la CPU en TIA Portal V20",
    pages:47, page:"/images/diagnostico-tia-portal/guia-5.webp", preview:"Compara el simulador con las fotografías de una CPU 1212C y las capturas de TIA Portal V20.",
    bio:"En el taller investigas fallas de una cinta transportadora y aprendes a documentar las comprobaciones para el siguiente turno.",
    benefits:["20 lecciones en 7 módulos y 98 misiones","Guía de 47 páginas y 12 prácticas de banco","8 casos con soluciones y planillas de trabajo","Tres guardias simuladas con informe"],
    last:"¿Puedes explicar la parada de la CPU?",
  },
  s7: {
    title:["La cinta no arranca.","¿Qué la detiene?"],
    lead:"Toca las tres entradas del S7-300 y detecta cuál bloquea la marcha del motor.",
    practices:[[BookOpen,"Manual en español","Hojear las primeras 8 páginas","#curso-s7-incluye"],[ListChecks,"7 módulos","Explorar el programa de STEP 7 Classic","#curso-s7-programa"]],
    sampleText:"Amplía la captura del simulador y sigue las señales de la cinta. En el manual puedes consultar el método de diagnóstico.",
    heading:"De una cinta detenida a cinco guardias de diagnóstico.",
    detail:"Interpreta los indicadores SF y BF, busca eventos en el búfer de la CPU y localiza fallas en redes PROFIBUS y PROFINET.",
    blocks:["Método de diagnóstico","CPU y memoria","Conexión y respaldos","Diagnóstico de la CPU","Señales de campo","Redes industriales","Guardias de mantenimiento"].map((title,i)=>[title,[s7Course.modules[i]]]),
    faq:s7Course.faq.slice(0,3).map(q=>[q.question,q.answer]),
    size:[1152,648], image:classicPlc, caption:"Equipos Siemens de la familia S7-400",
    pages:186, count:8, page:classicPage, anchor:"#curso-s7-incluye",
    preview:"El manual en español incluye 83 ejercicios y prácticas, 130 preguntas con respuestas y planillas de guardia.",
    bio:"Sigue un método de diagnóstico para localizar la condición que detuvo la máquina y registrar las pruebas de cada guardia.",
    benefits:["26 lecciones en 7 módulos y 140 misiones","Manuales PDF en español y portugués de Brasil","Simulador para trabajar sin conexión","Proyecto de STEP 7 Classic para S7-PLCSIM"],
    last:"¿Por dónde empezarías a buscar la falla?",
  },
  sw: {
    title:["De 6 a 8 agujeros","en una brida."],
    lead:"Cambia la cantidad de agujeros con el botón + y gira la pieza. ¿Qué pasa con el ángulo entre ellos?",
    practices:[[BookOpen,"Manual de SolidWorks","Hojear 15 páginas del manual","#material"],[ListChecks,"6 módulos","Ver los temas y ejercicios","#programa"]],
    sampleText:"Observa cómo se modifica la brida en el taller y revisa el paso a paso del manual. Puedes consultar la muestra sin registrarte.",
    heading:"Del primer croquis al plano de un conjunto.",
    detail:"Controla un boceto con cotas y relaciones. Convierte el perfil en una pieza, monta los componentes y prepara el plano para fabricarlos.",
    blocks:[
      ["Introducción a SolidWorks",["Documentos, unidades e interfaz","Navegación en 3D y reconstrucción"]],
      ["Bocetos y definición geométrica",["Entidades y relaciones","Cota inteligente y grados de libertad"]],
      ["Operaciones básicas y modelo 3D",["Extrusiones, cortes, revoluciones y taladros","Simetrías, matrices y propiedades de masa"]],
      ["Edición y resolución de errores",["Árbol de operaciones y dependencias","Referencias, errores y advertencias"]],
      ["Ensamblajes básicos",["Relaciones de posición e interferencias","Vistas explosionadas y archivos de referencia"]],
      ["Planos y documentación técnica",["Vistas, secciones, escalas y cotas","Listas de materiales y exportación"]],
    ],
    faq:[
      ["¿Puedo comenzar sin experiencia en CAD?","Sí. Empiezas con la interfaz y las herramientas para definir un croquis antes de modelar en 3D."],
      ["¿Qué necesito para practicar?","El taller interactivo se abre en el navegador de tu computadora. Para editar los archivos originales de SolidWorks necesitas el programa y su licencia por separado."],
      ["¿Qué incluye cada forma de compra?","Con Mercado Pago recibes el manual y un ZIP con el taller interactivo de 30 lecciones, prácticas y modelos. En Hotmart el curso figura como «Nivel Principiante» e incluye el PDF, ejercicios y cuestionarios."],
    ],
    size:[1536,1024], image:brida, caption:"Brida con un patrón circular de agujeros",
    pages:222, count:15, page:patternPage, anchor:"#material",
    preview:"Repasa las operaciones con ejemplos ilustrados. Consulta cómo distribuir elementos con una matriz circular.",
    benefits:["Manual en español de 222 páginas","Guías de ejercicios y soluciones por módulo","Modelos para practicar en SolidWorks","Taller interactivo de 30 lecciones con Mercado Pago"],
    last:"¿Quieres ver cómo se construye la brida?",
  },
  cad: {
    title:["Traza un soporte.","Acótalo en 2D."],
    lead:"Dibuja un agujero, crea dos copias y agrega las medidas sin instalar AutoCAD.",
    practices:[[Terminal,"Lección 1","Dibuja tu primera línea","/muestras/autocad/taller#interfaz"],[Crosshair,"Lección 5","Ubica puntos con coordenadas","/muestras/autocad/taller#coordenadas"],[CircleDot,"Lección 16","Traza una brida con chavetero","/muestras/autocad/taller#brida"]],
    heading:"De la línea de comandos a un plano a escala.",
    detail:"Dibuja con precisión, organiza los objetos en capas y prepara un plano de un soporte en L para imprimir en una hoja A4.",
    blocks:autocadCopy.es.modules.map(([title,,...topics])=>[title,topics]),
    faq:[
      ["¿Necesito conocimientos de dibujo técnico?","Puedes empezar desde cero. La primera lección explica el entorno y la línea de comandos."],
      [autocadCopy.es.requirements,autocadCopy.es.software],
      ["¿En qué dispositivo conviene dibujar?","Puedes probar esta portada en tu teléfono. Para resolver los ejercicios de precisión del taller recomendamos una computadora con ratón."],
    ],
    size:[1500,1000], image:drawing, caption:"Dibujo técnico en AutoCAD",
    pages:73, count:15, page:coordinates, anchor:"#material",
    preview:"Practica coordenadas, redondeos y preparación de la hoja de impresión con las imágenes del manual.",
    benefits:["Taller de 30 lecciones en 6 módulos","Manual de 73 páginas en PDF","19 archivos DWG para practicar","Proyecto final con plano de un soporte a escala"],
    last:"¿Listo para trazar tu primera línea?",
  },
};

export function guideFor(id,content,course) {
  const config=data[id];
  const lessons=Boolean(course || id==="cad");
  return {
    blocks:course?.blocks,
    faq:course && [...course.scope,course.faq[0],course.faq[id==="diag"?1:2]],
    count:10, anchor:"#"+tiaPreviewAnchors.pdf,
    ...config, lessons,
    action:lessons ? "Probar "+config.practices.length+" lecciones gratis" : "Ver una muestra del curso",
    practices:config.practices.map(([Icon,tag,title,path],index)=>({
      Icon,tag,title,path:path || (index===0?content.sample:content.extra[1]),
    })),
  };
}
