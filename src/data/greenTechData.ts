export interface PestProfile {
  id: 'babosas' | 'arana_roja' | 'acaros';
  name: string;
  scientificName: string;
  severity: 'Media' | 'Alta';
  imageSrc: string;
  imageAlt: string;
  symptoms: string[];
  symptomSummary: string;
  ecosystemRisk: string;
  ecoSolution: string;
  bioRecipe: string;
  ledMatrix: number[][]; // 5x5 matrix (0 or 1)
  ledPatternName: string;
}

export interface HardwareCostItem {
  id: string;
  name: string;
  category: 'hardware' | 'publicacion';
  falabella: string;
  falabellaNum: number;
  mercadoLibre: string;
  mercadoLibreNum: number;
  amazon: string;
  amazonNum: number;
}

export interface ProjectPhase {
  id: string;
  phase: string;
  activities: string;
  responsibles: string;
  startDate: string;
  endDate: string;
  milestone?: string;
}

export const PEST_PROFILES: PestProfile[] = [
  {
    id: 'babosas',
    name: 'Babosas de huerta',
    scientificName: 'Deroceras reticulatum',
    severity: 'Media',
    imageSrc: '/src/assets/images/plaga_babosa_hoja_1795112878100.jpg',
    imageAlt: 'Babosa sobre hoja verde húmeda de repollo con perforaciones irregulares',
    symptoms: [
      'agujeros_hojas',
      'rastro_brillante',
      'actividad_nocturna',
    ],
    symptomSummary:
      'Perforaciones irregulares en hojas tiernas, pérdida de plántulas y rastros plateados de mucosidad sobre el sustrato húmedo.',
    ecosystemRisk:
      'Los molusquicidas sintéticos contaminan lombrices benéficas y escurren hacia fuentes de agua dulce.',
    ecoSolution:
      'Barrera física perimetral y ajuste de riego exacto para evitar encharcamientos nocturnos.',
    bioRecipe:
      'Anillo seco de ceniza vegetal y posos de café alrededor del tallo + trampa de cáscara húmeda al atardecer.',
    ledPatternName: 'Silueta Babosa (A)',
    ledMatrix: [
      [0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
    ],
  },
  {
    id: 'arana_roja',
    name: 'Araña roja',
    scientificName: 'Tetranychus urticae',
    severity: 'Alta',
    imageSrc: '/src/assets/images/plaga_arana_roja_1795112877941.jpg',
    imageAlt: 'Envés de hoja vegetal con telaraña fina y pequeños puntos rojizos de araña roja',
    symptoms: [
      'telarana_enves',
      'puntos_amarillos',
      'ambiente_seco',
    ],
    symptomSummary:
      'Telaraña sedosa muy fina en el envés de las hojas, punteado clorótico amarillo y desecación acelerada bajo calor.',
    ecosystemRisk:
      'Los acaricidas químicos eliminan depredadores naturales como Phytoseiulus y dejan el suelo estéril.',
    ecoSolution:
      'Nebulización foliar localizada y macerado botánico biodegradable sin residualidad tóxica.',
    bioRecipe:
      'Macerado de ajo (30 g/L) con jabón potásico neutro al 1 %, aplicado al envés al caer la tarde cada 4 días.',
    ledPatternName: 'Patrón Araña Roja (A)',
    ledMatrix: [
      [1, 0, 1, 0, 1],
      [0, 1, 1, 1, 0],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [1, 0, 0, 0, 1],
    ],
  },
  {
    id: 'acaros',
    name: 'Ácaros fitófagos',
    scientificName: 'Polyphagotarsonemus latus',
    severity: 'Alta',
    imageSrc: '/src/assets/images/plaga_acaros_cultivo_1795112878701.jpg',
    imageAlt: 'Hojas de cultivo con punteado plateado fino y bordes enrollados por ataque de ácaros',
    symptoms: [
      'hojas_enrolladas',
      'bronceado_plateado',
      'brotes_deformados',
    ],
    symptomSummary:
      'Punteado plateado o bronceado en brotes jóvenes, deformación de nervaduras y bordes enrollados hacia arriba.',
    ecosystemRisk:
      'El uso repetido de pesticidas de amplio espectro genera resistencia en los ácaros y vuelve el cultivo quebradizo.',
    ecoSolution:
      'Control temprano por umbral de humedad + bio-repelente de ortiga y aceite vegetal emulsionado.',
    bioRecipe:
      'Infusión fermentada de ortiga (1:10 en agua) combinada con extracto suave de neem para proteger polinizadores.',
    ledPatternName: 'Alerta Ácaros (A)',
    ledMatrix: [
      [0, 1, 0, 1, 0],
      [1, 0, 1, 0, 1],
      [0, 1, 1, 1, 0],
      [1, 0, 1, 0, 1],
      [0, 1, 0, 1, 0],
    ],
  },
];

export const LED_WATER_OK: number[][] = [
  [0, 0, 1, 0, 0],
  [0, 1, 1, 1, 0],
  [1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1],
  [0, 1, 1, 1, 0],
];

export const LED_WATER_ALERT: number[][] = [
  [0, 0, 1, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 1, 0, 0],
];

export const SYMPTOM_OPTIONS = [
  {id: 'agujeros_hojas', label: 'Agujeros irregulares en hojas'},
  {id: 'rastro_brillante', label: 'Rastro húmedo o plateado en el suelo'},
  {id: 'telarana_enves', label: 'Telaraña fina en el envés'},
  {id: 'puntos_amarillos', label: 'Punteado amarillo por calor seco'},
  {id: 'hojas_enrolladas', label: 'Bordes de hojas enrollados'},
  {id: 'bronceado_plateado', label: 'Tono bronceado o plateado en brotes'},
];

export const HARDWARE_COSTS: HardwareCostItem[] = [
  {
    id: 'microbit',
    name: 'Micro:bit v2',
    category: 'hardware',
    falabella: '119.000 COP',
    falabellaNum: 119000,
    mercadoLibre: '65.768 COP',
    mercadoLibreNum: 65768,
    amazon: '83.398 COP',
    amazonNum: 83398,
  },
  {
    id: 'sensor_humedad',
    name: 'Sensor de humedad de suelo',
    category: 'hardware',
    falabella: '19.500 COP',
    falabellaNum: 19500,
    mercadoLibre: '15.000 – 60.000 COP (ref. 15.000)',
    mercadoLibreNum: 15000,
    amazon: '31.154 COP',
    amazonNum: 31154,
  },
  {
    id: 'cables',
    name: 'Cables de conexión (SparkFun / jumpers)',
    category: 'hardware',
    falabella: '11.975 COP',
    falabellaNum: 11975,
    mercadoLibre: '15.000 – 30.000 COP (ref. 15.000)',
    mercadoLibreNum: 15000,
    amazon: '32.000 COP',
    amazonNum: 32000,
  },
  {
    id: 'carcasa',
    name: 'Carcasa protectora',
    category: 'hardware',
    falabella: '15.000 – 30.000 COP (ref. 15.000)',
    falabellaNum: 15000,
    mercadoLibre: '3.000 – 30.000 COP (ref. 3.000)',
    mercadoLibreNum: 3000,
    amazon: '25.827 COP',
    amazonNum: 25827,
  },
  {
    id: 'apple_dev',
    name: 'Licencia Apple Developer',
    category: 'publicacion',
    falabella: '310.370 COP',
    falabellaNum: 310370,
    mercadoLibre: '310.370 COP',
    mercadoLibreNum: 310370,
    amazon: '310.370 COP',
    amazonNum: 310370,
  },
  {
    id: 'google_play',
    name: 'Google Play Console',
    category: 'publicacion',
    falabella: '78.296 COP',
    falabellaNum: 78296,
    mercadoLibre: '78.296 COP',
    mercadoLibreNum: 78296,
    amazon: '78.296 COP',
    amazonNum: 78296,
  },
];

export const PROJECT_PHASES: ProjectPhase[] = [
  {
    id: 'fase-1',
    phase: 'Fase 1 · Identificación de ideas en comunidad',
    activities:
      'Organización de hipótesis de campo, diagramas de flujo y diagnóstico ambiental para abordar plagas y desperdicio de agua en la huerta.',
    responsibles: 'Equipo de diagnóstico y diseño',
    startDate: 'Día 1 · Mañana',
    endDate: 'Día 1 · Mediodía',
  },
  {
    id: 'fase-2',
    phase: 'Fase 2 · Programación Micro:bit y sensores',
    activities:
      'Configuración del código con botones A y B, iconos LED 5×5 para plagas y lectura exacta de humedad en mililitros.',
    responsibles: 'Equipo de programación y sensores',
    startDate: 'Día 1 · Mediodía',
    endDate: 'Día 1 · Tarde',
    milestone: 'Prototipo de monitoreo operativo en campo',
  },
  {
    id: 'fase-3',
    phase: 'Fase 3 · Registro de evidencias en bitácora',
    activities:
      'Toma de muestras en parcelas, aplicación de bio-preparados sin químicos y exportación del informe final de conservación.',
    responsibles: 'Investigador de campo',
    startDate: 'Día 1 · Tarde',
    endDate: 'Día 1 · Cierre 22:00 h',
  },
];
