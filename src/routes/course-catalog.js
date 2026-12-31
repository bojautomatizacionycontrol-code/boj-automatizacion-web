import factoryCover from "../assets/fabrica-nivel-0.png";
import { zeroSample } from "./nivel-cero-enlaces.js";
import autocadCourseCover from "../assets/autocad-hero.webp";
import { offer, tiaLevelOnePrice, tiaLevelTwoPrice, tiaLevelThreePrice, tiaDiagnosisPrice } from "../content.js";
import courseS7400Visual from "../assets/course-s7-400.jpg";
import courseTiaPortalVisual from "../assets/tia-portal-nivel-1-hero.webp";
import courseTiaLevelTwoVisual from "../assets/tia-portal-nivel-2-hero.webp";
import courseTiaDiagnosisVisual from "../assets/diagnostico-tia-s7-1500.webp";
import solidworksCourseCover from "../assets/solidworks-cad-housing.webp";
import { whatsappUrl } from "../app/shared-eager.jsx";
import { tiaLevelTwoPaths, tiaLevelThreePaths, tiaDiagnosisPaths } from "./route-families.js";

const courseTiaLevelThreeVisual = "/images/tia-nivel-3/sim-5.webp";
export const courseCardImageDimensions = {
  [courseTiaPortalVisual]: { width: 1600, height: 900 },
  [courseTiaLevelTwoVisual]: { width: 1600, height: 900 },
  [courseTiaLevelThreeVisual]: { width: 1600, height: 900 },
  [courseTiaDiagnosisVisual]: { width: 1152, height: 648 },
  [factoryCover]: { width: 1072, height: 605 },
  [autocadCourseCover]: { width: 1500, height: 1000 },
  [solidworksCourseCover]: { width: 1152, height: 648 },
};
const s7Price = `${offer.course.priceCurrency} ${offer.course.priceValue}`;
const autocadPrice = "USD 29";
const solidworksPrice = "USD 29";
const solidworksModules = 6;
const solidworksPages = 222;
const trainingWhatsApp = whatsappUrl("Hola, escribo desde la web de BOJ para consultar por capacitación técnica industrial.");

const tiaLevels = [
  { image: courseTiaPortalVisual, paths: { es: "/cursos/tia-portal", en: "/en/courses/tia-portal", pt: "/pt/cursos/tia-portal" },
    lessons: 23, modules: 6, version: "V18", orLater: true, cpu: "S7-1200\u00a0· 1214C", pages: 46, price: tiaLevelOnePrice },
  { image: courseTiaLevelTwoVisual, paths: tiaLevelTwoPaths,
    lessons: 22, modules: 7, version: "V18", cpu: "S7-1200\u00a0· 1214C", pages: 44, price: tiaLevelTwoPrice },
  { image: courseTiaLevelThreeVisual, paths: tiaLevelThreePaths,
    lessons: 22, modules: 8, version: "V20", cpu: "S7-1500\u00a0· 1511-1 PN", pages: 35, price: tiaLevelThreePrice },
];

const tiaDiagnosis = {
  image: courseTiaDiagnosisVisual, paths: tiaDiagnosisPaths,
  lessons: 20, modules: 7, version: "V20", cpu: "S7-1200 / S7-1500", pages: 47, price: tiaDiagnosisPrice,
};

const tiaCardCopy = {
  es: {
    diagnostics: "Diagnóstico", level: "Nivel", action: "Ver Nivel", pages: "páginas", later: "o superior",
    labels: ["Lecciones", "Módulos", "TIA Portal", "CPU Siemens", "Guía PDF", "Precio en USD"],
    topics: ["Fundamentos de LAD", "Analógicas, bloques FC/FB y secuencias", "SCL, GRAPH y puesta en marcha"],
    diagnosis: {
      title: "Diagnóstico y mantenimiento de PLC en TIA Portal",
      subtitle: "Fallas de campo, lógica LAD y redes PROFINET",
      actionLabel: "Ver curso y muestras",
      bullets: [
        "Investiga por qué se detiene una cinta transportadora en 98 misiones interactivas.",
        "Resuelve tres guardias de mantenimiento y redacta un informe por turno.",
        "Practica el método de diagnóstico y resuelve dos casos adicionales gratis.",
      ],
    },
    bullets: [
      ["Crea tu primer proyecto y practica con contactos, bobinas y temporizadores.", "Programa un semáforo peatonal y un arranque estrella-triángulo."],
      ["Convierte la señal de un sensor en el nivel de un tanque y reutiliza bloques de motor.", "Coordina una mezcladora y una estación de llenado y tapado de botellas."],
      ["Regula la presión de una estación de bombeo con PID y supervisa el proceso en WinCC Unified.", "Simula fallas, verifica la bomba de reserva y genera un acta de pruebas."],
    ],
  },
  en: {
    diagnostics: "Diagnostics", level: "Level", action: "View Level", pages: "pages", later: "or later",
    labels: ["Lessons", "Modules", "TIA Portal", "Siemens CPU", "PDF guide", "Price in USD"],
    topics: ["LAD fundamentals", "Analog signals, FC/FB blocks and sequences", "SCL, GRAPH and commissioning"],
    diagnosis: {
      title: "PLC diagnostics and maintenance in TIA Portal",
      subtitle: "Field faults, ladder logic and PROFINET networks",
      actionLabel: "Explore course",
      bullets: [
        "Find out why a conveyor stops in 98 interactive missions.",
        "Work through three maintenance shifts and write a report for each one.",
        "Try the first module and two additional troubleshooting cases for free.",
      ],
    },
    bullets: [
      ["Create your first project and practice using contacts, coils and timers.", "Program a pedestrian crossing and a star-delta starter."],
      ["Scale a sensor signal to show tank level and reuse motor blocks.", "Sequence a mixer and a bottle filling and capping station."],
      ["Control pumping station pressure with PID and monitor it in WinCC Unified.", "Simulate faults, check the standby pump and generate a test report."],
    ],
  },
  pt: {
    diagnostics: "Diagnóstico", level: "Nível", action: "Ver Nível", pages: "páginas", later: "ou superior",
    labels: ["Lições", "Módulos", "TIA Portal", "CPU Siemens", "Guia PDF", "Preço em USD"],
    topics: ["Fundamentos de LAD", "Sinais analógicos, blocos FC/FB e sequências", "SCL, GRAPH e comissionamento"],
    diagnosis: {
      title: "Diagnóstico e manutenção de CLPs no TIA Portal",
      subtitle: "Falhas de campo, lógica LAD e redes PROFINET",
      actionLabel: "Ver curso e amostras",
      bullets: [
        "Investigue a parada de uma esteira transportadora em 98 missões interativas.",
        "Resolva os casos de três turnos de manutenção e prepare um relatório por turno.",
        "Pratique o diagnóstico no primeiro módulo e em dois casos extras gratuitos.",
      ],
    },
    bullets: [
      ["Crie seu primeiro projeto e pratique com contatos, bobinas e temporizadores.", "Programe um semáforo de pedestres e uma partida estrela-triângulo."],
      ["Converta o sinal de um sensor em nível do tanque e reutilize blocos de motor.", "Controle um misturador e uma estação de envase e fechamento de garrafas."],
      ["Regule a pressão de uma estação de bombeamento com PID e monitore o processo no WinCC Unified.", "Simule falhas, verifique a bomba reserva e gere um relatório de testes."],
    ],
  },
};

export const catalogCopy = {
  es: {
    heading: "Cursos de PLC Siemens, SolidWorks y AutoCAD",
    intro: "Prueba el primer módulo de cualquiera de los ocho cursos sin registrarte ni usar una tarjeta. Si empiezas desde cero, recorre la fábrica virtual del Nivel 0. Al completar el curso de pago, puedes obtener tu certificado de BOJ en PDF.",
    navLabel: "Elegir un curso", compare: "Comparar cursos", anchor: "cursos-disponibles",
    program: "Programar en TIA Portal", diagnose: "Diagnosticar fallas", design: "Dibujo y diseño CAD",
    priceNote: "Los precios en dólares corresponden a Hotmart. En Argentina también puedes pagar en pesos con Mercado Pago. Consulta el precio y los materiales de cada opción en la página del curso.",
    help: "¿Qué curso se adapta a tu trabajo?",
    support: "Cuéntanos qué equipo utilizas y qué necesitas resolver. Te ayudamos a elegir una formación para ti o para tu equipo.",
    contact: "Consultar por WhatsApp", contactHref: trainingWhatsApp,
    classic: {
      title: "Diagnóstico y resolución de fallas en PLC Siemens S7-300/400",
      subtitle: "STEP 7 Classic y SIMATIC Manager",
      summary: "26 lecciones · 7 módulos",
      path: "/cursos/s7-300-400", actionLabel: "Ver curso S7-300/400",
      data: [["Lecciones", "26"], ["Módulos", "7"], ["Misiones", "140"], ["Material", "Simulador y PDF"], ["Idiomas", "Español y portugués de Brasil"], ["Precio en USD", s7Price]],
      bullets: [
        "Investiga por qué la CPU está en STOP e interpreta los LED SF y BF y el búfer de diagnóstico.",
        "Practica sin conexión en el navegador, sin instalar STEP 7 ni conectar un PLC.",
        "Incluye un proyecto para STEP 7 Classic con fuentes AWL para practicar en S7-PLCSIM.",
      ],
    },
    autocad: {
      title: "Dibujo en AutoCAD · Nivel 1",
      summary: "30 lecciones · 6 módulos",
      subtitle: "Dibujo 2D, capas, cotas e impresión", quickName: "AutoCAD · Planos en 2D",
      path: "/cursos/autocad", actionLabel: "Ver material y precio",
      data: [["Lecciones", "30"], ["Módulos", "6"], ["Manual PDF", "73 páginas"], ["Archivos DWG", "19"], ["Idioma", "Español"], ["Precio en USD", autocadPrice]],
      bullets: [
        "Dibuja una brida y prepara el plano de un soporte en A4 a escala 1:1.",
        "Practica en el taller interactivo y compara tus dibujos con los solucionarios.",
      ],
    },
    solidworks: {
      image: solidworksCourseCover,
      title: "Diseño en SolidWorks · Nivel 1",
      summary: `${solidworksModules} módulos · PDF de ${solidworksPages} páginas`,
      subtitle: "Croquis, piezas, ensamblajes y planos", quickName: "SolidWorks · Piezas y ensamblajes",
      path: "/cursos/solidworks", actionLabel: "Ver material y precio",
      data: [["Módulos", String(solidworksModules)], ["Manual PDF", `${solidworksPages} páginas`], ["Idioma", "Español"], ["Precio en USD", solidworksPrice]],
      bullets: [
        "Practica con guías y solucionarios por módulo. Incluye 30 días de soporte por correo.",
        "Genera tu certificado en el taller de 30 lecciones de Mercado Pago o solicítalo a BOJ al completar los 6 módulos de Hotmart.",
      ],
    },
  },
  en: {
    heading: "Siemens PLC, SolidWorks and AutoCAD courses",
    intro: "Try the first module of any course for free in Spanish. No registration or card required. Complete the paid course to get a BOJ certificate. The full S7-300/400 simulator and manuals are also available in Brazilian Portuguese.",
    navLabel: "Choose a course", compare: "Compare courses", anchor: "en-courses-available",
    program: "Program in TIA Portal", diagnose: "Troubleshoot PLCs", design: "CAD drafting and design",
    priceNote: "USD prices are for Hotmart. In Argentina, check each course page for payment in pesos with Mercado Pago.",
    help: "Which course fits your work?",
    support: "Tell us what equipment you use and what you need to solve. We can help you choose training for yourself or your team.",
    contact: "Ask about training", contactHref: "/en/contact",
    classic: {
      title: "Industrial diagnostics for Siemens S7-300/400",
      subtitle: "STEP 7 Classic and SIMATIC Manager",
      summary: "26 lessons · 7 modules",
      path: "/en/courses/s7-300-400", actionLabel: "View S7-300/400 course",
      data: [["Lessons", "26"], ["Modules", "7"], ["Missions", "140"], ["Materials", "Simulator and PDFs"], ["Languages", "Spanish and Brazilian Portuguese"], ["Price in USD", s7Price]],
      bullets: [
        "Find out why the CPU is in STOP and interpret the SF and BF LEDs and the diagnostic buffer.",
        "Practice offline in your browser without installing STEP 7 or connecting a PLC.",
        "Includes a STEP 7 Classic project with AWL source files for practice in S7-PLCSIM.",
      ],
    },
    autocad: {
      title: "AutoCAD Drafting · Level 1",
      summary: "30 lessons · 6 modules",
      subtitle: "2D drafting, layers, dimensions and plotting", quickName: "AutoCAD · 2D drawings",
      path: "/en/courses/autocad", actionLabel: "View materials and price",
      data: [["Lessons", "30"], ["Modules", "6"], ["PDF manual", "73 pages"], ["DWG files", "19"], ["Language", "Spanish"], ["USD price", autocadPrice]],
      bullets: [
        "Draw a flange and lay out a bracket on an A4 sheet at 1:1 scale.",
        "Practice in the interactive workshop and check your drawings against the solutions.",
      ],
    },
    solidworks: {
      image: solidworksCourseCover,
      title: "SolidWorks Design · Level 1",
      summary: `${solidworksModules} modules · ${solidworksPages}-page PDF`,
      subtitle: "Sketches, parts, assemblies and drawings", quickName: "SolidWorks · Parts and assemblies",
      path: "/en/courses/solidworks", actionLabel: "View materials and price",
      data: [["Modules", String(solidworksModules)], ["PDF manual", `${solidworksPages} pages`], ["Language", "Spanish"], ["Price in USD", solidworksPrice]],
      bullets: [
        "Work through practice guides and solutions for each module. Includes 30 days of email support.",
        "Generate your certificate in the 30-lesson Mercado Pago workshop or request it from BOJ after completing all 6 Hotmart modules.",
      ],
    },
  },
  pt: {
    heading: "Cursos de CLP Siemens, SolidWorks e AutoCAD",
    intro: "Experimente o primeiro módulo de qualquer curso grátis, em espanhol, sem cadastro nem cartão. Ao concluir o curso pago, você pode obter o certificado BOJ. O simulador completo e os manuais de S7-300/400 também estão disponíveis em português do Brasil.",
    navLabel: "Escolher um curso", compare: "Comparar cursos", anchor: "pt-cursos-disponiveis",
    program: "Programar no TIA Portal", diagnose: "Diagnosticar falhas", design: "Desenho e projeto CAD",
    priceNote: "Os preços em USD são da Hotmart. Na Argentina, consulte a página de cada curso para saber se é possível pagar em pesos pelo Mercado Pago.",
    help: "Qual curso atende às suas necessidades?",
    support: "Conte quais equipamentos você usa e o que precisa resolver. Ajudamos a escolher a capacitação para você ou sua equipe.",
    contact: "Consultar sobre capacitação", contactHref: "/pt/contato",
    classic: {
      title: "Diagnóstico industrial para Siemens S7-300/400",
      subtitle: "STEP 7 Classic e SIMATIC Manager",
      summary: "26 aulas · 7 módulos",
      path: "/pt/cursos/s7-300-400", actionLabel: "Ver curso S7-300/400",
      data: [["Aulas", "26"], ["Módulos", "7"], ["Missões", "140"], ["Material", "Simulador e PDFs"], ["Idiomas", "Espanhol e português do Brasil"], ["Preço em USD", s7Price]],
      bullets: [
        "Descubra por que a CPU está em STOP e interprete os LEDs SF e BF e o buffer de diagnóstico.",
        "Pratique offline no navegador, sem instalar o STEP 7 nem conectar um CLP.",
        "Inclui um projeto para STEP 7 Classic com arquivos-fonte AWL para praticar no S7-PLCSIM.",
      ],
    },
    autocad: {
      title: "Desenho no AutoCAD · Nível 1",
      summary: "30 aulas · 6 módulos",
      subtitle: "Desenho 2D, camadas, cotas e impressão", quickName: "AutoCAD · Desenhos em 2D",
      path: "/pt/cursos/autocad", actionLabel: "Ver material e preço",
      data: [["Aulas", "30"], ["Módulos", "6"], ["Manual em PDF", "73 páginas"], ["Arquivos DWG", "19"], ["Idioma", "Espanhol"], ["Preço em USD", autocadPrice]],
      bullets: [
        "Desenhe uma flange e prepare o desenho de um suporte em A4 na escala 1:1.",
        "Pratique na oficina interativa e compare seus desenhos com as soluções.",
      ],
    },
    solidworks: {
      image: solidworksCourseCover,
      title: "Design em SolidWorks · Nível 1",
      summary: `${solidworksModules} módulos · PDF de ${solidworksPages} páginas`,
      subtitle: "Esboços, peças, montagens e desenhos", quickName: "SolidWorks · Peças e montagens",
      path: "/pt/cursos/solidworks", actionLabel: "Ver material e preço",
      data: [["Módulos", String(solidworksModules)], ["Manual PDF", `${solidworksPages} páginas`], ["Idioma", "Espanhol"], ["Preço em USD", solidworksPrice]],
      bullets: [
        "Pratique com guias e soluções por módulo. Inclui 30 dias de suporte por e-mail.",
        "Gere o certificado na oficina de 30 aulas pelo Mercado Pago ou solicite à BOJ ao concluir os 6 módulos da Hotmart.",
      ],
    },
  },
};

export function courseGroups(language) {
  const page = catalogCopy[language];
  const copy = tiaCardCopy[language];
  const languageNote = language === "en" ? "Course and guide in Spanish" : language === "pt" ? "Curso e guia em espanhol" : null;
  const details = ({ image, paths, lessons, modules, version, orLater, cpu, pages, price }) => {
    const values = [lessons, modules, orLater ? version + " " + copy.later : version, cpu, pages + " " + copy.pages, price];
    const [lessonLabel, moduleLabel] = copy.labels;
    const summary = `${lessons} ${lessonLabel.toLowerCase()} · ${modules} ${moduleLabel.toLowerCase()}`;
    return { image, path: paths[language], price, languageNote, summary, tia: true, data: copy.labels.map((label, i) => [label, values[i]]) };
  };
  const levels = tiaLevels.map((level, index) => ({
    ...details(level), title: "TIA Portal",
    shortTitle: `TIA Portal · ${copy.level} ${index + 1}`, topic: copy.topics[index],
    subtitle: `${copy.level} ${index + 1} · ${copy.topics[index]}`,
    actionLabel: `${copy.action} ${index + 1}`,
    bullets: copy.bullets[index],
  }));
  if (language === "es") levels.unshift({
    path: "/cursos/automatizacion-desde-cero", image: factoryCover, price: "USD 29", quickName: "Nivel 0 · Desde cero",
    title: "Automatización industrial · Nivel 0", shortTitle: "Automatización · Nivel 0",
    summary: "59 lecciones · 12 módulos", subtitle: "8 lecciones gratis y certificado al completar el curso",
    actionLabel: "Ver Nivel 0", sample: zeroSample,
    data: [["Lecciones", "59"], ["Módulos", "12"], ["Módulo gratis", "1 de 12"], ["Certificado", "BOJ"], ["Idioma", "Español"], ["Precio en USD", "USD 29"]],
    bullets: ["Recorre una embotelladora virtual y descubre cómo trabaja cada equipo.", "Crea tu primer programa en TIA Portal paso a paso."],
  });
  return [
    { title: page.program, icon: "MonitorCog", courses: levels },
    { title: page.diagnose, icon: "FileSearch", courses: [
      { ...page.classic, shortTitle: `${copy.diagnostics} S7-300/400`, image: courseS7400Visual, price: s7Price, quickName: "S7-300/400 · STEP 7 Classic" },
      { ...details(tiaDiagnosis), ...copy.diagnosis, shortTitle: `${copy.diagnostics} TIA Portal`, topic: "S7-1200/1500 · PROFINET", anchor: "diagnostico-tia", quickName: "S7-1200/1500 · TIA Portal V20" },
    ] },
    { title: page.design, icon: "Settings", courses: [
      { ...page.solidworks, shortTitle: `SolidWorks · ${copy.level} 1`, price: solidworksPrice },
      { ...page.autocad, shortTitle: "AutoCAD · " + copy.level + " 1", image: autocadCourseCover, price: autocadPrice },
    ] },
  ];
}
