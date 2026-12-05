export const tiaPreviewAnchors = {
  sample: "tia-muestra",
  program: "tia-temario",
  purchase: "tia-comprar",
};

export const tiaSamplePath = "/muestras/tia-portal/enclavamiento";

export function getTiaLevelOneCheckoutUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== "https://pay.hotmart.com" || url.pathname === "/" || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export const tiaLevelOne = {
  es: {
    eyebrow: "CURSO BOJ · NIVEL 1",
    title: "Programación LAD en TIA Portal",
    subtitle: "Aprende a programar un PLC Siemens S7-1200 desde cero. Practica Ladder en el navegador y sigue los ejemplos en TIA Portal V18 con S7-PLCSIM.",
    heroSample: "Ver lección de muestra",
    heroPurchase: "Comprar el curso",
    payment: "Pago único",
    companionPdf: "Incluye el curso interactivo y el PDF de apoyo.",
    buyAction: "Comprar en Hotmart",
    buyPending: "Enlace de compra pendiente.",
    galleryTitle: "Capturas de TIA Portal V18",
    facts: [["21", "lecciones interactivas"], ["44", "capturas de TIA Portal V18"], ["LAD", "simulación en el navegador"], ["Español", "idioma del curso"]],
    previewKicker: "MUESTRA GRATUITA",
    previewTitle: "Enclavamiento de marcha y paro",
    previewIntro: "Esta es la primera lección del Módulo 2, Memoria y retención, del Nivel 1. Compara el paro prioritario y la marcha prioritaria con el simulador, las tres misiones, el cuestionario y las capturas de TIA Portal V18.",
    openLesson: "Abrir la lección completa",
    openNewTab: "abre en otra pestaña",
    sampleImageAlt: "Captura de TIA Portal V18 de la lección de enclavamiento con paro prioritario.",
    openImage: "Ampliar captura",
    captures: [
      { title: "Contacto normalmente abierto", text: "Una entrada de pulsador (%I0.0) gobierna la salida de una lámpara (%Q0.0).", alt: "Red LAD de TIA Portal V18 con el contacto S1 conectado a la bobina H1." },
      { title: "Temporizador TON", text: "Un retardo de 3 segundos muestra cuándo se activa la salida del temporizador.", alt: "Bloque TON en TIA Portal V18 con tiempo preseleccionado de tres segundos." },
      { title: "Semáforo con cruce peatonal", text: "Este proyecto reúne etapas y temporizadores en una secuencia.", alt: "Proyecto LAD de semáforo en TIA Portal V18 con las redes de la secuencia." },
    ],
    programKicker: "TEMARIO DEL NIVEL 1",
    programTitle: "Del primer proyecto a una secuencia completa",
    programIntro: "Seis bloques para avanzar de la lógica básica a dos proyectos integradores.",
    blocks: [
      ["Fundamentos", ["PLC y ciclo de scan", "Primer proyecto S7-1200 con S7-PLCSIM", "Contacto NA", "Contacto NC", "Serie y paralelo", "Bobinas"]],
      ["Memoria y retención", ["Enclavamiento marcha-paro", "Set/Reset", "Inversión de giro", "Marcas %M", "Flancos positivo y negativo", "Marcas de sistema y de ciclo"]],
      ["Temporizadores", ["TON: retardo a la conexión", "TOF: retardo a la desconexión", "TP y TONR"]],
      ["Contadores", ["CTU: contador ascendente", "CTD y CTUD"]],
      ["Comparar y calcular", ["Comparadores", "MOVE, ADD y SUB"]],
      ["Proyectos integradores", ["Semáforo con cruce peatonal", "Arranque estrella-triángulo"]],
    ],
    scope: [
      ["¿Para quién es?", "Para estudiantes, electricistas y técnicos de mantenimiento que están empezando con PLC o que vienen de STEP 7 Classic."],
      ["¿Qué necesito para practicar?", "Para el simulador del curso basta un navegador. Para repetir los pasos del primer proyecto se usan TIA Portal V18 y S7-PLCSIM por separado. No necesitas un PLC físico."],
    ],
    nextKicker: "CONTINUACIÓN DEL RECORRIDO",
    nextTitle: "Nivel 2 en desarrollo",
    nextText: "El Nivel 2 se está preparando y no forma parte del Nivel 1. Su programa se anunciará por separado.",
  },
  en: {
    eyebrow: "BOJ COURSE · LEVEL 1",
    title: "LAD programming in TIA Portal",
    subtitle: "Learn to program a Siemens S7-1200 PLC from scratch. Try Ladder logic in your browser and follow the examples in TIA Portal V18 with S7-PLCSIM.",
    heroSample: "See the sample lesson",
    heroPurchase: "Buy the course",
    payment: "One-time payment",
    companionPdf: "Includes the interactive course and a companion PDF.",
    buyAction: "Buy on Hotmart",
    buyPending: "Purchase link pending.",
    galleryTitle: "TIA Portal V18 screenshots",
    facts: [["21", "interactive lessons"], ["44", "TIA Portal V18 screenshots"], ["LAD", "browser-based simulation"], ["Spanish", "course language"]],
    previewKicker: "FREE PREVIEW",
    previewTitle: "Start/stop seal-in circuit",
    previewIntro: "This is the first lesson in Module 2, Memory and Retention, of Level 1. Compare stop-priority and start-priority circuits with the simulator, three practice tasks, a quiz and TIA Portal V18 screenshots. The lesson is in Spanish.",
    openLesson: "Open the full lesson in Spanish",
    openNewTab: "opens in a new tab",
    sampleImageAlt: "TIA Portal V18 screenshot of the stop-priority seal-in circuit lesson.",
    openImage: "Enlarge screenshot",
    captures: [
      { title: "Normally open contact", text: "A pushbutton input (%I0.0) controls a lamp output (%Q0.0).", alt: "TIA Portal V18 LAD network with the S1 contact connected to the H1 coil." },
      { title: "TON timer", text: "A three-second delay shows when the timer output turns on.", alt: "TIA Portal V18 TON block with a three-second preset time." },
      { title: "Pedestrian traffic light", text: "This project brings steps and timers together in a sequence.", alt: "TIA Portal V18 LAD traffic light project with sequence networks." },
    ],
    programKicker: "LEVEL 1 SYLLABUS",
    programTitle: "From your first project to a complete sequence",
    programIntro: "Six sections take you from basic logic to two integrated projects.",
    blocks: [
      ["Fundamentals", ["PLC and scan cycle", "First S7-1200 project with S7-PLCSIM", "Normally open contact", "Normally closed contact", "Series and parallel logic", "Coils"]],
      ["Memory and retention", ["Start/stop seal-in circuit", "Set/Reset", "Motor reversing", "%M memory bits", "Rising and falling edges", "System and clock memory bits"]],
      ["Timers", ["TON: on-delay", "TOF: off-delay", "TP and TONR"]],
      ["Counters", ["CTU: up counter", "CTD and CTUD"]],
      ["Comparison and arithmetic", ["Comparators", "MOVE, ADD and SUB"]],
      ["Integrated projects", ["Traffic light with a pedestrian crossing", "Star-delta starter"]],
    ],
    scope: [
      ["Who is this for?", "Students, electricians and maintenance technicians getting started with PLCs or moving over from STEP 7 Classic."],
      ["What do I need to practice?", "The course simulator only needs a browser. To reproduce the first project, use TIA Portal V18 and S7-PLCSIM separately. A physical PLC is not required."],
    ],
    nextKicker: "CONTINUE LEARNING",
    nextTitle: "Level 2 is in development",
    nextText: "Level 2 is being developed and is not part of Level 1. Its syllabus will be announced separately.",
  },
  pt: {
    eyebrow: "CURSO BOJ · NÍVEL 1",
    title: "Programação LAD no TIA Portal",
    subtitle: "Aprenda a programar um CLP Siemens S7-1200 do zero. Pratique Ladder no navegador e siga os exemplos no TIA Portal V18 com S7-PLCSIM.",
    heroSample: "Ver lição de amostra",
    heroPurchase: "Comprar o curso",
    payment: "Pagamento único",
    companionPdf: "Inclui o curso interativo e o PDF de apoio.",
    buyAction: "Comprar na Hotmart",
    buyPending: "Link de compra pendente.",
    galleryTitle: "Capturas do TIA Portal V18",
    facts: [["21", "lições interativas"], ["44", "capturas do TIA Portal V18"], ["LAD", "simulação no navegador"], ["Espanhol", "idioma do curso"]],
    previewKicker: "AMOSTRA GRATUITA",
    previewTitle: "Selo de partida e parada",
    previewIntro: "Esta é a primeira lição do Módulo 2, Memória e retenção, do Nível 1. Compare a prioridade de parada e de partida com o simulador, três desafios, um questionário e capturas do TIA Portal V18. A lição está em espanhol.",
    openLesson: "Abrir a lição completa em espanhol",
    openNewTab: "abre em uma nova guia",
    sampleImageAlt: "Captura do TIA Portal V18 da lição de selo com prioridade de parada.",
    openImage: "Ampliar captura",
    captures: [
      { title: "Contato normalmente aberto", text: "Uma entrada de botão (%I0.0) comanda a saída de uma lâmpada (%Q0.0).", alt: "Rede LAD do TIA Portal V18 com o contato S1 ligado à bobina H1." },
      { title: "Temporizador TON", text: "Um atraso de três segundos mostra quando a saída do temporizador é ativada.", alt: "Bloco TON no TIA Portal V18 com tempo predefinido de três segundos." },
      { title: "Semáforo com travessia de pedestres", text: "Este projeto reúne etapas e temporizadores em uma sequência.", alt: "Projeto LAD de semáforo no TIA Portal V18 com as redes da sequência." },
    ],
    programKicker: "CONTEÚDO DO NÍVEL 1",
    programTitle: "Do primeiro projeto a uma sequência completa",
    programIntro: "Seis blocos para avançar da lógica básica a dois projetos integradores.",
    blocks: [
      ["Fundamentos", ["CLP e ciclo de varredura", "Primeiro projeto S7-1200 com S7-PLCSIM", "Contato NA", "Contato NF", "Série e paralelo", "Bobinas"]],
      ["Memória e retenção", ["Selo de partida e parada", "Set/Reset", "Reversão de motor", "Bits de memória %M", "Bordas de subida e descida", "Bits de sistema e de clock"]],
      ["Temporizadores", ["TON: atraso na energização", "TOF: atraso na desenergização", "TP e TONR"]],
      ["Contadores", ["CTU: contador crescente", "CTD e CTUD"]],
      ["Comparação e aritmética", ["Comparadores", "MOVE, ADD e SUB"]],
      ["Projetos integradores", ["Semáforo com travessia de pedestres", "Partida estrela-triângulo"]],
    ],
    scope: [
      ["Para quem é?", "Para estudantes, eletricistas e técnicos de manutenção que estão começando com CLPs ou migrando do STEP 7 Classic."],
      ["O que preciso para praticar?", "Para o simulador do curso, basta um navegador. Para reproduzir o primeiro projeto, use o TIA Portal V18 e o S7-PLCSIM separadamente. Não é necessário um CLP físico."],
    ],
    nextKicker: "CONTINUE APRENDENDO",
    nextTitle: "Nível 2 em desenvolvimento",
    nextText: "O Nível 2 está sendo preparado e não faz parte do Nível 1. Seu conteúdo será anunciado separadamente.",
  },
};
