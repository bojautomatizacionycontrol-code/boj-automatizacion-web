import { tiaLevelTwoAnchor } from "../content.js";

export const tiaPreviewAnchors = {
  sample: "tia-muestra",
  program: "tia-temario",
  purchase: "tia-comprar",
  pdf: "tia-pdf",
  levelTwo: tiaLevelTwoAnchor,
};

export function getTiaCheckoutUrl(value) {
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
    heroSlides: [
      { caption: "Temporizador TON", alt: "Simulador del arranque retardado de un motor con la red LAD del TON y el diagrama de tiempos." },
      { caption: "Semáforo con cruce peatonal", alt: "Simulador del semáforo peatonal con su programa LAD e indicadores." },
      { caption: "Enclavamiento de marcha y paro", alt: "Redes LAD de marcha y paro con el motor enclavado." },
      { caption: "Contador CTU de botellas", alt: "Caja llena con seis botellas y contador CTU en seis." },
      { caption: "Arranque estrella-triángulo", alt: "Motor en triángulo con los contactores de línea y triángulo activos." },
    ],
    eyebrow: "CURSO BOJ · NIVEL 1",
    title: "Programación LAD en TIA Portal",
    subtitle: "Aprende a programar un Siemens S7-1200 desde cero. Practica LAD en el navegador y reproduce los ejemplos en TIA Portal V18 o superior con S7-PLCSIM.",
    heroSample: "Ver lecciones de muestra",
    payment: "Al contado",
    companionPdf: "Incluye el curso interactivo y la guía práctica en PDF.",
    pdfLink: "Ver qué incluye la guía",
    pdfTitle: "Guía práctica y ejercicios",
    pdfIntro: "La guía de 46 páginas incluye una ruta para las 23 lecciones e indica cuándo resolver cada ejercicio.",
    pdfSamplePages: ["Portada", "Índice", "Cómo usar el curso", "Direcciones y tipos de datos", "Temporizadores IEC", "Ejercicio de conteo de lotes"],
    pdfContents: [
      ["Referencia rápida de LAD", "Direcciones y tipos de datos, contactos, bobinas, temporizadores, contadores, comparadores, marcas de sistema y atajos de TIA Portal."],
      ["Ocho ejercicios con soluciones comentadas", "Practica el cableado de sensores, el control de dos bombas alternadas y la puesta en marcha de un motor. Compara tu solución con las redes LAD explicadas paso a paso."],
      ["Primera simulación con S7-PLCSIM", "Configura la CPU 1214C en STEP 7, carga el programa y observa las entradas y salidas simuladas."],
    ],
    buyAction: "Comprar Nivel 1 en Hotmart",
    buyPending: "Enlace de compra pendiente.",
    galleryTitle: "Capturas de TIA Portal V18",
    facts: [["23", "lecciones interactivas"], ["6", "módulos"], ["PDF", "guía de 46 páginas"], ["Español", "idioma del curso"]],
    openLesson: "Abrir la lección completa",
    openNewTab: "abre en otra pestaña",
    samples: [
      { module: "Módulo 2 · Memoria y retención", title: "Enclavamiento de marcha y paro", summary: "La lección 8 abre el Módulo 2. Fija Paro y pulsa Marcha. Compara los motores para descubrir qué orden tiene prioridad en cada red.", alt: "Enclavamiento con paro prioritario en TIA Portal V18." },
      { module: "Módulo 3 · Temporizadores", title: "TON: retardo a la conexión", summary: "En la lección 14, activa la entrada durante tres segundos. Repite la prueba y corta la señal antes de tiempo. Observa qué sucede en el diagrama de tiempos.", alt: "Red del temporizador TON en TIA Portal V18." },
    ],
    openImage: "Ampliar captura",
    captures: [
      { title: "Contacto normalmente abierto", text: "Una entrada de pulsador (%I0.0) gobierna la salida de una lámpara (%Q0.0).", alt: "Red LAD de TIA Portal V18 con el contacto S1 conectado a la bobina H1." },
      { title: "Temporizador TON", text: "Un retardo de 3 segundos muestra cuándo se activa la salida del temporizador.", alt: "Bloque TON en TIA Portal V18 con tiempo preseleccionado de tres segundos." },
      { title: "Semáforo con cruce peatonal", text: "Este proyecto reúne etapas y temporizadores en una secuencia.", alt: "Proyecto LAD de semáforo en TIA Portal V18 con las redes de la secuencia." },
    ],
    programTitle: "Temario del Nivel 1",
    programIntro: "En seis módulos aprenderás a leer entradas, programar un semáforo y probar un arranque estrella-triángulo.",
    blocks: [
      ["Fundamentos", ["El PLC y su ciclo de trabajo", "Primer proyecto S7-1200 con S7-PLCSIM", "Del borne al bit: cableado de entradas y salidas", "Contacto normalmente abierto (NA)", "Contacto normalmente cerrado (NC)", "Serie y paralelo", "Asignación, bobina negada y doble bobina"]],
      ["Memoria y retención", ["Enclavamiento marcha-paro", "Set/Reset", "Inversión de giro", "Marcas %M", "Flancos positivo y negativo", "Marcas de sistema y de ciclo"]],
      ["Temporizadores", ["TON: retardo a la conexión", "TOF: retardo a la desconexión", "TP y TONR"]],
      ["Contadores", ["CTU: contador ascendente", "CTD y CTUD"]],
      ["Comparar y calcular", ["Comparadores", "MOVE, ADD y SUB"]],
      ["Proyectos integradores", ["Semáforo con cruce peatonal", "Arranque estrella-triángulo", "Puesta en marcha del estrella-triángulo"]],
    ],
    scope: [
      ["¿Para quién es?", "Para estudiantes, electricistas y técnicos de mantenimiento que están empezando con PLC o que vienen de STEP 7 Classic."],
      ["¿Qué necesito para practicar?", "El simulador funciona en el navegador sin un PLC físico. Para repetir el proyecto en TIA Portal, usa STEP 7 Basic o Professional y S7-PLCSIM de la misma versión."],
    ],
    faqTitle: "Preguntas frecuentes",
    faq: [
      ["¿Puedo hacer el curso con otra versión de TIA Portal?", "Sí. Puedes practicar con TIA Portal V18 o superior. El curso incluye capturas de V18 en español y V20 en inglés con explicaciones en español. Algunos menús y modelos de CPU pueden variar."],
      ["¿El curso me sirve si uso un Siemens S7-1500?", "Sí. Los ejemplos usan un S7-1200 con CPU 1214C, pero la lógica LAD también se aplica al S7-1500. En STEP 7 Professional, selecciona tu CPU y adapta las direcciones de entrada y salida."],
      ["¿Cómo abro el curso descargado?", "Descomprime el ZIP del Nivel 1 y abre el archivo HTML en tu navegador. Puedes consultar el PDF mientras resuelves los ejercicios."],
    ],
    supportTitle: "¿Tienes dudas sobre el Nivel 1?",
    support: "Escríbenos si quieres saber por dónde empezar o qué necesitas para practicar.",
    supportAction: "Consultar a BOJ",
  },
  en: {
    heroSlides: [
      { caption: "TON timer", alt: "Delayed motor start simulator showing a TON ladder rung and a timing diagram." },
      { caption: "Pedestrian traffic light", alt: "Simulator of the pedestrian crossing with its LAD program and indicators." },
      { caption: "Start/stop latching", alt: "LAD start and stop rungs with the motor latched on." },
      { caption: "CTU bottle counter", alt: "Full box of six bottles and a CTU count of six." },
      { caption: "Star-delta motor starter", alt: "Motor in delta with the line and delta contactors energized." },
    ],
    eyebrow: "BOJ COURSE · LEVEL 1",
    title: "LAD programming in TIA Portal",
    subtitle: "Learn to program a Siemens S7-1200 from scratch. Practice ladder logic in your browser and run the examples in TIA Portal V18 or later with S7-PLCSIM.",
    heroSample: "See the sample lessons",
    payment: "Pay in full",
    companionPdf: "Includes the interactive course and a practical guide in PDF.",
    pdfLink: "See what’s in the guide",
    pdfTitle: "Practical guide and exercises",
    pdfIntro: "The 46-page guide in Spanish maps out all 23 lessons and shows when to tackle each exercise.",
    pdfSamplePages: ["Cover", "Contents", "How to use the course", "Addresses and data types", "IEC timers", "Batch counting exercise"],
    pdfContents: [
      ["Quick LAD reference", "Addresses and data types, contacts, coils, timers, counters, comparators, system memory bits and TIA Portal shortcuts."],
      ["Eight exercises with worked solutions", "Practice wiring sensors, alternating two pumps and commissioning a motor. Compare your work with the LAD solutions, one network at a time."],
      ["First simulation with S7-PLCSIM", "Configure the CPU 1214C in STEP 7, load the program and monitor the simulated inputs and outputs."],
    ],
    buyAction: "Buy Level 1 on Hotmart",
    buyPending: "Purchase link pending.",
    galleryTitle: "TIA Portal V18 screenshots",
    facts: [["23", "interactive lessons"], ["6", "modules"], ["PDF", "46-page guide"], ["Spanish", "course language"]],
    openLesson: "Open the full lesson in Spanish",
    openNewTab: "opens in a new tab",
    samples: [
      { module: "Module 2 · Memory and retention", title: "Start/stop seal-in circuit", summary: "Lesson 8 opens Module 2. Hold Stop and press Start. Compare both motors to see which command takes priority in each network. The lesson is in Spanish.", alt: "Stop-priority seal-in circuit in TIA Portal V18." },
      { module: "Module 3 · Timers", title: "TON: on-delay timer", summary: "In Lesson 14, hold the input on for three seconds. Try again and switch it off early. Compare the results on the timing diagram. The lesson is in Spanish.", alt: "TON timer network in TIA Portal V18." },
    ],
    openImage: "Enlarge screenshot",
    captures: [
      { title: "Normally open contact", text: "A pushbutton input (%I0.0) controls a lamp output (%Q0.0).", alt: "TIA Portal V18 LAD network with the S1 contact connected to the H1 coil." },
      { title: "TON timer", text: "A three-second delay shows when the timer output turns on.", alt: "TIA Portal V18 TON block with a three-second preset time." },
      { title: "Pedestrian traffic light", text: "This project brings steps and timers together in a sequence.", alt: "TIA Portal V18 LAD traffic light project with sequence networks." },
    ],
    programTitle: "Level 1 syllabus",
    programIntro: "Six modules take you from reading an input to programming a traffic light and commissioning a star-delta starter.",
    blocks: [
      ["Fundamentals", ["PLC and scan cycle", "First S7-1200 project with S7-PLCSIM", "From terminal to bit: wiring inputs and outputs", "Normally open contact", "Normally closed contact", "Series and parallel logic", "Output coils, negated coils and duplicate assignments"]],
      ["Memory and retention", ["Start/stop seal-in circuit", "Set/Reset", "Motor reversing", "%M memory bits", "Rising and falling edges", "System and clock memory bits"]],
      ["Timers", ["TON: on-delay", "TOF: off-delay", "TP and TONR"]],
      ["Counters", ["CTU: up counter", "CTD and CTUD"]],
      ["Comparison and arithmetic", ["Comparators", "MOVE, ADD and SUB"]],
      ["Integrated projects", ["Traffic light with a pedestrian crossing", "Star-delta starter", "Commissioning the star-delta starter"]],
    ],
    scope: [
      ["Who is this for?", "Students, electricians and maintenance technicians getting started with PLCs or moving over from STEP 7 Classic."],
      ["What do I need to practice?", "The simulator runs in a browser without a physical PLC. To recreate the project in TIA Portal, use STEP 7 Basic or Professional and the matching version of S7-PLCSIM."],
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      ["Can I take the course with a different version of TIA Portal?", "Yes. You can practice with TIA Portal V18 or later. The course includes screenshots of V18 in Spanish and V20 in English, with explanations in Spanish. Menus and available CPU models may vary."],
      ["Will this course help if I use a Siemens S7-1500?", "Yes. The examples use an S7-1200 with a CPU 1214C. The same ladder logic applies to the S7-1500. In STEP 7 Professional, select your CPU and adapt the input and output addresses."],
      ["How do I open the downloaded course?", "Extract the Level 1 ZIP and open the HTML file in your browser. The practical guide comes as a PDF you can refer to while you work through the exercises."],
    ],
    supportTitle: "Questions about Level 1?",
    support: "Contact us if you want to know where to start or what you need to practice.",
    supportAction: "Ask BOJ",
  },
  pt: {
    heroSlides: [
      { caption: "Temporizador TON", alt: "Simulador da partida temporizada de um motor com a rede LAD do TON e o diagrama de tempos." },
      { caption: "Semáforo com travessia de pedestres", alt: "Simulador do semáforo de pedestres com o programa LAD e os indicadores." },
      { caption: "Selo de partida e parada", alt: "Redes LAD de partida e parada com o motor mantido ligado." },
      { caption: "Contador CTU de garrafas", alt: "Caixa cheia com seis garrafas e contador CTU em seis." },
      { caption: "Partida estrela-triângulo", alt: "Motor em triângulo com os contatores de linha e triângulo ativos." },
    ],
    eyebrow: "CURSO BOJ · NÍVEL 1",
    title: "Programação LAD no TIA Portal",
    subtitle: "Aprenda a programar um Siemens S7-1200 do zero. Pratique LAD no navegador e reproduza os exemplos no TIA Portal V18 ou superior com o S7-PLCSIM.",
    heroSample: "Ver as lições de amostra",
    payment: "À vista",
    companionPdf: "Inclui o curso interativo e o guia prático em PDF.",
    pdfLink: "Ver o conteúdo do guia",
    pdfTitle: "Guia prático e exercícios",
    pdfIntro: "O guia de 46 páginas em espanhol traz um roteiro para as 23 lições e indica quando resolver cada exercício.",
    pdfSamplePages: ["Capa", "Índice", "Como usar o curso", "Endereços e tipos de dados", "Temporizadores IEC", "Exercício de contagem de lotes"],
    pdfContents: [
      ["Referência rápida de LAD", "Endereços e tipos de dados, contatos, bobinas, temporizadores, contadores, comparadores, bits de sistema e atalhos do TIA Portal."],
      ["Oito exercícios com soluções comentadas", "Pratique a ligação de sensores, o revezamento de duas bombas e o comissionamento de um motor. Compare sua solução com as redes LAD explicadas passo a passo."],
      ["Primeira simulação com S7-PLCSIM", "Configure a CPU 1214C no STEP 7, carregue o programa e monitore as entradas e saídas simuladas."],
    ],
    buyAction: "Comprar Nível 1 na Hotmart",
    buyPending: "Link de compra pendente.",
    galleryTitle: "Capturas do TIA Portal V18",
    facts: [["23", "lições interativas"], ["6", "módulos"], ["PDF", "guia de 46 páginas"], ["Espanhol", "idioma do curso"]],
    openLesson: "Abrir a lição completa em espanhol",
    openNewTab: "abre em uma nova guia",
    samples: [
      { module: "Módulo 2 · Memória e retenção", title: "Selo de partida e parada", summary: "A lição 8 abre o Módulo 2. Mantenha Parada acionada e pressione Partida. Compare os motores e veja qual comando tem prioridade em cada rede. A lição está em espanhol.", alt: "Circuito de selo com prioridade de parada no TIA Portal V18." },
      { module: "Módulo 3 · Temporizadores", title: "TON: retardo na energização", summary: "Na lição 14, ative a entrada por três segundos. Repita o teste e interrompa o sinal antes do tempo. Compare os resultados no diagrama de tempos. A lição está em espanhol.", alt: "Rede com temporizador TON no TIA Portal V18." },
    ],
    openImage: "Ampliar captura",
    captures: [
      { title: "Contato normalmente aberto", text: "Uma entrada de botão (%I0.0) comanda a saída de uma lâmpada (%Q0.0).", alt: "Rede LAD do TIA Portal V18 com o contato S1 ligado à bobina H1." },
      { title: "Temporizador TON", text: "Um atraso de três segundos mostra quando a saída do temporizador é ativada.", alt: "Bloco TON no TIA Portal V18 com tempo predefinido de três segundos." },
      { title: "Semáforo com travessia de pedestres", text: "Este projeto reúne etapas e temporizadores em uma sequência.", alt: "Projeto LAD de semáforo no TIA Portal V18 com as redes da sequência." },
    ],
    programTitle: "Conteúdo do Nível 1",
    programIntro: "Em seis módulos, você vai da leitura de uma entrada à programação de um semáforo e ao comissionamento de uma partida estrela-triângulo.",
    blocks: [
      ["Fundamentos", ["CLP e ciclo de varredura", "Primeiro projeto S7-1200 com S7-PLCSIM", "Do borne ao bit: ligação de entradas e saídas", "Contato normalmente aberto (NA)", "Contato normalmente fechado (NF)", "Série e paralelo", "Atribuição, bobina negada e bobina duplicada"]],
      ["Memória e retenção", ["Selo de partida e parada", "Set/Reset", "Reversão de motor", "Bits de memória %M", "Bordas de subida e descida", "Bits de sistema e de clock"]],
      ["Temporizadores", ["TON: atraso na energização", "TOF: atraso na desenergização", "TP e TONR"]],
      ["Contadores", ["CTU: contador crescente", "CTD e CTUD"]],
      ["Comparação e aritmética", ["Comparadores", "MOVE, ADD e SUB"]],
      ["Projetos integradores", ["Semáforo com travessia de pedestres", "Partida estrela-triângulo", "Comissionamento da partida estrela-triângulo"]],
    ],
    scope: [
      ["Para quem é?", "Para estudantes, eletricistas e técnicos de manutenção que estão começando com CLPs ou migrando do STEP 7 Classic."],
      ["O que preciso para praticar?", "O simulador funciona no navegador sem um CLP físico. Para reproduzir o projeto no TIA Portal, use o STEP 7 Basic ou Professional e o S7-PLCSIM da mesma versão."],
    ],
    faqTitle: "Perguntas frequentes",
    faq: [
      ["Posso fazer o curso com outra versão do TIA Portal?", "Sim. Você pode praticar com o TIA Portal V18 ou superior. O curso inclui capturas da V18 em espanhol e da V20 em inglês, com explicações em espanhol. Alguns menus e modelos de CPU podem variar."],
      ["O curso serve para quem usa um Siemens S7-1500?", "Sim. Os exemplos usam um S7-1200 com CPU 1214C, mas a lógica LAD também se aplica ao S7-1500. No STEP 7 Professional, selecione sua CPU e ajuste os endereços de entrada e saída."],
      ["Como abro o curso depois de baixar?", "Descompacte o ZIP do Nível 1 e abra o arquivo HTML no seu navegador. O guia prático vem em PDF para consulta durante os exercícios."],
    ],
    supportTitle: "Tem dúvidas sobre o Nível 1?",
    support: "Fale com a gente se quiser saber por onde começar ou o que precisa para praticar.",
    supportAction: "Consultar a BOJ",
  },
};
