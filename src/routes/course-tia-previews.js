// Captures follow the same order in the gallery and at the start of the slideshow.
export function withTiaCaptures(locales, versions) {
  return Object.fromEntries(Object.entries(locales).map(([language, copy]) => {
    const slides = copy.captures.map(({ title, alt }, index) => ({
      caption: `TIA Portal ${versions[index]} · ${title}`,
      alt,
    }));
    const [topic, lessons] = copy.blocks[0];
    const total = copy.facts[0][0];
    const workshopHelp = () => import("./course-tia-workshop-help.js")
      .then(({ workshopFaq }) => workshopFaq[language](topic, lessons.length, total));
    return [language, { ...copy, workshopHelp, heroSlides: [...slides, ...copy.heroSlides] }];
  }));
}

const workshopText = {
  es: (count, lesson) => ({
    label: "Incluido con la guía PDF",
    title: "Taller interactivo",
    instructions: `Recibes un ZIP con ${count} lecciones. Descomprímelo y abre el archivo HTML en tu navegador. Puedes practicar sin un PLC físico y tu progreso se guarda en tu equipo.`,
    chaptersLabel: "Ir a una parte del video",
    action: `Probar la lección ${lesson} gratis`,
  }),
  en: (count, lesson) => ({
    label: "Included with the PDF guide",
    title: "Interactive workshop",
    instructions: `You get a ZIP file with ${count} lessons in Spanish. Extract it and open the HTML file in your browser. You can practice without a physical PLC. Your progress is saved on your device.`,
    chaptersLabel: "Jump to a section of the video",
    action: `Try lesson ${lesson} for free in Spanish`,
  }),
  pt: (count, lesson) => ({
    label: "Incluído com o guia em PDF",
    title: "Oficina interativa",
    instructions: `Você recebe um ZIP com ${count} lições em espanhol. Descompacte o ZIP e abra o arquivo HTML no navegador. Você pode praticar sem um CLP físico. Seu progresso fica salvo no dispositivo.`,
    chaptersLabel: "Ir para um trecho do vídeo",
    action: `Testar a lição ${lesson} grátis em espanhol`,
  }),
};

export function levelWorkshop(language, count, lesson, demo) {
  return { ...workshopText[language](count, lesson), ...demo };
}
