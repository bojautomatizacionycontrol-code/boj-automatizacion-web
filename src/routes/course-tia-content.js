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
    subtitle: "Aprende a programar un PLC Siemens S7-1200 desde cero. Practica Ladder en el navegador y sigue los ejemplos en TIA Portal V18 con S7-PLCSIM.",
    heroSample: "Ver lecciones de muestra",
    payment: "Al contado",
    companionPdf: "Incluye el curso interactivo y la guía práctica en PDF.",
    pdfLink: "Ver qué incluye la guía",
    pdfTitle: "Guía práctica y ejercicios",
    pdfIntro: "Un PDF de 34 páginas para consultar mientras programás, con una ruta de estudio para las 21 lecciones del curso.",
    pdfSamplePages: ["Portada", "Índice", "Cómo usar el curso", "Direcciones y tipos de datos", "Temporizadores IEC", "Ejercicio de conteo de lotes"],
    pdfContents: [
      ["Referencia rápida de LAD", "Direcciones y tipos de datos, contactos, bobinas, temporizadores, contadores, comparadores, marcas de sistema y atajos de TIA Portal."],
      ["Seis ejercicios con soluciones comentadas", "Desde un motor con pilotos hasta una cisterna con bombas alternadas y un semáforo con pulsador peatonal. Cada ejercicio incluye una tabla de variables, pistas y una solución LAD explicada red por red."],
      ["Primera simulación con S7-PLCSIM", "Orientación para preparar STEP 7 en TIA Portal V18 y realizar la primera práctica en S7-PLCSIM."],
    ],
    buyAction: "Comprar Nivel 1 en Hotmart",
    buyPending: "Enlace de compra pendiente.",
    galleryTitle: "Capturas de TIA Portal V18",
    facts: [["21", "lecciones interactivas"], ["PDF", "guía de apoyo para las lecciones"], ["LAD", "simulación en el navegador"], ["Español", "idioma del curso"]],
    openLesson: "Abrir la lección completa",
    openNewTab: "abre en otra pestaña",
    samples: [
      { module: "Módulo 2 · Memoria y retención", title: "Enclavamiento de marcha y paro", summary: "Esta es la primera lección del Módulo 2, Memoria y retención, del Nivel 1. Compara el paro prioritario y la marcha prioritaria con el simulador, las tres misiones, el cuestionario y las capturas de TIA Portal V18.", alt: "Captura de TIA Portal V18 de la lección de enclavamiento con paro prioritario." },
      { module: "Módulo 3 · Temporizadores", title: "TON: retardo a la conexión", summary: "Poné en marcha el temporizador, observá cuándo se activa su salida y verificá el retardo con tres misiones y dos preguntas.", alt: "Red del temporizador TON en TIA Portal V18." },
    ],
    openImage: "Ampliar captura",
    captures: [
      { title: "Contacto normalmente abierto", text: "Una entrada de pulsador (%I0.0) gobierna la salida de una lámpara (%Q0.0).", alt: "Red LAD de TIA Portal V18 con el contacto S1 conectado a la bobina H1." },
      { title: "Temporizador TON", text: "Un retardo de 3 segundos muestra cuándo se activa la salida del temporizador.", alt: "Bloque TON en TIA Portal V18 con tiempo preseleccionado de tres segundos." },
      { title: "Semáforo con cruce peatonal", text: "Este proyecto reúne etapas y temporizadores en una secuencia.", alt: "Proyecto LAD de semáforo en TIA Portal V18 con las redes de la secuencia." },
    ],
    programTitle: "Temario del Nivel 1",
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
    faqTitle: "Preguntas frecuentes",
    faq: [
      ["¿Puedo hacer el curso con otra versión de TIA Portal?", "Las capturas y los pasos están hechos en TIA Portal V18. Con otra versión podés recrear los ejercicios LAD. Pueden cambiar la ubicación de algunos menús y los modelos de CPU disponibles. Si vas a simular en TIA Portal, usá una versión compatible de S7-PLCSIM. El simulador del curso funciona directamente en el navegador."],
      ["¿El curso me sirve si uso un Siemens S7-1500?", "Sí. La lógica LAD de contactos, bobinas, enclavamientos, temporizadores y contadores también se aplica al S7-1500. Los ejemplos del curso están hechos con un S7-1200. Para recrearlos en un S7-1500, usá STEP 7 Professional, seleccioná tu CPU y ajustá las direcciones de entradas y salidas a tu equipo."],
      ["¿Cómo abro el curso descargado?", "Descomprimí el ZIP del Nivel 1 y abrí el archivo HTML en tu navegador. La guía práctica viene en PDF para consultarla mientras hacés los ejercicios."],
    ],
    supportTitle: "¿Tenés dudas sobre el Nivel 1?",
    support: "Si querés saber por dónde empezar o qué necesitás para practicar, escribinos.",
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
    subtitle: "Learn to program a Siemens S7-1200 PLC from scratch. Try Ladder logic in your browser and follow the examples in TIA Portal V18 with S7-PLCSIM.",
    heroSample: "See the sample lessons",
    payment: "Pay in full",
    companionPdf: "Includes the interactive course and a practical guide in PDF.",
    pdfLink: "See what’s in the guide",
    pdfTitle: "Practical guide and exercises",
    pdfIntro: "A 34-page PDF in Spanish to keep handy while programming, with a study path for the course’s 21 lessons.",
    pdfSamplePages: ["Cover", "Contents", "How to use the course", "Addresses and data types", "IEC timers", "Batch counting exercise"],
    pdfContents: [
      ["Quick LAD reference", "Addresses and data types, contacts, coils, timers, counters, comparators, system memory bits and TIA Portal shortcuts."],
      ["Six exercises with explained solutions", "From a motor with status lights to a tank with alternating pumps and a pedestrian traffic light. Each exercise includes a tag table, hints and a network-by-network LAD solution."],
      ["First simulation with S7-PLCSIM", "Guidance on setting up STEP 7 in TIA Portal V18 and completing a first exercise in S7-PLCSIM."],
    ],
    buyAction: "Buy Level 1 on Hotmart",
    buyPending: "Purchase link pending.",
    galleryTitle: "TIA Portal V18 screenshots",
    facts: [["21", "interactive lessons"], ["PDF", "companion guide for the lessons"], ["LAD", "browser-based simulation"], ["Spanish", "course language"]],
    openLesson: "Open the full lesson in Spanish",
    openNewTab: "opens in a new tab",
    samples: [
      { module: "Module 2 · Memory and retention", title: "Start/stop seal-in circuit", summary: "This is the first lesson in Module 2, Memory and Retention, of Level 1. Compare stop-priority and start-priority circuits with the simulator, three practice tasks, a quiz and TIA Portal V18 screenshots. The lesson is in Spanish.", alt: "TIA Portal V18 screenshot of the stop-priority seal-in circuit lesson." },
      { module: "Module 3 · Timers", title: "TON: on-delay timer", summary: "Start the timer, watch when its output switches on, and check the delay in three missions and two questions. The lesson is in Spanish.", alt: "TON timer network in TIA Portal V18." },
    ],
    openImage: "Enlarge screenshot",
    captures: [
      { title: "Normally open contact", text: "A pushbutton input (%I0.0) controls a lamp output (%Q0.0).", alt: "TIA Portal V18 LAD network with the S1 contact connected to the H1 coil." },
      { title: "TON timer", text: "A three-second delay shows when the timer output turns on.", alt: "TIA Portal V18 TON block with a three-second preset time." },
      { title: "Pedestrian traffic light", text: "This project brings steps and timers together in a sequence.", alt: "TIA Portal V18 LAD traffic light project with sequence networks." },
    ],
    programTitle: "Level 1 syllabus",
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
    faqTitle: "Frequently asked questions",
    faq: [
      ["Can I take the course with a different version of TIA Portal?", "The screenshots and walkthroughs use TIA Portal V18. You can recreate the LAD exercises in another version. Some menus may be in different places and the available CPU models can vary. For simulation in TIA Portal, use a compatible version of S7-PLCSIM. The built-in course simulator runs directly in your browser."],
      ["Will this course help if I use a Siemens S7-1500?", "Yes. LAD logic for contacts, coils, seal-in circuits, timers and counters also applies to the S7-1500. The course examples use an S7-1200. To recreate them on an S7-1500, use STEP 7 Professional, select your CPU and adjust the input and output addresses for your hardware."],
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
    subtitle: "Aprenda a programar um CLP Siemens S7-1200 do zero. Pratique Ladder no navegador e siga os exemplos no TIA Portal V18 com S7-PLCSIM.",
    heroSample: "Ver as lições de amostra",
    payment: "À vista",
    companionPdf: "Inclui o curso interativo e o guia prático em PDF.",
    pdfLink: "Ver o conteúdo do guia",
    pdfTitle: "Guia prático e exercícios",
    pdfIntro: "Um PDF de 34 páginas em espanhol para consultar enquanto programa, com um roteiro de estudo para as 21 lições do curso.",
    pdfSamplePages: ["Capa", "Índice", "Como usar o curso", "Endereços e tipos de dados", "Temporizadores IEC", "Exercício de contagem de lotes"],
    pdfContents: [
      ["Referência rápida de LAD", "Endereços e tipos de dados, contatos, bobinas, temporizadores, contadores, comparadores, bits de sistema e atalhos do TIA Portal."],
      ["Seis exercícios com soluções comentadas", "De um motor com sinalização até uma cisterna com bombas alternadas e um semáforo com botão para pedestres. Cada exercício inclui tabela de variáveis, dicas e uma solução LAD explicada rede por rede."],
      ["Primeira simulação com S7-PLCSIM", "Orientação para preparar o STEP 7 no TIA Portal V18 e realizar a primeira prática no S7-PLCSIM."],
    ],
    buyAction: "Comprar Nível 1 na Hotmart",
    buyPending: "Link de compra pendente.",
    galleryTitle: "Capturas do TIA Portal V18",
    facts: [["21", "lições interativas"], ["PDF", "guia de apoio para as lições"], ["LAD", "simulação no navegador"], ["Espanhol", "idioma do curso"]],
    openLesson: "Abrir a lição completa em espanhol",
    openNewTab: "abre em uma nova guia",
    samples: [
      { module: "Módulo 2 · Memória e retenção", title: "Selo de partida e parada", summary: "Esta é a primeira lição do Módulo 2, Memória e retenção, do Nível 1. Compare a prioridade de parada e de partida com o simulador, três desafios, um questionário e capturas do TIA Portal V18. A lição está em espanhol.", alt: "Captura do TIA Portal V18 da lição de selo com prioridade de parada." },
      { module: "Módulo 3 · Temporizadores", title: "TON: retardo na energização", summary: "Acione o temporizador, observe quando a saída liga e confira o retardo em três desafios e duas perguntas. A lição está em espanhol.", alt: "Rede com temporizador TON no TIA Portal V18." },
    ],
    openImage: "Ampliar captura",
    captures: [
      { title: "Contato normalmente aberto", text: "Uma entrada de botão (%I0.0) comanda a saída de uma lâmpada (%Q0.0).", alt: "Rede LAD do TIA Portal V18 com o contato S1 ligado à bobina H1." },
      { title: "Temporizador TON", text: "Um atraso de três segundos mostra quando a saída do temporizador é ativada.", alt: "Bloco TON no TIA Portal V18 com tempo predefinido de três segundos." },
      { title: "Semáforo com travessia de pedestres", text: "Este projeto reúne etapas e temporizadores em uma sequência.", alt: "Projeto LAD de semáforo no TIA Portal V18 com as redes da sequência." },
    ],
    programTitle: "Conteúdo do Nível 1",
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
    faqTitle: "Perguntas frequentes",
    faq: [
      ["Posso fazer o curso com outra versão do TIA Portal?", "As capturas e os passos foram feitos no TIA Portal V18. Você pode recriar os exercícios LAD em outra versão. A localização de alguns menus e os modelos de CPU disponíveis podem variar. Para simular no TIA Portal, use uma versão compatível do S7-PLCSIM. O simulador do curso funciona diretamente no navegador."],
      ["O curso serve para quem usa um Siemens S7-1500?", "Sim. A lógica LAD de contatos, bobinas, circuitos de selo, temporizadores e contadores também se aplica ao S7-1500. Os exemplos do curso usam um S7-1200. Para recriá-los no S7-1500, use o STEP 7 Professional, selecione sua CPU e ajuste os endereços de entradas e saídas ao seu equipamento."],
      ["Como abro o curso depois de baixar?", "Descompacte o ZIP do Nível 1 e abra o arquivo HTML no seu navegador. O guia prático vem em PDF para consulta durante os exercícios."],
    ],
    supportTitle: "Tem dúvidas sobre o Nível 1?",
    support: "Fale com a gente se quiser saber por onde começar ou o que precisa para praticar.",
    supportAction: "Consultar a BOJ",
  },
};
