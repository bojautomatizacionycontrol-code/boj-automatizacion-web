import waterPlant from "../assets/works-real/ypf.jpg";
import turbineGenerator from "../assets/ledesma/tren-1280.webp";
import evaporator from "../assets/works-real/calsa.jpg";
import compressor from "../assets/works-real/tgn.jpg";
import controlRoom from "../assets/works-real/gi.jpg";
import packagingHmi from "../assets/works-real/rivoli-hmi.jpg";

// Each id targets the same project in all three versions of the portfolio.
export const homeProjects = [
  {
    id: "ypf-s7-1500",
    image: waterPlant, width: 960, height: 1280,
    es: [
      "Del S5 al S7-1500 en la planta de agua de YPF",
      "Relevamos las señales de campo, adaptamos la lógica del PLC y pusimos en marcha el bombeo con la nueva interfaz HMI.",
      "Tablero de la planta de agua de YPF con CPU S7-1500 y módulos de señales.",
    ],
    en: [
      "From S5 to S7-1500 at YPF’s water plant",
      "We mapped the field signals, adapted the PLC logic and commissioned the pumping system with its new HMI.",
      "YPF water plant control panel with S7-1500 CPU and signal modules.",
    ],
    pt: [
      "Do S5 ao S7-1500 na estação de água da YPF",
      "Mapeamos os sinais de campo, adaptamos a lógica do CLP e colocamos o sistema de bombeamento em operação com a nova IHM.",
      "Painel da estação de água da YPF com CPU S7-1500 e módulos de sinais.",
    ],
  },
  {
    id: "ledesma-bt40",
    image: turbineGenerator, width: 1280, height: 589,
    es: [
      "Turbogenerador BT40 de Ledesma",
      "Conectamos los instrumentos y verificamos los lazos de control y los enclavamientos durante la puesta en marcha.",
      "Turbina de vapor BT40, reductor y generador en la usina de Ledesma.",
    ],
    en: [
      "Ledesma’s BT40 turbine generator",
      "We wired the instruments and checked the control loops and interlocks during commissioning.",
      "BT40 steam turbine, gearbox and generator at the Ledesma power plant.",
    ],
    pt: [
      "Turbogerador BT40 da Ledesma",
      "Conectamos os instrumentos e verificamos as malhas de controle e os intertravamentos durante o comissionamento.",
      "Turbina a vapor BT40, redutor e gerador na usina da Ledesma.",
    ],
  },
  {
    id: "calsa-evaporador",
    image: evaporator, width: 1280, height: 721,
    es: [
      "Nuevas bombas en el evaporador de CALSA",
      "Integramos las bombas y sus señales al PLC y actualizamos las pantallas de operación del evaporador.",
      "Pantalla HMI de CALSA con las etapas de evaporación, las bombas y las variables del proceso.",
    ],
    en: [
      "New pumps for CALSA’s evaporator",
      "We integrated the pumps and their signals into the PLC and updated the evaporator’s operator screens.",
      "CALSA’s HMI showing the evaporation stages, pumps and process variables.",
    ],
    pt: [
      "Novas bombas no evaporador da CALSA",
      "Integramos as bombas e seus sinais ao CLP e atualizamos as telas de operação do evaporador.",
      "Tela da IHM da CALSA com etapas de evaporação, bombas e variáveis do processo.",
    ],
  },
  {
    id: "tgn-motocompresores",
    image: compressor, width: 1280, height: 720,
    es: [
      "Instrumentación en motocompresores de TGN",
      "Instalamos instrumentos de campo y actualizamos los circuitos de mando y protección de los motocompresores de gas.",
      "Motocompresor de TGN con el gabinete de instrumentación de gas de precámara abierto.",
    ],
    en: [
      "Instrumentation for TGN’s gas compressors",
      "We installed field instruments and upgraded the control and protection circuits on the gas compressors.",
      "TGN compressor with its prechamber gas instrumentation cabinet open.",
    ],
    pt: [
      "Instrumentação nos motocompressores da TGN",
      "Instalamos instrumentos de campo e atualizamos os circuitos de comando e proteção dos motocompressores de gás.",
      "Motocompressor da TGN com o painel de instrumentação do gás de pré-câmara aberto.",
    ],
  },
  {
    id: "gi-sgt-800",
    image: controlRoom, width: 1280, height: 591,
    es: [
      "Servicios auxiliares de dos SGT-800",
      "En Generación Independencia programamos el PLC e integramos las señales de los servicios auxiliares al SCADA.",
      "Cuatro pantallas de supervisión en la sala de control de Generación Independencia.",
    ],
    en: [
      "Auxiliary systems for two SGT-800 turbines",
      "At Generación Independencia, we programmed the PLC and integrated auxiliary system signals into SCADA.",
      "Four monitoring screens in the control room at Generación Independencia.",
    ],
    pt: [
      "Sistemas auxiliares de duas SGT-800",
      "Na Generación Independencia, programamos o CLP e integramos os sinais dos sistemas auxiliares ao SCADA.",
      "Quatro telas de supervisão na sala de controle da Generación Independencia.",
    ],
  },
  {
    id: "rivoli-envasadora",
    image: packagingHmi, width: 1280, height: 721,
    es: [
      "Control electrónico de la envasadora Rivoli",
      "Reemplazamos las levas mecánicas por un PLC S7-1200 y un encoder para sincronizar la secuencia de envasado.",
      "Pantalla Siemens de la envasadora de Rivoli con la secuencia de operación.",
    ],
    en: [
      "Electronic control for Rivoli’s packager",
      "We replaced the mechanical cams with an S7-1200 PLC and an encoder to synchronize the packaging sequence.",
      "Siemens HMI showing the operating sequence of Rivoli’s packaging machine.",
    ],
    pt: [
      "Controle eletrônico da empacotadora Rivoli",
      "Substituímos os cames mecânicos por um CLP S7-1200 e um encoder para sincronizar a sequência de embalagem.",
      "IHM Siemens com a sequência de operação da empacotadora da Rivoli.",
    ],
  },
];
