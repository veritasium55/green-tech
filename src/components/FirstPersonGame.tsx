import {useCallback, useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {
  AMUSEMENT_PARK_BOUNDS,
  ApartmentUnitId,
  BEACH_SHOP_ITEMS,
  BeachShopItem,
  BUS_STOPS,
  BuildingKind,
  BusRouteId,
  BusStopSpec,
  CAR_PAINT_OPTIONS,
  CAR_UPGRADES,
  CITY_BUILDINGS,
  CITY_NPCS,
  CLOTHING_CATALOG,
  ClothingCategory,
  ClothingItem,
  COMBO_PARK_PASS_PRICE,
  DEFAULT_OUTFIT,
  FairgroundGameType,
  FIELD_STATIONS,
  GamePlot,
  GEAR_UPGRADES,
  HOME_UPGRADES,
  HOUSE_OPTIONS,
  HouseTierId,
  ICE_CREAM_CARTS,
  IceCreamCartSpec,
  INITIAL_MISSIONS,
  INITIAL_OWNED_TOOLS,
  INITIAL_PLOTS,
  INITIAL_TILES,
  InteriorZone,
  MissionStep,
  OutfitState,
  PARK_RIDES,
  ParkRideSpec,
  ParkShopItem,
  PestItemId,
  RESEARCHER_ROLES,
  ResearcherRole,
  RestorableTile,
  SHOP_ITEMS,
  StationKind,
  StoreKind,
  TAXI_DESTINATIONS,
  TAXI_STANDS,
  TaxiDestination,
  ThemeParkKind,
  ToolMode,
  VEHICLE_OPTIONS,
  VehicleTierId,
  WALKING_CITIZENS,
  WalkingCitizenProfile,
  WATER_PARK_BOUNDS,
  WATER_VOLUMES,
  WaterVolume,
  WORLD_PICKUPS,
} from '../game/gameData';
import {createRealisticTextures} from '../game/realisticTextures';
import {
  APT_CENTERS,
  BusStopHandle,
  buildHandheldToolMesh,
  buildRealisticWorld,
  CityBuildingHandle,
  CityNPCHandle,
  createApartmentInterior,
  createBusStopMesh,
  createCityBuildingMesh,
  createCityNPC,
  createFieldStation,
  createIceCreamCartMesh,
  createNeighborApartmentInterior,
  createPlayerHouse,
  createRealisticPlot,
  createReceptionLobbyInterior,
  createRestorablePatch,
  createStoreInterior,
  createTaxiStandMesh,
  createTaxiWaypointBeacon,
  createTrafficCarMesh,
  createVehicleObject,
  createWalkingCitizenMesh,
  createWorldPickupMesh,
  groundHeight,
  IceCreamCartHandle,
  INTERIOR_CENTER,
  LOBBY_CENTER,
  RealisticPatchHandle,
  RealisticPlotHandle,
  RealisticStationHandle,
  SimpleInteriorHandle,
  STORE_CENTERS,
  TaxiStandHandle,
  TrafficCarHandle,
  WalkingCitizenHandle,
  WorldPickupHandle,
} from '../game/realisticWorld';
import {soundFX} from '../game/soundEffects';
import {LogEntry} from '../types/ecosystem';
import {BeachModal, BeachModalVendor} from './BeachModal';
import {BitacoraModal} from './BitacoraModal';
import {CityModal, FriendshipEntry, MarketGoodsKind} from './CityModal';
import {
  ActiveRideHudState,
  AimTarget,
  GameHUD,
  SubmarineHudState,
  TransitRideHudState,
  WaterHudState,
} from './GameHUD';
import {IceCreamModal} from './IceCreamModal';
import {InventoryModal} from './InventoryModal';
import {LiveBusMarker, MapPinTarget, Minimap} from './Minimap';
import {NpcDialogueModal} from './NpcDialogueModal';
import {ParkModal} from './ParkModal';
import {ReceptionEntryZone} from './Reception';
import {SocialModal} from './SocialModal';
import {TaskBenchModal} from './TaskBenchModal';
import {TAXI_PASSENGER_NAMES, TaxiJobState, TaxiModal} from './TaxiModal';
import {WardrobeModal} from './WardrobeModal';
import {ANTI_PEST_ITEMS} from '../game/gameData';

interface FirstPersonGameProps {
  started: boolean;
  onStartGame: () => void;
  assignedApartment?: ApartmentUnitId;
  guestName?: string;
  initialRoleId?: ResearcherRole;
  initialEntryZone?: ReceptionEntryZone;
  onReturnToReception?: () => void;
}

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _rayCenter = new THREE.Vector2(0, 0);
const _rideSeatPos = new THREE.Vector3();

const TOOL_ORDER: ToolMode[] = [
  'escaner',
  'riego',
  'biocontrol',
  'sembrar',
  'azadon',
  'compost',
  'sonda',
  'muestra',
];

interface TrafficLoopSpec {
  waypoints: [number, number][];
  cars: {
    color: number;
    variant: 'sedan' | 'taxi' | 'van' | 'bus';
    routeId?: BusRouteId;
    speed: number;
    tStart: number;
  }[];
}

const AV_X = [-142, -98, -58, -22.5, 23.5, 58, 98, 142];
const AV_Z = [-140, -96, -56, -20, 20, 56, 96, 140];

// Right-hand lane traffic loops aligned to the 4-Ring 8x8 Boulevard Network (AV_X / AV_Z, ±2.5m lane offset)
const TRAFFIC_LOOPS: TrafficLoopSpec[] = [
  {
    // Ring 1 Clockwise (Ruta Bus B1 · Inner Boulevard)
    waypoints: [
      [-20.0, -17.5],
      [21.0, -17.5],
      [21.0, 17.5],
      [-20.0, 17.5],
    ],
    cars: [
      {color: 0xfacc15, variant: 'taxi', speed: 8.2, tStart: 0.05},
      {color: 0x0284c7, variant: 'bus', routeId: 'B1', speed: 7.4, tStart: 0.18},
      {color: 0x2563eb, variant: 'sedan', speed: 8.4, tStart: 0.30},
      {color: 0x059669, variant: 'van', speed: 7.8, tStart: 0.55},
      {color: 0x0284c7, variant: 'bus', routeId: 'B1', speed: 7.4, tStart: 0.68},
      {color: 0xef4444, variant: 'sedan', speed: 8.2, tStart: 0.80},
    ],
  },
  {
    // Ring 1 Counter-Clockwise (Right-hand outer lane of Ring 1)
    waypoints: [
      [-25.0, 22.5],
      [26.0, 22.5],
      [26.0, -22.5],
      [-25.0, -22.5],
    ],
    cars: [
      {color: 0xf8fafc, variant: 'sedan', speed: 8.3, tStart: 0.14},
      {color: 0xfacc15, variant: 'taxi', speed: 8.5, tStart: 0.47},
      {color: 0xd97706, variant: 'van', speed: 7.9, tStart: 0.80},
    ],
  },
  {
    // Ring 2 Clockwise (Ruta Bus B2 · Mid Boulevard)
    waypoints: [
      [-55.5, -53.5],
      [55.5, -53.5],
      [55.5, 53.5],
      [-55.5, 53.5],
    ],
    cars: [
      {color: 0x0284c7, variant: 'sedan', speed: 9.6, tStart: 0.06},
      {color: 0x10b981, variant: 'bus', routeId: 'B2', speed: 8.6, tStart: 0.19},
      {color: 0x475569, variant: 'van', speed: 8.8, tStart: 0.31},
      {color: 0xfacc15, variant: 'taxi', speed: 9.4, tStart: 0.56},
      {color: 0x10b981, variant: 'bus', routeId: 'B2', speed: 8.6, tStart: 0.69},
      {color: 0x16a34a, variant: 'sedan', speed: 9.2, tStart: 0.81},
    ],
  },
  {
    // Ring 2 Counter-Clockwise
    waypoints: [
      [-60.5, 58.5],
      [60.5, 58.5],
      [60.5, -58.5],
      [-60.5, -58.5],
    ],
    cars: [
      {color: 0xb91c1c, variant: 'sedan', speed: 9.5, tStart: 0.12},
      {color: 0x0f766e, variant: 'van', speed: 8.7, tStart: 0.45},
      {color: 0xfacc15, variant: 'taxi', speed: 9.4, tStart: 0.78},
    ],
  },
  {
    // Ring 3 Clockwise (Ruta Bus B3 · Park Boulevard)
    waypoints: [
      [-95.5, -93.5],
      [95.5, -93.5],
      [95.5, 93.5],
      [-95.5, 93.5],
    ],
    cars: [
      {color: 0x3b82f6, variant: 'sedan', speed: 11.0, tStart: 0.05},
      {color: 0xf97316, variant: 'bus', routeId: 'B3', speed: 9.8, tStart: 0.18},
      {color: 0xfacc15, variant: 'taxi', speed: 10.8, tStart: 0.30},
      {color: 0x334155, variant: 'van', speed: 9.8, tStart: 0.55},
      {color: 0xf97316, variant: 'bus', routeId: 'B3', speed: 9.8, tStart: 0.68},
      {color: 0xe11d48, variant: 'sedan', speed: 10.5, tStart: 0.80},
    ],
  },
  {
    // Ring 3 Counter-Clockwise
    waypoints: [
      [-100.5, 98.5],
      [100.5, 98.5],
      [100.5, -98.5],
      [-100.5, -98.5],
    ],
    cars: [
      {color: 0xf97316, variant: 'sedan', speed: 10.8, tStart: 0.16},
      {color: 0x047857, variant: 'van', speed: 9.7, tStart: 0.49},
      {color: 0xfacc15, variant: 'taxi', speed: 10.6, tStart: 0.82},
    ],
  },
  {
    // Ring 4 Clockwise (Outer Metro Loop: [-142, 142] x [-140, 140])
    waypoints: [
      [-139.5, -137.5],
      [139.5, -137.5],
      [139.5, 137.5],
      [-139.5, 137.5],
    ],
    cars: [
      {color: 0x6366f1, variant: 'sedan', speed: 11.8, tStart: 0.06},
      {color: 0xa855f7, variant: 'bus', routeId: 'B4', speed: 10.6, tStart: 0.16},
      {color: 0xfacc15, variant: 'taxi', speed: 11.5, tStart: 0.33},
      {color: 0x0d9488, variant: 'van', speed: 10.6, tStart: 0.56},
      {color: 0xa855f7, variant: 'bus', routeId: 'B4', speed: 10.6, tStart: 0.66},
      {color: 0xd946ef, variant: 'sedan', speed: 11.2, tStart: 0.84},
    ],
  },
  {
    // Ring 4 Counter-Clockwise
    waypoints: [
      [-144.5, 142.5],
      [144.5, 142.5],
      [144.5, -142.5],
      [-144.5, -142.5],
    ],
    cars: [
      {color: 0xeab308, variant: 'taxi', speed: 11.4, tStart: 0.18},
      {color: 0x0284c7, variant: 'sedan', speed: 11.6, tStart: 0.51},
      {color: 0x475569, variant: 'van', speed: 10.4, tStart: 0.84},
    ],
  },
];

function sampleClosedLoop(
  waypoints: [number, number][],
  distAlong: number
): {x: number; z: number; yaw: number; totalLen: number} {
  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < waypoints.length; i++) {
    const a = waypoints[i];
    const b = waypoints[(i + 1) % waypoints.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLens.push(len);
    totalLen += len;
  }
  let rem = ((distAlong % totalLen) + totalLen) % totalLen;
  for (let i = 0; i < waypoints.length; i++) {
    const len = segLens[i];
    if (rem <= len || i === waypoints.length - 1) {
      const a = waypoints[i];
      const b = waypoints[(i + 1) % waypoints.length];
      const f = len > 0 ? rem / len : 0;
      const x = a[0] + (b[0] - a[0]) * f;
      const z = a[1] + (b[1] - a[1]) * f;
      const yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
      return {x, z, yaw, totalLen};
    }
    rem -= len;
  }
  return {x: waypoints[0][0], z: waypoints[0][1], yaw: 0, totalLen};
}

function sampleOpenPath(
  pts: [number, number][],
  distAlong: number
): {x: number; z: number; yaw: number; totalLen: number; finished: boolean} {
  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen < 0.01 || pts.length < 2) {
    return {x: pts[0][0], z: pts[0][1], yaw: 0, totalLen: 0, finished: true};
  }
  if (distAlong >= totalLen) {
    const a = pts[pts.length - 2];
    const b = pts[pts.length - 1];
    const yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
    return {x: b[0], z: b[1], yaw, totalLen, finished: true};
  }
  let rem = Math.max(0, distAlong);
  for (let i = 0; i < pts.length - 1; i++) {
    const len = segLens[i];
    if (rem <= len || i === pts.length - 2) {
      const a = pts[i];
      const b = pts[i + 1];
      const f = len > 0 ? rem / len : 0;
      const yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
      return {
        x: a[0] + (b[0] - a[0]) * f,
        z: a[1] + (b[1] - a[1]) * f,
        yaw,
        totalLen,
        finished: false,
      };
    }
    rem -= len;
  }
  return {x: pts[0][0], z: pts[0][1], yaw: 0, totalLen, finished: true};
}

function nearestAvenueCoord(val: number, list: readonly number[]): number {
  let best = list[0];
  let bestD = Infinity;
  for (const c of list) {
    const d = Math.abs(val - c);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

function buildAvenueRoute(sx: number, sz: number, dx: number, dz: number): [number, number][] {
  const ax1 = nearestAvenueCoord(sx, AV_X);
  const az1 = nearestAvenueCoord(sz, AV_Z);
  const ax2 = nearestAvenueCoord(dx, AV_X);
  const az2 = nearestAvenueCoord(dz, AV_Z);
  const laneX1 = ax1 + (dx >= sx ? 2.2 : -2.2);
  const laneZ1 = az1 + (dz >= sz ? 2.2 : -2.2);
  const laneX2 = ax2 + (dx >= ax2 ? 2.2 : -2.2);
  const laneZ2 = az2 + (dz >= az2 ? 2.2 : -2.2);
  const raw: [number, number][] = [
    [sx, sz],
    [laneX1, sz],
    [laneX1, laneZ1],
    [laneX1, laneZ2],
    [laneX2, laneZ2],
    [dx, dz],
  ];
  const dedup: [number, number][] = [];
  for (const pt of raw) {
    const last = dedup[dedup.length - 1];
    if (!last || Math.hypot(pt[0] - last[0], pt[1] - last[1]) > 1.2) {
      dedup.push(pt);
    }
  }
  if (dedup.length < 2) dedup.push([dx, dz]);
  return dedup;
}

function formatHourClock(hourFloat: number): string {
  const h = Math.floor(hourFloat);
  const m = Math.floor((hourFloat - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function createInitialFriendships(): Record<string, FriendshipEntry> {
  const map: Record<string, FriendshipEntry> = {};
  for (const npc of [...CITY_NPCS, ...WALKING_CITIZENS]) {
    map[npc.id] = {
      points: npc.id === 'NPC-CAMILA' ? 15 : 0,
      topicsAsked: [],
      greetedToday: false,
    };
  }
  return map;
}

function resolveBuildingCollisions(pos: THREE.Vector3, pad: number, hasHouse: boolean): boolean {
  let hit = false;
  for (const b of CITY_BUILDINGS) {
    const hw = (b.rotY !== 0 ? b.depth : b.width) / 2 + pad;
    const hd = (b.rotY !== 0 ? b.width : b.depth) / 2 + pad;
    if (Math.abs(pos.x - b.x) < hw && Math.abs(pos.z - b.z) < hd) {
      hit = true;
      const dx = pos.x - b.x;
      const dz = pos.z - b.z;
      const penX = hw - Math.abs(dx);
      const penZ = hd - Math.abs(dz);
      if (penX < penZ) {
        pos.x += dx >= 0 ? penX : -penX;
      } else {
        pos.z += dz >= 0 ? penZ : -penZ;
      }
    }
  }
  if (hasHouse) {
    const hx = 37.5;
    const hz = 4.5;
    const hw = 4.5 + pad;
    const hd = 4.8 + pad;
    if (Math.abs(pos.x - hx) < hw && Math.abs(pos.z - hz) < hd) {
      hit = true;
      const dx = pos.x - hx;
      const dz = pos.z - hz;
      const penX = hw - Math.abs(dx);
      const penZ = hd - Math.abs(dz);
      if (penX < penZ) pos.x += dx >= 0 ? penX : -penX;
      else pos.z += dz >= 0 ? penZ : -penZ;
    }
  }
  return hit;
}

function findWaterVolume(x: number, z: number): WaterVolume | null {
  for (const vol of WATER_VOLUMES) {
    if (x >= vol.minX && x <= vol.maxX && z >= vol.minZ && z <= vol.maxZ) {
      return vol;
    }
  }
  return null;
}

function outdoorWalkHeight(x: number, z: number, curFeetY: number): number {
  const gh = groundHeight(x, z);
  // Timber Ocean Pier deck leading from boardwalk (z=152.2) out to submarine dock (z=185.8)
  if (Math.abs(x) <= 2.38 && z >= 152.2 && z <= 185.8 && curFeetY >= 0.05) {
    if (z < 154.0) {
      const rampT = THREE.MathUtils.clamp((z - 152.2) / 1.8, 0, 1);
      return Math.max(gh, THREE.MathUtils.lerp(0.14, 0.85, rampT));
    }
    return Math.max(gh, 0.85);
  }
  return gh;
}

export function FirstPersonGame({
  started,
  onStartGame,
  assignedApartment = '101',
  guestName,
  initialRoleId = 'coordinador',
  initialEntryZone = 'outdoor',
  onReturnToReception,
}: FirstPersonGameProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const startingRole =
    RESEARCHER_ROLES.find((r) => r.id === initialRoleId) ?? RESEARCHER_ROLES[3];
  const initialZoneValue: InteriorZone =
    initialEntryZone === 'apartment'
      ? (`apt_${assignedApartment}` as InteriorZone)
      : initialEntryZone === 'lobby'
        ? 'lobby'
        : 'outdoor';

  const [plots, setPlots] = useState<GamePlot[]>(INITIAL_PLOTS);
  const [tiles, setTiles] = useState<RestorableTile[]>(INITIAL_TILES);
  const [missions, setMissions] = useState<MissionStep[]>(INITIAL_MISSIONS);
  const [selectedRoleId, setSelectedRoleId] = useState<ResearcherRole>(startingRole.id);
  const [dayCount, setDayCount] = useState<number>(1);
  const [hourFloat, setHourFloat] = useState<number>(6.5);
  const [money, setMoney] = useState<number>(startingRole.startingMoney);
  const [energy, setEnergy] = useState<number>(100);
  const [houseTier, setHouseTier] = useState<HouseTierId>('none');
  const [vehicleTier, setVehicleTier] = useState<VehicleTierId>('none');
  const [vehicleHealth, setVehicleHealth] = useState<number>(100);
  const [carPaintHex, setCarPaintHex] = useState<number>(CAR_PAINT_OPTIONS[0].hex);
  const [ownedHomeUpgrades, setOwnedHomeUpgrades] = useState<string[]>([]);
  const [ownedGearUpgrades, setOwnedGearUpgrades] = useState<string[]>([]);
  const [ownedCarUpgrades, setOwnedCarUpgrades] = useState<string[]>([]);
  const [pantryFood, setPantryFood] = useState<number>(2);
  const [bankSavings, setBankSavings] = useState<number>(0);
  const [ecoGrantClaimed, setEcoGrantClaimed] = useState<boolean>(false);
  const [interiorZone, setInteriorZone] = useState<InteriorZone>(initialZoneValue);
  const [fieldStatusAlert, setFieldStatusAlert] = useState<{
    kind: 'trample' | 'traffic';
    text: string;
  } | null>(null);
  const [inVehicle, setInVehicle] = useState<boolean>(false);
  const [vehicleSpeed, setVehicleSpeed] = useState<number>(0);
  const [huertaHired, setHuertaHired] = useState<boolean>(false);
  const [fullMapOpen, setFullMapOpen] = useState<boolean>(false);
  const [gpsPin, setGpsPin] = useState<MapPinTarget | null>(null);
  const [liveBuses, setLiveBuses] = useState<LiveBusMarker[]>([]);
  const [playerYawState, setPlayerYawState] = useState<number>(
    initialEntryZone === 'outdoor' ? 0.28 : 0
  );
  const [taxiModalOpen, setTaxiModalOpen] = useState<boolean>(false);
  const [taxiModalTab, setTaxiModalTab] = useState<'bus' | 'pedir' | 'trabajar' | undefined>(
    undefined
  );
  const [taxiJob, setTaxiJob] = useState<TaxiJobState | null>(null);
  const [harvestedToday, setHarvestedToday] = useState<boolean>(false);
  const [friendships, setFriendships] = useState<Record<string, FriendshipEntry>>(
    createInitialFriendships
  );

  const [activeTool, setActiveTool] = useState<ToolMode>('escaner');
  const [inventoryOpen, setInventoryOpen] = useState<boolean>(false);
  const [ownedTools, setOwnedTools] = useState<ToolMode[]>(INITIAL_OWNED_TOOLS);
  const [equippedPestItem, setEquippedPestItem] = useState<PestItemId>('general_bio');
  const [pestStock, setPestStock] = useState<Record<PestItemId, number>>({
    general_bio: startingRole.startingBio,
    trampa_babosas: 0,
    macerado_ajo: 0,
    ortiga_neem: 0,
  });
  const [collectedPickupIds, setCollectedPickupIds] = useState<string[]>([]);
  const bioCharges =
    pestStock.general_bio +
    pestStock.trampa_babosas +
    pestStock.macerado_ajo +
    pestStock.ortiga_neem;
  const [waterCharges, setWaterCharges] = useState<number>(startingRole.startingWater);
  const [seedCount, setSeedCount] = useState<number>(startingRole.startingSeeds);
  const [compostCharges, setCompostCharges] = useState<number>(startingRole.startingCompost);
  const [probeCharges, setProbeCharges] = useState<number>(startingRole.startingProbes);
  const [sampleCount, setSampleCount] = useState<number>(0);
  const [irrigatedCount, setIrrigatedCount] = useState<number>(0);
  const [bioTreatedCount, setBioTreatedCount] = useState<number>(0);
  const [compostedCount, setCompostedCount] = useState<number>(0);
  const [biolabDone, setBiolabDone] = useState<boolean>(false);
  const [microbitDone, setMicrobitDone] = useState<boolean>(false);
  const [kitAvailable, setKitAvailable] = useState<boolean>(true);
  const [waterSavedMl, setWaterSavedMl] = useState<number>(4200);
  const [unlockedRecipes, setUnlockedRecipes] = useState<string[]>([]);
  const [playerCoord, setPlayerCoord] = useState<{x: number; z: number}>({
    x: initialEntryZone === 'outdoor' ? -2.5 : -22.5,
    z: initialEntryZone === 'outdoor' ? -1.5 : 30,
  });
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init-1',
      hourLabel: '06:30',
      category: 'alerta',
      title: `Registro completado en Recepción · Apto ${assignedApartment}`,
      detail: `${guestName ? `${guestName}: ` : ''}Unidad ${assignedApartment} asignada en Edificio Los Cedros (${startingRole.title}). Habla con la Dra. Camila Mendoza en la Huerta para contratarte o usa [M] Mapa y [T] Bus/Taxi para recorrer la ciudad.`,
    },
  ]);

  const [aimTarget, setAimTarget] = useState<AimTarget>(null);
  const [activeTaskModal, setActiveTaskModal] = useState<Exclude<StationKind, 'pump'> | null>(null);
  const [activeBuildingModal, setActiveBuildingModal] = useState<
    Exclude<BuildingKind, 'apt_entry'> | null
  >(null);
  const [activeIceCreamCart, setActiveIceCreamCart] = useState<IceCreamCartSpec | null>(null);
  const [iceCreamSalesCount, setIceCreamSalesCount] = useState<number>(0);
  const [activeDialogueNpcId, setActiveDialogueNpcId] = useState<string | null>(null);
  const [socialState, setSocialState] = useState<{
    open: boolean;
    npcId: string;
    inPerson: boolean;
  }>({open: false, npcId: 'NPC-CAMILA', inPerson: false});
  const [bitacoraOpen, setBitacoraOpen] = useState<boolean>(false);
  const [parkPasses, setParkPasses] = useState<Record<ThemeParkKind, boolean>>({
    amusement: false,
    water: false,
  });
  const [activeParkModal, setActiveParkModal] = useState<ThemeParkKind | null>(null);
  const [parkModalTab, setParkModalTab] = useState<'tickets' | 'rides' | 'shop' | 'games' | null>(null);
  const [parkModalGame, setParkModalGame] = useState<FairgroundGameType | null>(null);
  const [wardrobeOpen, setWardrobeOpen] = useState<boolean>(false);
  const [wardrobeTab, setWardrobeTab] = useState<'all' | ClothingCategory>('all');
  const [ownedClothingIds, setOwnedClothingIds] = useState<string[]>(['jn-01', 'tp-01', 'sh-01']);
  const [equippedOutfit, setEquippedOutfit] = useState<OutfitState>(DEFAULT_OUTFIT);
  const [beachVendor, setBeachVendor] = useState<BeachModalVendor | null>(null);
  const [rentedBeachTent, setRentedBeachTent] = useState<boolean>(false);
  const [hasDivingGoggles, setHasDivingGoggles] = useState<boolean>(false);
  const [hasSwimFins, setHasSwimFins] = useState<boolean>(false);
  const [hasProTank, setHasProTank] = useState<boolean>(false);
  const [hasSubmarinePass, setHasSubmarinePass] = useState<boolean>(false);
  const [inSubmarine, setInSubmarine] = useState<boolean>(false);
  const [subFloodlights, setSubFloodlights] = useState<boolean>(true);
  const [waterHudState, setWaterHudState] = useState<WaterHudState | null>(null);
  const [submarineHudState, setSubmarineHudState] = useState<SubmarineHudState | null>(null);
  const [transitRideHud, setTransitRideHud] = useState<TransitRideHudState | null>(null);
  const [activeRideHud, setActiveRideHud] = useState<ActiveRideHudState | null>(null);
  const [isPointerLocked, setIsPointerLocked] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const activeRole =
    RESEARCHER_ROLES.find((r) => r.id === selectedRoleId) ?? RESEARCHER_ROLES[3];

  const plotsRef = useRef(plots);
  plotsRef.current = plots;
  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;
  const hourRef = useRef(hourFloat);
  hourRef.current = hourFloat;
  const huertaHiredRef = useRef(huertaHired);
  huertaHiredRef.current = huertaHired;
  const houseTierRef = useRef(houseTier);
  houseTierRef.current = houseTier;
  const vehicleTierRef = useRef(vehicleTier);
  vehicleTierRef.current = vehicleTier;
  const vehicleHealthRef = useRef(vehicleHealth);
  vehicleHealthRef.current = vehicleHealth;
  const carPaintRef = useRef(carPaintHex);
  carPaintRef.current = carPaintHex;
  const ownedHomeUpgradesRef = useRef(ownedHomeUpgrades);
  ownedHomeUpgradesRef.current = ownedHomeUpgrades;
  const ownedGearUpgradesRef = useRef(ownedGearUpgrades);
  ownedGearUpgradesRef.current = ownedGearUpgrades;
  const ownedCarUpgradesRef = useRef(ownedCarUpgrades);
  ownedCarUpgradesRef.current = ownedCarUpgrades;
  const interiorZoneRef = useRef<InteriorZone>('outdoor');
  interiorZoneRef.current = interiorZone;
  const zoneTransitionRef = useRef<{
    targetZone: InteriorZone;
    fromDirectHome?: boolean;
    returningFromApt?: '101' | '102' | '201' | '202';
  } | null>(null);
  const entered101DirectRef = useRef<boolean>(false);
  const interiorReturnRef = useRef<{x: number; z: number; yaw: number; pitch: number}>({
    x: -22.5,
    z: 30,
    yaw: Math.PI / 2,
    pitch: -0.04,
  });

  const inVehicleRef = useRef(inVehicle);
  inVehicleRef.current = inVehicle;
  const parkPassesRef = useRef(parkPasses);
  parkPassesRef.current = parkPasses;
  const activeRideRef = useRef<{
    id: string;
    parkKind: ThemeParkKind;
    name: string;
    lastSeatYaw: number | null;
    exitTriggered: boolean;
  } | null>(null);
  const pendingBoardRideRef = useRef<ParkRideSpec | null>(null);
  const transitRideRef = useRef<{
    mode: 'bus' | 'taxi';
    phase: 'approaching' | 'riding';
    approachPts: [number, number][];
    approachDist: number;
    routePts: [number, number][];
    routeDist: number;
    routeLabel: string;
    destName: string;
    destX: number;
    destZ: number;
    destYaw: number;
    speedMult: 1 | 2 | 4;
    pauseTimer: number;
    visitedStops: Set<string>;
    exitNow: boolean;
    onArriveSummary: string;
  } | null>(null);
  const taxiJobRef = useRef<TaxiJobState | null>(taxiJob);
  taxiJobRef.current = taxiJob;
  const taxiTeleportRef = useRef<{x: number; z: number; yaw: number} | null>(null);
  const loanerTaxiSpawnRef = useRef<boolean>(false);
  const onTaxiMilestoneReachedRef = useRef<() => void>(() => {});
  const exitVehicleTriggerRef = useRef(false);
  const enterVehicleTriggerRef = useRef(false);
  const rentedBeachTentRef = useRef(rentedBeachTent);
  rentedBeachTentRef.current = rentedBeachTent;
  const hasDivingGogglesRef = useRef(hasDivingGoggles);
  hasDivingGogglesRef.current = hasDivingGoggles;
  const hasSwimFinsRef = useRef(hasSwimFins);
  hasSwimFinsRef.current = hasSwimFins;
  const hasProTankRef = useRef(hasProTank);
  hasProTankRef.current = hasProTank;
  const hasSubmarinePassRef = useRef(hasSubmarinePass);
  hasSubmarinePassRef.current = hasSubmarinePass;
  const inSubmarineRef = useRef(inSubmarine);
  inSubmarineRef.current = inSubmarine;
  const subFloodlightsRef = useRef(subFloodlights);
  subFloodlightsRef.current = subFloodlights;
  const enterSubmarineRef = useRef(false);
  const exitSubmarineRef = useRef(false);
  const pausedRef = useRef(false);
  pausedRef.current =
    !started ||
    fullMapOpen ||
    inventoryOpen ||
    wardrobeOpen ||
    Boolean(beachVendor) ||
    Boolean(activeTaskModal) ||
    Boolean(activeBuildingModal) ||
    Boolean(activeIceCreamCart) ||
    Boolean(activeDialogueNpcId) ||
    Boolean(activeParkModal) ||
    taxiModalOpen ||
    bitacoraOpen ||
    socialState.open;
  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const ownedToolsRef = useRef<ToolMode[]>(ownedTools);
  ownedToolsRef.current = ownedTools;
  const equippedPestItemRef = useRef<PestItemId>(equippedPestItem);
  equippedPestItemRef.current = equippedPestItem;
  const pestStockRef = useRef<Record<PestItemId, number>>(pestStock);
  pestStockRef.current = pestStock;
  const collectedPickupIdsRef = useRef<string[]>(collectedPickupIds);
  collectedPickupIdsRef.current = collectedPickupIds;
  const aimTargetRef = useRef<AimTarget>(null);
  aimTargetRef.current = aimTarget;
  const buttonMoveRef = useRef({forward: 0, strafe: 0});
  const swingTimeRef = useRef(0);
  const burstRef = useRef<{pos: THREE.Vector3; color: number; age: number} | null>(null);
  const awardedMissionsRef = useRef<Set<string>>(new Set());
  const neighborBonusUsedRef = useRef<Set<string>>(new Set());
  const onTrampleStepRef = useRef<(mode: 'foot' | 'car', plotId: string | null) => void>(
    () => {}
  );
  const onTrafficImpactRef = useRef<() => void>(() => {});
  const onCarCrashRef = useRef<
    (rawDmg: number, energyLoss: number, speedKmh: number, reason: string) => void
  >(() => {});

  const friendsCount = [...CITY_NPCS, ...WALKING_CITIZENS].filter(
    (n) => (friendships[n.id]?.points ?? 0) >= 30
  ).length;

  const earnWorkPay = useCallback(
    (baseCop: number, roleBoostMatch: boolean) => {
      const camilaBonus = (friendships['NPC-CAMILA']?.points ?? 0) >= 60 ? 1.15 : 1;
      const guideBonus = ownedGearUpgradesRef.current.includes('gear_field_guide') ? 1.15 : 1;
      const roleMult = roleBoostMatch ? 1.2 : 1;
      const earned = Math.round(baseCop * camilaBonus * guideBonus * roleMult);
      setMoney((m) => m + earned);
      return earned;
    },
    [friendships]
  );

  const spendWorkEnergy = useCallback((baseCost: number) => {
    const hasStamina = ownedGearUpgradesRef.current.includes('gear_stamina');
    const actualCost = hasStamina ? Math.max(1, Math.round(baseCost * 0.65)) : baseCost;
    setEnergy((e) => Math.max(0, e - actualCost));
  }, []);

  const appendLog = useCallback(
    (category: LogEntry['category'], title: string, detail: string, sectorId?: string) => {
      setLogs((prev) => [
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          hourLabel: formatHourClock(hourFloat),
          category,
          sectorId,
          title,
          detail,
        },
        ...prev,
      ]);
    },
    [hourFloat]
  );

  const unlockTool = useCallback((tool: ToolMode) => {
    setOwnedTools((prev) => (prev.includes(tool) ? prev : [...prev, tool]));
  }, []);

  const addPestSupply = useCallback((itemId: PestItemId, delta: number) => {
    setPestStock((prev) => ({
      ...prev,
      [itemId]: Math.max(0, (prev[itemId] ?? 0) + delta),
    }));
  }, []);

  const selectOwnedTool = useCallback((tool: ToolMode) => {
    if (!ownedToolsRef.current.includes(tool)) {
      soundFX.playAlertTone();
      if (document.pointerLockElement) document.exitPointerLock();
      setInventoryOpen(true);
      return;
    }
    soundFX.playMicrobitA();
    setActiveTool(tool);
  }, []);

  const selectOwnedToolRef = useRef(selectOwnedTool);
  selectOwnedToolRef.current = selectOwnedTool;

  useEffect(() => {
    if (!huertaHired) return;

    const scannedCount = plots.filter((p) => p.scanned).length;
    const probedCount = plots.filter((p) => p.mulched).length;
    const viableCount = plots.filter((p) => p.status === 'viable').length;
    const tilledOrPlantedCount = tiles.filter((t) => t.state !== 'brittle').length;
    const plantedCount = tiles.filter((t) => t.state === 'planted').length;

    let newlyEarned = 0;

    setMissions((prev) =>
      prev.map((m) => {
        let progress = m.progress;
        if (m.id === 'scan_pests') progress = scannedCount;
        else if (m.id === 'calibrate_microbit') progress = microbitDone ? 1 : 0;
        else if (m.id === 'collect_samples') progress = sampleCount;
        else if (m.id === 'craft_biocontrol') progress = biolabDone ? 1 : 0;
        else if (m.id === 'treat_pests') progress = bioTreatedCount;
        else if (m.id === 'apply_compost') progress = compostedCount;
        else if (m.id === 'irrigate_three') progress = irrigatedCount;
        else if (m.id === 'install_probes') progress = probedCount;
        else if (m.id === 'make_friends') progress = friendsCount;
        else if (m.id === 'till_brittle') progress = tilledOrPlantedCount;
        else if (m.id === 'plant_patches') progress = plantedCount;
        else if (m.id === 'buy_house_goal') progress = houseTier !== 'none' ? 1 : 0;
        else if (m.id === 'buy_car_goal') progress = vehicleTier !== 'none' ? 1 : 0;
        else if (m.id === 'save_valley') progress = viableCount;

        const completed = m.completed || progress >= m.target;
        if (completed && !awardedMissionsRef.current.has(m.id)) {
          awardedMissionsRef.current.add(m.id);
          newlyEarned += m.rewardCop;
          soundFX.playHealChime();
        }
        return {...m, progress, completed};
      })
    );

    if (newlyEarned > 0) {
      setMoney((m) => m + newlyEarned);
    }
  }, [
    huertaHired,
    plots,
    tiles,
    sampleCount,
    irrigatedCount,
    bioTreatedCount,
    compostedCount,
    biolabDone,
    microbitDone,
    friendsCount,
    houseTier,
    vehicleTier,
  ]);

  const transitionToZone = useCallback(
    (
      targetZone: InteriorZone,
      opts?: {fromDirectHome?: boolean; returningFromApt?: '101' | '102' | '201' | '202'}
    ) => {
      if (inVehicleRef.current) return;
      if (document.pointerLockElement) document.exitPointerLock();
      setActiveBuildingModal(null);
      if (targetZone === 'apt_101' && opts?.fromDirectHome) {
        entered101DirectRef.current = true;
      } else if (targetZone === 'lobby') {
        entered101DirectRef.current = false;
      }
      zoneTransitionRef.current = {targetZone, ...opts};
      interiorZoneRef.current = targetZone;
      setInteriorZone(targetZone);
      soundFX.playDoorOpen();
    },
    []
  );

  const handleEnterInterior = useCallback(() => {
    transitionToZone('apt_101', {fromDirectHome: true});
  }, [transitionToZone]);

  const handleExitInterior = useCallback(() => {
    const cur = interiorZoneRef.current;
    if (cur === 'outdoor') return;
    if (cur === 'apt_102' || cur === 'apt_201' || cur === 'apt_202') {
      const aptId = cur.replace('apt_', '') as '102' | '201' | '202';
      transitionToZone('lobby', {returningFromApt: aptId});
      return;
    }
    if (cur === 'apt_101' && !entered101DirectRef.current) {
      transitionToZone('lobby', {returningFromApt: '101'});
      return;
    }
    transitionToZone('outdoor');
  }, [transitionToZone]);

  const handleExitVehicle = useCallback(() => {
    if (!inVehicleRef.current) return;
    exitVehicleTriggerRef.current = true;
    setInVehicle(false);
    setVehicleSpeed(0);
    soundFX.playMicrobitA();
  }, []);

  const handleRestAtHome = useCallback(() => {
    setDayCount((d) => d + 1);
    setHourFloat(6.5);
    setEnergy(100);
    setHarvestedToday(false);
    neighborBonusUsedRef.current.clear();
    setFriendships((prev) => {
      const next: Record<string, FriendshipEntry> = {};
      for (const [k, v] of Object.entries(prev)) {
        next[k] = {...v, greetedToday: false};
      }
      return next;
    });

    if (houseTierRef.current === 'duplex') {
      setWaterCharges((c) => c + 2);
      addPestSupply('general_bio', 1);
    } else if (houseTierRef.current === 'casa_jardin') {
      setSeedCount((s) => s + 2);
      setCompostCharges((c) => c + 2);
    } else if (houseTierRef.current === 'villa_solar') {
      setWaterCharges((c) => c + 3);
      addPestSupply('general_bio', 2);
      setProbeCharges((p) => p + 1);
    }
    if (ownedGearUpgradesRef.current.includes('gear_backpack')) {
      setWaterCharges((c) => c + 1);
      addPestSupply('general_bio', 1);
      setCompostCharges((c) => c + 1);
    }
    if (ownedHomeUpgradesRef.current.includes('home_battery')) {
      setMoney((m) => m + 18000);
    }

    let interestEarned = 0;
    if (bankSavings > 0) {
      interestEarned = Math.round(bankSavings * 0.08);
      setBankSavings((prev) => prev + Math.round(prev * 0.08));
    }

    appendLog(
      'observacion',
      `Amanecer del Día ${dayCount + 1}`,
      interestEarned > 0
        ? `Descansaste en tu vivienda. Energía al 100 %, mercado renovado e interés bancario (+$${interestEarned.toLocaleString('es-CO')} COP).`
        : 'Descansaste en tu vivienda. Energía al 100 %, mercado renovado y bonos residenciales entregados.'
    );
    setActiveBuildingModal(null);
  }, [dayCount, bankSavings, appendLog, addPestSupply]);

  const buildRandomTaxiJob = useCallback(
    (fromX: number, fromZ: number, usingLoanerTaxi: boolean, completedTrips: number): TaxiJobState => {
      const candidates = TAXI_DESTINATIONS.filter(
        (d) => Math.hypot(d.x - fromX, d.z - fromZ) > 22
      );
      const pickupPool = candidates.length > 0 ? candidates : TAXI_DESTINATIONS;
      const pickup = pickupPool[Math.floor(Math.random() * pickupPool.length)];
      const dropPool = TAXI_DESTINATIONS.filter(
        (d) => d.id !== pickup.id && Math.hypot(d.x - pickup.x, d.z - pickup.z) > 42
      );
      const fallbackDropPool = TAXI_DESTINATIONS.filter((d) => d.id !== pickup.id);
      const chosenPool = dropPool.length > 0 ? dropPool : fallbackDropPool;
      const dropoff = chosenPool[Math.floor(Math.random() * chosenPool.length)];
      const tripDist = Math.hypot(dropoff.x - pickup.x, dropoff.z - pickup.z);
      const fareCop = Math.min(
        40000,
        Math.max(24000, Math.round((tripDist * 450) / 1000) * 1000)
      );
      const passengerName =
        TAXI_PASSENGER_NAMES[Math.floor(Math.random() * TAXI_PASSENGER_NAMES.length)];
      return {
        active: true,
        phase: 'pickup',
        passengerName,
        pickupName: pickup.name,
        pickupX: pickup.x,
        pickupZ: pickup.z,
        dropoffName: dropoff.name,
        dropoffX: dropoff.x,
        dropoffZ: dropoff.z,
        fareCop,
        usingLoanerTaxi,
        completedTrips,
      };
    },
    []
  );

  const handleHireAtGarden = useCallback(() => {
    if (huertaHiredRef.current) return;
    setHuertaHired(true);
    soundFX.playHealChime();
    appendLog(
      'intervencion',
      'Contrato activado en Huerta Central',
      'La Dra. Camila Mendoza te integró al equipo técnico. Ya puedes ver y completar las tareas de la huerta.'
    );
  }, [appendLog]);

  const handleTakeBus = useCallback(
    (stop: BusStopSpec, fareCop: number) => {
      if (money < fareCop) {
        soundFX.playAlertTone();
        return;
      }
      setMoney((m) => m - fareCop);
      if (inVehicleRef.current) {
        inVehicleRef.current = false;
        setInVehicle(false);
        setVehicleSpeed(0);
      }
      const startPt: [number, number] =
        interiorZoneRef.current !== 'outdoor'
          ? [interiorReturnRef.current.x, interiorReturnRef.current.z]
          : [playerCoord.x, playerCoord.z];
      if (interiorZoneRef.current !== 'outdoor') {
        interiorZoneRef.current = 'outdoor';
        setInteriorZone('outdoor');
        taxiTeleportRef.current = {
          x: startPt[0],
          z: startPt[1],
          yaw: interiorReturnRef.current.yaw,
        };
      }
      const axNear = nearestAvenueCoord(startPt[0], AV_X);
      const azNear = nearestAvenueCoord(startPt[1], AV_Z);
      const approachOrigin: [number, number] =
        Math.abs(startPt[0] - axNear) <= Math.abs(startPt[1] - azNear)
          ? [axNear + 2.2, startPt[1] + (stop.boardZ >= startPt[1] ? -22 : 22)]
          : [startPt[0] + (stop.boardX >= startPt[0] ? -22 : 22), azNear + 2.2];
      const approachPts: [number, number][] = [
        approachOrigin,
        [startPt[0], startPt[1]],
      ];
      const routePts = buildAvenueRoute(startPt[0], startPt[1], stop.boardX, stop.boardZ);
      const routeCode = `Ruta ${stop.routeIds.join('/')}`;
      transitRideRef.current = {
        mode: 'bus',
        phase: 'approaching',
        approachPts,
        approachDist: 0,
        routePts,
        routeDist: 0,
        routeLabel: routeCode,
        destName: stop.name,
        destX: stop.boardX,
        destZ: stop.boardZ,
        destYaw: stop.boardYaw,
        speedMult: 1,
        pauseTimer: 0,
        visitedStops: new Set(),
        exitNow: false,
        onArriveSummary: `${routeCode} te llevó por las avenidas hasta ${stop.name} (${stop.district}).`,
      };
      setTransitRideHud({
        mode: 'bus',
        phase: 'approaching',
        routeLabel: routeCode,
        destName: stop.name,
        progressPct: 0,
        speedMult: 1,
      });
      setTaxiModalOpen(false);
      soundFX.playMicrobitB();
      appendLog(
        'observacion',
        `Bus Urbano ${routeCode} solicitado (-$${fareCop.toLocaleString('es-CO')} COP)`,
        `El bus está llegando a tu ubicación para llevarte en vivo hasta ${stop.name}.`
      );
    },
    [money, playerCoord.x, playerCoord.z, appendLog]
  );

  const handleTakeTaxi = useCallback(
    (dest: TaxiDestination, fareCop: number) => {
      if (money < fareCop) {
        soundFX.playAlertTone();
        return;
      }
      setMoney((m) => m - fareCop);
      if (inVehicleRef.current) {
        inVehicleRef.current = false;
        setInVehicle(false);
        setVehicleSpeed(0);
      }
      const startPt: [number, number] =
        interiorZoneRef.current !== 'outdoor'
          ? [interiorReturnRef.current.x, interiorReturnRef.current.z]
          : [playerCoord.x, playerCoord.z];
      if (interiorZoneRef.current !== 'outdoor') {
        interiorZoneRef.current = 'outdoor';
        setInteriorZone('outdoor');
        taxiTeleportRef.current = {
          x: startPt[0],
          z: startPt[1],
          yaw: interiorReturnRef.current.yaw,
        };
      }
      const axNear = nearestAvenueCoord(startPt[0], AV_X);
      const azNear = nearestAvenueCoord(startPt[1], AV_Z);
      const approachOrigin: [number, number] =
        Math.abs(startPt[0] - axNear) <= Math.abs(startPt[1] - azNear)
          ? [axNear + 2.2, startPt[1] + (dest.z >= startPt[1] ? -20 : 20)]
          : [startPt[0] + (dest.x >= startPt[0] ? -20 : 20), azNear + 2.2];
      const approachPts: [number, number][] = [
        approachOrigin,
        [startPt[0], startPt[1]],
      ];
      const routePts = buildAvenueRoute(startPt[0], startPt[1], dest.x, dest.z);
      transitRideRef.current = {
        mode: 'taxi',
        phase: 'approaching',
        approachPts,
        approachDist: 0,
        routePts,
        routeDist: 0,
        routeLabel: 'Taxi Urbano Amarillo',
        destName: dest.name,
        destX: dest.x,
        destZ: dest.z,
        destYaw: dest.yaw,
        speedMult: 1,
        pauseTimer: 0,
        visitedStops: new Set(),
        exitNow: false,
        onArriveSummary: `El taxi te llevó por las avenidas hasta ${dest.name} (${dest.district}).`,
      };
      setTransitRideHud({
        mode: 'taxi',
        phase: 'approaching',
        routeLabel: 'Taxi Urbano Amarillo',
        destName: dest.name,
        progressPct: 0,
        speedMult: 1,
      });
      setTaxiModalOpen(false);
      soundFX.playMicrobitB();
      appendLog(
        'observacion',
        `Taxi solicitado hacia ${dest.name} (-$${fareCop.toLocaleString('es-CO')} COP)`,
        `El taxi amarillo viene en camino a recogerte para recorrer la ciudad hasta ${dest.district}.`
      );
    },
    [money, playerCoord.x, playerCoord.z, appendLog]
  );

  const handleStartTaxiShift = useCallback(() => {
    const needsLoaner = vehicleTierRef.current === 'none';
    if (needsLoaner) {
      loanerTaxiSpawnRef.current = true;
    } else if (!inVehicleRef.current) {
      enterVehicleTriggerRef.current = true;
      setInVehicle(true);
    }
    const nextJob = buildRandomTaxiJob(playerCoord.x, playerCoord.z, needsLoaner, 0);
    setTaxiJob(nextJob);
    setTaxiModalOpen(false);
    soundFX.playHealChime();
    appendLog(
      'intervencion',
      'Turno de Taxi Iniciado',
      `Recoge a ${nextJob.passengerName} en ${nextJob.pickupName} rumbo a ${nextJob.dropoffName} ($${nextJob.fareCop.toLocaleString('es-CO')} COP).`
    );
  }, [buildRandomTaxiJob, playerCoord.x, playerCoord.z, appendLog]);

  const handleStopTaxiShift = useCallback(() => {
    const wasLoaner = Boolean(taxiJobRef.current?.usingLoanerTaxi);
    setTaxiJob(null);
    if (wasLoaner && inVehicleRef.current) {
      exitVehicleTriggerRef.current = true;
      setInVehicle(false);
      setVehicleSpeed(0);
    }
    soundFX.playMicrobitA();
    appendLog(
      'observacion',
      'Turno de Taxi Finalizado',
      wasLoaner
        ? 'Devolviste el Taxi Urbano Amarillo de la cooperativa.'
        : 'Finalizaste tu jornada de conductor de taxi.'
    );
  }, [appendLog]);

  onTaxiMilestoneReachedRef.current = () => {
    const job = taxiJobRef.current;
    if (!job || !job.active) return;
    if (job.phase === 'pickup') {
      soundFX.playScanSuccess();
      setTaxiJob((prev) => (prev ? {...prev, phase: 'dropoff'} : null));
      appendLog(
        'observacion',
        `Pasajero abordado: ${job.passengerName}`,
        `Lleva a ${job.passengerName} hacia ${job.dropoffName} (tarifa $${job.fareCop.toLocaleString('es-CO')} COP).`
      );
    } else {
      soundFX.playHealChime();
      const paid = job.fareCop;
      setMoney((m) => m + paid);
      const totalDone = job.completedTrips + 1;
      const nextJob = buildRandomTaxiJob(
        job.dropoffX,
        job.dropoffZ,
        job.usingLoanerTaxi,
        totalDone
      );
      setTaxiJob(nextJob);
      appendLog(
        'intervencion',
        `Carrera #${totalDone} completada (+$${paid.toLocaleString('es-CO')} COP)`,
        `Dejaste a ${job.passengerName} en ${job.dropoffName}. Nuevo servicio: ${nextJob.passengerName} en ${nextJob.pickupName}.`
      );
    }
  };

  const handleTriggerAction = useCallback(() => {
    if (activeRideRef.current) {
      activeRideRef.current.exitTriggered = true;
      return;
    }
    if (transitRideRef.current) {
      transitRideRef.current.exitNow = true;
      return;
    }
    if (inSubmarineRef.current) {
      exitSubmarineRef.current = true;
      setInSubmarine(false);
      return;
    }
    if (inVehicleRef.current) {
      handleExitVehicle();
      return;
    }
    const target = aimTargetRef.current;
    if (!target || pausedRef.current) return;

    swingTimeRef.current = 0.25;

    if (target.kind === 'lobby_exit') {
      transitionToZone('outdoor');
      return;
    }

    if (target.kind === 'apt_door') {
      const nextZone: InteriorZone = `apt_${target.aptId}`;
      transitionToZone(nextZone);
      return;
    }

    if (target.kind === 'neighbor_exit') {
      transitionToZone('lobby', {
        returningFromApt: target.aptId as '102' | '201' | '202',
      });
      return;
    }

    if (target.kind === 'neighbor_interact') {
      if (neighborBonusUsedRef.current.has(target.aptId)) {
        soundFX.playMicrobitA();
        return;
      }
      neighborBonusUsedRef.current.add(target.aptId);
      soundFX.playHealChime();
      const npcId =
        target.aptId === '102'
          ? 'NPC-ELENA'
          : target.aptId === '201'
            ? 'NPC-DIEGO'
            : 'NPC-NATALIA';
      setFriendships((prev) => ({
        ...prev,
        [npcId]: {
          ...(prev[npcId] ?? {points: 0, topicsAsked: [], greetedToday: false}),
          points: Math.min(100, (prev[npcId]?.points ?? 0) + 6),
        },
      }));
      if (target.aptId === '102') {
        setEnergy((e) => Math.min(100, e + 30));
        appendLog(
          'intervencion',
          'Visita gastronómica en Apto 102 (Elena Morales)',
          'Compartiste ensalada orgánica casera (+30 % energía y +6 pts amistad).'
        );
      } else if (target.aptId === '201') {
        setProbeCharges((p) => p + 1);
        appendLog(
          'intervencion',
          'Laboratorio Micro:bit en Apto 201 (Diego Salazar)',
          'Probaste el prototipo de telemetría y recibiste +1 Sonda P0 extra (+6 pts amistad).'
        );
      } else {
        setSeedCount((s) => s + 2);
        appendLog(
          'intervencion',
          'Invernadero interior en Apto 202 (Natalia Rojas)',
          'Recibiste +2 plántulas florales listas para sembrar (+6 pts amistad).'
        );
      }
      return;
    }

    if (target.kind === 'store_exit') {
      transitionToZone('outdoor');
      return;
    }

    if (target.kind === 'store_counter') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      if (target.storeKind === 'fashion') {
        setWardrobeTab('all');
        setWardrobeOpen(true);
      } else {
        setActiveBuildingModal(target.storeKind);
      }
      return;
    }

    if (target.kind === 'fashion_probador') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setWardrobeTab('jeans');
      setWardrobeOpen(true);
      return;
    }

    if (target.kind === 'interior_exit') {
      handleExitInterior();
      return;
    }

    if (target.kind === 'interior_bed') {
      if (houseTierRef.current !== 'none') {
        soundFX.playHealChime();
        handleRestAtHome();
      } else {
        soundFX.playMicrobitB();
        setEnergy((e) => Math.min(90, e + 35));
        appendLog(
          'observacion',
          'Siesta de descanso en el departamento modelo',
          'Recuperaste +35 % de energía. Compra tu propio departamento o casa en Vivienda Verde para dormir toda la noche.'
        );
      }
      return;
    }

    if (target.kind === 'interior_kitchen') {
      if (pantryFood > 0) {
        soundFX.playHealChime();
        setPantryFood((f) => f - 1);
        const boost = ownedHomeUpgradesRef.current.includes('home_espresso') ? 85 : 60;
        setEnergy((e) => Math.min(100, e + boost));
        appendLog(
          'observacion',
          'Almuerzo casero preparado en cocina',
          `Usaste 1 ración de tu despensa (+${boost} % energía).`
        );
      } else if (ownedHomeUpgradesRef.current.includes('home_espresso')) {
        soundFX.playMicrobitB();
        setEnergy((e) => Math.min(100, e + 35));
      } else {
        soundFX.playMicrobitA();
        setEnergy((e) => Math.min(100, e + 15));
      }
      return;
    }

    if (target.kind === 'interior_desk') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setActiveBuildingModal('market');
      return;
    }

    if (target.kind === 'npc') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setActiveDialogueNpcId(target.npc.id);
      return;
    }

    if (target.kind === 'walking_citizen') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setActiveDialogueNpcId(target.citizen.id);
      return;
    }

    if (target.kind === 'icecream_cart') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setActiveIceCreamCart(target.cart);
      return;
    }

    if (target.kind === 'building') {
      if (target.building.kind === 'apt_entry') {
        transitionToZone('lobby');
        return;
      }
      if (target.building.kind !== 'home') {
        const storeZone: InteriorZone = `store_${target.building.kind as StoreKind}`;
        transitionToZone(storeZone);
        return;
      }
      return;
    }

    if (target.kind === 'house') {
      if (houseTierRef.current !== 'none') {
        transitionToZone('apt_101', {fromDirectHome: true});
      } else {
        if (document.pointerLockElement) document.exitPointerLock();
        soundFX.playMicrobitB();
        setActiveBuildingModal('home');
      }
      return;
    }

    if (target.kind === 'taxi_stand' || target.kind === 'taxi_cab') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setTaxiModalTab('pedir');
      setTaxiModalOpen(true);
      return;
    }

    if (target.kind === 'bus_stop' || target.kind === 'bus_vehicle') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setTaxiModalTab('bus');
      setTaxiModalOpen(true);
      return;
    }

    if (target.kind === 'park_booth') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setParkModalTab(null);
      setParkModalGame(null);
      setActiveParkModal(target.parkKind);
      return;
    }

    if (target.kind === 'park_game') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setParkModalTab('games');
      setParkModalGame(target.gameType);
      setActiveParkModal(target.parkKind);
      return;
    }

    if (target.kind === 'beach_kiosk') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setBeachVendor('tents');
      return;
    }

    if (target.kind === 'beach_dive_shop') {
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setBeachVendor('diving');
      return;
    }

    if (target.kind === 'beach_sub_dock') {
      if (!hasSubmarinePassRef.current) {
        if (document.pointerLockElement) document.exitPointerLock();
        soundFX.playAlertTone();
        setBeachVendor('diving');
        appendLog(
          'alerta',
          'Licencia requerida para el Mini-Submarino',
          'Compra la Licencia del Mini-Submarino Amarillo en Tienda Coral Azul para sumergirte a -11 m.'
        );
        return;
      }
      enterSubmarineRef.current = true;
      setInSubmarine(true);
      soundFX.playHealChime();
      return;
    }

    if (target.kind === 'park_ride') {
      if (!parkPassesRef.current[target.parkKind]) {
        if (document.pointerLockElement) document.exitPointerLock();
        soundFX.playAlertTone();
        setParkModalTab(null);
        setParkModalGame(null);
        setActiveParkModal(target.parkKind);
        appendLog(
          'alerta',
          'Necesitas manilla de ingreso al parque',
          `Compra tu manilla en Taquilla para subir a ${target.name}.`
        );
        return;
      }
      const rideSpec = PARK_RIDES.find((r) => r.id === target.id);
      if (rideSpec) {
        pendingBoardRideRef.current = rideSpec;
        soundFX.playHealChime();
      }
      return;
    }

    if (target.kind === 'vehicle') {
      if (vehicleTierRef.current === 'none' && !taxiJobRef.current?.usingLoanerTaxi) return;
      enterVehicleTriggerRef.current = true;
      setInVehicle(true);
      soundFX.playHealChime();
      return;
    }

    if (target.kind === 'world_pickup') {
      const pk = target.pickup;
      if (collectedPickupIdsRef.current.includes(pk.id)) return;
      soundFX.playHealChime();
      burstRef.current = {
        pos: new THREE.Vector3(pk.x, groundHeight(pk.x, pk.z) + 0.65, pk.z),
        color: pk.accentColor,
        age: 0,
      };
      setCollectedPickupIds((prev) => (prev.includes(pk.id) ? prev : [...prev, pk.id]));
      if (pk.unlockTool) {
        unlockTool(pk.unlockTool);
        setActiveTool(pk.unlockTool);
      }
      if (pk.pestItemId) {
        addPestSupply(pk.pestItemId, pk.amount);
        if (pk.pestItemId !== 'general_bio') {
          setEquippedPestItem(pk.pestItemId);
        }
      }
      if (pk.supplyKind === 'water') setWaterCharges((c) => c + pk.amount);
      if (pk.supplyKind === 'seeds') setSeedCount((s) => s + pk.amount);
      if (pk.supplyKind === 'compost') setCompostCharges((c) => c + pk.amount);
      if (pk.supplyKind === 'probes') setProbeCharges((p) => p + pk.amount);
      appendLog(
        'intervencion',
        `Recogido en huerta: ${pk.name}`,
        `${pk.subtitle}. Gestiona y equipa tus herramientas e insumos con la tecla [I].`
      );
      return;
    }

    if (target.kind === 'station') {
      if (target.station.kind === 'pump') {
        soundFX.playWaterSpray();
        setWaterCharges((c) => c + 5);
        setSeedCount((s) => s + 3);
        setProbeCharges((p) => p + 1);
        appendLog(
          'intervencion',
          'Recarga en Estación de Bombeo',
          'Se abasteció el tanque de riego por goteo medido en mililitros junto a plántulas y sonda.'
        );
        return;
      }
      if (document.pointerLockElement) document.exitPointerLock();
      soundFX.playMicrobitB();
      setActiveTaskModal(target.station.kind);
      return;
    }

    const tool = activeToolRef.current;
    if (!ownedToolsRef.current.includes(tool)) {
      soundFX.playAlertTone();
      if (document.pointerLockElement) document.exitPointerLock();
      setInventoryOpen(true);
      return;
    }
    if (tool !== 'escaner' && energy < 4) {
      soundFX.playAlertTone();
      return;
    }

    if (target.kind === 'tile') {
      const tile = target.tile;
      if (tile.state === 'planted') {
        if (tile.bloomBoost >= 0.98) {
          soundFX.playMicrobitB();
          return;
        }
        if (tool === 'riego') {
          if (waterCharges <= 0) {
            soundFX.playAlertTone();
            return;
          }
          soundFX.playWaterSpray();
          burstRef.current = {
            pos: new THREE.Vector3(tile.x, groundHeight(tile.x, tile.z) + 0.55, tile.z),
            color: 0x38bdf8,
            age: 0,
          };
          setWaterCharges((c) => c - 1);
          setWaterSavedMl((s) => s + 420);
          spendWorkEnergy(2);
          const paid = earnWorkPay(10000, selectedRoleId === 'hidrico');
          setTiles((prev) =>
            prev.map((t) =>
              t.id === tile.id ? {...t, bloomBoost: Math.min(1, t.bloomBoost + 0.35)} : t
            )
          );
          appendLog(
            'intervencion',
            `Riego floral en ${tile.id} · ${tile.species} (+$${paid.toLocaleString('es-CO')})`,
            `Hidratación de precisión que abre más pétalos y atrae polinizadores.`,
            tile.id
          );
        } else if (tool === 'compost') {
          if (compostCharges <= 0) {
            soundFX.playAlertTone();
            return;
          }
          soundFX.playHealChime();
          burstRef.current = {
            pos: new THREE.Vector3(tile.x, groundHeight(tile.x, tile.z) + 0.6, tile.z),
            color: 0xf43f5e,
            age: 0,
          };
          setCompostCharges((c) => c - 1);
          setWaterSavedMl((s) => s + 400);
          spendWorkEnergy(2);
          const paid = earnWorkPay(12000, selectedRoleId === 'edafologo');
          setTiles((prev) =>
            prev.map((t) =>
              t.id === tile.id ? {...t, bloomBoost: Math.min(1, t.bloomBoost + 0.5)} : t
            )
          );
          appendLog(
            'intervencion',
            `Floración plena en ${tile.id} · ${tile.species} (+$${paid.toLocaleString('es-CO')})`,
            `Abono orgánico aplicado para estimular floración abundante.`,
            tile.id
          );
        }
        return;
      }
      if (tool === 'compost' && tile.state === 'tilled') {
        if (!ownedToolsRef.current.includes('compost')) {
          soundFX.playAlertTone();
          if (document.pointerLockElement) document.exitPointerLock();
          setInventoryOpen(true);
          return;
        }
        if (compostCharges <= 0) {
          soundFX.playAlertTone();
          return;
        }
        soundFX.playHealChime();
        burstRef.current = {
          pos: new THREE.Vector3(tile.x, groundHeight(tile.x, tile.z) + 0.45, tile.z),
          color: 0x9a3412,
          age: 0,
        };
        setCompostCharges((c) => c - 1);
        setWaterSavedMl((s) => s + 350);
        spendWorkEnergy(3);
        earnWorkPay(10000, selectedRoleId === 'edafologo');
        setTiles((prev) =>
          prev.map((t) =>
            t.id === tile.id ? {...t, bloomBoost: Math.min(1, t.bloomBoost + 0.35)} : t
          )
        );
        return;
      }
      if (tool === 'azadon' || tile.state === 'brittle') {
        if (tile.state !== 'brittle') return;
        soundFX.playMicrobitA();
        burstRef.current = {
          pos: new THREE.Vector3(tile.x, groundHeight(tile.x, tile.z) + 0.35, tile.z),
          color: 0xa88c67,
          age: 0,
        };
        spendWorkEnergy(3);
        const hasForgedHoe = ownedGearUpgradesRef.current.includes('gear_reinforced_hoe');
        earnWorkPay(hasForgedHoe ? 13000 : 9000, selectedRoleId === 'edafologo');
        setTiles((prev) =>
          prev.map((t) => (t.id === tile.id ? {...t, state: 'tilled'} : t))
        );
      } else if (tool === 'sembrar' || tile.state === 'tilled') {
        if (!ownedToolsRef.current.includes('sembrar')) {
          soundFX.playAlertTone();
          if (document.pointerLockElement) document.exitPointerLock();
          setInventoryOpen(true);
          return;
        }
        if (seedCount <= 0) {
          soundFX.playAlertTone();
          return;
        }
        soundFX.playHealChime();
        burstRef.current = {
          pos: new THREE.Vector3(tile.x, groundHeight(tile.x, tile.z) + 0.55, tile.z),
          color: 0x4ade80,
          age: 0,
        };
        setSeedCount((s) => s - 1);
        spendWorkEnergy(3);
        const paid = earnWorkPay(12000, selectedRoleId === 'edafologo');
        setTiles((prev) =>
          prev.map((t) => (t.id === tile.id ? {...t, state: 'planted'} : t))
        );
        appendLog(
          'intervencion',
          `Revegetación del sector ${tile.id} · ${tile.species} (+$${paid.toLocaleString('es-CO')})`,
          `Se sembró ${tile.species} sobre suelo arado con cobertura viva.`,
          tile.id
        );
      }
      return;
    }

    const plot = target.plot;

    if (tool === 'escaner') {
      soundFX.playScanSuccess();
      const wasScanned = plot.scanned;
      setPlots((prev) =>
        prev.map((p) => (p.id === plot.id ? {...p, scanned: true} : p))
      );
      const pestTxt =
        plot.pest === 'ninguna'
          ? 'sin plagas'
          : `plaga detectada: ${plot.pest.replace('_', ' ')}`;
      if (!wasScanned) {
        const paid = earnWorkPay(8000, selectedRoleId === 'fitopatologo');
        appendLog(
          'observacion',
          `Escaneo Micro:bit en ${plot.id} (+$${paid.toLocaleString('es-CO')})`,
          `Humedad: ${Math.round(plot.moisture)}% (meta ${plot.targetMoisture}%). Diagnóstico: ${pestTxt}.`,
          plot.id
        );
      }
    } else if (tool === 'riego') {
      if (waterCharges <= 0) {
        soundFX.playAlertTone();
        return;
      }
      const gapPct = Math.max(8, plot.targetMoisture - plot.moisture);
      const exactMl = Math.round(gapPct * 85);
      const manualWasteMl = Math.round(exactMl * 1.65);
      const baseSaved = Math.max(450, manualWasteMl - exactMl);
      const savedNow = selectedRoleId === 'hidrico' ? Math.round(baseSaved * 1.25) : baseSaved;

      soundFX.playWaterSpray();
      burstRef.current = {
        pos: new THREE.Vector3(plot.x, groundHeight(plot.x, plot.z) + 0.75, plot.z),
        color: 0x38bdf8,
        age: 0,
      };
      setWaterCharges((c) => c - 1);
      setIrrigatedCount((n) => n + 1);
      setWaterSavedMl((s) => s + savedNow);
      spendWorkEnergy(3);
      const paid = earnWorkPay(14000, selectedRoleId === 'hidrico');

      setPlots((prev) =>
        prev.map((p) => {
          if (p.id !== plot.id) return p;
          const nextMoisture = Math.min(92, p.moisture + 34);
          const nextHealth = Math.min(96, p.soilHealth + 22);
          const nextStatus =
            nextHealth >= 68 && p.pestSeverity <= 20
              ? 'viable'
              : nextHealth >= 38
                ? 'alerta'
                : 'quebradizo';
          return {
            ...p,
            scanned: true,
            moisture: nextMoisture,
            soilHealth: nextHealth,
            status: nextStatus,
            treatedCount: p.treatedCount + 1,
          };
        })
      );
      appendLog(
        'intervencion',
        `Riego exacto en ${plot.id} (+$${paid.toLocaleString('es-CO')})`,
        `Se dosificaron ${exactMl} mL según lectura del sensor, ahorrando ${savedNow} mL frente al riego manual.`,
        plot.id
      );
    } else if (tool === 'biocontrol') {
      const stockNow = pestStockRef.current;
      const preferredId = equippedPestItemRef.current;
      const usedId: PestItemId | null =
        (stockNow[preferredId] ?? 0) > 0
          ? preferredId
          : ((['trampa_babosas', 'macerado_ajo', 'ortiga_neem', 'general_bio'] as PestItemId[]).find(
              (k) => (stockNow[k] ?? 0) > 0
            ) ?? null);

      if (!usedId) {
        soundFX.playAlertTone();
        if (document.pointerLockElement) document.exitPointerLock();
        setInventoryOpen(true);
        return;
      }

      const usedSpec =
        ANTI_PEST_ITEMS.find((item) => item.id === usedId) ?? ANTI_PEST_ITEMS[0];
      const isOptimalMatch = plot.pest !== 'ninguna' && usedSpec.targetPest === plot.pest;

      soundFX.playHealChime();
      burstRef.current = {
        pos: new THREE.Vector3(plot.x, groundHeight(plot.x, plot.z) + 0.75, plot.z),
        color: usedSpec.accentHex,
        age: 0,
      };
      addPestSupply(usedId, -1);
      const remainingPreferred = (stockNow[usedId] ?? 0) - 1;
      if (remainingPreferred <= 0) {
        const fallbackNext = (
          ['trampa_babosas', 'macerado_ajo', 'ortiga_neem', 'general_bio'] as PestItemId[]
        ).find((k) => k !== usedId && (stockNow[k] ?? 0) > 0);
        if (fallbackNext) setEquippedPestItem(fallbackNext);
      } else if (usedId !== preferredId) {
        setEquippedPestItem(usedId);
      }

      setBioTreatedCount((n) => n + 1);
      spendWorkEnergy(3);
      const basePay = isOptimalMatch ? 24000 : 16000;
      const paid = earnWorkPay(basePay, selectedRoleId === 'fitopatologo');

      const pestCut = isOptimalMatch ? 100 : selectedRoleId === 'fitopatologo' ? 85 : 65;
      const healthBoost = isOptimalMatch ? 34 : 28;
      setPlots((prev) =>
        prev.map((p) => {
          if (p.id !== plot.id) return p;
          const nextSev = Math.max(0, p.pestSeverity - pestCut);
          const nextHealth = Math.min(98, p.soilHealth + healthBoost);
          const nextMoisture = Math.min(92, p.moisture + 10);
          const nextStatus =
            nextHealth >= 66 && nextSev <= 20 && nextMoisture >= 48
              ? 'viable'
              : nextHealth >= 38
                ? 'alerta'
                : 'quebradizo';
          return {
            ...p,
            scanned: true,
            pestSeverity: nextSev,
            pest: nextSev <= 15 ? 'ninguna' : p.pest,
            soilHealth: nextHealth,
            moisture: nextMoisture,
            status: nextStatus,
            treatedCount: p.treatedCount + 1,
          };
        })
      );
      appendLog(
        'intervencion',
        `${isOptimalMatch ? 'Erradicación óptima' : 'Bio-Control'} en ${plot.id} (+$${paid.toLocaleString('es-CO')})`,
        isOptimalMatch
          ? `Aplicaste ${usedSpec.name} justo contra ${plot.pest.replace('_', ' ')} en ${plot.name}: plaga erradicada al 100 % (+$8.000 bono).`
          : `Tratamiento con ${usedSpec.name} sin químicos sobre ${plot.name}.`,
        plot.id
      );
    } else if (tool === 'azadon') {
      soundFX.playMicrobitA();
      burstRef.current = {
        pos: new THREE.Vector3(plot.x, groundHeight(plot.x, plot.z) + 0.55, plot.z),
        color: 0xd97706,
        age: 0,
      };
      spendWorkEnergy(3);
      const hasForgedHoe = ownedGearUpgradesRef.current.includes('gear_reinforced_hoe');
      earnWorkPay(hasForgedHoe ? 12000 : 8000, selectedRoleId === 'edafologo');
      setPlots((prev) =>
        prev.map((p) => {
          if (p.id !== plot.id) return p;
          const nextHealth = Math.min(96, p.soilHealth + (hasForgedHoe ? 24 : 12));
          const nextMoisture = Math.min(92, p.moisture + (hasForgedHoe ? 10 : 6));
          const nextStatus =
            nextHealth >= 68 && p.pestSeverity <= 20 && nextMoisture >= 48
              ? 'viable'
              : nextHealth >= 38
                ? 'alerta'
                : 'quebradizo';
          return {
            ...p,
            soilHealth: nextHealth,
            moisture: nextMoisture,
            status: nextStatus,
          };
        })
      );
    } else if (tool === 'compost') {
      if (compostCharges <= 0) {
        soundFX.playAlertTone();
        return;
      }
      soundFX.playHealChime();
      burstRef.current = {
        pos: new THREE.Vector3(plot.x, groundHeight(plot.x, plot.z) + 0.75, plot.z),
        color: 0x9a3412,
        age: 0,
      };
      setCompostCharges((c) => c - 1);
      if (!plot.composted) {
        setCompostedCount((n) => n + 1);
      }
      spendWorkEnergy(3);
      const paid = earnWorkPay(14000, selectedRoleId === 'edafologo');
      const healthBoost = selectedRoleId === 'edafologo' ? 38 : 28;
      setPlots((prev) =>
        prev.map((p) => {
          if (p.id !== plot.id) return p;
          const nextHealth = Math.min(100, p.soilHealth + healthBoost);
          const nextMoisture = Math.min(94, p.moisture + 12);
          const nextStatus =
            nextHealth >= 66 && p.pestSeverity <= 25 && nextMoisture >= 48
              ? 'viable'
              : nextHealth >= 38
                ? 'alerta'
                : 'quebradizo';
          return {
            ...p,
            scanned: true,
            composted: true,
            soilHealth: nextHealth,
            moisture: nextMoisture,
            status: nextStatus,
            treatedCount: p.treatedCount + 1,
          };
        })
      );
      appendLog(
        'intervencion',
        `Compost aplicado en ${plot.id} (+$${paid.toLocaleString('es-CO')})`,
        `Se regeneraron nutrientes orgánicos del suelo en ${plot.name} sin fertilizantes sintéticos.`,
        plot.id
      );
    } else if (tool === 'sonda') {
      if (plot.mulched) return;
      if (probeCharges <= 0) {
        soundFX.playAlertTone();
        return;
      }
      soundFX.playMicrobitB();
      burstRef.current = {
        pos: new THREE.Vector3(plot.x, groundHeight(plot.x, plot.z) + 0.75, plot.z),
        color: 0x06b6d4,
        age: 0,
      };
      setProbeCharges((p) => p - 1);
      setWaterSavedMl((s) => s + 600);
      spendWorkEnergy(3);
      const paid = earnWorkPay(15000, selectedRoleId === 'hidrico');
      setPlots((prev) =>
        prev.map((p) => {
          if (p.id !== plot.id) return p;
          const nextMoisture = Math.min(94, p.moisture + 12);
          const nextHealth = Math.min(98, p.soilHealth + 15);
          const nextStatus =
            nextHealth >= 66 && p.pestSeverity <= 20 && nextMoisture >= 48
              ? 'viable'
              : nextHealth >= 38
                ? 'alerta'
                : 'quebradizo';
          return {
            ...p,
            scanned: true,
            mulched: true,
            moisture: nextMoisture,
            soilHealth: nextHealth,
            status: nextStatus,
          };
        })
      );
      appendLog(
        'intervencion',
        `Sonda P0 instalada en ${plot.id} (+$${paid.toLocaleString('es-CO')})`,
        `Sensor continuo de humedad en pin P0 y cobertura antievaporación instalados en ${plot.name}.`,
        plot.id
      );
    } else if (tool === 'muestra') {
      if (plot.sampled) return;
      soundFX.playScanSuccess();
      burstRef.current = {
        pos: new THREE.Vector3(plot.x, groundHeight(plot.x, plot.z) + 0.75, plot.z),
        color: 0x8b5cf6,
        age: 0,
      };
      setSampleCount((n) => n + 1);
      spendWorkEnergy(2);
      const paid = earnWorkPay(12000, selectedRoleId === 'fitopatologo');
      setPlots((prev) =>
        prev.map((p) => (p.id === plot.id ? {...p, sampled: true, scanned: true} : p))
      );
      const pestSummary =
        plot.pest === 'ninguna'
          ? 'tejido sano sin plagas'
          : `presencia de ${plot.pest.replace('_', ' ')}`;
      appendLog(
        'observacion',
        `Muestra botánica ${plot.id} (+$${paid.toLocaleString('es-CO')})`,
        `Humedad ${Math.round(plot.moisture)}%, salud del suelo ${Math.round(plot.soilHealth)}%, diagnóstico foliar: ${pestSummary}.`,
        plot.id
      );
    }
  }, [
    waterCharges,
    seedCount,
    compostCharges,
    probeCharges,
    energy,
    pantryFood,
    selectedRoleId,
    appendLog,
    addPestSupply,
    unlockTool,
    earnWorkPay,
    spendWorkEnergy,
    handleExitVehicle,
    handleExitInterior,
    handleRestAtHome,
    transitionToZone,
  ]);

  const triggerActionRef = useRef(handleTriggerAction);
  triggerActionRef.current = handleTriggerAction;

  const handleExitInteriorRef = useRef(handleExitInterior);
  handleExitInteriorRef.current = handleExitInterior;

  const appendLogRef = useRef(appendLog);
  appendLogRef.current = appendLog;

  onTrampleStepRef.current = (mode, plotId) => {
    if (plotId) {
      const dmg = mode === 'car' ? 5.5 : 2.2;
      setPlots((prev) =>
        prev.map((p) => {
          if (p.id !== plotId) return p;
          const nextHealth = Math.max(12, p.soilHealth - dmg);
          const nextMoisture = Math.max(10, p.moisture - (mode === 'car' ? 2.0 : 0.8));
          const nextStatus =
            nextHealth < 35 || nextMoisture < 24
              ? 'quebradizo'
              : nextHealth < 66 || nextMoisture < 46 || p.pestSeverity > 35
                ? 'alerta'
                : 'viable';
          return {...p, soilHealth: nextHealth, moisture: nextMoisture, status: nextStatus};
        })
      );
    }
  };

  onTrafficImpactRef.current = () => {
    setEnergy((e) => Math.max(5, e - 22));
    appendLog(
      'alerta',
      'Incidente vial en la avenida (-22 % energía)',
      'Un vehículo circulante te golpeó al cruzar la vía. Acude a Enfermería Ciudad Verde si necesitas curación.'
    );
  };

  onCarCrashRef.current = (rawDmg, energyLoss, speedKmh, reason) => {
    const hasBumper = ownedCarUpgradesRef.current.includes('car_bumper');
    const dmg = hasBumper ? Math.max(4, Math.round(rawDmg * 0.5)) : rawDmg;
    setVehicleHealth((h) => Math.max(0, h - dmg));
    setEnergy((e) => Math.max(5, e - energyLoss));
    appendLog(
      'alerta',
      `Choque vehicular (${speedKmh} km/h · -${dmg}% chasis)`,
      `${reason}. Daño al vehículo: -${dmg}%, energía -${energyLoss}%. Visita Taller Mecánico El Pistón o Enfermería Ciudad Verde.`
    );
  };

  useEffect(() => {
    if (
      !started ||
      fullMapOpen ||
      inventoryOpen ||
      activeTaskModal ||
      activeBuildingModal ||
      activeIceCreamCart ||
      activeDialogueNpcId ||
      taxiModalOpen ||
      bitacoraOpen ||
      socialState.open
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setHourFloat((prev) => (prev >= 22 ? 22 : Math.min(22, prev + 0.25)));
      setPlots((prev) =>
        prev.map((p) => {
          if (p.isRefuge) return p;
          const evapFactor = p.mulched ? 0.45 : 1;
          const pestDrain = p.pest !== 'ninguna' ? 1.25 : 0.32;
          const nextMoisture = Math.max(10, p.moisture - 1.1 * evapFactor);
          const nextHealth = Math.max(12, p.soilHealth - pestDrain);
          let nextStatus = p.status;
          if (nextHealth < 35 || nextMoisture < 24) nextStatus = 'quebradizo';
          else if (nextHealth < 66 || nextMoisture < 46 || p.pestSeverity > 35)
            nextStatus = 'alerta';
          else nextStatus = 'viable';

          if (nextStatus === 'quebradizo' && p.status !== 'quebradizo') {
            soundFX.playAlertTone();
          }
          return {...p, moisture: nextMoisture, soilHealth: nextHealth, status: nextStatus};
        })
      );
    }, 4500);

    return () => window.clearInterval(id);
  }, [
    started,
    fullMapOpen,
    inventoryOpen,
    activeTaskModal,
    activeBuildingModal,
    activeIceCreamCart,
    activeDialogueNpcId,
    taxiModalOpen,
    bitacoraOpen,
    socialState.open,
  ]);

  // Mount Three.js Expanded City + Walkable Interior + AI Traffic
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('No se pudo inicializar WebGL en este navegador.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('El contexto gráfico 3D se suspendió temporalmente.');
    };
    const handleContextRestored = () => setWebglError(null);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xd8eeff, 0.0021);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      72,
      container.clientWidth / container.clientHeight,
      0.1,
      1800
    );
    let yaw = initialEntryZone === 'outdoor' ? 0.28 : 0;
    let pitch = initialEntryZone === 'outdoor' ? -0.06 : -0.04;
    const initSpawn = (() => {
      if (initialEntryZone === 'apartment') {
        const c = APT_CENTERS[assignedApartment];
        return new THREE.Vector3(
          c.x,
          1.72,
          c.z + (assignedApartment === '101' ? 4.2 : 3.4)
        );
      }
      if (initialEntryZone === 'lobby') {
        return new THREE.Vector3(LOBBY_CENTER.x, 1.72, LOBBY_CENTER.z + 4.8);
      }
      return new THREE.Vector3(-2.5, 1.72, -1.5);
    })();
    const playerPos = initSpawn;
    let velY = 0;
    let onGround = true;
    camera.position.copy(playerPos);

    const handGroup = new THREE.Group();
    handGroup.position.set(0.32, -0.26, -0.44);
    const toolGroups = new Map<ToolMode, THREE.Group>();
    for (const t of TOOL_ORDER) {
      const m = buildHandheldToolMesh(t);
      m.visible = t === activeToolRef.current;
      handGroup.add(m);
      toolGroups.set(t, m);
    }
    camera.add(handGroup);
    scene.add(camera);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x54412c, 0.84);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7e6, 1.75);
    sun.position.set(40, 48, 28);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.left = -125;
    sun.shadow.camera.right = 125;
    sun.shadow.camera.top = 125;
    sun.shadow.camera.bottom = -125;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const realTex = createRealisticTextures();
    const world = buildRealisticWorld(scene, realTex);

    const outdoorInteractables: THREE.Object3D[] = [];
    const plotHandles = new Map<string, RealisticPlotHandle>();
    for (const p of INITIAL_PLOTS) {
      const h = createRealisticPlot(p, realTex);
      scene.add(h.group);
      plotHandles.set(p.id, h);
      outdoorInteractables.push(h.hitBox);
    }

    const patchHandles = new Map<string, RealisticPatchHandle>();
    for (const t of INITIAL_TILES) {
      const h = createRestorablePatch(t, realTex);
      scene.add(h.group);
      patchHandles.set(t.id, h);
      outdoorInteractables.push(h.hitBox);
    }

    const stationHandles: {
      station: (typeof FIELD_STATIONS)[number];
      handle: RealisticStationHandle;
    }[] = [];
    for (const st of FIELD_STATIONS) {
      const h = createFieldStation(st, realTex);
      scene.add(h.group);
      stationHandles.push({station: st, handle: h});
      outdoorInteractables.push(h.hitBox);
    }

    const pickupHandles: {
      pickup: (typeof WORLD_PICKUPS)[number];
      handle: WorldPickupHandle;
    }[] = [];
    for (const pk of WORLD_PICKUPS) {
      const h = createWorldPickupMesh(pk, realTex);
      scene.add(h.group);
      pickupHandles.push({pickup: pk, handle: h});
      outdoorInteractables.push(h.hitBox);
    }

    const buildingHandles: {
      building: (typeof CITY_BUILDINGS)[number];
      handle: CityBuildingHandle;
    }[] = [];
    for (const bld of CITY_BUILDINGS) {
      const h = createCityBuildingMesh(bld, realTex);
      scene.add(h.group);
      buildingHandles.push({building: bld, handle: h});
      outdoorInteractables.push(h.hitBox);
    }

    const zoneInteractables: Record<InteriorZone, THREE.Object3D[]> = {
      outdoor: outdoorInteractables,
      lobby: [],
      apt_101: [],
      apt_102: [],
      apt_201: [],
      apt_202: [],
      store_agroshop: [],
      store_techshop: [],
      store_cafe: [],
      store_market: [],
      store_mall: [],
      store_realestate: [],
      store_dealership: [],
      store_infirmary: [],
      store_workshop: [],
      store_mechanic: [],
      store_bakery: [],
      store_library: [],
      store_bank: [],
      store_gym: [],
      store_restaurant: [],
      store_cinema: [],
      store_fashion: [],
    };

    const npcHandles: {npc: (typeof CITY_NPCS)[number]; handle: CityNPCHandle}[] = [];
    for (const npc of CITY_NPCS) {
      const h = createCityNPC(npc);
      scene.add(h.group);
      npcHandles.push({npc, handle: h});
      zoneInteractables[npc.zone].push(h.hitBox);
    }

    const taxiStandHandles: TaxiStandHandle[] = [];
    for (const ts of TAXI_STANDS) {
      const h = createTaxiStandMesh(ts, realTex);
      scene.add(h.group);
      taxiStandHandles.push(h);
      outdoorInteractables.push(h.hitBox);
    }

    const busStopHandles: BusStopHandle[] = [];
    for (const bs of BUS_STOPS) {
      const h = createBusStopMesh(bs, realTex);
      scene.add(h.group);
      busStopHandles.push(h);
      outdoorInteractables.push(h.hitBox);
    }

    for (const pb of world.parkBoothHandles) {
      outdoorInteractables.push(pb.hitBox);
    }
    for (const pr of world.parkRideHandles) {
      outdoorInteractables.push(pr.hitBox);
    }
    for (const pg of world.parkGameHandles) {
      outdoorInteractables.push(pg.hitBox);
    }
    outdoorInteractables.push(...world.beachHandle.hitBoxes);

    const transitTaxiMesh = createTrafficCarMesh(0xfacc15, 'taxi', 'transit-taxi-live');
    transitTaxiMesh.group.visible = false;
    scene.add(transitTaxiMesh.group);

    const transitBusMesh = createTrafficCarMesh(0x0ea5e9, 'bus', 'transit-bus-live');
    transitBusMesh.group.visible = false;
    scene.add(transitBusMesh.group);

    const taxiBeacon = createTaxiWaypointBeacon();
    scene.add(taxiBeacon.group);

    // Artisanal Ice Cream Carts in Parks & Plazas
    const iceCreamCartHandles: {
      cart: IceCreamCartSpec;
      handle: IceCreamCartHandle;
    }[] = [];
    for (const cart of ICE_CREAM_CARTS) {
      const h = createIceCreamCartMesh(cart, realTex);
      scene.add(h.group);
      iceCreamCartHandles.push({cart, handle: h});
      outdoorInteractables.push(h.hitBox);
    }

    // Strolling Walking Citizens along sidewalks, promenades and parks
    const walkingCitizenAgents: {
      citizen: WalkingCitizenProfile;
      handle: WalkingCitizenHandle;
      dist: number;
      totalLen: number;
      walkPhase: number;
      yaw: number;
    }[] = [];
    for (const cit of WALKING_CITIZENS) {
      const h = createWalkingCitizenMesh(cit);
      const probe = sampleClosedLoop(cit.waypoints, 0);
      scene.add(h.group);
      outdoorInteractables.push(h.hitBox);
      walkingCitizenAgents.push({
        citizen: cit,
        handle: h,
        dist: 0,
        totalLen: probe.totalLen,
        walkPhase: Math.random() * Math.PI * 2,
        yaw: probe.yaw,
      });
    }

    const playerHouse = createPlayerHouse(37.5, 4.5, realTex);
    scene.add(playerHouse.group);
    outdoorInteractables.push(playerHouse.hitBox);

    // 1. Walkable Reception Lobby
    const lobbyInterior = createReceptionLobbyInterior(realTex);
    scene.add(lobbyInterior.group);
    zoneInteractables.lobby.push(...lobbyInterior.hitBoxes);

    // 2. Walkable Player Apartment 101
    const apartmentInterior = createApartmentInterior(realTex);
    scene.add(apartmentInterior.group);
    zoneInteractables.apt_101.push(...apartmentInterior.hitBoxes);

    // 3. Walkable Neighbor Apartments (102, 201, 202)
    const neighborInteriors: SimpleInteriorHandle[] = [
      createNeighborApartmentInterior('102', APT_CENTERS['102'], 'Elena Morales', 0xbe123c, realTex),
      createNeighborApartmentInterior('201', APT_CENTERS['201'], 'Diego Salazar', 0x1d4ed8, realTex),
      createNeighborApartmentInterior('202', APT_CENTERS['202'], 'Natalia Rojas', 0x047857, realTex),
    ];
    scene.add(neighborInteriors[0].group, neighborInteriors[1].group, neighborInteriors[2].group);
    zoneInteractables.apt_102.push(...neighborInteriors[0].hitBoxes);
    zoneInteractables.apt_201.push(...neighborInteriors[1].hitBoxes);
    zoneInteractables.apt_202.push(...neighborInteriors[2].hitBoxes);

    // 4. Walkable 3D Store Interiors for all 16 City Businesses
    const storeInteriors: SimpleInteriorHandle[] = [];
    const storeConfigs: {kind: StoreKind; color: number}[] = [
      {kind: 'agroshop', color: 0x15803d},
      {kind: 'techshop', color: 0x0284c7},
      {kind: 'cafe', color: 0x9a3412},
      {kind: 'market', color: 0x16a34a},
      {kind: 'mall', color: 0x7e22ce},
      {kind: 'realestate', color: 0x0f766e},
      {kind: 'dealership', color: 0x1d4ed8},
      {kind: 'infirmary', color: 0xbe123c},
      {kind: 'workshop', color: 0xb45309},
      {kind: 'mechanic', color: 0xea580c},
      {kind: 'bakery', color: 0xb45309},
      {kind: 'library', color: 0x4338ca},
      {kind: 'bank', color: 0x0f766e},
      {kind: 'gym', color: 0x0284c7},
      {kind: 'restaurant', color: 0x991b1b},
      {kind: 'cinema', color: 0xbe185d},
      {kind: 'fashion', color: 0xdb2777},
    ];
    for (const sc of storeConfigs) {
      const bld = CITY_BUILDINGS.find((b) => b.kind === sc.kind);
      if (!bld) continue;
      const stInt = createStoreInterior(
        sc.kind,
        STORE_CENTERS[sc.kind],
        bld.name,
        bld.subtitle,
        bld.accentHex,
        sc.color,
        realTex
      );
      scene.add(stInt.group);
      storeInteriors.push(stInt);
      zoneInteractables[`store_${sc.kind}`].push(...stInt.hitBoxes);
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    realTex.disposables.forEach((tex) => {
      tex.anisotropy = maxAniso;
    });

    const carPos = new THREE.Vector3(24.5, 0.06, 29.0);
    let carYaw = 0;
    let carSpeed = 0;
    const playerVehicle = createVehicleObject();
    playerVehicle.group.position.copy(carPos);
    scene.add(playerVehicle.group);
    outdoorInteractables.push(playerVehicle.hitBox);

    // Circulating AI Traffic Vehicles + City Buses across the 4-Ring 8x8 Grand Boulevard Network
    const trafficAgents: {
      id: string;
      routeId?: BusRouteId;
      busStopCooldowns: Map<string, number>;
      handle: TrafficCarHandle;
      waypoints: [number, number][];
      dist: number;
      baseSpeed: number;
      curSpeed: number;
      pauseTimer: number;
      stuckTimer: number;
      stuckRecoveryTimer: number;
      crashCooldown: number;
      crashWobble: number;
      totalLen: number;
      pos: THREE.Vector3;
      yaw: number;
    }[] = [];

    let trafficIdx = 0;
    for (const loop of TRAFFIC_LOOPS) {
      const initProbe = sampleClosedLoop(loop.waypoints, 0);
      for (const c of loop.cars) {
        trafficIdx += 1;
        const agentId =
          c.variant === 'bus' && c.routeId
            ? `BUS-${c.routeId}-${trafficIdx}`
            : `traffic-${trafficIdx}`;
        const handle = createTrafficCarMesh(c.color, c.variant, agentId);
        const startDist = c.tStart * initProbe.totalLen;
        const p0 = sampleClosedLoop(loop.waypoints, startDist);
        const gy = groundHeight(p0.x, p0.z);
        handle.group.position.set(p0.x, gy + 0.04, p0.z);
        handle.group.rotation.y = p0.yaw;
        scene.add(handle.group);
        if (handle.hitBox) {
          outdoorInteractables.push(handle.hitBox);
        }
        trafficAgents.push({
          id: agentId,
          routeId: c.routeId,
          busStopCooldowns: new Map(),
          handle,
          waypoints: loop.waypoints,
          dist: startDist,
          baseSpeed: c.speed,
          curSpeed: c.speed,
          pauseTimer: 0,
          stuckTimer: 0,
          stuckRecoveryTimer: 0,
          crashCooldown: 0,
          crashWobble: 0,
          totalLen: initProbe.totalLen,
          pos: new THREE.Vector3(p0.x, gy + 0.04, p0.z),
          yaw: p0.yaw,
        });
      }
    }

    const ringGeo = new THREE.RingGeometry(0.88, 1.0, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const targetRing = new THREE.Mesh(ringGeo, ringMat);
    targetRing.visible = false;
    scene.add(targetRing);

    const partGeo = new THREE.SphereGeometry(0.048, 8, 8);
    const partMat = new THREE.MeshBasicMaterial({color: 0x38bdf8});
    const burstGroup = new THREE.Group();
    const burstParticles: {mesh: THREE.Mesh; vel: THREE.Vector3}[] = [];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(partGeo, partMat);
      burstGroup.add(m);
      burstParticles.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 2.5,
          1.3 + Math.random() * 1.7,
          (Math.random() - 0.5) * 2.5
        ),
      });
    }
    burstGroup.visible = false;
    scene.add(burstGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const keys: Record<string, boolean> = {};
    let isDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let dragDist = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setActiveDialogueNpcId(null);
        setFullMapOpen(false);
        setInventoryOpen(false);
        setWardrobeOpen(false);
        setBeachVendor(null);
      }
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      keys[e.code] = true;
      if (e.code === 'Digit1') selectOwnedToolRef.current('escaner');
      if (e.code === 'Digit2') selectOwnedToolRef.current('riego');
      if (e.code === 'Digit3') selectOwnedToolRef.current('biocontrol');
      if (e.code === 'Digit4') selectOwnedToolRef.current('sembrar');
      if (e.code === 'Digit5') selectOwnedToolRef.current('azadon');
      if (e.code === 'Digit6') selectOwnedToolRef.current('compost');
      if (e.code === 'Digit7') selectOwnedToolRef.current('sonda');
      if (e.code === 'Digit8') selectOwnedToolRef.current('muestra');
      if (e.code === 'KeyI') {
        if (document.pointerLockElement) document.exitPointerLock();
        setActiveDialogueNpcId(null);
        setInventoryOpen((o) => !o);
      }
      if (e.code === 'KeyV') {
        if (document.pointerLockElement) document.exitPointerLock();
        setActiveDialogueNpcId(null);
        setWardrobeTab('all');
        setWardrobeOpen((o) => !o);
      }
      if (e.code === 'KeyL' && inSubmarineRef.current) {
        const nextL = !subFloodlightsRef.current;
        subFloodlightsRef.current = nextL;
        setSubFloodlights(nextL);
        soundFX.playMicrobitA();
      }
      if (e.code === 'KeyB' || e.code === 'KeyJ') {
        if (document.pointerLockElement) document.exitPointerLock();
        setBitacoraOpen((o) => !o);
      }
      if (e.code === 'KeyM') {
        if (document.pointerLockElement) document.exitPointerLock();
        setActiveDialogueNpcId(null);
        setFullMapOpen((o) => !o);
      }
      if (e.code === 'KeyH') {
        if (document.pointerLockElement) document.exitPointerLock();
        setActiveDialogueNpcId(null);
        setSocialState((s) =>
          s.open && s.npcId === 'NPC-CAMILA'
            ? {...s, open: false}
            : {open: true, npcId: 'NPC-CAMILA', inPerson: true}
        );
      }
      if (e.code === 'KeyG') {
        if (document.pointerLockElement) document.exitPointerLock();
        setActiveDialogueNpcId(null);
        setSocialState((s) =>
          s.open && !s.inPerson
            ? {...s, open: false}
            : {open: true, npcId: 'NPC-LUCIA', inPerson: false}
        );
      }
      if (e.code === 'KeyT') {
        if (document.pointerLockElement) document.exitPointerLock();
        setActiveDialogueNpcId(null);
        setTaxiModalTab(undefined);
        setTaxiModalOpen((o) => !o);
      }
      if (
        e.code === 'Space' &&
        onGround &&
        !isInWaterNow &&
        !inSubmarineRef.current &&
        !pausedRef.current &&
        !inVehicleRef.current &&
        !activeRideRef.current &&
        !transitRideRef.current
      ) {
        velY = 5.4;
        onGround = false;
      }
      if (e.code === 'KeyE' && !pausedRef.current) {
        triggerActionRef.current();
      }
      if (e.code === 'KeyF') {
        if (inSubmarineRef.current) {
          exitSubmarineRef.current = true;
          setInSubmarine(false);
        } else if (activeRideRef.current) {
          activeRideRef.current.exitTriggered = true;
        } else if (transitRideRef.current) {
          transitRideRef.current.exitNow = true;
        } else if (inVehicleRef.current) {
          exitVehicleTriggerRef.current = true;
          setInVehicle(false);
          setVehicleSpeed(0);
        } else if (interiorZoneRef.current !== 'outdoor') {
          handleExitInteriorRef.current();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onMouseDown = (e: MouseEvent) => {
      if (pausedRef.current || e.button !== 0) return;
      isDragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      dragDist = 0;
      if (!document.pointerLockElement && canvas.requestPointerLock) {
        try {
          const p = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {
          // Drag look fallback remains active
        }
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (pausedRef.current) return;
      if (document.pointerLockElement === canvas) {
        yaw -= e.movementX * 0.0023;
        pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.0023, -1.25, 1.2);
      } else if (isDragging) {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        dragDist += Math.hypot(dx, dy);
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        yaw -= dx * 0.0042;
        pitch = THREE.MathUtils.clamp(pitch - dy * 0.0042, -1.25, 1.2);
      }
    };

    const onMouseUp = () => {
      if (isDragging && dragDist < 6 && !pausedRef.current && !inVehicleRef.current) {
        triggerActionRef.current();
      }
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (pausedRef.current || inVehicleRef.current) return;
      const ownedOrder = TOOL_ORDER.filter((t) => ownedToolsRef.current.includes(t));
      if (ownedOrder.length === 0) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const curIdx = Math.max(0, ownedOrder.indexOf(activeToolRef.current));
      const nextIdx = (curIdx + dir + ownedOrder.length) % ownedOrder.length;
      setActiveTool(ownedOrder[nextIdx]);
    };

    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === canvas);
    };

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('wheel', onWheel, {passive: true});
    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const raycaster = new THREE.Raycaster();
    raycaster.far = 8.5;
    let frameId = 0;
    let lastAimKey = '';
    let lastCoordTick = 0;
    let lastSpeedSync = 0;
    let lastTransitHudSync = 0;
    let lastShownHouse: HouseTierId = 'none';
    let lastShownCar: VehicleTierId = 'none';
    let lastShownPaint = carPaintRef.current;
    let lastLoanerTaxi = false;
    let lastHomeUpgradesKey = '';
    let disposed = false;

    const tramplePlotMap = new Map<string, number>();
    const trampleTileMap = new Map<string, number>();
    const knockbackVel = new THREE.Vector3();
    const carRecoilVel = new THREE.Vector3();
    let trafficHitCooldown = 0;
    let carCrashCooldown = 0;
    let taxiPhaseCooldown = 0;
    let cameraShake = 0;
    let trampleStepCooldown = 0;
    let alertBannerMode: 'none' | 'trample' | 'traffic' = 'none';
    let trafficBannerUntil = 0;
    let waterOxygen = 100;
    let isInWaterNow = false;
    let isUnderwaterNow = false;
    let lastWaterHudSync = 0;
    let lastSubHudSync = 0;
    let lastRentedTent = false;
    const _duskTopColor = new THREE.Color(0x1e2952);
    const _duskHorizColor = new THREE.Color(0xfdba74);
    const _sunDuskColor = new THREE.Color(0xfb923c);
    const _uwClearColor = new THREE.Color(0x0284c7);
    const _uwMurkyColor = new THREE.Color(0x0c4a6e);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(0.06, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      const loanerActive = Boolean(taxiJobRef.current?.usingLoanerTaxi);
      if (lastShownHouse !== houseTierRef.current) {
        lastShownHouse = houseTierRef.current;
        playerHouse.updateTier(lastShownHouse);
      }
      if (
        lastShownCar !== vehicleTierRef.current ||
        lastShownPaint !== carPaintRef.current ||
        lastLoanerTaxi !== loanerActive
      ) {
        lastShownCar = vehicleTierRef.current;
        lastShownPaint = carPaintRef.current;
        lastLoanerTaxi = loanerActive;
        if (lastShownCar !== 'none') {
          playerVehicle.updateTier(lastShownCar, lastShownPaint);
        } else if (loanerActive) {
          playerVehicle.updateTier('sedan', 0xfacc15);
        } else {
          playerVehicle.updateTier('none');
        }
      }
      const homeKey = ownedHomeUpgradesRef.current.join(',');
      if (homeKey !== lastHomeUpgradesKey) {
        lastHomeUpgradesKey = homeKey;
        apartmentInterior.updateUpgrades(ownedHomeUpgradesRef.current);
      }

      // Fast-travel Taxi Teleport Handling
      const taxiTp = taxiTeleportRef.current;
      if (taxiTp) {
        taxiTeleportRef.current = null;
        inVehicleRef.current = false;
        const gy = groundHeight(taxiTp.x, taxiTp.z);
        playerPos.set(taxiTp.x, gy + 1.72, taxiTp.z);
        yaw = taxiTp.yaw;
        pitch = -0.05;
        carSpeed = 0;
        velY = 0;
        onGround = true;
      }

      // Automatic Yellow Taxi Loaner Spawn when starting taxi driver shift without own car
      if (loanerTaxiSpawnRef.current) {
        loanerTaxiSpawnRef.current = false;
        let nearestX = 23.5;
        let bestDist = Infinity;
        for (const ax of AV_X) {
          const d = Math.abs(playerPos.x - ax);
          if (d < bestDist) {
            bestDist = d;
            nearestX = ax;
          }
        }
        const spawnZ = THREE.MathUtils.clamp(playerPos.z, -196, 196);
        const spawnX = THREE.MathUtils.clamp(nearestX + 2.5, -196, 196);
        carPos.set(spawnX, groundHeight(spawnX, spawnZ) + 0.06, spawnZ);
        carYaw = 0;
        carSpeed = 0;
        yaw = carYaw;
        pitch = -0.05;
        inVehicleRef.current = true;
        setInVehicle(true);
      }

      // Zone / Building / Door Teleport Handling
      const trans = zoneTransitionRef.current;
      if (trans) {
        zoneTransitionRef.current = null;
        if (trans.targetZone === 'outdoor') {
          const ret = interiorReturnRef.current;
          playerPos.set(ret.x, groundHeight(ret.x, ret.z) + 1.72, ret.z);
          yaw = ret.yaw;
          pitch = ret.pitch;
        } else if (trans.targetZone === 'lobby') {
          if (!trans.returningFromApt && Math.abs(playerPos.z) < 255) {
            interiorReturnRef.current = {
              x: THREE.MathUtils.clamp(playerPos.x, -202, 202),
              z: THREE.MathUtils.clamp(playerPos.z, -202, 238),
              yaw,
              pitch,
            };
          }
          if (trans.returningFromApt === '101') {
            playerPos.set(LOBBY_CENTER.x + 5.6, 1.72, LOBBY_CENTER.z - 2.4);
            yaw = Math.PI / 2;
          } else if (trans.returningFromApt === '102') {
            playerPos.set(LOBBY_CENTER.x + 5.6, 1.72, LOBBY_CENTER.z + 2.6);
            yaw = Math.PI / 2;
          } else if (trans.returningFromApt === '201') {
            playerPos.set(LOBBY_CENTER.x - 5.6, 1.72, LOBBY_CENTER.z - 2.4);
            yaw = -Math.PI / 2;
          } else if (trans.returningFromApt === '202') {
            playerPos.set(LOBBY_CENTER.x - 5.6, 1.72, LOBBY_CENTER.z + 2.6);
            yaw = -Math.PI / 2;
          } else {
            playerPos.set(LOBBY_CENTER.x, 1.72, LOBBY_CENTER.z + 5.0);
            yaw = 0;
          }
          pitch = -0.04;
        } else if (trans.targetZone.startsWith('apt_')) {
          const aptId = trans.targetZone.replace('apt_', '') as '101' | '102' | '201' | '202';
          if (trans.fromDirectHome && Math.abs(playerPos.z) < 255) {
            interiorReturnRef.current = {
              x: THREE.MathUtils.clamp(playerPos.x, -202, 202),
              z: THREE.MathUtils.clamp(playerPos.z, -202, 238),
              yaw,
              pitch,
            };
          }
          const c = APT_CENTERS[aptId];
          playerPos.set(c.x, 1.72, c.z + (aptId === '101' ? 4.2 : 3.4));
          yaw = 0;
          pitch = -0.04;
        } else if (trans.targetZone.startsWith('store_')) {
          if (Math.abs(playerPos.z) < 255) {
            interiorReturnRef.current = {
              x: THREE.MathUtils.clamp(playerPos.x, -202, 202),
              z: THREE.MathUtils.clamp(playerPos.z, -202, 238),
              yaw,
              pitch,
            };
          }
          const sk = trans.targetZone.replace('store_', '') as StoreKind;
          const c = STORE_CENTERS[sk];
          playerPos.set(c.x, 1.72, c.z + 4.2);
          yaw = 0;
          pitch = -0.04;
        }
        velY = 0;
        onGround = true;
      }

      if (enterVehicleTriggerRef.current) {
        enterVehicleTriggerRef.current = false;
        yaw = carYaw;
        pitch = -0.05;
      }
      if (exitVehicleTriggerRef.current) {
        exitVehicleTriggerRef.current = false;
        inVehicleRef.current = false;
        playerPos.set(
          carPos.x - Math.cos(carYaw) * 2.5,
          groundHeight(carPos.x, carPos.z) + 1.72,
          carPos.z + Math.sin(carYaw) * 2.5
        );
        carSpeed = 0;
      }

      if (lastRentedTent !== rentedBeachTentRef.current) {
        lastRentedTent = rentedBeachTentRef.current;
        world.beachHandle.setTentRented(lastRentedTent);
      }

      // Dynamic sun & atmospheric sky (with underwater goggles clarity switch)
      const dayT = THREE.MathUtils.clamp((hourRef.current - 6.5) / 14.5, 0, 1);
      const sunAngle = THREE.MathUtils.lerp(0.36, Math.PI - 0.22, dayT);
      const sx = Math.cos(sunAngle) * 84;
      const sy = Math.max(18, Math.sin(sunAngle) * 88);
      sun.position.set(sx, sy, 36);
      const sunDir = sun.position.clone().normalize();
      world.skyDome.position.copy(camera.position);
      world.skyMat.uniforms.uSunDir.value.copy(sunDir);
      world.sunSprite.position.copy(camera.position).addScaledVector(sunDir, 760);

      const dusk = THREE.MathUtils.clamp((dayT - 0.65) / 0.35, 0, 1);
      world.skyMat.uniforms.topColor.value.setHex(0x2f74c0).lerp(_duskTopColor, dusk);
      world.skyMat.uniforms.horizonColor.value
        .setHex(0xd8eeff)
        .lerp(_duskHorizColor, dusk * 0.8);
      const expFog = scene.fog as THREE.FogExp2;
      if ((isInWaterNow && isUnderwaterNow) || (inSubmarineRef.current && camera.position.y < 0.05)) {
        const clearVision = hasDivingGogglesRef.current || inSubmarineRef.current;
        const uwColor = clearVision ? _uwClearColor : _uwMurkyColor;
        scene.background = uwColor;
        expFog.color.copy(uwColor);
        expFog.density = clearVision ? 0.015 : 0.068;
      } else {
        scene.background = world.skyMat.uniforms.horizonColor.value;
        expFog.color.copy(world.skyMat.uniforms.horizonColor.value);
        expFog.density = 0.0021;
      }
      sun.color.setHex(0xfff7e6).lerp(_sunDuskColor, dusk * 0.65);
      sun.intensity = THREE.MathUtils.lerp(1.82, 1.0, dusk);

      realTex.waterRipple.offset.y -= delta * 0.35;
      world.fountainJets.forEach((jet, ji) => {
        jet.scale.set(1, 0.82 + Math.sin(elapsed * 5.2 + ji * 1.1) * 0.28, 1);
      });
      world.cloudsGroup.children.forEach((cl, idx) => {
        cl.position.x += delta * (0.42 + (idx % 3) * 0.14);
        if (cl.position.x > 245) cl.position.x = -245;
      });

      trafficHitCooldown = Math.max(0, trafficHitCooldown - delta);
      carCrashCooldown = Math.max(0, carCrashCooldown - delta);
      taxiPhaseCooldown = Math.max(0, taxiPhaseCooldown - delta);
      cameraShake = Math.max(0, cameraShake - delta);

      // Synchronized Traffic Signal Phase (NS vs EW alternating every 11s -> zero perpetual deadlocks)
      const sigCycle = elapsed % 11.0;
      const nsGreen = Math.floor(elapsed / 11.0) % 2 === 0;
      const isYellow = sigCycle > 9.4;
      world.updateTrafficLights(nsGreen, isYellow);

      // Same-lane smooth vehicle following (never locks perpendicular lanes at junctions)
      const aiYields = new Float32Array(trafficAgents.length).fill(1.0);
      for (let i = 0; i < trafficAgents.length; i++) {
        const a = trafficAgents[i];
        if (a.crashCooldown > 0) a.crashCooldown = Math.max(0, a.crashCooldown - delta);
        if (a.crashWobble > 0) a.crashWobble = Math.max(0, a.crashWobble - delta * 1.4);

        const fwdAx = -Math.sin(a.yaw);
        const fwdAz = -Math.cos(a.yaw);

        for (let j = i + 1; j < trafficAgents.length; j++) {
          const b = trafficAgents[j];
          const dx = b.pos.x - a.pos.x;
          const dz = b.pos.z - a.pos.z;
          const d = Math.hypot(dx, dz);
          if (d > 10.5) continue;

          const fwdBx = -Math.sin(b.yaw);
          const fwdBz = -Math.cos(b.yaw);
          const dirAlign = fwdAx * fwdBx + fwdAz * fwdBz;

          // Only follow cars traveling in the exact same lane & direction
          if (dirAlign > 0.85) {
            const aheadA = dx * fwdAx + dz * fwdAz;
            const latA = Math.abs(dx * -fwdAz + dz * fwdAx);
            if (aheadA > 0 && aheadA < 9.5 && latA < 1.85) {
              const slow = aheadA < 5.0 ? 0.0 : (aheadA - 5.0) / 4.5;
              aiYields[i] = Math.min(aiYields[i], slow);
            }
            const aheadB = -dx * fwdBx + -dz * fwdBz;
            const latB = Math.abs(-dx * -fwdBz + -dz * fwdBx);
            if (aheadB > 0 && aheadB < 9.5 && latB < 1.85) {
              const slow = aheadB < 5.0 ? 0.0 : (aheadB - 5.0) / 4.5;
              aiYields[j] = Math.min(aiYields[j], slow);
            }
          }
        }
      }

      // Update Circulating AI Traffic Vehicles + Buses + Traffic Light Yield + Anti-Stall + Crashes
      const playerHasDrivableCar = vehicleTierRef.current !== 'none' || loanerActive;
      for (let i = 0; i < trafficAgents.length; i++) {
        const agent = trafficAgents[i];
        if (agent.pauseTimer > 0) {
          agent.pauseTimer = Math.max(0, agent.pauseTimer - delta);
        }
        if (agent.stuckRecoveryTimer > 0) {
          agent.stuckRecoveryTimer = Math.max(0, agent.stuckRecoveryTimer - delta);
        }
        if (agent.routeId) {
          for (const [sid, cd] of agent.busStopCooldowns.entries()) {
            if (cd > 0) agent.busStopCooldowns.set(sid, Math.max(0, cd - delta));
          }
          for (const stop of BUS_STOPS) {
            if (!stop.routeIds.includes(agent.routeId)) continue;
            const cd = agent.busStopCooldowns.get(stop.id) ?? 0;
            if (cd <= 0 && Math.hypot(agent.pos.x - stop.x, agent.pos.z - stop.z) < 7.5) {
              agent.pauseTimer = 2.4;
              agent.curSpeed = 0;
              agent.busStopCooldowns.set(stop.id, 14.0);
              break;
            }
          }
        }

        const fwdX = -Math.sin(agent.yaw);
        const fwdZ = -Math.cos(agent.yaw);
        let yieldFactor = aiYields[i];
        let waitingAtRedLight = false;

        // Traffic Signal Compliance before entering intersection (never stops mid-intersection)
        if (Math.abs(fwdZ) > 0.7) {
          const dirSign = Math.sign(fwdZ);
          for (const az of AV_Z) {
            const ahead = (az - agent.pos.z) * dirSign;
            if (!nsGreen && ahead > 5.5 && ahead < 9.8) {
              waitingAtRedLight = true;
              yieldFactor = Math.min(yieldFactor, ahead < 6.8 ? 0.0 : (ahead - 6.8) / 3.0);
              break;
            }
          }
        } else if (Math.abs(fwdX) > 0.7) {
          const dirSign = Math.sign(fwdX);
          for (const ax of AV_X) {
            const ahead = (ax - agent.pos.x) * dirSign;
            if (nsGreen && ahead > 5.5 && ahead < 9.8) {
              waitingAtRedLight = true;
              yieldFactor = Math.min(yieldFactor, ahead < 6.8 ? 0.0 : (ahead - 6.8) / 3.0);
              break;
            }
          }
        }

        if (interiorZoneRef.current === 'outdoor' && !pausedRef.current) {
          if (!inVehicleRef.current) {
            const toPlayerX = playerPos.x - agent.pos.x;
            const toPlayerZ = playerPos.z - agent.pos.z;
            const dp = Math.hypot(toPlayerX, toPlayerZ);
            const dot = (toPlayerX * fwdX + toPlayerZ * fwdZ) / Math.max(0.01, dp);

            // Real collision if pedestrian steps directly in front of moving traffic car
            if (dp < 2.02 && agent.curSpeed > 2.2 && trafficHitCooldown <= 0) {
              trafficHitCooldown = 2.0;
              agent.pauseTimer = 2.4;
              agent.curSpeed = 0;
              agent.crashWobble = 0.55;

              const pushX = Math.abs(toPlayerX) + Math.abs(toPlayerZ) > 0.05 ? toPlayerX : -fwdZ;
              const pushZ = Math.abs(toPlayerX) + Math.abs(toPlayerZ) > 0.05 ? toPlayerZ : fwdX;
              knockbackVel.set(pushX, 0, pushZ).normalize().multiplyScalar(12.2);
              velY = 4.1;
              onGround = false;
              cameraShake = 0.52;
              burstRef.current = {
                pos: new THREE.Vector3(playerPos.x, groundHeight(playerPos.x, playerPos.z) + 0.9, playerPos.z),
                color: 0xfacc15,
                age: 0,
              };
              soundFX.playCarCrash(0.8);
              trafficBannerUntil = elapsed + 4.0;
              alertBannerMode = 'traffic';
              setFieldStatusAlert({
                kind: 'traffic',
                text: '¡Te atropelló un vehículo (-22 % energía)! Acude a Enfermería Ciudad Verde.',
              });
              onTrafficImpactRef.current();
            } else if (agent.handle.hitBox && dp < 5.5 && dot > 0.45) {
              // Taxis slow gently near sidewalk pedestrians so they can hail them
              yieldFactor = Math.min(yieldFactor, 0.35);
            } else if (dp < 3.2 && dot > 0.8) {
              yieldFactor = Math.min(yieldFactor, 0.55);
            }
          }

          if (playerHasDrivableCar) {
            const toCarX = carPos.x - agent.pos.x;
            const toCarZ = carPos.z - agent.pos.z;
            const dc = Math.hypot(toCarX, toCarZ);
            const dotC = (toCarX * fwdX + toCarZ * fwdZ) / Math.max(0.01, dc);
            const latC = Math.abs(toCarX * -fwdZ + toCarZ * fwdX);
            if (dc < 3.05 && inVehicleRef.current && carCrashCooldown <= 0) {
              carCrashCooldown = 1.35;
              agent.pauseTimer = 2.6;
              agent.crashCooldown = 6.0;
              agent.crashWobble = 0.9;

              const len = Math.max(0.05, dc);
              const nx = toCarX / len;
              const nz = toCarZ / len;
              const pushApart = 3.2 - dc;
              carPos.x = THREE.MathUtils.clamp(carPos.x + nx * pushApart, -202, 202);
              carPos.z = THREE.MathUtils.clamp(carPos.z + nz * pushApart, -202, 202);

              const relSpeed = Math.abs(carSpeed) + agent.curSpeed * 0.78;
              carRecoilVel.set(
                nx * (5.8 + relSpeed * 0.45),
                0,
                nz * (5.8 + relSpeed * 0.45)
              );
              carSpeed *= -0.44;
              const spinKick = (Math.random() - 0.5) * 0.24;
              carYaw += spinKick;
              yaw += spinKick;
              agent.curSpeed = 0;

              cameraShake = Math.min(0.9, 0.36 + relSpeed * 0.032);
              const midX = (carPos.x + agent.pos.x) * 0.5;
              const midZ = (carPos.z + agent.pos.z) * 0.5;
              burstRef.current = {
                pos: new THREE.Vector3(midX, groundHeight(midX, midZ) + 0.85, midZ),
                color: 0xf97316,
                age: 0,
              };
              soundFX.playCarCrash(Math.min(1.2, 0.65 + relSpeed * 0.04));

              const rawDmg = Math.max(10, Math.round(9 + relSpeed * 1.15));
              const energyLoss = Math.min(18, Math.max(7, Math.round(5 + relSpeed * 0.55)));
              const hasBumper = ownedCarUpgradesRef.current.includes('car_bumper');
              const shownDmg = hasBumper ? Math.max(4, Math.round(rawDmg * 0.5)) : rawDmg;

              trafficBannerUntil = elapsed + 4.2;
              alertBannerMode = 'traffic';
              setFieldStatusAlert({
                kind: 'traffic',
                text: `¡Choque vehicular (${Math.round(relSpeed * 3.6)} km/h)! -${shownDmg}% integridad · Ve al Taller Mecánico El Pistón.`,
              });
              onCarCrashRef.current(
                rawDmg,
                energyLoss,
                Math.round(relSpeed * 3.6),
                'Colisión contra vehículo en la avenida'
              );
            } else if (inVehicleRef.current && dc < 6.4 && dotC > 0.82 && latC < 2.2) {
              yieldFactor = Math.min(yieldFactor, 0.35);
            }
          }
        }

        // Anti-stall recovery: if a vehicle is held without a red light for > 2.4s, boost cleanly
        if (agent.pauseTimer <= 0 && !waitingAtRedLight && yieldFactor < 0.25 && agent.curSpeed < 0.35) {
          agent.stuckTimer += delta;
          if (agent.stuckTimer > 2.4) {
            agent.stuckTimer = 0;
            agent.stuckRecoveryTimer = 1.6;
          }
        } else {
          agent.stuckTimer = Math.max(0, agent.stuckTimer - delta * 2);
        }
        if (agent.stuckRecoveryTimer > 0 && !waitingAtRedLight) {
          yieldFactor = Math.max(yieldFactor, 0.85);
        }

        const targetSpd = agent.pauseTimer > 0 ? 0 : agent.baseSpeed * yieldFactor;
        agent.curSpeed += (targetSpd - agent.curSpeed) * Math.min(1, delta * 5.2);
        const moved = agent.curSpeed * delta;
        agent.dist = (agent.dist + moved) % agent.totalLen;
        const sample = sampleClosedLoop(agent.waypoints, agent.dist);
        const gy = groundHeight(sample.x, sample.z);
        agent.pos.set(sample.x, gy + 0.04, sample.z);

        let diff = sample.yaw - agent.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        agent.yaw += diff * Math.min(1, delta * 9.0);

        agent.handle.group.position.copy(agent.pos);
        agent.handle.group.rotation.y = agent.yaw;
        agent.handle.group.rotation.z =
          agent.crashWobble > 0 ? Math.sin(elapsed * 32) * agent.crashWobble * 0.11 : 0;
        agent.handle.group.rotation.x =
          agent.crashWobble > 0 ? Math.cos(elapsed * 26) * agent.crashWobble * 0.07 : 0;
        agent.handle.updateWheels(moved);
      }

      const pendingRide = pendingBoardRideRef.current;
      if (pendingRide) {
        pendingBoardRideRef.current = null;
        const rideHandle = world.parkRideHandles.find((h) => h.id === pendingRide.id);
        if (rideHandle) {
          if (inVehicleRef.current) {
            inVehicleRef.current = false;
            setInVehicle(false);
            setVehicleSpeed(0);
          }
          const {yaw: seatYaw, pitch: seatPitch} = rideHandle.getSeatTransform(_rideSeatPos);
          playerPos.copy(_rideSeatPos);
          yaw = seatYaw;
          pitch = seatPitch;
          velY = 0;
          onGround = true;
          activeRideRef.current = {
            id: pendingRide.id,
            parkKind: pendingRide.parkKind,
            name: pendingRide.name,
            lastSeatYaw: seatYaw,
            exitTriggered: false,
          };
          setActiveRideHud({
            id: pendingRide.id,
            parkKind: pendingRide.parkKind,
            name: pendingRide.name,
            manualControl: rideHandle.manualControl,
          });
        }
      }

      if (enterSubmarineRef.current) {
        enterSubmarineRef.current = false;
        inVehicleRef.current = false;
        inSubmarineRef.current = true;
        isInWaterNow = false;
        isUnderwaterNow = false;
        setWaterHudState(null);
        world.beachHandle.submarine.setFloodlights(subFloodlightsRef.current);
        const cockpit = world.beachHandle.submarine.getCockpitTransform(_rideSeatPos);
        playerPos.copy(_rideSeatPos);
        yaw = cockpit.yaw;
        pitch = -0.08;
        velY = 0;
        setSubmarineHudState({
          active: true,
          depthM: cockpit.depth,
          floodlights: subFloodlightsRef.current,
        });
      }
      if (exitSubmarineRef.current) {
        exitSubmarineRef.current = false;
        inSubmarineRef.current = false;
        setInSubmarine(false);
        setSubmarineHudState(null);
        world.beachHandle.submarine.resetToDock();
        playerPos.set(0, 0.85 + 1.72, 183.8);
        yaw = Math.PI;
        pitch = -0.04;
        velY = 0;
        onGround = true;
        soundFX.playMicrobitB();
      }

      if (!transitRideRef.current) {
        transitTaxiMesh.group.visible = false;
        transitBusMesh.group.visible = false;
      }

      if (!pausedRef.current) {
        const fwd =
          (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
          (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) +
          buttonMoveRef.current.forward;
        const strafe =
          (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
          (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) +
          buttonMoveRef.current.strafe;

        if (inSubmarineRef.current && interiorZoneRef.current === 'outdoor') {
          const ascend =
            (keys['Space'] ? 1 : 0) -
            (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyC'] ? 1 : 0);
          const steerInput = -strafe;
          world.beachHandle.submarine.setFloodlights(subFloodlightsRef.current);
          world.beachHandle.submarine.updateMotion(fwd, steerInput, ascend, delta, groundHeight);
          if (steerInput !== 0) {
            yaw += steerInput * delta * 1.45;
          }
          const cockpit = world.beachHandle.submarine.getCockpitTransform(_rideSeatPos);
          playerPos.copy(_rideSeatPos);
          camera.position.copy(_rideSeatPos);
          if (elapsed - lastSubHudSync > 0.12) {
            lastSubHudSync = elapsed;
            setSubmarineHudState({
              active: true,
              depthM: cockpit.depth,
              floodlights: subFloodlightsRef.current,
            });
          }
        } else if (activeRideRef.current) {
          const ar = activeRideRef.current;
          const rideHandle = world.parkRideHandles.find((h) => h.id === ar.id);
          if (!rideHandle || ar.exitTriggered) {
            if (rideHandle) {
              const exitY =
                groundHeight(rideHandle.platformPos.x, rideHandle.platformPos.z) + 1.72;
              playerPos.set(rideHandle.platformPos.x, exitY, rideHandle.platformPos.z);
              yaw = rideHandle.platformPos.yaw;
              pitch = -0.04;
            }
            velY = 0;
            onGround = true;
            activeRideRef.current = null;
            setActiveRideHud(null);
            soundFX.playMicrobitB();
          } else {
            if (rideHandle.manualControl && rideHandle.stepManual) {
              rideHandle.stepManual(fwd, delta);
            }
            const {yaw: seatYaw} = rideHandle.getSeatTransform(_rideSeatPos);
            if (!rideHandle.manualControl && ar.lastSeatYaw !== null) {
              let dYaw = seatYaw - ar.lastSeatYaw;
              while (dYaw > Math.PI) dYaw -= Math.PI * 2;
              while (dYaw < -Math.PI) dYaw += Math.PI * 2;
              yaw += dYaw;
            }
            ar.lastSeatYaw = seatYaw;
            playerPos.copy(_rideSeatPos);
            camera.position.copy(_rideSeatPos);
          }
        } else if (transitRideRef.current && interiorZoneRef.current === 'outdoor') {
          const tr = transitRideRef.current;
          const activeMesh = tr.mode === 'bus' ? transitBusMesh : transitTaxiMesh;
          const idleMesh = tr.mode === 'bus' ? transitTaxiMesh : transitBusMesh;
          idleMesh.group.visible = false;
          activeMesh.group.visible = true;

          if (tr.exitNow) {
            if (tr.phase === 'riding') {
              const dropX = THREE.MathUtils.clamp(
                activeMesh.group.position.x + Math.cos(activeMesh.group.rotation.y) * 2.3,
                -204,
                204
              );
              const dropZ = THREE.MathUtils.clamp(
                activeMesh.group.position.z - Math.sin(activeMesh.group.rotation.y) * 2.3,
                -204,
                204
              );
              playerPos.set(dropX, groundHeight(dropX, dropZ) + 1.72, dropZ);
            }
            activeMesh.group.visible = false;
            transitRideRef.current = null;
            setTransitRideHud(null);
            velY = 0;
            onGround = true;
            soundFX.playMicrobitB();
            appendLogRef.current(
              'observacion',
              tr.mode === 'bus' ? 'Bajaste del bus en ruta' : 'Bajaste del taxi en ruta',
              'Descendiste del vehículo antes de completar el recorrido.'
            );
          } else if (tr.phase === 'approaching') {
            const spd = (tr.mode === 'bus' ? 14.5 : 17.5) * tr.speedMult;
            const step = spd * delta;
            tr.approachDist += step;
            const sp = sampleOpenPath(tr.approachPts, tr.approachDist);
            const gy = groundHeight(sp.x, sp.z);
            activeMesh.group.position.set(sp.x, gy + 0.04, sp.z);
            activeMesh.group.rotation.y = sp.yaw;
            activeMesh.group.rotation.x = 0;
            activeMesh.group.rotation.z = 0;
            activeMesh.updateWheels(step);

            const fy = groundHeight(playerPos.x, playerPos.z) + 1.72;
            playerPos.y = fy;
            camera.position.set(playerPos.x, fy, playerPos.z);

            if (sp.finished) {
              tr.phase = 'riding';
              tr.routeDist = 0;
              const firstSp = sampleOpenPath(tr.routePts, 0);
              yaw = firstSp.yaw;
              pitch = -0.04;
              soundFX.playHealChime();
              setTransitRideHud({
                mode: tr.mode,
                phase: 'riding',
                routeLabel: tr.routeLabel,
                destName: tr.destName,
                progressPct: 0,
                speedMult: tr.speedMult,
              });
            }
          } else {
            if (tr.pauseTimer > 0) {
              tr.pauseTimer = Math.max(0, tr.pauseTimer - delta * tr.speedMult);
              const mx = activeMesh.group.position.x;
              const mz = activeMesh.group.position.z;
              const my = groundHeight(mx, mz);
              const myaw = activeMesh.group.rotation.y;
              playerPos.set(mx, my + 1.72, mz);
              camera.position.set(
                mx - Math.sin(myaw) * 0.35,
                my + (tr.mode === 'bus' ? 2.15 : 1.52),
                mz - Math.cos(myaw) * 0.35
              );
            } else {
              const spd = (tr.mode === 'bus' ? 13.5 : 17.0) * tr.speedMult;
              const step = spd * delta;
              tr.routeDist += step;
              const sp = sampleOpenPath(tr.routePts, tr.routeDist);
              const gy = groundHeight(sp.x, sp.z);
              activeMesh.group.position.set(sp.x, gy + 0.04, sp.z);
              activeMesh.group.rotation.y = sp.yaw;
              activeMesh.group.rotation.x = 0;
              activeMesh.group.rotation.z = 0;
              activeMesh.updateWheels(step);

              if (tr.mode === 'bus') {
                for (const stop of BUS_STOPS) {
                  if (tr.visitedStops.has(stop.id)) continue;
                  if (stop.name === tr.destName) continue;
                  if (Math.hypot(sp.x - stop.x, sp.z - stop.z) < 6.5) {
                    tr.visitedStops.add(stop.id);
                    tr.pauseTimer = 0.85;
                    break;
                  }
                }
              }

              playerPos.set(sp.x, gy + 1.72, sp.z);
              camera.position.set(
                sp.x - Math.sin(sp.yaw) * 0.35,
                gy + (tr.mode === 'bus' ? 2.15 : 1.52),
                sp.z - Math.cos(sp.yaw) * 0.35
              );

              if (elapsed - lastTransitHudSync > 0.15) {
                lastTransitHudSync = elapsed;
                const pct =
                  sp.totalLen > 0.1
                    ? Math.min(100, Math.round((tr.routeDist / sp.totalLen) * 100))
                    : 100;
                setTransitRideHud({
                  mode: tr.mode,
                  phase: 'riding',
                  routeLabel: tr.routeLabel,
                  destName: tr.destName,
                  progressPct: pct,
                  speedMult: tr.speedMult,
                });
              }

              if (sp.finished) {
                const dy = groundHeight(tr.destX, tr.destZ);
                playerPos.set(tr.destX, dy + 1.72, tr.destZ);
                yaw = tr.destYaw;
                pitch = -0.04;
                velY = 0;
                onGround = true;
                activeMesh.group.visible = false;
                transitRideRef.current = null;
                setTransitRideHud(null);
                soundFX.playMicrobitB();
                appendLogRef.current(
                  'observacion',
                  `Llegaste a ${tr.destName}`,
                  tr.onArriveSummary
                );
              }
            }
          }
        } else if (
          inVehicleRef.current &&
          playerHasDrivableCar &&
          interiorZoneRef.current === 'outdoor'
        ) {
          if (carRecoilVel.lengthSq() > 0.02) {
            carPos.x = THREE.MathUtils.clamp(carPos.x + carRecoilVel.x * delta, -202, 202);
            carPos.z = THREE.MathUtils.clamp(carPos.z + carRecoilVel.z * delta, -202, 202);
            carRecoilVel.multiplyScalar(Math.max(0, 1 - 5.2 * delta));
          }

          const effectiveTier = vehicleTierRef.current !== 'none' ? vehicleTierRef.current : 'sedan';
          const carSpec = VEHICLE_OPTIONS.find((v) => v.id === effectiveTier);
          const turboMult = ownedCarUpgradesRef.current.includes('car_turbo') ? 1.2 : 1.0;
          const damageMult = vehicleHealthRef.current <= 15 ? 0.42 : 1.0;
          const maxSpd = (carSpec?.maxSpeed ?? 16.5) * turboMult * damageMult;
          if (fwd > 0) {
            carSpeed = Math.min(maxSpd, carSpeed + 13.5 * delta);
          } else if (fwd < 0) {
            carSpeed = Math.max(-maxSpd * 0.45, carSpeed - 15.5 * delta);
          } else {
            carSpeed *= Math.max(0, 1 - 2.6 * delta);
            if (Math.abs(carSpeed) < 0.08) carSpeed = 0;
          }

          const steerDir = -strafe;
          if (Math.abs(carSpeed) > 0.25 && steerDir !== 0) {
            const turnAmount = steerDir * 1.95 * delta * Math.sign(carSpeed);
            carYaw += turnAmount;
            yaw += turnAmount;
          }

          carPos.x = THREE.MathUtils.clamp(
            carPos.x - Math.sin(carYaw) * carSpeed * delta,
            -202,
            202
          );
          carPos.z = THREE.MathUtils.clamp(
            carPos.z - Math.cos(carYaw) * carSpeed * delta,
            -202,
            148
          );
          const hitBuilding = resolveBuildingCollisions(
            carPos,
            1.45,
            houseTierRef.current !== 'none'
          );

          if (hitBuilding && Math.abs(carSpeed) > 4.8 && carCrashCooldown <= 0) {
            carCrashCooldown = 1.15;
            const impactSpd = Math.abs(carSpeed);
            carSpeed *= -0.4;
            cameraShake = Math.min(0.75, 0.28 + impactSpd * 0.03);
            burstRef.current = {
              pos: new THREE.Vector3(carPos.x, groundHeight(carPos.x, carPos.z) + 0.85, carPos.z),
              color: 0xf97316,
              age: 0,
            };
            soundFX.playCarCrash(Math.min(1.0, 0.55 + impactSpd * 0.035));
            const rawDmg = Math.max(8, Math.round(6 + impactSpd * 0.95));
            const hasBumper = ownedCarUpgradesRef.current.includes('car_bumper');
            const shownDmg = hasBumper ? Math.max(4, Math.round(rawDmg * 0.5)) : rawDmg;
            trafficBannerUntil = elapsed + 3.8;
            alertBannerMode = 'traffic';
            setFieldStatusAlert({
              kind: 'traffic',
              text: `¡Choque contra edificio (${Math.round(impactSpd * 3.6)} km/h)! -${shownDmg}% chasis · Ve al Mecánico.`,
            });
            onCarCrashRef.current(
              rawDmg,
              6,
              Math.round(impactSpd * 3.6),
              'Impacto frontal contra edificación urbana'
            );
          }

          if (vehicleHealthRef.current <= 35 && !burstRef.current && Math.abs(carSpeed) > 2.0) {
            burstRef.current = {
              pos: new THREE.Vector3(
                carPos.x - Math.sin(carYaw) * 1.4,
                groundHeight(carPos.x, carPos.z) + 1.05,
                carPos.z - Math.cos(carYaw) * 1.4
              ),
              color: 0x64748b,
              age: 0,
            };
          }

          const cy = groundHeight(carPos.x, carPos.z);
          playerVehicle.group.position.set(carPos.x, cy + 0.02, carPos.z);
          playerVehicle.group.rotation.y = carYaw;
          playerVehicle.updateMotion(carSpeed, steerDir, delta);

          const shakeX = cameraShake > 0 ? Math.sin(elapsed * 55) * cameraShake * 0.25 : 0;
          const shakeY = cameraShake > 0 ? Math.cos(elapsed * 47) * cameraShake * 0.18 : 0;
          playerPos.set(carPos.x, cy + 1.56, carPos.z);
          camera.position.set(
            carPos.x + Math.sin(carYaw) * 0.15 + shakeX,
            cy + 1.52 + shakeY,
            carPos.z + Math.cos(carYaw) * 0.15
          );

          if (elapsed - lastSpeedSync > 0.12) {
            lastSpeedSync = elapsed;
            setVehicleSpeed(carSpeed);
          }
        } else {
          // Knockback decay from traffic impact
          if (knockbackVel.lengthSq() > 0.01) {
            playerPos.x = THREE.MathUtils.clamp(playerPos.x + knockbackVel.x * delta, -204, 204);
            playerPos.z = THREE.MathUtils.clamp(playerPos.z + knockbackVel.z * delta, -204, 204);
            knockbackVel.multiplyScalar(Math.max(0, 1 - 4.8 * delta));
          }

          const waterVol =
            interiorZoneRef.current === 'outdoor'
              ? findWaterVolume(playerPos.x, playerPos.z)
              : null;
          const curFeetY = playerPos.y - 1.72;
          const isOnPierDeck =
            Math.abs(playerPos.x) <= 2.38 &&
            playerPos.z >= 152.2 &&
            playerPos.z <= 185.8 &&
            curFeetY >= 0.05;
          const activeWaterVol =
            waterVol && !isOnPierDeck && curFeetY < waterVol.surfaceY + 0.15 ? waterVol : null;
          isInWaterNow = Boolean(activeWaterVol);

          if (fwd !== 0 || strafe !== 0) {
            const bootsMult = ownedGearUpgradesRef.current.includes('gear_boots') ? 1.3 : 1.0;
            const finsMult = isInWaterNow && hasSwimFinsRef.current ? 1.55 : isInWaterNow ? 0.85 : 1.0;
            const speed =
              (keys['ShiftLeft'] || keys['ShiftRight'] ? 9.2 : 5.8) * bootsMult * finsMult;
            _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
            _right.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();
            _moveVec
              .set(0, 0, 0)
              .addScaledVector(_forward, fwd)
              .addScaledVector(_right, strafe)
              .normalize()
              .multiplyScalar(speed * delta);

            const zone = interiorZoneRef.current;
            if (zone === 'lobby') {
              playerPos.x = THREE.MathUtils.clamp(
                playerPos.x + _moveVec.x,
                LOBBY_CENTER.x - 7.1,
                LOBBY_CENTER.x + 7.1
              );
              playerPos.z = THREE.MathUtils.clamp(
                playerPos.z + _moveVec.z,
                LOBBY_CENTER.z - 6.1,
                LOBBY_CENTER.z + 6.1
              );
            } else if (zone === 'apt_101') {
              playerPos.x = THREE.MathUtils.clamp(
                playerPos.x + _moveVec.x,
                INTERIOR_CENTER.x - 5.6,
                INTERIOR_CENTER.x + 5.6
              );
              playerPos.z = THREE.MathUtils.clamp(
                playerPos.z + _moveVec.z,
                INTERIOR_CENTER.z - 5.2,
                INTERIOR_CENTER.z + 5.2
              );
            } else if (zone === 'apt_102' || zone === 'apt_201' || zone === 'apt_202') {
              const aptId = zone.replace('apt_', '') as '102' | '201' | '202';
              const c = APT_CENTERS[aptId];
              playerPos.x = THREE.MathUtils.clamp(playerPos.x + _moveVec.x, c.x - 4.7, c.x + 4.7);
              playerPos.z = THREE.MathUtils.clamp(playerPos.z + _moveVec.z, c.z - 4.2, c.z + 4.2);
            } else if (zone.startsWith('store_')) {
              const sk = zone.replace('store_', '') as StoreKind;
              const c = STORE_CENTERS[sk];
              playerPos.x = THREE.MathUtils.clamp(playerPos.x + _moveVec.x, c.x - 6.1, c.x + 6.1);
              playerPos.z = THREE.MathUtils.clamp(playerPos.z + _moveVec.z, c.z - 5.1, c.z + 5.1);
            } else {
              playerPos.x = THREE.MathUtils.clamp(playerPos.x + _moveVec.x, -204, 204);
              playerPos.z = THREE.MathUtils.clamp(playerPos.z + _moveVec.z, -204, 238);
              resolveBuildingCollisions(playerPos, 0.55, houseTierRef.current !== 'none');
            }
          }

          if (!activeRideRef.current && !transitRideRef.current) {
            if (activeWaterVol) {
              const waveSurf =
                activeWaterVol.surfaceY +
                (activeWaterVol.hasWaves
                  ? Math.sin(playerPos.x * 0.14 + elapsed * 1.8) * 0.12 +
                    Math.cos(playerPos.z * 0.24 - elapsed * 2.1) * 0.14
                  : 0);
              const seabedY = groundHeight(playerPos.x, playerPos.z);
              const swimUp = Boolean(keys['Space']);
              const swimDown = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyC']);
              if (swimUp) {
                velY += (4.0 - velY) * Math.min(1, delta * 7.5);
              } else if (swimDown) {
                velY += (-3.8 - velY) * Math.min(1, delta * 7.5);
              } else {
                // Smooth surface float when swimming gently without diving
                const restEyeY = waveSurf + 0.28;
                if (playerPos.y > waveSurf + 0.35) {
                  velY -= 9.8 * delta;
                } else {
                  velY += ((restEyeY - playerPos.y) * 4.2 - velY) * Math.min(1, delta * 5.0);
                }
              }
              playerPos.y = THREE.MathUtils.clamp(
                playerPos.y + velY * delta,
                seabedY + 0.95,
                waveSurf + 0.95
              );
              onGround = false;
              isUnderwaterNow = playerPos.y < waveSurf - 0.04;
              if (isUnderwaterNow) {
                const drainRate = hasProTankRef.current
                  ? 3.5
                  : hasDivingGogglesRef.current
                    ? 8.5
                    : 13.5;
                waterOxygen = Math.max(0, waterOxygen - drainRate * delta);
                if (waterOxygen <= 0.1) {
                  playerPos.y += 2.2 * delta;
                }
              } else {
                waterOxygen = Math.min(100, waterOxygen + 34 * delta);
              }
              const depthM = Math.max(0, waveSurf - playerPos.y);
              if (elapsed - lastWaterHudSync > 0.12) {
                lastWaterHudSync = elapsed;
                setWaterHudState({
                  inWater: true,
                  underwater: isUnderwaterNow,
                  locationName: activeWaterVol.label,
                  depthM,
                  oxygenPct: waterOxygen,
                  hasGoggles: hasDivingGogglesRef.current,
                });
              }
              camera.position.set(playerPos.x, playerPos.y, playerPos.z);
            } else {
              if (isUnderwaterNow || waterOxygen < 100 || elapsed - lastWaterHudSync > 0.25) {
                isUnderwaterNow = false;
                waterOxygen = Math.min(100, waterOxygen + 45 * delta);
                if (lastWaterHudSync >= 0) {
                  setWaterHudState(null);
                  lastWaterHudSync = -1;
                }
              }
              const floorY =
                interiorZoneRef.current !== 'outdoor'
                  ? 1.72
                  : outdoorWalkHeight(playerPos.x, playerPos.z, playerPos.y - 1.72) + 1.72;
              velY -= 15.5 * delta;
              playerPos.y += velY * delta;
              if (playerPos.y <= floorY) {
                playerPos.y = floorY;
                velY = 0;
                onGround = true;
              }
              const walkBob =
                onGround && (fwd !== 0 || strafe !== 0) ? Math.sin(elapsed * 9.5) * 0.042 : 0;
              const shakeX = cameraShake > 0 ? Math.sin(elapsed * 55) * cameraShake * 0.25 : 0;
              const shakeY = cameraShake > 0 ? Math.cos(elapsed * 47) * cameraShake * 0.18 : 0;
              camera.position.set(
                playerPos.x + shakeX,
                playerPos.y + walkBob + shakeY,
                playerPos.z
              );
            }
          }
        }

        // Plant Trampling Detection (walking or driving over garden beds & planted patches)
        let tramplingNow = false;
        let trampledPlotId: string | null = null;
        trampleStepCooldown = Math.max(0, trampleStepCooldown - delta);

        const isMovingOnGround =
          interiorZoneRef.current === 'outdoor' &&
          (inVehicleRef.current
            ? Math.abs(carSpeed) > 0.6
            : onGround && (fwd !== 0 || strafe !== 0));
        const footPos = inVehicleRef.current ? carPos : playerPos;

        for (const p of plotsRef.current) {
          const curVal = tramplePlotMap.get(p.id) ?? 0;
          const overBed =
            interiorZoneRef.current === 'outdoor' &&
            Math.abs(footPos.x - p.x) < 1.48 &&
            Math.abs(footPos.z - p.z) < 0.98 &&
            (inVehicleRef.current || footPos.y - groundHeight(p.x, p.z) < 2.25);
          if (overBed) {
            tramplingNow = true;
            trampledPlotId = p.id;
          }
          const nextVal = overBed
            ? Math.min(1, curVal + delta * (isMovingOnGround ? 4.8 : 2.2))
            : Math.max(0, curVal - delta * 0.75);
          tramplePlotMap.set(p.id, nextVal);
        }

        for (const t of tilesRef.current) {
          const curVal = trampleTileMap.get(t.id) ?? 0;
          const overPatch =
            interiorZoneRef.current === 'outdoor' &&
            t.state === 'planted' &&
            Math.hypot(footPos.x - t.x, footPos.z - t.z) < 0.85 &&
            (inVehicleRef.current || footPos.y - groundHeight(t.x, t.z) < 2.25);
          if (overPatch) {
            tramplingNow = true;
          }
          const nextVal = overPatch
            ? Math.min(1, curVal + delta * (isMovingOnGround ? 4.8 : 2.2))
            : Math.max(0, curVal - delta * 0.75);
          trampleTileMap.set(t.id, nextVal);
        }

        if (tramplingNow && isMovingOnGround && trampleStepCooldown <= 0) {
          trampleStepCooldown = 0.68;
          soundFX.playPlantTrample();
          onTrampleStepRef.current(inVehicleRef.current ? 'car' : 'foot', trampledPlotId);
        }

        if (elapsed > trafficBannerUntil) {
          if (tramplingNow) {
            if (alertBannerMode !== 'trample') {
              alertBannerMode = 'trample';
              setFieldStatusAlert({
                kind: 'trample',
                text: inVehicleRef.current
                  ? '¡Cuidado! Estás aplastando las plantas con tu vehículo (daña el suelo).'
                  : 'Estás pisando las plantas: evita caminar encima de los cultivos.',
              });
            }
          } else if (alertBannerMode !== 'none') {
            alertBannerMode = 'none';
            setFieldStatusAlert(null);
          }
        }

        if (elapsed - lastCoordTick > 0.22) {
          lastCoordTick = elapsed;
          const coordSrc =
            interiorZoneRef.current !== 'outdoor'
              ? interiorReturnRef.current
              : inVehicleRef.current
                ? carPos
                : playerPos;
          setPlayerCoord({x: coordSrc.x, z: coordSrc.z});
          setPlayerYawState(yaw);
          setLiveBuses(
            trafficAgents
              .filter((ag): ag is typeof ag & {routeId: BusRouteId} => Boolean(ag.routeId))
              .map((ag) => ({
                id: ag.id,
                routeId: ag.routeId,
                x: ag.pos.x,
                z: ag.pos.z,
                stopped: ag.pauseTimer > 0,
              }))
          );
        }
      }

      // Live Taxi Driver Shift Waypoint Beacon & Pickup/Dropoff Completion
      const activeTaxiJob = taxiJobRef.current;
      if (activeTaxiJob && activeTaxiJob.active) {
        const tx =
          activeTaxiJob.phase === 'pickup' ? activeTaxiJob.pickupX : activeTaxiJob.dropoffX;
        const tz =
          activeTaxiJob.phase === 'pickup' ? activeTaxiJob.pickupZ : activeTaxiJob.dropoffZ;
        taxiBeacon.update(
          elapsed,
          tx,
          tz,
          activeTaxiJob.phase,
          interiorZoneRef.current === 'outdoor'
        );
        const curPos = inVehicleRef.current ? carPos : playerPos;
        if (
          interiorZoneRef.current === 'outdoor' &&
          inVehicleRef.current &&
          taxiPhaseCooldown <= 0 &&
          Math.hypot(curPos.x - tx, curPos.z - tz) < 6.4
        ) {
          taxiPhaseCooldown = 1.6;
          onTaxiMilestoneReachedRef.current();
        }
      } else {
        taxiBeacon.update(elapsed, 0, 0, 'pickup', false);
      }

      camera.rotation.order = 'YXZ';
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;

      handGroup.visible =
        !inVehicleRef.current &&
        !activeRideRef.current &&
        !transitRideRef.current &&
        !inSubmarineRef.current &&
        interiorZoneRef.current === 'outdoor';
      for (const [tKey, tMesh] of toolGroups) {
        tMesh.visible = tKey === activeToolRef.current;
      }
      if (swingTimeRef.current > 0) {
        swingTimeRef.current = Math.max(0, swingTimeRef.current - delta);
        const s = Math.sin((swingTimeRef.current / 0.25) * Math.PI);
        handGroup.rotation.x = -0.65 * s;
        handGroup.position.z = -0.44 - 0.12 * s;
      } else {
        handGroup.rotation.x = Math.sin(elapsed * 1.8) * 0.015;
        handGroup.position.z = -0.44;
      }

      let nextAimKey = '';
      let nextAim: AimTarget = null;
      let aimedHitObj: THREE.Object3D | null = null;
      targetRing.visible = false;

      if (
        !inVehicleRef.current &&
        !activeRideRef.current &&
        !transitRideRef.current &&
        !inSubmarineRef.current
      ) {
        raycaster.setFromCamera(_rayCenter, camera);
        const list = zoneInteractables[interiorZoneRef.current];
        const hits = raycaster.intersectObjects(list, false);
        const validHit = hits.find((h) => !h.object.userData?.collected);

        if (validHit) {
          aimedHitObj = validHit.object;
          const obj = validHit.object;
          const ud = obj.userData;
          const rad = (ud.ringRadius as number | undefined) ?? 1.2;
          if (interiorZoneRef.current === 'outdoor' && obj.parent) {
            targetRing.visible = true;
            targetRing.scale.setScalar(rad + Math.sin(elapsed * 4) * 0.03);
            targetRing.position.set(
              obj.parent.position.x,
              obj.parent.position.y + 0.06,
              obj.parent.position.z
            );
          }

          if (ud.kind === 'lobby_exit') {
            nextAim = {kind: 'lobby_exit'};
            nextAimKey = 'lobby-exit';
          } else if (ud.kind === 'apt_door') {
            nextAim = {
              kind: 'apt_door',
              aptId: ud.aptId as '101' | '102' | '201' | '202',
              label: String(ud.label),
            };
            nextAimKey = `apt-door-${ud.aptId}`;
          } else if (ud.kind === 'neighbor_exit') {
            nextAim = {kind: 'neighbor_exit', aptId: String(ud.aptId)};
            nextAimKey = `neighbor-exit-${ud.aptId}`;
          } else if (ud.kind === 'neighbor_interact') {
            nextAim = {
              kind: 'neighbor_interact',
              aptId: ud.aptId as '102' | '201' | '202',
              title: String(ud.title),
              subtitle: String(ud.subtitle),
              actionLabel: String(ud.actionLabel),
            };
            nextAimKey = `neighbor-interact-${ud.aptId}`;
          } else if (ud.kind === 'store_counter') {
            nextAim = {
              kind: 'store_counter',
              storeKind: ud.storeKind as StoreKind,
              label: String(ud.label),
            };
            nextAimKey = `store-counter-${ud.storeKind}`;
          } else if (ud.kind === 'fashion_probador') {
            nextAim = {
              kind: 'fashion_probador',
              storeKind: 'fashion',
              label: String(ud.name ?? 'Probador 3D Aura Urbana'),
            };
            nextAimKey = 'fashion-probador';
          } else if (ud.kind === 'store_exit') {
            nextAim = {kind: 'store_exit', label: String(ud.label)};
            nextAimKey = `store-exit-${ud.label}`;
          } else if (ud.kind === 'interior_exit') {
            nextAim = {kind: 'interior_exit'};
            nextAimKey = 'int-exit';
          } else if (ud.kind === 'interior_bed') {
            nextAim = {kind: 'interior_bed'};
            nextAimKey = 'int-bed';
          } else if (ud.kind === 'interior_kitchen') {
            nextAim = {kind: 'interior_kitchen'};
            nextAimKey = 'int-kitchen';
          } else if (ud.kind === 'interior_desk') {
            nextAim = {kind: 'interior_desk'};
            nextAimKey = 'int-desk';
          } else if (ud.kind === 'plot') {
            const found = plotsRef.current.find((p) => p.id === ud.id);
            if (found) {
              nextAim = {kind: 'plot', plot: found};
              nextAimKey = `plot-${found.id}-${found.status}-${Math.round(found.moisture)}-${Boolean(found.mulched)}-${found.treatedCount}-${Boolean(found.composted)}`;
            }
          } else if (ud.kind === 'tile') {
            const found = tilesRef.current.find((t) => t.id === ud.id);
            if (found) {
              nextAim = {kind: 'tile', tile: found};
              nextAimKey = `tile-${found.id}-${found.state}-${Math.round(found.bloomBoost * 10)}`;
            }
          } else if (ud.kind === 'station') {
            const found = FIELD_STATIONS.find((s) => s.id === ud.id);
            if (found) {
              nextAim = {kind: 'station', station: found};
              nextAimKey = `station-${found.id}`;
            }
          } else if (ud.kind === 'building') {
            const found = CITY_BUILDINGS.find((b) => b.id === ud.id);
            if (found) {
              nextAim = {kind: 'building', building: found};
              nextAimKey = `bld-${found.id}`;
            }
          } else if (ud.kind === 'house') {
            nextAim = {kind: 'house', tier: houseTierRef.current};
            nextAimKey = `house-${houseTierRef.current}`;
          } else if (ud.kind === 'vehicle' && (vehicleTierRef.current !== 'none' || loanerActive)) {
            nextAim = {
              kind: 'vehicle',
              tier: vehicleTierRef.current !== 'none' ? vehicleTierRef.current : 'sedan',
            };
            nextAimKey = `car-${nextAim.tier}`;
          } else if (ud.kind === 'taxi_stand') {
            nextAim = {kind: 'taxi_stand', id: String(ud.id), name: String(ud.name)};
            nextAimKey = `taxi-stand-${ud.id}`;
          } else if (ud.kind === 'taxi_cab') {
            nextAim = {kind: 'taxi_cab', id: String(ud.id)};
            nextAimKey = `taxi-cab-${ud.id}`;
          } else if (ud.kind === 'bus_stop') {
            nextAim = {
              kind: 'bus_stop',
              id: String(ud.id),
              name: String(ud.name),
              routeIds: (ud.routeIds as BusRouteId[]) ?? ['B1'],
            };
            nextAimKey = `bus-stop-${ud.id}`;
          } else if (ud.kind === 'bus_vehicle') {
            const idStr = String(ud.id);
            const routeId: BusRouteId = idStr.includes('B4')
              ? 'B4'
              : idStr.includes('B3')
                ? 'B3'
                : idStr.includes('B2')
                  ? 'B2'
                  : 'B1';
            nextAim = {kind: 'bus_vehicle', id: idStr, routeId};
            nextAimKey = `bus-veh-${idStr}`;
          } else if (ud.kind === 'park_booth') {
            nextAim = {
              kind: 'park_booth',
              parkKind: ud.parkKind as ThemeParkKind,
              name: String(ud.name),
            };
            nextAimKey = `park-booth-${ud.parkKind}`;
          } else if (ud.kind === 'park_ride') {
            nextAim = {
              kind: 'park_ride',
              id: String(ud.id),
              parkKind: ud.parkKind as ThemeParkKind,
              name: String(ud.name),
            };
            nextAimKey = `park-ride-${ud.id}`;
          } else if (ud.kind === 'park_game') {
            nextAim = {
              kind: 'park_game',
              id: String(ud.id),
              gameType: ud.gameType as FairgroundGameType,
              parkKind: ud.parkKind as ThemeParkKind,
              name: String(ud.name),
            };
            nextAimKey = `park-game-${ud.id}`;
          } else if (ud.kind === 'beach_kiosk') {
            nextAim = {kind: 'beach_kiosk', id: String(ud.id), name: String(ud.name)};
            nextAimKey = `beach-kiosk-${ud.id}`;
          } else if (ud.kind === 'beach_dive_shop') {
            nextAim = {kind: 'beach_dive_shop', id: String(ud.id), name: String(ud.name)};
            nextAimKey = `beach-dive-${ud.id}`;
          } else if (ud.kind === 'beach_sub_dock') {
            nextAim = {kind: 'beach_sub_dock', id: String(ud.id), name: String(ud.name)};
            nextAimKey = `beach-sub-${ud.id}`;
          } else if (ud.kind === 'npc') {
            const found = CITY_NPCS.find((n) => n.id === ud.id);
            if (found) {
              nextAim = {kind: 'npc', npc: found};
              nextAimKey = `npc-${found.id}`;
            }
          } else if (ud.kind === 'walking_citizen') {
            const found = WALKING_CITIZENS.find((c) => c.id === ud.id);
            if (found) {
              nextAim = {kind: 'walking_citizen', citizen: found};
              nextAimKey = `walk-${found.id}`;
            }
          } else if (ud.kind === 'icecream_cart') {
            const found = ICE_CREAM_CARTS.find((c) => c.id === ud.id);
            if (found) {
              nextAim = {kind: 'icecream_cart', cart: found};
              nextAimKey = `icecream-${found.id}`;
            }
          } else if (ud.kind === 'world_pickup') {
            const found = WORLD_PICKUPS.find((pk) => pk.id === ud.id);
            if (found && !collectedPickupIdsRef.current.includes(found.id)) {
              nextAim = {kind: 'world_pickup', pickup: found};
              nextAimKey = `pickup-${found.id}`;
            }
          }
        }
      }

      if (nextAimKey !== lastAimKey) {
        lastAimKey = nextAimKey;
        setAimTarget(nextAim);
      }

      for (const p of plotsRef.current) {
        plotHandles
          .get(p.id)
          ?.updateVisuals(
            p,
            elapsed,
            nextAim?.kind === 'plot' && nextAim.plot.id === p.id,
            tramplePlotMap.get(p.id) ?? 0
          );
      }
      for (const t of tilesRef.current) {
        patchHandles.get(t.id)?.updateVisuals(t, elapsed, trampleTileMap.get(t.id) ?? 0);
      }
      for (const {station, handle} of stationHandles) {
        handle.update(elapsed, nextAim?.kind === 'station' && nextAim.station.id === station.id);
      }
      for (const {pickup, handle} of pickupHandles) {
        const isDone = collectedPickupIdsRef.current.includes(pickup.id);
        if (handle.isCollected() !== isDone) {
          handle.setCollected(isDone);
        }
        handle.update(
          elapsed,
          nextAim?.kind === 'world_pickup' && nextAim.pickup.id === pickup.id
        );
      }
      for (const {building, handle} of buildingHandles) {
        handle.update(
          elapsed,
          nextAim?.kind === 'building' && nextAim.building.id === building.id
        );
      }
      for (const {cart, handle} of iceCreamCartHandles) {
        handle.update(
          elapsed,
          nextAim?.kind === 'icecream_cart' && nextAim.cart.id === cart.id
        );
      }
      for (const tsHandle of taxiStandHandles) {
        tsHandle.update(
          elapsed,
          nextAim?.kind === 'taxi_stand' && nextAim.id === tsHandle.id
        );
      }
      for (const bsHandle of busStopHandles) {
        bsHandle.update(
          elapsed,
          nextAim?.kind === 'bus_stop' && nextAim.id === bsHandle.id
        );
      }
      for (const pbHandle of world.parkBoothHandles) {
        pbHandle.update(
          elapsed,
          nextAim?.kind === 'park_booth' && nextAim.parkKind === pbHandle.parkKind
        );
      }
      for (const prHandle of world.parkRideHandles) {
        prHandle.update(
          elapsed,
          delta,
          nextAim?.kind === 'park_ride' && nextAim.id === prHandle.id
        );
      }
      for (const pgHandle of world.parkGameHandles) {
        pgHandle.update(elapsed, nextAim?.kind === 'park_game' && nextAim.id === pgHandle.id);
      }
      world.beachHandle.update(elapsed, delta, aimedHitObj);
      for (const {npc, handle} of npcHandles) {
        handle.update(elapsed, nextAim?.kind === 'npc' && nextAim.npc.id === npc.id, playerPos);
      }
      for (const wc of walkingCitizenAgents) {
        const isAimed =
          nextAim?.kind === 'walking_citizen' && nextAim.citizen.id === wc.citizen.id;
        const closeToPlayer =
          interiorZoneRef.current === 'outdoor' &&
          Math.hypot(playerPos.x - wc.handle.group.position.x, playerPos.z - wc.handle.group.position.z) < 2.2;
        const moving = !pausedRef.current && !isAimed && !closeToPlayer;
        if (moving) {
          const step = wc.citizen.speed * delta;
          wc.dist = (wc.dist + step) % wc.totalLen;
          wc.walkPhase += step * 3.4;
          const sp = sampleClosedLoop(wc.citizen.waypoints, wc.dist);
          const gy = groundHeight(sp.x, sp.z);
          wc.handle.group.position.set(sp.x, gy, sp.z);
          // Model faces +Z while sampleClosedLoop returns yaw for -Z forward
          const targetYaw = sp.yaw + Math.PI;
          let diff = targetYaw - wc.handle.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          wc.handle.group.rotation.y += diff * Math.min(1, delta * 8.0);
        }
        wc.handle.updateWalk(elapsed, isAimed, playerPos, wc.walkPhase, moving);
      }
      playerHouse.update(elapsed, nextAim?.kind === 'house');
      lobbyInterior.update(elapsed);
      apartmentInterior.update(elapsed);
      for (const nInt of neighborInteriors) nInt.update(elapsed);
      for (const sInt of storeInteriors) sInt.update(elapsed);

      const burst = burstRef.current;
      if (burst) {
        burst.age += delta;
        burstGroup.visible = true;
        partMat.color.setHex(burst.color);
        burstParticles.forEach((pt) => {
          pt.mesh.position.set(
            burst.pos.x + pt.vel.x * burst.age,
            burst.pos.y + pt.vel.y * burst.age - 3.6 * burst.age * burst.age,
            burst.pos.z + pt.vel.z * burst.age
          );
        });
        if (burst.age > 0.65) {
          burstGroup.visible = false;
          burstRef.current = null;
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      world.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      partGeo.dispose();
      partMat.dispose();
      realTex.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const handleBuyShopItem = (itemId: string, finalPrice: number) => {
    if (money < finalPrice) return;
    setMoney((m) => m - finalPrice);
    if (itemId === 'buy_water') setWaterCharges((c) => c + 5);
    else if (itemId === 'buy_bio') {
      unlockTool('biocontrol');
      addPestSupply('general_bio', 4);
    } else if (itemId === 'buy_compost') {
      unlockTool('compost');
      setCompostCharges((c) => c + 4);
    } else if (itemId === 'buy_seeds') {
      unlockTool('sembrar');
      setSeedCount((s) => s + 6);
    } else if (itemId === 'buy_probes') {
      unlockTool('sonda');
      setProbeCharges((p) => p + 3);
    } else if (itemId === 'buy_sensor_pack') {
      unlockTool('sonda');
      setWaterCharges((c) => c + 6);
      setProbeCharges((p) => p + 3);
    } else if (itemId === 'buy_coffee') setEnergy((e) => Math.min(100, e + 45));
    else if (itemId === 'buy_lunch') setEnergy(100);
    else if (itemId === 'buy_juice') setEnergy((e) => Math.min(100, e + 40));
    else if (itemId === 'buy_pantry_box') setPantryFood((f) => f + 4);
    else if (itemId === 'inf_bandage') setEnergy((e) => Math.min(100, e + 45));
    else if (itemId === 'inf_checkup') setEnergy(100);
    else if (itemId === 'inf_medkit') {
      setEnergy((e) => Math.min(100, e + 30));
      setPantryFood((f) => f + 3);
    } else if (itemId === 'ws_azadon_pack') {
      unlockTool('compost');
      unlockTool('sembrar');
      setCompostCharges((c) => c + 5);
      setSeedCount((s) => s + 4);
    } else if (itemId === 'ws_irrigation_kit') {
      unlockTool('sonda');
      setWaterCharges((c) => c + 6);
      setProbeCharges((p) => p + 2);
    } else if (itemId === 'ws_biomix') {
      unlockTool('biocontrol');
      addPestSupply('trampa_babosas', 2);
      addPestSupply('macerado_ajo', 2);
      addPestSupply('ortiga_neem', 2);
    } else if (itemId === 'mech_patch') setVehicleHealth((h) => Math.min(100, h + 45));
    else if (itemId === 'mech_full') setVehicleHealth(100);
    else if (itemId === 'bk_croissant') setEnergy((e) => Math.min(100, e + 40));
    else if (itemId === 'bk_bread_box') setPantryFood((f) => f + 4);
    else if (itemId === 'lib_atlas') {
      unlockTool('sonda');
      setWaterSavedMl((s) => s + 2500);
      setProbeCharges((p) => p + 2);
    } else if (itemId === 'lib_compendium') {
      unlockTool('sembrar');
      unlockTool('biocontrol');
      setSeedCount((s) => s + 4);
      addPestSupply('trampa_babosas', 1);
      addPestSupply('macerado_ajo', 1);
      addPestSupply('ortiga_neem', 1);
    } else if (itemId === 'gym_cardio') setEnergy((e) => Math.min(100, e + 55));
    else if (itemId === 'gym_recovery') setEnergy(100);
    else if (itemId === 'rest_bowl') setEnergy((e) => Math.min(100, e + 75));
    else if (itemId === 'rest_feast') {
      setEnergy(100);
      setPantryFood((f) => f + 3);
    } else if (itemId === 'cin_doc') setEnergy((e) => Math.min(100, e + 50));
    else if (itemId === 'cin_vip') setEnergy((e) => Math.min(100, e + 85));

    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (item) {
      appendLog(
        'intervencion',
        `Servicio / Compra: ${item.name}`,
        `Inversión: $${finalPrice.toLocaleString('es-CO')} COP (${item.rewardText}).`
      );
    }
  };

  const handleBankDeposit = (amount: number) => {
    if (amount <= 0 || money < amount) return;
    setMoney((m) => m - amount);
    setBankSavings((b) => b + amount);
    appendLog(
      'observacion',
      `Depósito en Banco Eco-Urbano (+$${amount.toLocaleString('es-CO')} COP)`,
      'Tus ahorros generan +8 % de rendimiento al dormir en tu vivienda.'
    );
  };

  const handleBankWithdraw = (amount: number) => {
    if (amount <= 0 || bankSavings < amount) return;
    setBankSavings((b) => b - amount);
    setMoney((m) => m + amount);
    appendLog(
      'observacion',
      `Retiro del Banco Eco-Urbano ($${amount.toLocaleString('es-CO')} COP)`,
      'Efectivo transferido a tu billetera disponible.'
    );
  };

  const handleClaimEcoGrant = () => {
    if (ecoGrantClaimed) return;
    setEcoGrantClaimed(true);
    setMoney((m) => m + 45000);
    setFriendships((prev) => ({
      ...prev,
      'NPC-MONICA': {
        ...(prev['NPC-MONICA'] ?? {points: 0, topicsAsked: [], greetedToday: false}),
        points: Math.min(100, (prev['NPC-MONICA']?.points ?? 0) + 15),
      },
    }));
    appendLog(
      'intervencion',
      'Subsidio Verde Municipal cobrado (+$45.000 COP)',
      'Fondo de fomento ciudadano entregado por Mónica Restrepo en Banco Eco-Urbano.'
    );
  };

  const handleDeliverSamples = () => {
    if (sampleCount <= 0) return;
    const pay = sampleCount * 25000;
    setMoney((m) => m + pay);
    setSampleCount(0);
    setFriendships((prev) => ({
      ...prev,
      'NPC-LUCIA': {
        ...(prev['NPC-LUCIA'] ?? {points: 0, topicsAsked: [], greetedToday: false}),
        points: Math.min(100, (prev['NPC-LUCIA']?.points ?? 0) + 12),
      },
    }));
    appendLog(
      'intervencion',
      `Entrega de muestras a Lucía (+$${pay.toLocaleString('es-CO')})`,
      'Las muestras botánicas fueron procesadas en Agroveterinaria El Sembrador.'
    );
  };

  const handleSellHarvest = (totalPay: number) => {
    if (harvestedToday || totalPay <= 0) return;
    setMoney((m) => m + totalPay);
    setHarvestedToday(true);
    setFriendships((prev) => ({
      ...prev,
      'NPC-ANDRES': {
        ...(prev['NPC-ANDRES'] ?? {points: 0, topicsAsked: [], greetedToday: false}),
        points: Math.min(100, (prev['NPC-ANDRES']?.points ?? 0) + 10),
      },
      'NPC-SOFIA': {
        ...(prev['NPC-SOFIA'] ?? {points: 0, topicsAsked: [], greetedToday: false}),
        points: Math.min(100, (prev['NPC-SOFIA']?.points ?? 0) + 10),
      },
    }));
    appendLog(
      'intervencion',
      `Venta de cosecha orgánica (+$${totalPay.toLocaleString('es-CO')})`,
      'Las hortalizas viables de la huerta fueron comercializadas exitosamente.'
    );
  };

  const handleSellMarketGoods = (goods: MarketGoodsKind, unitPay: number) => {
    if (goods === 'samples') {
      if (sampleCount <= 0) return;
      setSampleCount((s) => s - 1);
    } else if (goods === 'bio') {
      const curStock = pestStockRef.current;
      const chosenKey = (
        ['general_bio', 'trampa_babosas', 'macerado_ajo', 'ortiga_neem'] as PestItemId[]
      ).find((k) => (curStock[k] ?? 0) > 0);
      if (!chosenKey) return;
      addPestSupply(chosenKey, -1);
    } else if (goods === 'compost') {
      if (compostCharges <= 0) return;
      setCompostCharges((c) => c - 1);
    } else if (goods === 'seeds') {
      if (seedCount <= 0) return;
      setSeedCount((s) => s - 1);
    }
    setMoney((m) => m + unitPay);
    setFriendships((prev) => ({
      ...prev,
      'NPC-SOFIA': {
        ...(prev['NPC-SOFIA'] ?? {points: 0, topicsAsked: [], greetedToday: false}),
        points: Math.min(100, (prev['NPC-SOFIA']?.points ?? 0) + 4),
      },
    }));
    appendLog(
      'intervencion',
      `Venta en Plaza Mayor (+$${unitPay.toLocaleString('es-CO')})`,
      `Producto agrícola vendido en el Gran Mercado Plaza Mayor.`
    );
  };

  const handleBuyHouse = (tier: Exclude<HouseTierId, 'none'>, finalPrice: number) => {
    if (money < finalPrice) return;
    setMoney((m) => m - finalPrice);
    setHouseTier(tier);
    const chosen = HOUSE_OPTIONS.find((h) => h.id === tier);
    appendLog(
      'intervencion',
      `Vivienda adquirida: ${chosen?.name ?? tier}`,
      `Inversión inmobiliaria de $${finalPrice.toLocaleString('es-CO')} COP.`
    );
  };

  const handleBuyVehicle = (tier: Exclude<VehicleTierId, 'none'>, finalPrice: number) => {
    if (money < finalPrice) return;
    setMoney((m) => m - finalPrice);
    setVehicleTier(tier);
    setVehicleHealth(100);
    const chosen = VEHICLE_OPTIONS.find((v) => v.id === tier);
    if (chosen) setCarPaintHex(chosen.colorHex);
    appendLog(
      'intervencion',
      `Vehículo comprado: ${chosen?.name ?? tier}`,
      `Ya está estacionado en la Avenida Este listo para conducir ($${finalPrice.toLocaleString('es-CO')} COP).`
    );
  };

  const handleBuyHomeUpgrade = (upgradeId: string, finalPrice: number) => {
    if (money < finalPrice || ownedHomeUpgrades.includes(upgradeId)) return;
    setMoney((m) => m - finalPrice);
    setOwnedHomeUpgrades((prev) => [...prev, upgradeId]);
    const item = HOME_UPGRADES.find((u) => u.id === upgradeId);
    appendLog(
      'intervencion',
      `Mueble instalado en vivienda: ${item?.name ?? upgradeId}`,
      `Ya es visible dentro de tu departamento o casa 3D ($${finalPrice.toLocaleString('es-CO')} COP).`
    );
  };

  const handleBuyGearUpgrade = (upgradeId: string, finalPrice: number) => {
    if (money < finalPrice) return;
    if (upgradeId !== 'gear_pantry' && ownedGearUpgrades.includes(upgradeId)) return;
    setMoney((m) => m - finalPrice);
    if (upgradeId === 'gear_pantry') {
      setPantryFood((f) => f + 5);
    } else {
      setOwnedGearUpgrades((prev) => [...prev, upgradeId]);
      if (upgradeId === 'gear_backpack') {
        unlockTool('biocontrol');
        unlockTool('compost');
        unlockTool('sonda');
        setWaterCharges((c) => c + 3);
        addPestSupply('trampa_babosas', 1);
        addPestSupply('macerado_ajo', 1);
        addPestSupply('ortiga_neem', 1);
        setCompostCharges((c) => c + 3);
        setProbeCharges((p) => p + 2);
      }
    }
    const item = GEAR_UPGRADES.find((g) => g.id === upgradeId);
    appendLog(
      'intervencion',
      `Equipamiento adquirido: ${item?.name ?? upgradeId}`,
      `Inversión de $${finalPrice.toLocaleString('es-CO')} COP.`
    );
  };

  const handleBuyCarUpgrade = (upgradeId: string, finalPrice: number) => {
    if (money < finalPrice || ownedCarUpgrades.includes(upgradeId)) return;
    setMoney((m) => m - finalPrice);
    setOwnedCarUpgrades((prev) => [...prev, upgradeId]);
    const item = CAR_UPGRADES.find((c) => c.id === upgradeId);
    appendLog(
      'intervencion',
      `Mejora automotriz instalada: ${item?.name ?? upgradeId}`,
      `Inversión de $${finalPrice.toLocaleString('es-CO')} COP.`
    );
  };

  const handleChangeCarPaint = (hex: number, price: number) => {
    if (money < price) return;
    setMoney((m) => m - price);
    setCarPaintHex(hex);
    appendLog(
      'intervencion',
      'Pintura personalizada aplicada al vehículo',
      `Taller Motores del Valle ($${price.toLocaleString('es-CO')} COP).`
    );
  };

  const handleAskTopic = (npcId: string, topicId: string, gain: number) => {
    setFriendships((prev) => {
      const cur = prev[npcId] ?? {points: 0, topicsAsked: [], greetedToday: false};
      if (cur.topicsAsked.includes(topicId)) return prev;
      return {
        ...prev,
        [npcId]: {
          ...cur,
          points: Math.min(100, cur.points + gain),
          topicsAsked: [...cur.topicsAsked, topicId],
        },
      };
    });
  };

  const handleGreetNpc = (npcId: string) => {
    setEnergy((e) => Math.min(100, e + 10));
    setFriendships((prev) => {
      const cur = prev[npcId] ?? {points: 0, topicsAsked: [], greetedToday: false};
      if (cur.greetedToday) return prev;
      return {
        ...prev,
        [npcId]: {
          ...cur,
          points: Math.min(100, cur.points + 15),
          greetedToday: true,
        },
      };
    });
  };

  const handleExportReport = () => {
    const lines = [
      'BITÁCORA DE CAMPO Y CIUDAD — GREEN TECH',
      `Día ${dayCount} · Hora: ${formatHourClock(hourFloat)} h`,
      `Saldo actual: $${money.toLocaleString('es-CO')} COP`,
      `Vivienda: ${HOUSE_OPTIONS.find((h) => h.id === houseTier)?.name ?? 'Sin casa'}`,
      `Vehículo: ${VEHICLE_OPTIONS.find((v) => v.id === vehicleTier)?.name ?? 'Sin auto'}`,
      `Amigos en ciudad: ${friendsCount}/${CITY_NPCS.length + WALKING_CITIZENS.length}`,
      `Agua ahorrada por riego exacto: ${waterSavedMl.toLocaleString('es-CO')} mL`,
      `Sectores revegetados: ${tiles.filter((t) => t.state === 'planted').length} / ${tiles.length}`,
      '',
      'ESTADO DE PARCELAS:',
      ...plots.map(
        (p) =>
          `- ${p.id} ${p.name}: ${p.status.toUpperCase()} | Humedad ${Math.round(p.moisture)}% | Suelo ${Math.round(p.soilHealth)}% | Plaga: ${p.pest}`
      ),
      '',
      'REGISTRO DE BITÁCORA:',
      ...logs.map((l) => `[${l.hourLabel} h] ${l.title} — ${l.detail}`),
    ];
    const blob = new Blob([lines.join('\n')], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bitacora-green-tech-dia${dayCount}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-900">
      <div ref={mountRef} className="w-full h-full" />

      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 text-white p-6">
          <div className="max-w-md bg-slate-900 border border-slate-700 rounded-lg p-6 text-center">
            <h2 className="text-lg font-semibold">Vista 3D en pausa</h2>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}

      {!started && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 overflow-y-auto">
          <div className="max-w-3xl w-full bg-white border border-slate-300 rounded-lg shadow-2xl overflow-hidden my-auto">
            <div className="h-40 sm:h-48 relative bg-slate-900 overflow-hidden">
              <img
                src="/src/assets/images/huerta_escolar_greentech_1795112877227.jpg"
                alt="Huerta urbana Green Tech"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/88 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <p className="text-xs font-mono text-emerald-300">
                  Simulador Realista Urbano en Primera Persona · Dirección: Dra. Camila Mendoza
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
                  Green Tech: Huerta y Vida en la Ciudad
                </h1>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                Explora una superciudad con <strong>4 anillos de bulevares</strong>, plazas con
                esculturas y fuentes, <strong>red de Bus Urbano (B1/B2/B3) y Taxi [T]</strong>,{' '}
                <strong>Minimapa y Mapa completo [M]</strong>, carritos de helados y{' '}
                <strong>16 establecimientos transitables</strong>. Si quieres trabajar en la huerta,
                habla con la <strong>Dra. Camila Mendoza</strong> para activarte en el proyecto.
              </p>

              <div>
                <div className="text-xs font-semibold text-slate-900 mb-2">
                  Elige tu rol profesional para iniciar:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {RESEARCHER_ROLES.map((role) => {
                    const active = role.id === selectedRoleId;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => {
                          soundFX.playMicrobitA();
                          setSelectedRoleId(role.id);
                        }}
                        className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-teal-900 text-white border-teal-900'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{role.title}</span>
                          <span
                            className={`text-[10px] font-mono ${
                              active ? 'text-teal-200' : 'text-teal-800'
                            }`}
                          >
                            ${role.startingMoney.toLocaleString('es-CO')}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-[11px] leading-snug ${
                            active ? 'text-slate-200' : 'text-slate-600'
                          }`}
                        >
                          {role.specialty}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded p-3 text-slate-700">
                <div>WASD: Caminar / Conducir</div>
                <div>[E] / Clic: Entrar / Actuar</div>
                <div>[M] Mapa · [T] Bus/Taxi</div>
                <div>[G] Amigos · [H] Dra. Camila</div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const chosen =
                      RESEARCHER_ROLES.find((r) => r.id === selectedRoleId) ??
                      RESEARCHER_ROLES[3];
                    setWaterCharges(chosen.startingWater);
                    setOwnedTools(INITIAL_OWNED_TOOLS);
                    setEquippedPestItem('general_bio');
                    setPestStock({
                      general_bio: chosen.startingBio,
                      trampa_babosas: 0,
                      macerado_ajo: 0,
                      ortiga_neem: 0,
                    });
                    setSeedCount(chosen.startingSeeds);
                    setCompostCharges(chosen.startingCompost);
                    setProbeCharges(chosen.startingProbes);
                    setMoney(chosen.startingMoney);
                    soundFX.playHealChime();
                    onStartGame();
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-md cursor-pointer transition-colors"
                >
                  Iniciar como {activeRole.title}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {started &&
        !fullMapOpen &&
        !inventoryOpen &&
        !wardrobeOpen &&
        !beachVendor &&
        !activeTaskModal &&
        !activeBuildingModal &&
        !activeIceCreamCart &&
        !activeDialogueNpcId &&
        !activeParkModal &&
        !taxiModalOpen &&
        !bitacoraOpen &&
        !socialState.open && (
          <GameHUD
            dayCount={dayCount}
            hourLabel={formatHourClock(hourFloat)}
            activeRole={activeRole}
            assignedApartment={assignedApartment}
            guestName={guestName}
            huertaHired={huertaHired}
            money={money}
            energy={energy}
            friendsCount={friendsCount}
            houseTier={houseTier}
            vehicleTier={vehicleTier}
            vehicleHealth={vehicleHealth}
            interiorZoneLabel={
              interiorZone === 'outdoor'
                ? null
                : interiorZone === 'lobby'
                  ? 'Recepción y Pasillo · Edificio Los Cedros'
                  : interiorZone === 'apt_101'
                    ? 'Apto 101 · Tu Suite Residencial'
                    : interiorZone === 'apt_102'
                      ? 'Apto 102 · Vivienda de Elena Morales'
                      : interiorZone === 'apt_201'
                        ? 'Apto 201 · Laboratorio de Diego Salazar'
                        : interiorZone === 'apt_202'
                          ? 'Apto 202 · Estudio Verde de Natalia Rojas'
                          : CITY_BUILDINGS.find(
                              (b) => `store_${b.kind}` === interiorZone
                            )?.name ?? 'Interior de Tienda'
            }
            fieldStatusAlert={fieldStatusAlert}
            hasBoots={ownedGearUpgrades.includes('gear_boots')}
            pantryFood={pantryFood}
            inVehicle={inVehicle}
            vehicleSpeed={vehicleSpeed}
            plots={plots}
            tiles={tiles}
            waterSavedMl={waterSavedMl}
            waterCharges={waterCharges}
            bioCharges={bioCharges}
            seedCount={seedCount}
            compostCharges={compostCharges}
            probeCharges={probeCharges}
            sampleCount={sampleCount}
            activeTool={activeTool}
            ownedTools={ownedTools}
            equippedPestItem={equippedPestItem}
            pestStock={pestStock}
            collectedPickupCount={collectedPickupIds.length}
            totalPickupCount={WORLD_PICKUPS.length}
            onSelectTool={selectOwnedTool}
            onOpenInventory={() => {
              if (document.pointerLockElement) document.exitPointerLock();
              soundFX.playMicrobitB();
              setInventoryOpen(true);
            }}
            onOpenWardrobe={() => {
              if (document.pointerLockElement) document.exitPointerLock();
              soundFX.playMicrobitB();
              setWardrobeTab('all');
              setWardrobeOpen(true);
            }}
            aimTarget={aimTarget}
            missions={missions}
            playerCoord={playerCoord}
            isPointerLocked={isPointerLocked}
            muted={muted}
            onToggleMute={() => {
              soundFX.muted = !muted;
              setMuted((m) => !m);
            }}
            onOpenBitacora={() => setBitacoraOpen(true)}
            onOpenInstructor={() =>
              setSocialState({open: true, npcId: 'NPC-CAMILA', inPerson: true})
            }
            onOpenSocial={() =>
              setSocialState({open: true, npcId: 'NPC-CLARA', inPerson: false})
            }
            onOpenTaxi={() => {
              setTaxiModalTab(undefined);
              setTaxiModalOpen(true);
            }}
            onOpenMap={() => setFullMapOpen(true)}
            taxiJob={taxiJob}
            loanerTaxiActive={Boolean(taxiJob?.usingLoanerTaxi) && vehicleTier === 'none'}
            transitRideHud={transitRideHud}
            activeRideHud={activeRideHud}
            waterHud={waterHudState}
            submarineHud={submarineHudState}
            onToggleSubFloodlights={() => {
              const nextL = !subFloodlightsRef.current;
              subFloodlightsRef.current = nextL;
              setSubFloodlights(nextL);
              soundFX.playMicrobitA();
            }}
            onExitSubmarine={() => {
              exitSubmarineRef.current = true;
              setInSubmarine(false);
            }}
            onCycleTransitSpeed={() => {
              const tr = transitRideRef.current;
              if (!tr) return;
              const nextSpd: 1 | 2 | 4 = tr.speedMult === 1 ? 2 : tr.speedMult === 2 ? 4 : 1;
              tr.speedMult = nextSpd;
              setTransitRideHud((prev) => (prev ? {...prev, speedMult: nextSpd} : null));
            }}
            onExitTransitRide={() => {
              if (transitRideRef.current) transitRideRef.current.exitNow = true;
            }}
            onExitActiveRide={() => {
              if (activeRideRef.current) activeRideRef.current.exitTriggered = true;
            }}
            onReturnToReception={onReturnToReception}
            onExitVehicle={handleExitVehicle}
            onExitInterior={handleExitInterior}
            onTriggerAction={handleTriggerAction}
            onMoveInput={(dir) => {
              buttonMoveRef.current = dir;
            }}
          />
        )}

      {started &&
        !inventoryOpen &&
        !wardrobeOpen &&
        !beachVendor &&
        !activeTaskModal &&
        !activeBuildingModal &&
        !activeIceCreamCart &&
        !activeDialogueNpcId &&
        !activeParkModal &&
        !taxiModalOpen &&
        !bitacoraOpen &&
        !socialState.open && (
          <Minimap
            playerCoord={playerCoord}
            playerYaw={playerYawState}
            interiorZoneLabel={
              interiorZone === 'outdoor'
                ? null
                : interiorZone === 'lobby'
                  ? 'Recepción y Pasillo'
                  : 'En interior'
            }
            liveBuses={liveBuses}
            gpsPin={gpsPin}
            onSetGpsPin={setGpsPin}
            fullMapOpen={fullMapOpen}
            onToggleFullMap={setFullMapOpen}
            huertaHired={huertaHired}
          />
        )}

      <InventoryModal
        open={inventoryOpen}
        activeRole={activeRole}
        activeTool={activeTool}
        ownedTools={ownedTools}
        equippedPestItem={equippedPestItem}
        pestStock={pestStock}
        waterCharges={waterCharges}
        seedCount={seedCount}
        compostCharges={compostCharges}
        probeCharges={probeCharges}
        sampleCount={sampleCount}
        collectedPickupIds={collectedPickupIds}
        playerCoord={playerCoord}
        onEquipTool={(tool) => selectOwnedTool(tool)}
        onEquipPestItem={(item, alsoEquipTool) => {
          setEquippedPestItem(item);
          if (alsoEquipTool && ownedToolsRef.current.includes('biocontrol')) {
            setActiveTool('biocontrol');
          }
        }}
        onSetGpsPin={setGpsPin}
        onClose={() => setInventoryOpen(false)}
      />

      <TaxiModal
        open={taxiModalOpen}
        initialTab={taxiModalTab}
        money={money}
        vehicleTier={vehicleTier}
        playerPos={playerCoord}
        taxiJob={taxiJob}
        onTakeBus={handleTakeBus}
        onTakeTaxi={handleTakeTaxi}
        onStartTaxiShift={handleStartTaxiShift}
        onStopTaxiShift={handleStopTaxiShift}
        onClose={() => setTaxiModalOpen(false)}
      />

      {activeDialogueNpcId && (
        <NpcDialogueModal
          npcId={activeDialogueNpcId}
          hourFloat={hourFloat}
          huertaHired={huertaHired}
          activeRole={activeRole}
          plots={plots}
          activeMission={missions.find((m) => !m.completed) ?? missions[missions.length - 1]}
          canRequestKit={kitAvailable}
          money={money}
          ownedHouseName={
            HOUSE_OPTIONS.find((h) => h.id === houseTier)?.name ?? 'Sin casa'
          }
          ownedCarName={
            VEHICLE_OPTIONS.find((v) => v.id === vehicleTier)?.name ?? 'Sin auto'
          }
          friendships={friendships}
          onAskTopic={handleAskTopic}
          onGreetNpc={handleGreetNpc}
          onChatBoost={(npcId, gain) => {
            setFriendships((prev) => {
              const cur = prev[npcId] ?? {points: 0, topicsAsked: [], greetedToday: false};
              return {
                ...prev,
                [npcId]: {...cur, points: Math.min(100, cur.points + gain)},
              };
            });
          }}
          onSelectRole={(roleId) => {
            setSelectedRoleId(roleId);
            const r = RESEARCHER_ROLES.find((item) => item.id === roleId);
            if (r) {
              appendLog(
                'observacion',
                `Cambio de rol: ${r.title}`,
                `Especialidad activa: ${r.specialty}`
              );
            }
          }}
          onRequestKit={() => {
            if (!kitAvailable) return;
            unlockTool('biocontrol');
            unlockTool('compost');
            setWaterCharges((c) => c + 2);
            addPestSupply('general_bio', 2);
            setCompostCharges((c) => c + 2);
            setEnergy((e) => Math.min(100, e + 30));
            setKitAvailable(false);
            appendLog(
              'intervencion',
              'Suministros entregados por la Dra. Camila Mendoza',
              'Se recibieron +2 Riego Exacto, +2 Bio-Control, +2 Compost y refrigerio (+30 % energía).'
            );
          }}
          onHireAtGarden={handleHireAtGarden}
          onOpenTaxi={(tab) => {
            setActiveDialogueNpcId(null);
            setTaxiModalTab(tab);
            setTaxiModalOpen(true);
          }}
          onOpenIceCream={() => setActiveIceCreamCart(ICE_CREAM_CARTS[0] ?? null)}
          onOpenDirectory={(npcId) => {
            setActiveDialogueNpcId(null);
            setSocialState({open: true, npcId, inPerson: true});
          }}
          onClose={() => setActiveDialogueNpcId(null)}
        />
      )}

      {socialState.open && (
        <SocialModal
          initialNpcId={socialState.npcId}
          inPerson={socialState.inPerson}
          huertaHired={huertaHired}
          activeRole={activeRole}
          plots={plots}
          activeMission={missions.find((m) => !m.completed) ?? missions[missions.length - 1]}
          canRequestKit={kitAvailable}
          money={money}
          ownedHouseName={
            HOUSE_OPTIONS.find((h) => h.id === houseTier)?.name ?? 'Sin casa'
          }
          ownedCarName={
            VEHICLE_OPTIONS.find((v) => v.id === vehicleTier)?.name ?? 'Sin auto'
          }
          friendships={friendships}
          onAskTopic={handleAskTopic}
          onGreetNpc={handleGreetNpc}
          onChatBoost={(npcId, gain) => {
            setFriendships((prev) => {
              const cur = prev[npcId] ?? {points: 0, topicsAsked: [], greetedToday: false};
              return {
                ...prev,
                [npcId]: {...cur, points: Math.min(100, cur.points + gain)},
              };
            });
          }}
          onSelectRole={(roleId) => {
            setSelectedRoleId(roleId);
            const r = RESEARCHER_ROLES.find((item) => item.id === roleId);
            if (r) {
              appendLog(
                'observacion',
                `Cambio de rol: ${r.title}`,
                `Especialidad activa: ${r.specialty}`
              );
            }
          }}
          onRequestKit={() => {
            if (!kitAvailable) return;
            unlockTool('biocontrol');
            unlockTool('compost');
            setWaterCharges((c) => c + 2);
            addPestSupply('general_bio', 2);
            setCompostCharges((c) => c + 2);
            setEnergy((e) => Math.min(100, e + 30));
            setKitAvailable(false);
            appendLog(
              'intervencion',
              'Suministros entregados por la Dra. Camila Mendoza',
              'Se recibieron +2 Riego Exacto, +2 Bio-Control, +2 Compost y refrigerio (+30 % energía).'
            );
          }}
          onHireAtGarden={handleHireAtGarden}
          onClose={() => setSocialState((s) => ({...s, open: false}))}
        />
      )}

      {activeIceCreamCart && (
        <IceCreamModal
          cart={activeIceCreamCart}
          money={money}
          energy={energy}
          salesCount={iceCreamSalesCount}
          onCompleteSale={(earnedCop, energyCost, summary) => {
            setMoney((m) => m + earnedCop);
            setEnergy((e) => Math.max(0, e - energyCost));
            setIceCreamSalesCount((c) => c + 1);
            appendLog(
              'intervencion',
              `Venta de helado artesanal (+$${earnedCop.toLocaleString('es-CO')} COP)`,
              summary
            );
          }}
          onBuyIceCream={(flavorName, price, energyBoost) => {
            if (money < price) return;
            setMoney((m) => m - price);
            setEnergy((e) => Math.min(100, e + energyBoost));
            appendLog(
              'observacion',
              `Helado de ${flavorName} (-$${price.toLocaleString('es-CO')} COP)`,
              `Disfrutaste un helado artesanal (+${energyBoost} % energía).`
            );
          }}
          onClose={() => setActiveIceCreamCart(null)}
        />
      )}

      {activeBuildingModal && (
        <CityModal
          kind={activeBuildingModal}
          money={money}
          energy={energy}
          dayCount={dayCount}
          sampleCount={sampleCount}
          bioCharges={bioCharges}
          compostCharges={compostCharges}
          seedCount={seedCount}
          viablePlotsCount={plots.filter((p) => p.status === 'viable').length}
          harvestedToday={harvestedToday}
          houseTier={houseTier}
          vehicleTier={vehicleTier}
          vehicleHealth={vehicleHealth}
          carPaintHex={carPaintHex}
          ownedHomeUpgrades={ownedHomeUpgrades}
          ownedGearUpgrades={ownedGearUpgrades}
          ownedCarUpgrades={ownedCarUpgrades}
          pantryFood={pantryFood}
          bankSavings={bankSavings}
          ecoGrantClaimed={ecoGrantClaimed}
          friendships={friendships}
          onBuyItem={handleBuyShopItem}
          onDeliverSamples={handleDeliverSamples}
          onSellHarvest={handleSellHarvest}
          onSellMarketGoods={handleSellMarketGoods}
          onBuyHouse={handleBuyHouse}
          onBuyVehicle={handleBuyVehicle}
          onBuyHomeUpgrade={handleBuyHomeUpgrade}
          onBuyGearUpgrade={handleBuyGearUpgrade}
          onBuyCarUpgrade={handleBuyCarUpgrade}
          onChangeCarPaint={handleChangeCarPaint}
          onBankDeposit={handleBankDeposit}
          onBankWithdraw={handleBankWithdraw}
          onClaimEcoGrant={handleClaimEcoGrant}
          onEnterInterior={handleEnterInterior}
          onRestAtHome={handleRestAtHome}
          onClose={() => setActiveBuildingModal(null)}
        />
      )}

      {activeTaskModal && (
        <TaskBenchModal
          kind={activeTaskModal}
          onCompleteBiolab={(recipeName) => {
            unlockTool('biocontrol');
            unlockTool('compost');
            const lower = recipeName.toLowerCase();
            const craftedId: PestItemId = lower.includes('babosas')
              ? 'trampa_babosas'
              : lower.includes('arana')
                ? 'macerado_ajo'
                : lower.includes('acaros')
                  ? 'ortiga_neem'
                  : 'general_bio';
            addPestSupply(craftedId, 4);
            setEquippedPestItem(craftedId);
            setCompostCharges((c) => c + 3);
            setBiolabDone(true);
            earnWorkPay(18000, selectedRoleId === 'fitopatologo');
            setUnlockedRecipes((prev) =>
              prev.includes(recipeName) ? prev : [...prev, recipeName]
            );
            appendLog(
              'intervencion',
              `Bio-preparado mezclado: ${recipeName}`,
              'Se produjeron +4 cargas especializadas de control biológico (equipadas en tu inventario) y +3 cargas de compost.'
            );
            setActiveTaskModal(null);
          }}
          onCompleteMicrobit={(thresholdPct) => {
            setWaterCharges((c) => c + 3);
            setProbeCharges((p) => p + 2);
            setMicrobitDone(true);
            setWaterSavedMl((s) => s + 2500);
            earnWorkPay(18000, selectedRoleId === 'hidrico');
            appendLog(
              'intervencion',
              `Consola Micro:bit v2 calibrada (${thresholdPct} % umbral)`,
              'Botones A y B verificados. Riego exacto activado (+3 cargas, +2 Sondas P0 y +2.500 mL ahorrados).'
            );
            setActiveTaskModal(null);
          }}
          onClose={() => setActiveTaskModal(null)}
        />
      )}

      <ParkModal
        parkKind={activeParkModal}
        initialTab={parkModalTab}
        initialGame={parkModalGame}
        money={money}
        energy={energy}
        parkPasses={parkPasses}
        onBuyPass={(kind) => {
          if (kind === 'combo') {
            if (money < COMBO_PARK_PASS_PRICE) return;
            setMoney((m) => m - COMBO_PARK_PASS_PRICE);
            setParkPasses({amusement: true, water: true});
            soundFX.playHealChime();
            appendLog(
              'intervencion',
              'Combo Bi-Parque Activado (-$50.000 COP)',
              'Manillas activadas para Mundo Aventura y Parque Acuático Olas del Sol.'
            );
          } else {
            const price =
              kind === 'amusement'
                ? AMUSEMENT_PARK_BOUNDS.passPrice
                : WATER_PARK_BOUNDS.passPrice;
            if (money < price) return;
            setMoney((m) => m - price);
            setParkPasses((prev) => ({...prev, [kind]: true}));
            soundFX.playHealChime();
            appendLog(
              'intervencion',
              `Manilla adquirida · ${
                kind === 'amusement' ? AMUSEMENT_PARK_BOUNDS.name : WATER_PARK_BOUNDS.name
              }`,
              'Ya puedes subir a las atracciones gigantes del parque.'
            );
          }
        }}
        onBuyShopItem={(item: ParkShopItem) => {
          if (money < item.price) return;
          setMoney((m) => m - item.price);
          setEnergy((e) => Math.min(100, e + item.energyBoost));
          if (item.pantryBonus) setPantryFood((f) => f + item.pantryBonus!);
          soundFX.playHealChime();
          appendLog(
            'intervencion',
            `Compra en parque: ${item.name} (-$${item.price.toLocaleString('es-CO')} COP)`,
            `+${item.energyBoost}% energía${item.pantryBonus ? ` y +${item.pantryBonus} raciones` : ''}.`
          );
        }}
        onBoardRide={(ride: ParkRideSpec) => {
          if (!parkPasses[ride.parkKind]) return;
          setActiveParkModal(null);
          setParkModalTab(null);
          setParkModalGame(null);
          pendingBoardRideRef.current = ride;
          soundFX.playHealChime();
        }}
        onMiniGameReward={(copDelta, energyDelta, summary) => {
          setMoney((m) => Math.max(0, m + copDelta));
          if (energyDelta !== 0) {
            setEnergy((e) => Math.min(100, Math.max(0, e + energyDelta)));
          }
          soundFX.playScanSuccess();
          appendLog('intervencion', 'Juego de Parque', summary);
        }}
        onClose={() => {
          setActiveParkModal(null);
          setParkModalTab(null);
          setParkModalGame(null);
        }}
      />

      <WardrobeModal
        open={wardrobeOpen}
        initialTab={wardrobeTab}
        money={money}
        ownedIds={ownedClothingIds}
        equippedOutfit={equippedOutfit}
        isInsideBoutique={interiorZone === 'store_fashion'}
        onEnterInterior={() => {
          setWardrobeOpen(false);
          transitionToZone('store_fashion');
        }}
        onBuyItem={(item: ClothingItem) => {
          if (ownedClothingIds.includes(item.id) || money < item.price) return;
          setMoney((m) => m - item.price);
          setOwnedClothingIds((prev) => [...prev, item.id]);
          setEquippedOutfit((prev) => {
            if (item.category === 'tops') return {...prev, topId: item.id};
            if (item.category === 'jeans') return {...prev, jeansId: item.id};
            if (item.category === 'shoes') return {...prev, shoesId: item.id};
            if (item.subSlot === 'glasses') return {...prev, glassesId: item.id};
            if (item.subSlot === 'hat') return {...prev, hatId: item.id};
            if (item.subSlot === 'watch') return {...prev, watchId: item.id};
            if (item.subSlot === 'bag') return {...prev, bagId: item.id};
            return prev;
          });
          soundFX.playHealChime();
          appendLog(
            'intervencion',
            `Boutique Aura Urbana: ${item.name} (-$${item.price.toLocaleString('es-CO')} COP)`,
            `Prenda comprada y puesta en el probador 3D.`
          );
        }}
        onEquipItem={(item: ClothingItem) => {
          if (!ownedClothingIds.includes(item.id)) return;
          setEquippedOutfit((prev) => {
            if (item.category === 'tops') return {...prev, topId: item.id};
            if (item.category === 'jeans') return {...prev, jeansId: item.id};
            if (item.category === 'shoes') return {...prev, shoesId: item.id};
            if (item.subSlot === 'glasses') return {...prev, glassesId: item.id};
            if (item.subSlot === 'hat') return {...prev, hatId: item.id};
            if (item.subSlot === 'watch') return {...prev, watchId: item.id};
            if (item.subSlot === 'bag') return {...prev, bagId: item.id};
            return prev;
          });
          soundFX.playMicrobitB();
        }}
        onUnequipAccessory={(slot) => {
          setEquippedOutfit((prev) => {
            if (slot === 'glasses') return {...prev, glassesId: null};
            if (slot === 'hat') return {...prev, hatId: null};
            if (slot === 'watch') return {...prev, watchId: null};
            return {...prev, bagId: null};
          });
          soundFX.playMicrobitA();
        }}
        onRandomizeOutfit={() => {
          const ownedSet = new Set(ownedClothingIds);
          const pick = (cat: ClothingCategory, sub?: 'glasses' | 'hat' | 'watch' | 'bag') => {
            const list = CLOTHING_CATALOG.filter(
              (c) => ownedSet.has(c.id) && c.category === cat && (!sub || c.subSlot === sub)
            );
            return list.length > 0 ? list[Math.floor(Math.random() * list.length)].id : null;
          };
          setEquippedOutfit((prev) => ({
            topId: pick('tops') ?? prev.topId,
            jeansId: pick('jeans') ?? prev.jeansId,
            shoesId: pick('shoes') ?? prev.shoesId,
            glassesId: pick('accessories', 'glasses'),
            hatId: pick('accessories', 'hat'),
            watchId: pick('accessories', 'watch'),
            bagId: pick('accessories', 'bag'),
          }));
          soundFX.playScanSuccess();
        }}
        onClose={() => setWardrobeOpen(false)}
      />

      <BeachModal
        vendor={beachVendor}
        money={money}
        energy={energy}
        rentedBeachTent={rentedBeachTent}
        hasDivingGoggles={hasDivingGoggles}
        hasSwimFins={hasSwimFins}
        hasProTank={hasProTank}
        hasSubmarinePass={hasSubmarinePass}
        onBuyBeachItem={(item: BeachShopItem) => {
          if (money < item.price) return;
          setMoney((m) => m - item.price);
          soundFX.playHealChime();
          if (item.id === 'beach_tent_vip') {
            setRentedBeachTent(true);
            setEnergy((e) => Math.min(100, e + 40));
          } else if (item.id === 'beach_coco') {
            setEnergy((e) => Math.min(100, e + 45));
          } else if (item.id === 'beach_ceviche') {
            setEnergy((e) => Math.min(100, e + 90));
            setPantryFood((f) => f + 2);
          } else if (item.id === 'dive_goggles') {
            setHasDivingGoggles(true);
          } else if (item.id === 'dive_fins') {
            setHasSwimFins(true);
          } else if (item.id === 'dive_tank') {
            setHasProTank(true);
          } else if (item.id === 'sub_pass') {
            setHasSubmarinePass(true);
          }
          appendLog(
            'intervencion',
            `Playa Bahía Esmeralda: ${item.name} (-$${item.price.toLocaleString('es-CO')} COP)`,
            item.description
          );
        }}
        onBoardSubmarine={() => {
          setBeachVendor(null);
          if (!hasSubmarinePass) return;
          enterSubmarineRef.current = true;
          setInSubmarine(true);
          soundFX.playHealChime();
        }}
        onClose={() => setBeachVendor(null)}
      />

      {bitacoraOpen && (
        <BitacoraModal
          hourLabel={formatHourClock(hourFloat)}
          plots={plots}
          logs={logs}
          missions={missions}
          unlockedRecipes={unlockedRecipes}
          waterSavedMl={waterSavedMl}
          onAddNote={(title, detail) => {
            appendLog('observacion', title, detail);
            soundFX.playScanSuccess();
          }}
          onExportReport={handleExportReport}
          onClose={() => setBitacoraOpen(false)}
        />
      )}
    </div>
  );
}
