import {useState} from 'react';
import {
  Anchor,
  Backpack,
  BookOpen,
  Bug,
  Building2,
  Bus,
  Car,
  CarTaxiFront,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  Droplets,
  FlaskConical,
  Hammer,
  Home,
  Layers,
  Lightbulb,
  Lock,
  Map as MapIcon,
  ScanLine,
  Shirt,
  Sprout,
  Umbrella,
  Users,
  Volume2,
  VolumeX,
  Waves,
  Zap,
} from 'lucide-react';
import type {TaxiJobState} from './TaxiModal';
import {
  LED_WATER_ALERT,
  LED_WATER_OK,
  PEST_PROFILES,
} from '../data/greenTechData';
import {
  ANTI_PEST_ITEMS,
  ApartmentUnitId,
  BusRouteId,
  CITY_NPCS,
  CityBuilding,
  CityNPCProfile,
  FairgroundGameType,
  FieldStation,
  GamePlot,
  HOUSE_OPTIONS,
  HouseTierId,
  IceCreamCartSpec,
  MissionStep,
  PestItemId,
  RestorableTile,
  RoleProfile,
  StoreKind,
  ThemeParkKind,
  ToolMode,
  VEHICLE_OPTIONS,
  VehicleTierId,
  WALKING_CITIZENS,
  WalkingCitizenProfile,
  WorldPickupSpec,
  getNpcGroupLabel,
} from '../game/gameData';
import {soundFX} from '../game/soundEffects';

export type AimTarget =
  | {kind: 'plot'; plot: GamePlot}
  | {kind: 'station'; station: FieldStation}
  | {kind: 'tile'; tile: RestorableTile}
  | {kind: 'npc'; npc: CityNPCProfile}
  | {kind: 'walking_citizen'; citizen: WalkingCitizenProfile}
  | {kind: 'icecream_cart'; cart: IceCreamCartSpec}
  | {kind: 'building'; building: CityBuilding}
  | {kind: 'house'; tier: HouseTierId}
  | {kind: 'vehicle'; tier: VehicleTierId}
  | {kind: 'interior_exit'}
  | {kind: 'interior_bed'}
  | {kind: 'interior_kitchen'}
  | {kind: 'interior_desk'}
  | {kind: 'lobby_exit'}
  | {kind: 'apt_door'; aptId: '101' | '102' | '201' | '202'; label: string}
  | {kind: 'neighbor_exit'; aptId: string}
  | {
      kind: 'neighbor_interact';
      aptId: '102' | '201' | '202';
      title: string;
      subtitle: string;
      actionLabel: string;
    }
  | {kind: 'store_counter'; storeKind: StoreKind; label: string}
  | {kind: 'store_exit'; label: string}
  | {kind: 'taxi_stand'; id: string; name: string}
  | {kind: 'taxi_cab'; id: string}
  | {kind: 'bus_stop'; id: string; name: string; routeIds: BusRouteId[]}
  | {kind: 'bus_vehicle'; id: string; routeId: BusRouteId}
  | {kind: 'world_pickup'; pickup: WorldPickupSpec}
  | {kind: 'park_booth'; parkKind: ThemeParkKind; name: string}
  | {kind: 'park_ride'; id: string; parkKind: ThemeParkKind; name: string}
  | {kind: 'park_game'; id: string; gameType: FairgroundGameType; parkKind: ThemeParkKind; name: string}
  | {kind: 'fashion_probador'; storeKind: StoreKind; label: string}
  | {kind: 'beach_kiosk'; id: string; name: string}
  | {kind: 'beach_dive_shop'; id: string; name: string}
  | {kind: 'beach_sub_dock'; id: string; name: string}
  | null;

export interface TransitRideHudState {
  mode: 'bus' | 'taxi';
  phase: 'approaching' | 'riding';
  routeLabel: string;
  destName: string;
  progressPct: number;
  speedMult: 1 | 2 | 4;
}

export interface ActiveRideHudState {
  id: string;
  parkKind: ThemeParkKind;
  name: string;
  manualControl?: boolean;
}

export interface WaterHudState {
  inWater: boolean;
  underwater: boolean;
  locationName: string;
  depthM: number;
  oxygenPct: number;
  hasGoggles: boolean;
}

export interface SubmarineHudState {
  active: boolean;
  depthM: number;
  floodlights: boolean;
}

interface GameHUDProps {
  dayCount: number;
  hourLabel: string;
  activeRole: RoleProfile;
  assignedApartment?: ApartmentUnitId;
  guestName?: string;
  huertaHired: boolean;
  money: number;
  energy: number;
  friendsCount: number;
  houseTier: HouseTierId;
  vehicleTier: VehicleTierId;
  vehicleHealth: number;
  interiorZoneLabel: string | null;
  fieldStatusAlert: {kind: 'trample' | 'traffic'; text: string} | null;
  hasBoots: boolean;
  pantryFood: number;
  inVehicle: boolean;
  vehicleSpeed: number;
  plots: GamePlot[];
  tiles: RestorableTile[];
  waterSavedMl: number;
  waterCharges: number;
  bioCharges: number;
  seedCount: number;
  compostCharges: number;
  probeCharges: number;
  sampleCount: number;
  activeTool: ToolMode;
  ownedTools: ToolMode[];
  equippedPestItem: PestItemId;
  pestStock: Record<PestItemId, number>;
  collectedPickupCount: number;
  totalPickupCount: number;
  onSelectTool: (tool: ToolMode) => void;
  onOpenInventory: () => void;
  aimTarget: AimTarget;
  missions: MissionStep[];
  playerCoord: {x: number; z: number};
  isPointerLocked: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onOpenBitacora: () => void;
  onOpenInstructor: () => void;
  onOpenSocial: () => void;
  onOpenTaxi: () => void;
  onOpenMap: () => void;
  taxiJob: TaxiJobState | null;
  loanerTaxiActive?: boolean;
  transitRideHud?: TransitRideHudState | null;
  activeRideHud?: ActiveRideHudState | null;
  waterHud?: WaterHudState | null;
  submarineHud?: SubmarineHudState | null;
  onToggleSubFloodlights?: () => void;
  onExitSubmarine?: () => void;
  onOpenWardrobe?: () => void;
  onCycleTransitSpeed?: () => void;
  onExitTransitRide?: () => void;
  onExitActiveRide?: () => void;
  onReturnToReception?: () => void;
  onExitVehicle: () => void;
  onExitInterior: () => void;
  onTriggerAction: () => void;
  onMoveInput: (dir: {forward: number; strafe: number}) => void;
}

const TOOL_LABELS: Record<ToolMode, string> = {
  escaner: '[1] Escáner',
  riego: '[2] Riego',
  biocontrol: '[3] Bio-Control',
  sembrar: '[4] Sembrar',
  azadon: '[5] Azadón',
  compost: '[6] Compost',
  sonda: '[7] Sonda P0',
  muestra: '[8] Muestra',
};

function cardinalDirection(dx: number, dz: number): string {
  const angle = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const idx = Math.round(((angle % 360) + 360) % 360 / 45) % 8;
  return dirs[idx];
}

export function GameHUD({
  dayCount,
  hourLabel,
  activeRole,
  assignedApartment = '101',
  guestName,
  huertaHired,
  money,
  energy,
  friendsCount,
  houseTier,
  vehicleTier,
  vehicleHealth,
  interiorZoneLabel,
  fieldStatusAlert,
  hasBoots,
  pantryFood,
  inVehicle,
  vehicleSpeed,
  plots,
  tiles,
  waterSavedMl,
  waterCharges,
  bioCharges,
  seedCount,
  compostCharges,
  probeCharges,
  sampleCount,
  activeTool,
  ownedTools,
  equippedPestItem,
  pestStock,
  collectedPickupCount,
  totalPickupCount,
  onSelectTool,
  onOpenInventory,
  aimTarget,
  missions,
  playerCoord,
  isPointerLocked,
  muted,
  onToggleMute,
  onOpenBitacora,
  onOpenInstructor,
  onOpenSocial,
  onOpenTaxi,
  onOpenMap,
  taxiJob,
  loanerTaxiActive,
  transitRideHud,
  activeRideHud,
  waterHud,
  submarineHud,
  onToggleSubFloodlights,
  onExitSubmarine,
  onOpenWardrobe,
  onCycleTransitSpeed,
  onExitTransitRide,
  onExitActiveRide,
  onReturnToReception,
  onExitVehicle,
  onExitInterior,
  onTriggerAction,
  onMoveInput,
}: GameHUDProps) {
  const activePestMeta =
    ANTI_PEST_ITEMS.find((item) => item.id === equippedPestItem) ?? ANTI_PEST_ITEMS[0];
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [tasksExpanded, setTasksExpanded] = useState(true);
  const [microBtnMode, setMicroBtnMode] = useState<'icono' | 'datos'>('icono');
  const [manualLedIndex, setManualLedIndex] = useState(0);

  const viablePlots = plots.filter((p) => p.status === 'viable').length;
  const plantedTiles = tiles.filter((t) => t.state === 'planted').length;
  const alertCount = plots.filter((p) => p.status === 'alerta').length;
  const brittlePlots = plots.filter((p) => p.status === 'quebradizo').length;
  const brittleTiles = tiles.filter((t) => t.state === 'brittle').length;

  const activeMission = missions.find((m) => !m.completed) ?? missions[missions.length - 1];
  const completedCount = missions.filter((m) => m.completed).length;
  const activePhaseMissions = missions.filter((m) => m.phase === activeMission.phase);

  const ownedHouseName =
    HOUSE_OPTIONS.find((h) => h.id === houseTier)?.name ?? 'Sin casa';
  const ownedCarName =
    VEHICLE_OPTIONS.find((v) => v.id === vehicleTier)?.name ?? 'Sin auto';

  let ledMatrix = LED_WATER_OK;
  let ledCaption = 'Cuenca monitoreada';

  if (aimTarget?.kind === 'plot') {
    const p = aimTarget.plot;
    if (p.pest !== 'ninguna') {
      const found = PEST_PROFILES.find((item) => item.id === p.pest);
      if (found) {
        ledMatrix = found.ledMatrix;
        ledCaption = found.name;
      }
    } else if (p.moisture < p.targetMoisture - 10) {
      ledMatrix = LED_WATER_ALERT;
      ledCaption = `Falta agua (${p.moisture.toFixed(0)}%)`;
    } else {
      ledMatrix = LED_WATER_OK;
      ledCaption = `${p.id} Saludable`;
    }
  } else if (aimTarget?.kind === 'tile') {
    ledMatrix = aimTarget.tile.state === 'brittle' ? LED_WATER_ALERT : LED_WATER_OK;
    ledCaption =
      aimTarget.tile.state === 'brittle'
        ? 'Suelo quebradizo [5] Azadón'
        : aimTarget.tile.state === 'tilled'
          ? 'Tierra lista [4] Sembrar'
          : aimTarget.tile.species;
  } else if (aimTarget?.kind === 'station') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.station.name;
  } else if (aimTarget?.kind === 'npc') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.npc.name;
  } else if (aimTarget?.kind === 'walking_citizen') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.citizen.name;
  } else if (aimTarget?.kind === 'icecream_cart') {
    ledMatrix = LED_WATER_OK;
    ledCaption = 'Carrito de Helados';
  } else if (aimTarget?.kind === 'building') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.building.name;
  } else if (aimTarget?.kind === 'house') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.tier === 'none' ? 'Terreno residencial' : 'Tu vivienda propia';
  } else if (aimTarget?.kind === 'vehicle') {
    ledMatrix = LED_WATER_OK;
    ledCaption = ownedCarName;
  } else if (
    aimTarget?.kind === 'interior_exit' ||
    aimTarget?.kind === 'interior_bed' ||
    aimTarget?.kind === 'interior_kitchen' ||
    aimTarget?.kind === 'interior_desk' ||
    aimTarget?.kind === 'lobby_exit' ||
    aimTarget?.kind === 'apt_door' ||
    aimTarget?.kind === 'neighbor_exit'
  ) {
    ledMatrix = LED_WATER_OK;
    ledCaption =
      aimTarget.kind === 'apt_door' ? `Puerta ${aimTarget.aptId}` : 'Edificio Residencial';
  } else if (aimTarget?.kind === 'neighbor_interact') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.title;
  } else if (
    aimTarget?.kind === 'store_counter' ||
    aimTarget?.kind === 'store_exit'
  ) {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.label;
  } else if (aimTarget?.kind === 'taxi_stand') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.name;
  } else if (aimTarget?.kind === 'taxi_cab') {
    ledMatrix = LED_WATER_OK;
    ledCaption = 'Taxi en servicio [E]';
  } else if (aimTarget?.kind === 'bus_stop') {
    ledMatrix = LED_WATER_OK;
    ledCaption = `${aimTarget.name} (${aimTarget.routeIds.join(',')})`;
  } else if (aimTarget?.kind === 'bus_vehicle') {
    ledMatrix = LED_WATER_OK;
    ledCaption = `Bus Urbano Ruta ${aimTarget.routeId}`;
  } else if (aimTarget?.kind === 'world_pickup') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.pickup.name;
  } else if (aimTarget?.kind === 'park_booth') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.name;
  } else if (aimTarget?.kind === 'park_ride') {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.name;
  } else if (
    aimTarget?.kind === 'park_game' ||
    aimTarget?.kind === 'fashion_probador' ||
    aimTarget?.kind === 'beach_kiosk' ||
    aimTarget?.kind === 'beach_dive_shop' ||
    aimTarget?.kind === 'beach_sub_dock'
  ) {
    ledMatrix = LED_WATER_OK;
    ledCaption = aimTarget.kind === 'fashion_probador' ? 'Probador 3D' : aimTarget.name;
  } else {
    const cycle = [
      {matrix: PEST_PROFILES[0].ledMatrix, label: 'Babosa (Botón A)'},
      {matrix: PEST_PROFILES[1].ledMatrix, label: 'Araña roja (Botón A)'},
      {matrix: PEST_PROFILES[2].ledMatrix, label: 'Ácaros (Botón A)'},
      {matrix: LED_WATER_ALERT, label: 'Alerta riego (Botón A)'},
      {matrix: LED_WATER_OK, label: 'Humedad OK (Botón A)'},
    ];
    const item = cycle[manualLedIndex % cycle.length];
    ledMatrix = item.matrix;
    ledCaption = item.label;
  }

  const handleMicroA = () => {
    soundFX.playMicrobitA();
    setManualLedIndex((i) => (i + 1) % 5);
  };

  const handleMicroB = () => {
    soundFX.playMicrobitB();
    setMicroBtnMode((m) => (m === 'icono' ? 'datos' : 'icono'));
  };

  const getPromptText = () => {
    if (inVehicle || !aimTarget) return null;
    if (aimTarget.kind === 'lobby_exit') {
      return '[E] o Clic · Salir del edificio a la calle';
    }
    if (aimTarget.kind === 'apt_door') {
      return `[E] o Clic · Entrar a ${aimTarget.label}`;
    }
    if (aimTarget.kind === 'neighbor_exit') {
      return `[E] o Clic · Salir del Apto ${aimTarget.aptId} a Recepción`;
    }
    if (aimTarget.kind === 'neighbor_interact') {
      return `[E] o Clic · ${aimTarget.actionLabel}`;
    }
    if (aimTarget.kind === 'store_counter') {
      return `[E] o Clic · Atender en caja / Ver catálogo de ${aimTarget.label}`;
    }
    if (aimTarget.kind === 'store_exit') {
      return `[E] o Clic · Salir de ${aimTarget.label} a la calle`;
    }
    if (aimTarget.kind === 'interior_exit') {
      return '[E] o Clic · Salir por la puerta';
    }
    if (aimTarget.kind === 'interior_bed') {
      return '[E] o Clic · Dormir y amanecer (100 % energía)';
    }
    if (aimTarget.kind === 'interior_kitchen') {
      return `[E] o Clic · Preparar comida/café (Despensa: ${pantryFood} rac.)`;
    }
    if (aimTarget.kind === 'interior_desk') {
      return '[E] o Clic · Consultar Mercado Mayorista y Hogar';
    }
    if (aimTarget.kind === 'npc') {
      return `[E] o Clic · Hablar con ${aimTarget.npc.name}`;
    }
    if (aimTarget.kind === 'walking_citizen') {
      return `[E] o Clic · Saludar y conversar con ${aimTarget.citizen.name}`;
    }
    if (aimTarget.kind === 'icecream_cart') {
      return `[E] o Clic · Vender o comprar helados en ${aimTarget.cart.name}`;
    }
    if (aimTarget.kind === 'building') {
      return aimTarget.building.actionHint;
    }
    if (aimTarget.kind === 'house') {
      return aimTarget.tier === 'none'
        ? '[E] o Clic · Ver información del lote residencial'
        : '[E] o Clic · Entrar a tu casa (interior 3D)';
    }
    if (aimTarget.kind === 'vehicle') {
      return loanerTaxiActive
        ? '[E] o Clic · Subir al Taxi Urbano en servicio'
        : '[E] o Clic · Subir y conducir tu vehículo';
    }
    if (aimTarget.kind === 'taxi_stand') {
      return `[E] o Clic · Central de Taxi en ${aimTarget.name}`;
    }
    if (aimTarget.kind === 'taxi_cab') {
      return '[E] o Clic · Hacer parada y pedir o hacer Taxi';
    }
    if (aimTarget.kind === 'bus_stop') {
      return `[E] o Clic · Abordar Bus en ${aimTarget.name} (Ruta ${aimTarget.routeIds.join(', ')})`;
    }
    if (aimTarget.kind === 'bus_vehicle') {
      return `[E] o Clic · Subir al Bus Urbano Ruta ${aimTarget.routeId}`;
    }
    if (aimTarget.kind === 'world_pickup') {
      return `[E] o Clic · Recoger ${aimTarget.pickup.name}`;
    }
    if (aimTarget.kind === 'park_booth') {
      return `[E] o Clic · Abrir Taquilla, Tienda y Juegos (${aimTarget.name})`;
    }
    if (aimTarget.kind === 'park_ride') {
      return `[E] o Clic · Subir a ${aimTarget.name}`;
    }
    if (aimTarget.kind === 'park_game') {
      return `[E] o Clic · Jugar ${aimTarget.name} (Feria)`;
    }
    if (aimTarget.kind === 'fashion_probador') {
      return `[E] o Clic · Entrar al Probador 3D y Catálogo (80 prendas)`;
    }
    if (aimTarget.kind === 'beach_kiosk') {
      return `[E] o Clic · Alquilar Carpa VIP y cocos en ${aimTarget.name}`;
    }
    if (aimTarget.kind === 'beach_dive_shop') {
      return `[E] o Clic · Comprar Gafas de Buceo y Pase Submarino`;
    }
    if (aimTarget.kind === 'beach_sub_dock') {
      return `[E] o Clic · Embarcar en ${aimTarget.name}`;
    }
    if (aimTarget.kind === 'station') {
      return aimTarget.station.actionHint;
    }
    if (aimTarget.kind === 'tile') {
      if (aimTarget.tile.state === 'brittle') {
        return `[E] o Clic · Romper suelo quebradizo (${aimTarget.tile.id}) con Azadón [5]`;
      }
      if (aimTarget.tile.state === 'tilled') {
        if (activeTool === 'compost') {
          return `[E] o Clic · Abonar tierra ${aimTarget.tile.id} con Compost [6]`;
        }
        return `[E] o Clic · Sembrar ${aimTarget.tile.species} en ${aimTarget.tile.id} con Sembrar [4]`;
      }
      if (activeTool === 'riego') {
        return `[E] o Clic · Regar ${aimTarget.tile.species} (${aimTarget.tile.id}) para florecer más [2]`;
      }
      if (activeTool === 'compost') {
        return `[E] o Clic · Abonar ${aimTarget.tile.species} (${aimTarget.tile.id}) para floración plena [6]`;
      }
      if (aimTarget.tile.bloomBoost < 0.95) {
        return `${aimTarget.tile.species} (${aimTarget.tile.id}) · Usa [2] Riego o [6] Compost para florecer más`;
      }
      return `${aimTarget.tile.species} (${aimTarget.tile.id}) · Floración plena activa ✿`;
    }
    const p = aimTarget.plot;
    if (activeTool === 'escaner') {
      return `[E] o Clic · Escanear ${p.id} (${p.name})`;
    }
    if (activeTool === 'riego') {
      const deficitMl = Math.max(0, Math.round((p.targetMoisture - p.moisture) * 85));
      return `[E] o Clic · Riego exacto (${deficitMl} mL) en ${p.id}`;
    }
    if (activeTool === 'biocontrol') {
      const curStock = pestStock[equippedPestItem] ?? 0;
      const formulaLabel =
        curStock > 0 ? activePestMeta.shortName : 'Fórmula disponible';
      return `[E] o Clic · Aplicar ${formulaLabel} en ${p.id}`;
    }
    if (activeTool === 'compost') {
      return `[E] o Clic · Aplicar Compost orgánico (+salud suelo) en ${p.id}`;
    }
    if (activeTool === 'sonda') {
      return p.mulched
        ? `${p.id} ya cuenta con Sonda P0 y acolchado activo`
        : `[E] o Clic · Instalar Sonda P0 y acolchado antievaporación en ${p.id}`;
    }
    if (activeTool === 'muestra') {
      return `[E] o Clic · Recolectar muestra botánica de ${p.id} para la Bitácora`;
    }
    if (activeTool === 'azadon') {
      return `[E] o Clic · Aflojar tierra superficial con Azadón en ${p.id}`;
    }
    return `[E] o Clic · Atender ${p.id}`;
  };

  const promptText = getPromptText();

  const targetDistance =
    activeMission.targetX !== undefined && activeMission.targetZ !== undefined
      ? Math.round(
          Math.hypot(
            activeMission.targetX - playerCoord.x,
            activeMission.targetZ - playerCoord.z
          )
        )
      : null;
  const targetBearing =
    activeMission.targetX !== undefined && activeMission.targetZ !== undefined
      ? cardinalDirection(
          activeMission.targetX - playerCoord.x,
          activeMission.targetZ - playerCoord.z
        )
      : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 select-none">
      {/* Top Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto bg-slate-950/85 border border-slate-700/80 text-white rounded-md px-4 py-2.5 shadow-lg max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono tabular-nums">
            <span className="px-2 py-0.5 rounded bg-teal-900/90 border border-teal-600/70 text-teal-200 font-sans font-semibold text-[11px]">
              {activeRole.title}
            </span>
            <span className="font-semibold text-teal-300">
              Día {dayCount} · {hourLabel} h
            </span>
            <span className="font-bold text-emerald-300">
              ${money.toLocaleString('es-CO')} COP
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                energy <= 20 ? 'text-rose-400' : 'text-amber-300'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              {Math.round(energy)}%
            </span>
            <span className="inline-flex items-center gap-1 text-pink-300">
              <Users className="w-3.5 h-3.5" />
              {friendsCount}/{CITY_NPCS.length + WALKING_CITIZENS.length}
            </span>
            {hasBoots && (
              <span className="px-1.5 py-0.5 rounded bg-purple-900/80 text-purple-200 text-[10px]">
                Botas +30%
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-300">
            <span className="text-emerald-400">
              ● Viables: {viablePlots}/8 (+{plantedTiles} brotes)
            </span>
            <span className="text-amber-400">▲ Alerta: {alertCount}</span>
            <span className="text-rose-400">
              ✖ Quebradizos: {brittlePlots + brittleTiles}
            </span>
            <span className="text-sky-300">
              💧 {waterSavedMl.toLocaleString('es-CO')} mL
            </span>
            <span className="inline-flex items-center gap-1 text-teal-200">
              <Home className="w-3 h-3" />{' '}
              {houseTier === 'none'
                ? `Apto ${assignedApartment}${guestName ? ` · ${guestName}` : ''}`
                : `${ownedHouseName} · Apto ${assignedApartment}`}
            </span>
            <span className="inline-flex items-center gap-1 text-blue-200">
              <Car className="w-3 h-3" /> {ownedCarName}
              {vehicleTier !== 'none' && (
                <span
                  className={`ml-1 font-semibold ${
                    vehicleHealth > 65
                      ? 'text-emerald-300'
                      : vehicleHealth > 30
                        ? 'text-amber-300'
                        : 'text-rose-400'
                  }`}
                >
                  ({Math.round(vehicleHealth)}%)
                </span>
              )}
            </span>
          </div>

          {interiorZoneLabel && (
            <div className="mt-2 flex items-center justify-between gap-2 bg-teal-950/90 border border-teal-500/70 rounded px-2.5 py-1 text-[11px]">
              <span className="text-teal-200 font-medium">{interiorZoneLabel}</span>
              <button
                type="button"
                onClick={onExitInterior}
                className="px-2 py-0.5 rounded bg-teal-700 hover:bg-teal-600 text-white font-semibold cursor-pointer"
              >
                [F] Salir
              </button>
            </div>
          )}

          {fieldStatusAlert && (
            <div
              className={`mt-2 rounded px-2.5 py-1 text-[11px] font-medium border ${
                fieldStatusAlert.kind === 'traffic'
                  ? 'bg-rose-950/90 border-rose-500/80 text-rose-200'
                  : 'bg-amber-950/90 border-amber-500/80 text-amber-200'
              }`}
            >
              {fieldStatusAlert.text}
            </div>
          )}

          {taxiJob?.active && (() => {
            const tx = taxiJob.phase === 'pickup' ? taxiJob.pickupX : taxiJob.dropoffX;
            const tz = taxiJob.phase === 'pickup' ? taxiJob.pickupZ : taxiJob.dropoffZ;
            const dist = Math.round(Math.hypot(tx - playerCoord.x, tz - playerCoord.z));
            const dir = cardinalDirection(tx - playerCoord.x, tz - playerCoord.z);
            return (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 bg-amber-950/90 border border-amber-400/80 rounded px-3 py-1.5 text-[11px]">
                <div className="flex items-center gap-2 text-amber-100">
                  <CarTaxiFront className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>
                    <strong>
                      {taxiJob.phase === 'pickup'
                        ? `Recoger a ${taxiJob.passengerName}`
                        : `Llevar a ${taxiJob.passengerName}`}
                    </strong>{' '}
                    → {taxiJob.phase === 'pickup' ? taxiJob.pickupName : taxiJob.dropoffName}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-amber-300 tabular-nums font-bold">
                  <span>
                    {dist} m al {dir}
                  </span>
                  <span className="text-emerald-300">
                    +${taxiJob.fareCop.toLocaleString('es-CO')}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenTaxi}
                    className="px-2 py-0.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-sans font-extrabold cursor-pointer"
                  >
                    Central [T]
                  </button>
                </div>
              </div>
            );
          })()}

          {!isPointerLocked && !interiorZoneLabel && !fieldStatusAlert && !taxiJob?.active && (
            <p className="mt-1 text-[11px] text-slate-400">
              WASD mover · Espacio saltar/subir agua · Shift bucear · [1-8] equipo · [I] Inventario · [V] Ropa · [E] interactuar · [M] Mapa · [T] Bus/Taxi
            </p>
          )}
        </div>

        {/* Right Controls & Task Assignment Panel */}
        <div className="pointer-events-auto flex items-start gap-2">
          {!huertaHired ? (
            <div className="bg-slate-950/90 border border-amber-500/70 text-white rounded-md px-3.5 py-2.5 w-80 shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-mono text-amber-300 font-semibold">
                  Huerta Central · Sin contrato
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-700/70">
                  Opcional
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-200 leading-snug">
                Las tareas de la huerta solo se activan cuando hablas con la{' '}
                <strong>Dra. Camila Mendoza</strong> y te contratas en el proyecto.
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-sky-300">
                  <Compass className="w-3 h-3" />
                  {Math.round(Math.hypot(-2 - playerCoord.x, -1.5 - playerCoord.z))} m al{' '}
                  {cardinalDirection(-2 - playerCoord.x, -1.5 - playerCoord.z)} · Huerta
                </span>
                <button
                  type="button"
                  onClick={onOpenInstructor}
                  className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                >
                  Hablar con Camila [H]
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/88 border border-slate-700/80 text-white rounded-md px-3.5 py-2.5 w-80 shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-mono text-teal-300 font-semibold">
                  {activeMission.phaseTitle} ({completedCount}/{missions.length})
                </div>
                <button
                  type="button"
                  onClick={() => setTasksExpanded((v) => !v)}
                  className="text-[11px] text-slate-300 hover:text-white inline-flex items-center gap-0.5 cursor-pointer"
                >
                  {tasksExpanded ? (
                    <>
                      Ocultar <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      Tareas <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              {tasksExpanded ? (
                <div className="mt-2 space-y-2 max-h-60 overflow-y-auto pr-0.5">
                  {activePhaseMissions.map((m) => {
                    const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
                    const isCurrent = m.id === activeMission.id && !m.completed;
                    return (
                      <div
                        key={m.id}
                        className={`rounded px-2.5 py-1.5 border text-xs ${
                          m.completed
                            ? 'bg-emerald-950/40 border-emerald-800/50 text-slate-400'
                            : isCurrent
                              ? 'bg-slate-900 border-amber-500/70 text-white'
                              : 'bg-slate-900/60 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={m.completed ? 'line-through' : 'font-semibold'}>
                            {m.completed ? '✓ ' : '• '}
                            {m.title}
                          </span>
                          <span className="font-mono text-[10px] tabular-nums shrink-0 text-amber-300">
                            {Math.min(m.progress, m.target)}/{m.target}
                          </span>
                        </div>
                        {isCurrent && (
                          <>
                            <p className="mt-0.5 text-[11px] text-slate-300 leading-snug">
                              {m.description}
                            </p>
                            <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-emerald-300">
                              <span>Pago al completar: +${m.rewardCop.toLocaleString('es-CO')}</span>
                            </div>
                            <div className="mt-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-teal-400 transition-all"
                                style={{width: `${pct}%`}}
                              />
                            </div>
                            <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-mono">
                              {targetDistance !== null && activeMission.targetLabel && (
                                <span className="inline-flex items-center gap-1 text-sky-300">
                                  <Compass className="w-3 h-3" />
                                  {targetDistance} m al {targetBearing} · {activeMission.targetLabel}
                                </span>
                              )}
                              {m.recommendedTool && activeTool !== m.recommendedTool && !inVehicle && (
                                <button
                                  type="button"
                                  onClick={() => onSelectTool(m.recommendedTool!)}
                                  className="px-1.5 py-0.5 rounded bg-teal-700 hover:bg-teal-600 text-white cursor-pointer"
                                >
                                  {TOOL_LABELS[m.recommendedTool]}
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-1 text-xs font-medium text-white truncate">
                  {activeMission.title} ({Math.min(activeMission.progress, activeMission.target)}/
                  {activeMission.target})
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="p-2.5 bg-slate-950/88 hover:bg-slate-900 border border-slate-700/80 text-white rounded-md cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {onReturnToReception && (
            <button
              type="button"
              onClick={onReturnToReception}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-white text-xs font-medium rounded-md cursor-pointer whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 text-teal-300" />
              <span>Recepción</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenMap}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-sky-700 hover:bg-sky-600 border border-sky-400 text-white text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap"
          >
            <MapIcon className="w-4 h-4" />
            <span>Mapa [M]</span>
          </button>

          <button
            type="button"
            onClick={onOpenTaxi}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-amber-500 hover:bg-amber-400 border border-amber-300 text-slate-950 text-xs font-bold rounded-md cursor-pointer whitespace-nowrap"
          >
            <Bus className="w-4 h-4" />
            <span>Bus / Taxi [T]</span>
          </button>

          <button
            type="button"
            onClick={onOpenSocial}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-white text-xs font-medium rounded-md cursor-pointer whitespace-nowrap"
          >
            <Users className="w-4 h-4 text-pink-300" />
            <span>Amigos [G]</span>
          </button>

          <button
            type="button"
            onClick={onOpenInstructor}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-white text-xs font-medium rounded-md cursor-pointer whitespace-nowrap"
          >
            <span>Dra. Camila [H]</span>
          </button>

          {onOpenWardrobe && (
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-fuchsia-800 hover:bg-fuchsia-700 border border-fuchsia-400 text-white text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap"
            >
              <Shirt className="w-4 h-4 text-fuchsia-200" />
              <span>Ropa [V]</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenInventory}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-emerald-800 hover:bg-emerald-700 border border-emerald-400 text-white text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-4 h-4 text-emerald-200" />
            <span className="tabular-nums">
              Inventario [I] ({collectedPickupCount}/{totalPickupCount})
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenBitacora}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-teal-800 hover:bg-teal-700 border border-teal-500 text-white text-xs font-medium rounded-md cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Bitácora [B]</span>
          </button>
        </div>
      </div>

      {/* Center Reticle + Context Card */}
      {!inVehicle && (
        <div className="fixed inset-0 pointer-events-none flex flex-col items-center justify-center">
          <div className="w-6 h-6 flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              <circle
                cx="11"
                cy="11"
                r={aimTarget ? '8' : '5'}
                fill="none"
                stroke={aimTarget ? '#34D399' : 'rgba(255,255,255,0.65)'}
                strokeWidth="1.4"
              />
              <circle cx="11" cy="11" r="1.6" fill={aimTarget ? '#FACC15' : '#FFFFFF'} />
            </svg>
          </div>

          {aimTarget?.kind === 'plot' && (() => {
            const p = aimTarget.plot;
            const careNorm = Math.min(
              1,
              (p.soilHealth / 100) * 0.45 +
                (p.moisture / 100) * 0.35 +
                (p.treatedCount > 0 ? 0.2 : 0) +
                (p.composted ? 0.12 : 0) +
                (p.mulched ? 0.1 : 0)
            );
            const bloomStage =
              p.status === 'quebradizo'
                ? 'Capullo cerrado'
                : careNorm >= 0.78
                  ? 'Floración plena ✿'
                  : 'En floración';
            return (
              <div className="mt-3 bg-slate-950/90 border border-emerald-600/70 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
                <div className="font-semibold">
                  {p.id} · {p.name}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-emerald-300">
                  Tipo de planta: {p.crop} · {bloomStage}
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-300 tabular-nums">
                  {p.scanned ? (
                    <>
                      Humedad {Math.round(p.moisture)}% · Suelo{' '}
                      {Math.round(p.soilHealth)}% · Plaga:{' '}
                      {p.pest === 'ninguna' ? 'Limpia' : p.pest}
                      {p.mulched ? ' · Sonda P0' : ''}
                    </>
                  ) : (
                    'Usa [1] Escáner Micro:bit para leer sensores'
                  )}
                </div>
                {activeTool === 'biocontrol' && p.pest !== 'ninguna' && (
                  <div
                    className={`mt-1 text-[11px] font-mono ${
                      activePestMeta.targetPest === p.pest
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {activePestMeta.targetPest === p.pest
                      ? `✓ ${activePestMeta.shortName} (óptima para ${p.pest})`
                      : `Fórmula activa: ${activePestMeta.shortName} · [I] cambiar`}
                  </div>
                )}
              </div>
            );
          })()}

          {aimTarget?.kind === 'tile' && (
            <div className="mt-3 bg-slate-950/90 border border-emerald-600/70 text-white rounded-md px-3.5 py-2 text-xs text-center shadow-lg">
              <div className="font-semibold">
                Sector {aimTarget.tile.id} ·{' '}
                {aimTarget.tile.state === 'brittle'
                  ? 'Arcilla quebradiza agrietada'
                  : aimTarget.tile.state === 'tilled'
                    ? 'Suelo arado y suelto'
                    : aimTarget.tile.species}
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-300">
                Tipo de planta: {aimTarget.tile.species} ·{' '}
                {aimTarget.tile.state === 'planted'
                  ? `Floración ${Math.min(100, Math.round((0.5 + aimTarget.tile.bloomBoost * 0.5) * 100))}%`
                  : 'Lista para cultivar'}
              </div>
            </div>
          )}

          {aimTarget?.kind === 'station' && (
            <div className="mt-3 bg-slate-950/90 border border-slate-700 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.station.name}</div>
            </div>
          )}

          {aimTarget?.kind === 'npc' && (
            <div className="mt-3 bg-slate-950/90 border border-teal-600 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="text-[10px] font-mono uppercase tracking-wide text-teal-400">
                {getNpcGroupLabel(aimTarget.npc)}
              </div>
              <div className="font-semibold">{aimTarget.npc.name}</div>
              <div className="text-[11px] text-teal-300">{aimTarget.npc.roleTitle}</div>
            </div>
          )}

          {aimTarget?.kind === 'walking_citizen' && (
            <div className="mt-3 bg-slate-950/90 border border-emerald-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="text-[10px] font-mono uppercase tracking-wide text-emerald-400">
                {getNpcGroupLabel(aimTarget.citizen)}
              </div>
              <div className="font-semibold">{aimTarget.citizen.name}</div>
              <div className="text-[11px] text-emerald-300">
                {aimTarget.citizen.roleTitle} · {aimTarget.citizen.locationName}
              </div>
            </div>
          )}

          {aimTarget?.kind === 'icecream_cart' && (
            <div className="mt-3 bg-slate-950/90 border border-rose-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.cart.name}</div>
              <div className="text-[11px] text-rose-200">
                {aimTarget.cart.parkName} · Trabaja vendiendo o compra helados
              </div>
            </div>
          )}

          {aimTarget?.kind === 'building' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.building.name}</div>
              <div className="text-[11px] text-amber-200">{aimTarget.building.subtitle}</div>
            </div>
          )}

          {aimTarget?.kind === 'house' && (
            <div className="mt-3 bg-slate-950/90 border border-teal-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">
                {aimTarget.tier === 'none' ? 'Terreno Residencial En Venta' : ownedHouseName}
              </div>
              <div className="text-[11px] text-teal-200">
                {aimTarget.tier === 'none'
                  ? 'Acude a Vivienda Verde para construir tu casa aquí'
                  : 'Tu hogar propio en la ciudad'}
              </div>
            </div>
          )}

          {aimTarget?.kind === 'vehicle' && (
            <div className="mt-3 bg-slate-950/90 border border-blue-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">
                {loanerTaxiActive ? 'Taxi Urbano Amarillo (Turno activo)' : ownedCarName}
              </div>
              <div className="text-[11px] text-blue-200">Estacionado y listo para conducir</div>
            </div>
          )}

          {aimTarget?.kind === 'taxi_stand' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Paradero de Taxi</div>
              <div className="text-[11px] text-amber-200">{aimTarget.name}</div>
            </div>
          )}

          {aimTarget?.kind === 'taxi_cab' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Taxi Urbano Disponible</div>
              <div className="text-[11px] text-amber-200">
                Hazle parada [E] para viajar o empezar turno de taxista
              </div>
            </div>
          )}

          {aimTarget?.kind === 'bus_stop' && (
            <div className="mt-3 bg-slate-950/90 border border-sky-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.name}</div>
              <div className="text-[11px] text-sky-200">
                Paradero de Bus · Rutas {aimTarget.routeIds.join(', ')}
              </div>
            </div>
          )}

          {aimTarget?.kind === 'bus_vehicle' && (
            <div className="mt-3 bg-slate-950/90 border border-sky-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Bus Urbano · Ruta {aimTarget.routeId}</div>
              <div className="text-[11px] text-sky-200">
                Transporte público metropolitano · [E] para elegir parada
              </div>
            </div>
          )}

          {aimTarget?.kind === 'world_pickup' && (
            <div className="mt-3 bg-slate-950/90 border border-emerald-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.pickup.name}</div>
              <div className="text-[11px] text-emerald-200">{aimTarget.pickup.subtitle}</div>
            </div>
          )}

          {aimTarget?.kind === 'park_booth' && (
            <div className="mt-3 bg-slate-950/90 border border-rose-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.name}</div>
              <div className="text-[11px] text-rose-200">
                Compra manilla, snacks del parque y mini-juegos
              </div>
            </div>
          )}

          {aimTarget?.kind === 'park_ride' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.name}</div>
              <div className="text-[11px] text-amber-200">
                {aimTarget.parkKind === 'amusement'
                  ? 'Parque de Atracciones Mundo Aventura · [E] Subir'
                  : 'Parque Acuático Olas del Sol · [E] Subir'}
              </div>
            </div>
          )}

          {aimTarget?.kind === 'park_game' && (
            <div className="mt-3 bg-slate-950/90 border border-rose-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.name}</div>
              <div className="text-[11px] text-rose-200">
                Minijuego de Feria · Gana premios y $ COP [E]
              </div>
            </div>
          )}

          {aimTarget?.kind === 'fashion_probador' && (
            <div className="mt-3 bg-slate-950/90 border border-fuchsia-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Probador 3D · Espejo Interactivo</div>
              <div className="text-[11px] text-fuchsia-200">
                Pruébate y combina 80 prendas de jeans, blusas, calzado y accesorios
              </div>
            </div>
          )}

          {aimTarget?.kind === 'beach_kiosk' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.name}</div>
              <div className="text-[11px] text-amber-200">
                Alquila Carpa Playera VIP, cocos y ceviche frente al mar
              </div>
            </div>
          )}

          {aimTarget?.kind === 'beach_dive_shop' && (
            <div className="mt-3 bg-slate-950/90 border border-sky-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.name}</div>
              <div className="text-[11px] text-sky-200">
                Gafas de Buceo nítidas, Aletas, Tanque O2 y Pase Mini-Submarino
              </div>
            </div>
          )}

          {aimTarget?.kind === 'beach_sub_dock' && (
            <div className="mt-3 bg-slate-950/90 border border-yellow-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.name}</div>
              <div className="text-[11px] text-yellow-200">
                Sumérgete hasta -11 m para mirar corales y mantarrayas [E]
              </div>
            </div>
          )}

          {aimTarget?.kind === 'interior_exit' && (
            <div className="mt-3 bg-slate-950/90 border border-teal-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Puerta 101 · Salida</div>
              <div className="text-[11px] text-teal-200">Volver a Recepción o la calle</div>
            </div>
          )}

          {aimTarget?.kind === 'lobby_exit' && (
            <div className="mt-3 bg-slate-950/90 border border-teal-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Salida Principal del Edificio</div>
              <div className="text-[11px] text-teal-200">Regresar a las avenidas de la ciudad</div>
            </div>
          )}

          {aimTarget?.kind === 'apt_door' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Puerta {aimTarget.aptId}</div>
              <div className="text-[11px] text-amber-200">{aimTarget.label}</div>
            </div>
          )}

          {aimTarget?.kind === 'neighbor_exit' && (
            <div className="mt-3 bg-slate-950/90 border border-teal-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Puerta del Apartamento {aimTarget.aptId}</div>
              <div className="text-[11px] text-teal-200">Regresar al pasillo de Recepción</div>
            </div>
          )}

          {aimTarget?.kind === 'neighbor_interact' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">{aimTarget.title}</div>
              <div className="text-[11px] text-amber-200">{aimTarget.subtitle}</div>
            </div>
          )}

          {aimTarget?.kind === 'store_counter' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Caja y Mostrador</div>
              <div className="text-[11px] text-amber-200">{aimTarget.label}</div>
            </div>
          )}

          {aimTarget?.kind === 'store_exit' && (
            <div className="mt-3 bg-slate-950/90 border border-teal-500 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Puerta de Salida</div>
              <div className="text-[11px] text-teal-200">Salir de {aimTarget.label}</div>
            </div>
          )}

          {aimTarget?.kind === 'interior_bed' && (
            <div className="mt-3 bg-slate-950/90 border border-indigo-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Dormitorio</div>
              <div className="text-[11px] text-indigo-200">Descansa para amanecer con 100 % energía</div>
            </div>
          )}

          {aimTarget?.kind === 'interior_kitchen' && (
            <div className="mt-3 bg-slate-950/90 border border-amber-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Cocina Integral</div>
              <div className="text-[11px] text-amber-200">
                Prepara café o platos de tu despensa ({pantryFood} rac.)
              </div>
            </div>
          )}

          {aimTarget?.kind === 'interior_desk' && (
            <div className="mt-3 bg-slate-950/90 border border-sky-400 text-white rounded-md px-3.5 py-2 text-xs max-w-xs text-center shadow-lg">
              <div className="font-semibold">Escritorio de Gestión</div>
              <div className="text-[11px] text-sky-200">Consulta precios del Gran Mercado</div>
            </div>
          )}

          {promptText && (
            <button
              type="button"
              onClick={onTriggerAction}
              className="pointer-events-auto mt-2 px-3.5 py-1.5 bg-teal-700 hover:bg-teal-600 text-white text-xs font-medium rounded-md border border-teal-400 shadow cursor-pointer"
            >
              {promptText}
            </button>
          )}
        </div>
      )}

      {/* Bottom Row: D-Pad + 8-Slot Equipment Bar (or Driving Dashboard) + Micro:bit */}
      <div className="flex items-end justify-between gap-4">
        <div className="pointer-events-auto hidden sm:grid grid-cols-3 gap-1 bg-slate-950/80 border border-slate-700 p-1.5 rounded-md text-white text-[10px] font-mono">
          <div />
          <button
            type="button"
            onMouseDown={() => onMoveInput({forward: 1, strafe: 0})}
            onMouseUp={() => onMoveInput({forward: 0, strafe: 0})}
            onMouseLeave={() => onMoveInput({forward: 0, strafe: 0})}
            className="w-7 h-7 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
          >
            W
          </button>
          <div />
          <button
            type="button"
            onMouseDown={() => onMoveInput({forward: 0, strafe: -1})}
            onMouseUp={() => onMoveInput({forward: 0, strafe: 0})}
            onMouseLeave={() => onMoveInput({forward: 0, strafe: 0})}
            className="w-7 h-7 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
          >
            A
          </button>
          <button
            type="button"
            onMouseDown={() => onMoveInput({forward: -1, strafe: 0})}
            onMouseUp={() => onMoveInput({forward: 0, strafe: 0})}
            onMouseLeave={() => onMoveInput({forward: 0, strafe: 0})}
            className="w-7 h-7 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
          >
            S
          </button>
          <button
            type="button"
            onMouseDown={() => onMoveInput({forward: 0, strafe: 1})}
            onMouseUp={() => onMoveInput({forward: 0, strafe: 0})}
            onMouseLeave={() => onMoveInput({forward: 0, strafe: 0})}
            className="w-7 h-7 bg-slate-800 hover:bg-slate-700 rounded cursor-pointer"
          >
            D
          </button>
        </div>

        {submarineHud?.active ? (
          <div className="pointer-events-auto mx-auto bg-slate-950/95 border border-yellow-400 text-white rounded-md px-5 py-3 shadow-xl flex flex-wrap items-center gap-4 text-xs tabular-nums">
            <div className="flex items-center gap-2.5">
              <Anchor className="w-5 h-5 text-yellow-300 shrink-0" />
              <div>
                <div className="font-bold text-sm text-yellow-300">
                  Mini-Submarino Amarillo · Profundidad {submarineHud.depthM.toFixed(1)} m
                </div>
                <div className="text-[11px] text-slate-300">
                  [W/S] Avance/Reversa · [A/D] Timón · [Espacio] Subir · [Shift] Sumergir · [L] Focos
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleSubFloodlights}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-semibold cursor-pointer border ${
                submarineHud.floodlights
                  ? 'bg-amber-400 border-amber-200 text-slate-950'
                  : 'bg-slate-800 border-slate-600 text-slate-200'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Focos [L]</span>
            </button>
            <button
              type="button"
              onClick={onExitSubmarine}
              className="px-4 py-2 rounded bg-sky-700 hover:bg-sky-600 text-white font-bold cursor-pointer"
            >
              [F] o [E] Volver al Muelle
            </button>
          </div>
        ) : activeRideHud ? (
          <div className="pointer-events-auto mx-auto bg-slate-950/95 border border-rose-500/80 text-white rounded-md px-5 py-3 shadow-xl flex flex-wrap items-center gap-4 text-xs">
            <div>
              <div className="font-bold text-sm text-rose-300">{activeRideHud.name}</div>
              <div className="text-[11px] text-slate-300">
                {activeRideHud.manualControl
                  ? 'Cabina manual · [W/↑] Avanzar · [S/↓] Reversa/Frenar · Ratón mirar libremente'
                  : activeRideHud.parkKind === 'amusement'
                    ? 'Mundo Aventura · Mueve el ratón para mirar alrededor'
                    : 'Olas del Sol · Mueve el ratón para disfrutar la vista'}
              </div>
            </div>
            <button
              type="button"
              onClick={onExitActiveRide}
              className="px-4 py-2 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
            >
              [F] o [E] Bajar de la atracción
            </button>
          </div>
        ) : waterHud?.inWater ? (
          <div className="pointer-events-auto mx-auto bg-cyan-950/95 border border-cyan-400/80 text-white rounded-md px-5 py-2.5 shadow-xl flex flex-wrap items-center gap-4 text-xs tabular-nums">
            <div className="flex items-center gap-2">
              <Waves className="w-4 h-4 text-cyan-300 shrink-0" />
              <div>
                <div className="font-bold text-cyan-200">
                  {waterHud.locationName} ·{' '}
                  {waterHud.underwater ? `Buceando (-${waterHud.depthM.toFixed(1)} m)` : 'Nadando en superficie'}
                </div>
                <div className="text-[11px] text-slate-300">
                  [Espacio] Subir / Flotar · [Shift] o [C] Bucear ·{' '}
                  {waterHud.hasGoggles ? 'Gafas de Buceo activas (visión nítida)' : 'Compra Gafas en Coral Azul para ver mejor'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-cyan-200">O₂</span>
              <div className="w-28 h-2.5 rounded-full bg-slate-900 border border-cyan-700 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    waterHud.oxygenPct > 35 ? 'bg-cyan-400' : 'bg-rose-500'
                  }`}
                  style={{width: `${Math.max(0, Math.min(100, waterHud.oxygenPct))}%`}}
                />
              </div>
              <span className="font-mono font-bold text-cyan-200">
                {Math.round(waterHud.oxygenPct)}%
              </span>
            </div>
          </div>
        ) : transitRideHud ? (
          <div className="pointer-events-auto mx-auto bg-slate-950/95 border border-sky-500/80 text-white rounded-md px-5 py-3 shadow-xl flex flex-wrap items-center gap-4 text-xs tabular-nums">
            <div className="flex items-center gap-2.5">
              {transitRideHud.mode === 'bus' ? (
                <Bus className="w-5 h-5 text-sky-400 shrink-0" />
              ) : (
                <CarTaxiFront className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <div>
                <div className="font-bold">
                  {transitRideHud.phase === 'approaching'
                    ? `${transitRideHud.routeLabel} en camino a recogerte...`
                    : `A bordo · ${transitRideHud.routeLabel} → ${transitRideHud.destName}`}
                </div>
                <div className="text-[11px] text-slate-300">
                  Recorrido en tiempo real por las avenidas · Avance {transitRideHud.progressPct}%
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onCycleTransitSpeed}
              className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 font-mono font-bold cursor-pointer"
            >
              Velocidad {transitRideHud.speedMult}x
            </button>
            <button
              type="button"
              onClick={onExitTransitRide}
              className="px-3.5 py-2 rounded bg-sky-700 hover:bg-sky-600 text-white font-bold cursor-pointer"
            >
              [F] Bajar aquí
            </button>
          </div>
        ) : inVehicle ? (
          <div className="pointer-events-auto mx-auto bg-slate-950/92 border border-blue-500/80 text-white rounded-md px-5 py-3 shadow-xl flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5 text-blue-400" />
              <div>
                <div className="font-semibold">
                  {loanerTaxiActive ? 'Taxi Urbano Amarillo (Turno)' : ownedCarName}
                </div>
                <div className="text-[11px] font-mono text-slate-300">
                  [W/S] Acelerar / Reversa · [A/D] Volante · [T] Central Taxi
                </div>
              </div>
            </div>
            <div className="px-3 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-base font-bold text-blue-300 tabular-nums">
              {Math.round(Math.abs(vehicleSpeed) * 3.6)} km/h
            </div>
            <div
              className={`px-3 py-1 rounded border font-mono text-xs font-semibold tabular-nums ${
                vehicleHealth > 65
                  ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                  : vehicleHealth > 30
                    ? 'bg-amber-950/80 border-amber-700 text-amber-300'
                    : 'bg-rose-950/90 border-rose-600 text-rose-200'
              }`}
            >
              Chasis {Math.round(vehicleHealth)}%
              {vehicleHealth <= 40 ? ' · Ve al Mecánico' : ''}
            </div>
            <button
              type="button"
              onClick={onExitVehicle}
              className="px-3.5 py-2 rounded bg-blue-700 hover:bg-blue-600 text-white font-semibold cursor-pointer"
            >
              [E] o [F] Bajar del auto
            </button>
          </div>
        ) : (
          <div className="pointer-events-auto mx-auto flex flex-col items-center">
            <button
              type="button"
              onClick={() => setHudCollapsed((c) => !c)}
              className="mb-1 inline-flex items-center gap-1 px-2.5 py-0.5 bg-slate-950/85 border border-slate-700 text-[11px] text-slate-300 rounded-t cursor-pointer"
            >
              {hudCollapsed ? (
                <>
                  <ChevronUp className="w-3 h-3" /> Mostrar equipo
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3" /> Ocultar equipo
                </>
              )}
            </button>

            {!hudCollapsed && (
              <div className="flex flex-wrap justify-center items-center gap-1 bg-slate-950/90 border border-slate-700 p-1.5 rounded-md shadow-xl">
                {(() => {
                  const slots: {
                    id: ToolMode;
                    label: string;
                    activeCls: string;
                    icon: typeof ScanLine;
                  }[] = [
                    {
                      id: 'escaner',
                      label: '[1] Escáner',
                      activeCls: 'bg-teal-700 text-white border-teal-300',
                      icon: ScanLine,
                    },
                    {
                      id: 'riego',
                      label: `[2] Riego (${waterCharges})`,
                      activeCls: 'bg-sky-700 text-white border-sky-300',
                      icon: Droplets,
                    },
                    {
                      id: 'biocontrol',
                      label: `[3] Bio-Control (${bioCharges}) · ${activePestMeta.shortName}`,
                      activeCls: 'bg-emerald-700 text-white border-emerald-300',
                      icon: Bug,
                    },
                    {
                      id: 'sembrar',
                      label: `[4] Sembrar (${seedCount})`,
                      activeCls: 'bg-lime-700 text-white border-lime-300',
                      icon: Sprout,
                    },
                    {
                      id: 'azadon',
                      label: '[5] Azadón',
                      activeCls: 'bg-amber-700 text-white border-amber-300',
                      icon: Hammer,
                    },
                    {
                      id: 'compost',
                      label: `[6] Compost (${compostCharges})`,
                      activeCls: 'bg-orange-800 text-white border-orange-300',
                      icon: Layers,
                    },
                    {
                      id: 'sonda',
                      label: `[7] Sonda P0 (${probeCharges})`,
                      activeCls: 'bg-cyan-700 text-white border-cyan-300',
                      icon: Cpu,
                    },
                    {
                      id: 'muestra',
                      label: `[8] Muestra (${sampleCount})`,
                      activeCls: 'bg-violet-700 text-white border-violet-300',
                      icon: FlaskConical,
                    },
                  ];

                  return slots.map((slot) => {
                    const owned = ownedTools.includes(slot.id);
                    const isActive = activeTool === slot.id;
                    const Icon = slot.icon;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => (owned ? onSelectTool(slot.id) : onOpenInventory())}
                        title={
                          owned
                            ? slot.label
                            : `${slot.label} · Sin recoger (clic para localizar en Inventario [I])`
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap border tabular-nums ${
                          !owned
                            ? 'bg-slate-950 text-slate-500 border-slate-800 hover:border-amber-500/70 hover:text-amber-300'
                            : isActive
                              ? slot.activeCls
                              : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        {owned ? (
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Lock className="w-3 h-3 shrink-0 text-amber-400/80" />
                        )}
                        <span>{slot.label}</span>
                      </button>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        )}

        {/* Handheld Micro:bit v2 */}
        <div className="pointer-events-auto hidden md:block bg-slate-950/90 border border-slate-700 rounded-md p-3 text-white w-56 shadow-xl">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-2">
            <span>Micro:bit v2</span>
            <span>{microBtnMode === 'icono' ? 'Matriz LED' : 'Lectura mL'}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleMicroA}
              title="Botón A: cambiar icono LED"
              className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-mono font-bold cursor-pointer"
            >
              A
            </button>

            <div className="grid grid-cols-5 gap-1 p-1.5 bg-black rounded border border-slate-800">
              {ledMatrix.flatMap((row, r) =>
                row.map((val, c) => (
                  <span
                    key={`${r}-${c}`}
                    className={`w-2 h-2.5 rounded-[1px] ${
                      val === 1 ? 'bg-rose-500' : 'bg-slate-800'
                    }`}
                  />
                ))
              )}
            </div>

            <button
              type="button"
              onClick={handleMicroB}
              title="Botón B: ver datos del sensor"
              className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-mono font-bold cursor-pointer"
            >
              B
            </button>
          </div>

          <div className="mt-2 text-[10px] font-mono text-emerald-300 truncate">
            {microBtnMode === 'icono'
              ? ledCaption
              : aimTarget?.kind === 'plot'
                ? `H:${Math.round(aimTarget.plot.moisture)}% Meta:${aimTarget.plot.targetMoisture}%`
                : `Ahorro hoy: ${waterSavedMl} mL`}
          </div>
        </div>
      </div>
    </div>
  );
}
