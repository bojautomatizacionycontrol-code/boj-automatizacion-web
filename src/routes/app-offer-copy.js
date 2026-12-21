export const appOfferCopy = {
  en: {
    includes: [
      { icon: "Cpu", title: "Start from symptoms or LEDs", text: "Select the Siemens S7-300/400 CPU and record the LEDs you see, or choose the observed symptom." },
      { icon: "FileSearch", title: "Your next check", text: "Follow questions that guide you toward a field check or a check in STEP 7. You can leave a reading unverified." },
      { icon: "ShieldCheck", title: "Hypotheses based on evidence", text: "Hypotheses prioritized according to the available evidence and its relative weight." },
      { icon: "RefreshCcw", title: "Saved diagnostic session", text: "Resume your diagnostic session in the same browser when you have a new reading." },
      { icon: "ClipboardCheck", title: "Editable technical report", text: "Record the equipment and work details, include your diagnostic findings and export the report." },
      { icon: "Settings", title: "Cases and technical library", text: "Consult cases and reference material on CPUs, networks, modules and signals." },
    ],
    trialFaq: { question: "What can I use during the trial?", answer: "For 14 days after activation, you can try the guided workflow online with limited features. A PRO license is required to prepare and export technical reports." },
    offlineFaq: { question: "How does offline access work?", answer: "The free trial runs online. Monthly, course-bundle and Professional licenses support up to 2 days offline from the last successful online check. Business supports up to 7 days. Validate your license online to renew that period." },
  },
  pt: {
    includes: [
      { icon: "Cpu", title: "Início por sintomas ou LEDs", text: "Selecione a CPU Siemens S7-300/400 e registre os LEDs do painel ou escolha o sintoma observado." },
      { icon: "FileSearch", title: "Próxima verificação", text: "Siga perguntas que indicam o que verificar em campo ou no STEP 7. Você pode deixar uma leitura pendente." },
      { icon: "ShieldCheck", title: "Hipóteses com base nas evidências", text: "Hipóteses priorizadas conforme às evidências disponíveis e ao seu peso relativo." },
      { icon: "RefreshCcw", title: "Diagnóstico salvo", text: "Retome o diagnóstico no mesmo navegador quando tiver uma nova leitura." },
      { icon: "ClipboardCheck", title: "Relatório técnico editável", text: "Registre os dados do equipamento e da intervenção, inclua o diagnóstico e exporte o relatório." },
      { icon: "Settings", title: "Casos e biblioteca técnica", text: "Consulte casos e referências sobre CPUs, redes, módulos e sinais." },
    ],
    trialFaq: { question: "O que posso usar durante o teste?", answer: "Durante 14 dias a partir da ativação, você pode testar o diagnóstico guiado online com recursos limitados. A preparação e a exportação do relatório técnico exigem uma licença PRO." },
    offlineFaq: { question: "Como funciona o acesso offline?", answer: "O teste gratuito funciona online. Licenças mensais, pacote com curso e Profissional permitem até 2 dias offline desde a última validação online bem-sucedida. Empresarial permite até 7 dias. Valide a licença online para renovar esse período." },
  },
};

export function appOfferFaq(language, original) {
  const { trialFaq, offlineFaq } = appOfferCopy[language];
  return [trialFaq, ...original.map((item) => item.question === offlineFaq.question ? offlineFaq : item)];
}
