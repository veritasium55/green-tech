import * as THREE from 'three';
import {
  BusStopSpec,
  CityBuilding,
  CityNPCProfile,
  CITY_PLAZAS,
  FieldStation,
  GamePlot,
  HouseTierId,
  IceCreamCartSpec,
  InteriorZone,
  PestKind,
  RestorableTile,
  StoreKind,
  TaxiStand,
  ToolMode,
  VehicleTierId,
  WalkingCitizenProfile,
  WorldPickupSpec,
} from './gameData';
import {
  createBotanicalArtTexture,
  createDirectoryBoardTexture,
  createDoorPlaqueTexture,
  createPlantSignTexture,
  createShopSignTexture,
  createWindowViewTexture,
  RealisticTexturePack,
} from './realisticTextures';
import {
  buildThemeParks,
  ParkBoothHandle,
  ParkGameStallHandle,
  ThemeParkRideHandle,
} from './parkWorld';
import {
  BeachWorldHandle,
  buildBeachWorld,
  SubmarineHandle,
} from './beachWorld';

export type {BeachWorldHandle, ParkBoothHandle, ParkGameStallHandle, SubmarineHandle, ThemeParkRideHandle};

export function creekCenterX(z: number): number {
  return 13.4 + Math.sin(z * 0.14) * 1.9;
}

export function terrainHeight(x: number, z: number): number {
  const cx = creekCenterX(z);
  const dxCreek = Math.abs(x - cx);

  const inPark = Math.abs(x) <= 15.2 && Math.abs(z) <= 14.2;
  let y = inPark ? Math.sin(x * 0.15) * Math.cos(z * 0.14) * 0.08 : 0;

  if (dxCreek < 3.6 && z < 150) {
    const t = Math.cos((dxCreek / 3.6) * (Math.PI / 2));
    y -= 0.78 * t * t;
  }

  // Sunken deep pool basins inside Olas del Sol
  const carvePool = (minX: number, maxX: number, minZ: number, maxZ: number, floorY: number) => {
    if (x >= minX - 1.2 && x <= maxX + 1.2 && z >= minZ - 1.2 && z <= maxZ + 1.2) {
      const dx = Math.max(minX - x, 0, x - maxX);
      const dz = Math.max(minZ - z, 0, z - maxZ);
      const d = Math.hypot(dx, dz);
      const k = 1 - Math.min(1, d / 1.2);
      y = Math.min(y, floorY * k);
    }
  };
  carvePool(165.8, 184.2, 121.0, 131.0, -3.2); // POOL-WAVEPOOL
  carvePool(163.8, 186.2, 136.4, 147.6, -3.4); // POOL-OLYMPIC
  carvePool(154.5, 167.5, 148.5, 161.5, -2.4); // POOL-LAZYRIVER

  // Playa Bahía Esmeralda (South Bay coast & deep seabed slope)
  const inBayX = Math.abs(x) <= 142;
  if (inBayX && z >= 152) {
    if (z <= 178) {
      const shoreT = (z - 152) / 26;
      y = 0.12 * (1 - shoreT) - 0.28 * shoreT;
    } else {
      const seaT = Math.min(1, (z - 178) / 42);
      y = -0.28 - Math.pow(seaT, 1.15) * 11.2;
    }
    return y;
  }

  // Foothills outside expanded Super-City & Theme Parks perimeter (leave South ocean open!)
  const inSouthBayOpening = Math.abs(x) < 146 && z > 146 && z < 262;
  if (!inSouthBayOpening) {
    const edge = Math.max(Math.abs(x), Math.abs(z)) - 212;
    if (edge > 0) {
      y += Math.pow(edge, 1.24) * 0.24;
    }
  }
  return y;
}

export function groundHeight(x: number, z: number): number {
  const cx = creekCenterX(z);
  // Solid road bridges across all 8 East-West Boulevards
  const bridgeZs = [-140, -96, -56, -20, 20, 56, 96, 140];
  if (
    Math.abs(x - cx) < 5.6 &&
    bridgeZs.some((bz) => Math.abs(z - bz) < 5.4)
  ) {
    return 0.08;
  }
  // Solid wooden footbridge inside the central park at z = 2.4
  if (Math.abs(x - cx) < 2.75 && Math.abs(z - 2.4) < 1.0) {
    return 0.22;
  }
  return terrainHeight(x, z);
}

export interface RealisticPlotHandle {
  group: THREE.Group;
  hitBox: THREE.Mesh;
  ringY: number;
  updateVisuals: (
    plot: GamePlot,
    time: number,
    isAimed: boolean,
    trampleAmount?: number
  ) => void;
}

function createCurvedLeafGeo(length = 0.24, width = 0.095, arch = 0.065): THREE.BufferGeometry {
  const segX = 4;
  const segZ = 7;
  const geo = new THREE.PlaneGeometry(width, length, segX, segZ);
  geo.translate(0, length / 2, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp(y / length, 0, 1);
    // Taper to realistic leaf tip and narrow petiole base
    const taper = Math.sin(Math.pow(t, 0.72) * Math.PI) * (0.28 + 0.85 * Math.sin(t * Math.PI * 0.85));
    const nx = x * taper;
    // Slight midrib crease + natural downward arch
    const crease = Math.abs(nx) * 0.18;
    const bendZ = Math.pow(t, 1.55) * arch + crease;
    pos.setX(i, nx);
    pos.setZ(i, bendZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function createPetalGeo(length = 0.068, width = 0.038): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.72, length * 0.45, 0, length);
  shape.quadraticCurveTo(-width * 0.72, length * 0.45, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    const px = pos.getX(i);
    const t = THREE.MathUtils.clamp(py / length, 0, 1);
    pos.setZ(i, Math.sin(t * Math.PI) * 0.012 - Math.abs(px) * 0.1);
  }
  geo.computeVertexNormals();
  return geo;
}

const SHARED_LEAF_GEO = createCurvedLeafGeo(0.24, 0.105, 0.07);
const SHARED_BROAD_LEAF_GEO = createCurvedLeafGeo(0.28, 0.19, 0.085);
const SHARED_RIBBON_LEAF_GEO = createCurvedLeafGeo(0.46, 0.075, 0.16);
const SHARED_PETAL_GEO = createPetalGeo(0.068, 0.042);

interface BloomRig {
  root: THREE.Group;
  petals: THREE.Mesh[];
  centerMesh: THREE.Mesh;
  isExtra: boolean;
}

function createSculptedBlossom(
  petalColor: number,
  centerColor: number,
  petalCount: number,
  scale = 1,
  isExtra = false
): BloomRig {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const calyx = new THREE.Mesh(
    new THREE.ConeGeometry(0.026, 0.032, 6),
    new THREE.MeshStandardMaterial({color: 0x2f5e23, roughness: 0.78})
  );
  calyx.rotation.x = Math.PI;
  calyx.position.y = -0.012;
  root.add(calyx);

  const centerMat = new THREE.MeshStandardMaterial({
    color: centerColor,
    emissive: centerColor,
    emissiveIntensity: 0.18,
    roughness: 0.45,
  });
  const centerMesh = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), centerMat);
  centerMesh.scale.set(1, 0.65, 1);
  centerMesh.position.y = 0.008;
  root.add(centerMesh);

  const petalMat = new THREE.MeshStandardMaterial({
    color: petalColor,
    emissive: petalColor,
    emissiveIntensity: 0.08,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  const petals: THREE.Mesh[] = [];
  for (let i = 0; i < petalCount; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / petalCount) * Math.PI * 2;
    const petal = new THREE.Mesh(SHARED_PETAL_GEO, petalMat);
    petal.rotation.x = -0.55; // starts half-cupped, opens wider dynamically
    petal.position.y = 0.004;
    holder.add(petal);
    root.add(holder);
    petals.push(petal);
  }

  return {root, petals, centerMesh, isExtra};
}

function buildRealisticIndoorPlant(
  potColor: number,
  flowerColor: number | null,
  heightScale: number,
  tex: RealisticTexturePack
): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({color: potColor, roughness: 0.62});
  const rimMat = new THREE.MeshStandardMaterial({color: 0xf5f0e6, roughness: 0.55});
  const soilMat = new THREE.MeshStandardMaterial({map: tex.loamSoil, roughness: 0.94});
  const stemMat = new THREE.MeshStandardMaterial({color: 0x365922, roughness: 0.8});
  const leafMat = new THREE.MeshStandardMaterial({
    map: tex.foliage,
    color: 0x2f8f3b,
    roughness: 0.58,
    side: THREE.DoubleSide,
  });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 16), potMat);
  pot.position.y = 0.18;
  pot.castShadow = true;
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 8, 18), rimMat);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.36;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14), soilMat);
  soil.position.y = 0.34;
  g.add(pot, potRim, soil);

  const foliage = new THREE.Group();
  foliage.position.y = 0.35;
  foliage.scale.setScalar(heightScale);

  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + (i % 2) * 0.25;
    const tier = i % 3;
    const stemLen = 0.22 + tier * 0.11;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, stemLen, 6), stemMat);
    stem.position.set(Math.cos(ang) * 0.04, stemLen * 0.45, Math.sin(ang) * 0.04);
    stem.rotation.z = -Math.cos(ang) * (0.28 + tier * 0.14);
    stem.rotation.x = Math.sin(ang) * (0.28 + tier * 0.14);
    foliage.add(stem);

    const leaf = new THREE.Mesh(
      i % 2 === 0 ? SHARED_BROAD_LEAF_GEO : SHARED_LEAF_GEO,
      leafMat
    );
    leaf.position.set(
      Math.cos(ang) * (0.08 + tier * 0.04),
      stemLen * 0.85,
      Math.sin(ang) * (0.08 + tier * 0.04)
    );
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
    leaf.rotation.x = 0.68 + tier * 0.15;
    leaf.scale.setScalar(0.85 + tier * 0.16);
    foliage.add(leaf);
  }

  if (flowerColor !== null) {
    for (let f = 0; f < 3; f++) {
      const ang = f * 2.1 + 0.4;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.36, 6), stemMat);
      stalk.position.set(Math.cos(ang) * 0.05, 0.22, Math.sin(ang) * 0.05);
      stalk.rotation.z = -Math.cos(ang) * 0.18;
      stalk.rotation.x = Math.sin(ang) * 0.18;
      const {root} = createSculptedBlossom(flowerColor, 0xfacc15, 6, 1.15);
      root.position.set(Math.cos(ang) * 0.11, 0.4, Math.sin(ang) * 0.11);
      root.rotation.x = 0.25;
      foliage.add(stalk, root);
    }
  }

  g.add(foliage);
  return g;
}

function createPollinatorMesh(wingColor: number): THREE.Group {
  const b = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.012, 0.045, 4, 6),
    new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.5})
  );
  body.rotation.x = Math.PI / 2;
  const wingMat = new THREE.MeshStandardMaterial({
    color: wingColor,
    emissive: wingColor,
    emissiveIntensity: 0.25,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });
  const wingL = new THREE.Mesh(SHARED_PETAL_GEO, wingMat);
  wingL.scale.set(1.1, 0.9, 1);
  wingL.rotation.set(0, 0, Math.PI / 2);
  wingL.position.set(-0.006, 0.008, 0);
  const wingR = new THREE.Mesh(SHARED_PETAL_GEO, wingMat);
  wingR.scale.set(1.1, 0.9, 1);
  wingR.rotation.set(0, 0, -Math.PI / 2);
  wingR.position.set(0.006, 0.008, 0);
  b.add(body, wingL, wingR);
  b.userData = {wingL, wingR};
  return b;
}

function buildOrganicPest(pest: PestKind): THREE.Group {
  const g = new THREE.Group();
  if (pest === 'ninguna') return g;

  if (pest === 'babosas') {
    const slugMat = new THREE.MeshStandardMaterial({
      color: 0x5c5343,
      roughness: 0.2,
      metalness: 0.05,
    });
    const eyeMat = new THREE.MeshStandardMaterial({color: 0x111827, roughness: 0.4});
    for (let i = 0; i < 3; i++) {
      const slug = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 10), slugMat);
      torso.rotation.z = Math.PI / 2;
      torso.scale.set(1, 1.1, 0.85);
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.08, 6), eyeMat);
      antL.position.set(-0.15, 0.06, 0.025);
      antL.rotation.z = 0.4;
      const antR = antL.clone();
      antR.position.z = -0.025;
      slug.add(torso, antL, antR);
      slug.position.set(-0.55 + i * 0.55, 0.45, i % 2 === 0 ? 0.22 : -0.22);
      slug.rotation.y = i * 1.2 + 0.4;
      g.add(slug);
    }
  } else if (pest === 'arana_roja') {
    const spiderMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.35,
    });
    const webMat = new THREE.MeshBasicMaterial({
      color: 0xf1f5f9,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      wireframe: true,
    });
    const webDisc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 14), webMat);
    webDisc.rotation.x = -Math.PI / 2;
    webDisc.position.set(0, 0.72, 0);
    g.add(webDisc);

    for (let i = 0; i < 6; i++) {
      const mite = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), spiderMat);
      mite.position.set((i - 2.5) * 0.32, 0.68 + (i % 2) * 0.14, (((i * 7) % 5) - 2) * 0.14);
      g.add(mite);
    }
  } else if (pest === 'acaros') {
    const acaroMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.45,
    });
    for (let i = 0; i < 12; i++) {
      const speck = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), acaroMat);
      speck.position.set((i - 5.5) * 0.19, 0.58 + (i % 3) * 0.11, (((i * 3) % 5) - 2) * 0.15);
      g.add(speck);
    }
  }
  return g;
}

function createBotanicalPlant(cropName: string, tex: RealisticTexturePack): {
  plant: THREE.Group;
  leafMats: THREE.MeshStandardMaterial[];
  blooms: BloomRig[];
  fruits: THREE.Mesh[];
} {
  const plant = new THREE.Group();
  const leafMats: THREE.MeshStandardMaterial[] = [];
  const blooms: BloomRig[] = [];
  const fruits: THREE.Mesh[] = [];

  const leafMat = new THREE.MeshStandardMaterial({
    map: tex.foliage,
    color: 0x45993e,
    roughness: 0.66,
    side: THREE.DoubleSide,
  });
  const innerLeafMat = new THREE.MeshStandardMaterial({
    map: tex.foliage,
    color: 0x76c25b,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  leafMats.push(leafMat, innerLeafMat);
  const stemMat = new THREE.MeshStandardMaterial({color: 0x3b5e24, roughness: 0.82});
  const woodStakeMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.84});

  const lower = cropName.toLowerCase();

  if (lower.includes('tomate')) {
    // Trellis stake + curved branching tomato stems + serrated leaves + yellow blossoms + red/green chonto tomatoes
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.88, 8), woodStakeMat);
    stake.position.set(-0.04, 0.44, 0);
    stake.castShadow = true;
    const mainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.74, 8), stemMat);
    mainStem.position.set(0.02, 0.37, 0);
    mainStem.rotation.z = -0.05;
    plant.add(stake, mainStem);

    const fruitMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.24,
      metalness: 0.05,
    });
    for (let b = 0; b < 6; b++) {
      const ang = b * 1.15;
      const by = 0.18 + b * 0.1;
      const petiole = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.18, 6), stemMat);
      petiole.position.set(Math.cos(ang) * 0.08, by + 0.03, Math.sin(ang) * 0.08);
      petiole.rotation.z = -Math.cos(ang) * 0.72;
      petiole.rotation.x = Math.sin(ang) * 0.72;
      plant.add(petiole);

      for (let lf = 0; lf < 3; lf++) {
        const leaf = new THREE.Mesh(SHARED_LEAF_GEO, leafMat);
        const lAng = ang + (lf - 1) * 0.55;
        leaf.position.set(Math.cos(ang) * (0.09 + lf * 0.04), by + 0.04, Math.sin(ang) * (0.09 + lf * 0.04));
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = Math.atan2(Math.cos(lAng), Math.sin(lAng));
        leaf.rotation.x = 0.92;
        leaf.scale.setScalar(0.68);
        leaf.castShadow = true;
        plant.add(leaf);
      }

      const bl = createSculptedBlossom(0xfacc15, 0xf59e0b, 5, 0.78, b >= 3);
      bl.root.position.set(Math.cos(ang + 0.45) * 0.17, by + 0.08, Math.sin(ang + 0.45) * 0.17);
      bl.root.rotation.x = 0.45;
      plant.add(bl.root);
      blooms.push(bl);

      if (b >= 1 && b <= 4) {
        const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), fruitMat);
        tomato.scale.set(1.0, 0.88, 1.0);
        tomato.position.set(Math.cos(ang + 0.25) * 0.14, by - 0.01, Math.sin(ang + 0.25) * 0.14);
        tomato.castShadow = true;
        plant.add(tomato);
        fruits.push(tomato);
      }
    }
  } else if (lower.includes('maíz') || lower.includes('maiz')) {
    // Tall jointed maize stalk + ribbon leaves + golden tassel + cob + basal squash blossoms
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.036, 0.96, 10), stemMat);
    stalk.position.y = 0.48;
    stalk.castShadow = true;
    plant.add(stalk);

    for (let l = 0; l < 6; l++) {
      const ang = l * 1.15;
      const blade = new THREE.Mesh(SHARED_RIBBON_LEAF_GEO, l % 2 === 0 ? leafMat : innerLeafMat);
      blade.position.set(Math.cos(ang) * 0.025, 0.18 + l * 0.12, Math.sin(ang) * 0.025);
      blade.rotation.order = 'YXZ';
      blade.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      blade.rotation.x = 0.78 + (l % 2) * 0.18;
      blade.castShadow = true;
      plant.add(blade);
    }

    // Golden maize tassel at crown
    const tasselMat = new THREE.MeshStandardMaterial({color: 0xeab308, roughness: 0.65});
    for (let t = 0; t < 4; t++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.16, 6), tasselMat);
      sp.position.set(Math.cos(t * 1.6) * 0.03, 0.99, Math.sin(t * 1.6) * 0.03);
      sp.rotation.z = Math.cos(t * 1.6) * 0.28;
      sp.rotation.x = Math.sin(t * 1.6) * 0.28;
      plant.add(sp);
    }

    // Maize cob + basal orange squash flowers
    const cob = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.11, 5, 8),
      new THREE.MeshStandardMaterial({color: 0xfde047, roughness: 0.45})
    );
    cob.position.set(0.06, 0.48, 0.02);
    cob.rotation.z = -0.35;
    plant.add(cob);
    fruits.push(cob);

    for (let f = 0; f < 3; f++) {
      const ang = f * 2.1 + 0.6;
      const broad = new THREE.Mesh(SHARED_BROAD_LEAF_GEO, leafMat);
      broad.position.set(Math.cos(ang) * 0.11, 0.12, Math.sin(ang) * 0.11);
      broad.rotation.order = 'YXZ';
      broad.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      broad.rotation.x = 1.05;
      broad.scale.setScalar(0.72);
      plant.add(broad);

      const sqBloom = createSculptedBlossom(0xf97316, 0xfacc15, 6, 1.05, f > 0);
      sqBloom.root.position.set(Math.cos(ang + 0.35) * 0.16, 0.18, Math.sin(ang + 0.35) * 0.16);
      sqBloom.root.rotation.x = 0.2;
      plant.add(sqBloom.root);
      blooms.push(sqBloom);
    }
  } else if (lower.includes('repollo')) {
    // Layered outer wrapper leaves + veined cabbage head + tall yellow cruciferous flower spikes
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), innerLeafMat);
    head.position.y = 0.16;
    head.scale.set(1.08, 0.92, 1.08);
    head.castShadow = true;
    plant.add(head);

    for (let w = 0; w < 10; w++) {
      const outer = w >= 4;
      const ang = (w / (outer ? 6 : 4)) * Math.PI * 2 + (outer ? 0.4 : 0);
      const leaf = new THREE.Mesh(SHARED_BROAD_LEAF_GEO, outer ? leafMat : innerLeafMat);
      leaf.position.set(Math.cos(ang) * (outer ? 0.09 : 0.05), outer ? 0.08 : 0.12, Math.sin(ang) * (outer ? 0.09 : 0.05));
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      leaf.rotation.x = outer ? 0.95 : 0.52;
      leaf.scale.setScalar(outer ? 0.95 : 0.74);
      leaf.castShadow = true;
      plant.add(leaf);
    }

    for (let f = 0; f < 4; f++) {
      const ang = f * 1.6 + 0.3;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.22, 6), stemMat);
      stalk.position.set(Math.cos(ang) * 0.09, 0.25, Math.sin(ang) * 0.09);
      stalk.rotation.z = -Math.cos(ang) * 0.22;
      plant.add(stalk);

      const bl = createSculptedBlossom(0xfef08a, 0xeab308, 4, 0.85, f >= 2);
      bl.root.position.set(Math.cos(ang) * 0.12, 0.36, Math.sin(ang) * 0.12);
      plant.add(bl.root);
      blooms.push(bl);
    }
  } else if (lower.includes('lechuga')) {
    // Crisp ruffled spiral lettuce rosette + bright golden flower sprays
    for (let i = 0; i < 12; i++) {
      const tier = Math.floor(i / 4);
      const ang = i * 2.399; // golden-angle spiral phyllotaxis!
      const leaf = new THREE.Mesh(SHARED_BROAD_LEAF_GEO, tier === 2 ? innerLeafMat : leafMat);
      leaf.position.set(Math.cos(ang) * (0.04 + tier * 0.02), 0.07 + tier * 0.04, Math.sin(ang) * (0.04 + tier * 0.02));
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      leaf.rotation.x = 1.05 - tier * 0.24;
      leaf.scale.set(0.88 - tier * 0.12, 0.85 - tier * 0.1, 0.88);
      leaf.castShadow = true;
      plant.add(leaf);
    }
    for (let f = 0; f < 4; f++) {
      const ang = f * 1.55;
      const bl = createSculptedBlossom(0xfde047, 0xf59e0b, 6, 0.78, f >= 2);
      bl.root.position.set(Math.cos(ang) * 0.08, 0.28 + (f % 2) * 0.06, Math.sin(ang) * 0.08);
      plant.add(bl.root);
      blooms.push(bl);
    }
  } else if (lower.includes('frijol')) {
    // Bushy branching stems + trifoliate leaves + hanging bean pods + violet-white blossoms
    const podMat = new THREE.MeshStandardMaterial({color: 0x65a30d, roughness: 0.48});
    for (let b = 0; b < 5; b++) {
      const ang = (b / 5) * Math.PI * 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.34, 6), stemMat);
      stem.position.set(Math.cos(ang) * 0.06, 0.17, Math.sin(ang) * 0.06);
      stem.rotation.z = -Math.cos(ang) * 0.34;
      stem.rotation.x = Math.sin(ang) * 0.34;
      plant.add(stem);

      for (let lf = 0; lf < 3; lf++) {
        const leaf = new THREE.Mesh(SHARED_LEAF_GEO, lf === 1 ? innerLeafMat : leafMat);
        const la = ang + (lf - 1) * 0.65;
        leaf.position.set(Math.cos(ang) * 0.12, 0.27 + (lf % 2) * 0.05, Math.sin(ang) * 0.12);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = Math.atan2(Math.cos(la), Math.sin(la));
        leaf.rotation.x = 0.85;
        leaf.scale.setScalar(0.76);
        leaf.castShadow = true;
        plant.add(leaf);
      }

      const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.1, 4, 6), podMat);
      pod.position.set(Math.cos(ang + 0.3) * 0.14, 0.21, Math.sin(ang + 0.3) * 0.14);
      pod.rotation.z = 0.18;
      plant.add(pod);
      fruits.push(pod);

      const bl = createSculptedBlossom(b % 2 === 0 ? 0xa855f7 : 0xf8fafc, 0xfacc15, 5, 0.85, b >= 3);
      bl.root.position.set(Math.cos(ang) * 0.13, 0.36, Math.sin(ang) * 0.13);
      bl.root.rotation.x = 0.3;
      plant.add(bl.root);
      blooms.push(bl);
    }
  } else if (lower.includes('espinaca')) {
    // Glossy upright spade leaves on crisp petioles + delicate lime-gold blooms
    for (let i = 0; i < 10; i++) {
      const ang = i * 2.399;
      const pet = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.16, 6), stemMat);
      pet.position.set(Math.cos(ang) * 0.04, 0.09, Math.sin(ang) * 0.04);
      pet.rotation.z = -Math.cos(ang) * 0.38;
      pet.rotation.x = Math.sin(ang) * 0.38;
      const leaf = new THREE.Mesh(SHARED_BROAD_LEAF_GEO, i % 3 === 0 ? innerLeafMat : leafMat);
      leaf.position.set(Math.cos(ang) * 0.08, 0.14 + (i % 2) * 0.03, Math.sin(ang) * 0.08);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      leaf.rotation.x = 0.72;
      leaf.scale.set(0.75, 0.92, 0.75);
      leaf.castShadow = true;
      plant.add(pet, leaf);
    }
    for (let f = 0; f < 4; f++) {
      const ang = f * 1.57;
      const bl = createSculptedBlossom(0xfef08a, 0x84cc16, 5, 0.72, f >= 2);
      bl.root.position.set(Math.cos(ang) * 0.09, 0.31, Math.sin(ang) * 0.09);
      plant.add(bl.root);
      blooms.push(bl);
    }
  } else if (lower.includes('flora') || lower.includes('musgo')) {
    // Lush riparian fern fronds + mossy cushion + bright white & magenta wildflowers
    const mossMat = new THREE.MeshStandardMaterial({color: 0x2f6b2f, roughness: 0.92});
    const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mossMat);
    cushion.scale.set(1.2, 0.45, 1.2);
    cushion.position.y = 0.05;
    plant.add(cushion);

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const frond = new THREE.Mesh(SHARED_RIBBON_LEAF_GEO, i % 2 === 0 ? leafMat : innerLeafMat);
      frond.position.set(Math.cos(ang) * 0.05, 0.09, Math.sin(ang) * 0.05);
      frond.rotation.order = 'YXZ';
      frond.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      frond.rotation.x = 0.85;
      frond.scale.setScalar(0.8);
      frond.castShadow = true;
      plant.add(frond);
    }
    for (let f = 0; f < 5; f++) {
      const ang = f * 1.25;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.3, 6), stemMat);
      stalk.position.set(Math.cos(ang) * 0.07, 0.16, Math.sin(ang) * 0.07);
      const bl = createSculptedBlossom(f % 2 === 0 ? 0xf8fafc : 0xf472b6, 0xfacc15, 6, 0.95, f >= 3);
      bl.root.position.set(Math.cos(ang) * 0.08, 0.32, Math.sin(ang) * 0.08);
      plant.add(stalk, bl.root);
      blooms.push(bl);
    }
  } else {
    // Recovery aromatic herb & clover clusters with lavender/coral blossoms
    for (let b = 0; b < 6; b++) {
      const ang = (b / 6) * Math.PI * 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.26, 6), stemMat);
      stem.position.set(Math.cos(ang) * 0.05, 0.13, Math.sin(ang) * 0.05);
      stem.rotation.z = -Math.cos(ang) * 0.25;
      const leaf = new THREE.Mesh(SHARED_LEAF_GEO, b % 2 === 0 ? leafMat : innerLeafMat);
      leaf.position.set(Math.cos(ang) * 0.08, 0.15, Math.sin(ang) * 0.08);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
      leaf.rotation.x = 0.82;
      leaf.scale.setScalar(0.8);
      plant.add(stem, leaf);

      const bl = createSculptedBlossom(b % 2 === 0 ? 0x8b5cf6 : 0xf59e0b, 0xfde047, 6, 0.85, b >= 3);
      bl.root.position.set(Math.cos(ang) * 0.11, 0.28, Math.sin(ang) * 0.11);
      plant.add(bl.root);
      blooms.push(bl);
    }
  }

  return {plant, leafMats, blooms, fruits};
}

export function createRealisticPlot(
  plot: GamePlot,
  tex: RealisticTexturePack
): RealisticPlotHandle {
  const group = new THREE.Group();
  const gy = groundHeight(plot.x, plot.z);
  group.position.set(plot.x, gy, plot.z);

  const plankMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.015,
    roughness: 0.84,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    map: plot.status === 'quebradizo' ? tex.crackedClay : tex.loamSoil,
    bumpMap: plot.status === 'quebradizo' ? tex.crackedBump : tex.loamBump,
    bumpScale: 0.03,
    roughness: 0.92,
  });

  const boardFront = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.38, 0.13), plankMat);
  boardFront.position.set(0, 0.19, 0.92);
  boardFront.castShadow = true;
  boardFront.receiveShadow = true;
  const boardBack = boardFront.clone();
  boardBack.position.z = -0.92;

  const boardLeft = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.38, 1.96), plankMat);
  boardLeft.position.set(-1.43, 0.19, 0);
  boardLeft.castShadow = true;
  const boardRight = boardLeft.clone();
  boardRight.position.x = 1.43;

  const postMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    roughness: 0.9,
  });
  [
    [-1.44, -0.92],
    [1.44, -0.92],
    [-1.44, 0.92],
    [1.44, 0.92],
  ].forEach(([px, pz]) => {
    const corner = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.48, 10), postMat);
    corner.position.set(px, 0.24, pz);
    corner.castShadow = true;
    group.add(corner);
  });
  group.add(boardFront, boardBack, boardLeft, boardRight);

  // Botanical Species Wooden Plaque Stake on front border of each bed
  const signTex = createPlantSignTexture(plot.crop, plot.id);
  tex.disposables.push(signTex);
  const stakePost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.72, 8), plankMat);
  stakePost.position.set(-1.12, 0.42, 1.06);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.04), plankMat);
  signBoard.position.set(-1.12, 0.76, 1.08);
  signBoard.rotation.x = -0.25;
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.3),
    new THREE.MeshBasicMaterial({map: signTex})
  );
  signFace.position.set(-1.12, 0.76, 1.105);
  signFace.rotation.x = -0.25;
  group.add(stakePost, signBoard, signFace);

  const soilGeo = new THREE.PlaneGeometry(2.74, 1.72, 18, 12);
  soilGeo.rotateX(-Math.PI / 2);
  const posAttr = soilGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const sx = posAttr.getX(i);
    const sz = posAttr.getZ(i);
    const edgeFalloff =
      Math.cos((sx / 1.42) * (Math.PI / 2)) * Math.cos((sz / 0.92) * (Math.PI / 2));
    const micro = Math.sin(sx * 6.5) * Math.cos(sz * 6.5) * 0.02;
    posAttr.setY(i, 0.24 + Math.max(0, edgeFalloff) * 0.12 + micro);
  }
  soilGeo.computeVertexNormals();
  const soilMound = new THREE.Mesh(soilGeo, soilMat);
  soilMound.receiveShadow = true;
  group.add(soilMound);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 0.92, 10),
    new THREE.MeshStandardMaterial({color: 0x334155, metalness: 0.65, roughness: 0.35})
  );
  pole.position.set(1.24, 0.56, 0.72);
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.14, 0.08),
    new THREE.MeshStandardMaterial({color: 0x0f172a, roughness: 0.4, metalness: 0.3})
  );
  housing.position.set(1.24, 1.0, 0.72);
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.0,
    roughness: 0.25,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), beaconMat);
  beacon.position.set(1.24, 1.1, 0.72);
  group.add(pole, housing, beacon);

  const probeGroup = new THREE.Group();
  const probeRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.018, 0.62, 10),
    new THREE.MeshStandardMaterial({color: 0x94a3b8, metalness: 0.8, roughness: 0.25})
  );
  probeRod.position.set(-1.18, 0.52, 0.65);
  const probeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.1, 12),
    new THREE.MeshStandardMaterial({
      color: 0x0891b2,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );
  probeCap.position.set(-1.18, 0.86, 0.65);
  const mulchLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.25, 0.05, 16),
    new THREE.MeshStandardMaterial({color: 0x856442, roughness: 0.96})
  );
  mulchLayer.scale.set(1.05, 1, 0.65);
  mulchLayer.position.set(0, 0.34, 0);
  probeGroup.add(probeRod, probeCap, mulchLayer);
  probeGroup.visible = Boolean(plot.mulched);
  group.add(probeGroup);

  const cropGroups: THREE.Group[] = [];
  const leafMats: THREE.MeshStandardMaterial[] = [];
  const allBlooms: BloomRig[] = [];
  const allFruits: THREE.Mesh[] = [];

  for (let i = 0; i < 6; i++) {
    const cx = -0.82 + (i % 3) * 0.82;
    const cz = i < 3 ? -0.34 : 0.34;
    const {plant, leafMats: mats, blooms, fruits} = createBotanicalPlant(plot.crop, tex);
    plant.position.set(cx, 0.32, cz);
    plant.rotation.y = i * 1.1;
    group.add(plant);
    cropGroups.push(plant);
    leafMats.push(...mats);
    allBlooms.push(...blooms);
    allFruits.push(...fruits);
  }

  // Living Pollinator Butterflies that appear over healthy blooming plots
  const pollinators = [
    createPollinatorMesh(0xfacc15),
    createPollinatorMesh(0xf472b6),
  ];
  pollinators.forEach((p) => {
    p.visible = false;
    group.add(p);
  });

  const pestGroup = buildOrganicPest(plot.pest);
  group.add(pestGroup);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 1.45, 2.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 0.68;
  hitBox.userData = {kind: 'plot', id: plot.id, ringRadius: 1.75};
  group.add(hitBox);

  const updateVisuals = (
    current: GamePlot,
    time: number,
    isAimed: boolean,
    trampleAmount = 0
  ) => {
    const isBrittle = current.status === 'quebradizo';
    const targetMap = isBrittle ? tex.crackedClay : tex.loamSoil;
    const targetBump = isBrittle ? tex.crackedBump : tex.loamBump;
    if (soilMat.map !== targetMap) {
      soilMat.map = targetMap;
      soilMat.bumpMap = targetBump;
      soilMat.needsUpdate = true;
    }

    const col =
      current.status === 'viable'
        ? 0x10b981
        : current.status === 'alerta'
          ? 0xf59e0b
          : 0xef4444;
    beaconMat.color.setHex(col);
    beaconMat.emissive.setHex(col);
    beaconMat.emissiveIntensity = isAimed ? 2.2 : 0.85 + Math.sin(time * 2.8) * 0.25;

    const leafHex =
      trampleAmount > 0.3
        ? 0x7c7432
        : current.status === 'viable'
          ? 0x45a340
          : current.status === 'alerta'
            ? 0xbda838
            : 0x8f6b36;
    const sc = current.status === 'viable' ? 1.08 : current.status === 'alerta' ? 0.9 : 0.72;
    const flatY = Math.max(0.36, 1 - trampleAmount * 0.58);
    const spreadXZ = 1 + trampleAmount * 0.24;
    leafMats.forEach((m, idx) => {
      if (idx % 2 === 0) m.color.setHex(leafHex);
      else m.color.setHex(trampleAmount > 0.3 ? 0x8a8238 : current.status === 'viable' ? 0x78c95d : leafHex);
    });
    cropGroups.forEach((cg, idx) => {
      cg.scale.set(sc * spreadXZ, sc * flatY, sc * spreadXZ);
      cg.rotation.x = trampleAmount * (idx % 2 === 0 ? 0.52 : -0.45);
      cg.rotation.z =
        (current.status === 'quebradizo' ? 0.16 : 0) +
        Math.sin(time * 1.4 + idx) * 0.025 +
        trampleAmount * 0.25;
    });

    // Multi-stage Dynamic Flowering Progression
    const rawBloom =
      (current.soilHealth * 0.55 + current.moisture * 0.45 - current.pestSeverity * 0.6) / 100 +
      Math.min(0.28, current.treatedCount * 0.09) +
      (current.isRefuge ? 0.26 : 0) -
      trampleAmount * 0.65;
    const bloomLevel = THREE.MathUtils.clamp(rawBloom, 0.08, 1.2);

    allBlooms.forEach((b, bi) => {
      if (b.isExtra) {
        b.root.visible = bloomLevel >= 0.62;
      } else {
        b.root.visible = bloomLevel >= 0.2;
      }
      if (!b.root.visible) return;
      const openFactor = THREE.MathUtils.clamp((bloomLevel - 0.18) / 0.82, 0.15, 1.25);
      const pulse = 1 + Math.sin(time * 2.2 + bi) * 0.04;
      b.root.scale.setScalar((0.55 + openFactor * 0.72) * pulse);
      const petalAngle = THREE.MathUtils.lerp(-0.22, -1.28, Math.min(1, openFactor));
      b.petals.forEach((p) => {
        p.rotation.x = petalAngle;
      });
    });

    allFruits.forEach((f) => {
      f.visible = bloomLevel >= 0.45;
      f.scale.setScalar(THREE.MathUtils.clamp(bloomLevel * 0.95, 0.5, 1.15));
    });

    // Pollinators dance above flourishing beds
    const showPollinators = bloomLevel >= 0.65 && trampleAmount < 0.2;
    pollinators.forEach((pol, pi) => {
      pol.visible = showPollinators;
      if (showPollinators) {
        const t = time * (1.7 + pi * 0.45) + pi * 3.1 + plot.x;
        pol.position.set(
          Math.sin(t) * 0.92,
          0.92 + Math.sin(t * 2.3) * 0.14,
          Math.cos(t * 0.85) * 0.52
        );
        pol.rotation.y = Math.atan2(Math.cos(t) * 0.92, -Math.sin(t * 0.85) * 0.52);
        const flap = Math.sin(time * 24 + pi) * 0.55;
        const {wingL, wingR} = pol.userData as {wingL: THREE.Mesh; wingR: THREE.Mesh};
        wingL.rotation.z = Math.PI / 2 + flap;
        wingR.rotation.z = -Math.PI / 2 - flap;
      }
    });

    pestGroup.visible = current.pest !== 'ninguna' && current.pestSeverity > 15;
    if (pestGroup.visible) {
      pestGroup.position.x = Math.sin(time * 1.5) * 0.06;
    }
    probeGroup.visible = Boolean(current.mulched);
  };

  return {group, hitBox, ringY: gy + 0.08, updateVisuals};
}

export interface RealisticPatchHandle {
  group: THREE.Group;
  hitBox: THREE.Mesh;
  ringY: number;
  updateVisuals: (tile: RestorableTile, time: number, trampleAmount?: number) => void;
}

export function createRestorablePatch(
  tile: RestorableTile,
  tex: RealisticTexturePack
): RealisticPatchHandle {
  const group = new THREE.Group();
  const gy = groundHeight(tile.x, tile.z);
  group.position.set(tile.x, gy, tile.z);

  const moundMat = new THREE.MeshStandardMaterial({
    map: tex.crackedClay,
    bumpMap: tex.crackedBump,
    bumpScale: 0.04,
    roughness: 0.94,
  });

  const moundGeo = new THREE.CylinderGeometry(0.68, 0.92, 0.2, 18, 2);
  const pos = moundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    const py = pos.getY(i);
    const ang = Math.atan2(pz, px);
    const jitter = 1 + Math.sin(ang * 5 + tile.x) * 0.14 + Math.cos(ang * 3 + tile.z) * 0.1;
    pos.setX(i, px * jitter);
    pos.setZ(i, pz * jitter);
    if (py > 0) {
      pos.setY(i, py + Math.sin(px * 4) * Math.cos(pz * 4) * 0.03);
    }
  }
  moundGeo.computeVertexNormals();
  const mound = new THREE.Mesh(moundGeo, moundMat);
  mound.position.y = 0.07;
  mound.castShadow = true;
  mound.receiveShadow = true;
  group.add(mound);

  const sproutGroup = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({color: 0x3b5e24, roughness: 0.8});
  const leafMat = new THREE.MeshStandardMaterial({
    map: tex.foliage,
    color: 0x45a340,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  const patchBlooms: BloomRig[] = [];
  for (let s = 0; s < 5; s++) {
    const ang = (s / 5) * Math.PI * 2;
    const dist = s === 0 ? 0.02 : 0.18;
    const stemH = s === 0 ? 0.56 : 0.44 + (s % 2) * 0.08;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, stemH, 8), stemMat);
    stem.position.set(Math.cos(ang) * dist * 0.6, 0.12 + stemH * 0.45, Math.sin(ang) * dist * 0.6);
    stem.rotation.z = -Math.cos(ang) * (s === 0 ? 0.04 : 0.2);
    stem.rotation.x = Math.sin(ang) * (s === 0 ? 0.04 : 0.2);
    stem.castShadow = true;
    sproutGroup.add(stem);

    for (let l = 0; l < 2; l++) {
      const leaf = new THREE.Mesh(SHARED_LEAF_GEO, leafMat);
      const la = ang + l * 1.4;
      leaf.position.set(Math.cos(ang) * dist * 0.8, 0.22 + l * 0.12, Math.sin(ang) * dist * 0.8);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = Math.atan2(Math.cos(la), Math.sin(la));
      leaf.rotation.x = 0.82;
      leaf.scale.setScalar(0.85);
      leaf.castShadow = true;
      sproutGroup.add(leaf);
    }

    const bl = createSculptedBlossom(
      tile.petalColor,
      0xfacc15,
      tile.species.toLowerCase().includes('margarita') || tile.species.toLowerCase().includes('girasol') ? 9 : 6,
      s === 0 ? 1.35 : 1.05,
      s >= 3
    );
    bl.root.position.set(Math.cos(ang) * dist, 0.14 + stemH, Math.sin(ang) * dist);
    bl.root.rotation.x = s === 0 ? 0.1 : 0.28;
    sproutGroup.add(bl.root);
    patchBlooms.push(bl);
  }

  // Miniature botanical species stake plaque (shown when planted)
  const plankMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.84});
  const speciesTex = createPlantSignTexture(tile.species, tile.id);
  tex.disposables.push(speciesTex);
  const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.44, 6), plankMat);
  stake.position.set(-0.48, 0.28, 0.46);
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.22),
    new THREE.MeshBasicMaterial({map: speciesTex, side: THREE.DoubleSide})
  );
  plaque.position.set(-0.48, 0.48, 0.48);
  plaque.rotation.x = -0.25;
  sproutGroup.add(stake, plaque);

  const patchButterfly = createPollinatorMesh(tile.petalColor);
  patchButterfly.visible = false;
  sproutGroup.add(patchButterfly);

  sproutGroup.visible = tile.state === 'planted';
  group.add(sproutGroup);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 0.95, 12),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 0.42;
  hitBox.userData = {kind: 'tile', id: tile.id, ringRadius: 0.98};
  group.add(hitBox);

  const updateVisuals = (
    current: RestorableTile,
    time: number,
    trampleAmount = 0
  ) => {
    const nextMap = current.state === 'brittle' ? tex.crackedClay : tex.loamSoil;
    const nextBump = current.state === 'brittle' ? tex.crackedBump : tex.loamBump;
    if (moundMat.map !== nextMap) {
      moundMat.map = nextMap;
      moundMat.bumpMap = nextBump;
      moundMat.needsUpdate = true;
    }
    sproutGroup.visible = current.state === 'planted';
    if (sproutGroup.visible) {
      const boost = THREE.MathUtils.clamp(0.45 + (current.bloomBoost ?? 0) * 0.75 - trampleAmount * 0.6, 0.15, 1.25);
      const flatY = Math.max(0.35, 1 - trampleAmount * 0.6);
      const spread = 1 + trampleAmount * 0.22;
      sproutGroup.scale.set(spread, flatY, spread);
      sproutGroup.rotation.x = trampleAmount * 0.55;
      sproutGroup.rotation.z = Math.sin(time * 1.8 + tile.x) * 0.035 + trampleAmount * 0.22;
      leafMat.color.setHex(trampleAmount > 0.3 ? 0x7c7432 : 0x45a340);

      patchBlooms.forEach((b, bi) => {
        b.root.visible = !b.isExtra || boost >= 0.75;
        if (!b.root.visible) return;
        const pulse = 1 + Math.sin(time * 2.4 + bi + tile.x) * 0.04;
        b.root.scale.setScalar((0.8 + boost * 0.55) * pulse);
        const angle = THREE.MathUtils.lerp(-0.4, -1.32, Math.min(1, boost));
        b.petals.forEach((p) => {
          p.rotation.x = angle;
        });
      });

      const showPol = boost >= 0.8 && trampleAmount < 0.2;
      patchButterfly.visible = showPol;
      if (showPol) {
        const t = time * 1.9 + tile.x;
        patchButterfly.position.set(
          Math.sin(t) * 0.38,
          0.76 + Math.sin(t * 2.4) * 0.08,
          Math.cos(t * 0.9) * 0.32
        );
        patchButterfly.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t * 0.9));
        const flap = Math.sin(time * 24) * 0.55;
        const {wingL, wingR} = patchButterfly.userData as {wingL: THREE.Mesh; wingR: THREE.Mesh};
        wingL.rotation.z = Math.PI / 2 + flap;
        wingR.rotation.z = -Math.PI / 2 - flap;
      }
    }
  };

  return {group, hitBox, ringY: gy + 0.05, updateVisuals};
}

export interface RealisticStationHandle {
  group: THREE.Group;
  hitBox: THREE.Mesh;
  ringY: number;
  update: (time: number, isAimed: boolean) => void;
}

export function createFieldStation(
  station: FieldStation,
  tex: RealisticTexturePack
): RealisticStationHandle {
  const group = new THREE.Group();
  const gy = groundHeight(station.x, station.z);
  group.position.set(station.x, gy, station.z);

  const woodMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.015,
    roughness: 0.82,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    bumpMap: tex.stoneBump,
    bumpScale: 0.025,
    roughness: 0.88,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.72,
    roughness: 0.32,
  });

  if (station.kind === 'biolab') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.1), woodMat);
    top.position.y = 0.88;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    [
      [-0.9, -0.42],
      [0.9, -0.42],
      [-0.9, 0.42],
      [0.9, 0.42],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.88, 10), woodMat);
      leg.position.set(lx, 0.44, lz);
      leg.castShadow = true;
      group.add(leg);
    });

    const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.22, 16), stoneMat);
    mortar.position.set(-0.5, 1.04, 0);
    const pestle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.34, 10), stoneMat);
    pestle.position.set(-0.46, 1.15, 0.04);
    pestle.rotation.z = -0.5;

    const jarGreen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.34, 16),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.18,
        transparent: true,
        opacity: 0.85,
      })
    );
    jarGreen.position.set(0.18, 1.1, -0.1);
    const jarAmber = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.1, 0.28, 16),
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.2,
        transparent: true,
        opacity: 0.88,
      })
    );
    jarAmber.position.set(0.55, 1.07, 0.08);
    group.add(mortar, pestle, jarGreen, jarAmber);
  } else if (station.kind === 'pump') {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.18, 18), stoneMat);
    pad.position.y = 0.09;
    pad.receiveShadow = true;
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 1.32, 24),
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.24,
        metalness: 0.1,
        transparent: true,
        opacity: 0.84,
      })
    );
    tank.position.set(-0.18, 0.82, 0);
    tank.castShadow = true;

    const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.02, 8, 28), metalMat);
    band1.rotation.x = Math.PI / 2;
    band1.position.set(-0.18, 0.52, 0);
    const band2 = band1.clone();
    band2.position.y = 1.12;

    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), metalMat);
    pipe.position.set(0.55, 0.54, 0);
    const valveWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.024, 8, 16),
      new THREE.MeshStandardMaterial({color: 0xb45309, metalness: 0.65, roughness: 0.3})
    );
    valveWheel.position.set(0.55, 0.92, 0.08);
    group.add(pad, tank, band1, band2, pipe, valveWheel);
  } else {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.92), woodMat);
    desk.position.y = 0.86;
    desk.castShadow = true;
    group.add(desk);
    [
      [-0.62, -0.36],
      [0.62, -0.36],
      [-0.62, 0.36],
      [0.62, 0.36],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.86, 10), woodMat);
      leg.position.set(lx, 0.43, lz);
      leg.castShadow = true;
      group.add(leg);
    });

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.48, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x0d9488,
        emissiveIntensity: 0.35,
        roughness: 0.25,
      })
    );
    screen.position.set(-0.12, 1.15, -0.15);
    screen.rotation.x = -0.18;

    const microDock = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.06, 0.22),
      new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.4})
    );
    microDock.position.set(0.42, 0.93, 0.14);
    group.add(screen, microDock);
  }

  const markerMat = new THREE.MeshStandardMaterial({
    color: station.accentColor,
    emissive: station.accentColor,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), markerMat);
  marker.position.y = 1.85;
  group.add(marker);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 2.0, 12),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 0.95;
  hitBox.userData = {kind: 'station', id: station.id, ringRadius: 1.35};
  group.add(hitBox);

  const update = (time: number, isAimed: boolean) => {
    marker.rotation.y = time * 1.4;
    marker.position.y = 1.85 + Math.sin(time * 2.2) * 0.07;
    markerMat.emissiveIntensity = isAimed ? 2.0 : 0.75;
  };

  return {group, hitBox, ringY: gy + 0.06, update};
}

export function buildHandheldToolMesh(tool: ToolMode): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({color: 0x7c5333, roughness: 0.78});
  const steel = new THREE.MeshStandardMaterial({color: 0x94a3b8, metalness: 0.78, roughness: 0.28});
  const darkGrip = new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.65});

  if (tool === 'escaner') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.03), darkGrip);
    const ledPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.075, 0.075),
      new THREE.MeshStandardMaterial({color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.8})
    );
    ledPanel.position.set(0, 0.02, 0.017);
    const probeTip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.14, 8), steel);
    probeTip.position.set(0, 0.14, 0);
    g.add(body, ledPanel, probeTip);
  } else if (tool === 'riego') {
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.07, 0.18, 14),
      new THREE.MeshStandardMaterial({color: 0x0284c7, roughness: 0.3})
    );
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.24, 8), steel);
    nozzle.rotation.x = Math.PI / 2.4;
    nozzle.position.set(0, 0.08, -0.14);
    const brassTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.022, 0.04, 10),
      new THREE.MeshStandardMaterial({color: 0xd97706, metalness: 0.7, roughness: 0.3})
    );
    brassTip.rotation.x = -Math.PI / 2;
    brassTip.position.set(0, 0.13, -0.25);
    g.add(tank, nozzle, brassTip);
  } else if (tool === 'biocontrol') {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 0.16, 14),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.22,
        transparent: true,
        opacity: 0.9,
      })
    );
    const sprayer = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.09), darkGrip);
    sprayer.position.set(0, 0.1, -0.02);
    g.add(bottle, sprayer);
  } else if (tool === 'sembrar') {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.048, 0.09, 12),
      new THREE.MeshStandardMaterial({color: 0xb45309, roughness: 0.85})
    );
    const sproutStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.01, 0.09, 8),
      new THREE.MeshStandardMaterial({color: 0x3f6212})
    );
    sproutStem.position.y = 0.08;
    const leaf1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 8, 6),
      new THREE.MeshStandardMaterial({color: 0x4ade80, roughness: 0.6})
    );
    leaf1.scale.set(1.3, 0.35, 0.8);
    leaf1.position.set(0.025, 0.12, 0);
    const leaf2 = leaf1.clone();
    leaf2.position.set(-0.025, 0.12, 0);
    g.add(pot, sproutStem, leaf1, leaf2);
  } else if (tool === 'azadon') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.56, 10), wood);
    handle.rotation.x = Math.PI / 2.6;
    handle.position.set(0, 0.05, -0.14);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.09, 0.016),
      new THREE.MeshStandardMaterial({color: 0x475569, metalness: 0.78, roughness: 0.38})
    );
    blade.position.set(0, 0.12, -0.38);
    blade.rotation.x = 0.4;
    g.add(handle, blade);
  } else if (tool === 'compost') {
    const scoop = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.11, 12), wood);
    scoop.rotation.x = Math.PI / 3;
    const humus = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 8),
      new THREE.MeshStandardMaterial({color: 0x3b2414, roughness: 0.96})
    );
    humus.position.set(0, 0.03, -0.02);
    g.add(scoop, humus);
  } else if (tool === 'sonda') {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.42, 10), steel);
    rod.rotation.x = Math.PI / 3;
    rod.position.set(0, 0.04, -0.12);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.06, 12),
      new THREE.MeshStandardMaterial({color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.55})
    );
    cap.rotation.x = Math.PI / 3;
    cap.position.set(0, 0.14, 0.03);
    g.add(rod, cap);
  } else {
    const vial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.16, 14),
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        roughness: 0.12,
        transparent: true,
        opacity: 0.65,
      })
    );
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.03, 12), wood);
    cork.position.y = 0.09;
    const specimen = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 8, 6),
      new THREE.MeshStandardMaterial({color: 0x8b5cf6, roughness: 0.5})
    );
    specimen.scale.set(0.6, 1.4, 0.3);
    g.add(vial, cork, specimen);
  }

  return g;
}

export interface WorldPickupHandle {
  id: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  isCollected: () => boolean;
  setCollected: (v: boolean) => void;
  update: (time: number, isAimed: boolean) => void;
}

export function createWorldPickupMesh(
  pickup: WorldPickupSpec,
  tex: RealisticTexturePack
): WorldPickupHandle {
  const group = new THREE.Group();
  const gy = groundHeight(pickup.x, pickup.z);
  group.position.set(pickup.x, gy, pickup.z);

  const crateWood = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.02,
    color: 0x9a7148,
    roughness: 0.85,
  });
  const trimSteel = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.72,
    roughness: 0.34,
  });

  // Grounded field crate pedestal (y = 0 .. 0.32)
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.72), crateWood);
  basePlate.position.y = 0.03;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  [
    [-0.28, -0.28],
    [0.28, -0.28],
    [-0.28, 0.28],
    [0.28, 0.28],
  ].forEach(([cx, cz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), crateWood);
    post.position.set(cx, 0.16, cz);
    post.castShadow = true;
    group.add(post);
  });

  const topTray = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.66), crateWood);
  topTray.position.y = 0.295;
  topTray.castShadow = true;
  topTray.receiveShadow = true;
  group.add(topTray);

  const accentRim = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.025, 0.69), trimSteel);
  accentRim.position.y = 0.27;
  group.add(accentRim);

  // Subtle floor ring halo around crate
  const haloMat = new THREE.MeshStandardMaterial({
    color: pickup.accentColor,
    emissive: pickup.accentColor,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    transparent: true,
    opacity: 0.82,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 8, 28), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.025;
  group.add(halo);

  // Floating rotating 3D pickup object above crate
  const itemPivot = new THREE.Group();
  itemPivot.position.y = 0.64;

  if (pickup.kind === 'tool' && pickup.unlockTool) {
    const toolMesh = buildHandheldToolMesh(pickup.unlockTool);
    toolMesh.scale.setScalar(1.9);
    toolMesh.rotation.set(0.18, 0.35, -0.15);
    itemPivot.add(toolMesh);
  } else if (pickup.kind === 'pest_item') {
    const bottleGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.32, 16),
      new THREE.MeshStandardMaterial({
        color: pickup.accentColor,
        roughness: 0.18,
        metalness: 0.08,
        transparent: true,
        opacity: 0.86,
      })
    );
    bottleGlass.castShadow = true;
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.095, 0.09, 14),
      new THREE.MeshStandardMaterial({color: 0xe2e8f0, roughness: 0.25, transparent: true, opacity: 0.85})
    );
    neck.position.y = 0.195;
    const cork = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.042, 0.06, 12),
      crateWood
    );
    cork.position.y = 0.255;
    const labelBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.124, 0.128, 0.12, 16),
      new THREE.MeshStandardMaterial({color: 0xfef3c7, roughness: 0.72})
    );
    labelBand.position.y = -0.02;
    const nozzle = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.04, 0.12),
      trimSteel
    );
    nozzle.position.set(0, 0.23, 0.04);
    itemPivot.add(bottleGlass, neck, cork, labelBand, nozzle);
  } else {
    // Water / field supply jug
    const jugBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.32, 0.18),
      new THREE.MeshStandardMaterial({
        color: pickup.accentColor,
        roughness: 0.28,
        metalness: 0.1,
      })
    );
    jugBody.castShadow = true;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12),
      new THREE.MeshStandardMaterial({color: 0xeab308, roughness: 0.35})
    );
    cap.position.set(0.05, 0.19, 0);
    const handleBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.04, 0.05),
      trimSteel
    );
    handleBar.position.set(-0.06, 0.18, 0);
    const gauge = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.2, 0.02),
      new THREE.MeshStandardMaterial({color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.45})
    );
    gauge.position.set(0, 0, 0.092);
    itemPivot.add(jugBody, cap, handleBar, gauge);
  }

  const beaconMat = new THREE.MeshStandardMaterial({
    color: pickup.accentColor,
    emissive: pickup.accentColor,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), beaconMat);
  beacon.position.y = 1.08;
  group.add(itemPivot, beacon);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 1.45, 12),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 0.72;
  hitBox.userData = {
    kind: 'world_pickup',
    id: pickup.id,
    ringRadius: 0.82,
    collected: false,
  };
  group.add(hitBox);

  let collected = false;
  const phaseOffset = (pickup.x * 0.37 + pickup.z * 0.53) % (Math.PI * 2);

  return {
    id: pickup.id,
    group,
    hitBox,
    isCollected: () => collected,
    setCollected: (v: boolean) => {
      collected = v;
      group.visible = !v;
      hitBox.userData.collected = v;
    },
    update: (time: number, isAimed: boolean) => {
      if (collected) return;
      itemPivot.rotation.y = time * 1.45 + phaseOffset;
      itemPivot.position.y = 0.64 + Math.sin(time * 2.4 + phaseOffset) * 0.055;
      beacon.rotation.y = -time * 1.9;
      beacon.position.y = 1.06 + Math.sin(time * 2.4 + phaseOffset) * 0.06;
      haloMat.emissiveIntensity = isAimed ? 2.1 : 0.75;
      beaconMat.emissiveIntensity = isAimed ? 2.2 : 0.9;
    },
  };
}

export interface CityNPCHandle {
  id: string;
  zone: InteriorZone;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  update: (time: number, isAimed: boolean, playerPos: THREE.Vector3) => void;
}

export function createCityNPC(npc: CityNPCProfile): CityNPCHandle {
  const group = new THREE.Group();
  const isOnPlazaDeck =
    npc.zone === 'outdoor' &&
    CITY_PLAZAS.some(
      (pl) =>
        Math.abs(npc.x - pl.x) <= pl.width * 0.5 &&
        Math.abs(npc.z - pl.z) <= pl.depth * 0.5
    );
  const gy = Math.abs(npc.z) > 220 ? 0 : groundHeight(npc.x, npc.z) + (isOnPlazaDeck ? 0.14 : 0);
  group.position.set(npc.x, gy, npc.z);
  group.rotation.y = npc.facingYaw ?? 0;

  const skinMat = new THREE.MeshStandardMaterial({color: 0xd9a787, roughness: 0.62});
  const trouserMat = new THREE.MeshStandardMaterial({color: 0x334155, roughness: 0.85});
  const shirtMat = new THREE.MeshStandardMaterial({color: npc.shirtColor, roughness: 0.78});
  const vestMat = new THREE.MeshStandardMaterial({color: npc.vestColor, roughness: 0.72});
  const bootMat = new THREE.MeshStandardMaterial({color: 0x291d14, roughness: 0.82});
  const hairMat = new THREE.MeshStandardMaterial({color: npc.hairColor, roughness: 0.72});
  const hatMat = new THREE.MeshStandardMaterial({color: 0xc2a378, roughness: 0.88});

  [-0.11, 0.11].forEach((lx) => {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.2), bootMat);
    boot.position.set(lx, 0.07, 0.03);
    boot.castShadow = true;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.72, 12), trouserMat);
    leg.position.set(lx, 0.48, 0);
    leg.castShadow = true;
    group.add(boot, leg);
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.56, 14), vestMat);
  torso.position.y = 1.1;
  torso.scale.set(1.1, 1, 0.76);
  torso.castShadow = true;
  group.add(torso);

  if (npc.npcGroup === 'staff') {
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.05, 0.02),
      new THREE.MeshStandardMaterial({color: 0xfef3c7, roughness: 0.4})
    );
    badge.position.set(-0.085, 1.24, 0.148);
    group.add(badge);
  }

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.12, 12), shirtMat);
  collar.position.y = 1.36;
  group.add(collar);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 1.32, 0);
  const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.42, 10), shirtMat);
  lUpper.position.y = -0.18;
  lUpper.rotation.x = -0.65;
  lUpper.position.z = 0.12;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), skinMat);
  lHand.position.set(0, -0.32, 0.24);
  leftArm.add(lUpper, lHand);

  if (npc.id === 'NPC-CAMILA' || npc.id === 'NPC-VALERIA') {
    const clipboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.28, 0.02),
      new THREE.MeshStandardMaterial({color: 0x78553a, roughness: 0.75})
    );
    clipboard.position.set(0.06, -0.3, 0.3);
    clipboard.rotation.set(-0.9, 0.15, 0);
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 0.23),
      new THREE.MeshBasicMaterial({color: 0xffffff})
    );
    sheet.position.set(0.06, -0.29, 0.312);
    sheet.rotation.set(-0.9, 0.15, 0);
    leftArm.add(clipboard, sheet);
  }
  group.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 1.32, 0);
  const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.44, 10), shirtMat);
  rUpper.position.y = -0.2;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), skinMat);
  rHand.position.y = -0.43;
  rightArm.add(rUpper, rHand);
  group.add(rightArm);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.54;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 10), skinMat);
  neck.position.y = -0.09;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), skinMat);
  head.scale.set(0.92, 1.06, 0.96);
  head.castShadow = true;

  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.142, 12, 10), hairMat);
  hairBack.position.set(0, 0.015, -0.025);
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.136, 12, 10), hairMat);
  hairTop.position.set(0, 0.055, -0.005);

  const eyeMat = new THREE.MeshBasicMaterial({color: 0x0f172a});
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeMat);
  eyeL.position.set(-0.045, 0.02, 0.12);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.045;

  headGroup.add(neck, head, hairBack, hairTop, eyeL, eyeR);

  if (npc.hasHat) {
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.022, 18), hatMat);
    hatBrim.position.y = 0.09;
    hatBrim.castShadow = true;
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.1, 14), hatMat);
    hatCrown.position.y = 0.14;
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.025, 14), vestMat);
    hatBand.position.y = 0.105;
    headGroup.add(hatBrim, hatCrown, hatBand);
  }
  group.add(headGroup);

  const indicatorMat = new THREE.MeshStandardMaterial({
    color: npc.vestColor,
    emissive: npc.vestColor,
    emissiveIntensity: 1.6,
    roughness: 0.25,
  });
  const indicator = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 1), indicatorMat);
  indicator.position.y = 2.02;
  indicator.visible = false;
  group.add(indicator);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 1.98, 12),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 0.95;
  hitBox.userData = {kind: 'npc', id: npc.id, ringRadius: 0.95};
  group.add(hitBox);

  const update = (time: number, isAimed: boolean, playerPos: THREE.Vector3) => {
    const dx = playerPos.x - npc.x;
    const dz = playerPos.z - npc.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 10) {
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      group.rotation.y += diff * 0.09;
    } else if (npc.facingYaw !== undefined) {
      let diff = npc.facingYaw - group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      group.rotation.y += diff * 0.04;
    }
    torso.position.y = 1.1 + Math.sin(time * 2.1 + npc.x) * 0.006;
    if (dist < 4.6) {
      rightArm.rotation.x = -0.35;
      rightArm.rotation.z = 0.55 + Math.sin(time * 5.2 + npc.z) * 0.22;
    } else {
      rightArm.rotation.x = Math.sin(time * 1.4 + npc.z) * 0.06;
      rightArm.rotation.z = 0;
    }
    headGroup.rotation.x = Math.sin(time * 1.1 + npc.x) * 0.03;
    indicator.visible = isAimed;
    if (isAimed) {
      indicator.rotation.y = time * 2.2;
      indicator.position.y = 2.04 + Math.sin(time * 3.0) * 0.05;
    }
  };

  return {id: npc.id, zone: npc.zone, group, hitBox, update};
}

export interface WalkingCitizenHandle {
  id: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  updateWalk: (
    time: number,
    isAimed: boolean,
    playerPos: THREE.Vector3,
    walkPhase: number,
    isMoving: boolean
  ) => void;
}

export function createWalkingCitizenMesh(citizen: WalkingCitizenProfile): WalkingCitizenHandle {
  const group = new THREE.Group();
  const gy = groundHeight(citizen.x, citizen.z);
  group.position.set(citizen.x, gy, citizen.z);

  const skinMat = new THREE.MeshStandardMaterial({color: 0xd8a483, roughness: 0.62});
  const trouserMat = new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.85});
  const shirtMat = new THREE.MeshStandardMaterial({color: citizen.shirtColor, roughness: 0.76});
  const vestMat = new THREE.MeshStandardMaterial({color: citizen.vestColor, roughness: 0.72});
  const shoeMat = new THREE.MeshStandardMaterial({color: 0x27201a, roughness: 0.82});
  const hairMat = new THREE.MeshStandardMaterial({color: citizen.hairColor, roughness: 0.72});
  const hatMat = new THREE.MeshStandardMaterial({color: 0xc8ad7f, roughness: 0.88});

  const makeLeg = (lx: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.78, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.056, 0.68, 10), trouserMat);
    leg.position.y = -0.34;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.11, 0.19), shoeMat);
    shoe.position.set(0, -0.71, 0.03);
    shoe.castShadow = true;
    pivot.add(leg, shoe);
    group.add(pivot);
    return pivot;
  };
  const legL = makeLeg(-0.1);
  const legR = makeLeg(0.1);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.56, 12), vestMat);
  torso.position.y = 1.07;
  torso.scale.set(1.08, 1, 0.74);
  torso.castShadow = true;
  group.add(torso);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.135, 0.12, 10), shirtMat);
  collar.position.y = 1.33;
  group.add(collar);

  const makeArm = (ax: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(ax, 1.31, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.42, 8), shirtMat);
    sleeve.position.y = -0.2;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.position.y = -0.43;
    pivot.add(sleeve, hand);
    group.add(pivot);
    return pivot;
  };
  const armL = makeArm(-0.23);
  const armR = makeArm(0.23);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.52;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 8), skinMat);
  neck.position.y = -0.09;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), skinMat);
  head.scale.set(0.92, 1.05, 0.96);
  head.castShadow = true;
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.136, 10, 8), hairMat);
  hairBack.position.set(0, 0.015, -0.025);
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), hairMat);
  hairTop.position.set(0, 0.055, -0.005);
  const eyeMat = new THREE.MeshBasicMaterial({color: 0x0f172a});
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), eyeMat);
  eyeL.position.set(-0.042, 0.02, 0.115);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.042;
  headGroup.add(neck, head, hairBack, hairTop, eyeL, eyeR);

  if (citizen.hasHat) {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.022, 14), hatMat);
    brim.position.y = 0.09;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.095, 12), hatMat);
    crown.position.y = 0.135;
    headGroup.add(brim, crown);
  }
  group.add(headGroup);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 1.9, 10),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 0.95;
  hitBox.userData = {kind: 'walking_citizen', id: citizen.id, ringRadius: 0.9};
  group.add(hitBox);

  const updateWalk = (
    time: number,
    isAimed: boolean,
    playerPos: THREE.Vector3,
    walkPhase: number,
    isMoving: boolean
  ) => {
    const stride = isMoving ? Math.sin(walkPhase) * 0.54 : 0;
    legL.rotation.x = stride;
    legR.rotation.x = -stride;
    armL.rotation.x = isAimed ? -0.35 + Math.sin(time * 5) * 0.12 : -stride * 0.85;
    armR.rotation.x = stride * 0.85;
    torso.position.y = 1.07 + (isMoving ? Math.abs(Math.sin(walkPhase)) * 0.026 : Math.sin(time * 2) * 0.005);

    if (isAimed) {
      const dx = playerPos.x - group.position.x;
      const dz = playerPos.z - group.position.z;
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      group.rotation.y += diff * 0.14;
    }
  };

  return {id: citizen.id, group, hitBox, updateWalk};
}

export interface IceCreamCartHandle {
  id: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  update: (time: number, isAimed: boolean) => void;
}

export function createIceCreamCartMesh(
  cart: IceCreamCartSpec,
  tex: RealisticTexturePack
): IceCreamCartHandle {
  const group = new THREE.Group();
  const gy = groundHeight(cart.x, cart.z);
  group.position.set(cart.x, gy, cart.z);
  group.rotation.y = cart.rotY;

  const creamMat = new THREE.MeshStandardMaterial({color: 0xfef3c7, roughness: 0.45, metalness: 0.1});
  const mintMat = new THREE.MeshStandardMaterial({color: 0x10b981, roughness: 0.5, metalness: 0.15});
  const steelMat = new THREE.MeshStandardMaterial({color: 0xcbd5e1, metalness: 0.78, roughness: 0.25});
  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.78});
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.2,
    transparent: true,
    opacity: 0.48,
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    map: tex.awningStripe,
    color: 0xf43f5e,
    roughness: 0.65,
  });

  // Cart base chassis & spoked wheels
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.92, 1.05), creamMat);
  body.position.y = 0.72;
  body.castShadow = true;
  body.receiveShadow = true;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.1), mintMat);
  trim.position.y = 1.16;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.08, 1.14), woodMat);
  counter.position.y = 1.24;
  group.add(body, trim, counter);

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.09, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  [-1.12, 1.12].forEach((wx) => {
    const tire = new THREE.Mesh(wheelGeo, steelMat);
    tire.position.set(wx, 0.32, 0);
    tire.castShadow = true;
    group.add(tire);
  });
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 8), steelMat);
  leg.position.set(0.75, 0.18, 0.36);
  const leg2 = leg.clone();
  leg2.position.set(-0.75, 0.18, 0.36);
  group.add(leg, leg2);

  // Glass freezer vitrine + colorful artisanal ice cream tubs
  const vitrine = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.72), glassMat);
  vitrine.position.set(-0.15, 1.48, 0.06);
  group.add(vitrine);

  const tubColors = [0x84cc16, 0xfb7185, 0xfacc15, 0xd97706, 0x78350f];
  tubColors.forEach((col, i) => {
    const tub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.1, 0.12, 12),
      new THREE.MeshStandardMaterial({color: col, roughness: 0.4})
    );
    tub.position.set(-0.68 + i * 0.27, 1.32, 0.06);
    group.add(tub);
  });

  // Cone stand & umbrella canopy
  const coneMat = new THREE.MeshStandardMaterial({color: 0xd97706, roughness: 0.7});
  const topperCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 12), coneMat);
  topperCone.rotation.x = Math.PI;
  topperCone.position.set(0.84, 1.48, 0.14);
  const topperScoop = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    new THREE.MeshStandardMaterial({color: 0xfb7185, roughness: 0.45})
  );
  topperScoop.position.set(0.84, 1.66, 0.14);
  group.add(topperCone, topperScoop);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.75, 10), steelMat);
  pole.position.set(0, 1.95, -0.25);
  const umbrella = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.56, 14), canopyMat);
  umbrella.position.set(0, 2.75, -0.25);
  umbrella.castShadow = true;
  group.add(pole, umbrella);

  const signTex = createShopSignTexture('HELADOS ARTESANALES', `${cart.parkName} · [E]`, '#be185d');
  tex.disposables.push(signTex);
  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 0.44),
    new THREE.MeshStandardMaterial({map: signTex, roughness: 0.4})
  );
  signPlane.position.set(0, 0.74, 0.535);
  group.add(signPlane);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.5, 2.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.25, 0.25);
  hitBox.userData = {kind: 'icecream_cart', id: cart.id, ringRadius: 1.55};
  group.add(hitBox);

  const update = (time: number, isAimed: boolean) => {
    topperScoop.scale.setScalar(isAimed ? 1.12 + Math.sin(time * 4) * 0.04 : 1.0);
    umbrella.rotation.y = Math.sin(time * 0.7 + cart.x) * 0.03;
  };

  return {id: cart.id, group, hitBox, update};
}

export interface CityBuildingHandle {
  id: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  update: (time: number, isAimed: boolean) => void;
}

export function createCityBuildingMesh(
  bld: CityBuilding,
  tex: RealisticTexturePack
): CityBuildingHandle {
  const group = new THREE.Group();
  const gy = groundHeight(bld.x, bld.z);
  group.position.set(bld.x, gy, bld.z);
  group.rotation.y = bld.rotY;

  const archStyle = bld.archStyle ?? 'commercial';
  const plinthMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    bumpMap: tex.limestoneBump,
    bumpScale: 0.024,
    color: 0x94a3b8,
    roughness: 0.84,
  });
  const isApt = bld.kind === 'apt_entry';
  const isGlass = archStyle === 'atrium';
  const isCivic = archStyle === 'civic';
  const wallMat = new THREE.MeshStandardMaterial({
    map: isApt
      ? tex.buildingWindows
      : isGlass
      ? tex.curtainGlass
      : isCivic
      ? tex.limestone
      : archStyle === 'workshop'
      ? tex.concretePanel
      : tex.brickFacade,
    emissiveMap: isApt ? tex.buildingWindowsEmissive : undefined,
    emissive: isApt ? new THREE.Color(0xffffff) : new THREE.Color(0x000000),
    emissiveIntensity: isApt ? 0.42 : 0,
    bumpMap: isApt
      ? undefined
      : isGlass
      ? tex.curtainGlassBump
      : isCivic
      ? tex.limestoneBump
      : archStyle === 'workshop'
      ? tex.concretePanelBump
      : tex.brickBump,
    bumpScale: 0.028,
    color: bld.wallColor,
    roughness: isApt || isGlass ? 0.36 : 0.78,
    metalness: isGlass ? 0.36 : 0.05,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    bumpMap: tex.limestoneBump,
    bumpScale: 0.015,
    color: bld.trimColor,
    roughness: 0.72,
  });
  const awningMat = new THREE.MeshStandardMaterial({
    map: tex.awningStripe,
    color: bld.awningColor,
    roughness: 0.58,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: archStyle === 'workshop' || isCivic ? tex.copperRoof : tex.roofTile,
    roughness: archStyle === 'workshop' || isCivic ? 0.56 : 0.76,
    metalness: archStyle === 'workshop' || isCivic ? 0.25 : 0.04,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.38,
    roughness: 0.1,
    metalness: 0.42,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.68,
    roughness: 0.3,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.018,
    roughness: 0.76,
  });

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(bld.width + 0.5, 0.32, bld.depth + 0.5),
    plinthMat
  );
  plinth.position.y = 0.16;
  plinth.receiveShadow = true;
  group.add(plinth);

  const frontZ = bld.depth / 2;
  const entryStep = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.05), plinthMat);
  entryStep.position.set(0, 0.07, frontZ + 0.52);
  entryStep.receiveShadow = true;
  group.add(entryStep);

  // Distinct architectural massing per building typology (eliminates identical single-box look)
  const lowerH = Math.min(bld.height, 3.6);
  const baseBody = new THREE.Mesh(
    new THREE.BoxGeometry(bld.width, lowerH, bld.depth),
    archStyle === 'atrium' ? trimMat : wallMat
  );
  baseBody.position.y = 0.32 + lowerH / 2;
  baseBody.castShadow = true;
  baseBody.receiveShadow = true;
  group.add(baseBody);

  const upperH = Math.max(2.2, bld.height - lowerH);
  const upperSetbackW = archStyle === 'tower' ? bld.width * 0.92 : archStyle === 'atrium' ? bld.width * 0.94 : bld.width;
  const upperSetbackD = archStyle === 'tower' ? bld.depth * 0.88 : archStyle === 'atrium' ? bld.depth * 0.9 : bld.depth;
  const upperBody = new THREE.Mesh(
    new THREE.BoxGeometry(upperSetbackW, upperH, upperSetbackD),
    wallMat
  );
  upperBody.position.y = 0.32 + lowerH + upperH / 2;
  upperBody.castShadow = true;
  upperBody.receiveShadow = true;
  group.add(upperBody);

  // Corner pilasters & horizontal stone stringcourses
  [
    [-bld.width / 2 + 0.12, frontZ - 0.12],
    [bld.width / 2 - 0.12, frontZ - 0.12],
    [-bld.width / 2 + 0.12, -frontZ + 0.12],
    [bld.width / 2 - 0.12, -frontZ + 0.12],
  ].forEach(([px, pz]) => {
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, lowerH + 0.15, 0.42),
      trimMat
    );
    pilaster.position.set(px, 0.32 + lowerH / 2, pz);
    pilaster.castShadow = true;
    group.add(pilaster);
  });

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(bld.width + 0.28, 0.22, bld.depth + 0.28),
    trimMat
  );
  belt.position.y = 0.32 + lowerH;
  group.add(belt);

  const roofBaseY = 0.32 + bld.height;
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(upperSetbackW + 0.48, 0.34, upperSetbackD + 0.48),
    trimMat
  );
  cornice.position.y = roofBaseY + 0.17;
  cornice.castShadow = true;
  group.add(cornice);

  // Distinct roofline silhouettes (gable, pitched, sawtooth, mansard, penthouse crown)
  if (archStyle === 'townhouse') {
    const mansard = new THREE.Mesh(
      new THREE.CylinderGeometry(upperSetbackW * 0.46, upperSetbackW * 0.64, 1.85, 4),
      roofMat
    );
    mansard.rotation.y = Math.PI / 4;
    mansard.scale.set(1, 1, upperSetbackD / upperSetbackW);
    mansard.position.y = roofBaseY + 1.15;
    mansard.castShadow = true;
    group.add(mansard);
  } else if (archStyle === 'workshop') {
    // Double gable / sawtooth skylight roof
    [-upperSetbackW * 0.22, upperSetbackW * 0.22].forEach((rx) => {
      const pitch = new THREE.Mesh(
        new THREE.BoxGeometry(upperSetbackW * 0.56, 0.14, upperSetbackD + 0.3),
        roofMat
      );
      pitch.position.set(rx, roofBaseY + 0.72, 0);
      pitch.rotation.z = rx < 0 ? 0.34 : -0.34;
      pitch.castShadow = true;
      group.add(pitch);
    });
  } else if (archStyle === 'civic') {
    const cupola = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.2, 1.35, 8),
      roofMat
    );
    cupola.position.y = roofBaseY + 0.95;
    cupola.castShadow = true;
    const porticoPediment = new THREE.Mesh(
      new THREE.ConeGeometry(bld.width * 0.42, 1.3, 4),
      trimMat
    );
    porticoPediment.rotation.y = Math.PI / 4;
    porticoPediment.scale.set(1.2, 1, 0.35);
    porticoPediment.position.set(0, roofBaseY + 0.95, frontZ + 0.2);
    group.add(cupola, porticoPediment);
  } else if (archStyle === 'tower') {
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(upperSetbackW * 0.66, 2.1, upperSetbackD * 0.62),
      trimMat
    );
    crown.position.y = roofBaseY + 1.25;
    crown.castShadow = true;
    const pergolaBeam = new THREE.Mesh(
      new THREE.BoxGeometry(upperSetbackW * 0.8, 0.14, upperSetbackD * 0.78),
      frameMat
    );
    pergolaBeam.position.y = roofBaseY + 2.38;
    group.add(crown, pergolaBeam);
  } else {
    const roofCap = new THREE.Mesh(
      new THREE.BoxGeometry(upperSetbackW + 0.24, 0.38, upperSetbackD + 0.24),
      roofMat
    );
    roofCap.position.y = roofBaseY + 0.52;
    roofCap.castShadow = true;
    const skylight = new THREE.Mesh(
      new THREE.BoxGeometry(upperSetbackW * 0.5, 0.55, upperSetbackD * 0.46),
      glassMat
    );
    skylight.position.y = roofBaseY + 0.96;
    group.add(roofCap, skylight);
  }

  // Storefront Double Door & Framed Display Windows
  const fZ = frontZ + 0.04;
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 2.6, 0.14), frameMat);
  doorFrame.position.set(0, 1.56, fZ);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.35, 0.16), glassMat);
  doorGlass.position.set(0, 1.52, fZ + 0.01);
  const doorBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.36, 0.18), frameMat);
  doorBar.position.set(0, 1.52, fZ + 0.02);
  group.add(doorFrame, doorGlass, doorBar);

  [-bld.width * 0.29, bld.width * 0.29].forEach((wx) => {
    const winW = bld.width * 0.26;
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.18, 2.02, 0.14), frameMat);
    wFrame.position.set(wx, 1.76, fZ);
    const wPane = new THREE.Mesh(new THREE.BoxGeometry(winW, 1.8, 0.16), glassMat);
    wPane.position.set(wx, 1.76, fZ + 0.01);
    const wSill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.3, 0.14, 0.28), trimMat);
    wSill.position.set(wx, 0.74, fZ + 0.06);
    group.add(wFrame, wPane, wSill);
  });

  // Balconies for apartment towers or recessed framed windows on upper facade
  const upperFaceZ = upperSetbackD / 2 + 0.04;
  if (isApt) {
    for (let fy = 5.4; fy < bld.height - 1.0; fy += 3.1) {
      [-upperSetbackW * 0.26, upperSetbackW * 0.26].forEach((bx) => {
        const bSlab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.95), trimMat);
        bSlab.position.set(bx, fy, upperFaceZ + 0.45);
        const bRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.66, 0.08), frameMat);
        bRail.position.set(bx, fy + 0.4, upperFaceZ + 0.88);
        group.add(bSlab, bRail);
      });
    }
    const intercom = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.12), frameMat);
    intercom.position.set(1.28, 1.38, fZ + 0.1);
    const interLight = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.18),
      new THREE.MeshBasicMaterial({color: 0x34d399})
    );
    interLight.position.set(1.28, 1.43, fZ + 0.17);
    group.add(intercom, interLight);
  } else if (archStyle === 'atrium') {
    // Vertical architectural fins across upper glass facade
    const finCount = Math.max(4, Math.floor(upperSetbackW / 1.4));
    for (let f = 0; f < finCount; f++) {
      const fx = -upperSetbackW * 0.42 + (f / Math.max(1, finCount - 1)) * upperSetbackW * 0.84;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, upperH - 0.3, 0.36), frameMat);
      fin.position.set(fx, 0.32 + lowerH + upperH / 2, upperFaceZ + 0.12);
      group.add(fin);
    }
  } else {
    [-upperSetbackW * 0.28, 0, upperSetbackW * 0.28].forEach((wx) => {
      const uFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.42, 0.16), frameMat);
      uFrame.position.set(wx, 5.15, upperFaceZ);
      const uPane = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.2, 0.18), glassMat);
      uPane.position.set(wx, 5.15, upperFaceZ + 0.01);
      const uSill = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 0.28), trimMat);
      uSill.position.set(wx, 4.4, upperFaceZ + 0.06);
      group.add(uFrame, uPane, uSill);
    });
  }

  // Awning / Cantilevered Entrance Canopy & Signboard
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(bld.width * 0.88, 0.14, 1.55),
    isGlass ? frameMat : awningMat
  );
  awning.position.set(0, 2.95, fZ + 0.72);
  awning.rotation.x = isGlass ? 0 : 0.24;
  awning.castShadow = true;
  group.add(awning);

  const signTex = createShopSignTexture(bld.name, bld.subtitle, bld.accentHex);
  tex.disposables.push(signTex);
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.24,
    roughness: 0.35,
  });
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(bld.width * 0.8, 0.8, 0.14), frameMat);
  signBack.position.set(0, 3.6, fZ + 0.1);
  const signFront = new THREE.Mesh(
    new THREE.PlaneGeometry(bld.width * 0.76, 0.7),
    signFaceMat
  );
  signFront.position.set(0, 3.6, fZ + 0.18);
  group.add(signBack, signFront);

  // Exterior Street Props per Storefront
  const leafMat = new THREE.MeshStandardMaterial({
    map: tex.foliage,
    color: 0x22c55e,
    roughness: 0.75,
  });
  const potMat = new THREE.MeshStandardMaterial({color: 0xb45309, roughness: 0.8});

  if (bld.kind === 'agroshop') {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 0.7), woodMat);
    rack.position.set(-2.2, 0.55, fZ + 0.65);
    rack.castShadow = true;
    group.add(rack);
    [-2.7, -2.2, -1.7].forEach((px) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 10), potMat);
      pot.position.set(px, 0.94, fZ + 0.65);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), leafMat);
      bush.position.set(px, 1.18, fZ + 0.65);
      group.add(pot, bush);
    });
  } else if (bld.kind === 'market') {
    const crateColors = [0xef4444, 0xf97316, 0x22c55e, 0xeab308];
    [-4.2, 4.2].forEach((sx, si) => {
      const stall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.25), woodMat);
      stall.position.set(sx, 0.45, fZ + 1.35);
      stall.castShadow = true;
      group.add(stall);
      for (let c = 0; c < 3; c++) {
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.36, 0.7),
          new THREE.MeshStandardMaterial({
            color: crateColors[(si * 2 + c) % crateColors.length],
            roughness: 0.65,
          })
        );
        crate.position.set(sx - 0.8 + c * 0.8, 1.05, fZ + 1.35);
        group.add(crate);
      }
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 1.6), awningMat);
      canopy.position.set(sx, 2.25, fZ + 1.35);
      canopy.rotation.x = 0.2;
      group.add(canopy);
    });
  } else if (bld.kind === 'mall') {
    [-3.6, 3.6].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 3.1, 12), trimMat);
      col.position.set(px, 1.65, fZ + 1.1);
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 0.8), plinthMat);
      planter.position.set(px, 0.42, fZ + 1.1);
      group.add(col, planter);
    });
  } else if (bld.kind === 'cafe') {
    [-2.4, 2.4].forEach((tx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), frameMat);
      pole.position.set(tx, 1.35, fZ + 1.45);
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.07, 14), woodMat);
      table.position.set(tx, 0.82, fZ + 1.45);
      const umbrella = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.45, 12), awningMat);
      umbrella.position.set(tx, 2.38, fZ + 1.45);
      umbrella.castShadow = true;
      group.add(pole, table, umbrella);
    });
  } else if (bld.kind === 'infirmary') {
    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0xf43f5e,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.14), crossMat);
    crossV.position.set(0, 4.9, upperFaceZ + 0.16);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 0.14), crossMat);
    crossH.position.set(0, 4.9, upperFaceZ + 0.16);
    group.add(crossV, crossH);
  } else if (bld.kind === 'bank' || bld.kind === 'library') {
    [-3.4, -1.6, 1.6, 3.4].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.2, 14), trimMat);
      col.position.set(cx, 1.85, fZ + 0.85);
      col.castShadow = true;
      group.add(col);
    });
  } else if (bld.kind === 'cinema') {
    const marqueeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
    });
    const marqueeBar = new THREE.Mesh(new THREE.BoxGeometry(bld.width * 0.84, 0.16, 0.16), marqueeMat);
    marqueeBar.position.set(0, 3.12, fZ + 0.25);
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.04, 2.2),
      new THREE.MeshStandardMaterial({color: 0xbe123c, roughness: 0.7})
    );
    carpet.position.set(0, 0.16, fZ + 1.15);
    group.add(marqueeBar, carpet);
  } else {
    [-2.4, 2.4].forEach((sx) => {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.85), plinthMat);
      planter.position.set(sx, 0.48, fZ + 0.65);
      const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), leafMat);
      shrub.position.set(sx, 0.98, fZ + 0.65);
      group.add(planter, shrub);
    });
  }

  // Warm entryway sconces instead of floating geometric orbs
  [-1.25, 1.25].forEach((lx) => {
    const lantern = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.28, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 0.85,
      })
    );
    lantern.position.set(lx, 2.35, fZ + 0.12);
    group.add(lantern);
  });

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(bld.width * 0.9, 3.3, 3.6),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.65, fZ + 0.85);
  hitBox.userData = {kind: 'building', id: bld.id, ringRadius: 2.3};
  group.add(hitBox);

  const update = (_time: number, isAimed: boolean) => {
    signFaceMat.emissiveIntensity = isAimed ? 0.68 : 0.24;
    glassMat.emissiveIntensity = isAimed ? 0.72 : 0.38;
  };

  return {id: bld.id, group, hitBox, update};
}

export interface PlayerHouseHandle {
  group: THREE.Group;
  hitBox: THREE.Mesh;
  updateTier: (tier: HouseTierId) => void;
  update: (time: number, isAimed: boolean) => void;
}

export function createPlayerHouse(
  x: number,
  z: number,
  tex: RealisticTexturePack
): PlayerHouseHandle {
  const group = new THREE.Group();
  const gy = groundHeight(x, z);
  group.position.set(x, gy, z);
  group.rotation.y = -Math.PI / 2;

  const stoneMat = new THREE.MeshStandardMaterial({map: tex.stone, roughness: 0.86});
  const woodMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.015,
    roughness: 0.8,
  });
  const wallLightMat = new THREE.MeshStandardMaterial({
    map: tex.brickFacade,
    color: 0xf8fafc,
    roughness: 0.78,
  });
  const wallWarmMat = new THREE.MeshStandardMaterial({
    map: tex.brickFacade,
    color: 0xfef3c7,
    roughness: 0.8,
  });
  const wallSageMat = new THREE.MeshStandardMaterial({
    map: tex.stuccoWall,
    color: 0xd1fae5,
    roughness: 0.76,
  });
  const roofMat = new THREE.MeshStandardMaterial({map: tex.roofTile, roughness: 0.76});
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0xfde68a,
    emissiveIntensity: 0.42,
    roughness: 0.14,
  });
  const frameMat = new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.4});
  const brassMat = new THREE.MeshStandardMaterial({color: 0xf59e0b, metalness: 0.85, roughness: 0.25});
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.1,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.86,
    roughness: 0.18,
  });
  const greenMat = new THREE.MeshStandardMaterial({map: tex.foliage, color: 0x22c55e, roughness: 0.75});
  const fenceMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.72});

  // Helper: add detailed front fence + stone path + mailbox around residential lot
  const addYardDetails = (target: THREE.Group, halfW: number, frontZ: number) => {
    for (let sx = -halfW; sx <= halfW; sx += 1.4) {
      if (Math.abs(sx) < 1.1) continue;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), fenceMat);
      post.position.set(sx, 0.44, frontZ + 1.55);
      post.castShadow = true;
      target.add(post);
    }
    [-halfW / 2 - 0.5, halfW / 2 + 0.5].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(halfW - 1.1, 0.08, 0.08), fenceMat);
      rail.position.set(rx, 0.65, frontZ + 1.55);
      target.add(rail);
    });
    for (let p = 0; p < 3; p++) {
      const paver = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.5), stoneMat);
      paver.position.set(0, 0.03, frontZ + 0.4 + p * 0.62);
      target.add(paver);
    }
    const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 8), woodMat);
    mbPost.position.set(1.55, 0.48, frontZ + 1.5);
    const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.42), frameMat);
    mbBox.position.set(1.55, 1.0, frontZ + 1.5);
    target.add(mbPost, mbBox);
  };

  // Tier 0: Empty for-sale lot (or apartment badge if they bought apt)
  const lotGroup = new THREE.Group();
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.5, 8), woodMat);
  signPost.position.set(0, 0.75, 2.2);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.85, 0.08),
    new THREE.MeshStandardMaterial({color: 0x0f766e, roughness: 0.6})
  );
  signBoard.position.set(0, 1.35, 2.2);
  lotGroup.add(signPost, signBoard);
  [
    [-3.6, -3.6],
    [3.6, -3.6],
    [-3.6, 3.6],
    [3.6, 3.6],
  ].forEach(([sx, sz]) => {
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), woodMat);
    stake.position.set(sx, 0.3, sz);
    lotGroup.add(stake);
  });
  group.add(lotGroup);

  // Tier 1: Cabaña Urbana Inicial ('apto' / also shown cleanly as cozy bungalow for apt owners)
  const tier1Group = new THREE.Group();
  const t1Deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.26, 5.8), stoneMat);
  t1Deck.position.y = 0.13;
  t1Deck.receiveShadow = true;
  const t1Body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.1, 4.6), woodMat);
  t1Body.position.y = 1.8;
  t1Body.castShadow = true;
  const t1RoofL = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 5.2), roofMat);
  t1RoofL.position.set(-1.45, 3.7, 0);
  t1RoofL.rotation.z = 0.32;
  const t1RoofR = t1RoofL.clone();
  t1RoofR.position.x = 1.45;
  t1RoofR.rotation.z = -0.32;
  const t1Chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.2, 0.55), stoneMat);
  t1Chimney.position.set(1.5, 4.15, -1.2);
  const t1DoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.24, 0.12), frameMat);
  t1DoorFrame.position.set(-0.9, 1.36, 2.32);
  const t1Door = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.1, 0.14),
    new THREE.MeshStandardMaterial({color: 0x0f766e, roughness: 0.5})
  );
  t1Door.position.set(-0.9, 1.32, 2.33);
  const t1Knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), brassMat);
  t1Knob.position.set(-0.48, 1.28, 2.43);
  const t1WinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.28, 0.12), frameMat);
  t1WinFrame.position.set(1.15, 1.82, 2.32);
  const t1Win = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.08, 0.14), glassMat);
  t1Win.position.set(1.15, 1.82, 2.33);
  const t1Lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), lampGlowMat);
  t1Lamp.position.set(-0.1, 2.25, 2.42);
  tier1Group.add(
    t1Deck,
    t1Body,
    t1RoofL,
    t1RoofR,
    t1Chimney,
    t1DoorFrame,
    t1Door,
    t1Knob,
    t1WinFrame,
    t1Win,
    t1Lamp
  );
  addYardDetails(tier1Group, 3.6, 2.5);
  tier1Group.visible = false;
  group.add(tier1Group);

  // Tier 2: Casa Adosada con Jardín ('casa_jardin')
  const tier2Group = new THREE.Group();
  const t2Deck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 7.0), stoneMat);
  t2Deck.position.y = 0.14;
  t2Deck.receiveShadow = true;
  const t2Body = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.7, 5.4), wallWarmMat);
  t2Body.position.y = 2.13;
  t2Body.castShadow = true;
  const t2RoofL = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 6.2), roofMat);
  t2RoofL.position.set(-1.9, 4.48, 0);
  t2RoofL.rotation.z = 0.34;
  const t2RoofR = t2RoofL.clone();
  t2RoofR.position.x = 1.9;
  t2RoofR.rotation.z = -0.34;
  const t2Chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.4, 0.65), stoneMat);
  t2Chimney.position.set(-2.2, 4.85, -1.4);
  const t2Porch = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.9), woodMat);
  t2Porch.position.set(0, 2.75, 3.4);
  [-1.65, 1.65].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.5, 10), fenceMat);
    col.position.set(cx, 1.5, 4.15);
    col.castShadow = true;
    tier2Group.add(col);
    const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), lampGlowMat);
    sconce.position.set(cx * 0.65, 2.15, 2.76);
    tier2Group.add(sconce);
  });
  const t2DoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.4, 0.12), frameMat);
  t2DoorFrame.position.set(0, 1.46, 2.72);
  const t2Door = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 2.25, 0.14),
    new THREE.MeshStandardMaterial({color: 0x7c2d12, roughness: 0.52})
  );
  t2Door.position.set(0, 1.42, 2.73);
  const t2Knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), brassMat);
  t2Knob.position.set(0.45, 1.38, 2.84);
  [-2.35, 2.35].forEach((wx) => {
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.48, 0.12), frameMat);
    wFrame.position.set(wx, 1.9, 2.72);
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.44, 1.3, 0.14), glassMat);
    w.position.set(wx, 1.9, 2.73);
    const planter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 0.65), greenMat);
    planter.position.set(wx, 0.48, 3.15);
    tier2Group.add(wFrame, w, planter);
  });
  tier2Group.add(t2Deck, t2Body, t2RoofL, t2RoofR, t2Chimney, t2Porch, t2DoorFrame, t2Door, t2Knob);
  addYardDetails(tier2Group, 4.3, 3.2);
  tier2Group.visible = false;
  group.add(tier2Group);

  // Tier 3: Residencia Ecológica Solar ('villa_solar')
  const tier3Group = new THREE.Group();
  const t3Deck = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.3, 8.2), stoneMat);
  t3Deck.position.y = 0.15;
  t3Deck.receiveShadow = true;
  const t3Lower = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.5, 6.4), wallLightMat);
  t3Lower.position.y = 2.05;
  t3Lower.castShadow = true;
  const t3Upper = new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.9, 5.4), wallSageMat);
  t3Upper.position.set(-0.4, 5.2, -0.3);
  t3Upper.castShadow = true;
  const t3Roof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 6.2), roofMat);
  t3Roof.position.set(-0.4, 6.76, -0.3);
  t3Roof.rotation.x = 0.12;
  const t3Chimney = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 0.7), stoneMat);
  t3Chimney.position.set(-3.1, 7.1, -1.8);
  const solar1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.8), solarMat);
  solar1.position.set(-1.9, 6.96, -0.3);
  solar1.rotation.x = 0.12;
  const solar2 = solar1.clone();
  solar2.position.x = 1.2;
  const t3Balcony = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 1.8), woodMat);
  t3Balcony.position.set(2.0, 3.78, 2.3);
  const t3Rail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.75, 0.08), frameMat);
  t3Rail.position.set(2.0, 4.2, 3.15);
  const t3Garden = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 1.0), greenMat);
  t3Garden.position.set(2.0, 4.05, 2.4);
  const t3DoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.55, 0.14), frameMat);
  t3DoorFrame.position.set(-1.1, 1.55, 3.22);
  const t3Door = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 2.4, 0.16),
    new THREE.MeshStandardMaterial({color: 0x0f766e, roughness: 0.38})
  );
  t3Door.position.set(-1.1, 1.52, 3.24);
  const t3Knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), brassMat);
  t3Knob.position.set(-0.56, 1.48, 3.35);
  [-1.9, -0.3].forEach((lx) => {
    const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), lampGlowMat);
    sconce.position.set(lx, 2.45, 3.28);
    tier3Group.add(sconce);
  });
  [1.8, -3.0].forEach((wx) => {
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.65, 0.12), frameMat);
    wFrame.position.set(wx, 1.95, 3.22);
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.45, 0.14), glassMat);
    w.position.set(wx, 1.95, 3.24);
    tier3Group.add(wFrame, w);
  });
  const t3UpWin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.25, 0.12), glassMat);
  t3UpWin.position.set(-0.4, 5.1, 2.42);
  tier3Group.add(
    t3Deck,
    t3Lower,
    t3Upper,
    t3Roof,
    t3Chimney,
    solar1,
    solar2,
    t3Balcony,
    t3Rail,
    t3Garden,
    t3DoorFrame,
    t3Door,
    t3Knob,
    t3UpWin
  );
  addYardDetails(tier3Group, 4.6, 3.5);
  tier3Group.visible = false;
  group.add(tier3Group);

  const markerMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), markerMat);
  marker.position.set(0, 2.35, 3.9);
  group.add(marker);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 3.6, 7.6),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.8, 1.4);
  hitBox.userData = {kind: 'house', id: 'PLAYER-HOME', ringRadius: 2.6};
  group.add(hitBox);

  const updateTier = (tier: HouseTierId) => {
    lotGroup.visible = tier === 'none';
    tier1Group.visible = tier === 'apto' || tier === 'estudio';
    tier2Group.visible = tier === 'casa_jardin' || tier === 'duplex';
    tier3Group.visible = tier === 'villa_solar';
  };

  const update = (time: number, isAimed: boolean) => {
    marker.rotation.y = time * 1.3;
    marker.position.y = 2.35 + Math.sin(time * 2.1) * 0.08;
    markerMat.emissiveIntensity = isAimed ? 2.1 : 0.75;
  };

  return {group, hitBox, updateTier, update};
}

export interface ApartmentInteriorHandle {
  group: THREE.Group;
  hitBoxes: THREE.Mesh[];
  pointLight: THREE.PointLight;
  updateUpgrades: (ownedIds: string[]) => void;
  update: (time: number) => void;
}

export const LOBBY_CENTER = new THREE.Vector3(0, 0, 360);
export const INTERIOR_CENTER = new THREE.Vector3(30, 0, 360);

export const APT_CENTERS: Record<'101' | '102' | '201' | '202', THREE.Vector3> = {
  '101': INTERIOR_CENTER,
  '102': new THREE.Vector3(60, 0, 360),
  '201': new THREE.Vector3(-30, 0, 360),
  '202': new THREE.Vector3(-60, 0, 360),
};

export const STORE_CENTERS: Record<StoreKind, THREE.Vector3> = {
  agroshop: new THREE.Vector3(-224, 0, -360),
  techshop: new THREE.Vector3(-192, 0, -360),
  cafe: new THREE.Vector3(-160, 0, -360),
  market: new THREE.Vector3(-128, 0, -360),
  mall: new THREE.Vector3(-96, 0, -360),
  realestate: new THREE.Vector3(-64, 0, -360),
  dealership: new THREE.Vector3(-32, 0, -360),
  infirmary: new THREE.Vector3(0, 0, -360),
  workshop: new THREE.Vector3(32, 0, -360),
  mechanic: new THREE.Vector3(64, 0, -360),
  bakery: new THREE.Vector3(96, 0, -360),
  library: new THREE.Vector3(128, 0, -360),
  bank: new THREE.Vector3(160, 0, -360),
  gym: new THREE.Vector3(192, 0, -360),
  restaurant: new THREE.Vector3(224, 0, -360),
  cinema: new THREE.Vector3(256, 0, -360),
  fashion: new THREE.Vector3(288, 0, -360),
};

function buildRoomTrimAndChandelier(
  group: THREE.Group,
  roomW: number,
  roomD: number,
  wallH: number,
  trimMat: THREE.Material,
  brassMat: THREE.Material,
  lightColor = 0xfef3c7
) {
  const halfW = roomW / 2 - 0.12;
  const halfD = roomD / 2 - 0.12;
  // Baseboards & crown moldings
  [
    [0, 0.06, -halfD, roomW - 0.2, 0.12, 0.05],
    [0, 0.06, halfD, roomW - 0.2, 0.12, 0.05],
    [-halfW, 0.06, 0, 0.05, 0.12, roomD - 0.2],
    [halfW, 0.06, 0, 0.05, 0.12, roomD - 0.2],
    [0, wallH - 0.06, -halfD, roomW - 0.2, 0.1, 0.06],
    [0, wallH - 0.06, halfD, roomW - 0.2, 0.1, 0.06],
    [-halfW, wallH - 0.06, 0, 0.06, 0.1, roomD - 0.2],
    [halfW, wallH - 0.06, 0, 0.06, 0.1, roomD - 0.2],
  ].forEach(([bx, by, bz, bw, bh, bd]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), trimMat);
    m.position.set(bx, by, bz);
    group.add(m);
  });

  // Central multi-arm brass chandelier
  const chGroup = new THREE.Group();
  chGroup.position.set(0, wallH - 0.05, 0);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8), brassMat);
  rod.position.y = -0.24;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.08, 12), brassMat);
  hub.position.y = -0.48;
  chGroup.add(rod, hub);

  const globeMat = new THREE.MeshStandardMaterial({
    color: lightColor,
    emissive: 0xfde68a,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.025), brassMat);
    arm.position.set(Math.cos(ang) * 0.2, -0.48, Math.sin(ang) * 0.2);
    arm.rotation.y = -ang;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), globeMat);
    globe.position.set(Math.cos(ang) * 0.4, -0.4, Math.sin(ang) * 0.4);
    chGroup.add(arm, globe);
  }
  group.add(chGroup);
}

function buildScenicCurtainedWindow(
  group: THREE.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  drapeColor: number,
  woodMat: THREE.Material,
  brassMat: THREE.Material,
  winViewTex: THREE.Texture
) {
  const wg = new THREE.Group();
  wg.position.set(x, y, z);

  const viewPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({map: winViewTex})
  );
  viewPlane.position.z = 0.01;
  wg.add(viewPlane);

  // Wooden frame, sill & mullions
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.08, 0.1), woodMat);
  frameTop.position.set(0, h / 2 + 0.02, 0.03);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.07, 0.18), woodMat);
  sill.position.set(0, -h / 2 - 0.02, 0.06);
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.05), woodMat);
  mullionV.position.z = 0.03;
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 0.05), woodMat);
  mullionH.position.set(0, 0.15, 0.03);
  wg.add(frameTop, sill, mullionV, mullionH);

  // Curtain rod + finials + pleated fabric drapes
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, w + 0.72, 10),
    brassMat
  );
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, h / 2 + 0.16, 0.11);
  wg.add(rod);

  const drapeMat = new THREE.MeshStandardMaterial({color: drapeColor, roughness: 0.88});
  [-1, 1].forEach((side) => {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), brassMat);
    finial.position.set(side * (w / 2 + 0.37), h / 2 + 0.16, 0.11);
    wg.add(finial);
    for (let f = 0; f < 3; f++) {
      const fold = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.08, h + 0.45, 8),
        drapeMat
      );
      fold.position.set(
        side * (w / 2 + 0.08 + f * 0.09),
        -0.06,
        0.11 + (f % 2) * 0.02
      );
      wg.add(fold);
    }
  });
  group.add(wg);
}

function buildBookshelf3D(
  group: THREE.Group,
  x: number,
  z: number,
  rotY: number,
  woodMat: THREE.Material,
  darkWoodMat: THREE.Material
) {
  const sg = new THREE.Group();
  sg.position.set(x, 0, z);
  sg.rotation.y = rotY;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.05), darkWoodMat);
  back.position.set(0, 1.05, -0.17);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.38), woodMat);
  sideL.position.set(-0.72, 1.05, 0);
  const sideR = sideL.clone();
  sideR.position.x = 0.72;
  sg.add(back, sideL, sideR);

  const bookColors = [0xdc2626, 0x2563eb, 0x059669, 0xd97706, 0x7c3aed, 0x0f766e, 0xf43f5e];
  [0.14, 0.62, 1.12, 1.62, 2.08].forEach((sy, sIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.045, 0.36), woodMat);
    shelf.position.set(0, sy, 0);
    sg.add(shelf);
    if (sIdx < 4) {
      for (let b = 0; b < 7; b++) {
        const bh = 0.24 + ((b + sIdx) % 3) * 0.055;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.075, bh, 0.24),
          new THREE.MeshStandardMaterial({
            color: bookColors[(b + sIdx * 2) % bookColors.length],
            roughness: 0.72,
          })
        );
        book.position.set(-0.52 + b * 0.14, sy + bh / 2 + 0.02, 0.02);
        if (b === 6 && sIdx === 2) book.rotation.z = -0.22;
        sg.add(book);
      }
    }
  });
  group.add(sg);
}

function buildWardrobeAndBathDoor(
  group: THREE.Group,
  wardrobePos: [number, number, number],
  wardrobeRotY: number,
  bathDoorPos: [number, number, number],
  woodMat: THREE.Material,
  darkWoodMat: THREE.Material,
  brassMat: THREE.Material
) {
  // 2-door wooden wardrobe
  const wg = new THREE.Group();
  wg.position.set(...wardrobePos);
  wg.rotation.y = wardrobeRotY;
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.25, 0.62), woodMat);
  body.position.y = 1.125;
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.68), darkWoodMat);
  crown.position.y = 2.27;
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.1, 0.04), darkWoodMat);
  seam.position.set(0, 1.12, 0.31);
  const pullL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), brassMat);
  pullL.position.set(-0.08, 1.18, 0.33);
  const pullR = pullL.clone();
  pullR.position.x = 0.08;
  wg.add(body, crown, seam, pullL, pullR);
  group.add(wg);

  // Interior bathroom door with wooden frame & brass handle
  const dg = new THREE.Group();
  dg.position.set(...bathDoorPos);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.32, 0.1), darkWoodMat);
  frame.position.y = 1.16;
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 2.18, 0.12),
    new THREE.MeshStandardMaterial({color: 0xe7e5e4, roughness: 0.52})
  );
  slab.position.y = 1.09;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), brassMat);
  knob.position.set(0.36, 1.05, -0.08);
  dg.add(frame, slab, knob);
  group.add(dg);
}

function buildFramedBotanicalArt(
  group: THREE.Group,
  x: number,
  y: number,
  z: number,
  rotY: number,
  variant: number,
  darkWoodMat: THREE.Material,
  tex: RealisticTexturePack
) {
  const fg = new THREE.Group();
  fg.position.set(x, y, z);
  fg.rotation.y = rotY;
  const artTex = createBotanicalArtTexture(variant);
  tex.disposables.push(artTex);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.98, 0.05), darkWoodMat);
  const canvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 0.84),
    new THREE.MeshBasicMaterial({map: artTex})
  );
  canvas.position.z = 0.028;
  fg.add(frame, canvas);
  group.add(fg);
}

export function createApartmentInterior(
  tex: RealisticTexturePack
): ApartmentInteriorHandle {
  const group = new THREE.Group();
  group.position.copy(INTERIOR_CENTER);

  const hitBoxes: THREE.Mesh[] = [];

  const floorWoodMat = new THREE.MeshStandardMaterial({
    map: tex.hardwoodFloor,
    roughness: 0.58,
  });
  const floorTileMat = new THREE.MeshStandardMaterial({
    map: tex.kitchenTile,
    roughness: 0.32,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.stuccoWall,
    color: 0xf6f3ec,
    roughness: 0.85,
  });
  const accentWallMat = new THREE.MeshStandardMaterial({
    map: tex.stuccoWall,
    color: 0xdbe7e0,
    roughness: 0.82,
  });
  const ceilingMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.9});
  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.68});
  const darkWoodMat = new THREE.MeshStandardMaterial({color: 0x3f2a1d, roughness: 0.62});
  const trimMat = new THREE.MeshStandardMaterial({color: 0xfaf7f2, roughness: 0.6});
  const metalMat = new THREE.MeshStandardMaterial({color: 0x94a3b8, metalness: 0.78, roughness: 0.22});
  const brassMat = new THREE.MeshStandardMaterial({color: 0xf59e0b, metalness: 0.82, roughness: 0.24});

  // Main Floor (13m x 12m -> local x:[-6.5, 6.5], z:[-6, 6])
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(13, 12), floorWoodMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.5), floorTileMat);
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(4.0, 0.01, -3.7);
  kitchenFloor.receiveShadow = true;
  group.add(kitchenFloor);

  // Ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(13, 12), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.55;
  group.add(ceiling);

  // Perimeter Walls
  const northWallLeft = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 0.22), accentWallMat);
  northWallLeft.position.set(-4.6, 1.8, -6);
  const northWallRight = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 0.22), accentWallMat);
  northWallRight.position.set(4.6, 1.8, -6);
  const northSill = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.0, 0.22), accentWallMat);
  northSill.position.set(0, 0.5, -6);
  const northHeader = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.8, 0.22), accentWallMat);
  northHeader.position.set(0, 3.2, -6);

  const southWall = new THREE.Mesh(new THREE.BoxGeometry(13, 3.6, 0.22), wallMat);
  southWall.position.set(0, 1.8, 6);
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 12), wallMat);
  westWall.position.set(-6.5, 1.8, 0);
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 12), wallMat);
  eastWall.position.set(6.5, 1.8, 0);

  // Partition between bedroom & living/kitchen
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.55, 4.4), accentWallMat);
  divider.position.set(-2.1, 1.78, -3.7);
  group.add(
    northWallLeft,
    northWallRight,
    northSill,
    northHeader,
    southWall,
    westWall,
    eastWall,
    divider
  );

  // Architectural trim, chandelier + scenic curtained window
  buildRoomTrimAndChandelier(group, 13, 12, 3.55, trimMat, brassMat);
  const apt101WinTex = createWindowViewTexture('#0ea5e9');
  tex.disposables.push(apt101WinTex);
  buildScenicCurtainedWindow(
    group,
    0,
    1.9,
    -5.88,
    5.2,
    1.76,
    0x0f766e,
    woodMat,
    brassMat,
    apt101WinTex
  );

  // Warm Interior Lighting + Kitchen/Bedroom Ceiling Pendants
  const pointLight = new THREE.PointLight(0xfff1d6, 1.75, 18, 1.3);
  pointLight.position.set(0, 3.05, 0);
  group.add(pointLight);

  [
    [-4.3, 3.2, -3.5],
    [4.1, 3.2, -3.5],
  ].forEach(([lx, ly, lz]) => {
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.22, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 0.92,
      })
    );
    shade.position.set(lx, ly, lz);
    group.add(shade);
  });

  // Wardrobe, bathroom door, bookshelf, framed botanical art & permanent flowering plant
  buildWardrobeAndBathDoor(
    group,
    [-6.05, 0, -1.7],
    Math.PI / 2,
    [-3.4, 0, 5.84],
    woodMat,
    darkWoodMat,
    brassMat
  );
  buildBookshelf3D(group, -6.12, 0.35, Math.PI / 2, woodMat, darkWoodMat);
  buildFramedBotanicalArt(group, -6.34, 2.05, 2.6, Math.PI / 2, 0, darkWoodMat, tex);
  buildFramedBotanicalArt(group, 6.34, 2.05, -0.3, -Math.PI / 2, 1, darkWoodMat, tex);

  const bistroGroup = new THREE.Group();
  bistroGroup.position.set(0.1, 0, -4.65);
  const bistroTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 20), woodMat);
  bistroTop.position.y = 0.76;
  const bistroPed = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.26, 0.74, 14), darkWoodMat);
  bistroPed.position.y = 0.38;
  bistroGroup.add(bistroTop, bistroPed);
  [-0.78, 0.78].forEach((cx) => {
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.2, 0.06, 12),
      new THREE.MeshStandardMaterial({color: 0x0f766e, roughness: 0.75})
    );
    seat.position.set(cx, 0.46, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.44, 8), darkWoodMat);
    leg.position.set(cx, 0.22, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.36), woodMat);
    back.position.set(cx + Math.sign(cx) * 0.19, 0.68, 0);
    bistroGroup.add(seat, leg, back);
  });
  const centerpiece = buildRealisticIndoorPlant(0xf8fafc, 0xf59e0b, 0.45, tex);
  centerpiece.position.set(0, 0.78, 0);
  bistroGroup.add(centerpiece);
  group.add(bistroGroup);

  const cornerFicus = buildRealisticIndoorPlant(0xb45309, 0xf43f5e, 1.05, tex);
  cornerFicus.position.set(-1.6, 0, -5.2);
  group.add(cornerFicus);

  // 1. Front Entry Door (South Wall, local z = 5.84) -> interior_exit
  const doorGroup = new THREE.Group();
  doorGroup.position.set(0, 0, 5.84);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.48, 0.14), darkWoodMat);
  doorFrame.position.y = 1.24;
  const doorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 2.38, 0.1),
    new THREE.MeshStandardMaterial({color: 0x0f766e, roughness: 0.45})
  );
  doorSlab.position.y = 1.19;
  const doorHandle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), brassMat);
  doorHandle.position.set(0.48, 1.12, -0.08);
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.03, 0.72),
    new THREE.MeshStandardMaterial({color: 0x78553a, roughness: 0.95})
  );
  doormat.position.set(0, 0.015, -0.65);
  const exitHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.5, 1.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  exitHit.position.set(0, 1.25, -0.2);
  exitHit.userData = {kind: 'interior_exit', id: 'INT-EXIT', ringRadius: 1.0};
  doorGroup.add(doorFrame, doorSlab, doorHandle, doormat, exitHit);
  group.add(doorGroup);
  hitBoxes.push(exitHit);

  // 2. Bedroom Suite (NW corner local x:-4.3, z:-3.6) -> interior_bed
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-4.3, 0, -3.6);
  const bedRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.02, 2.9),
    new THREE.MeshStandardMaterial({color: 0xdfd8cc, roughness: 0.95})
  );
  bedRug.position.set(0, 0.012, 0.15);
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34, 2.5), darkWoodMat);
  bedBase.position.y = 0.22;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 0.14), darkWoodMat);
  headboard.position.set(0, 0.65, -1.2);
  const tuftedPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.78, 0.08),
    new THREE.MeshStandardMaterial({color: 0xd6d3d1, roughness: 0.88})
  );
  tuftedPad.position.set(0, 0.8, -1.11);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.26, 2.32),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.85})
  );
  mattress.position.y = 0.48;
  const duvet = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.2, 1.65),
    new THREE.MeshStandardMaterial({color: 0x0d9488, roughness: 0.85})
  );
  duvet.position.set(0, 0.54, 0.32);
  const throwBlanket = new THREE.Mesh(
    new THREE.BoxGeometry(2.02, 0.05, 0.55),
    new THREE.MeshStandardMaterial({color: 0xf59e0b, roughness: 0.9})
  );
  throwBlanket.position.set(0, 0.64, 0.82);
  const pillowL = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.15, 0.45),
    new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.8})
  );
  pillowL.position.set(-0.46, 0.66, -0.82);
  const pillowR = pillowL.clone();
  pillowR.position.x = 0.46;
  const nightStand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.5), woodMat);
  nightStand.position.set(1.4, 0.29, -0.95);
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.1, 0.16, 12),
    brassMat
  );
  lampBase.position.set(1.4, 0.66, -0.95);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.17, 0.2, 14),
    new THREE.MeshStandardMaterial({color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.72})
  );
  lampShade.position.set(1.4, 0.82, -0.95);
  const bedHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.3, 2.7),
    new THREE.MeshBasicMaterial({visible: false})
  );
  bedHit.position.y = 0.65;
  bedHit.userData = {kind: 'interior_bed', id: 'INT-BED', ringRadius: 1.4};
  bedGroup.add(
    bedRug,
    bedBase,
    headboard,
    tuftedPad,
    mattress,
    duvet,
    throwBlanket,
    pillowL,
    pillowR,
    nightStand,
    lampBase,
    lampShade,
    bedHit
  );
  group.add(bedGroup);
  hitBoxes.push(bedHit);

  // 3. Kitchen Suite (NE corner local x:4.2, z:-4.1) -> interior_kitchen
  const kitchenGroup = new THREE.Group();
  kitchenGroup.position.set(4.2, 0, -4.1);
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.9), woodMat);
  counterBase.position.set(-0.3, 0.45, -1.2);
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.48, 0.08, 0.98),
    new THREE.MeshStandardMaterial({color: 0xf1f5f9, roughness: 0.22})
  );
  counterTop.position.set(-0.3, 0.92, -1.2);
  const backsplash = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.85, 0.06),
    new THREE.MeshStandardMaterial({map: tex.kitchenTile, color: 0xe0f2fe, roughness: 0.28})
  );
  backsplash.position.set(-0.3, 1.38, -1.66);
  const sinkBasin = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.05, 0.5),
    new THREE.MeshStandardMaterial({color: 0x64748b, metalness: 0.85, roughness: 0.2})
  );
  sinkBasin.position.set(-1.1, 0.96, -1.18);
  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.28, 8), metalMat);
  faucetStem.position.set(-1.1, 1.1, -1.42);
  const faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), metalMat);
  faucetSpout.position.set(-1.1, 1.24, -1.35);
  const stoveTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.04, 0.72),
    new THREE.MeshStandardMaterial({color: 0x0f172a, roughness: 0.2})
  );
  stoveTop.position.set(0.6, 0.97, -1.2);
  const cookingPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.13, 0.14, 14),
    metalMat
  );
  cookingPot.position.set(0.4, 1.06, -1.12);
  const kettle = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 12, 10),
    new THREE.MeshStandardMaterial({color: 0xdc2626, roughness: 0.3})
  );
  kettle.position.set(0.78, 1.06, -1.28);
  const rangeHood = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.28, 0.68), metalMat);
  rangeHood.position.set(0.6, 2.22, -1.25);
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 0.92), metalMat);
  fridge.position.set(1.78, 1.08, -1.2);
  const fridgeSeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.03, 0.94),
    new THREE.MeshStandardMaterial({color: 0x334155})
  );
  fridgeSeam.position.set(1.78, 1.42, -1.2);
  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 0.48), darkWoodMat);
  upperCab.position.set(-0.95, 2.25, -1.4);
  const island = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 0.95), woodMat);
  island.position.set(-0.1, 0.45, 0.85);
  const islandTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.08, 1.05),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.22})
  );
  islandTop.position.set(-0.1, 0.92, 0.85);
  [-0.58, 0.38].forEach((sx) => {
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12), darkWoodMat);
    stoolTop.position.set(sx, 0.62, 1.56);
    const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.08, 0.6, 8), metalMat);
    stoolLeg.position.set(sx, 0.3, 1.56);
    kitchenGroup.add(stoolTop, stoolLeg);
  });
  const kitchenHit = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.8, 2.6),
    new THREE.MeshBasicMaterial({visible: false})
  );
  kitchenHit.position.set(0.2, 0.95, -0.3);
  kitchenHit.userData = {kind: 'interior_kitchen', id: 'INT-KITCHEN', ringRadius: 1.5};
  kitchenGroup.add(
    counterBase,
    counterTop,
    backsplash,
    sinkBasin,
    faucetStem,
    faucetSpout,
    stoveTop,
    cookingPot,
    kettle,
    rangeHood,
    fridge,
    fridgeSeam,
    upperCab,
    island,
    islandTop,
    kitchenHit
  );
  group.add(kitchenGroup);
  hitBoxes.push(kitchenHit);

  // 4. Study Desk (SW corner local x:-4.5, z:2.6) -> interior_desk
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-4.5, 0, 2.6);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 2.15), woodMat);
  deskTop.position.y = 0.78;
  const deskLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.76, 0.1), darkWoodMat);
  deskLeg1.position.set(0, 0.38, -0.95);
  const deskLeg2 = deskLeg1.clone();
  deskLeg2.position.z = 0.95;
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.5), metalMat);
  laptopBase.position.set(-0.08, 0.83, 0);
  const laptopScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.3, 0.48),
    new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.55})
  );
  laptopScreen.position.set(-0.26, 0.98, 0);
  const deskLampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.38, 8), brassMat);
  deskLampArm.position.set(-0.28, 1.0, 0.78);
  const deskLampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.14, 10),
    new THREE.MeshStandardMaterial({color: 0x0f766e, emissive: 0xfef08a, emissiveIntensity: 0.45})
  );
  deskLampShade.position.set(-0.18, 1.18, 0.78);
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.04, 0.1, 10),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.3})
  );
  mug.position.set(0.16, 0.87, -0.52);
  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.08, 0.55),
    new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.6})
  );
  chairSeat.position.set(0.85, 0.46, 0);
  const chairPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.18, 0.42, 8), metalMat);
  chairPost.position.set(0.85, 0.22, 0);
  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.65, 0.52),
    new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.6})
  );
  chairBack.position.set(1.1, 0.78, 0);
  const deskHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.5, 2.3),
    new THREE.MeshBasicMaterial({visible: false})
  );
  deskHit.position.y = 0.75;
  deskHit.userData = {kind: 'interior_desk', id: 'INT-DESK', ringRadius: 1.3};
  deskGroup.add(
    deskTop,
    deskLeg1,
    deskLeg2,
    laptopBase,
    laptopScreen,
    deskLampArm,
    deskLampShade,
    mug,
    chairSeat,
    chairPost,
    chairBack,
    deskHit
  );
  group.add(deskGroup);
  hitBoxes.push(deskHit);

  // 5. Dynamic Upgradeable 3D Furniture Groups (bought in Almacén Hogar!)
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(0.4, 0, 1.6);
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.02, 2.8),
    new THREE.MeshStandardMaterial({color: 0xe7e5e4, roughness: 0.95})
  );
  rug.position.y = 0.015;
  const sofaSeat = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.42, 0.95),
    new THREE.MeshStandardMaterial({color: 0x0f766e, roughness: 0.8})
  );
  sofaSeat.position.set(0, 0.24, 0.7);
  const sofaBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.55, 0.24),
    new THREE.MeshStandardMaterial({color: 0x115e59, roughness: 0.8})
  );
  sofaBack.position.set(0, 0.65, 1.05);
  [-1.22, 1.22].forEach((ax) => {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.58, 0.96),
      new THREE.MeshStandardMaterial({color: 0x115e59, roughness: 0.78})
    );
    arm.position.set(ax, 0.34, 0.7);
    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.32, 0.14),
      new THREE.MeshStandardMaterial({color: 0xf59e0b, roughness: 0.85})
    );
    cushion.position.set(ax * 0.72, 0.58, 0.82);
    cushion.rotation.x = -0.2;
    sofaGroup.add(arm, cushion);
  });
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.72), woodMat);
  coffeeTable.position.set(0, 0.36, -0.4);
  [-0.54, 0.54].forEach((lx) => {
    const ctLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.58), darkWoodMat);
    ctLeg.position.set(lx, 0.17, -0.4);
    sofaGroup.add(ctLeg);
  });
  sofaGroup.add(rug, sofaSeat, sofaBack, coffeeTable);
  sofaGroup.visible = false;
  group.add(sofaGroup);

  const tvGroup = new THREE.Group();
  tvGroup.position.set(5.9, 0, 1.9);
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 2.2), darkWoodMat);
  tvConsole.position.y = 0.28;
  const tvPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.05, 1.85),
    new THREE.MeshStandardMaterial({color: 0x020617, emissive: 0x1e3a8a, emissiveIntensity: 0.5})
  );
  tvPanel.position.set(0.28, 1.45, 0);
  const soundbar = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.1, 1.15),
    new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.4})
  );
  soundbar.position.set(0.1, 0.62, 0);
  tvGroup.add(tvConsole, tvPanel, soundbar);
  tvGroup.visible = false;
  group.add(tvGroup);

  const espressoGroup = new THREE.Group();
  espressoGroup.position.set(3.25, 0.96, -5.25);
  const esBody = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.32), metalMat);
  esBody.position.y = 0.21;
  const esHopper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.05, 0.14, 12),
    new THREE.MeshStandardMaterial({color: 0x451a03, roughness: 0.4})
  );
  esHopper.position.set(0.06, 0.48, -0.02);
  const esCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.04, 0.09, 10),
    new THREE.MeshStandardMaterial({color: 0xffffff})
  );
  esCup.position.set(-0.08, 0.08, 0.14);
  espressoGroup.add(esBody, esHopper, esCup);
  espressoGroup.visible = false;
  group.add(espressoGroup);

  const dualMonitorGroup = new THREE.Group();
  dualMonitorGroup.position.set(-4.85, 0.82, 2.6);
  [-0.42, 0.42].forEach((mz) => {
    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.42, 0.68),
      new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x10b981, emissiveIntensity: 0.45})
    );
    mon.position.set(0, 0.34, mz);
    const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.24, 8), metalMat);
    monStand.position.set(-0.02, 0.12, mz);
    dualMonitorGroup.add(mon, monStand);
  });
  dualMonitorGroup.visible = false;
  group.add(dualMonitorGroup);

  const plantsGroup = new THREE.Group();
  [
    [1.8, -5.2, 0xd97706, 0xfbbf24, 0.95],
    [5.6, 5.0, 0xb45309, 0xe11d48, 1.05],
    [-5.6, 5.0, 0x0f766e, 0xa855f7, 0.9],
  ].forEach(([px, pz, potCol, flCol, sc]) => {
    const p = buildRealisticIndoorPlant(potCol, flCol, sc, tex);
    p.position.set(px, 0, pz);
    plantsGroup.add(p);
  });
  plantsGroup.visible = false;
  group.add(plantsGroup);

  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(2.4, 1.35, 5.8);
  const batBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.3, 0.18),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.25})
  );
  const batLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.85, 0.2),
    new THREE.MeshStandardMaterial({color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.2})
  );
  batteryGroup.add(batBox, batLed);
  batteryGroup.visible = false;
  group.add(batteryGroup);

  const updateUpgrades = (ownedIds: string[]) => {
    sofaGroup.visible = ownedIds.includes('home_sofa');
    tvGroup.visible = ownedIds.includes('home_tv');
    espressoGroup.visible = ownedIds.includes('home_espresso');
    dualMonitorGroup.visible = ownedIds.includes('home_desk');
    plantsGroup.visible = ownedIds.includes('home_plants');
    batteryGroup.visible = ownedIds.includes('home_battery');
  };

  const update = (time: number) => {
    pointLight.intensity = 1.7 + Math.sin(time * 2.5) * 0.04;
  };

  return {group, hitBoxes, pointLight, updateUpgrades, update};
}

export interface SimpleInteriorHandle {
  group: THREE.Group;
  hitBoxes: THREE.Mesh[];
  update: (time: number) => void;
}

export function createReceptionLobbyInterior(
  tex: RealisticTexturePack
): SimpleInteriorHandle {
  const group = new THREE.Group();
  group.position.copy(LOBBY_CENTER);
  const hitBoxes: THREE.Mesh[] = [];

  const floorMat = new THREE.MeshStandardMaterial({
    map: tex.kitchenTile,
    color: 0xf4efe6,
    roughness: 0.3,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.stuccoWall,
    color: 0xf5f2eb,
    roughness: 0.84,
  });
  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.65});
  const darkWoodMat = new THREE.MeshStandardMaterial({color: 0x3b2618, roughness: 0.62});
  const trimMat = new THREE.MeshStandardMaterial({color: 0xfaf7f2, roughness: 0.58});
  const brassMat = new THREE.MeshStandardMaterial({color: 0xf59e0b, metalness: 0.82, roughness: 0.22});
  const metalMat = new THREE.MeshStandardMaterial({color: 0x94a3b8, metalness: 0.72, roughness: 0.25});

  // 16m x 14m Lobby & Corridor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 14),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.9})
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.75;
  group.add(floor, ceiling);

  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.02, 11.4),
    new THREE.MeshStandardMaterial({color: 0x0f766e, roughness: 0.92})
  );
  runner.position.set(0, 0.012, 0.2);
  group.add(runner);

  // Walls
  const nWall = new THREE.Mesh(new THREE.BoxGeometry(16, 3.8, 0.22), wallMat);
  nWall.position.set(0, 1.9, -7);
  const sWall = new THREE.Mesh(new THREE.BoxGeometry(16, 3.8, 0.22), wallMat);
  sWall.position.set(0, 1.9, 7);
  const wWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.8, 14), wallMat);
  wWall.position.set(-8, 1.9, 0);
  const eWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.8, 14), wallMat);
  eWall.position.set(8, 1.9, 0);
  group.add(nWall, sWall, wWall, eWall);

  buildRoomTrimAndChandelier(group, 16, 14, 3.75, trimMat, brassMat);

  // Warm recessed lobby lights
  const light = new THREE.PointLight(0xfff4de, 1.85, 22, 1.2);
  light.position.set(0, 3.3, 0);
  group.add(light);
  [
    [-3.2, -2.5],
    [3.2, -2.5],
    [-3.2, 2.5],
    [3.2, 2.5],
  ].forEach(([lx, lz]) => {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.14, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 0.95,
      })
    );
    lamp.position.set(lx, 3.65, lz);
    group.add(lamp);
  });

  // Reception Desk (NW zone where Clara Medina stands at world (-2.8, 0, 170.2))
  const deskBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.02, 1.05), darkWoodMat);
  deskBase.position.set(-2.8, 0.51, -3.2);
  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 0.08, 1.22),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.2})
  );
  deskTop.position.set(-2.8, 1.06, -3.2);
  const mon = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.4, 0.05),
    new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x14b8a6, emissiveIntensity: 0.45})
  );
  mon.position.set(-3.3, 1.32, -3.35);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), brassMat);
  bell.position.set(-1.9, 1.14, -2.85);
  const recepSignTex = createShopSignTexture(
    'RECEPCIÓN · LOS CEDROS',
    'Atención: Clara Medina · Aptos 101-202',
    '#0369a1'
  );
  tex.disposables.push(recepSignTex);
  const recepSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.72),
    new THREE.MeshBasicMaterial({map: recepSignTex})
  );
  recepSign.position.set(-2.8, 2.65, -6.85);
  // Resident mail cubbies behind reception desk
  const mailRack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 0.3), darkWoodMat);
  mailRack.position.set(-2.8, 1.32, -6.72);
  group.add(deskBase, deskTop, mon, bell, recepSign, mailRack);

  // Directory Board on North Wall
  const dirTex = createDirectoryBoardTexture();
  tex.disposables.push(dirTex);
  const dirFrame = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.0, 0.08), darkWoodMat);
  dirFrame.position.set(1.4, 2.1, -6.86);
  const dirFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 1.85),
    new THREE.MeshBasicMaterial({map: dirTex})
  );
  dirFace.position.set(1.4, 2.1, -6.81);
  group.add(dirFrame, dirFace);

  // Elevator Double Doors on North-East Wall
  const elevFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.7, 0.14), darkWoodMat);
  elevFrame.position.set(5.2, 1.35, -6.86);
  const elevDoor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.5, 0.16), metalMat);
  elevDoor.position.set(5.2, 1.25, -6.84);
  const elevGap = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 2.5, 0.18),
    new THREE.MeshBasicMaterial({color: 0x0f172a})
  );
  elevGap.position.set(5.2, 1.25, -6.82);
  group.add(elevFrame, elevDoor, elevGap);

  // Waiting Lounge Sofa + Table + Framed Art + Realistic Flowering Potted Plants
  const sofaSeat = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.45, 0.92),
    new THREE.MeshStandardMaterial({color: 0x0369a1, roughness: 0.8})
  );
  sofaSeat.position.set(3.4, 0.24, 1.8);
  const sofaBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.55, 0.22),
    new THREE.MeshStandardMaterial({color: 0x075985, roughness: 0.8})
  );
  sofaBack.position.set(3.4, 0.65, 2.18);
  const lTable = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.72), woodMat);
  lTable.position.set(3.4, 0.4, 0.65);
  group.add(sofaSeat, sofaBack, lTable);

  buildFramedBotanicalArt(group, -5.8, 2.1, 6.84, Math.PI, 3, darkWoodMat, tex);
  buildFramedBotanicalArt(group, 5.8, 2.1, 6.84, Math.PI, 0, darkWoodMat, tex);

  [
    [-5.8, 5.4, 0xb45309, 0xf8fafc, 1.15],
    [5.8, 5.4, 0x0f766e, 0xf43f5e, 1.1],
    [3.5, -5.8, 0xd97706, 0xfbbf24, 1.05],
  ].forEach(([px, pz, potCol, flCol, sc]) => {
    const p = buildRealisticIndoorPlant(potCol, flCol, sc, tex);
    p.position.set(px, 0, pz);
    group.add(p);
  });

  // Main Glass Street Exit Door (South Wall, local z = 6.84)
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.6, 0.14), darkWoodMat);
  exitFrame.position.set(0, 1.3, 6.84);
  const exitGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.35, 0.16),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0xe0f2fe,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.55,
    })
  );
  exitGlass.position.set(0, 1.25, 6.84);
  const exitHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.6, 1.4),
    new THREE.MeshBasicMaterial({visible: false})
  );
  exitHit.position.set(0, 1.3, 6.4);
  exitHit.userData = {kind: 'lobby_exit', id: 'LOBBY-EXIT', ringRadius: 1.0};
  group.add(exitFrame, exitGlass, exitHit);
  hitBoxes.push(exitHit);

  // 4 Numbered Apartment Doors with Brass Handles & Number Plaques (101, 102, 201, 202)
  const aptDoorSpecs: {
    aptId: '101' | '102' | '201' | '202';
    label: string;
    resident: string;
    x: number;
    z: number;
    side: 'east' | 'west';
    doorColor: number;
  }[] = [
    {
      aptId: '101',
      label: 'Apto 101 · Tu Suite Residencial',
      resident: 'Tu Suite',
      x: 7.82,
      z: -2.4,
      side: 'east',
      doorColor: 0x0f766e,
    },
    {
      aptId: '102',
      label: 'Apto 102 · Elena Morales',
      resident: 'Elena Morales',
      x: 7.82,
      z: 2.6,
      side: 'east',
      doorColor: 0x9f1239,
    },
    {
      aptId: '201',
      label: 'Apto 201 · Diego Salazar',
      resident: 'Diego Salazar',
      x: -7.82,
      z: -2.4,
      side: 'west',
      doorColor: 0x1d4ed8,
    },
    {
      aptId: '202',
      label: 'Apto 202 · Natalia Rojas',
      resident: 'Natalia Rojas',
      x: -7.82,
      z: 2.6,
      side: 'west',
      doorColor: 0x047857,
    },
  ];

  aptDoorSpecs.forEach((spec) => {
    const dg = new THREE.Group();
    dg.position.set(spec.x, 0, spec.z);
    dg.rotation.y = spec.side === 'east' ? -Math.PI / 2 : Math.PI / 2;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 2.52, 0.14), darkWoodMat);
    frame.position.y = 1.26;
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 2.36, 0.16),
      new THREE.MeshStandardMaterial({color: spec.doorColor, roughness: 0.45})
    );
    slab.position.y = 1.18;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), brassMat);
    knob.position.set(0.46, 1.12, 0.1);

    const plaqueTex = createDoorPlaqueTexture(spec.aptId, spec.resident);
    tex.disposables.push(plaqueTex);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.29),
      new THREE.MeshBasicMaterial({map: plaqueTex})
    );
    plaque.position.set(0, 1.78, 0.1);

    const doormat = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.03, 0.65),
      new THREE.MeshStandardMaterial({color: 0x78553a, roughness: 0.94})
    );
    doormat.position.set(0, 0.015, 0.55);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 2.5, 1.4),
      new THREE.MeshBasicMaterial({visible: false})
    );
    hit.position.set(0, 1.25, 0.35);
    hit.userData = {
      kind: 'apt_door',
      aptId: spec.aptId,
      label: spec.label,
      ringRadius: 1.0,
    };

    dg.add(frame, slab, knob, plaque, doormat, hit);
    group.add(dg);
    hitBoxes.push(hit);
  });

  const update = (time: number) => {
    light.intensity = 1.8 + Math.sin(time * 2.2) * 0.04;
  };

  return {group, hitBoxes, update};
}

export function createNeighborApartmentInterior(
  aptId: '102' | '201' | '202',
  center: THREE.Vector3,
  residentName: string,
  accentHex: number,
  tex: RealisticTexturePack
): SimpleInteriorHandle {
  const group = new THREE.Group();
  group.position.copy(center);
  const hitBoxes: THREE.Mesh[] = [];

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 10),
    new THREE.MeshStandardMaterial({map: tex.hardwoodFloor, roughness: 0.58})
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 10),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.9})
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.45;
  group.add(floor, ceiling);

  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.stuccoWall,
    color: 0xf5f2eb,
    roughness: 0.85,
  });
  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.68});
  const darkWoodMat = new THREE.MeshStandardMaterial({color: 0x3f2a1d, roughness: 0.62});
  const trimMat = new THREE.MeshStandardMaterial({color: 0xfaf7f2, roughness: 0.6});
  const accentMat = new THREE.MeshStandardMaterial({color: accentHex, roughness: 0.72});
  const brassMat = new THREE.MeshStandardMaterial({color: 0xf59e0b, metalness: 0.8, roughness: 0.25});
  const metalMat = new THREE.MeshStandardMaterial({color: 0x94a3b8, metalness: 0.78, roughness: 0.24});

  const nWall = new THREE.Mesh(new THREE.BoxGeometry(11, 3.5, 0.2), wallMat);
  nWall.position.set(0, 1.75, -5);
  const sWall = new THREE.Mesh(new THREE.BoxGeometry(11, 3.5, 0.2), wallMat);
  sWall.position.set(0, 1.75, 5);
  const wWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 10), wallMat);
  wWall.position.set(-5.5, 1.75, 0);
  const eWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 10), wallMat);
  eWall.position.set(5.5, 1.75, 0);
  group.add(nWall, sWall, wWall, eWall);

  // Architectural trim, chandelier + scenic curtained window
  buildRoomTrimAndChandelier(group, 11, 10, 3.45, trimMat, brassMat);
  const nWinTex = createWindowViewTexture(
    aptId === '102' ? '#f43f5e' : aptId === '201' ? '#38bdf8' : '#10b981'
  );
  tex.disposables.push(nWinTex);
  buildScenicCurtainedWindow(
    group,
    -0.2,
    1.85,
    -4.88,
    3.8,
    1.65,
    accentHex,
    woodMat,
    brassMat,
    nWinTex
  );

  const light = new THREE.PointLight(0xfff1d6, 1.7, 16, 1.22);
  light.position.set(0, 2.95, 0);
  group.add(light);

  // Wardrobe, bathroom door, bookshelf & framed botanical artwork
  buildWardrobeAndBathDoor(
    group,
    [-5.05, 0, -1.1],
    Math.PI / 2,
    [-3.1, 0, 4.86],
    woodMat,
    darkWoodMat,
    brassMat
  );
  buildBookshelf3D(group, -5.1, 1.4, Math.PI / 2, woodMat, darkWoodMat);
  buildFramedBotanicalArt(
    group,
    5.36,
    2.02,
    -0.15,
    -Math.PI / 2,
    aptId === '102' ? 1 : aptId === '201' ? 2 : 3,
    darkWoodMat,
    tex
  );
  buildFramedBotanicalArt(
    group,
    -5.36,
    2.02,
    3.1,
    Math.PI / 2,
    aptId === '202' ? 0 : 3,
    darkWoodMat,
    tex
  );

  // Rug, Detailed Bed + Nightstand & Lamp (NW corner)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.02, 2.6),
    new THREE.MeshStandardMaterial({color: 0xe7e5e4, roughness: 0.95})
  );
  rug.position.set(2.0, 0.015, 0.65);
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 2.3), darkWoodMat);
  bedBase.position.set(-3.6, 0.17, -3.2);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.08, 0.12), darkWoodMat);
  headboard.position.set(-3.6, 0.56, -4.3);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.24, 2.1),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.85})
  );
  mattress.position.set(-3.6, 0.42, -3.2);
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 1.4), accentMat);
  duvet.position.set(-3.6, 0.48, -2.9);
  const pillowL = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.14, 0.38),
    new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.82})
  );
  pillowL.position.set(-4.0, 0.6, -3.95);
  const pillowR = pillowL.clone();
  pillowR.position.x = -3.2;
  const nStand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.45), woodMat);
  nStand.position.set(-2.35, 0.26, -4.0);
  const nLamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 0.22, 12),
    new THREE.MeshStandardMaterial({color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.72})
  );
  nLamp.position.set(-2.35, 0.66, -4.0);

  // Detailed Sofa + Cushions + Coffee Table
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.44, 0.9), accentMat);
  sofa.position.set(2.1, 0.23, 1.35);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.56, 0.22), darkWoodMat);
  sofaBack.position.set(2.1, 0.62, 1.72);
  [-1.08, 1.08].forEach((ax) => {
    const sArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.92), accentMat);
    sArm.position.set(2.1 + ax, 0.34, 1.35);
    group.add(sArm);
  });
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.68), woodMat);
  coffeeTable.position.set(2.1, 0.36, 0.22);
  const ctLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.55), darkWoodMat);
  ctLeg1.position.set(1.58, 0.17, 0.22);
  const ctLeg2 = ctLeg1.clone();
  ctLeg2.position.x = 2.62;
  group.add(
    rug,
    bedBase,
    headboard,
    mattress,
    duvet,
    pillowL,
    pillowR,
    nStand,
    nLamp,
    sofa,
    sofaBack,
    coffeeTable,
    ctLeg1,
    ctLeg2
  );

  // Two realistic potted indoor plants in every neighbor apartment
  const cornerPlantA = buildRealisticIndoorPlant(0xb45309, accentHex, 0.95, tex);
  cornerPlantA.position.set(-4.65, 0, 4.1);
  const cornerPlantB = buildRealisticIndoorPlant(0xf5f0e6, 0xfbbf24, 0.85, tex);
  cornerPlantB.position.set(4.55, 0, 4.1);
  group.add(cornerPlantA, cornerPlantB);

  // Apartment-specific 3D furnishings & interactive bench
  if (aptId === '102') {
    // Elena Morales: Gourmet Kitchen Counter + 4-Seat Dining Set + Fresh Harvest Bowls
    const kBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 0.78), woodMat);
    kBase.position.set(3.4, 0.45, -4.4);
    const kTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.86, 0.08, 0.84),
      new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.2})
    );
    kTop.position.set(3.4, 0.92, -4.4);
    const kSink = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.45), metalMat);
    kSink.position.set(2.6, 0.96, -4.4);
    const kCopperPot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.13, 0.15, 14),
      new THREE.MeshStandardMaterial({color: 0xc2410c, metalness: 0.75, roughness: 0.28})
    );
    kCopperPot.position.set(3.9, 1.03, -4.35);
    const herb1 = buildRealisticIndoorPlant(0xd97706, 0xfef08a, 0.45, tex);
    herb1.position.set(4.5, 0.96, -4.45);
    group.add(kBase, kTop, kSink, kCopperPot, herb1);

    const table = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 1.2), woodMat);
    table.position.set(3.15, 0.78, -2.05);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.76, 0.72), darkWoodMat);
    leg.position.set(3.15, 0.38, -2.05);
    [
      [2.5, -1.3],
      [3.8, -1.3],
      [2.5, -2.8],
      [3.8, -2.8],
    ].forEach(([cx, cz]) => {
      const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.46), accentMat);
      cSeat.position.set(cx, 0.46, cz);
      const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.44, 8), darkWoodMat);
      cLeg.position.set(cx, 0.22, cz);
      group.add(cSeat, cLeg);
    });
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.16, 0.16, 14),
      new THREE.MeshStandardMaterial({color: 0xfef3c7, roughness: 0.3})
    );
    bowl.position.set(3.15, 0.9, -2.05);
    const tomato = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshStandardMaterial({color: 0xef4444, roughness: 0.35})
    );
    tomato.position.set(3.08, 0.98, -2.02);
    const cookbook = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 0.24),
      new THREE.MeshStandardMaterial({color: 0xbe123c, roughness: 0.6})
    );
    cookbook.position.set(3.75, 0.84, -2.0);
    const elenaHit = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.4, 1.6),
      new THREE.MeshBasicMaterial({visible: false})
    );
    elenaHit.position.set(3.15, 0.85, -2.05);
    elenaHit.userData = {
      kind: 'neighbor_interact',
      aptId: '102',
      title: 'Mesa Gastronómica de Elena',
      subtitle: 'Ensalada orgánica fresca (+30% energía · +6 amistad)',
      actionLabel: 'Degustar receta casera de Elena',
      ringRadius: 1.4,
    };
    group.add(table, leg, bowl, tomato, cookbook, elenaHit);
    hitBoxes.push(elenaHit);
  } else if (aptId === '201') {
    // Diego Salazar: L-Shaped Micro:bit Electronics Lab, Dual Monitors, Rover & 3D Printer
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.08, 1.15), woodMat);
    bench.position.set(3.15, 0.78, -3.55);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.76, 0.78), darkWoodMat);
    leg.position.set(3.15, 0.38, -3.55);
    const pegboard = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.95, 0.05),
      new THREE.MeshStandardMaterial({color: 0x334155, roughness: 0.7})
    );
    pegboard.position.set(3.15, 1.55, -4.1);
    const mon1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.48, 0.05),
      new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.65})
    );
    mon1.position.set(2.55, 1.18, -3.85);
    const mon2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.48, 0.05),
      new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x10b981, emissiveIntensity: 0.65})
    );
    mon2.position.set(3.48, 1.18, -3.85);
    // 3D Micro:bit v2 prototype board on stand
    const microBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.22, 0.03),
      new THREE.MeshStandardMaterial({color: 0x0f172a, roughness: 0.4})
    );
    microBoard.position.set(2.45, 0.93, -3.25);
    microBoard.rotation.x = -0.35;
    const ledDot = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.11, 0.035),
      new THREE.MeshStandardMaterial({color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4})
    );
    ledDot.position.copy(microBoard.position);
    ledDot.rotation.copy(microBoard.rotation);
    // Mini 4-wheel rover prototype
    const roverBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.1, 0.42),
      new THREE.MeshStandardMaterial({color: 0x1d4ed8, roughness: 0.4})
    );
    roverBody.position.set(3.25, 0.89, -3.25);
    // 3D printer cabinet & UPS tower
    const printerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.65, 0.5),
      new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.45})
    );
    printerFrame.position.set(4.18, 1.14, -3.55);
    const spool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.07, 14),
      new THREE.MeshStandardMaterial({color: 0xf97316, roughness: 0.4})
    );
    spool.rotation.z = Math.PI / 2;
    spool.position.set(4.18, 1.54, -3.55);
    const serverTower = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 1.35, 0.65),
      new THREE.MeshStandardMaterial({color: 0x0f172a, roughness: 0.35})
    );
    serverTower.position.set(4.85, 0.68, -2.1);
    const diegoHit = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 1.6, 1.5),
      new THREE.MeshBasicMaterial({visible: false})
    );
    diegoHit.position.set(3.15, 0.9, -3.45);
    diegoHit.userData = {
      kind: 'neighbor_interact',
      aptId: '201',
      title: 'Laboratorio Micro:bit de Diego',
      subtitle: 'Calibra el prototipo (+1 Sonda P0 · +6 amistad)',
      actionLabel: 'Probar telemetría y recibir Sonda P0',
      ringRadius: 1.5,
    };
    group.add(
      bench,
      leg,
      pegboard,
      mon1,
      mon2,
      microBoard,
      ledDot,
      roverBody,
      printerFrame,
      spool,
      serverTower,
      diegoHit
    );
    hitBoxes.push(diegoHit);
  } else {
    // Natalia Rojas: Stepped Botanical Conservatory, 6+ Realistic Flowering Plants, Hanging Baskets & Drafting Desk
    const rackFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.75, 0.85), woodMat);
    rackFrameL.position.set(2.15, 0.88, -3.7);
    const rackFrameR = rackFrameL.clone();
    rackFrameR.position.x = 4.65;
    group.add(rackFrameL, rackFrameR);
    [0.24, 0.88, 1.52].forEach((sy) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.06, 0.78), woodMat);
      shelf.position.set(3.4, sy, -3.7);
      group.add(shelf);
    });
    const nataliaPlants: [number, number, number, number, number, number][] = [
      [2.55, 0.27, -3.7, 0xb45309, 0xf43f5e, 0.72],
      [3.4, 0.27, -3.7, 0x0f766e, 0xfbbf24, 0.74],
      [4.25, 0.27, -3.7, 0xd97706, 0xa855f7, 0.72],
      [2.7, 0.91, -3.7, 0xf5f0e6, 0x38bdf8, 0.68],
      [3.5, 0.91, -3.7, 0xb45309, 0xfb7185, 0.7],
      [4.2, 0.91, -3.7, 0x047857, 0xfef08a, 0.68],
      [3.0, 1.55, -3.7, 0xd97706, 0xc084fc, 0.6],
      [3.85, 1.55, -3.7, 0xf5f0e6, 0xf43f5e, 0.62],
    ];
    nataliaPlants.forEach(([px, py, pz, potC, flC, sc]) => {
      const p = buildRealisticIndoorPlant(potC, flC, sc, tex);
      p.position.set(px, py, pz);
      group.add(p);
    });
    // Hanging macramé baskets
    [
      [2.6, -2.0, 0xf43f5e],
      [4.1, -1.6, 0xfbbf24],
    ].forEach(([hx, hz, flC]) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.15, 6), woodMat);
      cord.position.set(hx, 2.86, hz);
      const hangPot = buildRealisticIndoorPlant(0xd6d3d1, flC, 0.62, tex);
      hangPot.position.set(hx, 1.95, hz);
      group.add(cord, hangPot);
    });
    // Tilted botanical drafting desk + rolled blueprint + brass watering can
    const dDesk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.95), woodMat);
    dDesk.position.set(4.1, 0.78, -2.0);
    dDesk.rotation.z = 0.08;
    const dLeg = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.74, 0.65), darkWoodMat);
    dLeg.position.set(4.1, 0.37, -2.0);
    const blueprint = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.68, 12),
      new THREE.MeshStandardMaterial({color: 0xe0f2fe, roughness: 0.5})
    );
    blueprint.rotation.x = Math.PI / 2;
    blueprint.position.set(3.8, 0.87, -2.0);
    const nataliaHit = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.9, 1.6),
      new THREE.MeshBasicMaterial({visible: false})
    );
    nataliaHit.position.set(3.4, 0.95, -3.55);
    nataliaHit.userData = {
      kind: 'neighbor_interact',
      aptId: '202',
      title: 'Invernadero de Natalia',
      subtitle: 'Esquejes florecidos listos (+2 Plántulas · +6 amistad)',
      actionLabel: 'Recibir plántulas florales de Natalia',
      ringRadius: 1.6,
    };
    group.add(dDesk, dLeg, blueprint, nataliaHit);
    hitBoxes.push(nataliaHit);
  }

  // Exit Door back to Reception Corridor (South Wall, local z = 4.86)
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.46, 0.12), darkWoodMat);
  exitFrame.position.set(0, 1.23, 4.86);
  const exitSlab = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 2.34, 0.1),
    accentMat
  );
  exitSlab.position.set(0, 1.17, 4.86);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), brassMat);
  knob.position.set(0.46, 1.12, 4.78);
  const plaqueTex = createDoorPlaqueTexture(aptId, residentName);
  tex.disposables.push(plaqueTex);
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.28),
    new THREE.MeshBasicMaterial({map: plaqueTex})
  );
  plaque.rotation.y = Math.PI;
  plaque.position.set(0, 1.75, 4.8);
  const exitHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.5, 1.3),
    new THREE.MeshBasicMaterial({visible: false})
  );
  exitHit.position.set(0, 1.25, 4.55);
  exitHit.userData = {kind: 'neighbor_exit', aptId, ringRadius: 1.0};
  group.add(exitFrame, exitSlab, knob, plaque, exitHit);
  hitBoxes.push(exitHit);

  const update = (time: number) => {
    light.intensity = 1.68 + Math.sin(time * 2.4 + center.x) * 0.04;
  };

  return {group, hitBoxes, update};
}

export function createStoreInterior(
  kind: StoreKind,
  center: THREE.Vector3,
  title: string,
  subtitle: string,
  accentHexStr: string,
  accentColor: number,
  tex: RealisticTexturePack
): SimpleInteriorHandle {
  const group = new THREE.Group();
  group.position.copy(center);
  const hitBoxes: THREE.Mesh[] = [];

  const isHardwood =
    kind === 'cafe' ||
    kind === 'mall' ||
    kind === 'realestate' ||
    kind === 'bakery' ||
    kind === 'library' ||
    kind === 'restaurant';
  const isFashion = kind === 'fashion';
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 12),
    new THREE.MeshStandardMaterial({
      map: isFashion ? tex.fashionMarble : isHardwood ? tex.hardwoodFloor : tex.kitchenTile,
      roughness: isFashion ? 0.22 : isHardwood ? 0.58 : 0.32,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 12),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.9})
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 3.7;
  group.add(floor, ceiling);

  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.stuccoWall,
    color: 0xf4f1ea,
    roughness: 0.84,
  });
  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.72});
  const darkWoodMat = new THREE.MeshStandardMaterial({color: 0x332216, roughness: 0.65});
  const metalMat = new THREE.MeshStandardMaterial({color: 0x94a3b8, metalness: 0.72, roughness: 0.25});
  const accentMat = new THREE.MeshStandardMaterial({color: accentColor, roughness: 0.6});

  const nWall = new THREE.Mesh(new THREE.BoxGeometry(14, 3.75, 0.22), wallMat);
  nWall.position.set(0, 1.88, -6);
  const sWall = new THREE.Mesh(new THREE.BoxGeometry(14, 3.75, 0.22), wallMat);
  sWall.position.set(0, 1.88, 6);
  const wWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.75, 12), wallMat);
  wWall.position.set(-7, 1.88, 0);
  const eWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.75, 12), wallMat);
  eWall.position.set(7, 1.88, 0);
  group.add(nWall, sWall, wWall, eWall);

  // Overhead Illuminated Store Banner on North Wall
  const signTex = createShopSignTexture(title, subtitle, accentHexStr);
  tex.disposables.push(signTex);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.35),
    new THREE.MeshBasicMaterial({map: signTex})
  );
  signMesh.position.set(0, 2.75, -5.85);
  const trimBar = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.16, 0.18), accentMat);
  trimBar.position.set(0, 1.92, -5.85);
  group.add(signMesh, trimBar);

  const light = new THREE.PointLight(0xfff5e0, 1.85, 20, 1.2);
  light.position.set(0, 3.3, 0);
  group.add(light);

  // Checkout Counter & Cash Register (at local z = -1.35 -> NPC stands behind at local z = -2.2)
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 0.92), darkWoodMat);
  counterBase.position.set(0, 0.5, -1.35);
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.95, 0.08, 1.06),
    new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.22})
  );
  counterTop.position.set(0, 1.04, -1.35);
  const posScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.38, 0.06),
    new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: accentColor, emissiveIntensity: 0.55})
  );
  posScreen.position.set(0.85, 1.3, -1.35);
  const counterHit = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.7, 1.6),
    new THREE.MeshBasicMaterial({visible: false})
  );
  counterHit.position.set(0, 0.9, -1.25);
  counterHit.userData = {
    kind: 'store_counter',
    storeKind: kind,
    label: title,
    ringRadius: 1.5,
  };
  group.add(counterBase, counterTop, posScreen, counterHit);
  hitBoxes.push(counterHit);

  // Glass Store Exit Door on South Wall (local z = 5.84)
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.55, 0.14), darkWoodMat);
  exitFrame.position.set(0, 1.28, 5.84);
  const exitGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.32, 0.16),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0xe0f2fe,
      emissiveIntensity: 0.38,
      transparent: true,
      opacity: 0.58,
    })
  );
  exitGlass.position.set(0, 1.22, 5.84);
  const exitHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.5, 1.4),
    new THREE.MeshBasicMaterial({visible: false})
  );
  exitHit.position.set(0, 1.25, 5.45);
  exitHit.userData = {kind: 'store_exit', label: title, ringRadius: 1.0};
  group.add(exitFrame, exitGlass, exitHit);
  hitBoxes.push(exitHit);

  // Bespoke 3D Merchandising Displays per Store Kind
  let turntableCar: THREE.Group | null = null;
  if (kind === 'agroshop') {
    const potM = new THREE.MeshStandardMaterial({color: 0xb45309, roughness: 0.8});
    const leafM = new THREE.MeshStandardMaterial({map: tex.foliage, color: 0x22c55e, roughness: 0.72});
    [-5.2, 5.2].forEach((sx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 5.6), woodMat);
      shelf.position.set(sx, 1.1, 0.4);
      group.add(shelf);
      for (let r = -1.6; r <= 1.6; r += 1.6) {
        const sack = new THREE.Mesh(
          new THREE.BoxGeometry(0.6, 0.42, 0.7),
          new THREE.MeshStandardMaterial({color: 0xd97706, roughness: 0.9})
        );
        sack.position.set(sx + (sx < 0 ? 0.95 : -0.95), 0.21, r);
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.34, 10), potM);
        pot.position.set(sx + (sx < 0 ? 0.95 : -0.95), 0.58, r);
        const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), leafM);
        plant.position.set(sx + (sx < 0 ? 0.95 : -0.95), 0.95, r);
        group.add(sack, pot, plant);
      }
    });
  } else if (kind === 'techshop') {
    [-5.0, 5.0].forEach((sx) => {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 5.2), metalMat);
      cab.position.set(sx, 1.05, 0.2);
      group.add(cab);
      for (let z = -1.4; z <= 1.4; z += 1.4) {
        const scr = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.45, 0.75),
          new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.7})
        );
        scr.position.set(sx + (sx < 0 ? 0.62 : -0.62), 1.45, z);
        group.add(scr);
      }
    });
  } else if (kind === 'cafe') {
    const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.5), metalMat);
    espresso.position.set(-1.1, 1.34, -1.35);
    const pastryCase = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.42, 0.58),
      new THREE.MeshStandardMaterial({color: 0xfef3c7, transparent: true, opacity: 0.65})
    );
    pastryCase.position.set(0.05, 1.28, -1.35);
    group.add(espresso, pastryCase);
    [
      [-4.2, 1.2],
      [4.2, 1.2],
      [4.2, 3.5],
    ].forEach(([tx, tz]) => {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 14), woodMat);
      tbl.position.set(tx, 0.76, tz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.76, 10), darkWoodMat);
      leg.position.set(tx, 0.38, tz);
      group.add(tbl, leg);
    });
  } else if (kind === 'market') {
    const colors = [0xef4444, 0x22c55e, 0xf97316, 0xeab308];
    [
      [-4.6, 0.8],
      [-4.6, 3.2],
      [4.6, 0.8],
      [4.6, 3.2],
    ].forEach(([sx, sz], idx) => {
      const stall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.86, 1.6), woodMat);
      stall.position.set(sx, 0.43, sz);
      const bin = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.36, 1.2),
        new THREE.MeshStandardMaterial({color: colors[idx % colors.length], roughness: 0.6})
      );
      bin.position.set(sx, 1.02, sz);
      group.add(stall, bin);
    });
  } else if (kind === 'mall') {
    const showSofa = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.5, 0.95),
      new THREE.MeshStandardMaterial({color: 0x7e22ce, roughness: 0.78})
    );
    showSofa.position.set(-4.3, 0.25, 1.8);
    const showTv = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.2, 2.2),
      new THREE.MeshStandardMaterial({color: 0x020617, emissive: 0x38bdf8, emissiveIntensity: 0.55})
    );
    showTv.position.set(6.75, 1.65, 1.8);
    group.add(showSofa, showTv);
  } else if (kind === 'realestate') {
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 1.8), darkWoodMat);
    table.position.set(4.0, 0.38, 1.6);
    const modelBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.08, 1.5),
      new THREE.MeshStandardMaterial({color: 0x10b981, roughness: 0.7})
    );
    modelBase.position.set(4.0, 0.8, 1.6);
    const miniTower = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.9, 0.55),
      new THREE.MeshStandardMaterial({color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35})
    );
    miniTower.position.set(3.6, 1.28, 1.6);
    const miniHouse = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.4, 0.45),
      new THREE.MeshStandardMaterial({color: 0xfef3c7})
    );
    miniHouse.position.set(4.45, 1.04, 1.6);
    group.add(table, modelBase, miniTower, miniHouse);
  } else if (kind === 'dealership') {
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 3.0, 0.18, 28),
      new THREE.MeshStandardMaterial({color: 0x1e293b, metalness: 0.65, roughness: 0.25})
    );
    stage.position.set(3.6, 0.09, 2.0);
    group.add(stage);

    const showcaseCar = new THREE.Group();
    showcaseCar.position.set(3.6, 0.18, 2.0);
    const carBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.5, 3.1),
      new THREE.MeshStandardMaterial({color: 0xdc2626, metalness: 0.6, roughness: 0.22})
    );
    carBody.position.y = 0.42;
    const carCab = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.45, 1.6),
      new THREE.MeshStandardMaterial({color: 0x0f172a, metalness: 0.8, roughness: 0.12})
    );
    carCab.position.y = 0.86;
    showcaseCar.add(carBody, carCab);
    group.add(showcaseCar);
    turntableCar = showcaseCar;
  } else if (kind === 'infirmary') {
    const whiteMat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.4});
    const sheetMat = new THREE.MeshStandardMaterial({color: 0xf43f5e, roughness: 0.78});
    const cabMat = new THREE.MeshStandardMaterial({color: 0xe2e8f0, roughness: 0.35});
    // 2 Hospital Exam Stretchers along West side
    [-0.4, 2.5].forEach((bz) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.56, 0.95), metalMat);
      frame.position.set(-4.6, 0.36, bz);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 0.88), whiteMat);
      pad.position.set(-4.6, 0.71, bz);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.15, 0.9), sheetMat);
      blanket.position.set(-4.2, 0.72, bz);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.65), whiteMat);
      pillow.position.set(-5.3, 0.82, bz);
      group.add(frame, pad, blanket, pillow);
    });
    // Vital-signs ECG monitor & medicine cabinets along East wall
    const ecgStand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 1.35, 10), metalMat);
    ecgStand.position.set(-3.1, 0.68, 0.85);
    const ecgScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.36, 0.12),
      new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x10b981, emissiveIntensity: 0.95})
    );
    ecgScreen.position.set(-3.1, 1.45, 0.85);
    const medCab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 4.2), cabMat);
    medCab.position.set(5.9, 1.1, 1.0);
    const crossV = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.75, 0.24),
      new THREE.MeshStandardMaterial({color: 0xe11d48, emissive: 0xe11d48, emissiveIntensity: 0.6})
    );
    crossV.position.set(5.42, 1.5, 1.0);
    const crossH = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.24, 0.75),
      new THREE.MeshStandardMaterial({color: 0xe11d48, emissive: 0xe11d48, emissiveIntensity: 0.6})
    );
    crossH.position.set(5.42, 1.5, 1.0);
    group.add(ecgStand, ecgScreen, medCab, crossV, crossH);
  } else if (kind === 'workshop') {
    const orangeMat = new THREE.MeshStandardMaterial({color: 0xd97706, roughness: 0.5});
    const steelMat = new THREE.MeshStandardMaterial({color: 0x475569, metalness: 0.7, roughness: 0.3});
    // Dual heavy workbenches, tool pegboards, grinder & supply crates
    [-4.8, 4.8].forEach((bx) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.92, 4.8), woodMat);
      bench.position.set(bx, 0.46, 0.8);
      const peg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 4.2), orangeMat);
      peg.position.set(bx < 0 ? -6.7 : 6.7, 1.75, 0.8);
      const vise = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.34), steelMat);
      vise.position.set(bx, 1.05, -0.4);
      const grinder = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 12), steelMat);
      grinder.rotation.z = Math.PI / 2;
      grinder.position.set(bx, 1.06, 1.8);
      group.add(bench, peg, vise, grinder);
    });
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 1.1), woodMat);
    crate.position.set(4.5, 0.38, 4.1);
    group.add(crate);
  } else if (kind === 'mechanic') {
    const liftMat = new THREE.MeshStandardMaterial({color: 0xea580c, roughness: 0.42});
    const rubberMat = new THREE.MeshStandardMaterial({color: 0x18181b, roughness: 0.92});
    const chestMat = new THREE.MeshStandardMaterial({color: 0xdc2626, metalness: 0.55, roughness: 0.3});
    // 2-Post Hydraulic Car Lift & Lifted Vehicle Frame in East Bay
    [2.1, 5.1].forEach((lx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.9, 0.28), liftMat);
      post.position.set(lx, 1.45, 1.6);
      group.add(post);
    });
    const liftCross = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.24), liftMat);
    liftCross.position.set(3.6, 2.86, 1.6);
    const liftCar = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.52, 3.4),
      new THREE.MeshStandardMaterial({color: 0x0284c7, metalness: 0.55, roughness: 0.25})
    );
    liftCar.position.set(3.6, 1.42, 1.6);
    const liftCab = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.44, 1.75),
      new THREE.MeshStandardMaterial({color: 0x0f172a, roughness: 0.2})
    );
    liftCab.position.set(3.6, 1.9, 1.6);
    group.add(liftCross, liftCar, liftCab);
    // Red Tool Chest & Tire Stacks on West Bay
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 0.72), chestMat);
    chest.position.set(-4.8, 0.58, 0.2);
    const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 14);
    [0, 0.26, 0.52].forEach((ty) => {
      const t1 = new THREE.Mesh(tireGeo, rubberMat);
      t1.position.set(-4.9, 0.14 + ty, 2.3);
      const t2 = new THREE.Mesh(tireGeo, rubberMat);
      t2.position.set(-3.9, 0.14 + ty * 0.5, 2.3);
      group.add(t1);
      if (ty < 0.5) group.add(t2);
    });
    const compressor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 14), metalMat);
    compressor.rotation.z = Math.PI / 2;
    compressor.position.set(-4.7, 0.42, 3.8);
    group.add(chest, compressor);
  } else if (kind === 'bakery') {
    // Artisan Brick Oven + Glass Pastry Case + Bread Racks
    const brickMat = new THREE.MeshStandardMaterial({map: tex.brickFacade, color: 0xb45309, roughness: 0.85});
    const ovenBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 1.5), brickMat);
    ovenBase.position.set(-4.8, 0.68, -3.2);
    const ovenDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      brickMat
    );
    ovenDome.position.set(-4.8, 1.35, -3.2);
    const hearthGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.55, 0.16),
      new THREE.MeshStandardMaterial({color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.25})
    );
    hearthGlow.position.set(-4.8, 1.5, -2.42);
    const showcase = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.72, 0.82),
      new THREE.MeshStandardMaterial({color: 0xfef3c7, transparent: true, opacity: 0.65})
    );
    showcase.position.set(-0.7, 1.38, -1.35);
    [4.4, 5.8].forEach((rx) => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 4.4), woodMat);
      rack.position.set(rx, 1.1, 1.4);
      group.add(rack);
    });
    group.add(ovenBase, ovenDome, hearthGlow, showcase);
  } else if (kind === 'library') {
    // Multi-tier Bookcases + Botanical Reading Tables with Green Lamps
    const bookColors = [0x991b1b, 0x1d4ed8, 0x047857, 0xb45309, 0x6d28d9];
    [-5.4, 5.4].forEach((sx, si) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.7, 7.6), darkWoodMat);
      shelf.position.set(sx, 1.35, 0.6);
      group.add(shelf);
      for (let b = 0; b < 6; b++) {
        const row = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.34, 0.95),
          new THREE.MeshStandardMaterial({color: bookColors[(si + b) % bookColors.length], roughness: 0.7})
        );
        row.position.set(sx + (sx < 0 ? 0.42 : -0.42), 0.75 + (b % 3) * 0.75, -2.2 + b * 1.1);
        group.add(row);
      }
    });
    [-2.4, 2.4].forEach((tx) => {
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.3), woodMat);
      tbl.position.set(tx, 0.78, 2.2);
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.74, 0.7), darkWoodMat);
      ped.position.set(tx, 0.37, 2.2);
      const lamp = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.22, 10),
        new THREE.MeshStandardMaterial({color: 0x15803d, emissive: 0x22c55e, emissiveIntensity: 0.45})
      );
      lamp.position.set(tx, 1.08, 2.2);
      group.add(tbl, ped, lamp);
    });
  } else if (kind === 'bank') {
    // Vault Steel Door, Glass Teller Partition & ATM Terminals
    const vaultFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 0.35), metalMat);
    vaultFrame.position.set(-4.6, 1.3, -5.65);
    const vaultWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.07, 10, 18),
      new THREE.MeshStandardMaterial({color: 0xfacc15, metalness: 0.85, roughness: 0.25})
    );
    vaultWheel.position.set(-4.6, 1.35, -5.42);
    const glassBarrier = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.95, 0.08),
      new THREE.MeshStandardMaterial({color: 0xbae6fd, transparent: true, opacity: 0.48})
    );
    glassBarrier.position.set(0, 1.56, -1.05);
    [-4.8, 4.8].forEach((ax) => {
      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.85, 0.65), darkWoodMat);
      kiosk.position.set(ax, 0.92, 2.0);
      const scr = new THREE.Mesh(
        new THREE.PlaneGeometry(0.7, 0.5),
        new THREE.MeshBasicMaterial({color: 0x34d399})
      );
      scr.rotation.y = ax < 0 ? Math.PI / 2 : -Math.PI / 2;
      scr.position.set(ax + (ax < 0 ? 0.34 : -0.34), 1.35, 2.0);
      group.add(kiosk, scr);
    });
    group.add(vaultFrame, vaultWheel, glassBarrier);
  } else if (kind === 'gym') {
    // Treadmill Row, Squat Rack, Dumbbell Rack & Mirror Wall
    const mirror = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 2.2),
      new THREE.MeshStandardMaterial({color: 0xcbd5e1, metalness: 0.88, roughness: 0.08})
    );
    mirror.rotation.y = Math.PI / 2;
    mirror.position.set(-6.84, 1.65, 1.4);
    group.add(mirror);
    [-1.2, 0.8, 2.8].forEach((tz) => {
      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.2, 0.85),
        new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.75})
      );
      belt.position.set(-4.5, 0.14, tz);
      const consolePost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.78), metalMat);
      consolePost.position.set(-5.3, 0.72, tz);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.34, 0.54),
        new THREE.MeshStandardMaterial({color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.75})
      );
      screen.position.set(-5.24, 1.32, tz);
      group.add(belt, consolePost, screen);
    });
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.48, 0.65), accentMat);
    bench.position.set(4.5, 0.35, 1.6);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 10), metalMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(4.5, 1.15, 1.6);
    group.add(bench, bar);
  } else if (kind === 'restaurant') {
    // Dining Booths, Tablecloths, Herb Planters & Open Chef Window
    const clothMat = new THREE.MeshStandardMaterial({color: 0xfef2f2, roughness: 0.75});
    const wineMat = new THREE.MeshStandardMaterial({color: 0x15803d, roughness: 0.35});
    [
      [-4.2, 0.6],
      [-4.2, 3.2],
      [4.2, 0.6],
      [4.2, 3.2],
    ].forEach(([tx, tz]) => {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 16), clothMat);
      tbl.position.set(tx, 0.78, tz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.74, 10), darkWoodMat);
      leg.position.set(tx, 0.37, tz);
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.32, 10), wineMat);
      bottle.position.set(tx + 0.15, 0.98, tz);
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.14, 0.03, 12),
        new THREE.MeshStandardMaterial({color: 0xffffff})
      );
      plate.position.set(tx - 0.25, 0.84, tz);
      group.add(tbl, leg, bottle, plate);
    });
  } else if (kind === 'cinema') {
    // Giant Illuminated 16:9 Cinema Screen + Tiered Red Velvet Seating + Popcorn Stand
    const screenFrame = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 3.1, 0.25),
      new THREE.MeshStandardMaterial({color: 0x09090b, roughness: 0.6})
    );
    screenFrame.position.set(0, 1.9, 5.4);
    const screenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 2.7),
      new THREE.MeshStandardMaterial({color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.45})
    );
    screenGlow.rotation.y = Math.PI;
    screenGlow.position.set(0, 1.9, 5.25);
    const seatMat = new THREE.MeshStandardMaterial({color: 0xbe123c, roughness: 0.78});
    [1.0, 2.5].forEach((sz, row) => {
      for (let sx = -3.6; sx <= 3.6; sx += 1.45) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.72), seatMat);
        seat.position.set(sx, 0.38 + (row === 0 ? 0.25 : 0), sz);
        group.add(seat);
      }
    });
    const popcornStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.45, 0.75),
      new THREE.MeshStandardMaterial({color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35})
    );
    popcornStand.position.set(-4.8, 0.72, -1.2);
    group.add(screenFrame, screenGlow, popcornStand);
  } else if (kind === 'fashion') {
    // Gran Boutique Aura Urbana: Racks with 80+ style garments, 3 Mannequins & 3D Probador Mirror
    const brassMat = new THREE.MeshStandardMaterial({color: 0xd4af37, metalness: 0.85, roughness: 0.2});
    const marbleMat = new THREE.MeshStandardMaterial({map: tex.fashionMarble, roughness: 0.2});
    const velvetMat = new THREE.MeshStandardMaterial({color: 0x831843, roughness: 0.85});
    const mirrorMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.18,
      metalness: 0.92,
      roughness: 0.06,
    });

    // 4 Clothing Display Racks (2 Left, 2 Right) with colorful hanging garments
    const garmentPalette = [0x1d4ed8, 0xe11d48, 0x059669, 0xfacc15, 0x0f172a, 0xa855f7, 0xf97316, 0x06b6d4];
    const rackPositions: [number, number][] = [
      [-4.6, -1.5],
      [-4.6, 1.2],
      [4.6, -1.5],
      [4.6, 1.2],
    ];
    rackPositions.forEach(([rx, rz], rIdx) => {
      const rack = new THREE.Group();
      rack.position.set(rx, 0, rz);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 2.2), marbleMat);
      base.position.y = 0.04;
      const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.65, 8), brassMat);
      postF.position.set(0, 0.85, -0.95);
      const postB = postF.clone();
      postB.position.z = 0.95;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.0, 8), brassMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.y = 1.65;
      rack.add(base, postF, postB, bar);

      for (let g = 0; g < 7; g++) {
        const gCol = garmentPalette[(rIdx * 3 + g) % garmentPalette.length];
        const cloth = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.72, 0.14),
          new THREE.MeshStandardMaterial({color: gCol, roughness: 0.65})
        );
        cloth.position.set(0, 1.24, -0.75 + g * 0.25);
        rack.add(cloth);
      }
      group.add(rack);
    });

    // 3 Runway Fashion Mannequins on illuminated pedestals
    const skinMat = new THREE.MeshStandardMaterial({color: 0xe2e8f0, roughness: 0.35});
    [
      [-2.2, 2.6, 0x1d4ed8, 0xf8fafc],
      [2.2, 2.6, 0x0f172a, 0xf43f5e],
      [4.2, -3.5, 0x059669, 0xfacc15],
    ].forEach(([mx, mz, pantsCol, topCol]) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.22, 16), marbleMat);
      ped.position.set(mx, 0.11, mz);
      const legL = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.07, 0.85, 8),
        new THREE.MeshStandardMaterial({color: pantsCol, roughness: 0.7})
      );
      legL.position.set(mx - 0.12, 0.64, mz);
      const legR = legL.clone();
      legR.position.x = mx + 0.12;
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.58, 0.22),
        new THREE.MeshStandardMaterial({color: topCol, roughness: 0.55})
      );
      torso.position.set(mx, 1.35, mz);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), skinMat);
      head.position.set(mx, 1.78, mz);
      group.add(ped, legL, legR, torso, head);
    });

    // Velvet Probador 3D Mirror Station (left-rear corner x=-3.6, z=4.3)
    const probadorPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.14, 20), marbleMat);
    probadorPedestal.position.set(-3.6, 0.07, 4.3);
    const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.7, 0.14), brassMat);
    mirrorFrame.position.set(-3.6, 1.48, 5.15);
    const mirrorPane = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.45), mirrorMat);
    mirrorPane.rotation.y = Math.PI;
    mirrorPane.position.set(-3.6, 1.48, 5.06);
    const curtainL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.75, 10), velvetMat);
    curtainL.position.set(-4.8, 1.38, 4.9);
    const curtainR = curtainL.clone();
    curtainR.position.x = -2.4;

    const probSignTex = createShopSignTexture('PROBADOR 3D', '80 Prendas · [E] Probar Ropa', '#db2777');
    tex.disposables.push(probSignTex);
    const probSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.45),
      new THREE.MeshBasicMaterial({map: probSignTex})
    );
    probSign.rotation.y = Math.PI;
    probSign.position.set(-3.6, 2.95, 5.06);

    const probHit = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 2.6, 1.9),
      new THREE.MeshBasicMaterial({visible: false})
    );
    probHit.position.set(-3.6, 1.3, 4.4);
    probHit.userData = {
      kind: 'fashion_probador',
      storeKind: 'fashion',
      name: 'Probador 3D Aura Urbana',
      ringRadius: 1.5,
    };
    group.add(probadorPedestal, mirrorFrame, mirrorPane, curtainL, curtainR, probSign, probHit);
    hitBoxes.push(probHit);
  }

  const update = (time: number) => {
    light.intensity = 1.85 + Math.sin(time * 2.1 + center.x) * 0.04;
    if (turntableCar) {
      turntableCar.rotation.y = time * 0.42;
    }
  };

  return {group, hitBoxes, update};
}

export interface PlayerVehicleHandle {
  group: THREE.Group;
  hitBox: THREE.Mesh;
  updateTier: (tier: VehicleTierId, customColor?: number) => void;
  updateMotion: (speed: number, steer: number, dt: number) => void;
}

export function createVehicleObject(): PlayerVehicleHandle {
  const group = new THREE.Group();
  group.visible = false;

  const paintMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    metalness: 0.55,
    roughness: 0.25,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.75,
    roughness: 0.15,
    transparent: true,
    opacity: 0.85,
  });
  const rubberMat = new THREE.MeshStandardMaterial({color: 0x18181b, roughness: 0.9});
  const rimMat = new THREE.MeshStandardMaterial({color: 0xcbd5e1, metalness: 0.75, roughness: 0.25});
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 0.9,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.65,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.58, 3.65), paintMat);
  chassis.position.y = 0.58;
  chassis.castShadow = true;

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 1.95), glassMat);
  cabin.position.set(0, 1.12, -0.05);
  cabin.castShadow = true;

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 1.85), paintMat);
  roof.position.set(0, 1.42, -0.05);

  const bedFloor = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.22, 1.2),
    new THREE.MeshStandardMaterial({color: 0x334155, roughness: 0.8})
  );
  bedFloor.position.set(0, 0.82, 1.18);
  bedFloor.visible = false;

  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), headMat);
  hlL.position.set(-0.62, 0.62, -1.84);
  const hlR = hlL.clone();
  hlR.position.x = 0.62;

  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), tailMat);
  tlL.position.set(-0.62, 0.62, 1.84);
  const tlR = tlL.clone();
  tlR.position.x = 0.62;

  group.add(chassis, cabin, roof, bedFloor, hlL, hlR, tlL, tlR);

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.25, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const makeWheel = (wx: number, wz: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.32, wz);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(wheelGeo, rubberMat), new THREE.Mesh(rimGeo, rimMat));
    pivot.add(spin);
    group.add(pivot);
    return {pivot, spin};
  };

  const wFL = makeWheel(-0.9, -1.15);
  const wFR = makeWheel(0.9, -1.15);
  const wRL = makeWheel(-0.9, 1.15);
  const wRR = makeWheel(0.9, 1.15);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 1.7, 4.1),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 0.85;
  hitBox.userData = {kind: 'vehicle', id: 'PLAYER-CAR', ringRadius: 1.9};
  group.add(hitBox);

  const updateTier = (tier: VehicleTierId, customColor?: number) => {
    group.visible = tier !== 'none';
    if (customColor !== undefined) {
      paintMat.color.setHex(customColor);
    }
    if (tier === 'scooter') {
      if (customColor === undefined) paintMat.color.setHex(0x10b981);
      chassis.scale.set(0.42, 0.35, 0.48);
      cabin.scale.set(0.28, 0.95, 0.14);
      cabin.position.set(0, 0.96, -0.52);
      roof.scale.set(0.38, 0.6, 0.16);
      roof.position.set(0, 1.24, -0.52);
      bedFloor.visible = false;
    } else if (tier === 'moto') {
      if (customColor === undefined) paintMat.color.setHex(0x0ea5e9);
      chassis.scale.set(0.76, 0.88, 0.72);
      cabin.scale.set(0.74, 0.92, 0.66);
      cabin.position.set(0, 1.08, -0.1);
      roof.scale.set(0.74, 1, 0.66);
      roof.position.set(0, 1.35, -0.1);
      bedFloor.visible = true;
      bedFloor.scale.set(0.72, 1, 0.75);
      bedFloor.position.set(0, 0.75, 0.82);
    } else if (tier === 'sedan') {
      if (customColor === undefined) paintMat.color.setHex(0x0f766e);
      chassis.scale.set(1, 0.95, 1);
      cabin.scale.set(1, 0.92, 1);
      cabin.position.set(0, 1.08, -0.05);
      roof.scale.set(1, 1, 1);
      roof.position.set(0, 1.36, -0.05);
      bedFloor.visible = false;
    } else if (tier === 'ecovan') {
      if (customColor === undefined) paintMat.color.setHex(0x0284c7);
      chassis.scale.set(1.06, 1.25, 1.12);
      cabin.scale.set(1.04, 1.15, 1.48);
      cabin.position.set(0, 1.28, 0.15);
      roof.scale.set(1.04, 1.2, 1.48);
      roof.position.set(0, 1.65, 0.15);
      bedFloor.visible = false;
    } else if (tier === 'camioneta') {
      if (customColor === undefined) paintMat.color.setHex(0xb45309);
      chassis.scale.set(1.08, 1.15, 1.1);
      cabin.scale.set(1.06, 1.08, 0.68);
      cabin.position.set(0, 1.24, -0.45);
      roof.scale.set(1.06, 1, 0.68);
      roof.position.set(0, 1.56, -0.45);
      bedFloor.visible = true;
      bedFloor.scale.set(1.04, 1.2, 1.1);
      bedFloor.position.set(0, 0.96, 1.18);
    }
  };

  let wheelSpinAngle = 0;
  const updateMotion = (speed: number, steer: number, dt: number) => {
    wheelSpinAngle -= speed * dt * 2.8;
    wFL.pivot.rotation.y = steer * 0.36;
    wFR.pivot.rotation.y = steer * 0.36;
    wFL.spin.rotation.x = wheelSpinAngle;
    wFR.spin.rotation.x = wheelSpinAngle;
    wRL.spin.rotation.x = wheelSpinAngle;
    wRR.spin.rotation.x = wheelSpinAngle;
  };

  return {group, hitBox, updateTier, updateMotion};
}

export interface TrafficCarHandle {
  group: THREE.Group;
  hitBox?: THREE.Mesh;
  updateWheels: (distMoved: number) => void;
}

export function createTrafficCarMesh(
  colorHex: number,
  variant: 'sedan' | 'taxi' | 'van' | 'bus',
  trafficId?: string
): TrafficCarHandle {
  const group = new THREE.Group();
  const paintMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    metalness: variant === 'bus' ? 0.35 : 0.48,
    roughness: variant === 'bus' ? 0.36 : 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.72,
    roughness: 0.15,
  });
  const rubberMat = new THREE.MeshStandardMaterial({color: 0x18181b, roughness: 0.9});
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 0.9,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.7,
  });

  if (variant === 'bus') {
    const busL = 6.9;
    const busW = 2.08;
    const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(busW, 0.92, busL), paintMat);
    lowerHull.position.y = 0.82;
    lowerHull.castShadow = true;

    const upperWindows = new THREE.Mesh(new THREE.BoxGeometry(busW - 0.08, 0.94, busL - 0.18), glassMat);
    upperWindows.position.y = 1.72;
    upperWindows.castShadow = true;

    const busRoof = new THREE.Mesh(
      new THREE.BoxGeometry(busW - 0.06, 0.14, busL - 0.14),
      new THREE.MeshStandardMaterial({color: 0xf1f5f9, roughness: 0.5})
    );
    busRoof.position.y = 2.25;

    const acPod1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.2, 1.3),
      new THREE.MeshStandardMaterial({color: 0xcbd5e1, roughness: 0.45})
    );
    acPod1.position.set(0, 2.4, -1.1);
    const acPod2 = acPod1.clone();
    acPod2.position.z = 1.35;

    const destSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.24, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: colorHex,
        emissiveIntensity: 1.25,
      })
    );
    destSign.position.set(0, 2.06, -busL / 2 + 0.04);

    // Side accent stripe
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(busW + 0.03, 0.16, busL - 0.2),
      new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.45})
    );
    stripe.position.y = 1.08;

    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headMat);
    hlL.position.set(-0.72, 0.62, -busL / 2 - 0.02);
    const hlR = hlL.clone();
    hlR.position.x = 0.72;
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), tailMat);
    tlL.position.set(-0.72, 0.68, busL / 2 + 0.02);
    const tlR = tlL.clone();
    tlR.position.x = 0.72;

    const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 12);
    wGeo.rotateZ(Math.PI / 2);
    const wheels: THREE.Mesh[] = [];
    [
      [-0.98, -2.05],
      [0.98, -2.05],
      [-0.98, 1.95],
      [0.98, 1.95],
    ].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wGeo, rubberMat);
      w.position.set(wx, 0.4, wz);
      group.add(w);
      wheels.push(w);
    });

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.55, 7.2),
      new THREE.MeshBasicMaterial({visible: false})
    );
    hitBox.position.y = 1.25;
    hitBox.userData = {kind: 'bus_vehicle', id: trafficId ?? 'BUS-CITY', ringRadius: 2.6};

    group.add(
      lowerHull,
      upperWindows,
      busRoof,
      acPod1,
      acPod2,
      destSign,
      stripe,
      hlL,
      hlR,
      tlL,
      tlR,
      hitBox
    );

    let angle = 0;
    const updateWheels = (distMoved: number) => {
      angle -= distMoved * 2.2;
      for (const w of wheels) w.rotation.x = angle;
    };
    return {group, hitBox, updateWheels};
  }

  const bodyL = variant === 'van' ? 4.0 : 3.55;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.56, bodyL), paintMat);
  chassis.position.y = 0.54;
  chassis.castShadow = true;

  const cabL = variant === 'van' ? 2.85 : 1.9;
  const cabH = variant === 'van' ? 0.82 : 0.54;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, cabH, cabL), glassMat);
  cabin.position.set(0, 0.82 + cabH / 2, variant === 'van' ? 0.1 : -0.05);
  cabin.castShadow = true;

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, cabL * 0.94), paintMat);
  roof.position.set(0, 0.82 + cabH + 0.03, variant === 'van' ? 0.1 : -0.05);

  group.add(chassis, cabin, roof);

  let hitBox: THREE.Mesh | undefined;
  if (variant === 'taxi') {
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.18, 0.25),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 0.95,
      })
    );
    taxiSign.position.set(0, 1.5, -0.1);
    group.add(taxiSign);

    hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.75, 4.1),
      new THREE.MeshBasicMaterial({visible: false})
    );
    hitBox.position.y = 0.85;
    hitBox.userData = {kind: 'taxi_cab', id: trafficId ?? 'TAXI-CAB', ringRadius: 1.9};
    group.add(hitBox);
  }

  // Forward is -Z
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.08), headMat);
  hlL.position.set(-0.58, 0.58, -bodyL / 2 - 0.02);
  const hlR = hlL.clone();
  hlR.position.x = 0.58;
  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.08), tailMat);
  tlL.position.set(-0.58, 0.58, bodyL / 2 + 0.02);
  const tlR = tlL.clone();
  tlR.position.x = 0.58;
  group.add(hlL, hlR, tlL, tlR);

  const wGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12);
  wGeo.rotateZ(Math.PI / 2);
  const wheels: THREE.Mesh[] = [];
  [
    [-0.84, -1.1],
    [0.84, -1.1],
    [-0.84, 1.1],
    [0.84, 1.1],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, rubberMat);
    w.position.set(wx, 0.3, wz);
    group.add(w);
    wheels.push(w);
  });

  let angle = 0;
  const updateWheels = (distMoved: number) => {
    angle -= distMoved * 2.8;
    for (const w of wheels) w.rotation.x = angle;
  };

  return {group, hitBox, updateWheels};
}

export interface TaxiStandHandle {
  id: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  update: (time: number, isAimed: boolean) => void;
}

export function createTaxiStandMesh(
  stand: TaxiStand,
  tex: RealisticTexturePack
): TaxiStandHandle {
  const group = new THREE.Group();
  const gy = groundHeight(stand.x, stand.z);
  group.position.set(stand.x, gy, stand.z);
  group.rotation.y = stand.rotY;

  const poleMat = new THREE.MeshStandardMaterial({color: 0x0f172a, metalness: 0.72, roughness: 0.3});
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.78});

  const pad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.8), poleMat);
  pad.position.y = 0.06;
  const curbStripe = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.24), yellowMat);
  curbStripe.position.set(0, 0.08, 0.92);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.7, 10), poleMat);
  post.position.set(-1.15, 1.35, -0.35);
  post.castShadow = true;

  const signTex = createShopSignTexture('PARADERO DE TAXI', stand.name, '#eab308');
  tex.disposables.push(signTex);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.56, 0.1),
    new THREE.MeshStandardMaterial({map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0.22})
  );
  signBoard.position.set(-1.15, 2.48, -0.35);

  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.09, 0.48), woodMat);
  benchSeat.position.set(0.35, 0.5, -0.35);
  [-0.3, 1.0].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.44), poleMat);
    leg.position.set(lx, 0.25, -0.35);
    group.add(leg);
  });

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xfacc15,
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), beaconMat);
  beacon.position.set(-1.15, 3.02, -0.35);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.6, 2.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.25, 0);
  hitBox.userData = {kind: 'taxi_stand', id: stand.id, name: stand.name, ringRadius: 1.55};

  group.add(pad, curbStripe, post, signBoard, benchSeat, beacon, hitBox);

  const update = (time: number, isAimed: boolean) => {
    beacon.rotation.y = time * 1.6;
    beacon.position.y = 3.02 + Math.sin(time * 2.4) * 0.07;
    beaconMat.emissiveIntensity = isAimed ? 2.2 : 0.9;
  };

  return {id: stand.id, group, hitBox, update};
}

export interface BusStopHandle {
  id: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  update: (time: number, isAimed: boolean) => void;
}

export function createBusStopMesh(
  stop: BusStopSpec,
  tex: RealisticTexturePack
): BusStopHandle {
  const group = new THREE.Group();
  const gy = groundHeight(stop.x, stop.z);
  group.position.set(stop.x, gy, stop.z);
  group.rotation.y = stop.rotY;

  const routeColor =
    stop.routeIds.includes('B4')
      ? 0xa855f7
      : stop.routeIds.includes('B1')
        ? 0x0284c7
        : stop.routeIds.includes('B2')
          ? 0x10b981
          : 0xf97316;
  const routeHex =
    stop.routeIds.includes('B4')
      ? '#a855f7'
      : stop.routeIds.includes('B1')
        ? '#0284c7'
        : stop.routeIds.includes('B2')
          ? '#10b981'
          : '#f97316';

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.72,
    roughness: 0.28,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.42,
    roughness: 0.12,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: routeColor,
    emissive: routeColor,
    emissiveIntensity: 0.4,
    roughness: 0.35,
  });
  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.75});

  const pad = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 2.0), steelMat);
  pad.position.y = 0.05;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.14, 1.9), steelMat);
  roof.position.set(0, 2.68, -0.12);
  roof.castShadow = true;

  const fascia = new THREE.Mesh(new THREE.BoxGeometry(4.14, 0.16, 0.12), accentMat);
  fascia.position.set(0, 2.68, 0.8);

  [-1.7, 1.7].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 2.62, 10), steelMat);
    post.position.set(px, 1.35, -0.78);
    post.castShadow = true;
    group.add(post);
  });

  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.15, 0.06), glassMat);
  backGlass.position.set(0, 1.35, -0.78);

  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 0.5), woodMat);
  bench.position.set(-0.25, 0.48, -0.42);

  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 2.9, 8), steelMat);
  signPost.position.set(2.35, 1.45, 0.25);

  const signTex = createShopSignTexture(`BUS ${stop.routeIds.join(' / ')}`, stop.name, routeHex);
  tex.disposables.push(signTex);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.56, 0.1),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
    })
  );
  signBoard.position.set(2.35, 2.65, 0.25);

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: routeColor,
    emissiveIntensity: 0.85,
  });
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.28), lampMat);
  lamp.position.set(0, 2.58, 0.05);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 2.8, 2.4),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.35, 0);
  hitBox.userData = {
    kind: 'bus_stop',
    id: stop.id,
    name: stop.name,
    routeIds: stop.routeIds,
    ringRadius: 1.85,
  };

  group.add(pad, roof, fascia, backGlass, bench, signPost, signBoard, lamp, hitBox);

  const update = (time: number, isAimed: boolean) => {
    lampMat.emissiveIntensity = isAimed ? 2.1 : 0.75 + Math.sin(time * 2.2) * 0.15;
  };

  return {id: stop.id, group, hitBox, update};
}

export interface TaxiWaypointHandle {
  group: THREE.Group;
  update: (time: number, x: number, z: number, phase: 'pickup' | 'dropoff', active: boolean) => void;
}

export function createTaxiWaypointBeacon(): TaxiWaypointHandle {
  const group = new THREE.Group();
  group.visible = false;

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.25, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.2, 26, 16, 1, true), beamMat);
  beam.position.y = 13;

  const arrowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xfacc15,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });
  const arrow = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), arrowMat);
  arrow.position.y = 3.8;

  group.add(ring, beam, arrow);

  const update = (
    time: number,
    x: number,
    z: number,
    phase: 'pickup' | 'dropoff',
    active: boolean
  ) => {
    group.visible = active;
    if (!active) return;
    const gy = groundHeight(x, z);
    group.position.set(x, gy, z);
    const col = phase === 'pickup' ? 0xfacc15 : 0x10b981;
    ringMat.color.setHex(col);
    beamMat.color.setHex(col);
    arrowMat.color.setHex(col);
    arrowMat.emissive.setHex(col);
    const pulse = 1 + Math.sin(time * 4.5) * 0.12;
    ring.scale.set(pulse, pulse, 1);
    arrow.rotation.y = time * 2.1;
    arrow.position.y = 3.6 + Math.sin(time * 3.0) * 0.35;
  };

  return {group, update};
}

export function buildRealisticWorld(scene: THREE.Scene, tex: RealisticTexturePack) {
  const disposables: {dispose: () => void}[] = [];

  // 1. Photorealistic Rayleigh/Mie Atmospheric Sky Dome (moved with camera every frame; zero NaN/black!)
  const skyGeo = new THREE.SphereGeometry(960, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      topColor: {value: new THREE.Color(0x2e75c2)},
      horizonColor: {value: new THREE.Color(0xdbeafe)},
      bottomColor: {value: new THREE.Color(0x9cb398)},
      uSunDir: {value: new THREE.Vector3(0.45, 0.72, -0.52).normalize()},
    },
    vertexShader: `
      varying vec3 vLocalDir;
      void main() {
        vLocalDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      uniform vec3 uSunDir;
      varying vec3 vLocalDir;
      void main() {
        vec3 dir = normalize(vLocalDir);
        float h = dir.y;
        float skyT = pow(max(h, 0.0001), 0.52);
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, skyT)
          : mix(horizonColor, bottomColor, clamp(-h * 3.2, 0.0, 1.0));
        float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
        float horizonGlow = pow(1.0 - clamp(abs(h), 0.0, 1.0), 4.0) * pow(sunCos, 2.0);
        float mieHalo = pow(sunCos, 16.0) * 0.28 + pow(sunCos, 128.0) * 0.65;
        float solarCore = smoothstep(0.9986, 0.99965, sunCos) * 1.15;
        vec3 sunTint = vec3(1.0, 0.96, 0.84);
        col += sunTint * (mieHalo + solarCore + horizonGlow * 0.16);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // Soft additive radial solar corona sprite (no dark fogged sphere artifact)
  const sunSpriteMat = new THREE.SpriteMaterial({
    map: tex.sunCorona,
    color: 0xfff8dc,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: false,
  });
  const sunSprite = new THREE.Sprite(sunSpriteMat);
  sunSprite.scale.set(135, 135, 1);
  sunSprite.frustumCulled = false;
  scene.add(sunSprite);

  // Distant valley mountain ridge wrapping East -> North -> West (leaving South Ocean horizon wide open!)
  const ridgeGeo = new THREE.CylinderGeometry(
    285,
    305,
    62,
    64,
    2,
    true,
    Math.PI * 0.28,
    Math.PI * 1.44
  );
  const ridgePos = ridgeGeo.attributes.position;
  for (let i = 0; i < ridgePos.count; i++) {
    if (ridgePos.getY(i) > 0) {
      const ang = Math.atan2(ridgePos.getZ(i), ridgePos.getX(i));
      const peak = 22 + Math.sin(ang * 5) * 9.5 + Math.cos(ang * 9) * 5.6;
      ridgePos.setY(i, peak);
    }
  }
  ridgeGeo.computeVertexNormals();
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0x5c7a6b,
    roughness: 0.95,
    side: THREE.BackSide,
  });
  const ridgeRing = new THREE.Mesh(ridgeGeo, ridgeMat);
  ridgeRing.position.y = 9.0;
  scene.add(ridgeRing);

  // 2. Giant Super-City + South Bay Terrain Mesh (600x600m covering [-300, 300])
  const terrainGeo = new THREE.PlaneGeometry(600, 600, 256, 256);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  const colors = new Float32Array(tPos.count * 3);
  const cLush = new THREE.Color(0x8eb272);
  const cDry = new THREE.Color(0xc2a878);
  const cBank = new THREE.Color(0x8e836e);
  const cSand = new THREE.Color(0xecd098);
  const cSeaBed = new THREE.Color(0xb8b292);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const y = terrainHeight(x, z);
    tPos.setY(i, y);

    const cx = creekCenterX(z);
    const creekDist = Math.abs(x - cx);
    const dryBlend =
      THREE.MathUtils.clamp((z - 3) / 9, 0, 1) *
      THREE.MathUtils.clamp((5 - x) / 10, 0, 1) *
      (Math.abs(x) < 15.5 && Math.abs(z) < 14.5 ? 1 : 0);
    tmpCol.copy(cLush).lerp(cDry, dryBlend);
    if (creekDist < 3.4 && z < 150) {
      tmpCol.lerp(cBank, 1 - creekDist / 3.4);
    }
    if (Math.abs(x) <= 142 && z >= 151) {
      const sandBlend = THREE.MathUtils.clamp((z - 151) / 3.5, 0, 1);
      tmpCol.lerp(cSand, sandBlend);
      if (z > 180) {
        const bedBlend = THREE.MathUtils.clamp((z - 180) / 28, 0, 1);
        tmpCol.lerp(cSeaBed, bedBlend);
      }
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: tex.meadowGrass,
    bumpMap: tex.meadowBump,
    bumpScale: 0.03,
    vertexColors: true,
    roughness: 0.88,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // 3. 4-Ring 8x8 Giant Super-City Grand Boulevard Grid (10m wide asphalt + 4m wide sidewalks each side!)
  const AV_X = [-142, -98, -58, -22.5, 23.5, 58, 98, 142];
  const AV_Z = [-140, -96, -56, -20, 20, 56, 96, 140];

  const roadMat = new THREE.MeshStandardMaterial({
    map: tex.asphalt,
    bumpMap: tex.asphaltBump,
    bumpScale: 0.025,
    roughness: 0.86,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: tex.sidewalk,
    bumpMap: tex.sidewalkBump,
    bumpScale: 0.03,
    roughness: 0.84,
  });
  const curbStoneMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    bumpMap: tex.limestoneBump,
    bumpScale: 0.02,
    color: 0xdbe2ea,
    roughness: 0.76,
  });
  const tactileMat = new THREE.MeshStandardMaterial({color: 0xeab308, roughness: 0.62});
  const lineYellowMat = new THREE.MeshBasicMaterial({color: 0xfacc15});
  const lineWhiteMat = new THREE.MeshBasicMaterial({color: 0xf8fafc});
  const concreteMat = new THREE.MeshStandardMaterial({map: tex.limestone, color: 0xaab4c0, roughness: 0.8});
  const drainMat = new THREE.MeshStandardMaterial({color: 0x334155, metalness: 0.75, roughness: 0.4});

  // 18.0m sidewalk corridors (±9.0m) giving 4.0m wide textured promenade sidewalks on each side of 10.0m road
  const swNSGeo = new THREE.BoxGeometry(18.0, 0.05, 316);
  const swEWGeo = new THREE.BoxGeometry(316, 0.05, 18.0);
  AV_X.forEach((ax) => {
    const sw = new THREE.Mesh(swNSGeo, sidewalkMat);
    sw.position.set(ax, 0.02, 0);
    sw.receiveShadow = true;
    scene.add(sw);
  });
  AV_Z.forEach((az) => {
    const sw = new THREE.Mesh(swEWGeo, sidewalkMat);
    sw.position.set(0, 0.02, az);
    sw.receiveShadow = true;
    scene.add(sw);
  });

  // Wide 10.0m asphalt avenues (±5.0m)
  const rdNSGeo = new THREE.BoxGeometry(10.0, 0.06, 314);
  const rdEWGeo = new THREE.BoxGeometry(314, 0.06, 10.0);
  AV_X.forEach((ax) => {
    const rd = new THREE.Mesh(rdNSGeo, roadMat);
    rd.position.set(ax, 0.036, 0);
    rd.receiveShadow = true;
    scene.add(rd);
  });
  AV_Z.forEach((az) => {
    const rd = new THREE.Mesh(rdEWGeo, roadMat);
    rd.position.set(0, 0.036, az);
    rd.receiveShadow = true;
    scene.add(rd);
  });

  // Raised stone curbs along blocks between intersections
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const nsIntervals: [number, number][] = [
    [-154, -149.2],
    [-130.8, -105.2],
    [-86.8, -65.2],
    [-46.8, -29.2],
    [-10.8, 10.8],
    [29.2, 46.8],
    [65.2, 86.8],
    [105.2, 130.8],
    [149.2, 154],
  ];
  const ewIntervals: [number, number][] = [
    [-154, -151.2],
    [-132.8, -107.2],
    [-88.8, -67.2],
    [-48.8, -31.7],
    [-13.3, 14.3],
    [32.7, 48.8],
    [67.2, 88.8],
    [107.2, 132.8],
    [151.2, 154],
  ];
  AV_X.forEach((ax) => {
    nsIntervals.forEach(([z0, z1]) => {
      const len = z1 - z0;
      const cz = (z0 + z1) / 2;
      [-5.12, 5.12].forEach((ox) => {
        const curb = new THREE.Mesh(unitBoxGeo, curbStoneMat);
        curb.scale.set(0.24, 0.11, len);
        curb.position.set(ax + ox, 0.06, cz);
        curb.receiveShadow = true;
        scene.add(curb);
      });
    });
  });
  AV_Z.forEach((az) => {
    ewIntervals.forEach(([x0, x1]) => {
      const len = x1 - x0;
      const cx = (x0 + x1) / 2;
      [-5.12, 5.12].forEach((oz) => {
        const curb = new THREE.Mesh(unitBoxGeo, curbStoneMat);
        curb.scale.set(len, 0.11, 0.24);
        curb.position.set(cx, 0.06, az + oz);
        curb.receiveShadow = true;
        scene.add(curb);
      });
    });
  });

  // Double yellow centerlines + white edge/lane lines across all 16 avenues
  const dashGeo = new THREE.BoxGeometry(0.14, 0.01, 2.0);
  const edgeGeo = new THREE.BoxGeometry(0.11, 0.01, 2.4);
  const dummy = new THREE.Object3D();
  const dashPositions: [number, number, number][] = [];
  const edgePositions: [number, number, number][] = [];
  for (let z = -154; z <= 154; z += 4.5) {
    AV_X.forEach((ax) => {
      dashPositions.push([ax - 0.16, z, 0], [ax + 0.16, z, 0]);
      edgePositions.push([ax - 4.65, z, 0], [ax + 4.65, z, 0]);
    });
  }
  for (let x = -154; x <= 154; x += 4.5) {
    AV_Z.forEach((az) => {
      dashPositions.push([x, az - 0.16, Math.PI / 2], [x, az + 0.16, Math.PI / 2]);
      edgePositions.push([x, az - 4.65, Math.PI / 2], [x, az + 4.65, Math.PI / 2]);
    });
  }
  const dashInst = new THREE.InstancedMesh(dashGeo, lineYellowMat, dashPositions.length);
  dashPositions.forEach(([dx, dz, rot], idx) => {
    dummy.position.set(dx, 0.072, dz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dashInst.setMatrixAt(idx, dummy.matrix);
  });
  const edgeInst = new THREE.InstancedMesh(edgeGeo, lineWhiteMat, edgePositions.length);
  edgePositions.forEach(([ex, ez, rot], idx) => {
    dummy.position.set(ex, 0.072, ez);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    edgeInst.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(dashInst, edgeInst);

  // 8 Concrete Urban Road Bridges spanning the creek on all East-West Boulevards
  AV_Z.forEach((bz) => {
    const bx = creekCenterX(bz);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 17.6), concreteMat);
    slab.position.set(bx, -0.02, bz);
    slab.receiveShadow = true;
    scene.add(slab);
    [-5.35, 5.35].forEach((oz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.82, 0.28), concreteMat);
      rail.position.set(bx, 0.46, bz + oz);
      rail.castShadow = true;
      scene.add(rail);
    });
  });

  // Crosswalk zebra stripes + tactile curb ramps & storm drain grates
  const cwGeo = new THREE.BoxGeometry(0.52, 0.012, 2.8);
  const cwSpots: [number, number, number][] = [];
  [-58, -22.5, 23.5, 58].forEach((cx) => {
    [-56, -20, 20, 56].forEach((cz) => {
      cwSpots.push([cx, cz - 6.6, 0], [cx, cz + 6.6, 0], [cx - 6.6, cz, Math.PI / 2], [cx + 6.6, cz, Math.PI / 2]);
    });
  });
  cwSpots.forEach(([cx, cz, rot]) => {
    for (let s = -3; s <= 3; s++) {
      const stripe = new THREE.Mesh(cwGeo, lineWhiteMat);
      stripe.rotation.y = rot;
      stripe.position.set(
        cx + (rot === 0 ? s * 1.1 : 0),
        0.072,
        cz + (rot !== 0 ? s * 1.1 : 0)
      );
      scene.add(stripe);
    }
    const tactile = new THREE.Mesh(
      new THREE.BoxGeometry(rot === 0 ? 7.4 : 0.45, 0.018, rot === 0 ? 0.45 : 7.4),
      tactileMat
    );
    tactile.position.set(cx, 0.075, cz + (rot === 0 ? 2.0 : 0));
    const grate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.55), drainMat);
    grate.position.set(cx + (rot === 0 ? 4.4 : 0), 0.07, cz + (rot !== 0 ? 4.4 : 0));
    scene.add(tactile, grate);
  });

  // Synchronized 3D Traffic Signal Poles at key Central & Mid intersections
  const poleMat = new THREE.MeshStandardMaterial({color: 0x1e293b, metalness: 0.78, roughness: 0.28});
  const nsGreenMat = new THREE.MeshStandardMaterial({color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.2});
  const nsRedMat = new THREE.MeshStandardMaterial({color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.1});
  const ewGreenMat = new THREE.MeshStandardMaterial({color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.1});
  const ewRedMat = new THREE.MeshStandardMaterial({color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.2});
  const amberSigMat = new THREE.MeshStandardMaterial({color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.1});

  const signalIntersections: [number, number][] = [
    [-22.5, -20],
    [23.5, -20],
    [-22.5, 20],
    [23.5, 20],
    [-58, -20],
    [58, 20],
  ];
  signalIntersections.forEach(([ix, iz]) => {
    // NW corner pole controlling NS & EW visibility
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.2, 8), poleMat);
    mast.position.set(ix - 5.9, 2.6, iz - 5.9);
    const armEW = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.12), poleMat);
    armEW.position.set(ix - 4.0, 5.05, iz - 5.9);
    const headNS = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, 0.34), poleMat);
    headNS.position.set(ix - 2.6, 4.75, iz - 5.9);
    const lensR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), nsRedMat);
    lensR.position.set(ix - 2.6, 5.05, iz - 5.71);
    const lensY = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), amberSigMat);
    lensY.position.set(ix - 2.6, 4.75, iz - 5.71);
    const lensG = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), nsGreenMat);
    lensG.position.set(ix - 2.6, 4.45, iz - 5.71);

    const armNS = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.8), poleMat);
    armNS.position.set(ix - 5.9, 5.05, iz - 4.0);
    const headEW = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.05, 0.45), poleMat);
    headEW.position.set(ix - 5.9, 4.75, iz - 2.6);
    const lensER = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), ewRedMat);
    lensER.position.set(ix - 5.71, 5.05, iz - 2.6);
    const lensEG = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), ewGreenMat);
    lensEG.position.set(ix - 5.71, 4.45, iz - 2.6);
    scene.add(mast, armEW, headNS, lensR, lensY, lensG, armNS, headEW, lensER, lensEG);
  });

  // 4. Urban Streetlamps & Bus Stop Shelters along Wide Sidewalks
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.95,
  });
  const shelterGlassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.1,
    transparent: true,
    opacity: 0.55,
  });
  const lampCoords: [number, number][] = [];
  [-28.8, -16.2, 17.2, 29.8, -64.2, -51.8, 51.8, 64.2, -104.2, -91.8, 91.8, 104.2].forEach((lx) => {
    [-118, -76, -38, -8, 8, 38, 76, 118].forEach((lz) => lampCoords.push([lx, lz]));
  });
  lampCoords.forEach(([lx, lz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.6, 8), poleMat);
    post.position.set(lx, 2.3, lz);
    post.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bulbMat);
    head.position.set(lx, 4.65, lz);
    scene.add(post, head);
  });

  // Stylish glass bus stop shelters on major promenades
  [
    [-15.8, -8.5, Math.PI / 2],
    [16.8, 8.5, -Math.PI / 2],
    [-64.8, -10.5, Math.PI / 2],
    [64.8, 10.5, -Math.PI / 2],
  ].forEach(([bx, bz, rot]) => {
    const sg = new THREE.Group();
    sg.position.set(bx, 0.05, bz);
    sg.rotation.y = rot;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 1.3), poleMat);
    roof.position.y = 2.38;
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 0.08), shelterGlassMat);
    back.position.set(0, 1.2, -0.52);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.45), poleMat);
    bench.position.set(0, 0.25, -0.15);
    sg.add(roof, back, bench);
    scene.add(sg);
  });

  // 5. Grand Public Plazas, Parks, Tiered Fountains & Monumental Sculptures
  const plazaMosaicMat = new THREE.MeshStandardMaterial({
    map: tex.plazaMosaic,
    bumpMap: tex.plazaBump,
    bumpScale: 0.025,
    roughness: 0.72,
  });
  const cobbleMat = new THREE.MeshStandardMaterial({
    map: tex.cobblestone,
    bumpMap: tex.cobblestoneBump,
    bumpScale: 0.035,
    roughness: 0.85,
  });
  const marbleMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    bumpMap: tex.limestoneBump,
    bumpScale: 0.018,
    color: 0xf1ede4,
    roughness: 0.65,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    map: tex.bronzePatina,
    roughness: 0.34,
    metalness: 0.78,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.24,
    metalness: 0.88,
  });
  const plazaWaterMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.28,
    roughness: 0.08,
    metalness: 0.22,
  });
  const plazaWoodMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.02,
    roughness: 0.76,
  });
  const flowerBedMat = new THREE.MeshStandardMaterial({
    map: tex.foliage,
    color: 0x16a34a,
    roughness: 0.8,
  });

  const fountainJets: THREE.Mesh[] = [];

  CITY_PLAZAS.forEach((plaza) => {
    const pg = new THREE.Group();
    pg.position.set(plaza.x, 0.02, plaza.z);

    if (plaza.style === 'sculpture_fountain') {
      // Gran Plaza de la Escultura: Travertine Mosaic Esplanade + Tiered Fountain + Monumental Bronze Eco-Spiral
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(plaza.width, 0.14, plaza.depth),
        plazaMosaicMat
      );
      deck.position.y = 0.07;
      deck.receiveShadow = true;
      pg.add(deck);

      // Circular stepped marble fountain basin
      const basinWall = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.34, 12, 32),
        marbleMat
      );
      basinWall.rotation.x = Math.PI / 2;
      basinWall.position.y = 0.42;
      const waterPool = new THREE.Mesh(
        new THREE.CylinderGeometry(4.0, 4.0, 0.26, 32),
        plazaWaterMat
      );
      waterPool.position.y = 0.34;
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.48, 1.55, 16),
        marbleMat
      );
      plinth.position.y = 0.92;
      plinth.castShadow = true;
      pg.add(basinWall, waterPool, plinth);

      // Monumental Bronze Eco-Spiral Sculpture ("Monumento Espiral Tierra Viva")
      const spiral = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.12, 0.24, 96, 14, 2, 3),
        bronzeMat
      );
      spiral.position.y = 3.15;
      spiral.castShadow = true;
      const haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.09, 12, 36),
        goldAccentMat
      );
      haloRing.position.y = 3.15;
      haloRing.rotation.x = 0.45;
      pg.add(spiral, haloRing);

      // Animated shimmering water jets around the fountain
      for (let j = 0; j < 8; j++) {
        const ang = (j / 8) * Math.PI * 2;
        const jet = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 1.45, 8),
          plazaWaterMat
        );
        jet.position.set(Math.cos(ang) * 2.55, 0.92, Math.sin(ang) * 2.55);
        pg.add(jet);
        fountainJets.push(jet);
      }
    } else if (plaza.style === 'lake_garden') {
      // Parque del Lago: Cobblestone esplanade + Ornamental Pond + Arco Monumental del Agua Pura + Timber Gazebo
      const cobbleDeck = new THREE.Mesh(
        new THREE.BoxGeometry(plaza.width, 0.12, plaza.depth),
        cobbleMat
      );
      cobbleDeck.position.y = 0.06;
      cobbleDeck.receiveShadow = true;
      const lakeWall = new THREE.Mesh(
        new THREE.BoxGeometry(11.6, 0.34, 8.6),
        marbleMat
      );
      lakeWall.position.set(0.8, 0.2, 0);
      const lakeWater = new THREE.Mesh(
        new THREE.PlaneGeometry(10.8, 7.8),
        plazaWaterMat
      );
      lakeWater.rotation.x = -Math.PI / 2;
      lakeWater.position.set(0.8, 0.38, 0);
      pg.add(cobbleDeck, lakeWall, lakeWater);

      // Monumental Steel & Bronze Leaf-Arch Sculpture
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(2.55, 0.22, 12, 32, Math.PI),
        bronzeMat
      );
      arch.position.set(0.8, 0.45, 0);
      arch.castShadow = true;
      const orbLeaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.55, 1),
        goldAccentMat
      );
      orbLeaf.position.set(0.8, 3.0, 0);
      pg.add(arch, orbLeaf);

      // Gazebo Pavilion on west side of park
      const gzFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 0.2, 8), plazaWoodMat);
      gzFloor.position.set(-6.8, 0.22, 5.4);
      const gzRoof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.35, 8), plazaWoodMat);
      gzRoof.position.set(-6.8, 3.35, 5.4);
      gzRoof.castShadow = true;
      pg.add(gzFloor, gzRoof);
      for (let gp = 0; gp < 4; gp++) {
        const ang = (gp / 4) * Math.PI * 2 + Math.PI / 4;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 2.55, 8), plazaWoodMat);
        post.position.set(-6.8 + Math.cos(ang) * 1.9, 1.5, 5.4 + Math.sin(ang) * 1.9);
        pg.add(post);
      }

      // Fountain jets in ornamental pond
      [-2.0, 3.6].forEach((jx) => {
        const jet = new THREE.Mesh(new THREE.ConeGeometry(0.15, 1.55, 8), plazaWaterMat);
        jet.position.set(jx, 1.05, 0);
        pg.add(jet);
        fountainJets.push(jet);
      });
    } else if (plaza.style === 'clock_plaza') {
      // Plaza Cívica del Reloj Norte: Radial Mosaic + Monumental 11m Civic Clock-Tower Obelisk
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(plaza.width, 0.14, plaza.depth),
        plazaMosaicMat
      );
      deck.position.y = 0.07;
      deck.receiveShadow = true;
      const steps = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.42, 6.4), marbleMat);
      steps.position.y = 0.28;
      const towerBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 6.8, 2.5), marbleMat);
      towerBase.position.y = 3.6;
      towerBase.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.2, 4), bronzeMat);
      spire.rotation.y = Math.PI / 4;
      spire.position.y = 8.6;
      spire.castShadow = true;
      pg.add(deck, steps, towerBase, spire);

      // 4 glowing clock dials
      const dialMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 0.65,
      });
      [
        [0, 5.6, 1.28, 0],
        [0, 5.6, -1.28, Math.PI],
        [1.28, 5.6, 0, Math.PI / 2],
        [-1.28, 5.6, 0, -Math.PI / 2],
      ].forEach(([dx, dy, dz, rot]) => {
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.08, 20), dialMat);
        dial.rotation.x = Math.PI / 2;
        dial.rotation.z = rot;
        dial.position.set(dx, dy, dz);
        pg.add(dial);
      });
    } else {
      // Pocket Parks: Cobblestone paths, Pergola, Sculpture & Flower Planters
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(plaza.width, 0.1, plaza.depth), cobbleMat);
      lawn.position.y = 0.05;
      lawn.receiveShadow = true;
      const garden = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.18, 11.0), flowerBedMat);
      garden.position.y = 0.14;
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 1.2, 12), marbleMat);
      plinth.position.y = 0.72;
      const statue = new THREE.Mesh(new THREE.TorusKnotGeometry(0.82, 0.19, 64, 12, 2, 3), bronzeMat);
      statue.position.y = 2.25;
      statue.castShadow = true;
      pg.add(lawn, garden, plinth, statue);
    }

    // Corner benches & landscaped planters on every plaza
    [
      [-7.2, -7.2],
      [7.2, -7.2],
      [-7.2, 7.2],
      [7.2, 7.2],
    ].forEach(([bx, bz]) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.46, 0.64), plazaWoodMat);
      bench.position.set(bx, 0.35, bz);
      bench.castShadow = true;
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 1.5), marbleMat);
      planter.position.set(bx * 0.96, 0.32, bz * 0.62);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), flowerBedMat);
      bush.position.set(bx * 0.96, 0.85, bz * 0.62);
      pg.add(bench, planter, bush);
    });

    scene.add(pg);
  });

  // 6. Architectural Super-City Skyline (64 Varied Non-Generative Buildings across 8x8 City)
  const skylineSpecs: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    'setback_glass' | 'mansard_brick' | 'limestone_civic' | 'atrium_modern' | 'courtyard_res',
  ][] = [
    // Inner-Mid West & East Residential/Office Fill
    [-42.0, -76.0, -Math.PI / 2, 11.4, 21.0, 8.2, 0xb86d4f, 0xb45309, 0x7c2d12, 'mansard_brick'],
    [-39.5, -38.0, Math.PI / 2, 10.6, 17.5, 7.8, 0x3b6ea5, 0x0369a1, 0x1e293b, 'atrium_modern'],
    [-40.0, 82.0, Math.PI, 10.8, 19.2, 7.8, 0x457b6c, 0x0f766e, 0x334155, 'setback_glass'],
    [40.0, -76.0, 0, 11.2, 22.4, 8.2, 0x26415e, 0x0284c7, 0x1e293b, 'setback_glass'],
    [0.0, 76.0, Math.PI, 13.5, 20.5, 8.6, 0x5c6f7e, 0x0f766e, 0x334155, 'limestone_civic'],
    // West Corridor (x = -78..-84, avoiding Bank (-72.8,-38), Plaza (-78,0), Gym (-72.8,38), Park (-78,76))
    [-78.0, -76.0, 0, 12.2, 24.5, 8.8, 0x26415e, 0x0284c7, 0x1e293b, 'setback_glass'],
    [-83.0, -38.0, -Math.PI / 2, 8.6, 19.8, 8.2, 0xc87456, 0xbe123c, 0x475569, 'courtyard_res'],
    [-83.0, 38.0, -Math.PI / 2, 8.6, 21.4, 8.2, 0x426796, 0x1d4ed8, 0x334155, 'mansard_brick'],
    // East Corridor (x = 78..82, avoiding Parque del Lago (78,0) and Parque Noreste (78,-76))
    [78.0, -38.0, -Math.PI / 2, 11.4, 23.0, 8.6, 0x2f6f8f, 0x0284c7, 0x1e293b, 'atrium_modern'],
    [78.0, 38.0, -Math.PI / 2, 11.4, 21.2, 8.6, 0xc96f4b, 0xb45309, 0x7c2d12, 'courtyard_res'],
    [78.0, 76.0, Math.PI, 12.0, 22.8, 8.8, 0x4f6d9a, 0x1d4ed8, 0x1e293b, 'setback_glass'],
    // Outer Ring 3 & Ring 4 Boulevard Skyline (x = ±118, z = ±118)
    [-120, -76, Math.PI / 2, 11.8, 25.0, 9.2, 0x2f6f8f, 0x0284c7, 0x1e293b, 'setback_glass'],
    [-120, 0, Math.PI / 2, 12.2, 27.5, 9.4, 0x1e3a5f, 0x0ea5e9, 0x0f172a, 'atrium_modern'],
    [-120, 38, Math.PI / 2, 11.6, 21.5, 9.0, 0xb86442, 0xb45309, 0x7c2d12, 'mansard_brick'],
    [-120, 76, Math.PI / 2, 11.8, 23.8, 9.2, 0x457b6c, 0x047857, 0x334155, 'courtyard_res'],
    [-120, -118, Math.PI / 4, 12.4, 26.0, 9.2, 0x36648b, 0x0369a1, 0x1e293b, 'setback_glass'],
    [-120, 118, (Math.PI * 3) / 4, 12.4, 24.0, 9.2, 0xa64933, 0x9a3412, 0x7c2d12, 'mansard_brick'],
    [120, -118, -Math.PI / 4, 12.4, 26.5, 9.2, 0x26415e, 0x0284c7, 0x1e293b, 'setback_glass'],
    [120, -76, -Math.PI / 2, 11.8, 24.4, 9.2, 0xc96f4b, 0xb45309, 0x7c2d12, 'mansard_brick'],
    [120, -38, -Math.PI / 2, 12.0, 27.0, 9.4, 0x1e3a5f, 0x38bdf8, 0x0f172a, 'atrium_modern'],
    [120, 0, -Math.PI / 2, 12.2, 25.5, 9.4, 0x2a7b6f, 0x0f766e, 0x334155, 'limestone_civic'],
    [120, 38, -Math.PI / 2, 11.8, 22.0, 9.0, 0xd99b43, 0x9a3412, 0x7c2d12, 'courtyard_res'],
    [120, 76, -Math.PI / 2, 11.8, 26.2, 9.2, 0x36648b, 0x0369a1, 0x1e293b, 'setback_glass'],
    [120, 118, (-Math.PI * 3) / 4, 12.4, 24.8, 9.2, 0x457b6c, 0x047857, 0x334155, 'atrium_modern'],
    [-78, -118, 0, 12.8, 24.0, 9.2, 0x3b7a6c, 0x0f766e, 0x334155, 'atrium_modern'],
    [-40, -118, 0, 12.8, 27.5, 9.2, 0xc87456, 0xb91c1c, 0x7c2d12, 'mansard_brick'],
    [-2, -118, 0, 13.0, 29.5, 9.4, 0x1e3a5f, 0x0ea5e9, 0x0f172a, 'setback_glass'],
    [40, -118, 0, 12.8, 24.2, 9.2, 0xe0a54b, 0xd97706, 0x7c2d12, 'courtyard_res'],
    [78, -118, 0, 12.8, 22.8, 9.2, 0x426796, 0x1d4ed8, 0x334155, 'limestone_civic'],
    [-78, 118, Math.PI, 12.8, 24.6, 9.2, 0x2f6f8f, 0x0284c7, 0x1e293b, 'setback_glass'],
    [-40, 118, Math.PI, 12.8, 25.8, 9.2, 0xd67c63, 0xbe123c, 0x475569, 'mansard_brick'],
    [-2, 118, Math.PI, 13.0, 28.4, 9.4, 0x1e3a5f, 0x38bdf8, 0x0f172a, 'atrium_modern'],
    [40, 118, Math.PI, 12.8, 23.0, 9.2, 0x3e8875, 0x047857, 0x475569, 'courtyard_res'],
    [78, 118, Math.PI, 12.8, 25.2, 9.2, 0xc96f4b, 0xb45309, 0x7c2d12, 'limestone_civic'],
    // Ring 4 Distant Metro Horizon (clear of Mundo Aventura, Olas del Sol & South Beachfront Bay!)
    [-158, -76, Math.PI / 2, 13.0, 24.0, 10.0, 0xb86442, 0x9a3412, 0x7c2d12, 'mansard_brick'],
    [-158, -38, Math.PI / 2, 13.0, 31.0, 10.0, 0x1e3a5f, 0x0ea5e9, 0x0f172a, 'atrium_modern'],
    [-158, 0, Math.PI / 2, 13.5, 34.0, 10.5, 0x3b6ea5, 0x0369a1, 0x1e293b, 'setback_glass'],
    [-158, 38, Math.PI / 2, 13.0, 26.5, 10.0, 0x457b6c, 0x0f766e, 0x334155, 'courtyard_res'],
    [-158, 76, Math.PI / 2, 13.0, 28.0, 10.0, 0xc27b56, 0xb45309, 0x7c2d12, 'mansard_brick'],
    [-158, 118, Math.PI / 2, 13.0, 25.0, 10.0, 0x2f6f8f, 0x0284c7, 0x1e293b, 'limestone_civic'],
    [158, -118, -Math.PI / 2, 13.0, 28.5, 10.0, 0x36648b, 0x0369a1, 0x1e293b, 'setback_glass'],
    [158, -76, -Math.PI / 2, 13.0, 25.5, 10.0, 0xc86446, 0xb45309, 0x7c2d12, 'mansard_brick'],
    [158, -38, -Math.PI / 2, 13.0, 30.0, 10.0, 0x1e3a5f, 0x38bdf8, 0x0f172a, 'atrium_modern'],
    [158, 0, -Math.PI / 2, 13.5, 32.5, 10.5, 0x2a7b6f, 0x0f766e, 0x334155, 'limestone_civic'],
    [158, 38, -Math.PI / 2, 13.0, 24.5, 10.0, 0xa64933, 0x9a3412, 0x7c2d12, 'courtyard_res'],
    [158, 76, -Math.PI / 2, 13.0, 29.0, 10.0, 0x426796, 0x1d4ed8, 0x334155, 'setback_glass'],
    [-118, -158, 0, 13.5, 28.0, 10.0, 0x26415e, 0x0284c7, 0x1e293b, 'setback_glass'],
    [-78, -158, 0, 13.5, 31.0, 10.0, 0xc87456, 0xb91c1c, 0x7c2d12, 'mansard_brick'],
    [-40, -158, 0, 13.5, 33.5, 10.0, 0x1e3a5f, 0x0ea5e9, 0x0f172a, 'atrium_modern'],
    [40, -158, 0, 13.5, 29.0, 10.0, 0x457b6c, 0x0f766e, 0x334155, 'courtyard_res'],
    [78, -158, 0, 13.5, 26.5, 10.0, 0xe0a54b, 0xd97706, 0x7c2d12, 'limestone_civic'],
    [118, -158, 0, 13.5, 28.5, 10.0, 0x36648b, 0x0369a1, 0x1e293b, 'setback_glass'],
  ];

  const baseStoneMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    bumpMap: tex.limestoneBump,
    bumpScale: 0.02,
    color: 0x64748b,
    roughness: 0.84,
  });
  const trimLightMat = new THREE.MeshStandardMaterial({
    map: tex.limestone,
    color: 0xf8fafc,
    roughness: 0.72,
  });
  const shopGlassMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.32,
    roughness: 0.1,
    metalness: 0.4,
  });
  const metalRailMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.72,
    roughness: 0.32,
  });

  skylineSpecs.forEach(([bx, bz, rotY, bw, bh, bd, facadeCol, canopyCol, roofCol, typology], idx) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    bGroup.rotation.y = rotY;

    const podiumH = 3.5;
    const podium = new THREE.Mesh(unitBoxGeo, baseStoneMat);
    podium.scale.set(bw + 0.4, podiumH, bd + 0.4);
    podium.position.y = podiumH / 2;
    podium.castShadow = true;
    podium.receiveShadow = true;
    bGroup.add(podium);

    const fZ = bd / 2 + 0.22;
    const storeGlass = new THREE.Mesh(unitBoxGeo, shopGlassMat);
    storeGlass.scale.set(bw * 0.78, 2.2, 0.12);
    storeGlass.position.set(0, 1.45, fZ);
    bGroup.add(storeGlass);

    const canopyMat = new THREE.MeshStandardMaterial({
      map: tex.awningStripe,
      color: canopyCol,
      roughness: 0.6,
    });
    const canopy = new THREE.Mesh(unitBoxGeo, canopyMat);
    canopy.scale.set(bw * 0.86, 0.16, 1.35);
    canopy.position.set(0, 2.9, fZ + 0.58);
    canopy.rotation.x = typology === 'atrium_modern' || typology === 'setback_glass' ? 0 : 0.22;
    bGroup.add(canopy);
    disposables.push(canopyMat);

    const isGlassBody = typology === 'setback_glass' || typology === 'atrium_modern';
    const shaftMat = new THREE.MeshStandardMaterial({
      map: isGlassBody
        ? tex.curtainGlass
        : typology === 'limestone_civic'
        ? tex.limestone
        : tex.buildingWindows,
      bumpMap: isGlassBody
        ? tex.curtainGlassBump
        : typology === 'limestone_civic'
        ? tex.limestoneBump
        : undefined,
      bumpScale: 0.024,
      emissiveMap: !isGlassBody && typology !== 'limestone_civic' ? tex.buildingWindowsEmissive : undefined,
      emissive: !isGlassBody && typology !== 'limestone_civic' ? 0xffffff : 0x000000,
      emissiveIntensity: 0.36,
      color: facadeCol,
      roughness: isGlassBody ? 0.18 : 0.62,
      metalness: isGlassBody ? 0.52 : 0.1,
    });
    const pierMat = new THREE.MeshStandardMaterial({
      map: typology === 'mansard_brick' ? tex.brickFacade : tex.limestone,
      color: facadeCol,
      roughness: 0.78,
    });
    const topRoofMat = new THREE.MeshStandardMaterial({
      map: isGlassBody ? tex.copperRoof : tex.roofTile,
      color: roofCol,
      roughness: 0.72,
    });

    const upperH = bh - podiumH;
    if (typology === 'setback_glass') {
      // Two-tier stepped Art-Deco glass & limestone tower
      const midH = upperH * 0.64;
      const topH = upperH * 0.36;
      const midShaft = new THREE.Mesh(unitBoxGeo, shaftMat);
      midShaft.scale.set(bw, midH, bd);
      midShaft.position.y = podiumH + midH / 2;
      midShaft.castShadow = true;
      midShaft.receiveShadow = true;
      const topShaft = new THREE.Mesh(unitBoxGeo, shaftMat);
      topShaft.scale.set(bw * 0.74, topH, bd * 0.74);
      topShaft.position.y = podiumH + midH + topH / 2;
      topShaft.castShadow = true;
      const spire = new THREE.Mesh(unitBoxGeo, metalRailMat);
      spire.scale.set(0.28, 3.2, 0.28);
      spire.position.y = bh + 1.6;
      bGroup.add(midShaft, topShaft, spire);
    } else if (typology === 'mansard_brick') {
      // Classic European brick residential building + sloped mansard slate roof
      const bodyH = upperH * 0.84;
      const shaft = new THREE.Mesh(unitBoxGeo, shaftMat);
      shaft.scale.set(bw, bodyH, bd);
      shaft.position.y = podiumH + bodyH / 2;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      const mansard = new THREE.Mesh(
        new THREE.CylinderGeometry(bw * 0.48, bw * 0.68, 2.8, 4),
        topRoofMat
      );
      mansard.rotation.y = Math.PI / 4;
      mansard.scale.set(1, 1, bd / bw);
      mansard.position.y = podiumH + bodyH + 1.4;
      mansard.castShadow = true;
      bGroup.add(shaft, mansard);
    } else if (typology === 'courtyard_res') {
      // Asymmetrical twin-wing L/U-shape complex with rooftop pergola
      const wingA = new THREE.Mesh(unitBoxGeo, shaftMat);
      wingA.scale.set(bw * 0.56, upperH, bd);
      wingA.position.set(-bw * 0.22, podiumH + upperH / 2, 0);
      wingA.castShadow = true;
      const wingB = new THREE.Mesh(unitBoxGeo, pierMat);
      wingB.scale.set(bw * 0.44, upperH * 0.72, bd * 0.85);
      wingB.position.set(bw * 0.28, podiumH + (upperH * 0.72) / 2, -bd * 0.06);
      wingB.castShadow = true;
      bGroup.add(wingA, wingB);
    } else if (typology === 'atrium_modern') {
      // Modern cantilevered glass facade with vertical architectural louvers
      const shaft = new THREE.Mesh(unitBoxGeo, shaftMat);
      shaft.scale.set(bw, upperH, bd);
      shaft.position.y = podiumH + upperH / 2;
      shaft.castShadow = true;
      for (let f = -2; f <= 2; f++) {
        const fin = new THREE.Mesh(unitBoxGeo, trimLightMat);
        fin.scale.set(0.24, upperH, 0.42);
        fin.position.set(f * (bw * 0.2), podiumH + upperH / 2, bd / 2 + 0.18);
        bGroup.add(fin);
      }
      const crown = new THREE.Mesh(unitBoxGeo, topRoofMat);
      crown.scale.set(bw * 0.72, 1.35, bd * 0.68);
      crown.position.y = bh + 0.68;
      bGroup.add(shaft, crown);
    } else {
      // Limestone civic tower with colonnade + corner piers + stepped pediment crown
      const shaft = new THREE.Mesh(unitBoxGeo, shaftMat);
      shaft.scale.set(bw, upperH, bd);
      shaft.position.y = podiumH + upperH / 2;
      shaft.castShadow = true;
      [-bw * 0.34, -bw * 0.12, bw * 0.12, bw * 0.34].forEach((cx) => {
        const col = new THREE.Mesh(unitBoxGeo, trimLightMat);
        col.scale.set(0.45, podiumH, 0.45);
        col.position.set(cx, podiumH / 2, fZ + 0.28);
        bGroup.add(col);
      });
      const crown = new THREE.Mesh(unitBoxGeo, topRoofMat);
      crown.scale.set(bw * 0.62, 1.8, bd * 0.58);
      crown.position.set(idx % 2 === 0 ? -0.4 : 0.4, bh + 0.9, 0);
      bGroup.add(shaft, crown);
    }

    // Corner masonry piers & projecting residential balconies
    [
      [-bw / 2, bd / 2],
      [bw / 2, bd / 2],
      [-bw / 2, -bd / 2],
      [bw / 2, -bd / 2],
    ].forEach(([px, pz]) => {
      const pier = new THREE.Mesh(unitBoxGeo, pierMat);
      pier.scale.set(0.62, bh * 0.85, 0.62);
      pier.position.set(px, (bh * 0.85) / 2, pz);
      bGroup.add(pier);
    });
    if (typology === 'mansard_brick' || typology === 'courtyard_res') {
      for (let fy = 6.0; fy < bh - 3.5; fy += 3.5) {
        [-bw * 0.25, bw * 0.25].forEach((balX) => {
          const slab = new THREE.Mesh(unitBoxGeo, trimLightMat);
          slab.scale.set(2.3, 0.16, 0.86);
          slab.position.set(balX, fy, bd / 2 + 0.42);
          const rail = new THREE.Mesh(unitBoxGeo, metalRailMat);
          rail.scale.set(2.3, 0.62, 0.08);
          rail.position.set(balX, fy + 0.38, bd / 2 + 0.82);
          bGroup.add(slab, rail);
        });
      }
    }

    const cornice = new THREE.Mesh(unitBoxGeo, trimLightMat);
    cornice.scale.set(bw + 0.45, 0.34, bd + 0.45);
    cornice.position.y = bh + 0.17;
    bGroup.add(cornice);

    disposables.push(shaftMat, pierMat, topRoofMat);
    scene.add(bGroup);
  });

  // 7. Meandering Creek Water Surface (extended across 360m North-South) + River Rocks
  const waterGeo = new THREE.PlaneGeometry(4.6, 360, 14, 190);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const lx = wPos.getX(i);
    const lz = wPos.getZ(i);
    wPos.setX(i, creekCenterX(lz) + lx);
    wPos.setY(i, -0.34);
  }
  waterGeo.computeVertexNormals();
  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.18,
    transparent: true,
    opacity: 0.8,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  const rockGeo = new THREE.DodecahedronGeometry(0.32, 1);
  const rockMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    bumpMap: tex.stoneBump,
    bumpScale: 0.02,
    roughness: 0.85,
  });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, 56);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  for (let i = 0; i < 56; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const rz = -15.5 + i * 0.55;
    const rx = creekCenterX(rz) + side * (2.0 + ((i * 7) % 5) * 0.22);
    const ry = terrainHeight(rx, rz);
    dummy.position.set(rx, ry + 0.05, rz);
    dummy.scale.set(0.8 + (i % 3) * 0.45, 0.45 + (i % 2) * 0.25, 0.9 + (i % 3) * 0.3);
    dummy.rotation.set(i * 0.4, i * 1.1, 0);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  }
  rockInst.computeBoundingSphere();
  scene.add(rockInst);

  // 8. Natural Flagstone Garden Path inside the Eco-Park
  const pathGeo = new THREE.CylinderGeometry(0.62, 0.68, 0.07, 10);
  const pathPoints: [number, number][] = [];
  for (let z = -14; z <= 4; z += 1.45) pathPoints.push([3.1 + Math.sin(z * 0.25) * 0.35, z]);
  for (let x = -14; x <= 10; x += 1.45) pathPoints.push([x, -3.1 + Math.cos(x * 0.2) * 0.3]);
  const pathInst = new THREE.InstancedMesh(pathGeo, rockMat, pathPoints.length);
  pathPoints.forEach(([px, pz], i) => {
    const py = groundHeight(px, pz);
    dummy.position.set(px, py + 0.015, pz);
    dummy.scale.set(0.95 + (i % 3) * 0.12, 1, 0.85 + (i % 2) * 0.15);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.updateMatrix();
    pathInst.setMatrixAt(i, dummy.matrix);
  });
  pathInst.receiveShadow = true;
  pathInst.computeBoundingSphere();
  scene.add(pathInst);

  // 9. Timber & Solar Field Research Pavilion
  const cabin = new THREE.Group();
  const timberMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.015,
    roughness: 0.82,
  });
  const roofMat = new THREE.MeshStandardMaterial({color: 0x334155, roughness: 0.72, metalness: 0.25});
  const deckY = groundHeight(4.2, -11.5);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 4.2), timberMat);
  deck.position.set(4.2, deckY + 0.12, -11.5);
  deck.receiveShadow = true;
  cabin.add(deck);

  [
    [1.7, -13.2],
    [6.7, -13.2],
    [1.7, -9.8],
    [6.7, -9.8],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.0, 12), timberMat);
    post.position.set(px, deckY + 1.62, pz);
    post.castShadow = true;
    cabin.add(post);
  });

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 4.9), roofMat);
  roofLeft.position.set(2.75, deckY + 3.42, -11.5);
  roofLeft.rotation.z = 0.28;
  roofLeft.castShadow = true;
  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 4.9), roofMat);
  roofRight.position.set(5.65, deckY + 3.42, -11.5);
  roofRight.rotation.z = -0.28;
  roofRight.castShadow = true;

  const solarPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.08, 1.5),
    new THREE.MeshStandardMaterial({color: 0x0f172a, metalness: 0.85, roughness: 0.18})
  );
  solarPanel.position.set(5.55, deckY + 3.55, -11.5);
  solarPanel.rotation.z = -0.28;
  cabin.add(roofLeft, roofRight, solarPanel);
  scene.add(cabin);

  // 10. Perimeter Forest outside the Giant 8x8 Super-City (r = 176..192) + Boulevard Tree Planters
  const perimCount = 128;
  const planterCoords: [number, number][] = [];
  [-15.8, 16.8, -51.0, 51.0, -91.0, 91.0, -135.0, 135.0].forEach((tx) => {
    [-112, -68, -29, 0, 29, 68, 112].forEach((tz) => planterCoords.push([tx, tz]));
  });
  const totalTrees = perimCount + planterCoords.length;

  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.32, 3.4, 10);
  const trunkMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    bumpMap: tex.barkBump,
    bumpScale: 0.03,
    roughness: 0.92,
  });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, totalTrees);
  trunkInst.castShadow = true;

  const canopyGeo = new THREE.IcosahedronGeometry(1.75, 2);
  const canopyMat = new THREE.MeshStandardMaterial({
    map: tex.foliage,
    roughness: 0.82,
  });
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, totalTrees * 2);
  canopyInst.castShadow = true;
  const tint = new THREE.Color();

  for (let i = 0; i < totalTrees; i++) {
    let tx = 0;
    let tz = 0;
    let scaleH = 0.85;
    if (i < perimCount) {
      // Wrap perimeter forest along West, North, and East leaving the South Beachfront unobstructed
      const ang = Math.PI * 0.72 + (i / perimCount) * Math.PI * 1.56;
      const rad = 216 + (i % 4) * 4.5;
      tx = Math.cos(ang) * rad;
      tz = Math.sin(ang) * rad;
      scaleH = 0.95 + (i % 3) * 0.25;
    } else {
      const [px, pz] = planterCoords[i - perimCount];
      tx = px;
      tz = pz;
      scaleH = 0.74;
    }
    const ty = i < perimCount ? terrainHeight(tx, tz) : 0.04;

    dummy.position.set(tx, ty + 1.65 * scaleH, tz);
    dummy.scale.set(i < perimCount ? 1 : 0.72, scaleH, i < perimCount ? 1 : 0.72);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    tint.setHex(i % 2 === 0 ? 0x4b8f3c : 0x3b7832);

    dummy.position.set(tx, ty + 3.45 * scaleH, tz);
    dummy.scale.set((i < perimCount ? 1.15 : 0.85), 0.88 * (i < perimCount ? 1 : 0.82), (i < perimCount ? 1.1 : 0.85));
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i * 2, dummy.matrix);
    canopyInst.setColorAt(i * 2, tint);

    dummy.position.set(tx + Math.cos(i) * 0.65, ty + 4.05 * scaleH, tz + Math.sin(i) * 0.65);
    dummy.scale.set(i < perimCount ? 0.78 : 0.58, i < perimCount ? 0.72 : 0.54, i < perimCount ? 0.78 : 0.58);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i * 2 + 1, dummy.matrix);
    canopyInst.setColorAt(i * 2 + 1, tint);
  }
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  scene.add(trunkInst, canopyInst);

  // 11. Instanced Natural Grass Tufts inside the central Eco-Park clearing
  const grassCount = 340;
  const bladeGeo = new THREE.ConeGeometry(0.06, 0.36, 4);
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x5c9443,
    roughness: 0.78,
  });
  const grassInst = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
  let gIdx = 0;
  for (let i = 0; i < grassCount; i++) {
    const gx = Math.sin(i * 12.9898) * 14.5;
    const gz = Math.cos(i * 78.233) * 13.5;
    if (Math.abs(gx - creekCenterX(gz)) < 2.8) continue;
    const gy = terrainHeight(gx, gz);
    dummy.position.set(gx, gy + 0.16, gz);
    dummy.scale.set(1, 0.7 + (i % 4) * 0.25, 1);
    dummy.rotation.set(((i % 3) - 1) * 0.12, i * 0.6, ((i % 2) - 0.5) * 0.15);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gIdx, dummy.matrix);
    const isDryPatch = gz > 4 && gx < 5;
    tint.setHex(isDryPatch ? 0xb59c5c : 0x5c9443);
    grassInst.setColorAt(gIdx, tint);
    gIdx++;
  }
  grassInst.count = gIdx;
  grassInst.computeBoundingSphere();
  scene.add(grassInst);

  // 12. Timber Footbridge across the Creek inside the park
  const bridgeZ = 2.4;
  const bridgeX = creekCenterX(bridgeZ);
  const bridgeGroup = new THREE.Group();
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 1.8), timberMat);
  bridgeDeck.position.set(bridgeX, 0.14, bridgeZ);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  bridgeGroup.add(bridgeDeck);
  [-2.1, 0, 2.1].forEach((ox) => {
    [-0.82, 0.82].forEach((oz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.1, 8), timberMat);
      post.position.set(bridgeX + ox, 0.32, bridgeZ + oz);
      post.castShadow = true;
      bridgeGroup.add(post);
    });
  });
  [-0.82, 0.82].forEach((oz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.07, 0.07), timberMat);
    rail.position.set(bridgeX, 0.82, bridgeZ + oz);
    bridgeGroup.add(rail);
  });
  scene.add(bridgeGroup);

  for (let fx = -14; fx <= -4; fx += 2.5) {
    const fy = groundHeight(fx, -13.6);
    const fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.0, 8), timberMat);
    fPost.position.set(fx, fy + 0.5, -13.6);
    fPost.castShadow = true;
    scene.add(fPost);
    if (fx < -4) {
      const fRail = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 0.06), timberMat);
      fRail.position.set(fx + 1.25, fy + 0.78, -13.6);
      scene.add(fRail);
    }
  }

  // 13. Soft High-Altitude Cumulus Clouds spanning the Super-City sky
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.18,
    roughness: 0.96,
    transparent: true,
    opacity: 0.9,
  });
  const puffGeo = new THREE.SphereGeometry(2.8, 12, 10);
  for (let c = 0; c < 30; c++) {
    const cluster = new THREE.Group();
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      puff.position.set((p - 1) * 2.9, p === 1 ? 0.75 : 0, (p % 2) * 0.85);
      puff.scale.set(1.65, 0.58, 1.15);
      cluster.add(puff);
    }
    cluster.position.set(-235 + c * 16, 48 + (c % 4) * 4.0, -210 + ((c * 53) % 420));
    cloudsGroup.add(cluster);
  }
  scene.add(cloudsGroup);

  const {parkRideHandles, parkBoothHandles, parkGameHandles} = buildThemeParks(
    scene,
    tex,
    disposables
  );
  const beachHandle = buildBeachWorld(scene, tex, groundHeight, disposables);

  const updateTrafficLights = (nsGreen: boolean, isYellow: boolean) => {
    nsGreenMat.emissiveIntensity = nsGreen && !isYellow ? 1.5 : 0.08;
    nsRedMat.emissiveIntensity = !nsGreen ? 1.5 : 0.08;
    ewGreenMat.emissiveIntensity = !nsGreen && !isYellow ? 1.5 : 0.08;
    ewRedMat.emissiveIntensity = nsGreen ? 1.5 : 0.08;
    amberSigMat.emissiveIntensity = isYellow ? 1.6 : 0.08;
  };

  disposables.push(
    skyGeo,
    skyMat,
    sunSpriteMat,
    ridgeGeo,
    ridgeMat,
    terrainGeo,
    terrainMat,
    roadMat,
    sidewalkMat,
    curbStoneMat,
    tactileMat,
    lineYellowMat,
    lineWhiteMat,
    concreteMat,
    drainMat,
    swNSGeo,
    swEWGeo,
    rdNSGeo,
    rdEWGeo,
    dashGeo,
    edgeGeo,
    cwGeo,
    poleMat,
    bulbMat,
    shelterGlassMat,
    nsGreenMat,
    nsRedMat,
    ewGreenMat,
    ewRedMat,
    amberSigMat,
    plazaMosaicMat,
    cobbleMat,
    marbleMat,
    bronzeMat,
    goldAccentMat,
    plazaWaterMat,
    plazaWoodMat,
    flowerBedMat,
    baseStoneMat,
    trimLightMat,
    shopGlassMat,
    metalRailMat,
    unitBoxGeo,
    waterGeo,
    waterMat,
    rockGeo,
    rockMat,
    pathGeo,
    timberMat,
    roofMat,
    trunkGeo,
    trunkMat,
    canopyGeo,
    canopyMat,
    bladeGeo,
    bladeMat,
    puffGeo,
    cloudMat
  );

  return {
    cloudsGroup,
    waterMat,
    skyDome,
    skyMat,
    sunSprite,
    fountainJets,
    parkRideHandles,
    parkBoothHandles,
    parkGameHandles,
    beachHandle,
    updateTrafficLights,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
