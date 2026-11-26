import * as THREE from 'three';
import {
  AMUSEMENT_PARK_BOUNDS,
  FAIRGROUND_GAME_STALLS,
  FairgroundGameStallSpec,
  FairgroundGameType,
  PARK_RIDES,
  ThemeParkKind,
  WATER_PARK_BOUNDS,
} from './gameData';
import {createShopSignTexture, RealisticTexturePack} from './realisticTextures';

export interface ThemeParkRideHandle {
  id: string;
  parkKind: ThemeParkKind;
  name: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  platformPos: {x: number; z: number; yaw: number};
  manualControl?: boolean;
  stepManual?: (throttle: number, delta: number) => void;
  getSeatTransform: (outPos: THREE.Vector3) => {yaw: number; pitch: number};
  update: (elapsed: number, delta: number, isAimed: boolean) => void;
}

export interface ParkBoothHandle {
  parkKind: ThemeParkKind;
  name: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  update: (elapsed: number, isAimed: boolean) => void;
}

export interface ParkGameStallHandle {
  id: string;
  parkKind: ThemeParkKind;
  gameType: FairgroundGameType;
  name: string;
  group: THREE.Group;
  hitBox: THREE.Mesh;
  update: (elapsed: number, isAimed: boolean) => void;
}

function addFencePerimeter(
  parent: THREE.Group,
  cx: number,
  cz: number,
  halfW: number,
  halfD: number,
  gateSide: 'east' | 'west',
  gateZ: number,
  gateHalfGap: number,
  postMat: THREE.Material,
  railMat: THREE.Material,
  bulbMat: THREE.Material
) {
  const postGeo = new THREE.CylinderGeometry(0.09, 0.11, 1.85, 8);
  const railGeo = new THREE.BoxGeometry(1, 0.09, 0.09);
  const bulbGeo = new THREE.SphereGeometry(0.11, 8, 8);

  // North & South fences
  [-1, 1].forEach((dirZ) => {
    const fz = cz + dirZ * halfD;
    for (let x = cx - halfW; x <= cx + halfW; x += 4.0) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(x, 0.92, fz);
      post.castShadow = true;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(x, 1.9, fz);
      parent.add(post, bulb);
    }
    const topRail = new THREE.Mesh(railGeo, railMat);
    topRail.scale.set(halfW * 2, 1, 1);
    topRail.position.set(cx, 1.5, fz);
    const midRail = new THREE.Mesh(railGeo, railMat);
    midRail.scale.set(halfW * 2, 1, 1);
    midRail.position.set(cx, 0.85, fz);
    parent.add(topRail, midRail);
  });

  // West & East fences (leave opening on gateSide around gateZ)
  [-1, 1].forEach((dirX) => {
    const fx = cx + dirX * halfW;
    const isGateEdge =
      (gateSide === 'east' && dirX > 0) || (gateSide === 'west' && dirX < 0);

    for (let z = cz - halfD + 4; z <= cz + halfD - 4; z += 4.0) {
      if (isGateEdge && Math.abs(z - gateZ) < gateHalfGap) continue;
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(fx, 0.92, z);
      post.castShadow = true;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(fx, 1.9, z);
      parent.add(post, bulb);
    }

    if (!isGateEdge) {
      const topRail = new THREE.Mesh(railGeo, railMat);
      topRail.rotation.y = Math.PI / 2;
      topRail.scale.set(halfD * 2, 1, 1);
      topRail.position.set(fx, 1.5, cz);
      const midRail = new THREE.Mesh(railGeo, railMat);
      midRail.rotation.y = Math.PI / 2;
      midRail.scale.set(halfD * 2, 1, 1);
      midRail.position.set(fx, 0.85, cz);
      parent.add(topRail, midRail);
    } else {
      const seg1Start = cz - halfD;
      const seg1End = gateZ - gateHalfGap;
      const seg2Start = gateZ + gateHalfGap;
      const seg2End = cz + halfD;
      [
        [seg1Start, seg1End],
        [seg2Start, seg2End],
      ].forEach(([a, b]) => {
        const len = Math.max(0.5, b - a);
        const mid = (a + b) / 2;
        const topRail = new THREE.Mesh(railGeo, railMat);
        topRail.rotation.y = Math.PI / 2;
        topRail.scale.set(len, 1, 1);
        topRail.position.set(fx, 1.5, mid);
        const midRail = new THREE.Mesh(railGeo, railMat);
        midRail.rotation.y = Math.PI / 2;
        midRail.scale.set(len, 1, 1);
        midRail.position.set(fx, 0.85, mid);
        parent.add(topRail, midRail);
      });
    }
  });
}

function buildEntranceArch(
  title: string,
  subtitle: string,
  x: number,
  z: number,
  facingEast: boolean,
  accentHex: string,
  accentColor: number,
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = facingEast ? Math.PI / 2 : -Math.PI / 2;

  const pillarMat = new THREE.MeshStandardMaterial({
    map: tex.carnivalStripe,
    roughness: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  const signTex = createShopSignTexture(title, subtitle, accentHex);
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.32,
  });

  [-3.8, 3.8].forEach((px) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 1.3), trimMat);
    base.position.set(px, 0.3, 0);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 5.4, 14), pillarMat);
    col.position.set(px, 3.0, 0);
    col.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.1, 12), trimMat);
    cap.position.set(px, 6.2, 0);
    g.add(base, col, cap);
  });

  const beam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.6, 0.8), trimMat);
  beam.position.set(0, 5.1, 0);
  beam.castShadow = true;
  const frontBoard = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.45), signMat);
  frontBoard.position.set(0, 5.1, 0.42);
  const backBoard = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.45), signMat);
  backBoard.position.set(0, 5.1, -0.42);
  backBoard.rotation.y = Math.PI;
  g.add(beam, frontBoard, backBoard);

  disposables.push(pillarMat, trimMat, signMat);
  return g;
}

function buildTicketBooth(
  parkKind: ThemeParkKind,
  title: string,
  subtitle: string,
  x: number,
  z: number,
  rotY: number,
  accentHex: string,
  accentColor: number,
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ParkBoothHandle {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const baseMat = new THREE.MeshStandardMaterial({
    map: tex.carnivalStripe,
    roughness: 0.6,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.4,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.55,
    roughness: 0.1,
  });
  const counterMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    roughness: 0.65,
  });
  const signTex = createShopSignTexture(title, subtitle, accentHex);
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.35,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.25, 2.3), baseMat);
  body.position.y = 0.63;
  body.castShadow = true;
  body.receiveShadow = true;

  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 0.65), counterMat);
  counter.position.set(0, 1.28, 1.15);

  const windowBox = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.35, 2.05), glassMat);
  windowBox.position.set(0, 1.92, 0);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.4, 4), trimMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 3.28, 0);
  roof.castShadow = true;

  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.62, 0.12), signMat);
  signBoard.position.set(0, 2.8, 1.22);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xfacc15,
    emissiveIntensity: 0.85,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), beaconMat);
  beacon.position.set(0, 4.05, 0);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 3.6, 3.1),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.8, 0.3);
  hitBox.userData = {
    kind: 'park_booth',
    parkKind,
    name: title,
    ringRadius: 2.1,
  };

  group.add(body, counter, windowBox, roof, signBoard, beacon, hitBox);
  disposables.push(baseMat, trimMat, glassMat, counterMat, signMat, beaconMat);

  const update = (elapsed: number, isAimed: boolean) => {
    beaconMat.emissiveIntensity = isAimed ? 2.4 : 0.75 + Math.sin(elapsed * 3.4) * 0.3;
  };

  return {parkKind, name: title, group, hitBox, update};
}

function buildFerrisWheel(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.58,
    roughness: 0.34,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xe11d48,
    emissiveIntensity: 0.25,
    roughness: 0.4,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
  });
  const platformMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    roughness: 0.72,
  });

  const basePad = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.45, 7.5), platformMat);
  basePad.position.y = 0.22;
  basePad.receiveShadow = true;
  group.add(basePad);

  const hubY = 10.2;
  const radius = 7.4;

  // Twin A-frame support towers
  [-2.1, 2.1].forEach((sz) => {
    [-3.6, 3.6].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 10.9, 10), steelMat);
      const ang = Math.atan2(-lx, hubY - 0.35);
      leg.position.set(lx * 0.5, hubY * 0.5 + 0.2, sz);
      leg.rotation.z = ang;
      leg.castShadow = true;
      group.add(leg);
    });
  });

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5.0, 14), hubMat);
  axle.rotation.x = Math.PI / 2;
  axle.position.y = hubY;
  group.add(axle);

  const wheelPivot = new THREE.Group();
  wheelPivot.position.y = hubY;
  group.add(wheelPivot);

  [-1.35, 1.35].forEach((rz) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.14, 10, 40), accentMat);
    rim.position.z = rz;
    wheelPivot.add(rim);
  });

  const gondolaCount = 10;
  const gondolas: THREE.Group[] = [];
  const cabinColors = [0x0284c7, 0x10b981, 0xf59e0b, 0xe11d48, 0x8b5cf6];

  for (let i = 0; i < gondolaCount; i++) {
    const theta = (i / gondolaCount) * Math.PI * 2;
    const gx = Math.cos(theta) * radius;
    const gy = Math.sin(theta) * radius;

    [-1.35, 1.35].forEach((sz) => {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, radius, 8), steelMat);
      spoke.position.set(gx * 0.5, gy * 0.5, sz);
      spoke.rotation.z = theta - Math.PI / 2;
      wheelPivot.add(spoke);
    });

    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), steelMat);
    crossbar.rotation.x = Math.PI / 2;
    crossbar.position.set(gx, gy, 0);
    wheelPivot.add(crossbar);

    const pod = new THREE.Group();
    pod.position.set(gx, gy, 0);
    const podMat = new THREE.MeshStandardMaterial({
      color: cabinColors[i % cabinColors.length],
      roughness: 0.45,
    });
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6), steelMat);
    hanger.position.y = -0.42;
    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 1.75), podMat);
    tub.position.y = -1.15;
    tub.castShadow = true;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.85), hubMat);
    canopy.position.y = -0.25;
    pod.add(hanger, tub, canopy);
    wheelPivot.add(pod);
    gondolas.push(pod);
    disposables.push(podMat);
  }

  const signTex = createShopSignTexture('RUEDA GIGANTE', 'Vista 18m · [E] Subir', '#e11d48');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.14), signMat);
  sign.position.set(0, 2.2, 4.1);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 4.8, 8.5),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 2.4, 0);
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 4.5,
  };
  group.add(hitBox);

  disposables.push(steelMat, accentMat, hubMat, platformMat, signMat);

  let angle = 0;
  const seatWorld = new THREE.Vector3();

  const update = (elapsed: number, delta: number, isAimed: boolean) => {
    angle += delta * 0.28;
    wheelPivot.rotation.z = angle;
    for (let i = 0; i < gondolas.length; i++) {
      gondolas[i].rotation.z = -angle;
    }
    hubMat.emissiveIntensity = isAimed ? 1.4 : 0.35 + Math.sin(elapsed * 2.5) * 0.15;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    gondolas[0].getWorldPosition(seatWorld);
    outPos.set(seatWorld.x, seatWorld.y - 0.82, seatWorld.z);
    return {yaw: 0, pitch: -0.08};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z + 5.2, yaw: 0},
    getSeatTransform,
    update,
  };
}

function buildRollerCoaster(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const railMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    metalness: 0.45,
    roughness: 0.35,
  });
  const postMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.5,
    roughness: 0.4,
  });
  const carMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    roughness: 0.35,
    metalness: 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({color: 0xfacc15, roughness: 0.4});

  const trackPts = [
    new THREE.Vector3(-8.2, 1.4, 6.2),
    new THREE.Vector3(-8.5, 4.8, 0.0),
    new THREE.Vector3(-7.5, 9.6, -6.2),
    new THREE.Vector3(0.0, 11.4, -7.8),
    new THREE.Vector3(7.6, 5.2, -5.8),
    new THREE.Vector3(8.6, 8.2, 0.6),
    new THREE.Vector3(6.8, 2.4, 6.4),
    new THREE.Vector3(0.0, 1.2, 7.2),
  ];
  const curve = new THREE.CatmullRomCurve3(trackPts, true, 'catmullrom', 0.5);
  const tubeGeo = new THREE.TubeGeometry(curve, 96, 0.22, 8, true);
  const trackMesh = new THREE.Mesh(tubeGeo, railMat);
  trackMesh.castShadow = true;
  group.add(trackMesh);

  // Support pillars
  for (let i = 0; i < 16; i++) {
    const p = curve.getPointAt(i / 16);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, p.y, 8), postMat);
    pillar.position.set(p.x, p.y / 2, p.z);
    pillar.castShadow = true;
    group.add(pillar);
  }

  // Station deck
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.5, 3.4),
    new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.75})
  );
  deck.position.set(0, 0.25, 7.2);
  group.add(deck);

  const signTex = createShopSignTexture('MONTAÑA RUSA', 'Ciclón Verde · [E] Subir', '#059669');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.9, 0.14), signMat);
  sign.position.set(0, 2.3, 9.0);
  group.add(sign);

  // 3-car coaster train
  const cars: THREE.Group[] = [];
  for (let c = 0; c < 3; c++) {
    const car = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 1.75), carMat);
    hull.position.y = 0.42;
    hull.castShadow = true;
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 0.4), trimMat);
    nose.position.set(0, 0.58, 0.75);
    car.add(hull, nose);
    group.add(car);
    cars.push(car);
  }

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(17.5, 6.0, 16.5),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 3.0, 0);
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 5.5,
  };
  group.add(hitBox);

  disposables.push(tubeGeo, railMat, postMat, carMat, trimMat, signMat);

  let tProg = 0;
  const tmpPt = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const leadWorld = new THREE.Vector3();
  let leadYaw = 0;
  let leadPitch = 0;

  const update = (elapsed: number, delta: number, isAimed: boolean) => {
    tProg = (tProg + delta * 0.105) % 1;
    for (let c = 0; c < cars.length; c++) {
      const ct = (tProg - c * 0.032 + 1) % 1;
      curve.getPointAt(ct, tmpPt);
      curve.getTangentAt(ct, tmpTan);
      tmpLook.copy(tmpPt).add(tmpTan);
      cars[c].position.copy(tmpPt);
      cars[c].lookAt(tmpLook);
      if (c === 0) {
        leadYaw = Math.atan2(-tmpTan.x, -tmpTan.z);
        leadPitch = Math.asin(THREE.MathUtils.clamp(tmpTan.y, -0.75, 0.75));
      }
    }
    railMat.emissive.setHex(isAimed ? 0x34d399 : 0x000000);
    railMat.emissiveIntensity = isAimed ? 0.65 + Math.sin(elapsed * 4) * 0.2 : 0;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    cars[0].getWorldPosition(leadWorld);
    outPos.set(leadWorld.x, leadWorld.y + 1.05, leadWorld.z);
    return {yaw: leadYaw, pitch: leadPitch * 0.75};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z + 9.2, yaw: 0},
    getSeatTransform,
    update,
  };
}

function buildCarousel(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const deckMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.6});
  const canopyMat = new THREE.MeshStandardMaterial({map: tex.carnivalStripe, roughness: 0.5});
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.7,
    roughness: 0.25,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.22,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.45, 24), deckMat);
  base.position.y = 0.22;
  base.receiveShadow = true;
  group.add(base);

  const rotor = new THREE.Group();
  group.add(rotor);

  const centerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 4.4, 16), goldMat);
  centerCol.position.y = 2.6;
  rotor.add(centerCol);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.3, 24), canopyMat);
  roof.position.y = 5.65;
  roof.castShadow = true;
  rotor.add(roof);

  const horseColors = [0xf8fafc, 0xfb7185, 0x38bdf8, 0xfbbf24];
  const horses: {mesh: THREE.Group; phase: number}[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 4.15;
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 8), goldMat);
    pole.position.set(px, 2.55, pz);
    rotor.add(pole);

    const hGroup = new THREE.Group();
    hGroup.position.set(px, 1.35, pz);
    hGroup.rotation.y = -a;
    const hMat = new THREE.MeshStandardMaterial({
      color: horseColors[i % horseColors.length],
      roughness: 0.4,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 1.25), hMat);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.35), hMat);
    neck.position.set(0, 0.36, 0.45);
    neck.rotation.x = 0.32;
    hGroup.add(body, neck);
    rotor.add(hGroup);
    horses.push({mesh: hGroup, phase: i * 0.8});
    disposables.push(hMat);
  }

  const signTex = createShopSignTexture('CARRUSEL REAL', 'Paseo Familiar · [E] Subir', '#d97706');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 0.12), signMat);
  sign.position.set(0, 1.8, 6.1);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(6.0, 6.0, 5.2, 16),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 2.6;
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 5.8,
  };
  group.add(hitBox);

  disposables.push(deckMat, canopyMat, goldMat, signMat);

  let spin = 0;
  const seatWorld = new THREE.Vector3();

  const update = (elapsed: number, delta: number, isAimed: boolean) => {
    spin += delta * 0.58;
    rotor.rotation.y = spin;
    for (let i = 0; i < horses.length; i++) {
      horses[i].mesh.position.y = 1.45 + Math.sin(elapsed * 2.8 + horses[i].phase) * 0.35;
    }
    goldMat.emissiveIntensity = isAimed ? 0.9 : 0.22;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    horses[0].mesh.getWorldPosition(seatWorld);
    outPos.set(seatWorld.x, seatWorld.y + 0.72, seatWorld.z);
    return {yaw: -spin, pitch: 0};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z + 6.6, yaw: 0},
    getSeatTransform,
    update,
  };
}

function buildPirateShip(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const woodMat = new THREE.MeshStandardMaterial({
    map: tex.timberWood,
    bumpMap: tex.timberBump,
    bumpScale: 0.02,
    roughness: 0.75,
  });
  const steelMat = new THREE.MeshStandardMaterial({color: 0x334155, metalness: 0.65, roughness: 0.35});
  const goldMat = new THREE.MeshStandardMaterial({color: 0xf59e0b, roughness: 0.4});
  const sailMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.85, side: THREE.DoubleSide});

  const pivotY = 8.4;
  [-2.6, 2.6].forEach((sz) => {
    [-3.8, 3.8].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 9.2, 8), steelMat);
      leg.position.set(lx * 0.5, pivotY * 0.5, sz);
      leg.rotation.z = Math.atan2(-lx, pivotY);
      leg.castShadow = true;
      group.add(leg);
    });
  });

  const pendulum = new THREE.Group();
  pendulum.position.y = pivotY;
  group.add(pendulum);

  [-1.1, 1.1].forEach((az) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6.4, 8), steelMat);
    arm.position.set(0, -3.2, az);
    pendulum.add(arm);
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.35, 2.3), woodMat);
  hull.position.set(0, -6.2, 0);
  hull.castShadow = true;
  const prowL = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.1, 4), goldMat);
  prowL.rotation.z = Math.PI / 2;
  prowL.rotation.x = Math.PI / 4;
  prowL.position.set(-4.1, -5.85, 0);
  const prowR = prowL.clone();
  prowR.rotation.z = -Math.PI / 2;
  prowR.position.set(4.1, -5.85, 0);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 4.2, 8), woodMat);
  mast.position.set(0, -3.6, 0);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.2), sailMat);
  sail.position.set(0, -3.5, 0.15);

  pendulum.add(hull, prowL, prowR, mast, sail);

  const signTex = createShopSignTexture('BARCO PIRATA', 'Péndulo 62° · [E] Subir', '#b45309');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.85, 0.12), signMat);
  sign.position.set(0, 1.8, 3.8);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 4.6, 6.5),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 2.3, 0);
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 4.5,
  };
  group.add(hitBox);

  disposables.push(woodMat, steelMat, goldMat, sailMat, signMat);

  let swingAngle = 0;
  const seatAnchor = new THREE.Object3D();
  seatAnchor.position.set(2.4, -5.3, 0);
  pendulum.add(seatAnchor);
  const seatWorld = new THREE.Vector3();

  const update = (elapsed: number, _delta: number, isAimed: boolean) => {
    swingAngle = Math.sin(elapsed * 1.15) * 1.05;
    pendulum.rotation.z = swingAngle;
    goldMat.emissive.setHex(isAimed ? 0xfacc15 : 0x000000);
    goldMat.emissiveIntensity = isAimed ? 0.6 : 0;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    seatAnchor.getWorldPosition(seatWorld);
    outPos.copy(seatWorld);
    return {yaw: -Math.PI / 2, pitch: -swingAngle * 0.45};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z + 4.4, yaw: 0},
    getSeatTransform,
    update,
  };
}

function buildDropTower(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const towerMat = new THREE.MeshStandardMaterial({
    color: 0x4f46e5,
    metalness: 0.55,
    roughness: 0.32,
  });
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.65,
    roughness: 0.3,
  });
  const gondolaMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.0, 0.35, 16),
    new THREE.MeshStandardMaterial({map: tex.limestone, roughness: 0.8})
  );
  pad.position.y = 0.17;
  group.add(pad);

  const column = new THREE.Mesh(new THREE.BoxGeometry(1.45, 20.5, 1.45), towerMat);
  column.position.y = 10.25;
  column.castShadow = true;
  group.add(column);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.8, 12), gondolaMat);
  crown.position.y = 20.8;
  group.add(crown);

  const ringCar = new THREE.Group();
  ringCar.position.y = 1.6;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.38, 10, 20), gondolaMat);
  ring.rotation.x = Math.PI / 2;
  ringCar.add(ring);
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.9, 0.55), trussMat);
    seat.position.set(Math.cos(a) * 1.85, 0.2, Math.sin(a) * 1.85);
    seat.rotation.y = -a + Math.PI / 2;
    ringCar.add(seat);
  }
  group.add(ringCar);

  const signTex = createShopSignTexture('CAÍDA LIBRE', 'Torre 20 m · [E] Subir', '#4f46e5');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.82, 0.12), signMat);
  sign.position.set(0, 1.8, 3.8);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.2, 5.2, 12),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 2.6;
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 4.1,
  };
  group.add(hitBox);

  disposables.push(towerMat, trussMat, gondolaMat, signMat);

  let carY = 1.6;
  const seatWorld = new THREE.Vector3();

  const update = (elapsed: number, _delta: number, isAimed: boolean) => {
    const cycle = elapsed % 10;
    if (cycle < 5.5) {
      // Smooth climb to 18.8m
      const t = cycle / 5.5;
      carY = 1.6 + t * 17.2;
    } else if (cycle < 7.2) {
      // Suspense hover at apex
      carY = 18.8 + Math.sin(elapsed * 8) * 0.04;
    } else if (cycle < 8.4) {
      // Fast controlled freefall drop!
      const t = (cycle - 7.2) / 1.2;
      carY = 18.8 - Math.pow(t, 1.8) * 17.2;
    } else {
      // Gentle magnetic brake bounce
      const t = (cycle - 8.4) / 1.6;
      carY = 1.6 + Math.sin(t * Math.PI) * 0.45;
    }
    ringCar.position.y = carY;
    gondolaMat.emissiveIntensity = isAimed ? 1.1 : 0.25;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    ringCar.getWorldPosition(seatWorld);
    outPos.set(seatWorld.x, seatWorld.y + 0.65, seatWorld.z + 2.1);
    return {yaw: 0, pitch: -0.22};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z + 4.5, yaw: 0},
    getSeatTransform,
    update,
  };
}

function buildBumperKarts(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const floorMat = new THREE.MeshStandardMaterial({
    map: tex.asphalt,
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.25,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: tex.carnivalStripe,
    roughness: 0.55,
  });

  const arena = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.28, 7.6), floorMat);
  arena.position.y = 0.14;
  arena.receiveShadow = true;
  group.add(arena);

  // Corner posts + illuminated canopy frame
  [-5.4, 5.4].forEach((px) => {
    [-3.5, 3.5].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.6, 8), wallMat);
      post.position.set(px, 1.9, pz);
      group.add(post);
    });
  });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.25, 7.6), roofMat);
  roof.position.y = 3.75;
  roof.castShadow = true;
  group.add(roof);

  // 4 racing karts
  const kartColors = [0xef4444, 0xfacc15, 0x10b981, 0x38bdf8];
  const karts: {mesh: THREE.Group; phase: number; speed: number; rx: number; rz: number}[] = [];
  for (let i = 0; i < 4; i++) {
    const k = new THREE.Group();
    const kMat = new THREE.MeshStandardMaterial({color: kartColors[i], roughness: 0.35});
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.28, 1.95), wallMat);
    bumper.position.y = 0.38;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 1.55), kMat);
    body.position.y = 0.62;
    k.add(bumper, body);
    group.add(k);
    karts.push({
      mesh: k,
      phase: (i / 4) * Math.PI * 2,
      speed: 1.45 + (i % 2) * 0.28,
      rx: 4.1 - (i % 2) * 1.1,
      rz: 2.4 - (i % 2) * 0.6,
    });
    disposables.push(kMat);
  }

  const signTex = createShopSignTexture('CARROS CHOCONES', 'Circuito Turbo · [E] Conducir', '#0284c7');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.8, 0.12), signMat);
  sign.position.set(0, 3.3, 3.9);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 4.0, 8.0),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 2.0;
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 5.0,
  };
  group.add(hitBox);

  disposables.push(floorMat, wallMat, roofMat, signMat);

  const seatWorld = new THREE.Vector3();
  let leadYaw = 0;

  const update = (elapsed: number, _delta: number, isAimed: boolean) => {
    for (let i = 0; i < karts.length; i++) {
      const kt = karts[i];
      const a = elapsed * kt.speed + kt.phase;
      const nx = Math.cos(a) * kt.rx;
      const nz = Math.sin(a) * kt.rz;
      const dx = -Math.sin(a) * kt.rx;
      const dz = Math.cos(a) * kt.rz;
      kt.mesh.position.set(nx, 0.22, nz);
      const yaw = Math.atan2(dx, dz);
      kt.mesh.rotation.y = yaw;
      if (i === 0) leadYaw = Math.atan2(-dx, -dz);
    }
    wallMat.emissiveIntensity = isAimed ? 0.95 : 0.22;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    karts[0].mesh.getWorldPosition(seatWorld);
    outPos.set(seatWorld.x, seatWorld.y + 1.15, seatWorld.z);
    return {yaw: leadYaw, pitch: -0.06};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z + 4.8, yaw: 0},
    getSeatTransform,
    update,
  };
}

function buildWaterSpiralSlide(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const slideMat = new THREE.MeshStandardMaterial({
    map: tex.waterSlide,
    color: 0x0ea5e9,
    roughness: 0.14,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    metalness: 0.15,
  });
  const postMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.35, metalness: 0.35});
  const poolMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x38bdf8,
    roughness: 0.08,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
  });
  const rimMat = new THREE.MeshStandardMaterial({map: tex.poolTile, roughness: 0.45});

  // Landing splash pool
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.42, 7.2), rimMat);
  poolRim.position.set(0, 0.21, 1.5);
  const water = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.38, 6.2), poolMat);
  water.position.set(0, 0.27, 1.5);
  group.add(poolRim, water);

  // Clean spiral stair tower with yellow safety rails
  const tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 13.4, 2.6), postMat);
  tower.position.set(-4.2, 6.7, -3.6);
  tower.castShadow = true;
  const towerCap = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.2, 4), accentMat);
  towerCap.rotation.y = Math.PI / 4;
  towerCap.position.set(-4.2, 14.0, -3.6);
  group.add(tower, towerCap);

  // Helical slide CatmullRomCurve3 (2 turns descending 13m -> 0.8m)
  const pts: THREE.Vector3[] = [new THREE.Vector3(-4.2, 13.0, -3.2)];
  const steps = 28;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI * 3.8;
    const rad = 3.8 * (1 - t * 0.25);
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad - 0.8;
    const py = 12.8 * (1 - t) + 0.65;
    pts.push(new THREE.Vector3(px, py, pz));
  }
  pts.push(new THREE.Vector3(0.5, 0.55, 2.2));
  const curve = new THREE.CatmullRomCurve3(pts);
  const tubeGeo = new THREE.TubeGeometry(curve, 96, 0.72, 14, false);
  const slideTube = new THREE.Mesh(tubeGeo, slideMat);
  slideTube.castShadow = true;
  group.add(slideTube);

  // Colored ring bands along the helical slide
  const bandPts = [0.2, 0.45, 0.7, 0.9];
  const bandGeo = new THREE.TorusGeometry(0.76, 0.08, 8, 16);
  bandPts.forEach((bp) => {
    const p = curve.getPointAt(bp);
    const tan = curve.getTangentAt(bp);
    const band = new THREE.Mesh(bandGeo, accentMat);
    band.position.copy(p);
    band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    group.add(band);
  });

  const floatMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.25,
    roughness: 0.3,
  });
  const riderTube = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.24, 10, 18), floatMat);
  riderTube.rotation.x = Math.PI / 2;
  group.add(riderTube);

  const signTex = createShopSignTexture('TORNADO AZUL', 'Tobogán 14 m · [E] Lanzarse', '#0284c7');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.12), signMat);
  sign.position.set(0, 2.0, -5.2);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 5.0, 10.5),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 2.5;
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 5.0,
  };
  group.add(hitBox);

  disposables.push(tubeGeo, bandGeo, slideMat, accentMat, postMat, poolMat, rimMat, floatMat, signMat);

  let tProg = 0;
  const tmpPt = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tubeWorld = new THREE.Vector3();
  let rideYaw = 0;
  let ridePitch = -0.3;

  const update = (elapsed: number, delta: number, isAimed: boolean) => {
    tProg = (tProg + delta * 0.16) % 1;
    curve.getPointAt(tProg, tmpPt);
    curve.getTangentAt(tProg, tmpTan);
    riderTube.position.copy(tmpPt);
    rideYaw = Math.atan2(-tmpTan.x, -tmpTan.z);
    ridePitch = Math.asin(THREE.MathUtils.clamp(tmpTan.y, -0.7, 0.7)) * 0.65;
    floatMat.emissiveIntensity = isAimed ? 1.0 : 0.25 + Math.sin(elapsed * 3) * 0.1;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    riderTube.getWorldPosition(tubeWorld);
    outPos.set(tubeWorld.x, tubeWorld.y + 0.95, tubeWorld.z);
    return {yaw: rideYaw, pitch: ridePitch};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z - 6.0, yaw: Math.PI},
    getSeatTransform,
    update,
  };
}

function buildWaterKamikaze(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const chuteMatA = new THREE.MeshStandardMaterial({
    map: tex.waterSlide,
    color: 0xf97316,
    roughness: 0.14,
    metalness: 0.08,
  });
  const chuteMatB = new THREE.MeshStandardMaterial({
    map: tex.waterSlide,
    color: 0x06b6d4,
    roughness: 0.14,
    metalness: 0.08,
  });
  const postMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.35});
  const poolMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });

  const pool = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 5.2), poolMat);
  pool.position.set(0, 0.2, 5.2);
  group.add(pool);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 12.6, 2.6), postMat);
  tower.position.set(0, 6.3, -4.5);
  tower.castShadow = true;
  group.add(tower);

  const chuteCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.1, 12.2, -3.5),
    new THREE.Vector3(-1.1, 7.2, -0.5),
    new THREE.Vector3(-1.1, 2.8, 2.2),
    new THREE.Vector3(-1.1, 0.65, 5.2),
  ]);
  const geoA = new THREE.TubeGeometry(chuteCurve, 44, 0.64, 12, false);
  const chuteA = new THREE.Mesh(geoA, chuteMatA);
  const chuteB = new THREE.Mesh(geoA, chuteMatB);
  chuteB.position.x = 2.2;
  group.add(chuteA, chuteB);

  const matFloat = new THREE.MeshStandardMaterial({color: 0xfacc15, roughness: 0.3});
  const slider = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 1.4), matFloat);
  group.add(slider);

  const signTex = createShopSignTexture('RELÁMPAGO CORAL', 'Doble Tobogán · [E] Deslizar', '#ea580c');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.82, 0.12), signMat);
  sign.position.set(0, 2.1, -6.1);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 4.8, 13.5),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 2.4;
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 4.5,
  };
  group.add(hitBox);

  disposables.push(geoA, chuteMatA, chuteMatB, postMat, poolMat, matFloat, signMat);

  let tProg = 0;
  const tmpPt = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const sliderWorld = new THREE.Vector3();
  let slidePitch = -0.35;

  const update = (elapsed: number, delta: number, isAimed: boolean) => {
    tProg = (tProg + delta * 0.32) % 1;
    chuteCurve.getPointAt(tProg, tmpPt);
    chuteCurve.getTangentAt(tProg, tmpTan);
    slider.position.set(tmpPt.x, tmpPt.y + 0.18, tmpPt.z);
    slidePitch = Math.asin(THREE.MathUtils.clamp(tmpTan.y, -0.75, 0.75)) * 0.65;
    chuteMatA.emissive.setHex(isAimed ? 0xfb923c : 0x000000);
    chuteMatA.emissiveIntensity = isAimed ? 0.55 + Math.sin(elapsed * 4) * 0.15 : 0;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    slider.getWorldPosition(sliderWorld);
    outPos.set(sliderWorld.x, sliderWorld.y + 0.95, sliderWorld.z);
    return {yaw: Math.PI, pitch: slidePitch};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z - 6.8, yaw: Math.PI},
    getSeatTransform,
    update,
  };
}

function addSunkenPoolShell(
  group: THREE.Group,
  width: number,
  depth: number,
  floorY: number,
  wallMat: THREE.Material,
  copingMat: THREE.Material
) {
  const depthH = Math.abs(floorY) + 0.1;
  const midY = (floorY + 0.08) / 2;

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, depth), wallMat);
  bottom.position.y = floorY - 0.12;
  bottom.receiveShadow = true;

  const northWall = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, depthH, 0.35), wallMat);
  northWall.position.set(0, midY, -depth / 2 - 0.17);
  const southWall = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, depthH, 0.35), wallMat);
  southWall.position.set(0, midY, depth / 2 + 0.17);
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, depthH, depth + 0.3), wallMat);
  westWall.position.set(-width / 2 - 0.17, midY, 0);
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, depthH, depth + 0.3), wallMat);
  eastWall.position.set(width / 2 + 0.17, midY, 0);

  // Crisp pool coping border around top rim
  const cNorth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.9, 0.12, 0.45), copingMat);
  cNorth.position.set(0, 0.08, -depth / 2 - 0.2);
  const cSouth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.9, 0.12, 0.45), copingMat);
  cSouth.position.set(0, 0.08, depth / 2 + 0.2);
  const cWest = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, depth + 0.9), copingMat);
  cWest.position.set(-width / 2 - 0.2, 0.08, 0);
  const cEast = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, depth + 0.9), copingMat);
  cEast.position.set(width / 2 + 0.2, 0.08, 0);

  group.add(bottom, northWall, southWall, westWall, eastWall, cNorth, cSouth, cWest, cEast);
}

function buildPoolLadder(x: number, yTop: number, z: number, rotY: number, metalMat: THREE.Material) {
  const ladder = new THREE.Group();
  ladder.position.set(x, yTop, z);
  ladder.rotation.y = rotY;
  [-0.28, 0.28].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), metalMat);
    rail.position.set(rx, -0.35, 0);
    ladder.add(rail);
  });
  for (let s = 0; s < 5; s++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 8), metalMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, -0.25 - s * 0.34, 0);
    ladder.add(rung);
  }
  return ladder;
}

function buildWavePool(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const wallMat = new THREE.MeshStandardMaterial({map: tex.poolTile, roughness: 0.45});
  const copingMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.35});
  const metalMat = new THREE.MeshStandardMaterial({color: 0xe2e8f0, metalness: 0.85, roughness: 0.2});
  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x06b6d4,
    roughness: 0.08,
    metalness: 0.12,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const waveMat = new THREE.MeshStandardMaterial({
    color: 0xa5f3fc,
    roughness: 0.15,
    transparent: true,
    opacity: 0.65,
  });

  // Exact bounds match POOL-WAVEPOOL (18.4 x 10.0, floorY = -3.2)
  addSunkenPoolShell(group, 18.4, 10.0, -3.2, wallMat, copingMat);
  group.add(buildPoolLadder(-8.9, 0.15, 0, Math.PI / 2, metalMat));
  group.add(buildPoolLadder(8.9, 0.15, 0, -Math.PI / 2, metalMat));

  const surface = new THREE.Mesh(new THREE.PlaneGeometry(18.3, 9.9), waterMat);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = 0.04;
  group.add(surface);

  const waveBars: THREE.Mesh[] = [];
  for (let w = 0; w < 6; w++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 9.4, 10), waveMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(-7.0 + w * 2.8, 0.06, 0);
    group.add(bar);
    waveBars.push(bar);
  }

  const floatMat = new THREE.MeshStandardMaterial({color: 0xfb7185, roughness: 0.35});
  const floatRing = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.28, 12, 20), floatMat);
  floatRing.rotation.x = Math.PI / 2;
  floatRing.position.set(0, 0.12, 0);
  group.add(floatRing);

  const signTex = createShopSignTexture('PISCINA DE OLAS', 'Profunda 3.2 m · Nada o [E] Flotar', '#0891b2');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.85, 0.12), signMat);
  sign.position.set(0, 1.5, -5.6);
  group.add(sign);

  // HitBox on the entry rim/sign so player can walk into water without being blocked, or aim at sign/float for [E]
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 2.8, 2.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.4, -5.2);
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 2.8,
  };
  group.add(hitBox);

  disposables.push(wallMat, copingMat, metalMat, waterMat, waveMat, floatMat, signMat);

  const floatWorld = new THREE.Vector3();

  const update = (elapsed: number, _delta: number, isAimed: boolean) => {
    for (let w = 0; w < waveBars.length; w++) {
      waveBars[w].position.y = 0.05 + Math.sin(elapsed * 3.0 - w * 0.9) * 0.16;
    }
    floatRing.position.set(
      Math.sin(elapsed * 0.55) * 4.2,
      0.14 + Math.sin(elapsed * 3.0) * 0.16,
      Math.cos(elapsed * 0.42) * 2.5
    );
    floatRing.rotation.y = elapsed * 0.35;
    waterMat.emissive.setHex(isAimed ? 0x06b6d4 : 0x000000);
    waterMat.emissiveIntensity = isAimed ? 0.35 : 0;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    floatRing.getWorldPosition(floatWorld);
    outPos.set(floatWorld.x, floatWorld.y + 0.85, floatWorld.z);
    return {yaw: 0, pitch: -0.05};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x, z: spec.z - 6.4, yaw: Math.PI},
    getSeatTransform,
    update,
  };
}

function buildOlympicPool(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const tileMat = new THREE.MeshStandardMaterial({map: tex.olympicPoolTile, roughness: 0.35});
  const copingMat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.3});
  const metalMat = new THREE.MeshStandardMaterial({color: 0xe2e8f0, metalness: 0.88, roughness: 0.18});
  const blockMat = new THREE.MeshStandardMaterial({color: 0x0284c7, roughness: 0.35});
  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x0ea5e9,
    roughness: 0.06,
    metalness: 0.1,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
  });

  // Exact bounds match POOL-OLYMPIC (22.4 x 11.2, floorY = -3.4)
  addSunkenPoolShell(group, 22.4, 11.2, -3.4, tileMat, copingMat);
  group.add(buildPoolLadder(-10.8, 0.15, -4.6, Math.PI / 2, metalMat));
  group.add(buildPoolLadder(10.8, 0.15, 4.6, -Math.PI / 2, metalMat));

  // Crisp translucent surface at y = 0.04
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(22.3, 11.1), waterMat);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = 0.04;
  group.add(surface);

  // 5 Lane Divider Ropes (forming 6 swimming lanes)
  const ropeMatRed = new THREE.MeshStandardMaterial({color: 0xef4444, roughness: 0.4});
  const ropeMatYellow = new THREE.MeshStandardMaterial({color: 0xfacc15, roughness: 0.4});
  const ropeMatWhite = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.4});
  const laneZs = [-3.72, -1.86, 0, 1.86, 3.72];
  laneZs.forEach((lz, li) => {
    for (let seg = 0; seg < 22; seg++) {
      const mat = seg < 4 || seg > 17 ? ropeMatRed : li === 2 ? ropeMatYellow : ropeMatWhite;
      const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.92, 8), mat);
      buoy.rotation.z = Math.PI / 2;
      buoy.position.set(-10.5 + seg * 1.0, 0.04, lz);
      group.add(buoy);
    }
  });

  // 6 Olympic Starting Blocks along west rim
  for (let b = 0; b < 6; b++) {
    const bz = -4.65 + b * 1.86;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.55), metalMat);
    ped.position.set(-11.55, 0.28, bz);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.62), blockMat);
    pad.position.set(-11.5, 0.56, bz);
    pad.rotation.z = -0.14;
    group.add(ped, pad);
  }

  // Animated floating swim kickboard in center lane
  const boardMat = new THREE.MeshStandardMaterial({color: 0xfacc15, roughness: 0.35});
  const swimBoard = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.72), boardMat);
  swimBoard.position.set(0, 0.08, 0.93);
  group.add(swimBoard);

  const signTex = createShopSignTexture('PISCINA OLÍMPICA 25M', '6 Carriles · 3.4 m · Nada o [E]', '#0369a1');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.14), signMat);
  sign.position.set(-11.8, 1.65, -5.8);
  sign.rotation.y = Math.PI / 2;
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.8, 5.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(-11.6, 1.4, -3.5);
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 2.6,
  };
  group.add(hitBox);

  disposables.push(
    tileMat,
    copingMat,
    metalMat,
    blockMat,
    waterMat,
    ropeMatRed,
    ropeMatYellow,
    ropeMatWhite,
    boardMat,
    signMat
  );

  const boardWorld = new THREE.Vector3();
  let swimYaw = -Math.PI / 2;

  const update = (elapsed: number, _delta: number, isAimed: boolean) => {
    const s = elapsed * 0.42;
    const xPos = Math.sin(s) * 8.6;
    const vx = Math.cos(s);
    swimBoard.position.set(xPos, 0.09 + Math.sin(elapsed * 3.2) * 0.04, 0.93);
    swimYaw = vx >= 0 ? -Math.PI / 2 : Math.PI / 2;
    waterMat.emissive.setHex(isAimed ? 0x0ea5e9 : 0x000000);
    waterMat.emissiveIntensity = isAimed ? 0.35 : 0;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    swimBoard.getWorldPosition(boardWorld);
    outPos.set(boardWorld.x, boardWorld.y + 0.85, boardWorld.z);
    return {yaw: swimYaw, pitch: -0.04};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x - 12.6, z: spec.z - 3.5, yaw: -Math.PI / 2},
    getSeatTransform,
    update,
  };
}

function buildLazyRiver(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.waterRipple,
    color: 0x14b8a6,
    transparent: true,
    opacity: 0.72,
    roughness: 0.08,
    side: THREE.DoubleSide,
  });
  const wallMat = new THREE.MeshStandardMaterial({map: tex.poolTile, roughness: 0.45});
  const copingMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.35});
  const islandMat = new THREE.MeshStandardMaterial({map: tex.meadowGrass, roughness: 0.85});

  // Exact bounds match POOL-LAZYRIVER (13.0 x 13.0, floorY = -2.4)
  addSunkenPoolShell(group, 13.0, 13.0, -2.4, wallMat, copingMat);

  const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(12.9, 12.9), waterMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = 0.04;
  group.add(waterSurface);

  // Central tropical island extending cleanly down to pool floor
  const islandPillar = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 2.75, 20), islandMat);
  islandPillar.position.y = -1.1;
  group.add(islandPillar);

  const trunkMat = new THREE.MeshStandardMaterial({map: tex.bark, roughness: 0.9});
  const leafMat = new THREE.MeshStandardMaterial({map: tex.foliage, color: 0x16a34a, roughness: 0.7});
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 4.0, 8), trunkMat);
  trunk.position.y = 2.2;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.3, 7), leafMat);
  crown.position.y = 4.3;
  group.add(trunk, crown);

  const tubes: THREE.Mesh[] = [];
  const tubeColors = [0xfacc15, 0xf43f5e, 0x38bdf8, 0xa855f7, 0xf97316];
  for (let i = 0; i < 5; i++) {
    const tMat = new THREE.MeshStandardMaterial({color: tubeColors[i], roughness: 0.35});
    const tube = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.24, 10, 18), tMat);
    tube.rotation.x = Math.PI / 2;
    group.add(tube);
    tubes.push(tube);
    disposables.push(tMat);
  }

  const signTex = createShopSignTexture('RÍO LENTO', 'Laguna 2.4 m · Nada o [E] Flotador', '#0d9488');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 0.12), signMat);
  sign.position.set(-6.9, 1.6, 0);
  sign.rotation.y = -Math.PI / 2;
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 2.8, 4.2),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(-6.8, 1.4, 0);
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 2.6,
  };
  group.add(hitBox);

  disposables.push(waterMat, wallMat, copingMat, islandMat, trunkMat, leafMat, signMat);

  const tubeWorld = new THREE.Vector3();
  let leadYaw = 0;

  const update = (elapsed: number, _delta: number, isAimed: boolean) => {
    for (let i = 0; i < tubes.length; i++) {
      const a = elapsed * 0.32 + (i / tubes.length) * Math.PI * 2;
      tubes[i].position.set(
        Math.cos(a) * 4.5,
        0.12 + Math.sin(elapsed * 2 + i) * 0.05,
        Math.sin(a) * 4.5
      );
      if (i === 0) leadYaw = Math.atan2(Math.sin(a), -Math.cos(a));
    }
    waterMat.emissive.setHex(isAimed ? 0x14b8a6 : 0x000000);
    waterMat.emissiveIntensity = isAimed ? 0.35 : 0;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    tubes[0].getWorldPosition(tubeWorld);
    outPos.set(tubeWorld.x, tubeWorld.y + 0.82, tubeWorld.z);
    return {yaw: leadYaw, pitch: -0.04};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x - 7.8, z: spec.z, yaw: -Math.PI / 2},
    getSeatTransform,
    update,
  };
}

function buildSplashCastle(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const deckMat = new THREE.MeshStandardMaterial({map: tex.poolTile, roughness: 0.45});
  const wallMat = new THREE.MeshStandardMaterial({color: 0xeab308, roughness: 0.45});
  const accentMat = new THREE.MeshStandardMaterial({color: 0x0284c7, roughness: 0.35});
  const bucketMat = new THREE.MeshStandardMaterial({color: 0xef4444, roughness: 0.35});

  const base = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.45, 9.2), deckMat);
  base.position.y = 0.22;
  group.add(base);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 6.8), deckMat);
  upperDeck.position.y = 4.2;
  upperDeck.castShadow = true;
  group.add(upperDeck);

  [
    [-3.1, -3.1],
    [3.1, -3.1],
    [-3.1, 3.1],
    [3.1, 3.1],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 7.6, 10), wallMat);
    col.position.set(px, 3.8, pz);
    col.castShadow = true;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.5, 10), accentMat);
    cone.position.set(px, 8.2, pz);
    group.add(col, cone);
  });

  const bucketPivot = new THREE.Group();
  bucketPivot.position.set(0, 9.2, 0);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.8, 1.8, 14), bucketMat);
  bucket.position.y = 0.45;
  bucketPivot.add(bucket);
  group.add(bucketPivot);

  const signTex = createShopSignTexture('CASTILLO SPLASH', 'Mirador & Cubeta · [E] Subir', '#ca8a04');
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.12), signMat);
  sign.position.set(-4.7, 2.0, 0);
  sign.rotation.y = -Math.PI / 2;
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 5.0, 9.6),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 2.5;
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 5.0,
  };
  group.add(hitBox);

  disposables.push(deckMat, wallMat, accentMat, bucketMat, signMat);

  const update = (elapsed: number, _delta: number, isAimed: boolean) => {
    const c = elapsed % 8;
    bucketPivot.rotation.z = c > 6.8 ? Math.sin(((c - 6.8) / 1.2) * Math.PI) * 1.45 : 0;
    accentMat.emissive.setHex(isAimed ? 0x38bdf8 : 0x000000);
    accentMat.emissiveIntensity = isAimed ? 0.55 : 0;
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    outPos.set(spec.x, 5.85, spec.z + 1.8);
    return {yaw: Math.PI * 0.25, pitch: -0.15};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x - 5.6, z: spec.z, yaw: -Math.PI / 2},
    getSeatTransform,
    update,
  };
}

function buildSkyGondola(
  spec: (typeof PARK_RIDES)[number],
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ThemeParkRideHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);

  const trackMat = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    metalness: 0.6,
    roughness: 0.25,
  });
  const podMat = new THREE.MeshStandardMaterial({color: 0xfacc15, roughness: 0.3});
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.52,
    roughness: 0.08,
  });
  const postMat = new THREE.MeshStandardMaterial({color: 0xe2e8f0, metalness: 0.55, roughness: 0.35});

  // Outer perimeter track around Olas del Sol at y = 15.6m (clears all slides/castles — zero clipping!)
  const cx = WATER_PARK_BOUNDS.centerX - spec.x;
  const cz = WATER_PARK_BOUNDS.centerZ - spec.z;
  const rx = 21.8;
  const rz = 21.6;
  const trackY = 15.6;

  const pts = [
    new THREE.Vector3(cx - rx, trackY, cz),
    new THREE.Vector3(cx - rx * 0.88, trackY, cz - rz * 0.88),
    new THREE.Vector3(cx, trackY, cz - rz),
    new THREE.Vector3(cx + rx * 0.88, trackY, cz - rz * 0.88),
    new THREE.Vector3(cx + rx, trackY, cz),
    new THREE.Vector3(cx + rx * 0.88, trackY, cz + rz * 0.88),
    new THREE.Vector3(cx, trackY, cz + rz),
    new THREE.Vector3(cx - rx * 0.88, trackY, cz + rz * 0.88),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);
  const railGeo = new THREE.TubeGeometry(curve, 128, 0.22, 10, true);
  const railMesh = new THREE.Mesh(railGeo, trackMat);
  railMesh.castShadow = true;
  group.add(railMesh);

  // Support pylons placed cleanly on outer perimeter clear of pools and slides
  const pylonAngles = [0, 2, 4, 6];
  pylonAngles.forEach((idx) => {
    const p = pts[idx];
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, trackY, 10), postMat);
    col.position.set(p.x, trackY / 2, p.z);
    col.castShadow = true;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 0.5, 10), trackMat);
    base.position.set(p.x, 0.25, p.z);
    group.add(col, base);
  });

  // Cabin suspended smoothly under the elevated monorail track
  const pod = new THREE.Group();
  const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.22), postMat);
  hanger.position.y = -0.45;
  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 2.5), podMat);
  cabinFloor.position.y = -1.65;
  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.18, 2.55), trackMat);
  cabinRoof.position.y = -0.82;
  const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.75, 2.38), glassMat);
  cabinGlass.position.y = -1.25;
  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({color: 0xfef08a})
  );
  headlight.position.set(0, -1.3, 1.28);
  pod.add(hanger, cabinFloor, cabinRoof, cabinGlass, headlight);
  group.add(pod);

  // Boarding kiosk at (spec.x, spec.z)
  const kiosk = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.4, 14), trackMat);
  kiosk.position.y = 0.2;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.0, 8), postMat);
  pole.position.set(0, 1.5, 1.6);
  group.add(kiosk, pole);

  const signTex = createShopSignTexture(
    'MONORRIEL CONTROLADO',
    '15.6 m Libre · [E] Subir (W / S)',
    '#7c3aed'
  );
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.88, 0.14), signMat);
  sign.position.set(0, 2.25, 1.65);
  group.add(sign);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 3.6, 12),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.y = 1.8;
  hitBox.userData = {
    kind: 'park_ride',
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 2.5,
  };
  group.add(hitBox);

  disposables.push(railGeo, trackMat, podMat, glassMat, postMat, signMat);

  let prog = 0;
  let velocity = 0.045;
  const tmpPt = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const podWorld = new THREE.Vector3();
  let podYaw = 0;

  const syncPodPose = () => {
    curve.getPointAt(prog, tmpPt);
    curve.getTangentAt(prog, tmpTan);
    tmpLook.copy(tmpPt).add(tmpTan);
    pod.position.copy(tmpPt);
    pod.lookAt(tmpLook);
    podYaw = Math.atan2(-tmpTan.x, -tmpTan.z);
  };

  const update = (elapsed: number, delta: number, isAimed: boolean) => {
    prog = (prog + delta * 0.045) % 1;
    syncPodPose();
    trackMat.emissive.setHex(isAimed ? 0xa78bfa : 0x000000);
    trackMat.emissiveIntensity = isAimed ? 0.6 + Math.sin(elapsed * 3) * 0.15 : 0;
  };

  const stepManual = (throttle: number, delta: number) => {
    const targetSpeed = throttle * 0.11;
    velocity += (targetSpeed - velocity) * Math.min(1, delta * 3.8);
    prog = (prog + velocity * delta + 10) % 1;
    syncPodPose();
  };

  const getSeatTransform = (outPos: THREE.Vector3) => {
    pod.getWorldPosition(podWorld);
    outPos.set(podWorld.x, podWorld.y - 1.25, podWorld.z);
    return {yaw: podYaw, pitch: -0.1};
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    name: spec.name,
    group,
    hitBox,
    platformPos: {x: spec.x + 2.8, z: spec.z, yaw: Math.PI / 2},
    manualControl: true,
    stepManual,
    getSeatTransform,
    update,
  };
}

function buildFairgroundGameStall(
  spec: FairgroundGameStallSpec,
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): ParkGameStallHandle {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);
  group.rotation.y = spec.rotY;

  const baseMat = new THREE.MeshStandardMaterial({map: tex.carnivalStripe, roughness: 0.55});
  const counterMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.65});
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.accentHex),
    roughness: 0.35,
  });
  const whiteMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.4});

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.15, 2.4), baseMat);
  body.position.y = 0.58;
  body.castShadow = true;
  body.receiveShadow = true;

  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.12, 0.72), counterMat);
  counter.position.set(0, 1.18, 1.2);

  [-1.7, 1.7].forEach((px) => {
    [-1.0, 1.0].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), whiteMat);
      post.position.set(px, 2.15, pz);
      group.add(post);
    });
  });

  const canopy = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.2, 4), trimMat);
  canopy.rotation.y = Math.PI / 4;
  canopy.position.set(0, 3.65, 0);
  canopy.castShadow = true;

  const titleLabel =
    spec.gameType === 'shooting'
      ? 'TIRO AL BLANCO'
      : spec.gameType === 'wheel'
        ? 'RULETA DE PREMIOS'
        : 'PESCA DE PATITOS';
  const signTex = createShopSignTexture(titleLabel, 'Minijuego · [E] Jugar Gratis', spec.accentHex);
  tex.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0.25});
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.72, 0.12), signMat);
  sign.position.set(0, 2.95, 1.25);

  group.add(body, counter, canopy, sign);

  // Interactive 3D animated props inside each booth
  let animFn: (elapsed: number) => void = () => {};

  if (spec.gameType === 'shooting') {
    const backdrop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 0.18), new THREE.MeshStandardMaterial({color: 0x0f172a}));
    backdrop.position.set(0, 1.9, -0.75);
    group.add(backdrop);
    const targets: THREE.Mesh[] = [];
    const targetMatA = new THREE.MeshStandardMaterial({color: 0xe11d48, emissive: 0xe11d48, emissiveIntensity: 0.2});
    const targetMatB = new THREE.MeshStandardMaterial({color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.25});
    for (let i = 0; i < 4; i++) {
      const t = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16),
        i % 2 === 0 ? targetMatA : targetMatB
      );
      t.rotation.x = Math.PI / 2;
      t.position.set(-1.1 + i * 0.72, 1.85 + (i % 2) * 0.32, -0.58);
      group.add(t);
      targets.push(t);
    }
    disposables.push(targetMatA, targetMatB);
    animFn = (elapsed) => {
      targets.forEach((t, i) => {
        t.position.x = Math.sin(elapsed * 2.2 + i * 1.4) * 1.15;
      });
    };
  } else if (spec.gameType === 'wheel') {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 1.95, -0.55);
    const wheelColors = [0xef4444, 0xf59e0b, 0x10b981, 0x0284c7, 0x8b5cf6, 0xec4899];
    for (let s = 0; s < 6; s++) {
      const segGeo = new THREE.CylinderGeometry(0.82, 0.82, 0.12, 8, 1, false, (s / 6) * Math.PI * 2, Math.PI / 3);
      const segMat = new THREE.MeshStandardMaterial({color: wheelColors[s], roughness: 0.35});
      const slice = new THREE.Mesh(segGeo, segMat);
      slice.rotation.x = Math.PI / 2;
      wheelGroup.add(slice);
      disposables.push(segGeo, segMat);
    }
    const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 12), trimMat);
    centerCap.rotation.x = Math.PI / 2;
    wheelGroup.add(centerCap);
    group.add(wheelGroup);
    animFn = (elapsed) => {
      wheelGroup.rotation.z = elapsed * 1.4;
    };
  } else {
    const pondMat = new THREE.MeshStandardMaterial({color: 0x0ea5e9, roughness: 0.15, transparent: true, opacity: 0.85});
    const pond = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 1.4), pondMat);
    pond.position.set(0, 1.24, 0.15);
    group.add(pond);
    const duckMat = new THREE.MeshStandardMaterial({color: 0xfacc15, roughness: 0.35});
    const ducks: THREE.Mesh[] = [];
    for (let d = 0; d < 5; d++) {
      const duck = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), duckMat);
      duck.scale.set(1.25, 0.85, 0.9);
      group.add(duck);
      ducks.push(duck);
    }
    disposables.push(pondMat, duckMat);
    animFn = (elapsed) => {
      ducks.forEach((duck, i) => {
        const a = elapsed * 1.2 + (i / ducks.length) * Math.PI * 2;
        duck.position.set(Math.cos(a) * 1.15, 1.36 + Math.sin(elapsed * 4 + i) * 0.04, 0.15 + Math.sin(a) * 0.42);
      });
    };
  }

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 3.6, 3.4),
    new THREE.MeshBasicMaterial({visible: false})
  );
  hitBox.position.set(0, 1.8, 0.25);
  hitBox.userData = {
    kind: 'park_game',
    id: spec.id,
    gameType: spec.gameType,
    parkKind: spec.parkKind,
    name: spec.name,
    ringRadius: 2.3,
  };
  group.add(hitBox);

  disposables.push(baseMat, counterMat, trimMat, whiteMat, signMat);

  const update = (elapsed: number, isAimed: boolean) => {
    animFn(elapsed);
    trimMat.emissive.setStyle(spec.accentHex);
    trimMat.emissiveIntensity = isAimed ? 0.85 : 0.18 + Math.sin(elapsed * 2.5) * 0.08;
  };

  return {
    id: spec.id,
    parkKind: spec.parkKind,
    gameType: spec.gameType,
    name: spec.name,
    group,
    hitBox,
    update,
  };
}

function buildCutoutWaterDeck(
  waterPadMat: THREE.Material
): {mesh: THREE.Mesh; geo: THREE.ShapeGeometry} {
  const cx = WATER_PARK_BOUNDS.centerX;
  const cz = WATER_PARK_BOUNDS.centerZ;
  const hw = WATER_PARK_BOUNDS.width / 2;
  const hd = WATER_PARK_BOUNDS.depth / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  // Because mesh rotates by -Math.PI/2 around X, shape (sx, sy) maps to world (cx + sx, cz - sy).
  // Cut out exact rectangular basins for Wave Pool, Olympic Pool, and Lazy River!
  const addPoolHole = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    const x0 = minX - cx;
    const x1 = maxX - cx;
    const y0 = -(maxZ - cz);
    const y1 = -(minZ - cz);
    const hole = new THREE.Path();
    hole.moveTo(x0, y0);
    hole.lineTo(x1, y0);
    hole.lineTo(x1, y1);
    hole.lineTo(x0, y1);
    hole.closePath();
    shape.holes.push(hole);
  };

  addPoolHole(165.8, 184.2, 121.0, 131.0); // POOL-WAVEPOOL
  addPoolHole(163.8, 186.2, 136.4, 147.6); // POOL-OLYMPIC
  addPoolHole(154.5, 167.5, 148.5, 161.5); // POOL-LAZYRIVER

  const geo = new THREE.ShapeGeometry(shape, 1);
  // Scale planar UVs so tex.poolTile repeats crisply across the 48x48 deck
  const uvAttr = geo.attributes.uv;
  if (uvAttr) {
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, uvAttr.getX(i) / 6, uvAttr.getY(i) / 6);
    }
    uvAttr.needsUpdate = true;
  }

  const mesh = new THREE.Mesh(geo, waterPadMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(cx, 0.045, cz);
  mesh.receiveShadow = true;
  return {mesh, geo};
}

export function buildThemeParks(
  scene: THREE.Scene,
  tex: RealisticTexturePack,
  disposables: {dispose: () => void}[]
): {
  parkRideHandles: ThemeParkRideHandle[];
  parkBoothHandles: ParkBoothHandle[];
  parkGameHandles: ParkGameStallHandle[];
} {
  const parkRideHandles: ThemeParkRideHandle[] = [];
  const parkBoothHandles: ParkBoothHandle[] = [];
  const parkGameHandles: ParkGameStallHandle[] = [];

  const fencePostMat = new THREE.MeshStandardMaterial({color: 0x334155, metalness: 0.6, roughness: 0.35});
  const fenceRailMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.45});
  const carnivalBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xfacc15,
    emissiveIntensity: 0.9,
  });
  const waterBulbMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
  });

  // =========================================================================
  // 1. PARQUE DE ATRACCIONES MUNDO AVENTURA (NW: -175, -140, gate at -151, -140)
  // =========================================================================
  const amuseGroup = new THREE.Group();
  const amusePadMat = new THREE.MeshStandardMaterial({
    map: tex.parkPaving,
    bumpMap: tex.parkPavingBump,
    bumpScale: 0.025,
    roughness: 0.8,
  });
  const amusePad = new THREE.Mesh(
    new THREE.BoxGeometry(AMUSEMENT_PARK_BOUNDS.width, 0.08, AMUSEMENT_PARK_BOUNDS.depth),
    amusePadMat
  );
  amusePad.position.set(AMUSEMENT_PARK_BOUNDS.centerX, 0.03, AMUSEMENT_PARK_BOUNDS.centerZ);
  amusePad.receiveShadow = true;
  amuseGroup.add(amusePad);

  // Straight avenue connector linking outer NW avenue (x=-142, z=-140) directly into gate (x=-151, z=-140)
  const nwConnector = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.06, 12.0), amusePadMat);
  nwConnector.position.set(-146.5, 0.02, AMUSEMENT_PARK_BOUNDS.gateZ);
  nwConnector.receiveShadow = true;
  amuseGroup.add(nwConnector);

  addFencePerimeter(
    amuseGroup,
    AMUSEMENT_PARK_BOUNDS.centerX,
    AMUSEMENT_PARK_BOUNDS.centerZ,
    AMUSEMENT_PARK_BOUNDS.width / 2,
    AMUSEMENT_PARK_BOUNDS.depth / 2,
    'east',
    AMUSEMENT_PARK_BOUNDS.gateZ,
    5.4,
    fencePostMat,
    fenceRailMat,
    carnivalBulbMat
  );

  amuseGroup.add(
    buildEntranceArch(
      'MUNDO AVENTURA',
      'Parque de Atracciones · Juegos & Taquilla',
      AMUSEMENT_PARK_BOUNDS.gateX,
      AMUSEMENT_PARK_BOUNDS.gateZ,
      true,
      '#e11d48',
      0xe11d48,
      tex,
      disposables
    )
  );

  const amuseBooth = buildTicketBooth(
    'amusement',
    'TAQUILLA & JUEGOS',
    'Boleto · Tienda · Feria [E]',
    -155.5,
    -139.8,
    Math.PI * 0.5,
    '#e11d48',
    0xe11d48,
    tex,
    disposables
  );
  // Shift ticket booth slightly north of gate center so walkway stays wide open
  amuseBooth.group.position.set(-155.5, 0, -138.8);
  amuseBooth.group.position.set(-161.5, 0, -145.5);
  amuseBooth.group.rotation.y = Math.PI * 0.65;
  amuseGroup.add(amuseBooth.group);
  parkBoothHandles.push(amuseBooth);

  // Build physical 3D Fairground Mini-Game Stalls inside Mundo Aventura
  FAIRGROUND_GAME_STALLS.forEach((stallSpec) => {
    const gameHandle = buildFairgroundGameStall(stallSpec, tex, disposables);
    amuseGroup.add(gameHandle.group);
    parkGameHandles.push(gameHandle);
  });

  scene.add(amuseGroup);

  // =========================================================================
  // 2. PARQUE ACUÁTICO OLAS DEL SOL (SE: +175, +140, gate at +151, +140)
  // =========================================================================
  const waterGroup = new THREE.Group();
  const waterPadMat = new THREE.MeshStandardMaterial({
    map: tex.poolTile,
    roughness: 0.62,
  });
  const {mesh: waterPad, geo: waterPadGeo} = buildCutoutWaterDeck(waterPadMat);
  waterGroup.add(waterPad);

  // Straight avenue connector linking outer SE avenue (x=142, z=140) directly into gate (x=151, z=140)
  const seConnector = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.06, 12.0), waterPadMat);
  seConnector.position.set(146.5, 0.02, WATER_PARK_BOUNDS.gateZ);
  seConnector.receiveShadow = true;
  waterGroup.add(seConnector);

  addFencePerimeter(
    waterGroup,
    WATER_PARK_BOUNDS.centerX,
    WATER_PARK_BOUNDS.centerZ,
    WATER_PARK_BOUNDS.width / 2,
    WATER_PARK_BOUNDS.depth / 2,
    'west',
    WATER_PARK_BOUNDS.gateZ,
    5.4,
    fencePostMat,
    fenceRailMat,
    waterBulbMat
  );

  waterGroup.add(
    buildEntranceArch(
      'OLAS DEL SOL',
      'Parque Acuático · Piscina Olímpica & Toboganes',
      WATER_PARK_BOUNDS.gateX,
      WATER_PARK_BOUNDS.gateZ,
      false,
      '#0284c7',
      0x0284c7,
      tex,
      disposables
    )
  );

  const waterBooth = buildTicketBooth(
    'water',
    'TAQUILLA ACUÁTICA',
    'Manilla · Tienda · Splash [E]',
    155.5,
    146.2,
    -Math.PI * 0.35,
    '#0284c7',
    0x0284c7,
    tex,
    disposables
  );
  waterGroup.add(waterBooth.group);
  parkBoothHandles.push(waterBooth);

  // Tropical umbrellas around sun deck (clear of all pools)
  const umbStemMat = new THREE.MeshStandardMaterial({map: tex.timberWood, roughness: 0.7});
  const umbTopMat = new THREE.MeshStandardMaterial({map: tex.carnivalStripe, roughness: 0.65});
  [
    [156, 124],
    [194, 141],
    [175, 159],
  ].forEach(([ux, uz]) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.7, 8), umbStemMat);
    stem.position.set(ux, 1.35, uz);
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.75, 10), umbTopMat);
    top.position.set(ux, 2.75, uz);
    top.castShadow = true;
    waterGroup.add(stem, top);
  });

  scene.add(waterGroup);

  // =========================================================================
  // 3. BUILD ALL 13 INTERACTIVE GIANT RIDES & POOLS
  // =========================================================================
  PARK_RIDES.forEach((spec) => {
    let handle: ThemeParkRideHandle | null = null;
    if (spec.id === 'RIDE-FERRIS') handle = buildFerrisWheel(spec, tex, disposables);
    else if (spec.id === 'RIDE-COASTER') handle = buildRollerCoaster(spec, tex, disposables);
    else if (spec.id === 'RIDE-CAROUSEL') handle = buildCarousel(spec, tex, disposables);
    else if (spec.id === 'RIDE-PIRATE') handle = buildPirateShip(spec, tex, disposables);
    else if (spec.id === 'RIDE-DROP') handle = buildDropTower(spec, tex, disposables);
    else if (spec.id === 'RIDE-KARTS') handle = buildBumperKarts(spec, tex, disposables);
    else if (spec.id === 'WATER-SPIRAL') handle = buildWaterSpiralSlide(spec, tex, disposables);
    else if (spec.id === 'WATER-KAMIKAZE') handle = buildWaterKamikaze(spec, tex, disposables);
    else if (spec.id === 'WATER-WAVEPOOL') handle = buildWavePool(spec, tex, disposables);
    else if (spec.id === 'WATER-OLYMPIC') handle = buildOlympicPool(spec, tex, disposables);
    else if (spec.id === 'WATER-LAZYRIVER') handle = buildLazyRiver(spec, tex, disposables);
    else if (spec.id === 'WATER-SPLASHCASTLE') handle = buildSplashCastle(spec, tex, disposables);
    else if (spec.id === 'WATER-SKYGONDOLA') handle = buildSkyGondola(spec, tex, disposables);

    if (handle) {
      scene.add(handle.group);
      parkRideHandles.push(handle);
    }
  });

  disposables.push(
    fencePostMat,
    fenceRailMat,
    carnivalBulbMat,
    waterBulbMat,
    amusePadMat,
    waterPadMat,
    waterPadGeo,
    umbStemMat,
    umbTopMat
  );

  return {parkRideHandles, parkBoothHandles, parkGameHandles};
}
