import FreeModule from "../components/FreeModule.jsx";
import { solidworksCheckoutEs } from "./solidworks-checkout-es.js";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CirclePlay,
  BookOpenText,
  CheckCircle2,
  CircleHelp,
  Clock,
  Cuboid,
  Download,
  DraftingCompass,
  FileText,
  FolderOpen,
  Languages,
  Layers3,
  Mail,
  PencilRuler,
  ShieldCheck,
  ShoppingCart,
  XCircle,
} from "lucide-react";

import { returnUnavailable, useCourseCheckout } from "./use-course-checkout.js";
import { coursePriceAction } from "./course-tia-links.js";
import CourseWorkshop from "../components/CourseWorkshop.jsx";
import DeferredManualFlipbook from "../components/DeferredManualFlipbook.jsx";
import { contact } from "../content.js";
import { focusHashTarget } from "../accessibility.js";
import courseCover from "../assets/solidworks-cad-flange.webp";
import manualCover from "../assets/solidworks-manual-preview/cover.webp";
import manualObjectives from "../assets/solidworks-manual-preview/objectives.webp";
import manualInterface from "../assets/solidworks-manual-preview/interface.webp";
import manualSketchRelations from "../assets/solidworks-manual-preview/sketch-relations.webp";
import manualSketchDefinition from "../assets/solidworks-manual-preview/sketch-definition.webp";
import manualGuidedPractice from "../assets/solidworks-manual-preview/guided-practice.webp";
import manualRevolution from "../assets/solidworks-manual-preview/revolution.webp";
import manualCircularPattern from "../assets/solidworks-manual-preview/circular-pattern.webp";
import manualFeatureTree from "../assets/solidworks-manual-preview/feature-tree.webp";
import manualRebuildErrors from "../assets/solidworks-manual-preview/rebuild-errors.webp";
import manualAssemblies from "../assets/solidworks-manual-preview/assemblies.webp";
import manualExplodedView from "../assets/solidworks-manual-preview/exploded-view.webp";
import manualDetailView from "../assets/solidworks-manual-preview/detail-view.webp";
import manualTechnicalDrawings from "../assets/solidworks-manual-preview/technical-drawings.webp";
import manualBalloons from "../assets/solidworks-manual-preview/balloons.webp";

const manualSelection = [
  { page: 1, image: manualCover, es: "Portada", en: "Cover", pt: "Capa" },
  { page: 3, image: manualObjectives, es: "Objetivos del nivel", en: "Learning goals", pt: "Objetivos do nível" },
  { page: 15, image: manualInterface, es: "Interfaz de SolidWorks", en: "SolidWorks interface", pt: "Interface do SolidWorks" },
  { page: 46, image: manualSketchRelations, es: "Relaciones de croquis", en: "Sketch relations", pt: "Relações de esboço" },
  { page: 52, image: manualSketchDefinition, es: "Definición del croquis", en: "Sketch definition", pt: "Definição do esboço" },
  { page: 75, image: manualGuidedPractice, es: "Agujero pasante", en: "Through hole", pt: "Furo passante" },
  { page: 81, image: manualRevolution, es: "Corte de revolución", en: "Revolved cut", pt: "Corte por revolução" },
  { page: 101, image: manualCircularPattern, es: "Matriz circular", en: "Circular pattern", pt: "Padrão circular" },
  { page: 117, image: manualFeatureTree, es: "Árbol de operaciones", en: "Feature tree", pt: "Árvore de recursos" },
  { page: 125, image: manualRebuildErrors, es: "Errores de reconstrucción", en: "Rebuild errors", pt: "Erros de reconstrução" },
  { page: 143, image: manualAssemblies, es: "Relaciones de posición", en: "Assembly mates", pt: "Relações de posição" },
  { page: 160, image: manualExplodedView, es: "Vista explosionada", en: "Exploded view", pt: "Vista explodida" },
  { page: 181, image: manualDetailView, es: "Vista de detalle", en: "Detail view", pt: "Vista de detalhe" },
  { page: 204, image: manualTechnicalDrawings, es: "Plano de ensamblaje", en: "Assembly drawing", pt: "Desenho de montagem" },
  { page: 208, image: manualBalloons, es: "Globos y materiales", en: "Balloons and parts list", pt: "Balões e materiais" },
];
const manualPreviewImages = manualSelection.map(({ image }) => image);
const solidworksCheckoutUrl = "https://pay.hotmart.com/P108131947K";

const modulesByLanguage = {
  es: [
    {
      title: "Introducción a SolidWorks",
      summary: "Conoce la interfaz, los documentos y las decisiones iniciales antes de crear una pieza.",
      topics: ["Diseño CAD y tipos de documentos", "Interfaz y configuración de unidades", "Creación de archivos de pieza", "Manipulación del entorno 3D y reconstrucción", "Buenas prácticas de trabajo"],
    },
    {
      title: "Bocetos y definición geométrica",
      summary: "Aprende a dibujar, relacionar y acotar bocetos para controlar su geometría.",
      topics: ["Inicio de bocetos y entidades básicas", "Relaciones geométricas", "Cota inteligente", "Grados de libertad y estado del boceto", "Herramientas adicionales y buenas prácticas"],
    },
    {
      title: "Operaciones básicas y modelo 3D",
      summary: "Transforma bocetos en piezas y comprende cómo se encadenan las operaciones.",
      topics: ["Extrusiones, cortes y revoluciones", "Asistente para taladro", "Redondeos, chaflanes y vaciados", "Planos y ejes de referencia", "Simetrías y patrones lineales o circulares", "Materiales, medición y propiedades de masa"],
    },
    {
      title: "Edición y resolución de errores",
      summary: "Modifica modelos sin perder de vista sus dependencias y aprende a interpretar advertencias.",
      topics: ["Edición de bocetos y operaciones", "Árbol de operaciones y dependencias", "Supresión, activación y reordenamiento", "Errores y advertencias del modelo", "Referencias robustas e intención de diseño"],
    },
    {
      title: "Ensamblajes básicos",
      summary: "Reúne componentes y controla su posición y movimiento.",
      topics: ["Creación e inserción de componentes", "Componentes fijos, flotantes y grados de libertad", "Relaciones de posición", "Detección de interferencias", "Vistas explosionadas", "Referencias de archivos y Pack and Go"],
    },
    {
      title: "Planos y documentación técnica",
      summary: "Comunica una pieza o ensamblaje mediante vistas, cotas y datos técnicos.",
      topics: ["Plantillas, formato de hoja y cajetín", "Proyecciones, vistas, secciones y detalles", "Escalas, cotas y tolerancias básicas", "Planos de ensamblaje, lista de materiales y globos", "Guardado, exportación y entrega de archivos"],
    },
  ],
  en: [
    { title: "Introduction to SolidWorks", summary: "Explore the interface, document types and first decisions before creating a part.", topics: ["CAD design and document types", "Interface and unit setup", "Creating part files", "3D navigation and rebuilding", "Good working practices"] },
    { title: "Sketches and geometric definition", summary: "Draw, constrain and dimension sketches to control their geometry.", topics: ["Starting sketches and basic entities", "Geometric relations", "Smart Dimension", "Degrees of freedom and sketch status", "Additional tools and good practices"] },
    { title: "Basic features and 3D modeling", summary: "Turn sketches into parts and understand how features are connected.", topics: ["Extrudes, cuts and revolves", "Hole Wizard", "Fillets, chamfers and shells", "Reference planes and axes", "Mirrors, linear and circular patterns", "Materials, measurements and mass properties"] },
    { title: "Editing and troubleshooting", summary: "Modify models while tracking dependencies and interpreting warnings.", topics: ["Editing sketches and features", "Feature tree and dependencies", "Suppressing, restoring and reordering", "Model errors and warnings", "Robust references and design intent"] },
    { title: "Basic assemblies", summary: "Bring components together and control their position and motion.", topics: ["Creating and inserting components", "Fixed and floating components; degrees of freedom", "Assembly mates", "Interference detection", "Exploded views", "File references and Pack and Go"] },
    { title: "Drawings and technical documentation", summary: "Communicate a part or assembly using views, dimensions and technical data.", topics: ["Templates, sheet formats and title blocks", "Projections, views, sections and details", "Scales, dimensions and basic tolerances", "Assembly drawings, bills of materials and balloons", "Saving, exporting and delivering files"] },
  ],
  pt: [
    { title: "Introdução ao SolidWorks", summary: "Conheça a interface, os documentos e as primeiras decisões antes de criar uma peça.", topics: ["Projeto CAD e tipos de documento", "Interface e configuração de unidades", "Criação de arquivos de peça", "Navegação 3D e reconstrução", "Boas práticas de trabalho"] },
    { title: "Esboços e definição geométrica", summary: "Desenhe, relacione e dimensione esboços para controlar a geometria.", topics: ["Início de esboços e entidades básicas", "Relações geométricas", "Cota inteligente", "Graus de liberdade e estado do esboço", "Ferramentas adicionais e boas práticas"] },
    { title: "Recursos básicos e modelo 3D", summary: "Transforme esboços em peças e compreenda como os recursos se relacionam.", topics: ["Extrusões, cortes e revoluções", "Assistente de perfuração", "Arredondamentos, chanfros e cascas", "Planos e eixos de referência", "Espelhamentos e padrões lineares ou circulares", "Materiais, medição e propriedades de massa"] },
    { title: "Edição e resolução de erros", summary: "Modifique modelos acompanhando suas dependências e interpretando avisos.", topics: ["Edição de esboços e recursos", "Árvore de recursos e dependências", "Supressão, ativação e reordenação", "Erros e avisos do modelo", "Referências robustas e intenção de projeto"] },
    { title: "Montagens básicas", summary: "Reúna componentes e controle sua posição e movimento.", topics: ["Criação e inserção de componentes", "Componentes fixos e flutuantes; graus de liberdade", "Relações de posicionamento", "Detecção de interferências", "Vistas explodidas", "Referências de arquivos e Pack and Go"] },
    { title: "Desenhos e documentação técnica", summary: "Comunique uma peça ou montagem por meio de vistas, cotas e dados técnicos.", topics: ["Modelos, formato da folha e carimbo", "Projeções, vistas, cortes e detalhes", "Escalas, cotas e tolerâncias básicas", "Desenhos de montagem, listas de materiais e balões", "Salvamento, exportação e entrega de arquivos"] },
  ],
};

const copyByLanguage = {
  es: {
    title: "Diseño en SolidWorks · Nivel 1",
    productFormat: "Manual teórico-práctico + ejercicios y cuestionarios",
    lead: "Aprende desde cero a construir piezas, ensamblajes sencillos y planos técnicos con una secuencia clara, ejemplos reales de la interfaz y práctica descargable.",
    author: "Sabrina Daniela Chaile",
    authorRole: "Diseñadora Industrial · Autora del manual",
    heroFacts: ["222 páginas", "6 módulos", "Contenido en español"],
    materialAction: "Ver el material real",
    inquiryAction: "Consultar antes de comprar",
    inquirySubject: "Consulta sobre el manual de SolidWorks · Nivel 1",
    coverAlt: "Modelo CAD de una brida metálica con perforaciones y cotas en perspectiva.",
    statusTitle: "SolidWorks · Nivel 1 en Hotmart",
    statusText: "En Hotmart figura como «Nivel Principiante». Incluye el manual de 222 páginas en PDF, ejercicios y cuestionarios en español. Al finalizar, solicita tu certificado de BOJ a soporte.",
    previewTitle: "Muestra del manual",
    previewText: "Explora 15 de las 222 páginas del manual. Sigue el proceso desde el primer croquis hasta el plano de ensamblaje y amplía las capturas para ver cada herramienta.",
    previewAlt: "Vista previa real del manual de SolidWorks",
    previewFacts: [
      { icon: "pages", label: "Extensión", value: "222 páginas" },
      { icon: "modules", label: "Recorrido", value: "6 módulos progresivos" },
      { icon: "language", label: "Idioma", value: "Español" },
      { icon: "version", label: "Versión utilizada", value: "SOLIDWORKS 2024 SP3.1" },
    ],
    offerTitle: "Un paquete de aprendizaje para estudiar y practicar a tu ritmo.",
    offerIntro: "El manual es el eje principal y se entrega acompañado por los archivos prácticos que utiliza durante el recorrido.",
    includes: [
      { title: "Manual completo en PDF", text: "222 páginas de teoría aplicada, procedimientos, ejemplos y criterios de trabajo." },
      { title: "Ejercicios y cuestionarios", text: "Carpeta Ejercicios_NivelPrincipiante con archivos separados para reforzar cada etapa." },
      { title: "Entrega mediante Hotmart", text: "Acceso digital después de la confirmación de la compra en la plataforma." },
      { title: "Soporte durante 30 días", text: "Consultas por correo electrónico, con respuesta dentro de 2 días hábiles." },
    ],
    price: "USD 29",
    priceMeta: "Pago único · Entrega digital",
    purchaseAction: "Comprar ahora en Hotmart",
    purchaseNote: "Pago único. Hotmart muestra las condiciones aplicables antes de confirmar la compra.",
    supportLabel: "Soporte incluido:",
    refundNote: "Hotmart gestiona los reembolsos. Puedes consultar las condiciones antes de pagar.",
    notIncludedTitle: "Información importante antes de comprar",
    certificateLink: "Solicitar certificado de SolidWorks · Hotmart",
    softwareExclusion: "No incluye el software SolidWorks ni su licencia.",
    audienceTitle: "¿Para quién es?",
    audiences: [
      { title: "Estudiantes y principiantes", text: "Para dar los primeros pasos en CAD y comprender la lógica del modelado 3D." },
      { title: "Técnicos y proyectistas", text: "Para representar piezas, realizar cambios sencillos y preparar documentación técnica." },
      { title: "Diseñadores y emprendedores", text: "Para desarrollar conceptos y piezas en 3D destinados a proyectos, fabricación o presentación." },
    ],
    audienceNote: "No se requiere experiencia previa en CAD. Ayuda contar con nociones básicas de dibujo técnico y manejo general de computadora.",
    programTitle: "Contenido del curso",
    programIntro: "Explora los seis módulos, desde los primeros croquis y el modelado 3D hasta los ensamblajes y los planos técnicos.",
    moduleToggle: "Ver contenidos",
    outcomesTitle: "Una base concreta para modelar y documentar proyectos simples.",
    outcomes: ["Crear y administrar archivos de SolidWorks.", "Construir bocetos definidos y piezas con operaciones básicas.", "Editar modelos y analizar errores iniciales.", "Armar ensamblajes sencillos.", "Preparar planos básicos y exportar archivos."],
    materialNote: "Los ejercicios prácticos y cuestionarios se entregan en la carpeta separada Ejercicios_NivelPrincipiante, tal como se indica dentro del manual.",
    closeTitle: "Todo preparado para empezar.",
    closeText: "Compra el material a través de Hotmart o escríbenos si necesitas aclarar algo antes de decidir.",
    allCourses: "Ver todos los cursos",
    allCoursesPath: "/cursos",
    independentNote: "Material independiente. SOLIDWORKS es una marca de sus respectivos titulares; este manual no está afiliado ni avalado por Dassault Systèmes o SOLIDWORKS Corporation.",
  },
  en: {
    title: "SolidWorks Design · Level 1",
    productFormat: "Theory-and-practice manual + exercises and questionnaires",
    lead: "Learn from scratch how to build parts, simple assemblies and technical drawings through a clear sequence, real interface examples and downloadable practice material.",
    author: "Sabrina Daniela Chaile",
    authorRole: "Industrial Designer · Manual author",
    heroFacts: ["222 pages", "6 modules", "Content in Spanish"],
    materialAction: "See the real material",
    inquiryAction: "Ask before buying",
    inquirySubject: "Inquiry about the SolidWorks Level 1 manual",
    coverAlt: "CAD model of a metal flange with drilled holes and dimensions shown in perspective.",
    statusTitle: "SolidWorks · Level 1 on Hotmart",
    statusText: "Listed as “Nivel Principiante” on Hotmart. Includes the 222-page PDF manual, exercises and quizzes in Spanish. Request your BOJ certificate from support after completion.",
    previewTitle: "Manual preview",
    previewText: "Browse 15 of the 222 pages of the Spanish manual. Follow the process from the first sketch to an assembly drawing and enlarge the screenshots to see each tool.",
    previewAlt: "Real preview of the Spanish SolidWorks manual",
    previewFacts: [
      { icon: "pages", label: "Length", value: "222 pages" },
      { icon: "modules", label: "Learning path", value: "6 progressive modules" },
      { icon: "language", label: "Material language", value: "Spanish" },
      { icon: "version", label: "Version used", value: "SOLIDWORKS 2024 SP3.1" },
    ],
    offerTitle: "A self-study package designed for learning and practice.",
    offerIntro: "The manual is the core resource and is delivered with the practical files used throughout the learning path.",
    includes: [
      { title: "Complete PDF manual", text: "222 pages of applied theory, procedures, examples and working criteria." },
      { title: "Exercises and questionnaires", text: "A separate Ejercicios_NivelPrincipiante folder to reinforce each stage." },
      { title: "Delivery through Hotmart", text: "Digital access after payment confirmation on the platform." },
      { title: "30 days of support", text: "Questions by email, with a reply within 2 business days." },
    ],
    price: "USD 29",
    priceMeta: "One-time payment · Digital delivery",
    purchaseAction: "Buy now on Hotmart",
    purchaseNote: "One-time payment. Hotmart displays the applicable terms before you confirm the purchase.",
    supportLabel: "Support included:",
    refundNote: "Refund policy managed through Hotmart; applicable terms will be shown at checkout.",
    notIncludedTitle: "Important information before buying",
    certificateLink: "Request a SolidWorks certificate · Hotmart",
    softwareExclusion: "SolidWorks software and its license are not included.",
    audienceTitle: "Who is it for?",
    audiences: [
      { title: "Students and CAD beginners", text: "For a first step into CAD and the logic of 3D modeling." },
      { title: "Technicians and drafters", text: "For representing parts, making simple changes and preparing technical documents." },
      { title: "Designers and entrepreneurs", text: "For developing 3D concepts and parts for projects, manufacturing or presentations." },
    ],
    audienceNote: "No previous CAD experience is required. Basic technical drawing and general computer skills are helpful.",
    programTitle: "Course content",
    programIntro: "Explore six modules in Spanish, from your first sketches and 3D models to assemblies and technical drawings.",
    moduleToggle: "View topics",
    outcomesTitle: "A practical foundation for simple models and technical documents.",
    outcomes: ["Create and manage SolidWorks files.", "Build defined sketches and parts with basic features.", "Edit models and investigate introductory errors.", "Create simple assemblies.", "Prepare basic drawings and export files."],
    materialNote: "Practical exercises and questionnaires are delivered in the separate Ejercicios_NivelPrincipiante folder, as indicated in the manual.",
    closeTitle: "Everything is ready to begin.",
    closeText: "Purchase the material through Hotmart or contact us if you need clarification before deciding.",
    allCourses: "View all courses",
    allCoursesPath: "/en/courses",
    independentNote: "Independent material. SOLIDWORKS is a trademark of its respective owners; this manual is not affiliated with or endorsed by Dassault Systèmes or SOLIDWORKS Corporation.",
  },
  pt: {
    title: "Design em SolidWorks · Nível 1",
    productFormat: "Manual teórico-prático + exercícios e questionários",
    lead: "Aprenda desde o início a criar peças, montagens simples e desenhos técnicos com uma sequência clara, exemplos reais da interface e material prático para download.",
    author: "Sabrina Daniela Chaile",
    authorRole: "Designer Industrial · Autora do manual",
    heroFacts: ["222 páginas", "6 módulos", "Conteúdo em espanhol"],
    materialAction: "Ver o material real",
    inquiryAction: "Consultar antes de comprar",
    inquirySubject: "Consulta sobre o manual de SolidWorks · Nível 1",
    coverAlt: "Modelo CAD de uma flange metálica com furos e cotas em perspectiva.",
    statusTitle: "SolidWorks · Nível 1 na Hotmart",
    statusText: "Na Hotmart, aparece como “Nivel Principiante”. Inclui o manual de 222 páginas em PDF, exercícios e questionários em espanhol. Ao concluir, solicite seu certificado BOJ ao suporte.",
    previewTitle: "Prévia do manual",
    previewText: "Explore 15 das 222 páginas do manual em espanhol. Acompanhe o processo do primeiro esboço ao desenho de montagem e amplie as imagens para ver cada ferramenta.",
    previewAlt: "Prévia real do manual de SolidWorks em espanhol",
    previewFacts: [
      { icon: "pages", label: "Extensão", value: "222 páginas" },
      { icon: "modules", label: "Percurso", value: "6 módulos progressivos" },
      { icon: "language", label: "Idioma do material", value: "Espanhol" },
      { icon: "version", label: "Versão utilizada", value: "SOLIDWORKS 2024 SP3.1" },
    ],
    offerTitle: "Um pacote de aprendizagem para estudar e praticar no seu ritmo.",
    offerIntro: "O manual é o recurso principal e é entregue com os arquivos práticos utilizados durante o percurso.",
    includes: [
      { title: "Manual completo em PDF", text: "222 páginas de teoria aplicada, procedimentos, exemplos e critérios de trabalho." },
      { title: "Exercícios e questionários", text: "Pasta separada Ejercicios_NivelPrincipiante para reforçar cada etapa." },
      { title: "Entrega pela Hotmart", text: "Acesso digital após a confirmação do pagamento na plataforma." },
      { title: "Suporte por 30 dias", text: "Dúvidas por e-mail, com resposta em até 2 dias úteis." },
    ],
    price: "USD 29",
    priceMeta: "Pagamento único · Entrega digital",
    purchaseAction: "Comprar agora na Hotmart",
    purchaseNote: "Pagamento único. A Hotmart exibe as condições aplicáveis antes da confirmação da compra.",
    supportLabel: "Suporte incluído:",
    refundNote: "Política de reembolso gerenciada pela Hotmart; as condições aplicáveis serão exibidas no checkout.",
    notIncludedTitle: "Informações importantes antes da compra",
    certificateLink: "Solicitar certificado de SolidWorks · Hotmart",
    softwareExclusion: "Não inclui o software SolidWorks nem sua licença.",
    audienceTitle: "Para quem é?",
    audiences: [
      { title: "Estudantes e iniciantes em CAD", text: "Para os primeiros passos em CAD e na lógica da modelagem 3D." },
      { title: "Técnicos e projetistas", text: "Para representar peças, fazer alterações simples e preparar documentação técnica." },
      { title: "Designers e empreendedores", text: "Para desenvolver conceitos e peças em 3D para projetos, fabricação ou apresentação." },
    ],
    audienceNote: "Não é necessária experiência prévia em CAD. Noções básicas de desenho técnico e informática ajudam.",
    programTitle: "Conteúdo do curso",
    programIntro: "Explore seis módulos em espanhol, dos primeiros esboços e modelos 3D às montagens e aos desenhos técnicos.",
    moduleToggle: "Ver temas",
    outcomesTitle: "Uma base concreta para modelos simples e documentos técnicos.",
    outcomes: ["Criar e administrar arquivos do SolidWorks.", "Construir esboços definidos e peças com recursos básicos.", "Editar modelos e analisar erros iniciais.", "Criar montagens simples.", "Preparar desenhos básicos e exportar arquivos."],
    materialNote: "Os exercícios práticos e questionários são entregues na pasta separada Ejercicios_NivelPrincipiante, conforme indicado no manual.",
    closeTitle: "Tudo pronto para começar.",
    closeText: "Compre o material pela Hotmart ou entre em contato se precisar esclarecer alguma dúvida antes de decidir.",
    allCourses: "Ver todos os cursos",
    allCoursesPath: "/pt/cursos",
    independentNote: "Material independente. SOLIDWORKS é uma marca de seus respectivos titulares; este manual não é afiliado nem endossado pela Dassault Systèmes ou pela SOLIDWORKS Corporation.",
  },
};

const directOffers = {
  es: {
    productFormat: "Manual y ejercicios de SolidWorks",
    lead: "Diseña una pieza, ajusta sus medidas y comprueba cómo encaja en un ensamblaje. Termina el recorrido con un plano técnico.",
    heroFacts: ["6 módulos", "Material en español", "3 lecciones gratis"],
    companionPdf: "Las dos ediciones incluyen el manual de 222 páginas en español y un certificado de BOJ al finalizar. Con Mercado Pago lo generas en el taller. Con Hotmart lo solicitas a soporte.",
    offerTitle: "Del primer croquis al plano de conjunto",
    offerIntro: "Con Mercado Pago recibes el manual en PDF y el taller completo en ZIP. La edición de Hotmart incluye el manual, los ejercicios y los cuestionarios.",
    workshop: { title: "Taller y certificado de BOJ", text: "Con Mercado Pago accedes a 30 lecciones interactivas con 179 misiones y 126 preguntas. Al completarlas, pulsa «Certificado»." },
    demo: {
      action: "Ver el taller en acción",
      label: "30 lecciones incluidas con el curso",
      title: "Taller interactivo",
      intro: "¿Cómo pasas de 6 a 8 agujeros sin volver a dibujar la brida? En la lección 20 editas la matriz circular, giras la pieza y compruebas su masa.",
      instructions: "Al terminar el módulo 1, descarga tu avance en «Continuar». Con la edición de Mercado Pago, extrae el ZIP, abre el HTML e importa el avance en «Mi avance».",
      video: "Lección 20 · Modificar una brida",
      play: "Reproducir la demostración del taller de SolidWorks",
      description: "El puntero selecciona MatrizC1, cambia de 6 a 8 instancias y gira la brida. Al consultar las propiedades físicas se completan las seis misiones.",
    },
    practice: { title: "Guías y solucionarios", text: "Seis guías de práctica y seis solucionarios para comparar tus resultados paso a paso." },
    files: { title: "Archivos de SolidWorks", text: "Piezas, ensamblajes y láminas para trabajar en el programa y preparar tus propios planos." },
    materialNote: "Para usar el taller, extrae todo el ZIP y abre el archivo HTML en una computadora con un navegador actualizado y WebGL 2. El avance se guarda en ese navegador. Para editar los modelos CAD necesitas SolidWorks.",
    pdfLink: "Hojear el manual",
    delivery: { title: "Acceso al material", text: "Si pagas con Mercado Pago, recibirás los enlaces por correo. Si compras en Hotmart, encontrarás el material en tu cuenta." },
    options: "Ver opciones de compra",
    methods: "Elige cómo pagar",
    purchaseNote: "Paga en pesos con Mercado Pago en Argentina o compra en dólares con Hotmart desde otros países.",
    refundNote: "Para reembolsos de Mercado Pago, escríbenos con el número de operación. En Hotmart, pide el reembolso desde tu cuenta.",
    closeText: "Elige tu forma de pago o escríbenos si tienes dudas sobre el material.",
    checkout: solidworksCheckoutEs,
  },
  en: {
    productFormat: "SolidWorks manual and exercises",
    lead: "Design a part, change its dimensions and check how it fits into an assembly. Finish with a technical drawing.",
    heroFacts: ["6 modules", "Materials in Spanish", "3 free lessons"],
    companionPdf: "Both editions include the 222-page Spanish manual and a BOJ certificate of completion. Generate it in the Mercado Pago workshop or request it from BOJ support for Hotmart.",
    offerTitle: "From your first sketch to an assembly drawing",
    offerIntro: "The Mercado Pago edition includes the PDF manual and the full workshop ZIP. The Hotmart edition includes the manual, exercises and quizzes.",
    workshop: { title: "Workshop and BOJ certificate", text: "The Mercado Pago edition includes 30 interactive lessons with 179 missions and 126 questions. After all 30 lessons, select “Certificado”." },
    demo: {
      action: "See the workshop in action",
      label: "30 lessons included with the course",
      title: "Interactive workshop",
      intro: "How do you go from 6 to 8 holes without redrawing the flange? In lesson 20, you edit the circular pattern, rotate the part and check its mass.",
      instructions: "After module 1, download your progress under “Continuar”. With the Mercado Pago edition, extract the ZIP, open the HTML and import your progress under “Mi avance”.",
      video: "Lesson 20 · Modifying a flange",
      play: "Play the SolidWorks workshop demo in Spanish",
      description: "The pointer selects MatrizC1, changes the instance count from 6 to 8 and rotates the flange. Checking the mass properties completes all six missions.",
    },
    practice: { title: "Practice guides and solutions", text: "Six practice guides and six sets of worked solutions to check your results step by step." },
    files: { title: "SolidWorks files", text: "Use the parts, assemblies and reference sheets to create your own drawings in SolidWorks." },
    materialNote: "Extract the entire ZIP and open the HTML file on a computer with an up-to-date browser and WebGL 2. Progress is saved in that browser. You need SolidWorks to edit the CAD models.",
    pdfLink: "Preview the manual",
    delivery: { title: "Access to your materials", text: "If you pay with Mercado Pago, you’ll receive download links by email. For Hotmart purchases, sign in to your Hotmart account." },
    options: "View payment options",
    methods: "Choose how to pay",
    purchaseNote: "Pay in pesos with Mercado Pago in Argentina or in US dollars with Hotmart from other countries.",
    refundNote: "For help with a Mercado Pago purchase, email us the transaction number. For Hotmart purchases, request refunds in your Hotmart account.",
    closeText: "Choose a payment method or contact us with any questions about the material.",
    checkout: {
      directMaterial: "Get the PDF and a ZIP with 30 lessons, practice guides and CAD models by email.",
      hotmartMaterial: "Listed as “Nivel Principiante” on Hotmart. Includes the PDF, exercises and quizzes. Request your certificate from BOJ support.",
      intro: "After Mercado Pago confirms payment, we’ll email you links to the PDF manual and a ZIP with the 30-lesson workshop, practice guides, solutions and models. All materials are in Spanish.",
      recoverIntro: "To recover your SolidWorks materials, enter the email address you gave BOJ before paying with Mercado Pago.",
      seller: "Sabrina Daniela Chaile will receive the payment.",
      sent: "We emailed both download links. They expire in 7 days. Choose “Recover my access” to request new links.",
      sending: "We’re preparing your email with both download links. You don’t need to pay again.",
    },
  },
  pt: {
    productFormat: "Manual e exercícios de SolidWorks",
    lead: "Aprenda a projetar uma peça, ajustar as dimensões e conferir o encaixe na montagem. Finalize com um desenho técnico.",
    heroFacts: ["6 módulos", "Material em espanhol", "3 aulas grátis"],
    companionPdf: "As duas edições incluem o manual de 222 páginas em espanhol e certificado BOJ ao concluir. Pelo Mercado Pago, gere o PDF na oficina. Pela Hotmart, solicite ao suporte.",
    offerTitle: "Do primeiro esboço ao desenho de conjunto",
    offerIntro: "Pelo Mercado Pago, você recebe o manual em PDF e a oficina completa em ZIP. A edição da Hotmart inclui o manual, os exercícios e os questionários.",
    workshop: { title: "Oficina e certificado BOJ", text: "Pelo Mercado Pago, você tem acesso a 30 aulas interativas com 179 missões e 126 perguntas. Ao concluir as 30 aulas, toque em “Certificado”." },
    demo: {
      action: "Ver a oficina em ação",
      label: "30 aulas incluídas no curso",
      title: "Oficina interativa",
      intro: "Como passar de 6 para 8 furos sem redesenhar a flange? Na aula 20, você edita o padrão circular, gira a peça e confere a massa.",
      instructions: "Ao concluir o módulo 1, baixe seu progresso em “Continuar”. Na edição do Mercado Pago, extraia o ZIP, abra o HTML e importe o progresso em “Mi avance”.",
      video: "Aula 20 · Como modificar uma flange",
      play: "Reproduzir a demonstração da oficina de SolidWorks em espanhol",
      description: "O cursor seleciona MatrizC1, altera o número de instâncias de 6 para 8 e gira a flange. Ao consultar as propriedades de massa, as seis missões são concluídas.",
    },
    practice: { title: "Guias e soluções", text: "Seis guias de exercícios e seis cadernos de soluções para conferir os resultados passo a passo." },
    files: { title: "Arquivos do SolidWorks", text: "Peças, montagens e pranchas de referência para criar seus próprios desenhos no programa." },
    materialNote: "Extraia todo o ZIP e abra o arquivo HTML em um computador com navegador atualizado e WebGL 2. O progresso fica salvo nesse navegador. Para editar os modelos CAD, você precisa do SolidWorks.",
    pdfLink: "Folhear o manual",
    delivery: { title: "Acesso ao material", text: "Se pagar pelo Mercado Pago, você receberá os links por e-mail. Se comprar pela Hotmart, acesse o material na sua conta." },
    options: "Ver opções de compra",
    methods: "Escolha como pagar",
    purchaseNote: "Na Argentina, pague em pesos pelo Mercado Pago. Nos demais países, compre em dólares pela Hotmart.",
    refundNote: "Para reembolsos pelo Mercado Pago, envie o número da operação por e-mail. Na Hotmart, solicite o reembolso pela sua conta.",
    closeText: "Escolha a forma de pagamento ou fale conosco se tiver dúvidas sobre o material.",
    checkout: {
      directMaterial: "Receba por e-mail o PDF e o ZIP com 30 aulas, exercícios e modelos CAD.",
      hotmartMaterial: "Na Hotmart, aparece como “Nivel Principiante”. Inclui PDF, exercícios e questionários. Certificado pelo suporte.",
      intro: "Após a confirmação do Mercado Pago, você receberá por e-mail os links para o manual em PDF e o ZIP com a oficina de 30 aulas, os guias, as soluções e os modelos. Todo o material está em espanhol.",
      recoverIntro: "Para recuperar o material de SolidWorks, informe o e-mail que você usou na BOJ antes de pagar pelo Mercado Pago.",
      seller: "Sabrina Daniela Chaile receberá o pagamento.",
      sent: "Enviamos os dois links por e-mail. Eles expiram em 7 dias. Você pode solicitar novos links em “Recuperar meu acesso”.",
      sending: "Estamos preparando o e-mail com seus links para download. Você não precisa pagar novamente.",
    },
  },
};

const moduleIcons = [BookOpenText, PencilRuler, Cuboid, Layers3, DraftingCompass, FileText];
const offerIcons = [BookOpenText, FolderOpen, Download, Clock];
const directIcons = [Cuboid, BookOpenText, PencilRuler, FolderOpen, Download, Clock];
const previewIcons = { pages: BookOpenText, modules: Layers3, language: Languages, version: ShieldCheck };

export function SolidWorksCourseContent({ route = "/cursos/solidworks", checkout, unavailable }) {
  const language = route.startsWith("/en/") ? "en" : route.startsWith("/pt/") ? "pt" : "es";
  const [Certificate, setCertificate] = useState(null);
  useEffect(() => {
    let active = true;
    import("./SolidWorksCertificate.jsx").then(module => {
      if (active) setCertificate(() => module.default);
    }).catch(() => {}); // Keep the direct email link if the form cannot load.
    return () => { active = false; };
  }, []);
  const offer = checkout && directOffers[language];
  const copy = offer ? { ...copyByLanguage[language], ...offer } : copyByLanguage[language];
  const hotmartLink = (
    <a className="mock-btn mock-btn-primary solidworks-purchase-link" href={solidworksCheckoutUrl} target="_blank" rel="noopener noreferrer">{copy.purchaseAction}<ShoppingCart size={18} aria-hidden="true" /></a>
  );
  const paymentLink = (
    <a className="mock-btn mock-btn-primary solidworks-purchase-link" href="#sw-compra">{offer?.options || coursePriceAction[language]}<ArrowRight size={18} aria-hidden="true" /></a>
  );
  const materials = offer
    ? [offer.workshop, copy.includes[0], offer.practice, offer.files, offer.delivery, copy.includes[3]]
    : copy.includes;
  const icons = offer ? directIcons : offerIcons;
  const modules = modulesByLanguage[language];
  const previewPages = manualSelection.map((sample) => ({
    label: `${language === "en" ? "p." : "pág."} ${sample.page} · ${sample[language]}`,
  }));
  const inquiryHref = `mailto:${contact.email}?subject=${encodeURIComponent(copy.inquirySubject)}`;

  return (
    <div className="solidworks-course-page">
      <section className="solidworks-hero" aria-labelledby="solidworks-title">
        <div className="section-container solidworks-hero-grid">
          <div className="solidworks-hero-copy">
            <h1 id="solidworks-title">{copy.title}</h1>
            <p className="solidworks-product-format">{copy.productFormat}</p>
            <p className="solidworks-hero-lead">{copy.lead}</p>
            <ul className="solidworks-hero-facts" aria-label={copy.productFormat}>
              {copy.heroFacts.map((fact) => <li key={fact}><CheckCircle2 size={16} aria-hidden="true" />{fact}</li>)}
            </ul>
            <div className="solidworks-author">
              <span className="solidworks-author-monogram" aria-hidden="true">SC</span>
              <span><strong>{copy.author}</strong><small>{copy.authorRole}</small></span>
            </div>
            <div className="solidworks-hero-actions">
              <a className="mock-btn mock-btn-primary" href={language === "es" ? "#modulo-gratis" : "#material"}>{language === "es" ? "Probar el módulo 1 gratis" : copy.materialAction}<ArrowRight size={18} aria-hidden="true" /></a>
              <a className="mock-btn mock-btn-outline" href="#sw-compra">{coursePriceAction[language]}<ArrowRight size={18} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className="solidworks-cover">
            <div className="solidworks-cover-frame"><img src={courseCover} alt={copy.coverAlt} width="1536" height="1024" loading="eager" decoding="async" /></div>
          </figure>
        </div>
      </section>

      <div className="boj-free-shell"><FreeModule slug="solidworks" language={language} /></div>
      <section className="solidworks-preview" id="material">
        <div className="section-container solidworks-preview-grid">
          <div className="solidworks-preview-copy">
            <h2>{copy.previewTitle}</h2>
            <p>{copy.previewText}</p>
            <dl className="solidworks-preview-facts">
              {copy.previewFacts.map((fact) => {
                const FactIcon = previewIcons[fact.icon];
                return <div key={fact.label}><FactIcon size={20} aria-hidden="true" /><dt>{fact.label}</dt><dd>{fact.value}</dd></div>;
              })}
            </dl>
            {offer && (
              <a className="solidworks-demo-link" href="#sw-taller">
                <CirclePlay size={20} aria-hidden="true" />{offer.demo.action}
              </a>
            )}
          </div>
          <div className="solidworks-preview-viewer">
            <DeferredManualFlipbook images={manualPreviewImages} pages={previewPages} variant="full" altPrefix={copy.previewAlt} language={language} />
          </div>
        </div>
      </section>

      {offer && (
        <div className="solidworks-workshop">
          <div className="section-container">
            <CourseWorkshop prefix="sw" copy={offer.demo} media="/videos/solidworks/brida" duration={27}>
              {paymentLink}
            </CourseWorkshop>
          </div>
        </div>
      )}

      <section className="solidworks-offer" id="incluye">
        <div className="section-container">
          <div className="solidworks-section-heading"><h2>{copy.offerTitle}</h2><p>{copy.offerIntro}</p></div>
          <div className="solidworks-offer-grid">
            <div className="solidworks-includes-list">
              {materials.map((item, index) => {
                const OfferIcon = icons[index];
                return <article className="solidworks-include-card" key={item.title}><span><OfferIcon size={22} aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.text}</p></div></article>;
              })}
            </div>
            <aside className="solidworks-purchase-help" aria-label={offer?.methods || coursePriceAction[language]}>
              <h3>{offer?.methods || coursePriceAction[language]}</h3>
              <p className="solidworks-methods-note">{copy.purchaseNote}</p>
              {paymentLink}
              <a className="solidworks-support-link" href={`mailto:${contact.email}`}><Mail size={17} aria-hidden="true" /><span><strong>{copy.supportLabel}</strong>{contact.email}</span></a>
              <a className="solidworks-support-link" href="#certificado-hotmart" onClick={() => {
                const panel = document.querySelector("#certificado-hotmart .sw-cert-panel");
                if (panel) panel.open = true;
              }}><CheckCircle2 size={17} aria-hidden="true" /><strong>{copy.certificateLink}</strong></a>
              <p className="solidworks-refund-note"><ShieldCheck size={17} aria-hidden="true" />{copy.refundNote}</p>
            </aside>
          </div>
          <div className="solidworks-not-included">
            <h3>{copy.notIncludedTitle}</h3>
            <ul>
              <li><XCircle size={18} aria-hidden="true" />{copy.softwareExclusion}</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="solidworks-audience">
        <div className="section-container">
          <div className="solidworks-section-heading"><h2>{copy.audienceTitle}</h2></div>
          <div className="solidworks-audience-grid">
            {copy.audiences.map((audience) => <article className="solidworks-audience-card" key={audience.title}><h3>{audience.title}</h3><p>{audience.text}</p></article>)}
          </div>
          <p className="solidworks-audience-note"><CircleHelp size={18} aria-hidden="true" />{copy.audienceNote}</p>
        </div>
      </section>

      <section className="solidworks-program" id="programa">
        <div className="section-container">
          <div className="solidworks-section-heading"><h2>{copy.programTitle}</h2><p>{copy.programIntro}</p></div>
          <div className="solidworks-module-list">
            {modules.map((module, index) => {
              const ModuleIcon = moduleIcons[index];
              return <details className="solidworks-module" key={module.title} open={index === 0}>
                <summary><span className="solidworks-module-number">0{index + 1}</span><span className="solidworks-module-icon"><ModuleIcon size={22} aria-hidden="true" /></span><span className="solidworks-module-heading"><strong>{module.title}</strong><small>{module.summary}</small></span><span className="solidworks-module-toggle">{copy.moduleToggle}<span aria-hidden="true">+</span></span></summary>
                <ul>{module.topics.map((topic) => <li key={topic}><CheckCircle2 size={16} aria-hidden="true" />{topic}</li>)}</ul>
              </details>;
            })}
          </div>
        </div>
      </section>

      {offer ? (
        <checkout.Component product="solidworks" mode={checkout.mode} payment={checkout.payment}
          copy={copy} price={copy.price} language={language} level={1}>
          {hotmartLink}
        </checkout.Component>
      ) : (
        <section className="solidworks-status" id="sw-compra" aria-labelledby="solidworks-status-title">
          <div className="section-container solidworks-status-inner">
            <span className="solidworks-status-mark" aria-hidden="true" />
            <div className="solidworks-status-copy"><h2 id="solidworks-status-title">{copy.statusTitle}</h2><p>{copy.statusText}</p>{unavailable && <p role="alert">{returnUnavailable[language]}</p>}</div>
            <div className="solidworks-status-price"><span>{copy.priceMeta}</span><strong>{copy.price}</strong>{hotmartLink}</div>
          </div>
        </section>
      )}

      <section id="certificado-hotmart" tabIndex={-1}>
        <div className="section-container">{Certificate
          ? <Certificate language={language} email={contact.email} />
          : <a href={`mailto:${contact.email}?subject=Certificado%20SolidWorks%20Hotmart`}>{copy.certificateLink}</a>}</div>
      </section>

      <section className="solidworks-outcomes">
        <div className="section-container solidworks-outcomes-grid">
          <div><h2>{copy.outcomesTitle}</h2></div>
          <div><ul>{copy.outcomes.map((outcome) => <li key={outcome}><CheckCircle2 size={20} aria-hidden="true" />{outcome}</li>)}</ul><p>{copy.materialNote}</p></div>
        </div>
      </section>

      <section className="solidworks-close">
        <div className="section-container solidworks-close-inner">
          <h2>{copy.closeTitle}</h2>
          <p>{copy.closeText}</p>
          <div className="solidworks-hero-actions">
            {offer ? paymentLink : (
              <a className="mock-btn mock-btn-primary solidworks-purchase-link" href={solidworksCheckoutUrl} target="_blank" rel="noopener noreferrer">{copy.purchaseAction}<ShoppingCart size={18} aria-hidden="true" /></a>
            )}
            <a className="mock-btn mock-btn-outline" href={inquiryHref}>{copy.inquiryAction}<Mail size={18} aria-hidden="true" /></a>
            <a className="mock-btn mock-btn-outline" href={copy.allCoursesPath}>{copy.allCourses}<ArrowRight size={18} aria-hidden="true" /></a>
          </div>
          <small>{copy.independentNote}</small>
        </div>
      </section>
    </div>
  );
}

export default function SolidWorksCoursePage({ route }) {
  const { checkout, unavailable } = useCourseCheckout("solidworks");
  useEffect(() => {
    // The workshop is mounted only after the local offer has loaded.
    if (checkout && ["#sw-taller", "#certificado-hotmart"].includes(window.location.hash)) focusHashTarget(window.location.hash);
  }, [checkout]);

  return <SolidWorksCourseContent route={route} checkout={checkout} unavailable={unavailable} />;
}
