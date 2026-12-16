import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { M2Picture } from "../app/shared-eager.jsx";
import { catalogCopy, courseCardImageDimensions, courseGroups } from "./course-catalog.js";
import { homeProjects } from "./home-projects.js";
import solidworksHomeCover from "../assets/solidworks-cad-flange.webp";

const projectCopy = {
  es: {
    title: "Obras destacadas", path: "/obras", link: "Ver la obra y las fotos",
    back: "Obra anterior", forward: "Obra siguiente", pause: "Pausar obras", play: "Reanudar obras",
  },
  en: {
    title: "Featured projects", path: "/en/projects", link: "View project and photos",
    back: "Previous project", forward: "Next project", pause: "Pause projects", play: "Resume projects",
  },
  pt: {
    title: "Projetos em destaque", path: "/pt/projetos", link: "Ver projeto e fotos",
    back: "Projeto anterior", forward: "Próximo projeto", pause: "Pausar projetos", play: "Retomar projetos",
  },
};

export function HomeProjects({ language = "es" }) {
  const copy = projectCopy[language];
  const panel = useRef(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  // Without JS the first project remains a normal link, without inert playback controls.
  const [interactive, setInteractive] = useState(false);
  const projects = interactive ? homeProjects : homeProjects.slice(0, 1);

  useEffect(() => {
    setInteractive(true);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function respectMotion() {
      if (preference.matches) setPaused(true);
    }
    respectMotion();
    preference.addEventListener("change", respectMotion);
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    if (observer) observer.observe(panel.current);
    else setVisible(true);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", respectMotion);
    };
  }, []);

  useEffect(() => {
    if (!visible || paused || hover) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setCurrent((index) => (index + 1) % homeProjects.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [visible, paused, hover]);

  function move(direction) {
    setPaused(true);
    setCurrent((index) => (index + direction + homeProjects.length) % homeProjects.length);
  }

  return (
    <section
      className="mock-home-container home-projects"
      id="obras-destacadas"
      aria-label={copy.title}
      ref={panel}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onFocus={(event) => {
        if (event.target !== event.currentTarget && event.target.matches(":focus-visible")) setPaused(true);
      }}
    >
      <div className="home-project-media">
        {projects.map((project, index) => (
          <img key={project.id} data-project={project.id} src={project.image} alt={project[language][2]} aria-hidden={current !== index}
            width={project.width} height={project.height} loading="lazy" decoding="async" />
        ))}
        {interactive && <div className="home-project-controls">
          <button type="button" aria-label={copy.back} onClick={() => move(-1)}>
            <ChevronLeft size={19} aria-hidden="true" />
          </button>
          <span aria-hidden="true">{current + 1} / {homeProjects.length}</span>
          <button type="button" aria-label={copy.forward} onClick={() => move(1)}>
            <ChevronRight size={19} aria-hidden="true" />
          </button>
          <button type="button" aria-label={paused ? copy.play : copy.pause}
            onClick={() => { setHover(false); setPaused(!paused); }}>
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        </div>}
      </div>
      <div className="home-project-copy" aria-live={paused ? "polite" : "off"}>
        {projects.map((project, index) => {
          const [title, text] = project[language];
          return (
            <div key={project.id} aria-hidden={current !== index}>
              <h2>{title}</h2>
              <p>{text}</p>
              <a href={`${copy.path}#${project.id}`} tabIndex={current === index ? undefined : -1}>
                {copy.link} <span aria-hidden="true">→</span>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const courseCopy = {
  es: ["Cursos de PLC y SolidWorks", "/cursos"],
  en: ["PLC and SolidWorks courses", "/en/courses"],
  pt: ["Cursos de PLC e SolidWorks", "/pt/cursos"],
};

export function HomeCourses({ language = "es" }) {
  const [title, path] = courseCopy[language];
  const { compare, anchor, solidworks } = catalogCopy[language];
  const courses = courseGroups(language).flatMap((group) => group.courses);
  return (
    <section className="home-courses" id="cursos" aria-labelledby="home-courses-title">
      <div className="mock-home-container">
        <div className="home-courses-heading">
          <h2 id="home-courses-title">{title}</h2>
          <a href={`${path}#${anchor}`}>{compare} <span aria-hidden="true">→</span></a>
        </div>
        <div className="home-course-grid">
          {courses.map((course) => (
            <a key={course.path} href={course.path}>
              {course.path === solidworks.path ? (
                <M2Picture src={solidworksHomeCover} alt="" width={1536} height={1024} className="home-course-solidworks-cover" />
              ) : (
                <M2Picture src={course.image} alt="" sizes="160px" {...courseCardImageDimensions[course.image]} />
              )}
              <div>
                <h3>{course.shortTitle}</h3>
                <p>{course.topic || course.subtitle}</p>
                <small>{course.summary}</small>
                <strong>{course.price}</strong>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
