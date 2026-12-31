import { ArrowRight, ChevronRight, CheckCircle2 } from "lucide-react";
import heroCursos from "../assets/hero-cursos.jpg";
import classicCatalogCover from "../assets/course-s7-400-planta.webp";
import solidworksCatalogCover from "../assets/solidworks-cad-flange.webp";

import { M2Picture } from "../app/shared-eager.jsx";
import { catalogCopy, courseCardImageDimensions, courseGroups } from "./course-catalog.js";
import { Hero, Icon } from "./shared.jsx";
import { useState, useEffect } from "react";
import { keepCampaignOnSite } from "../marketing-attribution.js";
import { firstModules } from "../first-modules.js";

function CourseChooser({ groups, label }) {
  return (
    <nav className="course-chooser" aria-label={label}>
      {groups.map((group) => (
        <div className="course-chooser-group" key={group.title}>
          <h2><Icon name={group.icon} size={19} />{group.title}</h2>
          {group.courses.map((course) => (
            <a key={course.path} href={course.path}>
              <span>{course.quickName || course.subtitle}</span>
              <strong>{course.price}</strong>
              <ChevronRight size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

function CourseAvailableCard({ course, cover, search }) {
  const slug = course.path.split("/").pop();
  const count = course.sample ? 8 : firstModules[slug]?.count;
  const landing = course.sample || (course.path.startsWith("/cursos/") && count ? "/muestras/" + slug + "/modulo-1" : null);
  const image = cover ?? { src: course.image, ...courseCardImageDimensions[course.image] };
  return (
    <article id={course.anchor} className="course-available-card">
      <div className="course-available-visual">
        <M2Picture {...image} alt="" aria-hidden="true" loading="lazy" />
      </div>
      <div className="course-available-content">
        <h3>{course.title}<span className="tia-card-topic">{course.subtitle}</span></h3>
        <dl className={course.tia ? "tia-card-data" : "course-card-data"}>
          {course.data.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {course.languageNote && <p className="tia-card-language">{course.languageNote}</p>}
        <ul className="course-available-bullets">
          {course.bullets.map((item) => (
            <li key={item}><CheckCircle2 size={16} aria-hidden="true" />{item}</li>
          ))}
        </ul>
        <a className="mock-btn mock-btn-primary" href={keepCampaignOnSite(course.path, search)}>
          {course.actionLabel} <ArrowRight size={18} aria-hidden="true" />
        </a>
        {landing && <a className="course-demo-link" href={keepCampaignOnSite(landing, search)} aria-label={`Probar ${count} lecciones gratis de ${course.shortTitle}`}>Probar {count} lecciones gratis <ArrowRight size={16} aria-hidden="true"/></a>}
      </div>
    </article>
  );
}

function CoursesIndexRoutes({ route }) {
  const [search, setSearch] = useState("");
  useEffect(() => {
    const update = () => setSearch(window.location.search);
    update();
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  const language = route === "/en/courses" ? "en" : route === "/pt/cursos" ? "pt" : "es";
  const page = catalogCopy[language];
  const groups = courseGroups(language);
  const catalogCovers = {
    [page.classic.path]: { src: classicCatalogCover, width: 1152, height: 648 },
    [page.solidworks.path]: { src: solidworksCatalogCover, width: 1536, height: 1024 },
  };
  return (
    <div className="courses-redesign-page">
      <Hero
        image={heroCursos}
        title={page.heading}
        subtitle={page.intro}
        primary={{ label: page.compare, href: `#${page.anchor}` }}
        aside={<CourseChooser groups={groups} label={page.navLabel} />}
      />
      <section className="courses-available-section" id={page.anchor}>
        <div className="mock-home-container">
          <div className="courses-section-heading">
            <h2>{page.compare}</h2>
            <p>{page.priceNote}</p>
          </div>
          <div className="courses-available-list">
            {groups.flatMap((group) => group.courses).map((course) => (
              <CourseAvailableCard key={course.path} course={course} search={search} cover={catalogCovers[course.path]} />
            ))}
          </div>
        </div>
      </section>
      <section className="courses-final-cta">
        <div className="mock-home-container courses-final-cta-content">
          <div>
            <h2>{page.help}</h2>
            <p>{page.support}</p>
          </div>
          <a className="mock-btn mock-btn-primary" href={page.contactHref}>
            {page.contact} <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}

export default CoursesIndexRoutes;
