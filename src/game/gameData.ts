import {EcosystemStatus} from '../types/ecosystem';

export type ToolMode =
  | 'escaner'
  | 'riego'
  | 'biocontrol'
  | 'sembrar'
  | 'azadon'
  | 'compost'
  | 'sonda'
  | 'muestra';

export type PestKind = 'babosas' | 'arana_roja' | 'acaros' | 'ninguna';
export type PestItemId = 'general_bio' | 'trampa_babosas' | 'macerado_ajo' | 'ortiga_neem';
export type StationKind = 'biolab' | 'pump' | 'microbit';
export type ResearcherRole = 'fitopatologo' | 'hidrico' | 'edafologo' | 'coordinador';
export type BuildingKind =
  | 'agroshop'
  | 'techshop'
  | 'cafe'
  | 'market'
  | 'mall'
  | 'realestate'
  | 'dealership'
  | 'infirmary'
  | 'workshop'
  | 'mechanic'
  | 'bakery'
  | 'library'
  | 'bank'
  | 'gym'
  | 'restaurant'
  | 'cinema'
  | 'fashion'
  | 'apt_entry'
  | 'home';

export type StoreKind = Exclude<BuildingKind, 'apt_entry' | 'home'>;

export type InteriorZone =
  | 'outdoor'
  | 'lobby'
  | 'apt_101'
  | 'apt_102'
  | 'apt_201'
  | 'apt_202'
  | `store_${StoreKind}`;

export type HouseTierId =
  | 'none'
  | 'estudio'
  | 'apto'
  | 'duplex'
  | 'casa_jardin'
  | 'villa_solar';

export type VehicleTierId =
  | 'none'
  | 'scooter'
  | 'moto'
  | 'sedan'
  | 'ecovan'
  | 'camioneta';

export interface RoleProfile {
  id: ResearcherRole;
  title: string;
  subtitle: string;
  specialty: string;
  startingWater: number;
  startingBio: number;
  startingSeeds: number;
  startingCompost: number;
  startingProbes: number;
  startingMoney: number;
}

export const RESEARCHER_ROLES: RoleProfile[] = [
  {
    id: 'fitopatologo',
    title: 'Fitopatólogo(a) Urbano(a)',
    subtitle: 'Control Biológico y Muestreo',
    specialty:
      'Erradica plagas más rápido (-85 severidad), cobra +20 % por diagnósticos y empieza con +3 Bio-Control.',
    startingWater: 5,
    startingBio: 6,
    startingSeeds: 5,
    startingCompost: 4,
    startingProbes: 3,
    startingMoney: 65000,
  },
  {
    id: 'hidrico',
    title: 'Ingeniero(a) Hídrico(a)',
    subtitle: 'Riego Exacto y Sondas P0',
    specialty:
      'Ahorra +25 % adicional de mL, cobra +20 % en contratos de riego y empieza con +4 Riego y +3 Sondas.',
    startingWater: 10,
    startingBio: 3,
    startingSeeds: 5,
    startingCompost: 3,
    startingProbes: 7,
    startingMoney: 70000,
  },
  {
    id: 'edafologo',
    title: 'Edafólogo(a) Restaurador(a)',
    subtitle: 'Suelos Quebradizos y Compost',
    specialty:
      'El Compost regenera +38 % de salud del suelo, paga mejor la revegetación e inicia con +4 Compost y +4 plántulas.',
    startingWater: 6,
    startingBio: 3,
    startingSeeds: 10,
    startingCompost: 8,
    startingProbes: 4,
    startingMoney: 60000,
  },
  {
    id: 'coordinador',
    title: 'Coordinador(a) Ambiental',
    subtitle: 'Gestión Integral de Ciudad',
    specialty:
      'Balance completo para dirigir la huerta urbana, negociar en tiendas y coordinar a toda la comunidad.',
    startingWater: 7,
    startingBio: 4,
    startingSeeds: 7,
    startingCompost: 5,
    startingProbes: 5,
    startingMoney: 80000,
  },
];

export type ApartmentUnitId = '101' | '102' | '201' | '202';

export interface ApartmentUnitProfile {
  unitId: ApartmentUnitId;
  floor: number;
  wing: string;
  title: string;
  areaSqm: number;
  orientation: string;
  neighborHost: string;
  summary: string;
  highlights: string[];
  accentClass: string;
}

export const APARTMENT_UNITS: ApartmentUnitProfile[] = [
  {
    unitId: '101',
    floor: 1,
    wing: 'Ala Este · Frente a la Huerta',
    title: 'Suite Residencial 101',
    areaSqm: 78,
    orientation: 'Vista Norte al Parque',
    neighborHost: 'Suite Principal Disponible',
    summary:
      'Suite completa con dormitorio principal, cocina integral con barra, escritorio de mercado mayorista y espacio ampliable para muebles.',
    highlights: ['Cocina integral', 'Dormitorio completo', 'Escritorio de gestión'],
    accentClass: 'text-teal-700',
  },
  {
    unitId: '102',
    floor: 1,
    wing: 'Ala Este · Sector Jardín',
    title: 'Residencia Gastronómica 102',
    areaSqm: 72,
    orientation: 'Vista Sur · Avenida Central',
    neighborHost: 'Anfitriona: Elena Morales',
    summary:
      'Departamento cálido con cocina gourmet, comedor orgánico para cuatro personas, macetas aromáticas y despensa de recetas caseras.',
    highlights: ['Comedor 4 puestos', 'Cocina gourmet', 'Hierbas aromáticas'],
    accentClass: 'text-rose-700',
  },
  {
    unitId: '201',
    floor: 2,
    wing: 'Ala Oeste · Torre Sensorial',
    title: 'Estudio de Telemetría 201',
    areaSqm: 74,
    orientation: 'Vista Norte · Cuenca',
    neighborHost: 'Anfitrión: Diego Salazar',
    summary:
      'Taller técnico equipado con banco en L, prototipo Micro:bit v2, monitores dobles de telemetría, impresora 3D y estación de sondas P0.',
    highlights: ['Banco Micro:bit v2', 'Impresora 3D', 'Doble monitor'],
    accentClass: 'text-sky-700',
  },
  {
    unitId: '202',
    floor: 2,
    wing: 'Ala Oeste · Mirador Botánico',
    title: 'Invernadero Interior 202',
    areaSqm: 76,
    orientation: 'Vista Panorámica · Arroyo',
    neighborHost: 'Anfitriona: Natalia Rojas',
    summary:
      'Estudio luminoso con estantería botánica escalonada, cestas florales colgantes, mesa inclinada de diseño y esquejes vivos.',
    highlights: ['Vivero interior 3 niveles', 'Cestas colgantes', 'Mesa de diseño'],
    accentClass: 'text-emerald-700',
  },
];

export type BuildingArchStyle =
  | 'commercial'
  | 'townhouse'
  | 'atrium'
  | 'civic'
  | 'tower'
  | 'workshop';

export interface CityBuilding {
  id: string;
  kind: BuildingKind;
  name: string;
  subtitle: string;
  actionHint: string;
  x: number;
  z: number;
  rotY: number;
  width: number;
  depth: number;
  height: number;
  wallColor: number;
  trimColor: number;
  awningColor: number;
  accentHex: string;
  archStyle?: BuildingArchStyle;
}

export const CITY_BUILDINGS: CityBuilding[] = [
  // === PASEO COMERCIAL OESTE (Bloque Oeste frente al Parque Central, locales adosados) ===
  {
    id: 'BLD-TECH',
    kind: 'techshop',
    name: 'TecnoCuenca Hardware',
    subtitle: 'Sensores Micro:bit v2, sondas P0 y bombas mL',
    actionHint: '[E] o Clic · Entrar a la tienda TecnoCuenca',
    x: -36.0,
    z: -7.6,
    rotY: Math.PI / 2,
    width: 7.4,
    depth: 7.0,
    height: 7.2,
    wallColor: 0x2c4a6e,
    trimColor: 0xe2e8f0,
    awningColor: 0x0284c7,
    accentHex: '#0284c7',
    archStyle: 'atrium',
  },
  {
    id: 'BLD-AGRO',
    kind: 'agroshop',
    name: 'Agroveterinaria El Sembrador',
    subtitle: 'Insumos orgánicos, plántulas y compost',
    actionHint: '[E] o Clic · Entrar por la puerta a Agroveterinaria',
    x: -36.0,
    z: 0.2,
    rotY: Math.PI / 2,
    width: 7.4,
    depth: 7.0,
    height: 6.4,
    wallColor: 0xb86442,
    trimColor: 0xfef3c7,
    awningColor: 0x15803d,
    accentHex: '#15803d',
    archStyle: 'townhouse',
  },
  {
    id: 'BLD-INFIRMARY',
    kind: 'infirmary',
    name: 'Enfermería Ciudad Verde',
    subtitle: 'Primeros auxilios, curación post-choque y botiquines',
    actionHint: '[E] o Clic · Entrar a Enfermería Ciudad Verde',
    x: -36.0,
    z: 8.0,
    rotY: Math.PI / 2,
    width: 7.4,
    depth: 7.0,
    height: 6.8,
    wallColor: 0xe8edf2,
    trimColor: 0xe11d48,
    awningColor: 0xbe123c,
    accentHex: '#be123c',
    archStyle: 'civic',
  },
  {
    id: 'BLD-MALL',
    kind: 'mall',
    name: 'Almacén Hogar & Ciudad Verde',
    subtitle: 'Muebles para departamento, botas pro y despensa',
    actionHint: '[E] o Clic · Entrar al Almacén Hogar & Ciudad Verde',
    x: -44.6,
    z: 0.0,
    rotY: -Math.PI / 2,
    width: 12.2,
    depth: 7.8,
    height: 9.6,
    wallColor: 0x62476b,
    trimColor: 0xf8fafc,
    awningColor: 0x7e22ce,
    accentHex: '#7e22ce',
    archStyle: 'atrium',
  },

  // === PASEO GASTRONÓMICO Y CULTURAL NORTE (Calle continua frente al Parque) ===
  {
    id: 'BLD-CAFE',
    kind: 'cafe',
    name: 'Café & Mercado La Esquina',
    subtitle: 'Alimentos, energía y cosechas locales',
    actionHint: '[E] o Clic · Entrar a Café & Mercado La Esquina',
    x: -7.0,
    z: -34.2,
    rotY: 0,
    width: 7.8,
    depth: 7.0,
    height: 6.0,
    wallColor: 0xd49446,
    trimColor: 0x7c2d12,
    awningColor: 0x9a3412,
    accentHex: '#9a3412',
    archStyle: 'townhouse',
  },
  {
    id: 'BLD-BAKERY',
    kind: 'bakery',
    name: 'Panadería & Pastelería El Trigal',
    subtitle: 'Pan artesanal, horneados de masa madre y energía',
    actionHint: '[E] o Clic · Entrar a Panadería El Trigal',
    x: 1.0,
    z: -34.2,
    rotY: 0,
    width: 7.6,
    depth: 7.0,
    height: 6.2,
    wallColor: 0xdba56e,
    trimColor: 0xfef9c3,
    awningColor: 0xb45309,
    accentHex: '#b45309',
    archStyle: 'townhouse',
  },
  {
    id: 'BLD-RESTAURANT',
    kind: 'restaurant',
    name: 'Restaurante Campestre La Cosecha',
    subtitle: 'Platos gourmet orgánicos y energía al 100 %',
    actionHint: '[E] o Clic · Entrar a Restaurante La Cosecha',
    x: 9.2,
    z: -34.2,
    rotY: 0,
    width: 8.2,
    depth: 7.2,
    height: 6.6,
    wallColor: 0x942724,
    trimColor: 0xfef3c7,
    awningColor: 0x15803d,
    accentHex: '#991b1b',
    archStyle: 'commercial',
  },
  {
    id: 'BLD-LIBRARY',
    kind: 'library',
    name: 'Biblioteca & Centro Cultural Ciudad Verde',
    subtitle: 'Guía botánica avanzada (+15 % pago) y manuales',
    actionHint: '[E] o Clic · Entrar a Biblioteca Ciudad Verde',
    x: 1.0,
    z: -42.6,
    rotY: Math.PI,
    width: 14.2,
    depth: 7.8,
    height: 8.8,
    wallColor: 0xb78b5e,
    trimColor: 0xfef3c7,
    awningColor: 0x4338ca,
    accentHex: '#4338ca',
    archStyle: 'civic',
  },

  // === CENTRO CÍVICO & MERCADO SUR ===
  {
    id: 'BLD-MARKET',
    kind: 'market',
    name: 'Gran Mercado Plaza Mayor',
    subtitle: 'Centro mayorista de ventas agrícolas y bio-insumos',
    actionHint: '[E] o Clic · Entrar al Gran Mercado Plaza Mayor',
    x: -1.5,
    z: 34.4,
    rotY: Math.PI,
    width: 14.4,
    depth: 8.2,
    height: 7.6,
    wallColor: 0xa64933,
    trimColor: 0xfef3c7,
    awningColor: 0x16a34a,
    accentHex: '#15803d',
    archStyle: 'workshop',
  },
  {
    id: 'BLD-CINEMA',
    kind: 'cinema',
    name: 'Teatro & Cine Solar Metrópolis',
    subtitle: 'Documentales ecológicos, descanso y combos de cine',
    actionHint: '[E] o Clic · Entrar al Teatro & Cine Metrópolis',
    x: 0.5,
    z: 42.6,
    rotY: 0,
    width: 13.8,
    depth: 8.0,
    height: 10.2,
    wallColor: 0x432371,
    trimColor: 0xfacc15,
    awningColor: 0xbe185d,
    accentHex: '#be185d',
    archStyle: 'civic',
  },

  // === BARRIO RESIDENCIAL & INMOBILIARIA ESTE ===
  {
    id: 'BLD-REALESTATE',
    kind: 'realestate',
    name: 'Inmobiliaria Vivienda Verde',
    subtitle: 'Apartamentos y casas propias en la ciudad',
    actionHint: '[E] o Clic · Entrar a la oficina Vivienda Verde',
    x: 37.5,
    z: -6.8,
    rotY: -Math.PI / 2,
    width: 8.4,
    depth: 7.2,
    height: 7.2,
    wallColor: 0x1f6e66,
    trimColor: 0xf8fafc,
    awningColor: 0x0f766e,
    accentHex: '#0f766e',
    archStyle: 'atrium',
  },
  {
    id: 'BLD-APTS',
    kind: 'apt_entry',
    name: 'Edificio Residencial Los Cedros',
    subtitle: 'Recepción y apartamentos 101, 102, 201 y 202',
    actionHint: '[E] o Clic · Entrar a Recepción y Apartamentos',
    x: -39.5,
    z: 38.0,
    rotY: Math.PI / 2,
    width: 11.4,
    depth: 8.8,
    height: 16.5,
    wallColor: 0x4c6b82,
    trimColor: 0xf1f5f9,
    awningColor: 0x0369a1,
    accentHex: '#0369a1',
    archStyle: 'tower',
  },
  {
    id: 'BLD-APTS-2',
    kind: 'apt_entry',
    name: 'Torres Mirador del Parque',
    subtitle: 'Recepción residencial y visitas a vecinos',
    actionHint: '[E] o Clic · Entrar a Recepción y Apartamentos',
    x: 39.5,
    z: -38.0,
    rotY: -Math.PI / 2,
    width: 11.4,
    depth: 8.8,
    height: 18.5,
    wallColor: 0x487266,
    trimColor: 0xfef3c7,
    awningColor: 0x047857,
    accentHex: '#047857',
    archStyle: 'tower',
  },

  // === POLO AUTOMOTRIZ SURESTE ===
  {
    id: 'BLD-DEALER',
    kind: 'dealership',
    name: 'Concesionario Motores del Valle',
    subtitle: 'Autos, furgonetas, mejoras turbo y pintura',
    actionHint: '[E] o Clic · Entrar al salón Motores del Valle',
    x: 39.0,
    z: 33.8,
    rotY: -Math.PI / 2,
    width: 10.6,
    depth: 7.8,
    height: 7.0,
    wallColor: 0x334155,
    trimColor: 0xf1f5f9,
    awningColor: 0xdc2626,
    accentHex: '#1d4ed8',
    archStyle: 'atrium',
  },
  {
    id: 'BLD-MECHANIC',
    kind: 'mechanic',
    name: 'Taller Mecánico El Pistón',
    subtitle: 'Reparación de choques, chasis, defensas y motor',
    actionHint: '[E] o Clic · Entrar al Taller Mecánico El Pistón',
    x: 39.0,
    z: 42.6,
    rotY: -Math.PI / 2,
    width: 10.0,
    depth: 7.4,
    height: 6.2,
    wallColor: 0x475569,
    trimColor: 0xfacc15,
    awningColor: 0xea580c,
    accentHex: '#ea580c',
    archStyle: 'workshop',
  },

  // === DISTRITO FINANCIERO, BIENESTAR Y ARTESANAL ===
  {
    id: 'BLD-BANK',
    kind: 'bank',
    name: 'Banco Ecológico & Cooperativa',
    subtitle: 'Cuenta de ahorros (+8 % diario) y Bono Huerta Verde',
    actionHint: '[E] o Clic · Entrar al Banco Ecológico & Cooperativa',
    x: -72.8,
    z: -38.0,
    rotY: Math.PI / 2,
    width: 11.0,
    depth: 8.2,
    height: 11.2,
    wallColor: 0x26415e,
    trimColor: 0xf8fafc,
    awningColor: 0x0f766e,
    accentHex: '#0f766e',
    archStyle: 'civic',
  },
  {
    id: 'BLD-GYM',
    kind: 'gym',
    name: 'Gimnasio & Bienestar Aire Puro',
    subtitle: 'Entrenamiento físico y resistencia de campo (-35 % fatiga)',
    actionHint: '[E] o Clic · Entrar a Gimnasio Aire Puro',
    x: -72.8,
    z: 38.0,
    rotY: Math.PI / 2,
    width: 10.6,
    depth: 8.0,
    height: 8.4,
    wallColor: 0x1e293b,
    trimColor: 0x38bdf8,
    awningColor: 0x0284c7,
    accentHex: '#0284c7',
    archStyle: 'atrium',
  },
  {
    id: 'BLD-WORKSHOP',
    kind: 'workshop',
    name: 'Taller Artesanal y Herramientas',
    subtitle: 'Refuerzo de Azadón, kits de riego y bio-destilados',
    actionHint: '[E] o Clic · Entrar al Taller Artesanal y Herramientas',
    x: -40.0,
    z: 70.6,
    rotY: Math.PI,
    width: 10.8,
    depth: 7.8,
    height: 6.4,
    wallColor: 0xa16207,
    trimColor: 0xfef3c7,
    awningColor: 0xd97706,
    accentHex: '#b45309',
    archStyle: 'workshop',
  },
  {
    id: 'BLD-FASHION',
    kind: 'fashion',
    name: 'Gran Boutique Aura Urbana',
    subtitle: '80 prendas de jeans, camisas, calzado, accesorios y Probador 3D',
    actionHint: '[E] o Clic · Entrar a Gran Boutique Aura Urbana',
    x: 36.8,
    z: 76.0,
    rotY: -Math.PI / 2,
    width: 12.6,
    depth: 8.6,
    height: 9.8,
    wallColor: 0x1e1b4b,
    trimColor: 0xfef3c7,
    awningColor: 0xdb2777,
    accentHex: '#db2777',
    archStyle: 'atrium',
  },
];

export interface CityPlazaSpec {
  id: string;
  name: string;
  sculptureTitle: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  style: 'sculpture_fountain' | 'lake_garden' | 'clock_plaza' | 'pocket_park';
}

export const CITY_PLAZAS: CityPlazaSpec[] = [
  {
    id: 'PLAZA-ESCULTURA',
    name: 'Gran Plaza de la Escultura',
    sculptureTitle: 'Monumento Espiral Tierra Viva',
    x: -78.0,
    z: 0.0,
    width: 21.0,
    depth: 21.0,
    style: 'sculpture_fountain',
  },
  {
    id: 'PARQUE-LAGO',
    name: 'Parque del Lago & Jardín Botánico',
    sculptureTitle: 'Arco Monumental del Agua Pura',
    x: 78.0,
    z: 0.0,
    width: 21.0,
    depth: 21.0,
    style: 'lake_garden',
  },
];

export type ThemeParkKind = 'amusement' | 'water';

export interface ThemeParkBounds {
  kind: ThemeParkKind;
  name: string;
  subtitle: string;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  gateX: number;
  gateZ: number;
  passPrice: number;
}

export const AMUSEMENT_PARK_BOUNDS: ThemeParkBounds = {
  kind: 'amusement',
  name: 'Parque de Atracciones Mundo Aventura',
  subtitle: 'Rueda gigante, montaña rusa, barco pirata, torre caída libre, karts y puestos de feria',
  centerX: -175,
  centerZ: -140,
  width: 48,
  depth: 48,
  gateX: -151,
  gateZ: -140,
  passPrice: 28000,
};

export const WATER_PARK_BOUNDS: ThemeParkBounds = {
  kind: 'water',
  name: 'Parque Acuático Olas del Sol',
  subtitle: 'Piscina Olímpica 25m, toboganes coloridos, piscina de olas, río lento y monorriel aéreo',
  centerX: 175,
  centerZ: 140,
  width: 48,
  depth: 48,
  gateX: 151,
  gateZ: 140,
  passPrice: 30000,
};

export const COMBO_PARK_PASS_PRICE = 50000;

export interface ParkRideSpec {
  id: string;
  parkKind: ThemeParkKind;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  thrillLabel: string;
  accentHex: string;
}

export const PARK_RIDES: ParkRideSpec[] = [
  // === PARQUE DE ATRACCIONES MUNDO AVENTURA (NW: -175, -140, bounds [-199..-151] x [-164..-116]) ===
  {
    id: 'RIDE-FERRIS',
    parkKind: 'amusement',
    name: 'Rueda Gigante Estrella del Valle',
    subtitle: 'Mirador panorámico de 18 metros sobre toda la superciudad',
    x: -186,
    z: -153,
    thrillLabel: 'Panorámica · 18 m',
    accentHex: '#e11d48',
  },
  {
    id: 'RIDE-COASTER',
    parkKind: 'amusement',
    name: 'Montaña Rusa Ciclón Verde',
    subtitle: 'Circuito elevado con colinas de alta velocidad y curvas peraltadas',
    x: -163,
    z: -153,
    thrillLabel: 'Extrema · 58 km/h',
    accentHex: '#10b981',
  },
  {
    id: 'RIDE-CAROUSEL',
    parkKind: 'amusement',
    name: 'Carrusel Real del Bosque',
    subtitle: 'Caballos esculpidos con cúpula iluminada y música de feria',
    x: -175,
    z: -138,
    thrillLabel: 'Familiar · Clásico',
    accentHex: '#f59e0b',
  },
  {
    id: 'RIDE-PIRATE',
    parkKind: 'amusement',
    name: 'Barco Pirata Galeón del Viento',
    subtitle: 'Péndulo gigante de madera con balanceo a 62 grados',
    x: -187,
    z: -127,
    thrillLabel: 'Adrenalina · Péndulo',
    accentHex: '#b45309',
  },
  {
    id: 'RIDE-DROP',
    parkKind: 'amusement',
    name: 'Torre de Caída Salto Cósmico',
    subtitle: 'Ascenso a 20 metros con descenso en caída libre controlada',
    x: -160,
    z: -126,
    thrillLabel: 'Vertical · 20 m',
    accentHex: '#6366f1',
  },
  {
    id: 'RIDE-KARTS',
    parkKind: 'amusement',
    name: 'Circuito Turbo Carros Chocones',
    subtitle: 'Pista ovalada iluminada con karts eléctricos en carrera',
    x: -175,
    z: -123,
    thrillLabel: 'Pista · Carrera',
    accentHex: '#0284c7',
  },

  // === PARQUE ACUÁTICO OLAS DEL SOL (SE: +175, +140, bounds [151..199] x [116..164]) ===
  {
    id: 'WATER-SPIRAL',
    parkKind: 'water',
    name: 'Tobogán Espiral Tornado Azul',
    subtitle: 'Descenso colorido en espiral de 14 metros con agua cristalina',
    x: 161,
    z: 126,
    thrillLabel: 'Tobogán · 14 m',
    accentHex: '#0284c7',
  },
  {
    id: 'WATER-KAMIKAZE',
    parkKind: 'water',
    name: 'Tobogán Doble Relámpago Coral',
    subtitle: 'Doble tobogán naranja y turquesa de alta velocidad',
    x: 189,
    z: 126,
    thrillLabel: 'Alta velocidad',
    accentHex: '#f97316',
  },
  {
    id: 'WATER-WAVEPOOL',
    parkKind: 'water',
    name: 'Piscina de Olas Bahía del Sol',
    subtitle: 'Piscina profunda sumergible con olas continuas y flotadores',
    x: 175,
    z: 126,
    thrillLabel: 'Sumergible · 3.2 m',
    accentHex: '#06b6d4',
  },
  {
    id: 'WATER-OLYMPIC',
    parkKind: 'water',
    name: 'Piscina Olímpica 25m Aguas Claras',
    subtitle: '6 carriles reglamentarios, partidores y zona profunda de buceo (3.4 m)',
    x: 175,
    z: 142,
    thrillLabel: 'Olímpica · 3.4 m',
    accentHex: '#0369a1',
  },
  {
    id: 'WATER-LAZYRIVER',
    parkKind: 'water',
    name: 'Río Lento & Laguna Profunda',
    subtitle: 'Paseo relajante en flotador o nado libre alrededor de palmeras',
    x: 161,
    z: 155,
    thrillLabel: 'Sumergible · 2.4 m',
    accentHex: '#14b8a6',
  },
  {
    id: 'WATER-SPLASHCASTLE',
    parkKind: 'water',
    name: 'Castillo Splash & Cubeta Gigante',
    subtitle: 'Torre acuática interactiva con mirador y cubeta basculante',
    x: 189,
    z: 155,
    thrillLabel: 'Mirador Splash',
    accentHex: '#eab308',
  },
  {
    id: 'WATER-SKYGONDOLA',
    parkKind: 'water',
    name: 'Monorriel Aéreo Controlado',
    subtitle: 'Cabina panorámica a 15.6 m sin obstáculos: maneja con W / S',
    x: 157,
    z: 139,
    thrillLabel: 'Manual · 15.6 m',
    accentHex: '#8b5cf6',
  },
];

export type FairgroundGameType = 'shooting' | 'wheel' | 'ducks';

export interface FairgroundGameStallSpec {
  id: string;
  parkKind: ThemeParkKind;
  gameType: FairgroundGameType;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  rotY: number;
  accentHex: string;
}

export const FAIRGROUND_GAME_STALLS: FairgroundGameStallSpec[] = [
  {
    id: 'GAME-SHOOTING',
    parkKind: 'amusement',
    gameType: 'shooting',
    name: 'Caseta Tiro al Blanco de Feria',
    subtitle: 'Apunta a las dianas móviles y gana hasta +$12.500 COP',
    x: -155.5,
    z: -147.0,
    rotY: -Math.PI / 2,
    accentHex: '#e11d48',
  },
  {
    id: 'GAME-WHEEL',
    parkKind: 'amusement',
    gameType: 'wheel',
    name: 'Ruleta Gigante de Premios',
    subtitle: 'Gira la rueda de colores y gana bonos de hasta +$18.000 COP',
    x: -155.5,
    z: -133.0,
    rotY: -Math.PI / 2,
    accentHex: '#6366f1',
  },
  {
    id: 'GAME-DUCKS',
    parkKind: 'amusement',
    gameType: 'ducks',
    name: 'Estanque Pesca de Patitos',
    subtitle: 'Atrapa el Pato Dorado flotante y llévate +$14.000 COP',
    x: -165.5,
    z: -133.0,
    rotY: 0,
    accentHex: '#f59e0b',
  },
];

export interface ParkShopItem {
  id: string;
  parkKind: ThemeParkKind;
  name: string;
  description: string;
  price: number;
  energyBoost: number;
  pantryBonus?: number;
}

export const PARK_SHOP_ITEMS: ParkShopItem[] = [
  {
    id: 'park_cotton',
    parkKind: 'amusement',
    name: 'Algodón de Azúcar & Crispeta Caramelizada',
    description: 'Clásico de feria recién preparado para recorrer todas las atracciones.',
    price: 7500,
    energyBoost: 38,
  },
  {
    id: 'park_churros',
    parkKind: 'amusement',
    name: 'Churros con Chocolate Caliente',
    description: 'Porción crujiente ideal tras bajar de la Montaña Rusa.',
    price: 11000,
    energyBoost: 58,
  },
  {
    id: 'park_combo_snack',
    parkKind: 'amusement',
    name: 'Lonchera de Feria para Llevar (2 Raciones)',
    description: 'Recupera energía y suma 2 raciones a tu despensa de casa.',
    price: 19000,
    energyBoost: 45,
    pantryBonus: 2,
  },
  {
    id: 'water_coco',
    parkKind: 'water',
    name: 'Coco Frío & Limonada de Hierbabuena',
    description: 'Hidratación tropical junto a la Piscina de Olas.',
    price: 8000,
    energyBoost: 40,
  },
  {
    id: 'water_ceviche',
    parkKind: 'water',
    name: 'Bowl Tropical de Mango, Piña & Proteína',
    description: 'Almuerzo fresco de cabaña para disfrutar los toboganes al 100 %.',
    price: 14500,
    energyBoost: 72,
  },
  {
    id: 'water_kit',
    parkKind: 'water',
    name: 'Kit Playa & Bebidas Isotónicas (2 Raciones)',
    description: 'Sube tu energía y añade 2 raciones refrescantes a tu despensa.',
    price: 21000,
    energyBoost: 55,
    pantryBonus: 2,
  },
];

export interface IceCreamCartSpec {
  id: string;
  name: string;
  parkName: string;
  x: number;
  z: number;
  rotY: number;
}

export const ICE_CREAM_CARTS: IceCreamCartSpec[] = [
  {
    id: 'CART-HUERTA',
    name: 'Carrito de Helados del Parque Central',
    parkName: 'Paseo Parque Central Sur',
    x: -6.2,
    z: 12.6,
    rotY: 0,
  },
  {
    id: 'CART-ESCULTURA',
    name: 'Heladería Artesanal Plaza de la Escultura',
    parkName: 'Gran Plaza de la Escultura',
    x: -69.5,
    z: 4.8,
    rotY: -Math.PI / 2,
  },
  {
    id: 'CART-LAGO',
    name: 'Carrito Brisa del Lago',
    parkName: 'Parque del Lago',
    x: 69.8,
    z: -4.5,
    rotY: Math.PI / 2,
  },
  {
    id: 'CART-FERIA',
    name: 'Helados & Granizados Mundo Aventura',
    parkName: 'Parque de Atracciones Mundo Aventura',
    x: -154.0,
    z: -138.0,
    rotY: Math.PI / 2,
  },
  {
    id: 'CART-PLAYA',
    name: 'Paletas Tropicales Bahía Esmeralda',
    parkName: 'Playa Bahía Esmeralda',
    x: 10.0,
    z: 153.5,
    rotY: Math.PI,
  },
];

export interface IceCreamFlavor {
  id: string;
  name: string;
  colorCss: string;
  price: number;
  energyBoost: number;
}

export const ICE_CREAM_FLAVORS: IceCreamFlavor[] = [
  {id: 'lulo', name: 'Lulo Fresco', colorCss: '#84cc16', price: 8500, energyBoost: 34},
  {id: 'fresa', name: 'Fresa del Valle', colorCss: '#fb7185', price: 8000, energyBoost: 32},
  {id: 'mango', name: 'Mango Biche & Sal', colorCss: '#facc15', price: 9000, energyBoost: 36},
  {id: 'arequipe', name: 'Arequipe Artesanal', colorCss: '#d97706', price: 9500, energyBoost: 40},
  {id: 'cacao', name: 'Chocolate Cacao 70 %', colorCss: '#78350f', price: 9500, energyBoost: 42},
  {id: 'vainilla', name: 'Vainilla de Huerta', colorCss: '#fef3c7', price: 7500, energyBoost: 30},
];

export const ICE_CREAM_TOPPINGS = [
  {id: 'barquillo', name: 'Barquillo Crujiente'},
  {id: 'mora', name: 'Salsa de Mora'},
  {id: 'chispas', name: 'Chispas de Cacao'},
  {id: 'coco', name: 'Coco Tostado'},
] as const;

export const CITY_AVENUE_X = [-142, -98, -58, -22.5, 23.5, 58, 98, 142] as const;
export const CITY_AVENUE_Z = [-140, -96, -56, -20, 20, 56, 96, 140] as const;

export type BusRouteId = 'B1' | 'B2' | 'B3' | 'B4';

export interface BusStopSpec {
  id: string;
  name: string;
  district: string;
  routeIds: BusRouteId[];
  x: number;
  z: number;
  rotY: number;
  boardX: number;
  boardZ: number;
  boardYaw: number;
}

export interface BusRouteSpec {
  id: BusRouteId;
  name: string;
  subtitle: string;
  colorHex: string;
  colorNum: number;
  fareCop: number;
  waypoints: [number, number][];
  stopIds: string[];
}

export const BUS_STOPS: BusStopSpec[] = [
  {
    id: 'BUS-HUERTA-N',
    name: 'Paradero Bus Huerta Norte',
    district: 'Parque Central & Paseo Norte',
    routeIds: ['B1', 'B4'],
    x: -4.5,
    z: -13.6,
    rotY: Math.PI,
    boardX: -4.5,
    boardZ: -11.5,
    boardYaw: Math.PI,
  },
  {
    id: 'BUS-HUERTA-S',
    name: 'Paradero Bus Huerta Sur',
    district: 'Parque Central & Mercado',
    routeIds: ['B1'],
    x: 4.5,
    z: 13.6,
    rotY: 0,
    boardX: 4.5,
    boardZ: 11.5,
    boardYaw: 0,
  },
  {
    id: 'BUS-RELOJ',
    name: 'Paradero Bus Biblioteca Norte',
    district: 'Biblioteca & Distrito Norte',
    routeIds: ['B2'],
    x: 8.5,
    z: -49.0,
    rotY: Math.PI,
    boardX: 8.5,
    boardZ: -46.8,
    boardYaw: Math.PI,
  },
  {
    id: 'BUS-ESTE',
    name: 'Paradero Bus Avenida Este',
    district: 'Vivienda Verde & Concesionario',
    routeIds: ['B2'],
    x: 49.2,
    z: -26.0,
    rotY: Math.PI / 2,
    boardX: 47.0,
    boardZ: -26.0,
    boardYaw: Math.PI / 2,
  },
  {
    id: 'BUS-SUR',
    name: 'Paradero Bus Teatro Metrópolis',
    district: 'Plaza Mayor & Cine Solar',
    routeIds: ['B2'],
    x: -14.0,
    z: 49.0,
    rotY: 0,
    boardX: -14.0,
    boardZ: 46.8,
    boardYaw: 0,
  },
  {
    id: 'BUS-CEDROS',
    name: 'Paradero Bus Edificio Los Cedros',
    district: 'Apartamentos & Paseo Oeste',
    routeIds: ['B2'],
    x: -49.2,
    z: 34.0,
    rotY: -Math.PI / 2,
    boardX: -47.0,
    boardZ: 34.0,
    boardYaw: -Math.PI / 2,
  },
  {
    id: 'BUS-ESCULTURA',
    name: 'Paradero Bus Gran Plaza Escultura',
    district: 'Centro Cultural Oeste',
    routeIds: ['B3'],
    x: -89.2,
    z: 8.5,
    rotY: -Math.PI / 2,
    boardX: -87.0,
    boardZ: 8.5,
    boardYaw: -Math.PI / 2,
  },
  {
    id: 'BUS-MIRADOR',
    name: 'Paradero Bus Distrito Noreste',
    district: 'Corredor Norte & Torres',
    routeIds: ['B3'],
    x: 68.0,
    z: -89.0,
    rotY: Math.PI,
    boardX: 68.0,
    boardZ: -86.8,
    boardYaw: Math.PI,
  },
  {
    id: 'BUS-LAGO',
    name: 'Paradero Bus Parque del Lago',
    district: 'Jardín Botánico Este',
    routeIds: ['B3'],
    x: 89.2,
    z: -8.5,
    rotY: Math.PI / 2,
    boardX: 87.0,
    boardZ: -8.5,
    boardYaw: Math.PI / 2,
  },
  {
    id: 'BUS-CULTURAL',
    name: 'Paradero Bus Avenida Suroeste',
    district: 'Distrito Suroeste',
    routeIds: ['B3'],
    x: -68.0,
    z: 89.0,
    rotY: 0,
    boardX: -68.0,
    boardZ: 86.8,
    boardYaw: 0,
  },
  {
    id: 'BUS-AMUSEMENT',
    name: 'Paradero Parque de Atracciones',
    district: 'Mundo Aventura (Noroeste)',
    routeIds: ['B4'],
    x: -148.0,
    z: -133.0,
    rotY: -Math.PI / 2,
    boardX: -149.2,
    boardZ: -135.5,
    boardYaw: Math.PI / 2,
  },
  {
    id: 'BUS-WATERPARK',
    name: 'Paradero Parque Acuático',
    district: 'Olas del Sol (Sureste)',
    routeIds: ['B4'],
    x: 148.0,
    z: 133.0,
    rotY: Math.PI / 2,
    boardX: 149.2,
    boardZ: 135.5,
    boardYaw: -Math.PI / 2,
  },
  {
    id: 'BUS-BEACH',
    name: 'Paradero Playa Bahía Esmeralda',
    district: 'Malecón Sur & Zona Submarina',
    routeIds: ['B4'],
    x: -16.0,
    z: 146.5,
    rotY: 0,
    boardX: -12.0,
    boardZ: 149.2,
    boardYaw: Math.PI,
  },
];

export const BUS_ROUTES: BusRouteSpec[] = [
  {
    id: 'B1',
    name: 'Ruta B1 · Circular Huerta & Centro',
    subtitle: 'Conecta Huerta Central, Paseo Comercial, Enfermería y Café',
    colorHex: '#0284c7',
    colorNum: 0x0284c7,
    fareCop: 2500,
    waypoints: [
      [-20.0, -17.5],
      [21.0, -17.5],
      [21.0, 17.5],
      [-20.0, 17.5],
    ],
    stopIds: ['BUS-HUERTA-N', 'BUS-HUERTA-S'],
  },
  {
    id: 'B2',
    name: 'Ruta B2 · Expreso Residencial & Comercio',
    subtitle: 'Conecta Los Cedros, Biblioteca, Vivienda Verde y Teatro Metrópolis',
    colorHex: '#10b981',
    colorNum: 0x10b981,
    fareCop: 2800,
    waypoints: [
      [-55.5, -53.5],
      [55.5, -53.5],
      [55.5, 53.5],
      [-55.5, 53.5],
    ],
    stopIds: ['BUS-RELOJ', 'BUS-ESTE', 'BUS-SUR', 'BUS-CEDROS'],
  },
  {
    id: 'B3',
    name: 'Ruta B3 · Circuito Metropolitano Parques',
    subtitle: 'Conecta Plaza de la Escultura, Parque del Lago y Corredores',
    colorHex: '#f97316',
    colorNum: 0xf97316,
    fareCop: 3200,
    waypoints: [
      [-95.5, -93.5],
      [95.5, -93.5],
      [95.5, 93.5],
      [-95.5, 93.5],
    ],
    stopIds: ['BUS-ESCULTURA', 'BUS-MIRADOR', 'BUS-LAGO', 'BUS-CULTURAL'],
  },
  {
    id: 'B4',
    name: 'Ruta B4 · Expreso Parques & Playa',
    subtitle: 'Conecta Mundo Aventura (NO), Olas del Sol (SE) y Playa Bahía Esmeralda',
    colorHex: '#a855f7',
    colorNum: 0xa855f7,
    fareCop: 3800,
    waypoints: [
      [-139.5, -137.5],
      [139.5, -137.5],
      [139.5, 137.5],
      [-139.5, 137.5],
    ],
    stopIds: ['BUS-AMUSEMENT', 'BUS-WATERPARK', 'BUS-BEACH', 'BUS-HUERTA-N'],
  },
];

export interface TaxiStand {
  id: string;
  name: string;
  x: number;
  z: number;
  rotY: number;
}

export const TAXI_STANDS: TaxiStand[] = [
  {id: 'TAXI-PARK', name: 'Paradero Huerta Sur', x: -13.6, z: 13.4, rotY: 0},
  {id: 'TAXI-EAST', name: 'Paradero Avenida Este', x: 31.2, z: -13.2, rotY: -Math.PI / 2},
  {id: 'TAXI-NORTH', name: 'Paradero Distrito Norte', x: -13.8, z: -63.4, rotY: 0},
  {id: 'TAXI-SCULPTURE', name: 'Paradero Plaza Escultura', x: -66.8, z: -12.8, rotY: Math.PI / 2},
  {id: 'TAXI-LAKE', name: 'Paradero Parque del Lago', x: 66.8, z: 12.8, rotY: -Math.PI / 2},
  {id: 'TAXI-WEST', name: 'Paradero Bulevar Oeste', x: -105.5, z: -27.5, rotY: Math.PI / 2},
  {id: 'TAXI-AMUSEMENT', name: 'Paradero Mundo Aventura', x: -148.0, z: -147.0, rotY: Math.PI / 2},
  {id: 'TAXI-WATERPARK', name: 'Paradero Parque Acuático', x: 148.0, z: 147.0, rotY: -Math.PI / 2},
  {id: 'TAXI-BEACH', name: 'Paradero Playa Bahía Esmeralda', x: 16.0, z: 146.5, rotY: 0},
];

export interface TaxiDestination {
  id: string;
  name: string;
  district: string;
  x: number;
  z: number;
  yaw: number;
}

export const TAXI_DESTINATIONS: TaxiDestination[] = [
  {id: 'dest_amusement', name: 'Parque de Atracciones Mundo Aventura', district: 'Sector Noroeste · 6 Atracciones & Feria 3D', x: -149.2, z: -140.0, yaw: Math.PI / 2},
  {id: 'dest_waterpark', name: 'Parque Acuático Olas del Sol', district: 'Sector Sureste · Piscina Olímpica, Toboganes y Monorriel', x: 149.2, z: 140.0, yaw: -Math.PI / 2},
  {id: 'dest_beach', name: 'Playa Bahía Esmeralda & Submarino', district: 'Costa Sur · Carpas, Gafas de Buceo, Peces y Mar', x: 0.0, z: 148.5, yaw: Math.PI},
  {id: 'dest_huerta', name: 'Huerta Central Ciudad Verde', district: 'Parque Central', x: -2.5, z: -1.5, yaw: 0.28},
  {id: 'dest_plaza_escultura', name: 'Gran Plaza de la Escultura & Helados', district: 'Centro Cultural Oeste', x: -69.5, z: 2.0, yaw: Math.PI / 2},
  {id: 'dest_parque_lago', name: 'Parque del Lago & Jardín Botánico', district: 'Distrito Este', x: 69.5, z: -2.0, yaw: -Math.PI / 2},
  {id: 'dest_home', name: 'Tu Casa / Lote Residencial', district: 'Av. Central Este', x: 31.6, z: 3.5, yaw: -Math.PI / 2},
  ...CITY_BUILDINGS.map((b) => {
    const frontOffset = b.depth / 2 + 2.2;
    const fx = b.x + Math.sin(b.rotY) * frontOffset;
    const fz = b.z + Math.cos(b.rotY) * frontOffset;
    return {
      id: `dest_${b.id}`,
      name: b.name,
      district: b.subtitle,
      x: Number(fx.toFixed(1)),
      z: Number(fz.toFixed(1)),
      yaw: b.rotY + Math.PI,
    };
  }),
];

export interface ShopItem {
  id: string;
  shop:
    | 'agroshop'
    | 'techshop'
    | 'cafe'
    | 'market'
    | 'infirmary'
    | 'workshop'
    | 'mechanic'
    | 'bakery'
    | 'library'
    | 'gym'
    | 'restaurant'
    | 'cinema';
  name: string;
  description: string;
  price: number;
  rewardText: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'buy_water',
    shop: 'agroshop',
    name: 'Bidón de Agua Filtrada (Riego Exacto)',
    description: 'Recarga el dosificador de mililitros para 5 parcelas.',
    price: 18000,
    rewardText: '+5 Riego Exacto',
  },
  {
    id: 'buy_bio',
    shop: 'agroshop',
    name: 'Concentrado Botánico Anti-Plagas',
    description: 'Extracto de ajo, ortiga y jabón potásico sin químicos.',
    price: 22000,
    rewardText: '+4 Bio-Control',
  },
  {
    id: 'buy_compost',
    shop: 'agroshop',
    name: 'Saco de Compost Orgánico Maduro',
    description: 'Humus rico en microorganismos para recuperar suelos.',
    price: 20000,
    rewardText: '+4 Compost',
  },
  {
    id: 'buy_seeds',
    shop: 'agroshop',
    name: 'Bandeja de 6 Plántulas Nativas',
    description: 'Plantas resistentes para revegetar zonas quebradizas.',
    price: 16000,
    rewardText: '+6 Plántulas',
  },
  {
    id: 'buy_probes',
    shop: 'techshop',
    name: 'Paquete de 3 Sondas de Humedad P0',
    description: 'Basado en kit Micro:bit v2 con acolchado antievaporación.',
    price: 26000,
    rewardText: '+3 Sondas P0',
  },
  {
    id: 'buy_sensor_pack',
    shop: 'techshop',
    name: 'Módulo de Calibración Micro:bit + Bomba mL',
    description: 'Equipa bombas de precisión y reserva hídrica extra.',
    price: 42000,
    rewardText: '+6 Riego Exacto y +3 Sondas P0',
  },
  {
    id: 'buy_coffee',
    shop: 'cafe',
    name: 'Café Campesino & Almojábana',
    description: 'Recupera energías para continuar trabajando en la huerta.',
    price: 8000,
    rewardText: '+45 % Energía',
  },
  {
    id: 'buy_lunch',
    shop: 'cafe',
    name: 'Almuerzo Saludable de la Huerta',
    description: 'Comida completa recién preparada con ingredientes locales.',
    price: 16000,
    rewardText: '100 % Energía',
  },
  {
    id: 'buy_juice',
    shop: 'market',
    name: 'Jugo Natural de Lulo & Pan de Bono',
    description: 'Bebida refrescante de plaza para seguir recorriendo la ciudad.',
    price: 7500,
    rewardText: '+40 % Energía',
  },
  {
    id: 'buy_pantry_box',
    shop: 'market',
    name: 'Canasta Fresca para Cocina de Casa',
    description: 'Guarda 4 raciones orgánicas para cocinar en tu departamento.',
    price: 26000,
    rewardText: '+4 Raciones Cocina',
  },
  {
    id: 'inf_bandage',
    shop: 'infirmary',
    name: 'Curación Rápida y Analgésico',
    description: 'Atención de primeros auxilios para golpes leves y fatiga de campo.',
    price: 12000,
    rewardText: '+45 % Energía',
  },
  {
    id: 'inf_checkup',
    shop: 'infirmary',
    name: 'Atención Médica Completa (Post-Choque)',
    description: 'Valoración clínica integral, suero hidratante y recuperación física total.',
    price: 22000,
    rewardText: '100 % Energía',
  },
  {
    id: 'inf_medkit',
    shop: 'infirmary',
    name: 'Botiquín Nutritivo y Vitaminas',
    description: 'Recupera energía inmediata y suma raciones saludables a tu despensa.',
    price: 30000,
    rewardText: '+30 % Energía y +3 Raciones',
  },
  {
    id: 'ws_azadon_pack',
    shop: 'workshop',
    name: 'Afilado de Azadón & Compost Prensado',
    description: 'Mantenimiento de cuchillas junto a sustrato orgánico de alta densidad.',
    price: 19000,
    rewardText: '+5 Compost y +4 Plántulas',
  },
  {
    id: 'ws_irrigation_kit',
    shop: 'workshop',
    name: 'Kit Reparado de Boquillas y Sondas P0',
    description: 'Boquillas de latón calibradas y sensores reacondicionados de taller.',
    price: 24000,
    rewardText: '+6 Riego Exacto y +2 Sondas P0',
  },
  {
    id: 'ws_biomix',
    shop: 'workshop',
    name: 'Destilado Concentrado Bio-Control',
    description: 'Lote artesanal de extractos botánicos macerados en el taller.',
    price: 25000,
    rewardText: '+6 Bio-Control',
  },
  {
    id: 'mech_patch',
    shop: 'mechanic',
    name: 'Latonería y Ajuste Rápido de Ejes',
    description: 'Endereza guardafangos, alinea dirección y repara abolladuras tras choques.',
    price: 16000,
    rewardText: '+45 % Integridad Auto',
  },
  {
    id: 'mech_full',
    shop: 'mechanic',
    name: 'Reparación Total de Chasis y Motor',
    description: 'Servicio completo en elevador hidráulico: deja el vehículo como nuevo.',
    price: 32000,
    rewardText: '100 % Integridad Auto',
  },
  {
    id: 'bk_croissant',
    shop: 'bakery',
    name: 'Croissant de Queso & Chocolatada',
    description: 'Desayuno recién horneado para recuperar ritmo al instante.',
    price: 9000,
    rewardText: '+40 % Energía',
  },
  {
    id: 'bk_bread_box',
    shop: 'bakery',
    name: 'Canasta Familiar de Masa Madre',
    description: 'Pan integral y mogollas artesanales para tu despensa de casa.',
    price: 22000,
    rewardText: '+4 Raciones Cocina',
  },
  {
    id: 'lib_atlas',
    shop: 'library',
    name: 'Atlas de Riego & Cuencas Urbanas',
    description: 'Lectura técnica con protocolos prácticos para ahorrar agua dulce.',
    price: 18000,
    rewardText: '+2.500 mL agua y +2 Sondas P0',
  },
  {
    id: 'lib_compendium',
    shop: 'library',
    name: 'Compendio de Agroecología Comunitaria',
    description: 'Incluye catálogo botánico de semillas nativas y macerados.',
    price: 26000,
    rewardText: '+4 Plántulas y +3 Bio-Control',
  },
  {
    id: 'gym_cardio',
    shop: 'gym',
    name: 'Sesión Funcional & Batido Proteico',
    description: 'Activa la circulación y repone energía con electrolitos naturales.',
    price: 14000,
    rewardText: '+55 % Energía',
  },
  {
    id: 'gym_recovery',
    shop: 'gym',
    name: 'Masaje Deportivo & Terapia Muscular',
    description: 'Recuperación completa tras jornadas largas o incidentes viales.',
    price: 24000,
    rewardText: '100 % Energía',
  },
  {
    id: 'rest_bowl',
    shop: 'restaurant',
    name: 'Cazuela Campestre de la Huerta',
    description: 'Plato caliente de hortalizas orgánicas, granos y hierbas frescas.',
    price: 18000,
    rewardText: '+75 % Energía',
  },
  {
    id: 'rest_feast',
    shop: 'restaurant',
    name: 'Menú Degustación + Vianda para Llevar',
    description: 'Almuerzo gourmet completo al 100 % y 3 raciones selladas para casa.',
    price: 34000,
    rewardText: '100 % Energía y +3 Raciones',
  },
  {
    id: 'cin_doc',
    shop: 'cinema',
    name: 'Función Documental + Crispetas Orgánicas',
    description: 'Relájate en sala solar con proyección 4K sobre ríos urbanos.',
    price: 15000,
    rewardText: '+50 % Energía',
  },
  {
    id: 'cin_vip',
    shop: 'cinema',
    name: 'Butaca VIP Nocturna + Combo Artesanal',
    description: 'Descanso profundo de sala de cine y merienda completa.',
    price: 26000,
    rewardText: '+85 % Energía',
  },
];

export interface HomeUpgradeOption {
  id: string;
  name: string;
  price: number;
  description: string;
  effectText: string;
}

export const HOME_UPGRADES: HomeUpgradeOption[] = [
  {
    id: 'home_sofa',
    name: 'Sofá Modular Lino Verde',
    price: 45000,
    description: 'Sofá confortable de tres puestos con cojines botánicos para tu sala.',
    effectText: 'Mueble 3D visible en tu departamento/casa',
  },
  {
    id: 'home_espresso',
    name: 'Cafetera Espresso Italiana',
    price: 38000,
    description: 'Barra de café en tu cocina para preparar bebidas calientes gratis.',
    effectText: '+35 % extra de energía al usar la cocina',
  },
  {
    id: 'home_tv',
    name: 'Smart TV 4K & Consola Eco',
    price: 65000,
    description: 'Pantalla panorámica de pared sobre mueble de madera en la sala.',
    effectText: 'Mueble 3D visible en la sala de estar',
  },
  {
    id: 'home_desk',
    name: 'Estación de Estudio & Monitor Dual',
    price: 58000,
    description: 'Escritorio profesional con monitores para consultar mercados y reportes.',
    effectText: '+10 % bono extra al vender en Plaza Mayor',
  },
  {
    id: 'home_plants',
    name: 'Jardín Interior Monstera & Ficus',
    price: 32000,
    description: 'Macetas de cerámica artesanal con plantas purificadoras de aire.',
    effectText: 'Decoración 3D botánica en tu sala y dormitorio',
  },
  {
    id: 'home_battery',
    name: 'Batería Solar Doméstica',
    price: 95000,
    description: 'Almacena energía solar limpia y vende excedentes a la red eléctrica.',
    effectText: '+$18.000 COP de ingreso pasivo cada amanecer',
  },
];

export interface GearUpgradeOption {
  id: string;
  name: string;
  price: number;
  description: string;
  effectText: string;
}

export const GEAR_UPGRADES: GearUpgradeOption[] = [
  {
    id: 'gear_boots',
    name: 'Botas Ergonómicas de Campo Pro',
    price: 48000,
    description: 'Calzado impermeable ultraligero para caminar y trotar por toda la ciudad.',
    effectText: '+30 % velocidad al caminar y correr',
  },
  {
    id: 'gear_backpack',
    name: 'Mochila Investigador XL',
    price: 55000,
    description: 'Incluye compartimentos isotérmicos y kit inicial completo de herramientas.',
    effectText: '+3 Riego, +3 Bio, +3 Compost, +2 Sondas al instante',
  },
  {
    id: 'gear_pantry',
    name: 'Despensa Orgánica Semanal',
    price: 28000,
    description: 'Provisiones frescas listas para preparar en la estufa de tu departamento.',
    effectText: '+5 Raciones para cocinar en casa',
  },
  {
    id: 'gear_reinforced_hoe',
    name: 'Azadón Forjado de Acero Templado',
    price: 62000,
    description: 'Hoja reforzada artesanalmente en el taller para labranza profunda sin fatiga.',
    effectText: '+24 % salud de suelo y +$4.000 COP extra al usar Azadón',
  },
  {
    id: 'gear_field_guide',
    name: 'Manual Certificado de Campo Ciudad Verde',
    price: 54000,
    description: 'Editado en Biblioteca Ciudad Verde para optimizar el valor de tu trabajo técnico.',
    effectText: '+15 % pago en labores de huerta y +3 Sondas P0',
  },
  {
    id: 'gear_stamina',
    name: 'Plan de Resistencia Física Aire Puro',
    price: 64000,
    description: 'Acondicionamiento del Gimnasio Aire Puro para rendir toda la jornada.',
    effectText: '-35 % gasto de energía en tareas de campo',
  },
];

export interface CarUpgradeOption {
  id: string;
  name: string;
  price: number;
  description: string;
  effectText: string;
}

export const CAR_UPGRADES: CarUpgradeOption[] = [
  {
    id: 'car_turbo',
    name: 'Motor Eléctrico Alto Torque',
    price: 75000,
    description: 'Mejora la respuesta y velocidad punta de cualquier vehículo que conduzcas.',
    effectText: '+20 % velocidad máxima de conducción',
  },
  {
    id: 'car_trunk',
    name: 'Maletero Refrigerado Eco',
    price: 65000,
    description: 'Conserva frescos tus productos agrícolas hasta llegar al Gran Mercado.',
    effectText: '+30 % ganancias al vender en Plaza Mayor',
  },
  {
    id: 'car_bumper',
    name: 'Defensa y Parachoques Reforzado',
    price: 58000,
    description: 'Barra de absorción de impactos instalada en Taller Mecánico El Pistón.',
    effectText: '-50 % daño recibido al chocar con otros autos',
  },
];

export const CAR_PAINT_OPTIONS: {id: string; name: string; hex: number; css: string}[] = [
  {id: 'emerald', name: 'Verde Esmeralda', hex: 0x0f766e, css: '#0f766e'},
  {id: 'sky', name: 'Azul Horizonte', hex: 0x0284c7, css: '#0284c7'},
  {id: 'crimson', name: 'Rojo Carmesí', hex: 0xb91c1c, css: '#b91c1c'},
  {id: 'amber', name: 'Ámbar Dorado', hex: 0xd97706, css: '#d97706'},
  {id: 'pearl', name: 'Blanco Perla', hex: 0xe2e8f0, css: '#e2e8f0'},
];

export interface HouseOption {
  id: Exclude<HouseTierId, 'none'>;
  category: 'departamento' | 'casa';
  name: string;
  price: number;
  description: string;
  perk: string;
}

export const HOUSE_OPTIONS: HouseOption[] = [
  {
    id: 'estudio',
    category: 'departamento',
    name: 'Apartamento Estudio Central',
    price: 95000,
    description:
      'Acogedor departamento en Edificio Los Cedros con cocina integral, sala y dormitorio.',
    perk: 'Permite entrar a tu suite amoblada y descansar para recuperar 100 % energía.',
  },
  {
    id: 'apto',
    category: 'casa',
    name: 'Cabaña Urbana Inicial',
    price: 160000,
    description:
      'Tu primera casa independiente junto al parque central con porche de piedra y jardín.',
    perk: 'Descanso completo + acceso directo desde la Avenida Este.',
  },
  {
    id: 'duplex',
    category: 'departamento',
    name: 'Apartamento Dúplex Mirador',
    price: 260000,
    description:
      'Departamento amplio en Torres Mirador con estudio privado, vista al parque y cocina gourmet.',
    perk: 'Descanso completo + bono diario de +2 Riego Exacto y +1 Bio-Control.',
  },
  {
    id: 'casa_jardin',
    category: 'casa',
    name: 'Casa Adosada con Jardín',
    price: 380000,
    description:
      'Casa amplia de dos aguas con porche con columnas, cerca de madera, buzón y huerto propio.',
    perk: 'Descanso completo + bono diario de +2 plántulas y +2 cargas de Compost.',
  },
  {
    id: 'villa_solar',
    category: 'casa',
    name: 'Residencia Ecológica Solar',
    price: 680000,
    description:
      'Mansión autosostenible de dos pisos con paneles solares, terraza verde, chimenea y cochera.',
    perk: 'Descanso completo + bono diario de +3 Riego, +2 Bio-Control y +1 Sonda P0.',
  },
];

export interface VehicleOption {
  id: Exclude<VehicleTierId, 'none'>;
  name: string;
  price: number;
  maxSpeed: number;
  colorHex: number;
  description: string;
}

export const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    id: 'scooter',
    name: 'Patinete Eléctrico Urbano',
    price: 55000,
    maxSpeed: 11.5,
    colorHex: 0x10b981,
    description:
      'Ligero y económico para desplazarte rápido desde el primer día por las aceras y avenidas.',
  },
  {
    id: 'moto',
    name: 'Motocarro Eléctrico Urbano',
    price: 110000,
    maxSpeed: 14.0,
    colorHex: 0x0ea5e9,
    description:
      'Ágil, silencioso y cero emisiones con platón trasero para moverte entre la huerta y tiendas.',
  },
  {
    id: 'sedan',
    name: 'Sedán Compacto Híbrido',
    price: 250000,
    maxSpeed: 18.0,
    colorHex: 0x0f766e,
    description:
      'Automóvil urbano cómodo y eficiente para recorrer las dos rondas de avenidas de la ciudad.',
  },
  {
    id: 'ecovan',
    name: 'Furgoneta Eco-Reparto',
    price: 360000,
    maxSpeed: 19.5,
    colorHex: 0x0284c7,
    description:
      'Vehículo comercial de reparto agrícola. Otorga +15 % de ingresos en Gran Mercado Plaza Mayor.',
  },
  {
    id: 'camioneta',
    name: 'Camioneta 4x4 Agrícola',
    price: 490000,
    maxSpeed: 22.0,
    colorHex: 0xb45309,
    description:
      'Vehículo todo terreno de alta potencia ideal para transportar cosechas, compost y equipos.',
  },
];

export interface CityNPCProfile {
  id: string;
  name: string;
  roleTitle: string;
  locationName: string;
  npcGroup?: 'resident' | 'staff';
  zone: InteriorZone;
  x: number;
  z: number;
  facingYaw?: number;
  vestColor: number;
  shirtColor: number;
  hairColor: number;
  hasHat: boolean;
  perkLabel: string;
  introLine: string;
  chatTopics: {
    id: string;
    prompt: string;
    reply: string;
    friendshipGain: number;
  }[];
}

export function getNpcGroup(npc: CityNPCProfile): 'resident' | 'staff' {
  if (npc.npcGroup) return npc.npcGroup;
  if (
    npc.zone === 'apt_102' ||
    npc.zone === 'apt_201' ||
    npc.zone === 'apt_202' ||
    npc.id.startsWith('NPC-RES-') ||
    npc.id.startsWith('CIT-')
  ) {
    return 'resident';
  }
  return 'staff';
}

export function getNpcGroupLabel(npc: CityNPCProfile): string {
  return getNpcGroup(npc) === 'resident' ? 'Residente' : 'Personal de Servicio';
}

export const CITY_NPCS: CityNPCProfile[] = [
  {
    id: 'NPC-CAMILA',
    name: 'Dra. Camila Mendoza',
    roleTitle: 'Directora de Agroecología Urbana',
    locationName: 'Huerta Central (Exterior)',
    zone: 'outdoor',
    x: 1.6,
    z: -3.6,
    vestColor: 0x0f766e,
    shirtColor: 0xf8fafc,
    hairColor: 0x291c14,
    hasHat: true,
    perkLabel: '+15 % pago en labores de huerta al alcanzar 60 pts de amistad',
    introLine:
      '¡Hola! Soy la Dra. Camila Mendoza, directora de la Huerta Urbana. Si buscas empleo en el campo, postúlate conmigo para recibir tus tareas y contrato.',
    chatTopics: [
      {
        id: 'camila_status',
        prompt: '¿Qué opinas del estado de la huerta?',
        reply:
          'Estoy monitoreando la humedad del suelo y las plagas en cada cama. Mantén el riego exacto en mililitros y aplica Bio-Control antes de que las parcelas caigan en estado quebradizo.',
        friendshipGain: 18,
      },
      {
        id: 'camila_city',
        prompt: '¿Cómo influye la huerta en toda la ciudad?',
        reply:
          'Si dejamos que las parcelas se vuelvan quebradizas o las pisoteamos sin cuidado, la ciudad pierde humedad y aumentan las islas de calor. Cada mL de agua ahorrado y cada plaga controlada cuenta.',
        friendshipGain: 18,
      },
      {
        id: 'camila_tip',
        prompt: '¿Qué consejo me das para conocer vecinos y moverme por la ciudad?',
        reply:
          'Usa el Minimapa [M] y la red de Buses Urbanos (Rutas B1, B2 y B3) o Taxis [T] para moverte sin perderte. Visita Los Cedros para saludar a Clara y conversa con vecinos y personal en las calles.',
        friendshipGain: 15,
      },
    ],
  },
  {
    id: 'NPC-CLARA',
    name: 'Clara Medina',
    roleTitle: 'Recepcionista · Edificio Los Cedros',
    locationName: 'Recepción Residencial (Lobby)',
    zone: 'lobby',
    x: -2.8,
    z: 355.2,
    vestColor: 0x0369a1,
    shirtColor: 0xf8fafc,
    hairColor: 0x3b1f0e,
    hasHat: false,
    perkLabel: 'Acceso y orientación vecinal en recepción (40 pts)',
    introLine:
      '¡Bienvenido(a) a Recepción de Los Cedros! En el pasillo tienes el Apto 101 (tu suite), el 102 de Elena, el 201 de Diego y el 202 de Natalia.',
    chatTopics: [
      {
        id: 'clara_apts',
        prompt: '¿Quién vive en los apartamentos 102, 201 y 202?',
        reply:
          'En el 102 vive Elena Morales, chef y nutricionista; en el 201 Diego Salazar, ingeniero de Micro:bit; y en el 202 Natalia Rojas, paisajista urbana. ¡Toca cualquiera de sus puertas numeradas para visitarlos!',
        friendshipGain: 22,
      },
      {
        id: 'clara_building',
        prompt: '¿Cómo funciona la seguridad y el acceso al edificio?',
        reply:
          'Mantenemos el lobby abierto para residentes e investigadores. Si buscas amoblar tu suite 101, Tomás vende sofás, TV y cafeteras en el Almacén Hogar & Ciudad Verde.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-ELENA',
    name: 'Elena Morales',
    roleTitle: 'Nutricionista y Chef · Vecina Apto 102',
    locationName: 'Apartamento 102 (Los Cedros)',
    zone: 'apt_102',
    x: 60.0,
    z: 358.2,
    vestColor: 0xe11d48,
    shirtColor: 0xfef9c3,
    hairColor: 0x451a03,
    hasHat: false,
    perkLabel: 'Refrigerios caseros y consejos nutricionales (40 pts)',
    introLine:
      '¡Qué alegría recibir visita en el Apto 102! Siempre estoy preparando recetas con hortalizas frescas de tu huerta urbana.',
    chatTopics: [
      {
        id: 'elena_recipes',
        prompt: '¿Qué platos preparas con lo que cultivamos en la huerta?',
        reply:
          'Ensaladas de lechuga crespa, crema de tomate chonto con albahaca y salteado de espinaca. Si tienes tomates viables sin químicos, los vecinos hacen fila en Plaza Mayor.',
        friendshipGain: 22,
      },
      {
        id: 'elena_neighbor',
        prompt: '¿Te gusta vivir en este piso frente al Apto 101?',
        reply:
          '¡Muchísimo! Qué bueno tener un investigador agrícola de vecino. Cuando quieras descansar o conversar un rato, pasa al 102.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-DIEGO',
    name: 'Diego Salazar',
    roleTitle: 'Ingeniero Micro:bit · Vecino Apto 201',
    locationName: 'Apartamento 201 (Los Cedros)',
    zone: 'apt_201',
    x: -30.0,
    z: 358.2,
    vestColor: 0x1d4ed8,
    shirtColor: 0xe2e8f0,
    hairColor: 0x0f172a,
    hasHat: false,
    perkLabel: 'Trucos avanzados de telemetría Micro:bit (40 pts)',
    introLine:
      '¡Pasa adelante al Apto 201! Aquí tengo mi banco de pruebas calibrando sondas P0 y telemetría solar para la huerta.',
    chatTopics: [
      {
        id: 'diego_sensors',
        prompt: '¿Cómo optimizo las Sondas P0 en las camas de cultivo?',
        reply:
          'Combina la Sonda P0 con el acolchado vegetal: reduce la evaporación un 55 % y evita que los cultivos entren en alerta tan rápido entre mediodía y tarde.',
        friendshipGain: 22,
      },
      {
        id: 'diego_traffic',
        prompt: '¿Viste cuánto tráfico hay ahora en las avenidas?',
        reply:
          '¡Sí! Ten mucho ojo al cruzar sin mirar: ahora la superciudad tiene tres anillos de avenidas y servicio de taxi amarillo disponible en los paraderos o pulsando [T].',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-NATALIA',
    name: 'Natalia Rojas',
    roleTitle: 'Paisajista Urbana · Vecina Apto 202',
    locationName: 'Apartamento 202 (Los Cedros)',
    zone: 'apt_202',
    x: -60.0,
    z: 358.2,
    vestColor: 0x059669,
    shirtColor: 0xf8fafc,
    hairColor: 0x7c2d12,
    hasHat: false,
    perkLabel: 'Técnicas de recuperación de suelos pisoteados (40 pts)',
    introLine:
      '¡Bienvenido(a) a mi apartamento 202! Tengo este pequeño vivero interior lleno de ficus y hierbas aromáticas.',
    chatTopics: [
      {
        id: 'natalia_soil',
        prompt: '¿Qué pasa si caminamos encima de las plantas y camas?',
        reply:
          'El pisoteo compacta el suelo, dobla los tallos y reduce la salud de la parcela. Si ocurre por accidente, pasa el Azadón para airear la tierra y aplica Compost orgánico.',
        friendshipGain: 22,
      },
      {
        id: 'natalia_plants',
        prompt: '¿Qué plantas recomiendas para restaurar suelos quebradizos?',
        reply:
          'Primero fractura la costra con el Azadón [5], luego siembra plántulas nativas [4] para fijar raíces y retener la humedad del arroyo.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-LUCIA',
    name: 'Lucía Castaño',
    roleTitle: 'Botánica · Agroveterinaria El Sembrador',
    locationName: 'Dentro de Agroveterinaria El Sembrador',
    zone: 'store_agroshop',
    x: -224.0,
    z: -362.2,
    vestColor: 0x15803d,
    shirtColor: 0xfef9c3,
    hairColor: 0x451a03,
    hasHat: false,
    perkLabel: '20 % de descuento en insumos agrícolas al alcanzar 50 pts',
    introLine:
      '¡Bienvenido(a) al interior de El Sembrador! Revisa los estantes y acércate a la caja registradora cuando quieras comprar o entregar muestras.',
    chatTopics: [
      {
        id: 'lucia_pests',
        prompt: '¿Qué funciona mejor contra babosas y araña roja?',
        reply:
          'Para babosas, ceniza seca o posos de café; para araña roja y ácaros, jabón potásico con macerado de ajo u ortiga. ¡Las lombrices te lo agradecerán!',
        friendshipGain: 20,
      },
      {
        id: 'lucia_coffee',
        prompt: 'Compartir hallazgos de la Bitácora contigo',
        reply:
          '¡Excelente observación de campo! Me encanta trabajar con investigadores comprometidos como tú. Aquí en la tienda siempre tienes apoyo.',
        friendshipGain: 22,
      },
    ],
  },
  {
    id: 'NPC-GABRIEL',
    name: 'Gabriel Vega',
    roleTitle: 'Técnico · TecnoCuenca Hardware',
    locationName: 'Dentro de TecnoCuenca Hardware',
    zone: 'store_techshop',
    x: -192.0,
    z: -362.2,
    vestColor: 0x0284c7,
    shirtColor: 0xf8fafc,
    hairColor: 0x1e293b,
    hasHat: false,
    perkLabel: 'Asesoría de sensores P0 y bombas mL al alcanzar 40 pts',
    introLine:
      '¡Hola! Estás dentro de TecnoCuenca. Mira las vitrinas con tarjetas Micro:bit y acércate al mostrador para equipar tus sondas.',
    chatTopics: [
      {
        id: 'gabriel_tech',
        prompt: '¿Qué diferencia hay entre una Sonda P0 y el módulo calibrado?',
        reply:
          'Las sondas P0 te permiten instalar acolchado continuo en más parcelas, mientras que el módulo calibrado trae bombas de alta precisión para riego exacto en mL.',
        friendshipGain: 22,
      },
      {
        id: 'gabriel_city',
        prompt: '¿Cómo ves el avance tecnológico del barrio?',
        reply:
          'Cada vez más vecinos como Diego en el Apto 201 integran riego automático en sus balcones y parcelas comunitarias.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-ANDRES',
    name: 'Andrés Salgado',
    roleTitle: 'Anfitrión · Café & Mercado La Esquina',
    locationName: 'Dentro de Café & Mercado La Esquina',
    zone: 'store_cafe',
    x: -160.0,
    z: -362.2,
    vestColor: 0x9a3412,
    shirtColor: 0xffffff,
    hairColor: 0x1e293b,
    hasHat: false,
    perkLabel: 'Café de cortesía y +25 % al vender cosechas (50 pts)',
    introLine:
      '¡Pasa y siéntete como en casa en La Esquina! El aroma a café campesino está recién hecho; acércate a la barra para ordenar o vender cosecha.',
    chatTopics: [
      {
        id: 'andres_market',
        prompt: '¿Cómo va el mercado comunitario de hoy?',
        reply:
          'Los vecinos buscan tomates, lechugas y repollos libres de pesticidas. Y si tienes mucho inventario para vender al por mayor, Sofía te espera dentro de Plaza Mayor.',
        friendshipGain: 20,
      },
      {
        id: 'andres_friends',
        prompt: '¿Quién más vive y trabaja por estas calles?',
        reply:
          'Al lado nuestro abrió Panadería El Trigal con Lorena, y en el Distrito Norte ya funcionan el Restaurante La Cosecha y la Biblioteca Ciudad Verde.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-SOFIA',
    name: 'Sofía Navarro',
    roleTitle: 'Comerciante · Gran Mercado Plaza Mayor',
    locationName: 'Dentro de Gran Mercado Plaza Mayor',
    zone: 'store_market',
    x: -128.0,
    z: -362.2,
    vestColor: 0x16a34a,
    shirtColor: 0xfef9c3,
    hairColor: 0x3b1f0e,
    hasHat: true,
    perkLabel: '+20 % precio de venta en Plaza Mayor al alcanzar 50 pts',
    introLine:
      '¡Bienvenida tu producción al Gran Mercado! Recorre los puestos de frutas y hortalizas o acércate a la caja para vender tu cosecha y bio-insumos.',
    chatTopics: [
      {
        id: 'sofia_prices',
        prompt: '¿Qué se vende mejor hoy en Plaza Mayor?',
        reply:
          'Todos los días cambian las cotizaciones. Si traes furgoneta de reparto o maletero refrigerado en tu auto, pagamos todavía más por mantener frescas las hortalizas.',
        friendshipGain: 22,
      },
      {
        id: 'sofia_craft',
        prompt: '¿También compran bio-preparados y compost sobrante?',
        reply:
          '¡Claro! Si preparas Bio-Control y Compost extra en la Mesa Orgánica de la huerta, aquí en el mostrador te los pagamos muy bien.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-TOMAS',
    name: 'Tomás Herrera',
    roleTitle: 'Diseñador · Almacén Hogar & Ciudad Verde',
    locationName: 'Dentro de Almacén Hogar & Ciudad Verde',
    zone: 'store_mall',
    x: -96.0,
    z: -362.2,
    vestColor: 0x7e22ce,
    shirtColor: 0xf8fafc,
    hairColor: 0x1e293b,
    hasHat: false,
    perkLabel: '15 % descuento en muebles y equipo personal (50 pts)',
    introLine:
      '¡Bienvenido(a) a la sala de exhibición del Almacén! Mira nuestros sofás, televisores y baterías solares, y pasa al mostrador cuando elijas.',
    chatTopics: [
      {
        id: 'tomas_furniture',
        prompt: '¿Los muebles aparecen realmente dentro del departamento?',
        reply:
          '¡Sí! Cada sofá, televisor, cafetera o jardín interior que compres se instala inmediatamente en tu Apartamento 101 y podrás verlo al visitarlo.',
        friendshipGain: 22,
      },
      {
        id: 'tomas_gear',
        prompt: '¿Qué equipo personal me recomiendas primero?',
        reply:
          'Las Botas Ergonómicas te hacen caminar un 30 % más rápido por toda la superciudad, y la Batería Solar te da dinero pasivo cada mañana.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-VALERIA',
    name: 'Valeria Pardo',
    roleTitle: 'Arquitecta Verde · Vivienda Verde',
    locationName: 'Dentro de Inmobiliaria Vivienda Verde',
    zone: 'store_realestate',
    x: -64.0,
    z: -362.2,
    vestColor: 0x0369a1,
    shirtColor: 0xf8fafc,
    hairColor: 0x7c2d12,
    hasHat: false,
    perkLabel: '15 % de descuento al comprar casa o departamento (60 pts)',
    introLine:
      '¡Hola! Pasa a ver la maqueta a escala de nuestros proyectos residenciales. En el escritorio de ventas puedes adquirir tu apartamento 101 o casa propia.',
    chatTopics: [
      {
        id: 'valeria_house',
        prompt: '¿Cómo entro a mi apartamento y visito a mis vecinos?',
        reply:
          'Entra por la puerta del Edificio Los Cedros o Torres Mirador: llegarás a Recepción con Clara y podrás abrir la puerta 101 (tuya) o visitar la 102, 201 y 202.',
        friendshipGain: 20,
      },
      {
        id: 'valeria_urban',
        prompt: '¿Te gusta cómo creció la superciudad alrededor de la huerta?',
        reply:
          '¡Espectacular! Ya contamos con triple anillo de avenidas, andenes amplios, plazas con fuentes, cine, banco, gimnasio, biblioteca y servicio de taxi.',
        friendshipGain: 22,
      },
    ],
  },
  {
    id: 'NPC-MATEO',
    name: 'Mateo Ríos',
    roleTitle: 'Especialista · Motores del Valle',
    locationName: 'Dentro de Concesionario Motores del Valle',
    zone: 'store_dealership',
    x: -32.0,
    z: -362.2,
    vestColor: 0x1d4ed8,
    shirtColor: 0xe2e8f0,
    hairColor: 0x0f172a,
    hasHat: true,
    perkLabel: '15 % de descuento al comprar vehículo o mejoras (60 pts)',
    introLine:
      '¡Ey, qué tal! Mira nuestro auto en exhibición sobre la plataforma giratoria. Acércate al mostrador si quieres comprar vehículo, motor turbo o pintura.',
    chatTopics: [
      {
        id: 'mateo_cars',
        prompt: '¿Qué mejoras le puedo poner a mi auto?',
        reply:
          'Puedes instalar el Motor Alto Torque para correr +20 %, añadir Maletero Refrigerado para ganar +30 % en Plaza Mayor y pintar tu carrocería del color que quieras.',
        friendshipGain: 20,
      },
      {
        id: 'mateo_drive',
        prompt: '¿Cómo funciona el tráfico ahora en las grandes avenidas?',
        reply:
          'Los conductores ya frenan y ceden paso mejor en los cruces para evitar choques constantes, aunque si te atraviesas rápido sigue siendo peligroso. ¡También puedes trabajar haciendo el taxi con [T]!',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-BEATRIZ',
    name: 'Enf. Beatriz Molina',
    roleTitle: 'Enfermera Jefe · Enfermería Ciudad Verde',
    locationName: 'Dentro de Enfermería Ciudad Verde',
    zone: 'store_infirmary',
    x: 0.0,
    z: -362.2,
    vestColor: 0xbe123c,
    shirtColor: 0xffffff,
    hairColor: 0x3b1f0e,
    hasHat: false,
    perkLabel: '25 % de descuento en curaciones y botiquines al alcanzar 45 pts',
    introLine:
      '¡Bienvenido(a) a Enfermería Ciudad Verde! Si sufriste un golpe en la avenida o un choque de tránsito, pasa al mostrador para atenderte de inmediato.',
    chatTopics: [
      {
        id: 'beatriz_accidents',
        prompt: '¿Atienden emergencias por atropellos y choques en la ciudad?',
        reply:
          'Sí, atendemos contusiones por tráfico todos los días. Estamos justo frente a la huerta en la Avenida Oeste para que puedas llegar rápido si te golpean.',
        friendshipGain: 24,
      },
      {
        id: 'beatriz_prevention',
        prompt: '¿Cómo cuido mi energía durante jornadas largas de campo?',
        reply:
          'Alterna hidratación con pausas en casa y lleva siempre raciones en tu despensa o un botiquín de emergencia.',
        friendshipGain: 22,
      },
    ],
  },
  {
    id: 'NPC-ERNESTO',
    name: 'Maestro Ernesto Páez',
    roleTitle: 'Artesano y Técnico · Taller de Herramientas',
    locationName: 'Dentro de Taller Artesanal y Herramientas',
    zone: 'store_workshop',
    x: 32.0,
    z: -362.2,
    vestColor: 0xb45309,
    shirtColor: 0xfef3c7,
    hairColor: 0x334155,
    hasHat: true,
    perkLabel: '20 % de descuento en herramientas, kits y Azadón forjado (45 pts)',
    introLine:
      '¡Adelante al Taller! Aquí afilamos tu Azadón, fabricamos boquillas de riego en latón y destilamos bio-control concentrado.',
    chatTopics: [
      {
        id: 'ernesto_hoe',
        prompt: '¿En qué mejora el Azadón Forjado frente al estándar?',
        reply:
          'Lo templamos a mano para fracturar suelos arcillosos con mucha menos resistencia: regenera +24 % la salud de la cama y te da bono por eficiencia.',
        friendshipGain: 24,
      },
      {
        id: 'ernesto_kits',
        prompt: '¿Qué otros trabajos realizan en este taller?',
        reply:
          'Reparamos bombas de riego mL, sondas P0 y también recibimos muestras botánicas para análisis de sustratos.',
        friendshipGain: 22,
      },
    ],
  },
  {
    id: 'NPC-HECTOR',
    name: 'Mecánico Héctor Duarte',
    roleTitle: 'Jefe de Taller · Taller Mecánico El Pistón',
    locationName: 'Dentro de Taller Mecánico El Pistón',
    zone: 'store_mechanic',
    x: 64.0,
    z: -362.2,
    vestColor: 0xea580c,
    shirtColor: 0x1e293b,
    hairColor: 0x0f172a,
    hasHat: true,
    perkLabel: '25 % de descuento en reparaciones de choques y blindaje (45 pts)',
    introLine:
      '¡Qué hubo, colega! Trae tu auto aquí al Pistón cada vez que tengas un choque en las avenidas: lo subimos al elevador y lo dejamos al 100 %.',
    chatTopics: [
      {
        id: 'hector_crashes',
        prompt: '¿Está más ordenado el tráfico por las avenidas nuevas?',
        reply:
          'Mucho mejor: ahora los vehículos guardan distancia y ceden el paso en las intersecciones, aunque un choque fuerte contra muro o auto igual daña tu chasis.',
        friendshipGain: 24,
      },
      {
        id: 'hector_engine',
        prompt: '¿Qué pasa si sigo conduciendo con el carro muy chocado?',
        reply:
          'Por debajo del 15 % de integridad el motor falla y pierdes velocidad máxima hasta que vengas a repararlo en nuestro taller.',
        friendshipGain: 22,
      },
    ],
  },
  {
    id: 'NPC-LORENA',
    name: 'Lorena Quintero',
    roleTitle: 'Maestra Panadera · Panadería El Trigal',
    locationName: 'Dentro de Panadería & Pastelería El Trigal',
    zone: 'store_bakery',
    x: 96.0,
    z: -362.2,
    vestColor: 0xb45309,
    shirtColor: 0xfef9c3,
    hairColor: 0x5c3317,
    hasHat: false,
    perkLabel: '20 % de descuento en panadería y canastas de masa madre (40 pts)',
    introLine:
      '¡Bienvenida tu visita a El Trigal! El horno está calientito con pan de masa madre, croissants y mogollas para recargar tu jornada.',
    chatTopics: [
      {
        id: 'lorena_bread',
        prompt: '¿De dónde sacan las harinas y hierbas para el pan?',
        reply:
          'Usamos romero, caléndula comestible y granos locales de los agricultores de la zona. ¡Si cocinas en casa, llévate una canasta familiar!',
        friendshipGain: 22,
      },
      {
        id: 'lorena_city',
        prompt: '¿Llegan clientes de toda la superciudad ampliada?',
        reply:
          '¡Sí! Muchos taxistas paran afuera en la Avenida Norte por un café con croissant antes de llevar pasajeros hasta el Cine Metrópolis.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-DARIO',
    name: 'Bibliotecario Darío Ríos',
    roleTitle: 'Curador · Biblioteca & Centro Cultural',
    locationName: 'Dentro de Biblioteca & Centro Cultural Ciudad Verde',
    zone: 'store_library',
    x: 128.0,
    z: -362.2,
    vestColor: 0x4338ca,
    shirtColor: 0xf8fafc,
    hairColor: 0x334155,
    hasHat: false,
    perkLabel: '20 % de descuento en manuales y Guía de Campo (40 pts)',
    introLine:
      '¡Bienvenido(a) a la Biblioteca Ciudad Verde! Entre nuestras estanterías guardamos atlas hídricos, compendios de agroecología y el Manual de Campo.',
    chatTopics: [
      {
        id: 'dario_guide',
        prompt: '¿Qué ventajas da el Manual Certificado de Campo?',
        reply:
          'Acredita tus diagnósticos ante la comunidad: recibes +15 % de pago extra en labores de la huerta y te entregamos 3 Sondas P0.',
        friendshipGain: 24,
      },
      {
        id: 'dario_water',
        prompt: '¿Tienen registros históricos del arroyo del parque?',
        reply:
          'Sí, documentamos cómo el riego medido en mililitros y el acolchado protegen el caudal durante las tardes secas.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-MONICA',
    name: 'Mónica Paredes',
    roleTitle: 'Asesora Financiera · Banco Ecológico',
    locationName: 'Dentro de Banco Ecológico & Cooperativa',
    zone: 'store_bank',
    x: 160.0,
    z: -362.2,
    vestColor: 0x0f766e,
    shirtColor: 0xffffff,
    hairColor: 0x1e293b,
    hasHat: false,
    perkLabel: 'Cuenta de ahorro +8 % diario y gestión de Bono Verde (40 pts)',
    introLine:
      '¡Bienvenido(a) al Banco Ecológico! Aquí puedes depositar tus ahorros para ganar un 8 % de rendimiento diario y reclamar incentivos por parcelas viables.',
    chatTopics: [
      {
        id: 'monica_savings',
        prompt: '¿Cómo funciona la cuenta de ahorros ecológica?',
        reply:
          'Todo el saldo que deposites en el mostrador crece un 8 % cada amanecer cuando descansas en tu casa o apartamento, y puedes retirarlo cuando quieras.',
        friendshipGain: 24,
      },
      {
        id: 'monica_grant',
        prompt: '¿Qué requisito pide el Bono Huerta Verde?',
        reply:
          'Estabiliza al menos 5 parcelas en estado viable y acércate a nuestra caja para recibir un subsidio directo de $45.000 COP.',
        friendshipGain: 22,
      },
    ],
  },
  {
    id: 'NPC-JULIAN',
    name: 'Entrenador Julián Castro',
    roleTitle: 'Preparador · Gimnasio & Bienestar Aire Puro',
    locationName: 'Dentro de Gimnasio & Bienestar Aire Puro',
    zone: 'store_gym',
    x: 192.0,
    z: -362.2,
    vestColor: 0x0284c7,
    shirtColor: 0x0f172a,
    hairColor: 0x1e293b,
    hasHat: false,
    perkLabel: '20 % de descuento en sesiones y Plan de Resistencia (40 pts)',
    introLine:
      '¡Con toda la energía en Aire Puro! Entrena fuerza y resistencia física para trabajar más parcelas con menos cansancio.',
    chatTopics: [
      {
        id: 'julian_stamina',
        prompt: '¿Cómo ayuda el Plan de Resistencia en la huerta?',
        reply:
          'Reduce un 35 % el gasto de energía cada vez que riegas, aplicas bio-control o trabajas el suelo quebradizo con el Azadón.',
        friendshipGain: 24,
      },
      {
        id: 'julian_recovery',
        prompt: '¿También recomiendan masajes tras accidentes?',
        reply:
          'Claro, nuestra terapia deportiva recupera tu energía al 100 % para que vuelvas al campo sin fatiga.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-ROBERTO',
    name: 'Chef Roberto Díaz',
    roleTitle: 'Cocinero · Restaurante Campestre La Cosecha',
    locationName: 'Dentro de Restaurante Campestre La Cosecha',
    zone: 'store_restaurant',
    x: 224.0,
    z: -362.2,
    vestColor: 0x991b1b,
    shirtColor: 0xffffff,
    hairColor: 0x291c14,
    hasHat: false,
    perkLabel: '20 % de descuento en platos gourmet y viandas (45 pts)',
    introLine:
      '¡Bienvenido(a) a La Cosecha! Cocinamos con ingredientes del día: prueba nuestras cazuelas campestres o lleva viandas para tu despensa.',
    chatTopics: [
      {
        id: 'roberto_menu',
        prompt: '¿Qué plato recupera más rápido la energía hoy?',
        reply:
          'Nuestra Cazuela Campestre sube +75 % de energía y el Menú Degustación te deja al 100 % además de sumar 3 raciones para tu cocina.',
        friendshipGain: 22,
      },
      {
        id: 'roberto_city',
        prompt: '¿Cómo va el movimiento por el Distrito Norte?',
        reply:
          'Desde que ampliaron la avenida y abrieron el Banco y la Biblioteca, mucha gente llega en taxi amarillo a almorzar aquí.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'NPC-PAULA',
    name: 'Paula Méndez',
    roleTitle: 'Proyeccionista · Teatro & Cine Solar Metrópolis',
    locationName: 'Dentro de Teatro & Cine Solar Metrópolis',
    zone: 'store_cinema',
    x: 256.0,
    z: -362.2,
    vestColor: 0xbe185d,
    shirtColor: 0xfef3c7,
    hairColor: 0x0f172a,
    hasHat: false,
    perkLabel: '20 % de descuento en entradas de cine solar (40 pts)',
    introLine:
      '¡Pasa a la sala del Teatro & Cine Metrópolis! Proyectamos documentales 4K con energía 100 % solar para recargar cuerpo y mente.',
    chatTopics: [
      {
        id: 'paula_cinema',
        prompt: '¿Cómo funciona la energía del cine?',
        reply:
          'Toda la pantalla y el sonido operan con paneles solares en la azotea del edificio; es el punto cultural favorito del Distrito Sur.',
        friendshipGain: 22,
      },
      {
        id: 'paula_taxi',
        prompt: '¿Es fácil regresar al centro desde aquí en la noche?',
        reply:
          '¡Súper fácil! Afuera pasan taxis amarillos constantemente o puedes pedir uno directo desde el HUD pulsando [T].',
        friendshipGain: 20,
      },
    ],
  },
  // === PERSONAL DE SERVICIO Y RESIDENTES EXTERIORES EN PUNTOS DESIGNADOS ===
  {
    id: 'NPC-PORTERO',
    name: 'Conserje Martín Pardo',
    roleTitle: 'Portero Exterior · Edificio Los Cedros',
    locationName: 'Entrada Edificio Residencial Los Cedros',
    npcGroup: 'staff',
    zone: 'outdoor',
    x: -33.2,
    z: 36.0,
    facingYaw: Math.PI / 2,
    vestColor: 0x1e3a8a,
    shirtColor: 0xf8fafc,
    hairColor: 0x1e293b,
    hasHat: true,
    perkLabel: 'Bienvenida residencial y guía de apartamentos (30 pts)',
    introLine:
      '¡Buenas! Cuido la entrada exterior de Los Cedros. Entra por la puerta principal para hablar con Clara en Recepción o subir a los apartamentos 101, 102, 201 y 202.',
    chatTopics: [
      {
        id: 'portero_lobby',
        prompt: '¿Cómo visito a los vecinos del edificio?',
        reply:
          'Acércate a la puerta azul del edificio y pulsa [E]: llegarás directo al vestíbulo de recepción y al pasillo con las cuatro puertas numeradas.',
        friendshipGain: 18,
      },
      {
        id: 'portero_security',
        prompt: '¿Cómo ha estado el movimiento en el barrio hoy?',
        reply:
          'Muy tranquilo y animado: varios residentes han bajado hacia la Plaza Cultural del Sur y el Paseo Comercial.',
        friendshipGain: 16,
      },
    ],
  },
  {
    id: 'NPC-DISPATCH',
    name: 'Alonso Benítez',
    roleTitle: 'Coordinador de Taxis · Paradero Central',
    locationName: 'Paradero Huerta Sur (Exterior)',
    npcGroup: 'staff',
    zone: 'outdoor',
    x: -11.8,
    z: 13.4,
    facingYaw: 0,
    vestColor: 0xca8a04,
    shirtColor: 0x0f172a,
    hairColor: 0x291c14,
    hasHat: true,
    perkLabel: 'Despacho inmediato de viajes y turnos de taxi',
    introLine:
      '¡Saludos! Coordino los paraderos de taxi amarillo en toda la superciudad. Si quieres ir rápido a cualquier tienda o trabajar haciendo carreras, pulsa [T] o toca el letrero amarillo.',
    chatTopics: [
      {
        id: 'dispatch_routes',
        prompt: '¿Cuánto se gana trabajando como taxista hoy?',
        reply:
          'Cada carrera paga entre $24.000 y $40.000 COP dependiendo de la distancia. Si no tienes vehículo propio, te prestamos un Taxi Urbano durante el turno.',
        friendshipGain: 20,
      },
      {
        id: 'dispatch_traffic',
        prompt: '¿Qué avenidas están más despejadas?',
        reply:
          'Los cuatro anillos funcionan con semáforos sincronizados norte-sur y este-oeste; respeta las cebras peatonales y llegarás sin golpes.',
        friendshipGain: 16,
      },
    ],
  },
  {
    id: 'NPC-HELADERA',
    name: 'Luciana Rincón',
    roleTitle: 'Heladera Artesanal · Parque Central',
    locationName: 'Carrito de Helados del Parque Central',
    npcGroup: 'staff',
    zone: 'outdoor',
    x: -4.4,
    z: 12.6,
    facingYaw: 0,
    vestColor: 0xec4899,
    shirtColor: 0xffffff,
    hairColor: 0x3b1f0e,
    hasHat: true,
    perkLabel: 'Consejos de ventas rápidas y recarga dulce en plazas',
    introLine:
      '¡Hola! Atiendo este carrito de helados frente a la huerta. Si buscas ingresos rápidos, pulsa [E] en el carrito para despachar conos y vasos a los paseantes.',
    chatTopics: [
      {
        id: 'heladera_flavors',
        prompt: '¿Qué sabor se vende mejor esta tarde?',
        reply:
          'El Lulo Fresco y el Mango Biche con sal vuelan entre quienes caminan por el paseo. ¡También puedes comprar uno para recuperar +34 % a +42 % de energía!',
        friendshipGain: 20,
      },
      {
        id: 'heladera_carts',
        prompt: '¿Dónde hay otros carritos de helados?',
        reply:
          'Tenemos cuatro puestos: aquí en el Parque Central, en la Gran Plaza de la Escultura al oeste, en el Parque del Lago al este y en la Plaza del Reloj al norte.',
        friendshipGain: 16,
      },
    ],
  },
  {
    id: 'NPC-RANGER',
    name: 'Guardabosques Samuel Toro',
    roleTitle: 'Guardaparques · Parque del Lago',
    locationName: 'Parque del Lago & Jardín Botánico',
    npcGroup: 'staff',
    zone: 'outdoor',
    x: 71.5,
    z: -5.8,
    facingYaw: -Math.PI / 2,
    vestColor: 0x166534,
    shirtColor: 0xfef9c3,
    hairColor: 0x1e293b,
    hasHat: true,
    perkLabel: 'Cuidado ambiental del Distrito Este y fuentes',
    introLine:
      '¡Bienvenido(a) al Parque del Lago! Cuidamos el espejo de agua, la pérgola de madera y el Arco Monumental del Agua Pura para que todos disfruten este rincón verde.',
    chatTopics: [
      {
        id: 'ranger_park',
        prompt: '¿Cómo mantienen tan limpia el agua del parque?',
        reply:
          'Gracias a los biofiltros naturales y al ahorro hídrico que logran en la Huerta Central evitando escorrentías y químicos.',
        friendshipGain: 20,
      },
      {
        id: 'ranger_tips',
        prompt: '¿Vienen muchos vecinos al Distrito Este?',
        reply:
          'Sí, especialmente al caer la tarde para escuchar música acústica junto al lago y probar helados en el Carrito Brisa.',
        friendshipGain: 16,
      },
    ],
  },
  {
    id: 'NPC-PARAMEDIC',
    name: 'Socorrista Juliana Hoyos',
    roleTitle: 'Paramédica Exterior · Enfermería Ciudad Verde',
    locationName: 'Pórtico Enfermería Ciudad Verde',
    npcGroup: 'staff',
    zone: 'outdoor',
    x: -31.0,
    z: 9.8,
    facingYaw: Math.PI / 2,
    vestColor: 0xe11d48,
    shirtColor: 0xffffff,
    hairColor: 0x451a03,
    hasHat: false,
    perkLabel: 'Prevención vial y atención rápida frente a la huerta',
    introLine:
      '¡Hola! Hago guardia en la puerta de Enfermería Ciudad Verde. Si te golpeas al cruzar una avenida o sufres un choque, entra rápido para que Beatriz te atienda.',
    chatTopics: [
      {
        id: 'paramedic_safety',
        prompt: '¿Cuál es la regla de oro para cruzar las avenidas?',
        reply:
          'Mira ambos sentidos antes de bajar del bordillo de granito y cruza por las cebras blancas cuando el semáforo detenga la calzada.',
        friendshipGain: 18,
      },
      {
        id: 'paramedic_health',
        prompt: '¿Qué pasa si trabajo hasta quedarme sin energía?',
        reply:
          'Lleva siempre pan de El Trigal, fruta de La Esquina o un botiquín de nuestra enfermería para no desmayarte en plena jornada.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-RES-VALENTINA',
    name: 'Valentina Duque',
    roleTitle: 'Residente · Torres Mirador del Parque',
    locationName: 'Pórtico Torres Mirador (Av. Este)',
    npcGroup: 'resident',
    zone: 'outdoor',
    x: 33.4,
    z: -36.2,
    facingYaw: -Math.PI / 2,
    vestColor: 0x0d9488,
    shirtColor: 0xf8fafc,
    hairColor: 0x5c3317,
    hasHat: false,
    perkLabel: 'Anfitriona residencial del Distrito Noreste',
    introLine:
      '¡Hola vecino(a)! Vivo en Torres Mirador del Parque y siempre bajo al pórtico a tomar aire fresco. Me encanta cómo se ve la ciudad con tantas zonas verdes.',
    chatTopics: [
      {
        id: 'valentina_building',
        prompt: '¿Qué tal es vivir en Torres Mirador?',
        reply:
          'Es súper cómodo: tienes el Restaurante La Cosecha a pocos pasos y la Avenida Este conectada directo con tu lote residencial.',
        friendshipGain: 20,
      },
      {
        id: 'valentina_garden',
        prompt: '¿Sueles comprar productos de nuestra huerta?',
        reply:
          '¡Claro! Cada semana paso al Mercado Plaza Mayor por lechuga orgánica y tomates cultivados sin pesticidas.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-RES-CAMILO',
    name: 'Camilo Serrano',
    roleTitle: 'Residente · Vecino Plaza de la Escultura',
    locationName: 'Gran Plaza de la Escultura (Oeste)',
    npcGroup: 'resident',
    zone: 'outdoor',
    x: -71.2,
    z: -5.6,
    facingYaw: -Math.PI * 0.75,
    vestColor: 0x7c3aed,
    shirtColor: 0xfef3c7,
    hairColor: 0x0f172a,
    hasHat: false,
    perkLabel: 'Relatos vecinales del Centro Cultural Oeste',
    introLine:
      '¡Qué alegría encontrarte en la Gran Plaza de la Escultura! Paso casi todas las tardes por esta fuente antes de caminar hacia el almacén hogar.',
    chatTopics: [
      {
        id: 'camilo_art',
        prompt: '¿Qué es lo que más disfrutas de vivir cerca de esta plaza?',
        reply:
          'El sonido de los chorros de agua alrededor del Monumento Espiral Tierra Viva y poder conversar tranquilo con vecinos en las bancas.',
        friendshipGain: 20,
      },
      {
        id: 'camilo_neighbor',
        prompt: '¿Conoces buenos sitios para amoblar un apartamento?',
        reply:
          'Sí, justo cruzando hacia el este está Tomás en el Almacén Hogar & Ciudad Verde con muebles que aparecen dentro de tu apartamento 101.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-RES-FERNANDA',
    name: 'Fernanda Alarcón',
    roleTitle: 'Residente · Paseo Biblioteca Norte',
    locationName: 'Frente a Biblioteca Ciudad Verde',
    npcGroup: 'resident',
    zone: 'outdoor',
    x: -10.5,
    z: -48.5,
    facingYaw: 0.2,
    vestColor: 0x0369a1,
    shirtColor: 0xffffff,
    hairColor: 0x3b1f0e,
    hasHat: false,
    perkLabel: 'Recomendaciones culturales y parques temáticos',
    introLine:
      '¡Hola! Salí de leer en la Biblioteca Ciudad Verde rumbo a la parada del Bus B4 para visitar el Parque de Atracciones Mundo Aventura.',
    chatTopics: [
      {
        id: 'fernanda_north',
        prompt: '¿Qué parques nuevos recomiendas visitar en la ciudad?',
        reply:
          'Al noroeste tienes el gigantesco Parque de Atracciones Mundo Aventura y en el extremo opuesto sureste está el Parque Acuático Olas del Sol.',
        friendshipGain: 20,
      },
      {
        id: 'fernanda_icecream',
        prompt: '¿Cómo llego rápido hasta esos parques?',
        reply:
          'Toma la nueva Ruta B4 Expreso Parques o pide un Taxi [T]: verás todo el recorrido por las avenidas hasta la taquilla.',
        friendshipGain: 18,
      },
    ],
  },
  // === PASAJEROS DE BUS Y TRANSPORTE PÚBLICO EN PARADEROS ===
  {
    id: 'NPC-COMMUTER-1',
    name: 'Raúl Castañeda',
    roleTitle: 'Pasajero Frecuente · Paradero Huerta Sur',
    locationName: 'Paradero Bus Huerta Sur (Ruta B1)',
    npcGroup: 'resident',
    zone: 'outdoor',
    x: 6.4,
    z: 13.6,
    facingYaw: 0,
    vestColor: 0x1e40af,
    shirtColor: 0xf8fafc,
    hairColor: 0x0f172a,
    hasHat: false,
    perkLabel: 'Comparte horarios y trasbordos de la Ruta B1 y B2',
    introLine:
      '¡Hola! Espero el Bus de la Ruta B1 aquí frente a la huerta. Es rapidísimo y económico para cruzar el centro sin cansarse.',
    chatTopics: [
      {
        id: 'commuter1_bus',
        prompt: '¿Cómo funcionan las rutas de bus en la ciudad?',
        reply:
          'La Ruta B1 rodea la Huerta Central, la B2 conecta Los Cedros, Biblioteca y Teatro Metrópolis, y la B3 llega hasta la Plaza de la Escultura y el Parque del Lago.',
        friendshipGain: 18,
      },
      {
        id: 'commuter1_map',
        prompt: '¿Te ubicas fácil entre tantas calles nuevas?',
        reply:
          'Con el minimapa en la esquina o abriendo el Mapa Completo [M] se ven todas las rutas de bus en colores y nunca te pierdes.',
        friendshipGain: 16,
      },
    ],
  },
  {
    id: 'NPC-COMMUTER-2',
    name: 'Diana Marcela Peña',
    roleTitle: 'Pasajera · Paradero Los Cedros',
    locationName: 'Paradero Bus Edificio Los Cedros (Ruta B2)',
    npcGroup: 'resident',
    zone: 'outdoor',
    x: -49.2,
    z: 36.2,
    facingYaw: -Math.PI / 2,
    vestColor: 0x0f766e,
    shirtColor: 0xfef3c7,
    hairColor: 0x3b1f0e,
    hasHat: false,
    perkLabel: 'Guía de conexiones entre residencias y tiendas',
    introLine:
      '¡Buenas! Tomo la Ruta B2 todos los días desde el Edificio Los Cedros para ir al Banco Ecológico y al Restaurante La Cosecha.',
    chatTopics: [
      {
        id: 'commuter2_commute',
        prompt: '¿Prefieres ir en bus o pedir taxi?',
        reply:
          'El bus urbano vale solo $2.800 COP entre paraderos fijos, y si llevo prisa puerta a puerta pido un Taxi Amarillo con [T].',
        friendshipGain: 18,
      },
      {
        id: 'commuter2_work',
        prompt: '¿Sabes si Camila está contratando en la huerta?',
        reply:
          'Sí, habla directamente con la Dra. Camila Mendoza [H] en la Huerta Central para firmar tu contrato y recibir tus tareas de campo.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'NPC-COMMUTER-3',
    name: 'Gustavo Galindo',
    roleTitle: 'Pasajero · Paradero Gran Plaza Escultura',
    locationName: 'Paradero Bus Plaza Escultura (Ruta B3)',
    npcGroup: 'resident',
    zone: 'outdoor',
    x: -89.2,
    z: 10.6,
    facingYaw: -Math.PI / 2,
    vestColor: 0xd97706,
    shirtColor: 0xffffff,
    hairColor: 0x291c14,
    hasHat: true,
    perkLabel: 'Consejos de movilidad hacia el Distrito Oeste',
    introLine:
      '¡Qué tal! Acabo de bajarme del bus B3 frente a la Gran Plaza de la Escultura. El trayecto en bus por el anillo exterior es súper cómodo.',
    chatTopics: [
      {
        id: 'commuter3_plaza',
        prompt: '¿Qué es lo mejor de venir en bus hasta aquí?',
        reply:
          'Te deja justo frente al monumento, las fuentes y el carrito de helados artesanales sin tener que buscar estacionamiento.',
        friendshipGain: 18,
      },
      {
        id: 'commuter3_taxi',
        prompt: '¿También paran taxis por este sector?',
        reply:
          'Sí, al norte de la plaza está el Paradero de Taxi Escultura y pasan taxis amarillos todo el día.',
        friendshipGain: 16,
      },
    ],
  },
  {
    id: 'NPC-COMMUTER-4',
    name: 'Mireya Lozano',
    roleTitle: 'Pasajera · Paradero Parque del Lago',
    locationName: 'Paradero Bus Parque del Lago (Ruta B3)',
    npcGroup: 'resident',
    zone: 'outdoor',
    x: 89.2,
    z: -6.3,
    facingYaw: Math.PI / 2,
    vestColor: 0xbe185d,
    shirtColor: 0xf8fafc,
    hairColor: 0x451a03,
    hasHat: false,
    perkLabel: 'Conexión rápida Este ↔ Centro',
    introLine:
      '¡Hola! Estoy esperando el bus de la Ruta B3 para regresar desde el Parque del Lago hacia la Plaza Cultural Sur.',
    chatTopics: [
      {
        id: 'commuter4_bus',
        prompt: '¿Los buses paran en el paradero si uno se acerca?',
        reply:
          'Sí, cada bus se detiene unos segundos en el paradero o puedes interactuar con el paradero [E] para abordar de inmediato.',
        friendshipGain: 18,
      },
      {
        id: 'commuter4_park',
        prompt: '¿Qué te parece el Parque del Lago?',
        reply:
          'Es uno de los lugares más bonitos de toda la ciudad, con el Arco del Agua Pura y el Guardabosques Samuel siempre atento.',
        friendshipGain: 16,
      },
    ],
  },
  {
    id: 'NPC-ESTEFANIA',
    name: 'Estefanía Herrera',
    roleTitle: 'Asesora de Moda · Gran Boutique Aura Urbana',
    locationName: 'Dentro de Gran Boutique Aura Urbana',
    npcGroup: 'staff',
    zone: 'store_fashion',
    x: 288.0,
    z: -362.2,
    vestColor: 0xdb2777,
    shirtColor: 0xf8fafc,
    hairColor: 0x291c14,
    hasHat: false,
    perkLabel: 'Acceso al Probador 3D y asesoría en 80 prendas urbanas',
    introLine:
      '¡Bienvenida tu visita a Gran Boutique Aura Urbana! Tenemos 80 prendas de jeans, camisas, calzado y accesorios listos para que te los pruebes en nuestro Probador 3D.',
    chatTopics: [
      {
        id: 'estefania_probador',
        prompt: '¿Cómo funciona el Probador de ropa?',
        reply:
          'Pasa a la cabina del Probador o acércate al mostrador [E]: podrás ver tu avatar 3D giratorio y combinar libremente jeans, chaquetas, tenis, gafas, gorras y relojes.',
        friendshipGain: 22,
      },
      {
        id: 'estefania_trends',
        prompt: '¿Qué me recomiendas para ir a Playa Bahía Esmeralda?',
        reply:
          'Prueba el Short Denim Verano o el Short Playa Turquesa con la Camisa Hawaiana Palmeras, unas Sandalias Brisa y Gafas Aviador Doradas.',
        friendshipGain: 20,
      },
    ],
  },
];

export interface WalkingCitizenProfile extends CityNPCProfile {
  speed: number;
  waypoints: [number, number][];
}

export const WALKING_CITIZENS: WalkingCitizenProfile[] = [
  {
    id: 'CIT-ESTEBAN',
    name: 'Esteban Londoño',
    roleTitle: 'Fotógrafo Urbano',
    locationName: 'Paseo Este · Gran Plaza Escultura',
    zone: 'outdoor',
    x: -66.2,
    z: -9.5,
    vestColor: 0x78350f,
    shirtColor: 0xf8fafc,
    hairColor: 0x1e293b,
    hasHat: false,
    perkLabel: '+12 % entusiasmo vecinal al conversar en la plaza',
    introLine: '¡Hola! Camino por la acera frente a la Gran Plaza de la Escultura fotografiando la fuente y el Monumento Espiral.',
    speed: 1.45,
    waypoints: [
      [-66.2, -9.5],
      [-66.2, 9.5],
      [-67.2, 9.5],
      [-67.2, -9.5],
    ],
    chatTopics: [
      {
        id: 'esteban_plaza',
        prompt: '¿Qué opinas de la Gran Plaza de la Escultura?',
        reply: 'Al dejarla como nuestra gran plaza escultórica central, luce imponente y despejada junto al Paseo Oeste.',
        friendshipGain: 20,
      },
      {
        id: 'esteban_icecream',
        prompt: '¿Ya probaste el carrito de helados de aquí?',
        reply: '¡El de mango biche con sal es buenísimo! Además siempre buscan gente para atender en horas pico.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-JIMENA',
    name: 'Jimena Vallejo',
    roleTitle: 'Paisajista Municipal',
    locationName: 'Andén Norte · Huerta Central',
    zone: 'outdoor',
    x: -11.5,
    z: -12.6,
    vestColor: 0x047857,
    shirtColor: 0xfef9c3,
    hairColor: 0x3b1f0e,
    hasHat: true,
    perkLabel: 'Guía de arbolado y especies del parque',
    introLine: '¡Buenas! Qué agradable caminar por la acera norte junto al Paseo Gastronómico mirando las flores de la huerta.',
    speed: 1.55,
    waypoints: [
      [-11.5, -12.6],
      [9.5, -12.6],
      [9.5, -13.8],
      [-11.5, -13.8],
    ],
    chatTopics: [
      {
        id: 'jimena_walk',
        prompt: '¿Te gusta cómo quedaron los andenes ahora?',
        reply: 'Con aceras amplias da gusto caminar en línea recta sin tropezar con bancos ni macetas.',
        friendshipGain: 20,
      },
      {
        id: 'jimena_plants',
        prompt: '¿Qué plantas florecen mejor en la huerta?',
        reply: 'Las caléndulas, salvias y lavandas atraen abejas polinizadoras que protegen los cultivos cercanos.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-MAURICIO',
    name: 'Mauricio Restrepo',
    roleTitle: 'Arquitecto Urbano',
    locationName: 'Paseo Gastronómico Norte',
    zone: 'outdoor',
    x: -11.5,
    z: -27.8,
    vestColor: 0x334155,
    shirtColor: 0xffffff,
    hairColor: 0x0f172a,
    hasHat: false,
    perkLabel: 'Comparte detalles arquitectónicos de la ciudad',
    introLine: '¡Qué tal! Estaba admirando las fachadas de ladrillo, balcones y mansardas del Paseo Gastronómico.',
    speed: 1.45,
    waypoints: [
      [-11.5, -27.6],
      [11.5, -27.6],
      [11.5, -29.0],
      [-11.5, -29.0],
    ],
    chatTopics: [
      {
        id: 'mauricio_arch',
        prompt: '¿Qué cambió en el diseño de la ciudad?',
        reply: 'Quitamos las plazas repetitivas en cada esquina y concentramos grandes parques temáticos en los extremos noroeste y sureste.',
        friendshipGain: 22,
      },
      {
        id: 'mauricio_city',
        prompt: '¿Cómo se conectan ambos parques gigantes?',
        reply: 'Por las grandes avenidas de la superciudad y la nueva Ruta B4 de buses que une Mundo Aventura con Olas del Sol.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-SILVIA',
    name: 'Silvia Montoya',
    roleTitle: 'Docente de Colegio',
    locationName: 'Paseo Comercial Oeste',
    zone: 'outdoor',
    x: -30.2,
    z: -10.5,
    vestColor: 0x0284c7,
    shirtColor: 0xfef3c7,
    hairColor: 0x291c14,
    hasHat: false,
    perkLabel: 'Consejos educativos para la comunidad',
    introLine: '¡Hola! Salí a caminar por el Paseo Comercial Oeste antes de pasar por la Biblioteca Ciudad Verde.',
    speed: 1.55,
    waypoints: [
      [-30.0, -10.5],
      [-30.0, 10.5],
      [-31.2, 10.5],
      [-31.2, -10.5],
    ],
    chatTopics: [
      {
        id: 'silvia_kids',
        prompt: '¿Los estudiantes visitan la huerta?',
        reply: 'Sí, les encanta aprender cómo funcionan las sondas P0 de Micro:bit y por qué no debemos pisar los cultivos.',
        friendshipGain: 20,
      },
      {
        id: 'silvia_books',
        prompt: '¿Qué recomiendas leer en la biblioteca?',
        reply: 'Darío tiene un atlas increíble sobre cuencas urbanas y riego exacto en mililitros.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-FELIPE',
    name: 'Felipe Cardona',
    roleTitle: 'Mensajero Ecológico',
    locationName: 'Avenida Central Este',
    zone: 'outdoor',
    x: 31.0,
    z: -11.0,
    vestColor: 0xea580c,
    shirtColor: 0xf8fafc,
    hairColor: 0x0f172a,
    hasHat: true,
    perkLabel: 'Rutas rápidas y estado del tráfico',
    introLine: '¡Qué pasa, colega! Hoy el tráfico circula súper fluido gracias a los semáforos sincronizados.',
    speed: 1.85,
    waypoints: [
      [30.8, -11.5],
      [30.8, 11.5],
      [32.0, 11.5],
      [32.0, -11.5],
    ],
    chatTopics: [
      {
        id: 'felipe_traffic',
        prompt: '¿Ya viste que los buses y taxis recorren toda la ruta?',
        reply: 'Sí, cuando pides bus o taxi ves cómo el vehículo llega por la avenida y te lleva cuadra por cuadra hasta tu destino.',
        friendshipGain: 20,
      },
      {
        id: 'felipe_bike',
        prompt: '¿Cómo te desplazas más rápido entre distritos?',
        reply: 'A pie por las aceras despejadas o tomando la Ruta B4 cuando voy de extremo a extremo hacia los parques.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-RODRIGO',
    name: 'Rodrigo Bermúdez',
    roleTitle: 'Músico Acústico',
    locationName: 'Paseo Oeste · Parque del Lago',
    zone: 'outdoor',
    x: 66.2,
    z: -9.5,
    vestColor: 0xb45309,
    shirtColor: 0xfef3c7,
    hairColor: 0x1e293b,
    hasHat: true,
    perkLabel: 'Ambiente musical junto al lago',
    introLine: '¡Bienvenido(a) al Parque del Lago! Aquí siempre corre brisa fresca junto al espejo de agua y la pérgola.',
    speed: 1.35,
    waypoints: [
      [66.2, -9.5],
      [66.2, 9.5],
      [67.2, 9.5],
      [67.2, -9.5],
    ],
    chatTopics: [
      {
        id: 'rodrigo_lake',
        prompt: '¿Qué es lo más relajante de este parque?',
        reply: 'Escuchar el agua bajo el Arco Monumental del Agua Pura y tomarse un helado de lulo junto al andén.',
        friendshipGain: 20,
      },
      {
        id: 'rodrigo_music',
        prompt: '¿Tocas por aquí todas las tardes?',
        reply: 'Sí, entre el Parque del Lago y el paseo hacia el Parque Acuático Olas del Sol.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-CAROLINA',
    name: 'Carolina Mejía',
    roleTitle: 'Estudiante de Agronomía',
    locationName: 'Andén Sur · Huerta Central',
    zone: 'outdoor',
    x: -11.5,
    z: 13.8,
    vestColor: 0x15803d,
    shirtColor: 0xf8fafc,
    hairColor: 0x451a03,
    hasHat: false,
    perkLabel: 'Tips rápidos de suelo y riego exacto',
    introLine: '¡Hola! Acabo de salir de la huerta y voy por un helado al carrito del andén sur.',
    speed: 1.55,
    waypoints: [
      [-11.5, 13.8],
      [9.5, 13.8],
      [9.5, 14.8],
      [-11.5, 14.8],
    ],
    chatTopics: [
      {
        id: 'carolina_icecream',
        prompt: '¿Te gusta trabajar vendiendo helados en el parque?',
        reply: '¡Es un súper ingreso extra! Si te acercas al carrito de helados [E], puedes atender clientes y ganar buenas propinas.',
        friendshipGain: 22,
      },
      {
        id: 'carolina_soil',
        prompt: '¿Cuál es el truco para recuperar el suelo rápido?',
        reply: 'Azadón para romper la costra seca, plántula nativa y una buena dosis de compost orgánico.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-SEBASTIAN',
    name: 'Sebastián Nieto',
    roleTitle: 'Guía Turístico Urbano',
    locationName: 'Centro Cívico Plaza Mayor',
    zone: 'outdoor',
    x: -11.5,
    z: 27.6,
    vestColor: 0x1d4ed8,
    shirtColor: 0xe2e8f0,
    hairColor: 0x0f172a,
    hasHat: true,
    perkLabel: 'Orientación sobre todos los distritos y parques',
    introLine: '¡Hola viajero(a)! Si quieres conocer los dos parques gigantes, sube al Bus B4 o pide un taxi con [T].',
    speed: 1.5,
    waypoints: [
      [-11.5, 27.6],
      [11.5, 27.6],
      [11.5, 28.8],
      [-11.5, 28.8],
    ],
    chatTopics: [
      {
        id: 'sebastian_tour',
        prompt: '¿Qué atracciones destacan más en los dos parques?',
        reply: 'En el noroeste la Montaña Rusa y la Rueda de 18 m en Mundo Aventura; en el sureste el Tobogán Espiral y la Piscina de Olas en Olas del Sol.',
        friendshipGain: 20,
      },
      {
        id: 'sebastian_market',
        prompt: '¿Dónde pagan mejor la cosecha?',
        reply: 'Aquí mismo en el Gran Mercado Plaza Mayor con Sofía, especialmente si traes furgoneta o maletero refrigerado.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-TATIANA',
    name: 'Tatiana Agudelo',
    roleTitle: 'Diseñadora Gráfica',
    locationName: 'Andén Banco Ecológico',
    zone: 'outdoor',
    x: -65.5,
    z: -48.0,
    vestColor: 0x7e22ce,
    shirtColor: 0xffffff,
    hairColor: 0x3b1f0e,
    hasHat: false,
    perkLabel: 'Consejos de diseño e identidad local',
    introLine: '¡Hola! Salí del Banco Ecológico caminando por la acera oeste hacia la Plaza de la Escultura.',
    speed: 1.55,
    waypoints: [
      [-65.5, -48.0],
      [-65.5, -27.5],
      [-66.5, -27.5],
      [-66.5, -48.0],
    ],
    chatTopics: [
      {
        id: 'tatiana_design',
        prompt: '¿Qué detalle visual te gusta más de la ciudad?',
        reply: 'Los andenes renovados, el mapa [M] muchísimo más claro y las nuevas atracciones gigantes en los extremos de la ciudad.',
        friendshipGain: 18,
      },
      {
        id: 'tatiana_bank',
        prompt: '¿Vale la pena ahorrar en el Banco Ecológico?',
        reply: 'Totalmente: te da 8 % diario al dormir y tiene bono por mantener parcelas viables.',
        friendshipGain: 20,
      },
    ],
  },
  {
    id: 'CIT-NESTOR',
    name: 'Néstor Zambrano',
    roleTitle: 'Inspector de Movilidad',
    locationName: 'Polo Automotriz Sureste',
    zone: 'outdoor',
    x: 31.2,
    z: 28.5,
    vestColor: 0x0369a1,
    shirtColor: 0xfacc15,
    hairColor: 0x0f172a,
    hasHat: true,
    perkLabel: 'Educación vial y seguridad en cruces',
    introLine: '¡Buen día! Supervisando los semáforos y el tránsito fluido frente al Concesionario y el Taller El Pistón.',
    speed: 1.45,
    waypoints: [
      [31.0, 28.5],
      [31.0, 47.0],
      [32.0, 47.0],
      [32.0, 28.5],
    ],
    chatTopics: [
      {
        id: 'nestor_signals',
        prompt: '¿Cómo funcionan los semáforos nuevos?',
        reply: 'Alternan paso norte-sur y este-oeste cada pocos segundos; así nunca se forman bloqueos eternos en los cruces.',
        friendshipGain: 20,
      },
      {
        id: 'nestor_safe',
        prompt: '¿Algún consejo al manejar mi vehículo?',
        reply: 'Respeta los pasos peatonales y si chocas fuerte, Héctor te repara el auto enseguida en El Pistón.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-MARCELA',
    name: 'Marcela Pineda',
    roleTitle: 'Anfitriona · Parque Mundo Aventura',
    locationName: 'Entrada Parque de Atracciones (NO)',
    zone: 'outdoor',
    x: -148.5,
    z: -145.0,
    vestColor: 0xe11d48,
    shirtColor: 0xfef3c7,
    hairColor: 0x291c14,
    hasHat: false,
    perkLabel: 'Guía de atracciones, taquilla y casetas de feria',
    introLine: '¡Bienvenida tu visita a Mundo Aventura! Justo en esta esquina conectas con las 6 atracciones y las 3 casetas físicas de juegos de feria.',
    speed: 1.5,
    waypoints: [
      [-148.5, -155.0],
      [-148.5, -125.0],
      [-149.5, -125.0],
      [-149.5, -155.0],
    ],
    chatTopics: [
      {
        id: 'marcela_events',
        prompt: '¿Qué puedo hacer dentro de Mundo Aventura?',
        reply: 'Adquiere tu pasaporte en Taquilla, súbete a las 6 atracciones y acércate a las casetas de Tiro al Blanco, Ruleta Gigante y Pesca de Patitos.',
        friendshipGain: 22,
      },
      {
        id: 'marcela_water',
        prompt: '¿También tienen parque acuático?',
        reply: 'Sí, el Parque Acuático Olas del Sol queda en el sector sureste siguiendo la avenida directa hacia la esquina opuesta.',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-ANDRES',
    name: 'Andrés Salgado',
    roleTitle: 'Salvavidas · Parque Acuático Olas del Sol',
    locationName: 'Entrada Parque Acuático (SE)',
    zone: 'outdoor',
    x: 148.5,
    z: 132.0,
    vestColor: 0x0284c7,
    shirtColor: 0xfef9c3,
    hairColor: 0x1e293b,
    hasHat: true,
    perkLabel: 'Seguridad acuática, Piscina Olímpica y Monorriel',
    introLine: '¡Qué refrescante día en Olas del Sol! Ahora puedes sumergirte y bucear en la Piscina Olímpica de 25m, la Piscina de Olas y manejar el Monorriel.',
    speed: 1.5,
    waypoints: [
      [148.5, 124.0],
      [148.5, 154.0],
      [149.5, 154.0],
      [149.5, 124.0],
    ],
    chatTopics: [
      {
        id: 'andres_slides',
        prompt: '¿Puedo sumergirme y bucear en las piscinas?',
        reply: '¡Claro! La Piscina Olímpica y la Piscina de Olas son profundas: lánzate al agua y usa [Shift]/[C] para sumergirte o [Espacio] para subir.',
        friendshipGain: 22,
      },
      {
        id: 'andres_pass',
        prompt: '¿Cómo funciona el Monorriel Aéreo nuevo?',
        reply: 'Pasa por encima de todas las atracciones sin chocar con nada; una vez arriba acelera con [W] y frena o retrocede con [S].',
        friendshipGain: 18,
      },
    ],
  },
  {
    id: 'CIT-VALENTIN',
    name: 'Capitán Valentín Posada',
    roleTitle: 'Guía Marino · Playa Bahía Esmeralda',
    locationName: 'Malecón Playa Bahía Esmeralda (Sur)',
    zone: 'outdoor',
    x: 6.0,
    z: 152.5,
    vestColor: 0x0ea5e9,
    shirtColor: 0xfef3c7,
    hairColor: 0x334155,
    hasHat: true,
    perkLabel: 'Exploración submarina y arrecifes de la bahía',
    introLine: '¡Bienvenido(a) a Playa Bahía Esmeralda! Alquila una Carpa VIP, ponte gafas de buceo para ver los peces bajo las olas o pilota el Mini-Submarino en el muelle.',
    speed: 1.4,
    waypoints: [
      [-18.0, 152.5],
      [18.0, 152.5],
      [18.0, 153.5],
      [-18.0, 153.5],
    ],
    chatTopics: [
      {
        id: 'valentin_dive',
        prompt: '¿Para qué sirven las Gafas de Buceo?',
        reply: 'Con gafas de buceo el agua se aclara muchísimo bajo las olas: ves cardúmenes de peces payaso, cirujanos azules y mantarrayas hasta los 11 metros de fondo.',
        friendshipGain: 22,
      },
      {
        id: 'valentin_sub',
        prompt: '¿Cómo piloto el Mini-Submarino Amarillo?',
        reply: 'Cómpralo o alquila pase en la Tienda Coral Azul del muelle, acércate al submarino [E] y sumérgete con [Shift] o [C] sin gastar oxígeno.',
        friendshipGain: 20,
      },
    ],
  },
];

export interface GamePlot {
  id: string;
  name: string;
  crop: string;
  x: number;
  z: number;
  status: EcosystemStatus;
  moisture: number;
  targetMoisture: number;
  pest: PestKind;
  pestSeverity: number;
  soilHealth: number;
  scanned: boolean;
  mulched?: boolean;
  sampled?: boolean;
  composted?: boolean;
  treatedCount: number;
  isRefuge?: boolean;
}

export interface FieldStation {
  id: string;
  kind: StationKind;
  name: string;
  actionHint: string;
  x: number;
  z: number;
  accentColor: number;
}

export interface MissionStep {
  id: string;
  phase: 1 | 2 | 3 | 4;
  phaseTitle: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  completed: boolean;
  rewardCop: number;
  recommendedTool?: ToolMode;
  targetLabel?: string;
  targetX?: number;
  targetZ?: number;
}

export interface RestorableTile {
  id: string;
  x: number;
  z: number;
  species: string;
  petalColor: number;
  bloomBoost: number;
  state: 'brittle' | 'tilled' | 'planted';
}

export const INITIAL_TILES: RestorableTile[] = [
  {id: 'T-01', x: -5.2, z: 6.2, species: 'Caléndula andina', petalColor: 0xf59e0b, bloomBoost: 0, state: 'brittle'},
  {id: 'T-02', x: -2.8, z: 6.0, species: 'Lavanda aromática', petalColor: 0x8b5cf6, bloomBoost: 0, state: 'brittle'},
  {id: 'T-03', x: -5.4, z: 8.4, species: 'Margarita silvestre', petalColor: 0xfef9c3, bloomBoost: 0, state: 'brittle'},
  {id: 'T-04', x: -2.9, z: 8.6, species: 'Salvia azul', petalColor: 0x3b82f6, bloomBoost: 0, state: 'brittle'},
  {id: 'T-05', x: -0.6, z: 8.3, species: 'Manzanilla dulce', petalColor: 0xfde047, bloomBoost: 0, state: 'brittle'},
  {id: 'T-06', x: 1.8, z: 8.5, species: 'Trébol rosado', petalColor: 0xec4899, bloomBoost: 0, state: 'brittle'},
  {id: 'T-07', x: -9.0, z: 6.1, species: 'Caléndula andina', petalColor: 0xf97316, bloomBoost: 0, state: 'brittle'},
  {id: 'T-08', x: -9.2, z: 8.5, species: 'Equinácea púrpura', petalColor: 0xa855f7, bloomBoost: 0, state: 'brittle'},
  {id: 'T-09', x: -11.4, z: 6.3, species: 'Margarita silvestre', petalColor: 0xfef9c3, bloomBoost: 0, state: 'brittle'},
  {id: 'T-10', x: -11.2, z: 8.7, species: 'Lavanda aromática', petalColor: 0x7c3aed, bloomBoost: 0, state: 'brittle'},
  {id: 'T-11', x: 4.4, z: 8.2, species: 'Girasol enano', petalColor: 0xfacc15, bloomBoost: 0, state: 'brittle'},
  {id: 'T-12', x: 6.8, z: 8.4, species: 'Salvia roja', petalColor: 0xef4444, bloomBoost: 0, state: 'brittle'},
];

export const INITIAL_PLOTS: GamePlot[] = [
  {
    id: 'P-01',
    name: 'Cama de Repollos Norte',
    crop: 'Repollo orgánico',
    x: -7,
    z: -6,
    status: 'alerta',
    moisture: 58,
    targetMoisture: 65,
    pest: 'babosas',
    pestSeverity: 72,
    soilHealth: 62,
    scanned: false,
    treatedCount: 0,
  },
  {
    id: 'P-02',
    name: 'Cama de Tomates del Invernadero',
    crop: 'Tomate chonto',
    x: 0,
    z: -6,
    status: 'alerta',
    moisture: 34,
    targetMoisture: 60,
    pest: 'arana_roja',
    pestSeverity: 80,
    soilHealth: 54,
    scanned: false,
    treatedCount: 0,
  },
  {
    id: 'P-03',
    name: 'Cama de Hortalizas Escolares',
    crop: 'Lechuga crespa',
    x: 7,
    z: -6,
    status: 'viable',
    moisture: 74,
    targetMoisture: 70,
    pest: 'ninguna',
    pestSeverity: 0,
    soilHealth: 85,
    scanned: false,
    treatedCount: 0,
    isRefuge: true,
  },
  {
    id: 'P-04',
    name: 'Parcela de Frijol y Aromáticas',
    crop: 'Frijol arbustivo',
    x: -7,
    z: 2,
    status: 'alerta',
    moisture: 44,
    targetMoisture: 62,
    pest: 'acaros',
    pestSeverity: 68,
    soilHealth: 58,
    scanned: false,
    treatedCount: 0,
  },
  {
    id: 'P-05',
    name: 'Borde de Espinaca y Acelga',
    crop: 'Espinaca de huerta',
    x: 0,
    z: 2,
    status: 'quebradizo',
    moisture: 22,
    targetMoisture: 66,
    pest: 'babosas',
    pestSeverity: 60,
    soilHealth: 30,
    scanned: false,
    treatedCount: 0,
  },
  {
    id: 'P-06',
    name: 'Refugio de Musgo y Arroyo',
    crop: 'Flora nativa de ribera',
    x: 9,
    z: 4,
    status: 'viable',
    moisture: 82,
    targetMoisture: 72,
    pest: 'ninguna',
    pestSeverity: 0,
    soilHealth: 90,
    scanned: false,
    treatedCount: 0,
    isRefuge: true,
  },
  {
    id: 'P-07',
    name: 'Lote Agrícola Sur',
    crop: 'Maíz y calabaza',
    x: -13,
    z: 10,
    status: 'quebradizo',
    moisture: 18,
    targetMoisture: 58,
    pest: 'arana_roja',
    pestSeverity: 85,
    soilHealth: 24,
    scanned: false,
    treatedCount: 0,
  },
  {
    id: 'P-08',
    name: 'Terraza Erosionada Sur',
    crop: 'Suelo en recuperación',
    x: 2,
    z: 12,
    status: 'quebradizo',
    moisture: 16,
    targetMoisture: 60,
    pest: 'acaros',
    pestSeverity: 75,
    soilHealth: 22,
    scanned: false,
    treatedCount: 0,
  },
];

export const FIELD_STATIONS: FieldStation[] = [
  {
    id: 'ST-BIOLAB',
    kind: 'biolab',
    name: 'Mesa de Bio-Preparados Orgánicos',
    actionHint: '[E] o Clic · Preparar mezcla ecológica sin químicos',
    x: -9.5,
    z: -3.2,
    accentColor: 0x10b981,
  },
  {
    id: 'ST-MICROBIT',
    kind: 'microbit',
    name: 'Consola de Calibración Micro:bit v2',
    actionHint: '[E] o Clic · Calibrar sensores y botones A / B',
    x: 4.2,
    z: -10.5,
    accentColor: 0xf59e0b,
  },
  {
    id: 'ST-PUMP',
    kind: 'pump',
    name: 'Estación de Bombeo y Riego Exacto',
    actionHint: '[E] o Clic · Recargar tanque dosificador (mL), plántulas y sondas',
    x: 10.2,
    z: -1.5,
    accentColor: 0x0ea5e9,
  },
];

export const INITIAL_OWNED_TOOLS: ToolMode[] = [
  'escaner',
  'riego',
  'azadon',
  'muestra',
];

export interface GardenToolMeta {
  id: ToolMode;
  hotkey: number;
  name: string;
  category: 'diagnostico' | 'riego_suelo' | 'plagas' | 'cultivo';
  description: string;
  pestUtility: string;
  unlockLocationHint: string;
  pickupId?: string;
  pickupX?: number;
  pickupZ?: number;
}

export const GARDEN_TOOL_META: GardenToolMeta[] = [
  {
    id: 'escaner',
    hotkey: 1,
    name: 'Escáner Micro:bit v2',
    category: 'diagnostico',
    description:
      'Lee humedad, salud del suelo y presencia de plagas en cada cama de cultivo sin consumir cargas.',
    pestUtility: 'Identifica babosas, araña roja o ácaros para elegir la fórmula exacta.',
    unlockLocationHint: 'Equipado en tu cinturón inicial',
  },
  {
    id: 'riego',
    hotkey: 2,
    name: 'Dosificador de Riego Exacto (mL)',
    category: 'riego_suelo',
    description:
      'Aplica exactamente los mililitros que faltan según el sensor de la parcela, evitando desperdiciar agua.',
    pestUtility: 'Reduce el estrés hídrico que favorece brotes de araña roja y ácaros.',
    unlockLocationHint: 'Equipado · Recarga en Estación Bombeo o bidones',
  },
  {
    id: 'biocontrol',
    hotkey: 3,
    name: 'Atomizador Bio-Control Orgánico',
    category: 'plagas',
    description:
      'Pulveriza preparados botánicos sin químicos sobre camas infestadas. Usa las fórmulas equipadas en tu inventario.',
    pestUtility: 'Herramienta principal para erradicar babosas, araña roja y ácaros.',
    unlockLocationHint: 'Recógelo junto a la Mesa Orgánica (-8.2, -2.2) o prepáralo en la Mesa',
    pickupId: 'PK-BIOCONTROL',
    pickupX: -8.2,
    pickupZ: -2.2,
  },
  {
    id: 'sembrar',
    hotkey: 4,
    name: 'Canasta de Plántulas Nativas',
    category: 'cultivo',
    description:
      'Planta flores polinizadoras y aromáticas en sectores previamente roturados con el azadón.',
    pestUtility: 'Atrae insectos benéficos que frenan plagas de forma natural.',
    unlockLocationHint: 'Recógela en el borde sur de semilleros (-3.2, 4.2) o compra en Agroveterinaria',
    pickupId: 'PK-SEMBRAR',
    pickupX: -3.2,
    pickupZ: 4.2,
  },
  {
    id: 'azadon',
    hotkey: 5,
    name: 'Azadón de Suelo Vivo',
    category: 'riego_suelo',
    description:
      'Rompe costras de arcilla quebradiza en las parcelas del sur (T-01 a T-12) y airea la tierra compactada.',
    pestUtility: 'Expone huevos de babosas y prepara el sustrato para bio-insumos.',
    unlockLocationHint: 'Equipado en tu cinturón inicial',
  },
  {
    id: 'compost',
    hotkey: 6,
    name: 'Pala y Saco de Compost Maduro',
    category: 'riego_suelo',
    description:
      'Aporta humus rico en microorganismos que revitaliza el suelo y duplica la floración.',
    pestUtility: 'Fortalece las defensas naturales de la planta tras sufrir una plaga.',
    unlockLocationHint: 'Recógelo en el camino este de la huerta (3.6, -3.2) o en Agroveterinaria',
    pickupId: 'PK-COMPOST',
    pickupX: 3.6,
    pickupZ: -3.2,
  },
  {
    id: 'sonda',
    hotkey: 7,
    name: 'Sonda P0 con Acolchado Antievaporación',
    category: 'diagnostico',
    description:
      'Instala sensores continuos en las camas de cultivo y cobertura vegetal que frena la evaporación.',
    pestUtility: 'Estabiliza la humedad en la raíz para evitar debilitamiento del cultivo.',
    unlockLocationHint: 'Recógela junto a la Consola Micro:bit (2.2, -9.8) o en TechShop',
    pickupId: 'PK-SONDA',
    pickupX: 2.2,
    pickupZ: -9.8,
  },
  {
    id: 'muestra',
    hotkey: 8,
    name: 'Tubo de Muestras Botánicas',
    category: 'diagnostico',
    description:
      'Recolecta tejido foliar para registrar diagnósticos en la Bitácora y vender en Agroveterinaria.',
    pestUtility: 'Documenta la severidad de plagas antes y después del bio-control.',
    unlockLocationHint: 'Equipado en tu cinturón inicial',
  },
];

export interface AntiPestItemSpec {
  id: PestItemId;
  name: string;
  shortName: string;
  targetPest: PestKind;
  targetPestLabel: string;
  recipeSummary: string;
  potencyLabel: string;
  colorHex: string;
  accentHex: number;
  pickupHint: string;
  defaultPickupX: number;
  defaultPickupZ: number;
}

export const ANTI_PEST_ITEMS: AntiPestItemSpec[] = [
  {
    id: 'general_bio',
    name: 'Caldo Botánico Multiuso',
    shortName: 'Caldo Multiuso',
    targetPest: 'ninguna',
    targetPestLabel: 'Todas las plagas (estándar)',
    recipeSummary: 'Extracto vegetal equilibrado de amplio espectro (-65 severidad).',
    potencyLabel: '-65 severidad general',
    colorHex: '#10b981',
    accentHex: 0x10b981,
    pickupHint: 'Mesa Orgánica / Agroveterinaria',
    defaultPickupX: -8.2,
    defaultPickupZ: -2.2,
  },
  {
    id: 'trampa_babosas',
    name: 'Anillo de Ceniza Vegetal & Café',
    shortName: 'Ceniza & Café',
    targetPest: 'babosas',
    targetPestLabel: 'Babosas (P-01, P-05)',
    recipeSummary:
      'Barrera seca deshidratante y repelente natural que detiene babosas nocturnas sin dañar lombrices.',
    potencyLabel: 'Erradicación 100 % vs Babosas (+$8.000 bono)',
    colorHex: '#f59e0b',
    accentHex: 0xf59e0b,
    pickupHint: 'Junto a P-01 (-5.2, -8.2) y P-05 (2.4, 0.2)',
    defaultPickupX: -5.2,
    defaultPickupZ: -8.2,
  },
  {
    id: 'macerado_ajo',
    name: 'Macerado de Ajo & Jabón Potásico',
    shortName: 'Ajo & Potásico',
    targetPest: 'arana_roja',
    targetPestLabel: 'Araña roja (P-02, P-07)',
    recipeSummary:
      'Emulsión azufrada biodegradable que rompe la telaraña fina de la araña roja sin afectar abejas.',
    potencyLabel: 'Erradicación 100 % vs Araña roja (+$8.000 bono)',
    colorHex: '#ef4444',
    accentHex: 0xef4444,
    pickupHint: 'Junto a P-02 (2.2, -8.0) y P-07 (-10.8, 11.2)',
    defaultPickupX: 2.2,
    defaultPickupZ: -8.0,
  },
  {
    id: 'ortiga_neem',
    name: 'Infusión de Ortiga & Extracto de Neem',
    shortName: 'Ortiga & Neem',
    targetPest: 'acaros',
    targetPestLabel: 'Ácaros (P-04, P-08)',
    recipeSummary:
      'Bio-estimulante foliar y extracto de neem que frena la reproducción de ácaros en brotes tiernos.',
    potencyLabel: 'Erradicación 100 % vs Ácaros (+$8.000 bono)',
    colorHex: '#8b5cf6',
    accentHex: 0x8b5cf6,
    pickupHint: 'Junto a P-04 (-5.0, -0.2) y P-08 (4.2, 11.4)',
    defaultPickupX: -5.0,
    defaultPickupZ: -0.2,
  },
];

export interface WorldPickupSpec {
  id: string;
  name: string;
  subtitle: string;
  kind: 'tool' | 'pest_item' | 'supply';
  unlockTool?: ToolMode;
  pestItemId?: PestItemId;
  supplyKind?: 'water' | 'seeds' | 'compost' | 'probes';
  amount: number;
  x: number;
  z: number;
  accentColor: number;
}

export const WORLD_PICKUPS: WorldPickupSpec[] = [
  {
    id: 'PK-BIOCONTROL',
    name: 'Atomizador Bio-Control [3]',
    subtitle: 'Desbloquea herramienta [3] + 3 dosis Caldo Multiuso',
    kind: 'tool',
    unlockTool: 'biocontrol',
    pestItemId: 'general_bio',
    amount: 3,
    x: -8.2,
    z: -2.2,
    accentColor: 0x10b981,
  },
  {
    id: 'PK-SEMBRAR',
    name: 'Canasta de Plántulas [4]',
    subtitle: 'Desbloquea herramienta [4] Sembrar + 4 plántulas nativas',
    kind: 'tool',
    unlockTool: 'sembrar',
    supplyKind: 'seeds',
    amount: 4,
    x: -3.2,
    z: 4.2,
    accentColor: 0x84cc16,
  },
  {
    id: 'PK-COMPOST',
    name: 'Saco de Compost Maduro [6]',
    subtitle: 'Desbloquea herramienta [6] Compost + 3 cargas orgánicas',
    kind: 'tool',
    unlockTool: 'compost',
    supplyKind: 'compost',
    amount: 3,
    x: 3.6,
    z: -3.2,
    accentColor: 0xd97706,
  },
  {
    id: 'PK-SONDA',
    name: 'Estuche Sondas P0 [7]',
    subtitle: 'Desbloquea herramienta [7] Sonda P0 + 3 sondas antievaporación',
    kind: 'tool',
    unlockTool: 'sonda',
    supplyKind: 'probes',
    amount: 3,
    x: 2.2,
    z: -9.8,
    accentColor: 0x06b6d4,
  },
  {
    id: 'PK-TRAMPA-BABOSAS',
    name: 'Anillo Ceniza & Café (×3)',
    subtitle: 'Fórmula anti-plaga óptima contra Babosas (P-01 / P-05)',
    kind: 'pest_item',
    pestItemId: 'trampa_babosas',
    amount: 3,
    x: -5.2,
    z: -8.2,
    accentColor: 0xf59e0b,
  },
  {
    id: 'PK-TRAMPA-SUR',
    name: 'Reserva Ceniza & Café (×2)',
    subtitle: 'Dosis extra anti-babosas junto a parcela P-05',
    kind: 'pest_item',
    pestItemId: 'trampa_babosas',
    amount: 2,
    x: 2.4,
    z: 0.2,
    accentColor: 0xf59e0b,
  },
  {
    id: 'PK-MACERADO-AJO',
    name: 'Macerado de Ajo & Potásico (×3)',
    subtitle: 'Fórmula anti-plaga óptima contra Araña roja (P-02 / P-07)',
    kind: 'pest_item',
    pestItemId: 'macerado_ajo',
    amount: 3,
    x: 2.2,
    z: -8.0,
    accentColor: 0xef4444,
  },
  {
    id: 'PK-AJO-SUR',
    name: 'Reserva Ajo & Potásico (×2)',
    subtitle: 'Dosis extra contra Araña roja en Lote Agrícola Sur',
    kind: 'pest_item',
    pestItemId: 'macerado_ajo',
    amount: 2,
    x: -10.8,
    z: 11.2,
    accentColor: 0xef4444,
  },
  {
    id: 'PK-ORTIGA-NEEM',
    name: 'Infusión Ortiga & Neem (×3)',
    subtitle: 'Fórmula anti-plaga óptima contra Ácaros (P-04 / P-08)',
    kind: 'pest_item',
    pestItemId: 'ortiga_neem',
    amount: 3,
    x: -5.0,
    z: -0.2,
    accentColor: 0x8b5cf6,
  },
  {
    id: 'PK-NEEM-SUR',
    name: 'Reserva Ortiga & Neem (×2)',
    subtitle: 'Dosis extra contra Ácaros junto a Terraza Sur',
    kind: 'pest_item',
    pestItemId: 'ortiga_neem',
    amount: 2,
    x: 4.2,
    z: 11.4,
    accentColor: 0x8b5cf6,
  },
  {
    id: 'PK-BIDON-AGUA',
    name: 'Bidón de Agua Filtrada (×4)',
    subtitle: 'Recarga +4 dosis de Riego Exacto en mililitros',
    kind: 'supply',
    supplyKind: 'water',
    amount: 4,
    x: 8.2,
    z: -2.4,
    accentColor: 0x0ea5e9,
  },
];

export const INITIAL_MISSIONS: MissionStep[] = [
  {
    id: 'scan_pests',
    phase: 1,
    phaseTitle: 'Fase 1 · Diagnóstico inicial',
    title: 'Escanea 4 parcelas con el Escáner Micro:bit',
    description: 'Acércate a las camas de cultivo y lee humedad, salud del suelo y plagas.',
    progress: 0,
    target: 4,
    completed: false,
    rewardCop: 45000,
    recommendedTool: 'escaner',
    targetLabel: 'Parcela P-01',
    targetX: -7,
    targetZ: -6,
  },
  {
    id: 'calibrate_microbit',
    phase: 1,
    phaseTitle: 'Fase 1 · Diagnóstico inicial',
    title: 'Calibra la Consola Micro:bit v2',
    description: 'Visita la estación norte y verifica los botones A/B y el umbral de riego.',
    progress: 0,
    target: 1,
    completed: false,
    rewardCop: 40000,
    recommendedTool: 'escaner',
    targetLabel: 'Consola Micro:bit',
    targetX: 4.2,
    targetZ: -10.5,
  },
  {
    id: 'collect_samples',
    phase: 1,
    phaseTitle: 'Fase 1 · Diagnóstico inicial',
    title: 'Recolecta 3 muestras botánicas',
    description: 'Toma muestras foliares en 3 parcelas distintas para archivarlas en la Bitácora.',
    progress: 0,
    target: 3,
    completed: false,
    rewardCop: 50000,
    recommendedTool: 'muestra',
    targetLabel: 'Parcela P-02',
    targetX: 0,
    targetZ: -6,
  },
  {
    id: 'craft_biocontrol',
    phase: 2,
    phaseTitle: 'Fase 2 · Bio-control y suelo',
    title: 'Prepara mezcla en la Mesa Orgánica',
    description: 'Elabora bio-control ecológico sin pesticidas sintéticos ni químicos dañinos.',
    progress: 0,
    target: 1,
    completed: false,
    rewardCop: 45000,
    recommendedTool: 'biocontrol',
    targetLabel: 'Mesa Orgánica',
    targetX: -9.5,
    targetZ: -3.2,
  },
  {
    id: 'treat_pests',
    phase: 2,
    phaseTitle: 'Fase 2 · Bio-control y suelo',
    title: 'Aplica Bio-Control en 3 parcelas con plagas',
    description: 'Combate babosas, araña roja y ácaros sin afectar lombrices ni polinizadores.',
    progress: 0,
    target: 3,
    completed: false,
    rewardCop: 60000,
    recommendedTool: 'biocontrol',
    targetLabel: 'Parcela P-04',
    targetX: -7,
    targetZ: 2,
  },
  {
    id: 'apply_compost',
    phase: 2,
    phaseTitle: 'Fase 2 · Bio-control y suelo',
    title: 'Nutre 3 parcelas con Compost orgánico',
    description: 'Devuelve materia orgánica y estructura viva a los suelos debilitados.',
    progress: 0,
    target: 3,
    completed: false,
    rewardCop: 55000,
    recommendedTool: 'compost',
    targetLabel: 'Parcela P-05',
    targetX: 0,
    targetZ: 2,
  },
  {
    id: 'irrigate_three',
    phase: 3,
    phaseTitle: 'Fase 3 · Gestión hídrica y ciudad',
    title: 'Aplica Riego Exacto (mL) en 4 parcelas',
    description: 'Dosifica los mililitros justos evitando desperdiciar agua dulce del arroyo.',
    progress: 0,
    target: 4,
    completed: false,
    rewardCop: 60000,
    recommendedTool: 'riego',
    targetLabel: 'Estación Bombeo',
    targetX: 10.2,
    targetZ: -1.5,
  },
  {
    id: 'install_probes',
    phase: 3,
    phaseTitle: 'Fase 3 · Gestión hídrica y ciudad',
    title: 'Instala 3 Sondas P0 con acolchado',
    description: 'Coloca sondas de monitoreo continuo y reduce un 55 % la evaporación.',
    progress: 0,
    target: 3,
    completed: false,
    rewardCop: 65000,
    recommendedTool: 'sonda',
    targetLabel: 'Parcela P-02',
    targetX: 0,
    targetZ: -6,
  },
  {
    id: 'make_friends',
    phase: 3,
    phaseTitle: 'Fase 3 · Gestión hídrica y ciudad',
    title: 'Haz 4 amigos en la ciudad',
    description: 'Visita comercios, Plaza Mayor y Almacén hasta alcanzar 30+ pts de amistad con 4 personas.',
    progress: 0,
    target: 4,
    completed: false,
    rewardCop: 75000,
    targetLabel: 'Plaza Mayor',
    targetX: -1.5,
    targetZ: 34.4,
  },
  {
    id: 'till_brittle',
    phase: 4,
    phaseTitle: 'Fase 4 · Ciudad sostenible',
    title: 'Rompe 4 suelos quebradizos con el Azadón',
    description: 'Camina al sector sur agrietado (T-01 a T-12) y fractura la costra seca.',
    progress: 0,
    target: 4,
    completed: false,
    rewardCop: 50000,
    recommendedTool: 'azadon',
    targetLabel: 'Zona quebradiza Sur',
    targetX: -5.2,
    targetZ: 6.2,
  },
  {
    id: 'plant_patches',
    phase: 4,
    phaseTitle: 'Fase 4 · Ciudad sostenible',
    title: 'Siembra 4 nuevos brotes en tierra arada',
    description: 'Revegeta los suelos trabajados con tu Azadón usando plántulas vivas.',
    progress: 0,
    target: 4,
    completed: false,
    rewardCop: 60000,
    recommendedTool: 'sembrar',
    targetLabel: 'Zona de siembra Sur',
    targetX: -5.2,
    targetZ: 6.2,
  },
  {
    id: 'buy_house_goal',
    phase: 4,
    phaseTitle: 'Fase 4 · Ciudad sostenible',
    title: 'Compra tu departamento o casa en Vivienda Verde',
    description: 'Ahorra trabajando y adquiere un apartamento o vivienda propia.',
    progress: 0,
    target: 1,
    completed: false,
    rewardCop: 100000,
    targetLabel: 'Inmobiliaria Este',
    targetX: 37.5,
    targetZ: -6.8,
  },
  {
    id: 'buy_car_goal',
    phase: 4,
    phaseTitle: 'Fase 4 · Ciudad sostenible',
    title: 'Compra tu vehículo en Motores del Valle',
    description: 'Visita el concesionario del sureste para comprar y conducir tu propio vehículo.',
    progress: 0,
    target: 1,
    completed: false,
    rewardCop: 90000,
    targetLabel: 'Concesionario SE',
    targetX: 39.0,
    targetZ: 33.8,
  },
  {
    id: 'save_valley',
    phase: 4,
    phaseTitle: 'Fase 4 · Ciudad sostenible',
    title: 'Estabiliza 6 parcelas en estado viable',
    description: 'Garantiza el bienestar ecológico de toda la huerta urbana.',
    progress: 2,
    target: 6,
    completed: false,
    rewardCop: 120000,
  },
];

// ============================================================================
// WATER VOLUMES & GIANT CITY BEACH (PLAYA BAHÍA ESMERALDA)
// ============================================================================

export interface WaterVolume {
  id: string;
  label: string;
  kind: 'pool' | 'ocean';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  surfaceY: number;
  floorY: number;
  hasWaves: boolean;
}

export const BEACH_BOUNDS = {
  name: 'Playa Bahía Esmeralda',
  subtitle: 'Costa gigante con olas, buceo entre peces, carpas VIP y mini-submarino',
  minX: -138,
  maxX: 138,
  boardwalkZ: 151,
  sandStartZ: 153,
  shoreZ: 178,
  maxSeaZ: 242,
};

export const WATER_VOLUMES: WaterVolume[] = [
  {
    id: 'POOL-WAVEPOOL',
    label: 'Piscina de Olas Bahía del Sol',
    kind: 'pool',
    minX: 165.8,
    maxX: 184.2,
    minZ: 121.0,
    maxZ: 131.0,
    surfaceY: 0.04,
    floorY: -3.2,
    hasWaves: true,
  },
  {
    id: 'POOL-OLYMPIC',
    label: 'Piscina Olímpica 25m',
    kind: 'pool',
    minX: 163.8,
    maxX: 186.2,
    minZ: 136.4,
    maxZ: 147.6,
    surfaceY: 0.04,
    floorY: -3.4,
    hasWaves: false,
  },
  {
    id: 'POOL-LAZYRIVER',
    label: 'Laguna & Río Lento',
    kind: 'pool',
    minX: 154.5,
    maxX: 167.5,
    minZ: 148.5,
    maxZ: 161.5,
    surfaceY: 0.04,
    floorY: -2.4,
    hasWaves: false,
  },
  {
    id: 'OCEAN-BAY',
    label: 'Mar · Playa Bahía Esmeralda',
    kind: 'ocean',
    minX: -138,
    maxX: 138,
    minZ: 177.2,
    maxZ: 242,
    surfaceY: 0.0,
    floorY: -11.5,
    hasWaves: true,
  },
];

export interface BeachStationSpec {
  id: string;
  kind: 'beach_tents' | 'beach_diving' | 'beach_submarine';
  name: string;
  subtitle: string;
  x: number;
  z: number;
  rotY: number;
  accentHex: string;
}

export const BEACH_STATIONS: BeachStationSpec[] = [
  {
    id: 'BEACH-TENTS',
    kind: 'beach_tents',
    name: 'Kiosco Carpas VIP & Cocos del Sol',
    subtitle: 'Alquila carpa playera, asoleadoras, cocos y ceviche fresco',
    x: -24.0,
    z: 156.5,
    rotY: 0,
    accentHex: '#f59e0b',
  },
  {
    id: 'BEACH-DIVING',
    kind: 'beach_diving',
    name: 'Tienda de Buceo & Submarinos Coral Azul',
    subtitle: 'Compra Gafas de Buceo, Aletas, Tanque O2 y Pase Mini-Submarino',
    x: 24.0,
    z: 156.5,
    rotY: 0,
    accentHex: '#0284c7',
  },
  {
    id: 'BEACH-SUBMARINE',
    kind: 'beach_submarine',
    name: 'Muelle Mini-Submarino Amarillo',
    subtitle: 'Embárcate y explora el fondo marino hasta -11 m de profundidad',
    x: 0.0,
    z: 185.0,
    rotY: 0,
    accentHex: '#eab308',
  },
];

export interface BeachShopItem {
  id: string;
  vendor: 'tents' | 'diving';
  name: string;
  description: string;
  price: number;
  badge: string;
}

export const BEACH_SHOP_ITEMS: BeachShopItem[] = [
  {
    id: 'beach_tent_vip',
    vendor: 'tents',
    name: 'Alquiler Carpa Playera VIP + Asoleadoras',
    description: 'Despliega carpa privada con sombra, camastros y reanima +40 % de energía.',
    price: 18000,
    badge: 'Carpa VIP Activa',
  },
  {
    id: 'beach_coco',
    vendor: 'tents',
    name: 'Coco Frío & Piña Colada Natural',
    description: 'Bebida refrescante frente al mar (+45 % energía).',
    price: 8500,
    badge: '+45 % Energía',
  },
  {
    id: 'beach_ceviche',
    vendor: 'tents',
    name: 'Ceviche Costero & Arroz con Coco',
    description: 'Almuerzo playero completo (+90 % energía y +2 raciones para despensa).',
    price: 19500,
    badge: '+90 % Energía · +2 Raciones',
  },
  {
    id: 'dive_goggles',
    vendor: 'diving',
    name: 'Gafas de Buceo Panorámicas Cristal',
    description: 'Claridad total bajo el agua para mirar peces, corales y +40 % duración de aire.',
    price: 24000,
    badge: 'Visión Clara Submarina',
  },
  {
    id: 'dive_fins',
    vendor: 'diving',
    name: 'Aletas Hidrodinámicas Pro',
    description: 'Nada y bucea un 55 % más rápido en piscinas y océano.',
    price: 28000,
    badge: '+55 % Velocidad Nado',
  },
  {
    id: 'dive_tank',
    vendor: 'diving',
    name: 'Tanque de Oxígeno O2 Compacto',
    description: 'Triplica tu reserva de oxígeno bajo el mar para bucear hasta el fondo.',
    price: 45000,
    badge: '3x Oxígeno Buceo',
  },
  {
    id: 'sub_pass',
    vendor: 'diving',
    name: 'Licencia & Llave Mini-Submarino Amarillo',
    description: 'Desbloquea conducción ilimitada del Mini-Submarino Amarillo desde el muelle.',
    price: 38000,
    badge: 'Piloto Submarino',
  },
];

// ============================================================================
// GRAN BOUTIQUE AURA URBANA · 80 PRENDAS DE ROPA, JEANS, CALZADO Y ACCESORIOS
// ============================================================================

export type ClothingCategory = 'jeans' | 'tops' | 'shoes' | 'accessories';
export type AccessorySubSlot = 'glasses' | 'hat' | 'watch' | 'bag';

export interface ClothingItem {
  id: string;
  name: string;
  category: ClothingCategory;
  subSlot?: AccessorySubSlot;
  colorHex: string;
  colorNum: number;
  secondaryHex?: string;
  secondaryNum?: number;
  styleTag: string;
  price: number;
}

export interface OutfitState {
  topId: string;
  jeansId: string;
  shoesId: string;
  glassesId: string | null;
  hatId: string | null;
  watchId: string | null;
  bagId: string | null;
}

export const CLOTHING_CATALOG: ClothingItem[] = [
  // --- 20 JEANS Y PANTALONES ---
  {id: 'jn-01', name: 'Jean Skinny Azul Clásico', category: 'jeans', colorHex: '#1d4ed8', colorNum: 0x1d4ed8, styleTag: 'Clásico', price: 24000},
  {id: 'jn-02', name: 'Denim Rasgado Urbano', category: 'jeans', colorHex: '#3b82f6', colorNum: 0x3b82f6, styleTag: 'Streetwear', price: 28000},
  {id: 'jn-03', name: 'Pantalón Cargo Oliva Táctico', category: 'jeans', colorHex: '#4d7c0f', colorNum: 0x4d7c0f, styleTag: 'Urbano', price: 32000},
  {id: 'jn-04', name: 'Mom Jean Vintage Celeste', category: 'jeans', colorHex: '#60a5fa', colorNum: 0x60a5fa, styleTag: 'Retro', price: 29000},
  {id: 'jn-05', name: 'Chino Slim Arena', category: 'jeans', colorHex: '#d6b88d', colorNum: 0xd6b88d, styleTag: 'Casual', price: 26000},
  {id: 'jn-06', name: 'Jogger Deportivo Carbón', category: 'jeans', colorHex: '#1e293b', colorNum: 0x1e293b, styleTag: 'Deportivo', price: 25000},
  {id: 'jn-07', name: 'Jean Blanco Marfil', category: 'jeans', colorHex: '#f1f5f9', colorNum: 0xf1f5f9, styleTag: 'Elegante', price: 31000},
  {id: 'jn-08', name: 'Pantalón Lino Costero', category: 'jeans', colorHex: '#e7dcc8', colorNum: 0xe7dcc8, styleTag: 'Playa', price: 27000},
  {id: 'jn-09', name: 'Baggy Skate Índigo', category: 'jeans', colorHex: '#1e3a8a', colorNum: 0x1e3a8a, styleTag: 'Skate', price: 33000},
  {id: 'jn-10', name: 'Sastre Negro Ejecutiva', category: 'jeans', colorHex: '#0f172a', colorNum: 0x0f172a, styleTag: 'Formal', price: 38000},
  {id: 'jn-11', name: 'Denim Lavado Ácido', category: 'jeans', colorHex: '#93c5fd', colorNum: 0x93c5fd, styleTag: 'Retro 90s', price: 30000},
  {id: 'jn-12', name: 'Short Playero Turquesa', category: 'jeans', colorHex: '#06b6d4', colorNum: 0x06b6d4, styleTag: 'Verano', price: 19000},
  {id: 'jn-13', name: 'Pantalón Terciopelo Vino', category: 'jeans', colorHex: '#881337', colorNum: 0x881337, styleTag: 'Gala', price: 36000},
  {id: 'jn-14', name: 'Bermuda Surf Coral', category: 'jeans', colorHex: '#fb7185', colorNum: 0xfb7185, styleTag: 'Playa', price: 21000},
  {id: 'jn-15', name: 'Jean Acampanado Retro 70s', category: 'jeans', colorHex: '#2563eb', colorNum: 0x2563eb, styleTag: 'Vintage', price: 34000},
  {id: 'jn-16', name: 'Jogger Runner Neón Lima', category: 'jeans', colorHex: '#334155', colorNum: 0x334155, secondaryHex: '#84cc16', secondaryNum: 0x84cc16, styleTag: 'Fitness', price: 29000},
  {id: 'jn-17', name: 'Pantalón Pana Mostaza', category: 'jeans', colorHex: '#b45309', colorNum: 0xb45309, styleTag: 'Otoño', price: 31000},
  {id: 'jn-18', name: 'Jean Recto Gris Grafito', category: 'jeans', colorHex: '#475569', colorNum: 0x475569, styleTag: 'Moderno', price: 27000},
  {id: 'jn-19', name: 'Cargo Aventura Caqui', category: 'jeans', colorHex: '#a18864', colorNum: 0xa18864, styleTag: 'Explorador', price: 33000},
  {id: 'jn-20', name: 'Short Denim Verano', category: 'jeans', colorHex: '#38bdf8', colorNum: 0x38bdf8, styleTag: 'Verano', price: 22000},

  // --- 20 CAMISAS, CHAQUETAS Y BUSOS ---
  {id: 'tp-01', name: 'Camiseta Blanca Esencial', category: 'tops', colorHex: '#f8fafc', colorNum: 0xf8fafc, styleTag: 'Básico', price: 16000},
  {id: 'tp-02', name: 'Chaqueta Jean Clásica', category: 'tops', colorHex: '#1d4ed8', colorNum: 0x1d4ed8, secondaryHex: '#e2e8f0', secondaryNum: 0xe2e8f0, styleTag: 'Denim', price: 44000},
  {id: 'tp-03', name: 'Hoodie Esmeralda Eco', category: 'tops', colorHex: '#059669', colorNum: 0x059669, styleTag: 'Casual', price: 35000},
  {id: 'tp-04', name: 'Blazer Urbano Negro', category: 'tops', colorHex: '#0f172a', colorNum: 0x0f172a, secondaryHex: '#f8fafc', secondaryNum: 0xf8fafc, styleTag: 'Formal', price: 54000},
  {id: 'tp-05', name: 'Guayabera Lino Costera', category: 'tops', colorHex: '#fef3c7', colorNum: 0xfef3c7, styleTag: 'Fresco', price: 32000},
  {id: 'tp-06', name: 'Chaqueta Biker Negra', category: 'tops', colorHex: '#18181b', colorNum: 0x18181b, secondaryHex: '#cbd5e1', secondaryNum: 0xcbd5e1, styleTag: 'Rock', price: 58000},
  {id: 'tp-07', name: 'Suéter Tejido Crema', category: 'tops', colorHex: '#f5ebd6', colorNum: 0xf5ebd6, styleTag: 'Suave', price: 31000},
  {id: 'tp-08', name: 'Polo Azul Marino', category: 'tops', colorHex: '#1e3a8a', colorNum: 0x1e3a8a, styleTag: 'Sport', price: 24000},
  {id: 'tp-09', name: 'Camisa Hawaiana Palmeras', category: 'tops', colorHex: '#0d9488', colorNum: 0x0d9488, secondaryHex: '#facc15', secondaryNum: 0xfacc15, styleTag: 'Playa', price: 29000},
  {id: 'tp-10', name: 'Cortavientos Deportivo Cian', category: 'tops', colorHex: '#0284c7', colorNum: 0x0284c7, secondaryHex: '#facc15', secondaryNum: 0xfacc15, styleTag: 'Running', price: 39000},
  {id: 'tp-11', name: 'Chaleco Acolchado Oliva', category: 'tops', colorHex: '#3f6212', colorNum: 0x3f6212, secondaryHex: '#f8fafc', secondaryNum: 0xf8fafc, styleTag: 'Campo', price: 36000},
  {id: 'tp-12', name: 'Top Deportivo Coral', category: 'tops', colorHex: '#f43f5e', colorNum: 0xf43f5e, styleTag: 'Fitness', price: 21000},
  {id: 'tp-13', name: 'Sudadera Oversize Gris', category: 'tops', colorHex: '#64748b', colorNum: 0x64748b, styleTag: 'Urbano', price: 33000},
  {id: 'tp-14', name: 'Camisa Cuadros Roja', category: 'tops', colorHex: '#b91c1c', colorNum: 0xb91c1c, secondaryHex: '#1e293b', secondaryNum: 0x1e293b, styleTag: 'Leñador', price: 28000},
  {id: 'tp-15', name: 'Chaqueta Varsity Roja', category: 'tops', colorHex: '#dc2626', colorNum: 0xdc2626, secondaryHex: '#fef3c7', secondaryNum: 0xfef3c7, styleTag: 'Colegial', price: 49000},
  {id: 'tp-16', name: 'Camiseta Rayas Náuticas', category: 'tops', colorHex: '#0369a1', colorNum: 0x0369a1, secondaryHex: '#ffffff', secondaryNum: 0xffffff, styleTag: 'Marinero', price: 23000},
  {id: 'tp-17', name: 'Gabardina Beige Urbana', category: 'tops', colorHex: '#c8a97e', colorNum: 0xc8a97e, styleTag: 'Lujo', price: 62000},
  {id: 'tp-18', name: 'Chaleco Denim Street', category: 'tops', colorHex: '#2563eb', colorNum: 0x2563eb, styleTag: 'Streetwear', price: 30000},
  {id: 'tp-19', name: 'Buso Capucha Lavanda', category: 'tops', colorHex: '#a855f7', colorNum: 0xa855f7, styleTag: 'Pastel', price: 34000},
  {id: 'tp-20', name: 'Camisa Seda Champagne', category: 'tops', colorHex: '#fde68a', colorNum: 0xfde68a, styleTag: 'Noche', price: 42000},

  // --- 14 CALZADO ---
  {id: 'sh-01', name: 'Tenis Blancos Urbanos', category: 'shoes', colorHex: '#f8fafc', colorNum: 0xf8fafc, styleTag: 'Clásico', price: 26000},
  {id: 'sh-02', name: 'Botas Montaña Cuero', category: 'shoes', colorHex: '#78350f', colorNum: 0x78350f, styleTag: 'Campo', price: 38000},
  {id: 'sh-03', name: 'Zapatillas Running Neón', category: 'shoes', colorHex: '#84cc16', colorNum: 0x84cc16, secondaryHex: '#0f172a', secondaryNum: 0x0f172a, styleTag: 'Sport', price: 35000},
  {id: 'sh-04', name: 'Mocasines Café Clásicos', category: 'shoes', colorHex: '#92400e', colorNum: 0x92400e, styleTag: 'Casual', price: 31000},
  {id: 'sh-05', name: 'Sandalias Playeras Brisa', category: 'shoes', colorHex: '#06b6d4', colorNum: 0x06b6d4, styleTag: 'Playa', price: 15000},
  {id: 'sh-06', name: 'Tenis High-Top Rojos', category: 'shoes', colorHex: '#e11d48', colorNum: 0xe11d48, secondaryHex: '#ffffff', secondaryNum: 0xffffff, styleTag: 'Basket', price: 37000},
  {id: 'sh-07', name: 'Botines Chelsea Negros', category: 'shoes', colorHex: '#18181b', colorNum: 0x18181b, styleTag: 'Elegante', price: 42000},
  {id: 'sh-08', name: 'Zuecos Tropicales Agua', category: 'shoes', colorHex: '#38bdf8', colorNum: 0x38bdf8, styleTag: 'Acuático', price: 18000},
  {id: 'sh-09', name: 'Alpargatas Lino Natural', category: 'shoes', colorHex: '#e5d3b3', colorNum: 0xe5d3b3, styleTag: 'Verano', price: 20000},
  {id: 'sh-10', name: 'Tenis Skate Negros', category: 'shoes', colorHex: '#0f172a', colorNum: 0x0f172a, secondaryHex: '#f8fafc', secondaryNum: 0xf8fafc, styleTag: 'Skate', price: 29000},
  {id: 'sh-11', name: 'Zapatos Oxford Charol', category: 'shoes', colorHex: '#27272a', colorNum: 0x27272a, styleTag: 'Formal', price: 44000},
  {id: 'sh-12', name: 'Sandalias Reef Deportivas', category: 'shoes', colorHex: '#0f766e', colorNum: 0x0f766e, styleTag: 'Playa', price: 22000},
  {id: 'sh-13', name: 'Botas Lluvia Amarillas', category: 'shoes', colorHex: '#eab308', colorNum: 0xeab308, styleTag: 'Impermeable', price: 30000},
  {id: 'sh-14', name: 'Tenis Retro Pastel', category: 'shoes', colorHex: '#f472b6', colorNum: 0xf472b6, secondaryHex: '#fef3c7', secondaryNum: 0xfef3c7, styleTag: 'Retro', price: 32000},

  // --- 26 ACCESORIOS (7 Gafas + 7 Gorras/Sombreros + 6 Relojes/Pulseras + 6 Bolsos/Bufandas) ---
  {id: 'ac-01', name: 'Gafas Aviador Doradas', category: 'accessories', subSlot: 'glasses', colorHex: '#eab308', colorNum: 0xeab308, styleTag: 'Gafas', price: 22000},
  {id: 'ac-02', name: 'Lentes Wayfarer Negros', category: 'accessories', subSlot: 'glasses', colorHex: '#0f172a', colorNum: 0x0f172a, styleTag: 'Gafas', price: 19000},
  {id: 'ac-03', name: 'Gafas Redondas Retro', category: 'accessories', subSlot: 'glasses', colorHex: '#78350f', colorNum: 0x78350f, styleTag: 'Gafas', price: 20000},
  {id: 'ac-04', name: 'Lentes Deportivos Espejo', category: 'accessories', subSlot: 'glasses', colorHex: '#06b6d4', colorNum: 0x06b6d4, styleTag: 'Gafas', price: 25000},
  {id: 'ac-05', name: 'Gafas Cat-Eye Rosas', category: 'accessories', subSlot: 'glasses', colorHex: '#ec4899', colorNum: 0xec4899, styleTag: 'Gafas', price: 21000},
  {id: 'ac-06', name: 'Lentes de Sol Carey', category: 'accessories', subSlot: 'glasses', colorHex: '#b45309', colorNum: 0xb45309, styleTag: 'Gafas', price: 23000},
  {id: 'ac-07', name: 'Visera Futurista Cian', category: 'accessories', subSlot: 'glasses', colorHex: '#38bdf8', colorNum: 0x38bdf8, styleTag: 'Gafas', price: 29000},

  {id: 'ac-08', name: 'Gorra Béisbol Roja', category: 'accessories', subSlot: 'hat', colorHex: '#dc2626', colorNum: 0xdc2626, styleTag: 'Gorra', price: 16000},
  {id: 'ac-09', name: 'Sombrero Panamá Paja', category: 'accessories', subSlot: 'hat', colorHex: '#f5e1a4', colorNum: 0xf5e1a4, secondaryHex: '#1e293b', secondaryNum: 0x1e293b, styleTag: 'Sombrero', price: 24000},
  {id: 'ac-10', name: 'Gorro Beanie Mostaza', category: 'accessories', subSlot: 'hat', colorHex: '#d97706', colorNum: 0xd97706, styleTag: 'Gorro', price: 15000},
  {id: 'ac-11', name: 'Visera Tenis Blanca', category: 'accessories', subSlot: 'hat', colorHex: '#f8fafc', colorNum: 0xf8fafc, styleTag: 'Sport', price: 14000},
  {id: 'ac-12', name: 'Sombrero Explorador Safari', category: 'accessories', subSlot: 'hat', colorHex: '#a38b65', colorNum: 0xa38b65, styleTag: 'Safari', price: 22000},
  {id: 'ac-13', name: 'Boina Urbana Gris', category: 'accessories', subSlot: 'hat', colorHex: '#475569', colorNum: 0x475569, styleTag: 'Boina', price: 20000},
  {id: 'ac-14', name: 'Gorra Trucker Azul', category: 'accessories', subSlot: 'hat', colorHex: '#0284c7', colorNum: 0x0284c7, secondaryHex: '#ffffff', secondaryNum: 0xffffff, styleTag: 'Gorra', price: 17000},

  {id: 'ac-15', name: 'Reloj Cronógrafo Acero', category: 'accessories', subSlot: 'watch', colorHex: '#cbd5e1', colorNum: 0xcbd5e1, styleTag: 'Reloj', price: 36000},
  {id: 'ac-16', name: 'Smartwatch Solar Eco', category: 'accessories', subSlot: 'watch', colorHex: '#0f172a', colorNum: 0x0f172a, secondaryHex: '#10b981', secondaryNum: 0x10b981, styleTag: 'Reloj', price: 42000},
  {id: 'ac-17', name: 'Reloj Dorado Clásico', category: 'accessories', subSlot: 'watch', colorHex: '#facc15', colorNum: 0xfacc15, styleTag: 'Reloj', price: 48000},
  {id: 'ac-18', name: 'Pulsera Tejida Artesanal', category: 'accessories', subSlot: 'watch', colorHex: '#f97316', colorNum: 0xf97316, styleTag: 'Pulsera', price: 11000},
  {id: 'ac-19', name: 'Reloj Sumergible Azul', category: 'accessories', subSlot: 'watch', colorHex: '#0284c7', colorNum: 0x0284c7, styleTag: 'Buceo', price: 39000},
  {id: 'ac-20', name: 'Brazalete Cuero Trenzado', category: 'accessories', subSlot: 'watch', colorHex: '#78350f', colorNum: 0x78350f, styleTag: 'Pulsera', price: 14000},

  {id: 'ac-21', name: 'Morral Urbano Cuero', category: 'accessories', subSlot: 'bag', colorHex: '#92400e', colorNum: 0x92400e, styleTag: 'Morral', price: 44000},
  {id: 'ac-22', name: 'Riñonera Street Negra', category: 'accessories', subSlot: 'bag', colorHex: '#18181b', colorNum: 0x18181b, styleTag: 'Bolso', price: 23000},
  {id: 'ac-23', name: 'Bolso Tote Lona Verde', category: 'accessories', subSlot: 'bag', colorHex: '#15803d', colorNum: 0x15803d, styleTag: 'Tote', price: 21000},
  {id: 'ac-24', name: 'Mochila Trail Impermeable', category: 'accessories', subSlot: 'bag', colorHex: '#0284c7', colorNum: 0x0284c7, styleTag: 'Mochila', price: 46000},
  {id: 'ac-25', name: 'Bufanda Lana Camel', category: 'accessories', subSlot: 'bag', colorHex: '#d97706', colorNum: 0xd97706, styleTag: 'Bufanda', price: 19000},
  {id: 'ac-26', name: 'Cadena Plateada Minimal', category: 'accessories', subSlot: 'bag', colorHex: '#e2e8f0', colorNum: 0xe2e8f0, styleTag: 'Collar', price: 27000},
];

export const DEFAULT_OUTFIT: OutfitState = {
  topId: 'tp-01',
  jeansId: 'jn-01',
  shoesId: 'sh-01',
  glassesId: null,
  hatId: null,
  watchId: null,
  bagId: null,
};
