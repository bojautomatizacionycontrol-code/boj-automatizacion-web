import { focusHashTarget } from "../accessibility.js";
import { tiaLevelOnePrice, tiaLevelTwoPrice, tiaLevelThreePrice, tiaDiagnosisPrice } from "../content.js";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { englishCourses, portugueseCourses } from "../i18n.js";
import heroCursos from "../assets/hero-cursos.jpg";
import courseS7400Visual from "../assets/course-s7-400.jpg";
import courseTiaPortalVisual from "../assets/course-tia-portal.jpg";
import solidworksCourseCover from "../assets/solidworks-manual-preview/cover.webp";
import { M2Picture, whatsappUrl } from "../app/shared-eager.jsx";
import { tiaLevelTwoPaths, tiaLevelThreePaths, tiaDiagnosisPaths } from "./route-families.js";
import { Hero, Icon } from "./shared.jsx";

const courseTiaLevelTwoVisual = "/muestras/tia-portal-nivel-2/img/tia-analog-entrada.jpg";
const courseTiaLevelThreeVisual = "/images/tia-nivel-3/sim-5.webp";
const courseTiaDiagnosisVisual = "/images/diagnostico-tia-portal/sim-1.webp";
const courseCardImageDimensions = {
  [courseTiaLevelThreeVisual]: { width: 1600, height: 900 },
  [courseTiaDiagnosisVisual]: { width: 1600, height: 900 },
  [solidworksCourseCover]: { width: 1101, height: 1556 },
  [courseTiaLevelTwoVisual]: { width: 1366, height: 768 },
};

const coursesTrainingBenefits = [
  {
    icon: "Factory",
    title: "Casos reales de planta",
    text: "Enfoque aplicado a fallas, síntomas y diagnóstico.",
  },
  {
    icon: "FileSearch",
    title: "Menos teoría aislada",
    text: "Más criterio técnico para actuar en campo.",
  },
  {
    icon: "ClipboardCheck",
    title: "Contenido usable",
    text: "PDFs técnicos, guías y secuencia clara de análisis.",
  },
];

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
    level: "Nivel", action: "Ver Nivel", pages: "páginas", later: "o superior",
    labels: ["Lecciones", "Módulos", "TIA Portal", "CPU Siemens", "Guía PDF", "Precio al contado"],
    topics: ["Fundamentos de LAD", "Analógicas, bloques FC/FB y secuencias", "SCL, GRAPH y puesta en marcha"],
    diagnosis: {
      title: "Diagnóstico y mantenimiento de PLC en TIA Portal",
      subtitle: "Fallas de campo, lógica LAD y redes PROFINET",
      actionLabel: "Ver curso y muestras",
      priceLabel: "Pago único en Hotmart",
      bullets: [
        "Investiga por qué se detiene una cinta transportadora en 98 misiones interactivas.",
        "Resuelve tres guardias de mantenimiento y redacta un informe por turno.",
        "Prueba dos lecciones gratis sobre los LED de la CPU y el búfer de diagnóstico.",
      ],
    },
    bullets: [
      ["Crea tu primer proyecto y practica con contactos, bobinas y temporizadores.", "Programa un semáforo peatonal y un arranque estrella-triángulo."],
      ["Convierte la señal de un sensor en el nivel de un tanque y reutiliza bloques de motor.", "Coordina una mezcladora y una estación de llenado y tapado de botellas."],
      ["Regula la presión de una estación de bombeo con PID y supervisa el proceso en WinCC Unified.", "Simula fallas, verifica la bomba de reserva y genera un acta de pruebas."],
    ],
  },
  en: {
    level: "Level", action: "View Level", pages: "pages", later: "or later",
    labels: ["Lessons", "Modules", "TIA Portal", "Siemens CPU", "PDF guide", "Price in full"],
    topics: ["LAD fundamentals", "Analog signals, FC/FB blocks and sequences", "SCL, GRAPH and commissioning"],
    diagnosis: {
      title: "PLC diagnostics and maintenance in TIA Portal",
      subtitle: "Field faults, ladder logic and PROFINET networks",
      actionLabel: "Explore course",
      priceLabel: "One-time payment on Hotmart",
      bullets: [
        "Find out why a conveyor stops in 98 interactive missions.",
        "Work through three maintenance shifts and write a report for each one.",
        "Try two free lessons on CPU LEDs and the diagnostic buffer.",
      ],
    },
    bullets: [
      ["Create your first project and practice using contacts, coils and timers.", "Program a pedestrian crossing and a star-delta starter."],
      ["Scale a sensor signal to show tank level and reuse motor blocks.", "Sequence a mixer and a bottle filling and capping station."],
      ["Control pumping station pressure with PID and monitor it in WinCC Unified.", "Simulate faults, check the standby pump and generate a test report."],
    ],
  },
  pt: {
    level: "Nível", action: "Ver Nível", pages: "páginas", later: "ou superior",
    labels: ["Lições", "Módulos", "TIA Portal", "CPU Siemens", "Guia PDF", "Preço à vista"],
    topics: ["Fundamentos de LAD", "Sinais analógicos, blocos FC/FB e sequências", "SCL, GRAPH e comissionamento"],
    diagnosis: {
      title: "Diagnóstico e manutenção de CLPs no TIA Portal",
      subtitle: "Falhas de campo, lógica LAD e redes PROFINET",
      actionLabel: "Ver curso e amostras",
      priceLabel: "Pagamento único na Hotmart",
      bullets: [
        "Investigue a parada de uma esteira transportadora em 98 missões interativas.",
        "Resolva os casos de três turnos de manutenção e prepare um relatório por turno.",
        "Experimente duas aulas gratuitas sobre os LEDs da CPU e o buffer de diagnóstico.",
      ],
    },
    bullets: [
      ["Crie seu primeiro projeto e pratique com contatos, bobinas e temporizadores.", "Programe um semáforo de pedestres e uma partida estrela-triângulo."],
      ["Converta o sinal de um sensor em nível do tanque e reutilize blocos de motor.", "Controle um misturador e uma estação de envase e fechamento de garrafas."],
      ["Regule a pressão de uma estação de bombeamento com PID e monitore o processo no WinCC Unified.", "Simule falhas, verifique a bomba reserva e gere um relatório de testes."],
    ],
  },
};

function tiaCards(language) {
  const copy = tiaCardCopy[language];
  const languageNote = language === "en" ? "Course and guide in Spanish" : language === "pt" ? "Curso e guia em espanhol" : null;
  const details = ({ image, paths, lessons, modules, version, orLater, cpu, pages, price }, labels = copy.labels) => {
    const values = [lessons, modules, orLater ? version + " " + copy.later : version, cpu, pages + " " + copy.pages, price];
    return { image, path: paths[language], languageNote, data: labels.map((label, i) => [label, values[i]]) };
  };
  const levels = tiaLevels.map((level, index) => ({
    ...details(level), icon: "MonitorCog", title: "TIA Portal",
    subtitle: `${copy.level} ${index + 1} · ${copy.topics[index]}`,
    actionLabel: `${copy.action} ${index + 1}`,
    bullets: copy.bullets[index],
  }));
  const { priceLabel, ...diagnosis } = copy.diagnosis;
  return [...levels, { ...details(tiaDiagnosis, [...copy.labels.slice(0, -1), priceLabel]), ...diagnosis, anchor: "diagnostico-tia", icon: "FileSearch" }];
}

const coursesAvailableCards = [
  {
    icon: "ClipboardCheck",
    image: courseS7400Visual,
    title: "Diagnóstico y resolución de fallas en PLC Siemens S7-300/400",
    path: "/cursos/s7-300-400",
    quickFacts: [
      { icon: "Gauge", title: "Nivel", text: "Intermedio técnico" },
      { icon: "MonitorCog", title: "Formato", text: "Guías y casos reales en PDF en español y portugués de Brasil" },
      { icon: "FileSearch", title: "Enfoque", text: "Fallas CPU, BF/SF, señales, red, hardware y criterio de diagnóstico" },
    ],
    bullets: [
      "Diagnosticar estados CPU (STOP, SF/BF) y señales críticas.",
      "Diferenciar fallas de campo, de programa, de red y de hardware.",
      "Reducir prueba y error con una secuencia clara de diagnóstico.",
      "Respaldar decisiones técnicas con evidencia online y de campo.",
    ],
  },
  ...tiaCards("es"),
  {
    icon: "Settings",
    image: solidworksCourseCover,
    title: "Diseño en SolidWorks · Nivel 1",
    path: "/cursos/solidworks",

    actionLabel: "Ver material y precio",
    quickFacts: [
      { icon: "ClipboardCheck", title: "Formato", text: "Curso en español" },
      { icon: "FileSearch", title: "Precio", text: "USD 29" },
    ],
    bullets: [
      "6 módulos de croquis, piezas, ensamblajes y planos.",
      "Manual PDF de 222 páginas, guías de práctica y solucionarios por módulo.",
      "Con Mercado Pago en Argentina se incluye un taller interactivo de 30 lecciones para navegador de escritorio.",
      "30 días de soporte por correo electrónico.",
    ],
  },
];

const coursesLearningBlocks = [
  {
    icon: "FileSearch",
    text: "Interpretar fallas con más criterio técnico.",
  },
  {
    icon: "ClipboardCheck",
    text: "Ordenar un diagnóstico sin depender de prueba y error.",
  },
  {
    icon: "Cpu",
    text: "Comprender mejor PLC, señales, red y hardware.",
  },
  {
    icon: "Factory",
    text: "Trabajar con un enfoque más aplicable a planta.",
  },
];

function CoursesPage() {
  const scrollToCourses = (event) => {
    event.preventDefault();
    focusHashTarget("#cursos-disponibles");
  };

  return (
    <div className="courses-redesign-page">
      <Hero
        image={heroCursos}
        title="Cursos técnicos de PLC Siemens y diseño en SolidWorks"
        subtitle="Aprende a programar en TIA Portal, diagnosticar fallas en PLC Siemens o diseñar piezas y ensamblajes en SolidWorks."
        primary={{ label: "Ver cursos", href: "/cursos", onClick: scrollToCourses }}
        secondary={{ label: "Consultar capacitación", href: whatsappUrl("Hola, escribo desde la web de BOJ para consultar por capacitación técnica industrial.") }}
      />

      <section className="courses-light-section">
        <div className="mock-home-container">
          <div className="courses-section-heading courses-section-heading-dark">
            <h2>Formación Siemens para mantenimiento industrial</h2>
          </div>
          <div className="courses-benefit-grid">
            {coursesTrainingBenefits.map((item) => (
              <article className="courses-benefit-card" key={item.title}>
                <Icon name={item.icon} size={28} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="courses-available-section" id="cursos-disponibles">
        <div className="mock-home-container">
          <div className="courses-section-heading">
            <h2>Formación técnica</h2>
          </div>
          <div className="courses-available-list">
            {coursesAvailableCards.map((course) => (
              <CourseAvailableCard key={course.path} course={course} />
            ))}
          </div>
        </div>
      </section>

      <section className="courses-light-section courses-learning-section">
        <div className="mock-home-container">
          <div className="courses-section-heading courses-section-heading-dark">
            <h2>Qué aprende el alumno en los cursos PLC</h2>
          </div>
          <div className="courses-learning-grid">
            {coursesLearningBlocks.map((item) => (
              <article className="courses-learning-card" key={item.text}>
                <Icon name={item.icon} size={26} />
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="courses-final-cta">
        <div className="mock-home-container courses-final-cta-content">
          <h2>¿Buscas formación técnica para ti o para tu equipo?</h2>
          <p>
            Podemos orientarte según el nivel del grupo, el tipo de planta y el problema que necesitan resolver.
          </p>
          <div className="courses-actions">
            <a
              className="mock-btn mock-btn-primary"
              href={whatsappUrl("Hola, escribo desde la web de BOJ para consultar por capacitación técnica industrial.")}
            >
              Consultar capacitación <ArrowRight size={18} />
            </a>
            <a className="mock-btn mock-btn-outline" href="/cursos/s7-300-400">
              Ver curso S7-300/400 <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function CourseAvailableCard({ course }) {
  return (
    <article id={course.anchor} className={`course-available-card${course.path === "/cursos/solidworks" ? " course-available-card--solidworks" : ""}`}>
      <div className="course-available-content">
        <div className="course-available-title-row">
          <span>
            <Icon name={course.icon} size={30} />
          </span>
          <h3>{course.title}{course.subtitle && <span className="tia-card-topic">{course.subtitle}</span>}</h3>
        </div>
        {course.data ? (
          <dl className="tia-card-data">
            {course.data.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        ) : (
          <div className="course-quick-facts">
            {course.quickFacts.map((fact) => (
              <div key={fact.title}>
                <Icon name={fact.icon} size={18} />
                <p>
                  <strong>{fact.title}:</strong> {fact.text}
                </p>
              </div>
            ))}
          </div>
        )}
        {course.languageNote && <p className="tia-card-language">{course.languageNote}</p>}
        <ul className="course-available-bullets">
          {course.bullets.map((item) => (
            <li key={item}>
              <CheckCircle2 size={16} />
              {item}
            </li>
          ))}
        </ul>
        {course.path === "/cursos/s7-300-400" ? (
          <p className="course-available-companion">
            El curso incluye un mes de acceso a BOJ S7-PLC PRO. Conoce cómo la{" "}
            <a href="/app">app de diagnóstico guiado para S7-300/400</a> ayuda a ordenar síntomas y verificaciones en campo.
          </p>
        ) : null}
      </div>
      <div className="course-available-visual">
        <M2Picture src={course.image} alt="" aria-hidden="true" loading="lazy" {...courseCardImageDimensions[course.image]} />
        <div aria-hidden="true" />
        <a className="mock-btn mock-btn-primary" href={course.path}>
          {course.actionLabel || "Ver curso"} <ArrowRight size={18} />
        </a>
      </div>
    </article>
  );
}

function EnglishCourseAvailableCard({ type }) {
  const isS7 = type === "s7";
  const isSolidworks = type === "solidworks";
  const course = isS7
    ? {
        title: "Industrial diagnostics for Siemens S7-300/400",
        image: courseS7400Visual,
        path: "/en/courses/s7-300-400",
        icon: "Cpu",
        facts: [["Format", "Online"], ["PDF languages", "Spanish and Brazilian Portuguese"], ["Access", "Permanent"], ["Includes", "1 month PRO App"]],
        bullets: ["STEP 7 Classic and SIMATIC Manager", "CPU states, SF/BF and Diagnostic Buffer", "PROFIBUS, modules and field signals"],
      }
    : {
        title: "SolidWorks Design · Level 1",
        image: solidworksCourseCover,
        path: "/en/courses/solidworks",
        icon: "Settings",
        facts: [["Format", "Course in Spanish"], ["Price", "USD 29"]],
        bullets: [
          "6 modules covering sketches, parts, assemblies and drawings",
          "222-page PDF manual with practice guides and solutions for each module",
          "Pay through Mercado Pago in Argentina to get a 30-lesson interactive workshop for desktop browsers",
          "30 days of support by email",
        ],
      };

  return (
    <article className={`course-available-card${isSolidworks ? " course-available-card--solidworks" : ""}`}>
      <div className="course-available-content">
        <div className="course-available-title-row"><span><Icon name={course.icon} size={30} /></span><h3>{course.title}</h3></div>
        <div className="course-quick-facts">
          {course.facts.map(([title, value]) => <div key={title}><span>{title}</span><strong>{value}</strong></div>)}
        </div>
        <ul className="course-available-bullets">
          {course.bullets.map((item) => <li key={item}><CheckCircle2 size={16} />{item}</li>)}
        </ul>
      </div>
      <div className="course-available-visual">
        <M2Picture src={course.image} alt="" aria-hidden="true" loading="lazy" {...courseCardImageDimensions[course.image]} />
        <a className="mock-btn mock-btn-primary" href={course.path}>{course.actionLabel || (isSolidworks ? "View material and price" : "View course")} <ArrowRight size={18} /></a>
      </div>
    </article>
  );
}

function EnglishCoursesPage() {
  return (
    <div className="courses-redesign-page english-page" data-language="en">
      <Hero
        image={heroCursos}
        title="Technical training in Siemens PLCs and SolidWorks design"
        subtitle="Learn to program in TIA Portal, diagnose Siemens PLC faults or design parts and assemblies in SolidWorks."
        primary={{ label: "View courses", href: "#en-courses-available" }}
        secondary={{ label: "Ask about training", href: "/en/contact" }}
      />
      <section className="courses-light-section">
        <div className="mock-home-container">
          <div className="courses-section-heading courses-section-heading-dark"><h2>Training designed for field decisions</h2></div>
          <div className="courses-benefit-grid">
            {englishCourses.benefits.map((item) => (
              <article className="courses-benefit-card" key={item.title}><Icon name={item.icon} size={30} /><h3>{item.title}</h3><p>{item.text}</p></article>
            ))}
          </div>
        </div>
      </section>
      <section className="courses-available-section" id="en-courses-available">
        <div className="mock-home-container">
          <div className="courses-section-heading"><h2>Technical courses</h2><p>Choose the PLC or design program that matches your learning goals.</p></div>
          <div className="courses-available-list">
            <EnglishCourseAvailableCard type="s7" />
            {tiaCards("en").map((course) => <CourseAvailableCard key={course.path} course={course} />)}
            <EnglishCourseAvailableCard type="solidworks" />
          </div>
        </div>
      </section>
      <section className="courses-light-section courses-learning-section">
        <div className="mock-home-container">
          <div className="courses-section-heading courses-section-heading-dark"><h2>What the PLC training helps you improve</h2></div>
          <div className="courses-learning-grid">
            {englishCourses.learning.map((item) => <article className="courses-learning-card" key={item.text}><Icon name={item.icon} size={28} /><p>{item.text}</p></article>)}
          </div>
        </div>
      </section>
      <section className="courses-final-cta">
        <div className="mock-home-container courses-final-cta-content">
          <h2>Need training for a maintenance or automation team?</h2>
          <p>Contact us to discuss the platform, audience and technical objectives.</p>
          <div className="courses-actions"><a className="mock-btn mock-btn-primary" href="/en/contact">Discuss team training <ArrowRight size={18} /></a></div>
        </div>
      </section>
    </div>
  );
}

function PortugueseCourseAvailableCard({ type }) {
  const isS7 = type === "s7";
  const isSolidworks = type === "solidworks";
  const course = isS7
    ? { title: "Diagnóstico industrial para Siemens S7-300/400", image: courseS7400Visual, path: "/pt/cursos/s7-300-400", icon: "Cpu", facts: [["Formato", "Online"], ["Idioma dos PDFs", "Espanhol e português do Brasil"], ["Acesso", "Permanente"], ["Inclui", "1 mês de App PRO"]], bullets: ["STEP 7 Classic e SIMATIC Manager", "Estados da CPU, SF/BF e Diagnostic Buffer", "PROFIBUS, módulos e sinais de campo"] }
    : {
        title: "Design em SolidWorks · Nível 1",
        image: solidworksCourseCover,
        path: "/pt/cursos/solidworks",
        icon: "Settings",
        facts: [["Formato", "Curso em espanhol"], ["Preço", "USD 29"]],
        bullets: [
          "6 módulos sobre esboços, peças, montagens e desenhos técnicos",
          "Manual em PDF de 222 páginas, guias de prática e soluções por módulo",
          "Com Mercado Pago na Argentina, o curso inclui uma oficina interativa de 30 aulas no navegador do computador",
          "30 dias de suporte por e-mail",
        ],
      };
  return (
    <article className={`course-available-card${isSolidworks ? " course-available-card--solidworks" : ""}`}>
      <div className="course-available-content">
        <div className="course-available-title-row"><span><Icon name={course.icon} size={30} /></span><h3>{course.title}</h3></div>
        <div className="course-quick-facts">{course.facts.map(([title, value]) => <div key={title}><span>{title}</span><strong>{value}</strong></div>)}</div>
        <ul className="course-available-bullets">{course.bullets.map((item) => <li key={item}><CheckCircle2 size={16} />{item}</li>)}</ul>
      </div>
      <div className="course-available-visual">
        <M2Picture src={course.image} alt="" aria-hidden="true" loading="lazy" {...courseCardImageDimensions[course.image]} />
        <a className="mock-btn mock-btn-primary" href={course.path}>{course.actionLabel || (isSolidworks ? "Ver material e preço" : "Ver curso")} <ArrowRight size={18} /></a>
      </div>
    </article>
  );
}

function PortugueseCoursesPage() {
  return (
    <div className="courses-redesign-page portuguese-page" data-language="pt">
      <Hero image={heroCursos} title="Cursos técnicos de PLC Siemens e design em SolidWorks" subtitle="Aprenda a programar no TIA Portal, diagnosticar falhas em CLPs Siemens ou projetar peças e montagens no SolidWorks." primary={{ label: "Ver cursos", href: "#pt-cursos-disponiveis" }} secondary={{ label: "Consultar sobre formação", href: "/pt/contato" }} />
      <section className="courses-light-section"><div className="mock-home-container"><div className="courses-section-heading courses-section-heading-dark"><h2>Formação orientada a decisões em campo</h2></div><div className="courses-benefit-grid">{portugueseCourses.benefits.map((item) => <article className="courses-benefit-card" key={item.title}><Icon name={item.icon} size={30} /><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section>
      <section className="courses-available-section" id="pt-cursos-disponiveis">
        <div className="mock-home-container">
          <div className="courses-section-heading"><h2>Formação técnica</h2><p>Escolha o programa de PLC ou design adequado aos seus objetivos de aprendizagem.</p></div>
          <div className="courses-available-list">
            <PortugueseCourseAvailableCard type="s7" />
            {tiaCards("pt").map((course) => <CourseAvailableCard key={course.path} course={course} />)}
            <PortugueseCourseAvailableCard type="solidworks" />
          </div>
        </div>
      </section>
      <section className="courses-light-section courses-learning-section"><div className="mock-home-container"><div className="courses-section-heading courses-section-heading-dark"><h2>O que a formação em PLC ajuda a melhorar</h2></div><div className="courses-learning-grid">{portugueseCourses.learning.map((item) => <article className="courses-learning-card" key={item.text}><Icon name={item.icon} size={28} /><p>{item.text}</p></article>)}</div></div></section>
      <section className="courses-final-cta"><div className="mock-home-container courses-final-cta-content"><h2>Precisa capacitar uma equipe de manutenção ou automação?</h2><p>Entre em contato para conversar sobre a plataforma, o público e os objetivos técnicos.</p><div className="courses-actions"><a className="mock-btn mock-btn-primary" href="/pt/contato">Consultar formação para equipes <ArrowRight size={18} /></a></div></div></section>
    </div>
  );
}

function CoursesIndexRoutes({ route }) {
  if (route === "/en/courses") return <EnglishCoursesPage />;
  if (route === "/pt/cursos") return <PortugueseCoursesPage />;
  return <CoursesPage />;
}

export default CoursesIndexRoutes;
