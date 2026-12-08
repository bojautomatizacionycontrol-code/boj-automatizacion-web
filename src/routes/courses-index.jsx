import { focusHashTarget } from "../accessibility.js";
import { tiaLevelOnePrice, tiaLevelTwoPrice } from "../content.js";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { englishCourses, portugueseCourses } from "../i18n.js";
import heroCursos from "../assets/hero-cursos.jpg";
import courseS7400Visual from "../assets/course-s7-400.jpg";
import courseTiaPortalVisual from "../assets/course-tia-portal.jpg";
import solidworksCourseCover from "../assets/solidworks-manual-preview/cover.webp";
import { M2Picture, whatsappUrl } from "../app/shared-eager.jsx";
import { tiaLevelTwoPaths } from "./route-families.js";
import { Hero, Icon } from "./shared.jsx";

const courseTiaLevelTwoVisual = "/muestras/tia-portal-nivel-2/img/tia-analog-entrada.jpg";
const courseCardImageDimensions = {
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

const coursesAvailableCards = [
  {
    icon: "ClipboardCheck",
    image: courseS7400Visual,
    title: "Diagnóstico y resolución de fallas en PLC Siemens S7-300/400",
    label: "Diagnóstico S7-300/400",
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
  {
    icon: "MonitorCog",
    image: courseTiaPortalVisual,
    title: "Programación LAD en TIA Portal · Nivel 1",
    label: "LECCIÓN GRATUITA",
    path: "/cursos/tia-portal",
    status: "Curso digital",
    actionLabel: "Ver Nivel 1",
    quickFacts: [
      { icon: "Gauge", title: "Programa", text: "21 lecciones" },
      { icon: "MonitorCog", title: "Formato", text: "Material interactivo en español" },
      { icon: "FileSearch", title: "Precio", text: `${tiaLevelOnePrice} · Pago único` },
    ],
    bullets: [
      "Practica los fundamentos de LAD con TIA Portal V18, Siemens S7-1200 y S7-PLCSIM.",
      "Probá la lección gratuita de enclavamiento marcha-paro.",
      "Incluye una guía práctica en PDF de 34 páginas con seis ejercicios y soluciones comentadas.",
    ],
  },
  {
    icon: "MonitorCog",
    image: courseTiaLevelTwoVisual,
    imageLabel: "Captura del curso",
    title: "Programación LAD en TIA Portal · Nivel 2",
    label: "LECCIÓN GRATUITA DE ANALÓGICAS",
    path: tiaLevelTwoPaths.es,
    status: "Curso digital",
    actionLabel: "Ver Nivel 2",
    quickFacts: [
      { icon: "Gauge", title: "Programa", text: "22 lecciones en 7 módulos" },
      { icon: "MonitorCog", title: "Formato", text: "Material interactivo en español" },
      { icon: "FileSearch", title: "Precio", text: `${tiaLevelTwoPrice} · Pago único` },
    ],
    bullets: [
      "Trabajá con señales analógicas, bloques FC y FB, y secuencias de máquina.",
      "Integrá la lógica en los proyectos de mezcladora y llenadora de botellas.",
      "Incluye una guía práctica en PDF de 44 páginas con seis ejercicios adicionales.",
    ],
  },
  {
    icon: "Settings",
    image: solidworksCourseCover,
    title: "Diseño en SolidWorks: nivel principiante",
    label: "Manual SolidWorks",
    path: "/cursos/solidworks",
    status: "Material finalizado",
    actionLabel: "Ver material y precio",
    quickFacts: [
      { icon: "Gauge", title: "Nivel", text: "Principiante" },
      { icon: "ClipboardCheck", title: "Formato", text: "Manual + práctica" },
      { icon: "FileSearch", title: "Precio", text: "USD 29" },
    ],
    bullets: [
      "Manual teórico-práctico de 222 páginas en español.",
      "Carpeta separada con ejercicios y cuestionarios.",
      "Seis módulos: bocetos, piezas, ensamblajes y planos.",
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
        eyebrow="Cursos"
        title="Cursos técnicos de PLC Siemens y diseño en SolidWorks"
        subtitle="Formación en diagnóstico y programación PLC, junto con un manual teórico-práctico de SolidWorks para principiantes."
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
              <CourseAvailableCard key={course.label} course={course} />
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
    <article className={`course-available-card${course.path === "/cursos/solidworks" ? " course-available-card--solidworks" : ""}`}>
      <div className="course-available-content">
        <div className="course-available-title-row">
          <span>
            <Icon name={course.icon} size={30} />
          </span>
          <h3>{course.title}</h3>
        </div>
        <div className="course-quick-facts">
          {course.quickFacts.map((fact) => (
            <div key={`${course.label}-${fact.title}`}>
              <Icon name={fact.icon} size={18} />
              <p>
                <strong>{fact.title}:</strong> {fact.text}
              </p>
            </div>
          ))}
        </div>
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
        <span className="visual-disclaimer">{course.imageLabel || (course.path === "/cursos/solidworks" ? "Portada final" : "Imagen ilustrativa")}</span>
        <strong>{course.label}</strong>
        <span className="course-status-badge">
          {course.status || (course.upcoming ? "Próximamente" : "Disponible")}
        </span>
        <a className="mock-btn mock-btn-primary" href={course.path}>
          {course.actionLabel || (course.upcoming ? "Ver adelanto" : "Ver curso")} <ArrowRight size={18} />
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
        label: "AVAILABLE NOW",
        title: "Industrial diagnostics for Siemens S7-300/400",
        image: courseS7400Visual,
        path: "/en/courses/s7-300-400",
        icon: "Cpu",
        facts: [["Format", "Online"], ["PDF languages", "Spanish and Brazilian Portuguese"], ["Access", "Permanent"], ["Includes", "1 month PRO App"]],
        bullets: ["STEP 7 Classic and SIMATIC Manager", "CPU states, SF/BF and Diagnostic Buffer", "PROFIBUS, modules and field signals"],
      }
    : type === "tia" ? {
        label: "FREE LESSON",
        title: "LAD programming in TIA Portal · Level 1",
        image: courseTiaPortalVisual,
        path: "/en/courses/tia-portal",
        icon: "MonitorCog",
        facts: [["Syllabus", "21 lessons"], ["Format", "Interactive material in Spanish"], ["Price", `${tiaLevelOnePrice} · One-time payment`]],
        actionLabel: "View Level 1",
        bullets: [
          "Practice LAD fundamentals with TIA Portal V18, Siemens S7-1200 and S7-PLCSIM.",
          "Try the free lesson on start/stop seal-in circuits.",
          "Includes a 34-page practical PDF guide with six exercises and detailed solutions.",
        ],
      }
    : type === "tia2" ? {
        label: "FREE ANALOG INPUTS LESSON",
        title: "LAD programming in TIA Portal · Level 2",
        image: courseTiaLevelTwoVisual,
        path: tiaLevelTwoPaths.en,
        icon: "MonitorCog",
        facts: [["Syllabus", "22 lessons in 7 modules"], ["Format", "Interactive material in Spanish"], ["Price", `${tiaLevelTwoPrice} · One-time payment`]],
        actionLabel: "View Level 2",
        bullets: [
          "Work with analog signals, FCs, FBs and machine sequences.",
          "Put the logic together in mixer and bottle-filler projects.",
          "Includes a 44-page practical PDF guide with six additional exercises.",
        ],
      }
    : {
        label: "COMPLETED MATERIAL",
        title: "SolidWorks design: beginner level",
        image: solidworksCourseCover,
        path: "/en/courses/solidworks",
        icon: "Settings",
        facts: [["Level", "Beginner"], ["Format", "Manual + practice"], ["Price", "USD 29"]],
        bullets: ["222-page Spanish-language manual", "Separate exercises and questionnaires folder", "Six modules from sketches to drawings", "30 days of support by email"],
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
        <strong>{course.label}</strong>
          <span className="course-status-badge">{isS7 ? "Available" : isSolidworks ? "Material completed" : "Digital course"}</span>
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
        eyebrow="APPLIED TECHNICAL TRAINING"
        title="Technical training in Siemens PLCs and SolidWorks design"
        subtitle="Explore S7-300/400 diagnostics, TIA Portal Levels 1 and 2 and a beginner SolidWorks self-study manual."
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
          <div className="courses-available-list"><EnglishCourseAvailableCard type="s7" /><EnglishCourseAvailableCard type="tia" /><EnglishCourseAvailableCard type="tia2" /><EnglishCourseAvailableCard type="solidworks" /></div>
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
    ? { label: "DISPONÍVEL AGORA", title: "Diagnóstico industrial para Siemens S7-300/400", image: courseS7400Visual, path: "/pt/cursos/s7-300-400", icon: "Cpu", facts: [["Formato", "Online"], ["Idioma dos PDFs", "Espanhol e português do Brasil"], ["Acesso", "Permanente"], ["Inclui", "1 mês de App PRO"]], bullets: ["STEP 7 Classic e SIMATIC Manager", "Estados da CPU, SF/BF e Diagnostic Buffer", "PROFIBUS, módulos e sinais de campo"] }
    : type === "tia"
      ? {
          label: "LIÇÃO GRATUITA",
          title: "Programação LAD no TIA Portal · Nível 1",
          image: courseTiaPortalVisual,
          path: "/pt/cursos/tia-portal",
          icon: "MonitorCog",
          facts: [["Programa", "21 lições"], ["Formato", "Material interativo em espanhol"], ["Preço", `${tiaLevelOnePrice} · Pagamento único`]],
          actionLabel: "Ver Nível 1",
          bullets: [
            "Pratique os fundamentos de LAD com TIA Portal V18, Siemens S7-1200 e S7-PLCSIM.",
            "Experimente a lição grátis sobre selo de partida e parada.",
            "Inclui um guia prático em PDF de 34 páginas com seis exercícios e soluções comentadas.",
          ],
        }
    : type === "tia2"
      ? {
          label: "LIÇÃO GRÁTIS DE ENTRADAS ANALÓGICAS",
          title: "Programação LAD no TIA Portal · Nível 2",
          image: courseTiaLevelTwoVisual,
          path: tiaLevelTwoPaths.pt,
          icon: "MonitorCog",
          facts: [["Programa", "22 lições em 7 módulos"], ["Formato", "Material interativo em espanhol"], ["Preço", `${tiaLevelTwoPrice} · Pagamento único`]],
          actionLabel: "Ver Nível 2",
          bullets: [
            "Trabalhe com sinais analógicos, blocos FC e FB e sequências de máquina.",
            "Integre a lógica nos projetos de um misturador e de uma enchedora de garrafas.",
            "Inclui um guia prático em PDF de 44 páginas com seis exercícios adicionais.",
          ],
        }
      : { label: "MATERIAL FINALIZADO", title: "Design em SolidWorks: nível iniciante", image: solidworksCourseCover, path: "/pt/cursos/solidworks", icon: "Settings", facts: [["Nível", "Iniciante"], ["Formato", "Manual + prática"], ["Preço", "USD 29"]], bullets: ["Manual de 222 páginas em espanhol", "Pasta separada com exercícios e questionários", "Seis módulos dos esboços aos desenhos", "30 dias de suporte por e-mail"] };
  return (
    <article className={`course-available-card${isSolidworks ? " course-available-card--solidworks" : ""}`}>
      <div className="course-available-content">
        <div className="course-available-title-row"><span><Icon name={course.icon} size={30} /></span><h3>{course.title}</h3></div>
        <div className="course-quick-facts">{course.facts.map(([title, value]) => <div key={title}><span>{title}</span><strong>{value}</strong></div>)}</div>
        <ul className="course-available-bullets">{course.bullets.map((item) => <li key={item}><CheckCircle2 size={16} />{item}</li>)}</ul>
      </div>
      <div className="course-available-visual">
        <M2Picture src={course.image} alt="" aria-hidden="true" loading="lazy" {...courseCardImageDimensions[course.image]} />
        <strong>{course.label}</strong>
        <span className="course-status-badge">{isS7 ? "Disponível" : isSolidworks ? "Material finalizado" : "Curso digital"}</span>
        <a className="mock-btn mock-btn-primary" href={course.path}>{course.actionLabel || (isSolidworks ? "Ver material e preço" : "Ver curso")} <ArrowRight size={18} /></a>
      </div>
    </article>
  );
}

function PortugueseCoursesPage() {
  return (
    <div className="courses-redesign-page portuguese-page" data-language="pt">
      <Hero image={heroCursos} eyebrow="FORMAÇÃO TÉCNICA APLICADA" title="Cursos técnicos de PLC Siemens e design em SolidWorks" subtitle="Formação em diagnóstico, programação LAD no TIA Portal em dois níveis e design em SolidWorks para iniciantes." primary={{ label: "Ver cursos", href: "#pt-cursos-disponiveis" }} secondary={{ label: "Consultar sobre formação", href: "/pt/contato" }} />
      <section className="courses-light-section"><div className="mock-home-container"><div className="courses-section-heading courses-section-heading-dark"><h2>Formação orientada a decisões em campo</h2></div><div className="courses-benefit-grid">{portugueseCourses.benefits.map((item) => <article className="courses-benefit-card" key={item.title}><Icon name={item.icon} size={30} /><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section>
      <section className="courses-available-section" id="pt-cursos-disponiveis"><div className="mock-home-container"><div className="courses-section-heading"><h2>Formação técnica</h2><p>Escolha o programa de PLC ou design adequado aos seus objetivos de aprendizagem.</p></div><div className="courses-available-list"><PortugueseCourseAvailableCard type="s7" /><PortugueseCourseAvailableCard type="tia" /><PortugueseCourseAvailableCard type="tia2" /><PortugueseCourseAvailableCard type="solidworks" /></div></div></section>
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
