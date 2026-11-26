import * as THREE from 'three';
import {BEACH_BOUNDS, BEACH_STATIONS} from './gameData';
import {createShopSignTexture, RealisticTexturePack} from './realisticTextures';

export interface SubmarineHandle {
  group: THREE.Group;
  hitBox: THREE.Mesh;
  dockPos: {x: number; y: number; z: number; yaw: number};
  setFloodlights: (on: boolean) => void;
  resetToDock: () => void;
  updateMotion: (
    fwd: number,
    steer: number,
    ascend: number,
    delta: number,
    groundHeight: (x: number, z: number) => number
  ) => void;
  getCockpitTransform: (outPos: THREE.Vector3) => {yaw: number; pitch: number; depth: number};
}

export interface BeachWorldHandle {
  group: THREE.Group;
  hitBoxes: THREE.Mesh[];
  submarine: SubmarineHandle;
  setTentRented: (rented: boolean) => void;
  update: (elapsed: number, delta: number, aimedObj: THREE.Object3D | null) => void;
}

interface SwimmingCreature {
  mesh: THREE.Group;
  tail: THREE.Mesh;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  baseY: number;
  speed: number;
  phase: number;
  bobAmp: number;
}

function buildBeachPalm(
  x: number,
  y: number,
  z: number,
  leanYaw: number,
  scale: number,
  trunkMat: THREE.Material,
  leafMat: THREE.Material
): THREE.Group {
  const palm = new THREE.Group();
  palm.position.set(x, y, z);
  palm.rotation.y = leanYaw;
  palm.scale.setScalar(scale);

  // Curved multi-segment trunk
  let curY = 0;
  let curZ = 0;
  for (let s = 0; s < 5; s++) {
    const segH = 1.25;
    const radTop = 0.2 - s * 0.02;
    const radBot = 0.23 - s * 0.02;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(radTop, radBot, segH, 8), trunkMat);
    seg.position.set(0, curY + segH * 0.5, curZ + s * 0.08);
    seg.rotation.x = 0.06 * (s + 1);
    seg.castShadow = true;
    palm.add(seg);
    curY += segH * 0.94;
    curZ += 0.08 * (s + 1);
  }

  const crown = new THREE.Group();
  crown.position.set(0, curY, curZ + 0.15);
  for (let f = 0; f < 7; f++) {
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = (f / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.7, 5), leafMat);
    frond.rotation.x = Math.PI * 0.62;
    frond.position.set(0, -0.15, 1.25);
    frond.castShadow = true;
    frondPivot.add(frond);
    crown.add(frondPivot);
  }
  palm.add(crown);
  return palm;
}

function buildCoastalKiosk(
  title: string,
  subtitle: string,
  x: number,
  y: number,
  z: number,
  rotY: number,
  accentHex: string,
  accentColor: number,
  hitKind: 'beach_kiosk' | 'beach_dive_shop',
  stationId: string,
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): {group: THREE.Group; hitBox: THREE.Mesh; beaconMat: THREE.MeshStandardMaterial} {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY;

  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.7});
  const stripeMat = new THREE.MeshStandardMaterial({map: tex.carnivalStripe, roughness: 0.6});
  const trimMat = new THREE.MeshStandardMaterial({color: accentColor, roughness: 0.35});
  const beaconMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.7,
  });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 4.2), woodMat);
  deck.position.y = 0.12;
  deck.receiveShadow = true;

  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 2.4), stripeMat);
  counterBase.position.y = 0.8;
  counterBase.castShadow = true;

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.12, 0.85), woodMat);
  counterTop.position.set(0, 1.42, 1.1);

  [-2.05, 2.05].forEach((px) => {
    [-1.05, 1.05].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.3, 8), woodMat);
      post.position.set(px, 2.45, pz);
      group.add(post);
    });
  });

  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.75, 1.35, 4), trimMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 4.15, 0);
  roof.castShadow = true;

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), beaconMat);
  beacon.position.set(0, 4.95, 0);

  const signTex = createShopSignTexture(title, subtitle, accentHex);
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.3,
  });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.82, 0.12), signMat);
  sign.position.set(0, 3.25, 1.25);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 4.0, 4.0),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 2.0, 0.2);
  hitBox.userData = {
    kind: hitKind,
    id: stationId,
    name: title,
    ringRadius: 2.8,
  };

  group.add(deck, counterBase, counterTop, roof, beacon, sign, hitBox);
  disposables.push(woodMat, stripeMat, trimMat, beaconMat, signMat);
  return {group, hitBox, beaconMat};
}

function buildVipBeachTents(
  x: number,
  y: number,
  z: number,
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): THREE.Group {
  const vip = new THREE.Group();
  vip.position.set(x, y, z);

  const woodMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.7});
  const canvasMat = new THREE.MeshStandardMaterial({color: 0xfef3c7, roughness: 0.65, side: THREE.DoubleSide});
  const stripeMat = new THREE.MeshStandardMaterial({map: tex.carnivalStripe, roughness: 0.6});
  const cushionMat = new THREE.MeshStandardMaterial({color: 0x0284c7, roughness: 0.55});
  const boardMat = new THREE.MeshStandardMaterial({color: 0xf97316, roughness: 0.3});

  [-3.8, 3.8].forEach((tx) => {
    const cabana = new THREE.Group();
    cabana.position.set(tx, 0, 0);

    // 4 bamboo corner poles
    [-1.4, 1.4].forEach((px) => {
      [-1.4, 1.4].forEach((pz) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.4, 8), woodMat);
        pole.position.set(px, 1.2, pz);
        pole.castShadow = true;
        cabana.add(pole);
      });
    });

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.35, 0.95, 4), canvasMat);
    canopy.rotation.y = Math.PI / 4;
    canopy.position.y = 2.75;
    canopy.castShadow = true;

    const valance = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.28, 3.0), stripeMat);
    valance.position.y = 2.28;

    // 2 beach loungers under each VIP tent
    [-0.65, 0.65].forEach((lx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 1.95), woodMat);
      frame.position.set(lx, 0.2, 0);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 1.5), cushionMat);
      cushion.position.set(lx, 0.35, -0.15);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.65), cushionMat);
      back.position.set(lx, 0.52, 0.72);
      back.rotation.x = -0.58;
      cabana.add(frame, cushion, back);
    });

    cabana.add(canopy, valance);
    vip.add(cabana);
  });

  // Surfboard planted in sand beside VIP tents
  const surfboard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.2, 0.12), boardMat);
  surfboard.position.set(0, 0.95, 0.8);
  surfboard.rotation.z = 0.14;
  surfboard.rotation.x = -0.18;
  vip.add(surfboard);

  disposables.push(woodMat, canvasMat, stripeMat, cushionMat, boardMat);
  return vip;
}

export function buildBeachWorld(
  scene: THREE.Scene,
  tex: RealisticTexturePack,
  groundHeight: (x: number, z: number) => number,
  disposables: {dispose: () => void}[]
): BeachWorldHandle {
  const group = new THREE.Group();
  const hitBoxes: THREE.Mesh[] = [];

  // =========================================================================
  // 1. PROMENADE CONNECTORS, BOARDWALK & WOODEN SUBMARINE PIER
  // =========================================================================
  const promenadeMat = new THREE.MeshStandardMaterial({
    map: tex.parkPaving,
    bumpMap: tex.parkPavingBump,
    bumpScale: 0.025,
    roughness: 0.78,
  });
  const boardwalkMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.028,
    roughness: 0.72,
  });
  const trunkMat = new THREE.MeshStandardMaterial({map: tex.bark, roughness: 0.9});
  const palmLeafMat = new THREE.MeshStandardMaterial({map: tex.foliage, color: 0x16a34a, roughness: 0.68});
  const metalMat = new THREE.MeshStandardMaterial({color: 0xe2e8f0, metalness: 0.7, roughness: 0.28});

  // Three paved walkways connecting South Avenue (z=140) to the beach boardwalk (z=151)
  [-58, 0, 58].forEach((wx) => {
    const link = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.08, 12.0), promenadeMat);
    link.position.set(wx, 0.04, 145.5);
    link.receiveShadow = true;
    group.add(link);
  });

  // Giant Timber Malecón Boardwalk spanning across the bay
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(276, 0.24, 4.6), boardwalkMat);
  boardwalk.position.set(0, 0.14, BEACH_BOUNDS.boardwalkZ);
  boardwalk.receiveShadow = true;
  group.add(boardwalk);

  // Wooden Ocean Pier leading from shore (z=154) out to Submarine Dock (z=185.5)
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.26, 32.5), boardwalkMat);
  pierDeck.position.set(0, 0.72, 169.5);
  pierDeck.castShadow = true;
  pierDeck.receiveShadow = true;
  group.add(pierDeck);

  // Support pilings down into the seafloor
  for (let pz = 156; pz <= 185; pz += 4.8) {
    [-2.05, 2.05].forEach((px) => {
      const floorY = groundHeight(px, pz);
      const pileH = Math.max(2.0, 0.72 - floorY + 0.6);
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, pileH, 8), trunkMat);
      pile.position.set(px, 0.72 - pileH / 2 + 0.1, pz);
      pile.castShadow = true;
      group.add(pile);
    });
  }

  // Pier lantern posts
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 0.9,
  });
  for (let lz = 158; lz <= 184; lz += 6.5) {
    [-2.2, 2.2].forEach((lx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.35, 8), boardwalkMat);
      post.position.set(lx, 1.45, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lanternMat);
      bulb.position.set(lx, 2.18, lz);
      group.add(post, bulb);
    });
  }

  // Beach entrance welcome arch at center boardwalk (x=0, z=151)
  const archTex = createShopSignTexture(
    'PLAYA BAHÍA ESMERALDA',
    'Olas · Buceo con Peces · Carpas VIP · Mini-Submarino',
    '#0284c7'
  );
  tex.disposables.push(archTex);
  const archSignMat = new THREE.MeshStandardMaterial({
    map: archTex,
    emissiveMap: archTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.28,
  });
  [-4.4, 4.4].forEach((ax) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 5.2, 10), boardwalkMat);
    col.position.set(ax, 2.6, 151.2);
    col.castShadow = true;
    group.add(col);
  });
  const archBoard = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.35, 0.45), archSignMat);
  archBoard.position.set(0, 5.0, 151.2);
  group.add(archBoard);

  // Tropical Palm Trees along the golden coastline
  const palmXs = [-122, -104, -84, -66, -44, -14, 14, 44, 66, 84, 104, 122];
  palmXs.forEach((px, idx) => {
    const pz = 155.5 + (idx % 3) * 2.2;
    const py = groundHeight(px, pz);
    group.add(buildBeachPalm(px, py - 0.08, pz, idx * 0.9, 0.92 + (idx % 3) * 0.14, trunkMat, palmLeafMat));
  });

  // =========================================================================
  // 2. BEACH SHOPS (CARPAS VIP KIOSK + TIENDA DE BUCEO CORAL AZUL)
  // =========================================================================
  const tentStation = BEACH_STATIONS.find((s) => s.kind === 'beach_tents')!;
  const diveStation = BEACH_STATIONS.find((s) => s.kind === 'beach_diving')!;

  const tentKiosk = buildCoastalKiosk(
    'CARPAS VIP & COCOS',
    'Alquiler Carpa · Ceviche · [E]',
    tentStation.x,
    groundHeight(tentStation.x, tentStation.z),
    tentStation.z,
    tentStation.rotY,
    tentStation.accentHex,
    0xf59e0b,
    'beach_kiosk',
    tentStation.id,
    tex,
    disposables
  );
  group.add(tentKiosk.group);
  hitBoxes.push(tentKiosk.hitBox);

  const vipTentGroup = buildVipBeachTents(
    -24.0,
    groundHeight(-24.0, 166.5),
    166.5,
    tex,
    disposables
  );
  vipTentGroup.visible = false;
  group.add(vipTentGroup);

  const diveShop = buildCoastalKiosk(
    'BUCEO CORAL AZUL',
    'Gafas Buceo · Aletas · Submarino [E]',
    diveStation.x,
    groundHeight(diveStation.x, diveStation.z),
    diveStation.z,
    diveStation.rotY,
    diveStation.accentHex,
    0x0284c7,
    'beach_dive_shop',
    diveStation.id,
    tex,
    disposables
  );
  // Display scuba tanks beside the dive shop
  const tankMat = new THREE.MeshStandardMaterial({color: 0xfacc15, metalness: 0.45, roughness: 0.3});
  [-0.55, 0.55].forEach((ox) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.95, 10), tankMat);
    tank.position.set(2.9 + ox * 0.4, 0.65, 0.4);
    diveShop.group.add(tank);
  });
  group.add(diveShop.group);
  hitBoxes.push(diveShop.hitBox);

  // Public sun umbrellas along shore for visual richness
  const umbStemMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.7});
  const umbTopMat = new THREE.MeshStandardMaterial({map: tex.carnivalStripe, roughness: 0.6});
  [-72, -48, 48, 72, 95].forEach((ux) => {
    const uz = 165.0;
    const uy = groundHeight(ux, uz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.5, 8), umbStemMat);
    stem.position.set(ux, uy + 1.25, uz);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.68, 10), umbTopMat);
    cone.position.set(ux, uy + 2.5, uz);
    cone.castShadow = true;
    group.add(stem, cone);
  });

  // =========================================================================
  // 3. ANIMATED OCEAN WAVES SURFACE (VISIBLE BOTH ABOVE AND BELOW WATER)
  // =========================================================================
  const oceanGeo = new THREE.PlaneGeometry(278, 72, 72, 24);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanBaseY = new Float32Array(oceanGeo.attributes.position.count);
  const oceanPosAttr = oceanGeo.attributes.position;
  for (let i = 0; i < oceanPosAttr.count; i++) {
    oceanBaseY[i] = oceanPosAttr.getY(i);
  }
  const oceanMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x0ea5e9,
    roughness: 0.12,
    metalness: 0.14,
    transparent: true,
    opacity: 0.74,
    side: THREE.DoubleSide,
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(0, 0.02, 212.5); // spans z = 176.5 .. 248.5
  oceanMesh.receiveShadow = true;
  group.add(oceanMesh);

  // =========================================================================
  // 4. UNDERWATER CORAL REEFS, KELP FOREST, TREASURE CHEST & 28+ ANIMATED FISH
  // =========================================================================
  const coralColors = [0xf43f5e, 0xf97316, 0xa855f7, 0xfacc15, 0x14b8a6, 0xec4899];
  const coralMats = coralColors.map(
    (c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6})
  );
  const kelpMat = new THREE.MeshStandardMaterial({color: 0x15803d, roughness: 0.72});
  const coralClusterLocations = [
    [-75, 206], [-52, 214], [-34, 198], [-18, 218], [-8, 204], [12, 210], [26, 224],
    [45, 202], [68, 216], [92, 208], [-98, 212], [112, 218], [-42, 228], [58, 230],
    [-16, 234], [16, 196], [-62, 195], [36, 194], [82, 196], [-85, 226],
  ];

  const kelpBlades: THREE.Mesh[] = [];
  coralClusterLocations.forEach(([cx, cz], idx) => {
    const floorY = groundHeight(cx, cz);
    const cluster = new THREE.Group();
    cluster.position.set(cx, floorY, cz);

    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + idx * 0.5;
      const h = 0.65 + ((idx + b) % 4) * 0.35;
      const branch = new THREE.Mesh(
        new THREE.ConeGeometry(0.28 + b * 0.05, h, 7),
        coralMats[(idx + b) % coralMats.length]
      );
      branch.position.set(Math.cos(ang) * 0.55, h * 0.45, Math.sin(ang) * 0.55);
      branch.rotation.z = Math.cos(ang) * 0.25;
      cluster.add(branch);
    }

    // Add tall swaying kelp stalks next to corals
    for (let k = 0; k < 2; k++) {
      const kh = 2.4 + ((idx + k) % 3) * 1.1;
      const kelp = new THREE.Mesh(new THREE.BoxGeometry(0.22, kh, 0.08), kelpMat);
      kelp.position.set((k - 0.5) * 1.2, kh * 0.48, 0.8);
      cluster.add(kelp);
      kelpBlades.push(kelp);
    }
    group.add(cluster);
  });

  // Sunken Golden Treasure Chest on seafloor at (8, floor, 224)
  const chestY = groundHeight(8, 224);
  const chestMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.7});
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    metalness: 0.7,
    roughness: 0.25,
  });
  const chest = new THREE.Group();
  chest.position.set(8, chestY + 0.4, 224);
  chest.rotation.y = -0.4;
  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 1.0), chestMat);
  const chestLid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 10, 1, false, 0, Math.PI), goldMat);
  chestLid.rotation.z = Math.PI / 2;
  chestLid.position.set(0, 0.45, -0.2);
  chestLid.rotation.x = -0.45;
  const treasureGlow = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), goldMat);
  treasureGlow.position.set(0, 0.4, 0.1);
  chest.add(chestBox, chestLid, treasureGlow);
  group.add(chest);

  // 28 Animated Colorful 3D Fish + 3 Manta Rays
  const creatures: SwimmingCreature[] = [];
  const fishPalette = [0xf97316, 0xfacc15, 0x38bdf8, 0xf43f5e, 0xa855f7, 0x22d3ee, 0x4ade80];
  const fishMats = fishPalette.map(
    (c) => new THREE.MeshStandardMaterial({color: c, roughness: 0.35, metalness: 0.1})
  );
  const mantaMat = new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.4});

  for (let f = 0; f < 28; f++) {
    const fGroup = new THREE.Group();
    const scale = 0.75 + (f % 4) * 0.24;
    const mat = fishMats[f % fishMats.length];

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 10, 8), mat);
    body.scale.set(0.7, 0.95, 1.85);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2 * scale, 0.34 * scale, 4), mat);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.44 * scale;
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.1 * scale, 0.22 * scale, 4), mat);
    dorsal.position.set(0, 0.22 * scale, 0);

    fGroup.add(body, tail, dorsal);
    group.add(fGroup);

    const cx = -90 + (f % 7) * 30;
    const cz = 188 + Math.floor(f / 7) * 12;
    const floorHere = groundHeight(cx, cz);
    const baseY = THREE.MathUtils.clamp(floorHere + 1.4 + (f % 3) * 1.1, -9.5, -1.6);

    creatures.push({
      mesh: fGroup,
      tail,
      cx,
      cz,
      rx: 5.5 + (f % 4) * 2.5,
      rz: 3.5 + (f % 3) * 2.0,
      baseY,
      speed: 0.38 + (f % 5) * 0.12,
      phase: f * 0.7,
      bobAmp: 0.18,
    });
  }

  // 3 Giant Manta Rays gliding smoothly across deep water
  for (let m = 0; m < 3; m++) {
    const mGroup = new THREE.Group();
    const wings = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.22, 4), mantaMat);
    wings.scale.set(1.6, 1.0, 0.8);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.01, 1.6, 6), mantaMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -1.1;
    mGroup.add(wings, tail);
    group.add(mGroup);

    creatures.push({
      mesh: mGroup,
      tail,
      cx: (m - 1) * 44,
      cz: 215 + m * 6,
      rx: 18,
      rz: 9,
      baseY: -6.2 - m * 1.1,
      speed: 0.2,
      phase: m * 2.1,
      bobAmp: 0.35,
    });
  }

  // =========================================================================
  // 5. PLAYER-DRIVABLE MINI-SUBMARINO AMARILLO AT PIER (x=0, z=187.5)
  // =========================================================================
  const subGroup = new THREE.Group();
  const dockPos = {x: 0, y: -0.35, z: 187.5, yaw: Math.PI};
  subGroup.position.set(dockPos.x, dockPos.y, dockPos.z);
  subGroup.rotation.y = dockPos.yaw;

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.26,
    metalness: 0.35,
  });
  const subTrimMat = new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.4, metalness: 0.6});
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.45,
    roughness: 0.08,
  });
  const propMat = new THREE.MeshStandardMaterial({color: 0xd97706, metalness: 0.8, roughness: 0.25});
  const lampMat = new THREE.MeshBasicMaterial({color: 0xfef08a});

  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 2.2, 8, 16), hullMat);
  hull.rotation.x = Math.PI / 2;
  hull.castShadow = true;

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.88, 16, 12), domeMat);
  dome.position.set(0, 0.15, 1.35);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.72, 12), hullMat);
  tower.position.set(0, 1.05, -0.2);
  const periscope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 8), subTrimMat);
  periscope.position.set(0, 1.55, -0.15);

  const propGroup = new THREE.Group();
  propGroup.position.set(0, 0, -2.15);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.05), propMat);
    blade.rotation.z = (b / 3) * Math.PI * 2;
    propGroup.add(blade);
  }

  // Twin bow headlights + PointLight illuminating seabed
  [-0.55, 0.55].forEach((lx) => {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.28, 10), subTrimMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.set(lx, -0.28, 1.55);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), lampMat);
    lens.position.set(lx, -0.28, 1.7);
    subGroup.add(housing, lens);
  });

  const subLight = new THREE.PointLight(0xfef08a, 0, 24, 1.6);
  subLight.position.set(0, -0.2, 2.5);
  subGroup.add(subLight);

  const subSignTex = createShopSignTexture(
    'MINI-SUBMARINO AMARILLO',
    'Explora -11 m · [E] Abordar',
    '#eab308'
  );
  tex.disposables.push(subSignTex);
  const subSignMat = new THREE.MeshStandardMaterial({map: subSignTex});
  const subSign = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 0.12), subSignMat);
  subSign.position.set(0, 2.0, 185.3);
  group.add(subSign);

  const subHitBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 3.2, 5.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  subHitBox.position.set(0, 0.6, 0);
  subHitBox.userData = {
    kind: 'beach_sub_dock',
    id: 'BEACH-SUBMARINE',
    name: 'Mini-Submarino Amarillo',
    ringRadius: 3.0,
  };
  subGroup.add(hull, dome, tower, periscope, propGroup, subHitBox);
  group.add(subGroup);
  hitBoxes.push(subHitBox);

  scene.add(group);

  disposables.push(
    promenadeMat,
    boardwalkMat,
    trunkMat,
    palmLeafMat,
    metalMat,
    lanternMat,
    archSignMat,
    tankMat,
    umbStemMat,
    umbTopMat,
    oceanGeo,
    oceanMat,
    kelpMat,
    chestMat,
    goldMat,
    mantaMat,
    hullMat,
    subTrimMat,
    domeMat,
    propMat,
    lampMat,
    subSignMat,
    ...coralMats,
    ...fishMats
  );

  // Submarine live state
  let subX = dockPos.x;
  let subY = dockPos.y;
  let subZ = dockPos.z;
  let subYaw = dockPos.yaw;
  let subPitch = 0;
  let subSpeed = 0;

  const submarine: SubmarineHandle = {
    group: subGroup,
    hitBox: subHitBox,
    dockPos,
    setFloodlights: (on: boolean) => {
      subLight.intensity = on ? 6.5 : 0;
      lampMat.color.setHex(on ? 0xffffff : 0xfef08a);
    },
    resetToDock: () => {
      subX = dockPos.x;
      subY = dockPos.y;
      subZ = dockPos.z;
      subYaw = dockPos.yaw;
      subPitch = 0;
      subSpeed = 0;
      subGroup.position.set(subX, subY, subZ);
      subGroup.rotation.set(0, subYaw, 0);
    },
    updateMotion: (
      fwd: number,
      steer: number,
      ascend: number,
      delta: number,
      gh: (x: number, z: number) => number
    ) => {
      const targetSpd = fwd * 11.5;
      subSpeed += (targetSpd - subSpeed) * Math.min(1, delta * 3.5);
      subYaw += steer * delta * 1.45;

      const dirX = Math.sin(subYaw);
      const dirZ = Math.cos(subYaw);
      subX = THREE.MathUtils.clamp(subX + dirX * subSpeed * delta, -132, 132);
      subZ = THREE.MathUtils.clamp(subZ + dirZ * subSpeed * delta, 180.5, 236);

      const floorY = gh(subX, subZ);
      subY = THREE.MathUtils.clamp(subY + ascend * delta * 4.5, floorY + 1.15, 0.25);
      subPitch = THREE.MathUtils.clamp(-ascend * 0.14, -0.22, 0.22);

      subGroup.position.set(subX, subY, subZ);
      subGroup.rotation.set(subPitch, subYaw, 0);
      propGroup.rotation.z += delta * (4.0 + Math.abs(subSpeed) * 2.2);
    },
    getCockpitTransform: (outPos: THREE.Vector3) => {
      const fwdX = Math.sin(subYaw);
      const fwdZ = Math.cos(subYaw);
      outPos.set(subX + fwdX * 0.9, subY + 0.35, subZ + fwdZ * 0.9);
      return {
        yaw: subYaw + Math.PI,
        pitch: subPitch,
        depth: Math.max(0, -subY),
      };
    },
  };

  let waveTimer = 0;

  const update = (elapsed: number, delta: number, aimedObj: THREE.Object3D | null) => {
    // Animate ocean surface vertices cleanly without allocating
    waveTimer += delta;
    if (waveTimer >= 0.032) {
      waveTimer = 0;
      const posAttr = oceanGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const wave =
          Math.sin(vx * 0.14 + elapsed * 1.8) * 0.18 +
          Math.cos(vz * 0.24 - elapsed * 2.1) * 0.22;
        posAttr.setY(i, oceanBaseY[i] + wave);
      }
      posAttr.needsUpdate = true;
    }

    // Swim fish & manta rays
    for (let i = 0; i < creatures.length; i++) {
      const c = creatures[i];
      const a = elapsed * c.speed + c.phase;
      const nx = c.cx + Math.cos(a) * c.rx;
      const nz = c.cz + Math.sin(a) * c.rz;
      const dx = -Math.sin(a) * c.rx;
      const dz = Math.cos(a) * c.rz;
      c.mesh.position.set(nx, c.baseY + Math.sin(elapsed * 2.1 + c.phase) * c.bobAmp, nz);
      c.mesh.rotation.y = Math.atan2(dx, dz);
      c.tail.rotation.y = Math.sin(elapsed * 8.5 + c.phase) * 0.42;
    }

    // Sway kelp
    for (let k = 0; k < kelpBlades.length; k++) {
      kelpBlades[k].rotation.z = Math.sin(elapsed * 1.6 + k * 0.6) * 0.18;
    }

    // Subtle idle bobbing on submarine when moored
    if (Math.abs(subSpeed) < 0.05) {
      propGroup.rotation.z += delta * 1.5;
    }

    // Highlight aimed station beacons
    tentKiosk.beaconMat.emissiveIntensity =
      aimedObj === tentKiosk.hitBox ? 2.4 : 0.7 + Math.sin(elapsed * 3) * 0.25;
    diveShop.beaconMat.emissiveIntensity =
      aimedObj === diveShop.hitBox ? 2.4 : 0.7 + Math.sin(elapsed * 3 + 1) * 0.25;
  };

  return {
    group,
    hitBoxes,
    submarine,
    setTentRented: (rented: boolean) => {
      vipTentGroup.visible = rented;
    },
    update,
  };
}
