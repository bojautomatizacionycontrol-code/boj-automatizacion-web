export const workshopFaq = {
  es: (topic, free, total) => [
    ["¿Qué puedo probar gratis?", `Puedes hacer las ${free} lecciones del módulo 1 completo, «${topic}», y dos prácticas adicionales de otros módulos. Solo necesitas un navegador, sin registro ni tarjeta.`],
    ["¿Cómo continúo en el taller después de comprar?", "En el módulo gratuito, abre «Mi avance» (o «Continuar» si ya lo completaste) y selecciona «Descargar mi avance». En el taller completo, abre «Mi avance», elige «Importar avance del módulo 1» y selecciona el archivo. El archivo no incluye las dos prácticas adicionales."],
    ["¿Cómo obtengo el certificado de BOJ?", `Completa las ${total} lecciones del taller. En «Certificado», selecciona «Generar certificado», escribe tu nombre y descarga el certificado de finalización de BOJ en PDF.`],
  ],
  en: (topic, free, total) => [
    ["What can I try for free?", `Try all ${free} lessons in Module 1, “${topic}”, plus two exercises from later modules. They run in Spanish in your browser. No sign-up or card required.`],
    ["How do I continue after purchase?", "In the free module, open “Mi avance” (or “Continuar” if you finished it) and select “Descargar mi avance”. In the full workshop, open “Mi avance”, choose “Importar avance del módulo 1” and select the file. The two extra exercises are separate and do not transfer."],
    ["How do I get my BOJ certificate?", `Complete all ${total} workshop lessons. Open “Certificado”, select “Generar certificado”, enter your name and download your BOJ certificate of completion as a PDF.`],
  ],
  pt: (topic, free, total) => [
    ["O que posso experimentar de graça?", `Faça as ${free} aulas do módulo 1 completo, «${topic}», e duas atividades extras de outros módulos. Todo o conteúdo está em espanhol e funciona no navegador, sem cadastro nem cartão.`],
    ["Como continuo depois da compra?", "No módulo gratuito, abra «Mi avance» (ou «Continuar» se já concluiu o módulo) e selecione «Descargar mi avance». Na oficina completa, abra «Mi avance», escolha «Importar avance del módulo 1» e selecione o arquivo. O progresso das duas atividades extras não é transferido."],
    ["Como obtenho o certificado da BOJ?", `Conclua as ${total} aulas da oficina. Abra «Certificado», selecione «Generar certificado», informe seu nome e baixe o certificado de conclusão da BOJ em PDF.`],
  ],
};
