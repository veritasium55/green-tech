import {useEffect, useMemo, useRef, useState} from 'react';
import * as THREE from 'three';
import {
  Check,
  Eye,
  Footprints,
  Glasses,
  RotateCcw,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CLOTHING_CATALOG,
  ClothingCategory,
  ClothingItem,
  OutfitState,
} from '../game/gameData';

interface WardrobeModalProps {
  open: boolean;
  initialTab?: 'all' | ClothingCategory;
  money: number;
  ownedIds: string[];
  equippedOutfit: OutfitState;
  onBuyItem: (item: ClothingItem) => void;
  onEquipItem: (item: ClothingItem) => void;
  onUnequipAccessory: (slot: 'glasses' | 'hat' | 'watch' | 'bag') => void;
  onRandomizeOutfit: () => void;
  onEnterInterior?: () => void;
  isInsideBoutique?: boolean;
  onClose: () => void;
}

function resolvePreviewOutfit(base: OutfitState, preview: ClothingItem | null): OutfitState {
  if (!preview) return base;
  if (preview.category === 'tops') return {...base, topId: preview.id};
  if (preview.category === 'jeans') return {...base, jeansId: preview.id};
  if (preview.category === 'shoes') return {...base, shoesId: preview.id};
  if (preview.subSlot === 'glasses') return {...base, glassesId: preview.id};
  if (preview.subSlot === 'hat') return {...base, hatId: preview.id};
  if (preview.subSlot === 'watch') return {...base, watchId: preview.id};
  if (preview.subSlot === 'bag') return {...base, bagId: preview.id};
  return base;
}

export function WardrobeModal({
  open,
  initialTab = 'all',
  money,
  ownedIds,
  equippedOutfit,
  onBuyItem,
  onEquipItem,
  onUnequipAccessory,
  onRandomizeOutfit,
  onEnterInterior,
  isInsideBoutique = false,
  onClose,
}: WardrobeModalProps) {
  const [tab, setTab] = useState<'all' | ClothingCategory>(initialTab);
  const [search, setSearch] = useState('');
  const [previewItem, setPreviewItem] = useState<ClothingItem | null>(null);
  const [autoSpin, setAutoSpin] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mannequinRef = useRef<THREE.Group | null>(null);
  const partsRef = useRef<{
    torsoMat: THREE.MeshStandardMaterial;
    sleeveMat: THREE.MeshStandardMaterial;
    lapelMat: THREE.MeshStandardMaterial;
    upperLegMat: THREE.MeshStandardMaterial;
    lowerLegLMat: THREE.MeshStandardMaterial;
    lowerLegRMat: THREE.MeshStandardMaterial;
    shoeMat: THREE.MeshStandardMaterial;
    soleMat: THREE.MeshStandardMaterial;
    glassesGroup: THREE.Group;
    glassesMat: THREE.MeshStandardMaterial;
    hatGroup: THREE.Group;
    hatMat: THREE.MeshStandardMaterial;
    hatBrimMesh: THREE.Mesh;
    hatCapMesh: THREE.Mesh;
    watchMesh: THREE.Mesh;
    watchMat: THREE.MeshStandardMaterial;
    bagGroup: THREE.Group;
    bagMat: THREE.MeshStandardMaterial;
  } | null>(null);

  const dragStateRef = useRef<{dragging: boolean; lastX: number; yaw: number}>({
    dragging: false,
    lastX: 0,
    yaw: 0.35,
  });

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setPreviewItem(null);
      setStatusMsg(null);
    }
  }, [open, initialTab]);

  const activeOutfit = useMemo(
    () => resolvePreviewOutfit(equippedOutfit, previewItem),
    [equippedOutfit, previewItem]
  );

  // Initialize Three.js 3D Probador Avatar Viewport
  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvas.clientWidth || 300, canvas.clientHeight || 390, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);

    const camera = new THREE.PerspectiveCamera(
      36,
      (canvas.clientWidth || 300) / (canvas.clientHeight || 390),
      0.1,
      40
    );
    camera.position.set(0, 1.38, 3.65);
    camera.lookAt(0, 1.05, 0);

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x334155, 1.25);
    const key = new THREE.DirectionalLight(0xfffbeb, 1.6);
    key.position.set(2.2, 3.8, 3.2);
    const rim = new THREE.DirectionalLight(0xf472b6, 0.75);
    rim.position.set(-2.5, 2.2, -2.5);
    scene.add(hemi, key, rim);

    // Pedestal & illuminated mirror arch
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.85, 0.14, 24),
      new THREE.MeshStandardMaterial({color: 0xe2e8f0, roughness: 0.25, metalness: 0.1})
    );
    ped.position.y = 0.07;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.025, 10, 32),
      new THREE.MeshBasicMaterial({color: 0xf472b6})
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.14;
    scene.add(ped, ring);

    // Articulated 3D Mannequin
    const m = new THREE.Group();
    m.position.y = 0.14;
    scene.add(m);
    mannequinRef.current = m;

    const skinMat = new THREE.MeshStandardMaterial({color: 0xd9a982, roughness: 0.6});
    const hairMat = new THREE.MeshStandardMaterial({color: 0x271911, roughness: 0.75});
    const eyeMat = new THREE.MeshBasicMaterial({color: 0x0f172a});

    const torsoMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.58});
    const sleeveMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.58});
    const lapelMat = new THREE.MeshStandardMaterial({color: 0xe2e8f0, roughness: 0.5});
    const upperLegMat = new THREE.MeshStandardMaterial({color: 0x1d4ed8, roughness: 0.65});
    const lowerLegLMat = new THREE.MeshStandardMaterial({color: 0x1d4ed8, roughness: 0.65});
    const lowerLegRMat = new THREE.MeshStandardMaterial({color: 0x1d4ed8, roughness: 0.65});
    const shoeMat = new THREE.MeshStandardMaterial({color: 0xf8fafc, roughness: 0.45});
    const soleMat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.6});

    // Head & Hair
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.14, 12), skinMat);
    neck.position.y = 1.56;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 16), skinMat);
    head.position.y = 1.71;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.152, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hair.position.set(0, 1.73, -0.01);
    [-0.045, 0.045].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), eyeMat);
      eye.position.set(ex, 1.71, 0.135);
      m.add(eye);
    });
    m.add(neck, head, hair);

    // Torso, Collar/Lapel & Arms
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.23), torsoMat);
    torso.position.y = 1.24;
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.245), lapelMat);
    lapel.position.y = 1.38;
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.48, 10), sleeveMat);
    armL.position.set(-0.28, 1.25, 0);
    armL.rotation.z = 0.14;
    const armR = armL.clone();
    armR.position.x = 0.28;
    armR.rotation.z = -0.14;
    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
    handL.position.set(-0.33, 0.99, 0);
    const handR = handL.clone();
    handR.position.x = 0.33;
    m.add(torso, lapel, armL, armR, handL, handR);

    // Pelvis + Upper/Lower Legs
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.16, 0.22), upperLegMat);
    pelvis.position.y = 0.91;
    const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.075, 0.38, 12), upperLegMat);
    thighL.position.set(-0.105, 0.68, 0);
    const thighR = thighL.clone();
    thighR.position.x = 0.105;
    const calfL = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.38, 12), lowerLegLMat);
    calfL.position.set(-0.105, 0.32, 0);
    const calfR = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.38, 12), lowerLegRMat);
    calfR.position.set(0.105, 0.32, 0);
    m.add(pelvis, thighL, thighR, calfL, calfR);

    // Shoes
    [-0.105, 0.105].forEach((sx) => {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.25), shoeMat);
      shoe.position.set(sx, 0.08, 0.04);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.26), soleMat);
      sole.position.set(sx, 0.02, 0.04);
      m.add(shoe, sole);
    });

    // Accessories: Glasses
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 1.72, 0.135);
    const glassesMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.5,
      roughness: 0.2,
    });
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.042, 0.025), glassesMat);
    lensL.position.x = -0.046;
    const lensR = lensL.clone();
    lensR.position.x = 0.046;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.02), glassesMat);
    glassesGroup.add(lensL, lensR, bridge);
    glassesGroup.visible = false;
    m.add(glassesGroup);

    // Accessories: Hat
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 1.81, 0);
    const hatMat = new THREE.MeshStandardMaterial({color: 0xdc2626, roughness: 0.65});
    const hatCapMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    const hatBrimMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.025, 18), hatMat);
    hatBrimMesh.position.y = -0.01;
    hatGroup.add(hatCapMesh, hatBrimMesh);
    hatGroup.visible = false;
    m.add(hatGroup);

    // Accessories: Watch on Left Wrist
    const watchMat = new THREE.MeshStandardMaterial({color: 0xfacc15, metalness: 0.7, roughness: 0.25});
    const watchMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 12), watchMat);
    watchMesh.position.set(-0.315, 1.04, 0);
    watchMesh.rotation.z = 0.14;
    watchMesh.visible = false;
    m.add(watchMesh);

    // Accessories: Backpack / Tote Bag
    const bagGroup = new THREE.Group();
    const bagMat = new THREE.MeshStandardMaterial({color: 0x92400e, roughness: 0.65});
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.14), bagMat);
    pack.position.set(0, 1.24, -0.17);
    bagGroup.add(pack);
    bagGroup.visible = false;
    m.add(bagGroup);

    partsRef.current = {
      torsoMat,
      sleeveMat,
      lapelMat,
      upperLegMat,
      lowerLegLMat,
      lowerLegRMat,
      shoeMat,
      soleMat,
      glassesGroup,
      glassesMat,
      hatGroup,
      hatMat,
      hatBrimMesh,
      hatCapMesh,
      watchMesh,
      watchMat,
      bagGroup,
      bagMat,
    };

    let raf = 0;
    let last = performance.now();
    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (autoSpin && !dragStateRef.current.dragging) {
        dragStateRef.current.yaw += dt * 0.65;
      }
      if (mannequinRef.current) {
        mannequinRef.current.rotation.y = dragStateRef.current.yaw;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(renderLoop);
    };
    raf = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
    };
  }, [open, autoSpin]);

  // Apply activeOutfit materials to 3D Mannequin in real time
  useEffect(() => {
    const parts = partsRef.current;
    if (!parts) return;

    const topItem = CLOTHING_CATALOG.find((i) => i.id === activeOutfit.topId);
    const jeansItem = CLOTHING_CATALOG.find((i) => i.id === activeOutfit.jeansId);
    const shoesItem = CLOTHING_CATALOG.find((i) => i.id === activeOutfit.shoesId);
    const glassesItem = activeOutfit.glassesId
      ? CLOTHING_CATALOG.find((i) => i.id === activeOutfit.glassesId)
      : null;
    const hatItem = activeOutfit.hatId
      ? CLOTHING_CATALOG.find((i) => i.id === activeOutfit.hatId)
      : null;
    const watchItem = activeOutfit.watchId
      ? CLOTHING_CATALOG.find((i) => i.id === activeOutfit.watchId)
      : null;
    const bagItem = activeOutfit.bagId
      ? CLOTHING_CATALOG.find((i) => i.id === activeOutfit.bagId)
      : null;

    if (topItem) {
      parts.torsoMat.color.setHex(topItem.colorNum);
      parts.sleeveMat.color.setHex(topItem.colorNum);
      parts.lapelMat.color.setHex(topItem.secondaryNum ?? topItem.colorNum);
    }
    if (jeansItem) {
      parts.upperLegMat.color.setHex(jeansItem.colorNum);
      const isShort =
        jeansItem.name.toLowerCase().includes('short') ||
        jeansItem.name.toLowerCase().includes('bermuda');
      const calfCol = isShort ? 0xd9a982 : jeansItem.secondaryNum ?? jeansItem.colorNum;
      parts.lowerLegLMat.color.setHex(calfCol);
      parts.lowerLegRMat.color.setHex(calfCol);
    }
    if (shoesItem) {
      parts.shoeMat.color.setHex(shoesItem.colorNum);
      parts.soleMat.color.setHex(shoesItem.secondaryNum ?? 0xf8fafc);
    }

    parts.glassesGroup.visible = Boolean(glassesItem);
    if (glassesItem) {
      parts.glassesMat.color.setHex(glassesItem.colorNum);
    }

    parts.hatGroup.visible = Boolean(hatItem);
    if (hatItem) {
      parts.hatMat.color.setHex(hatItem.colorNum);
      const wideBrim =
        hatItem.name.toLowerCase().includes('sombrero') ||
        hatItem.name.toLowerCase().includes('panamá');
      parts.hatBrimMesh.visible = !hatItem.name.toLowerCase().includes('beanie');
      parts.hatBrimMesh.scale.set(wideBrim ? 1.15 : 0.72, 1, wideBrim ? 1.15 : 0.9);
      parts.hatBrimMesh.position.z = wideBrim ? 0 : 0.08;
    }

    parts.watchMesh.visible = Boolean(watchItem);
    if (watchItem) {
      parts.watchMat.color.setHex(watchItem.colorNum);
    }

    parts.bagGroup.visible = Boolean(bagItem);
    if (bagItem) {
      parts.bagMat.color.setHex(bagItem.colorNum);
    }
  }, [activeOutfit, open]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CLOTHING_CATALOG.filter((item) => {
      if (tab !== 'all' && item.category !== tab) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.styleTag.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [tab, search]);

  if (!open) return null;

  const isEquipped = (item: ClothingItem) => {
    if (item.category === 'tops') return equippedOutfit.topId === item.id;
    if (item.category === 'jeans') return equippedOutfit.jeansId === item.id;
    if (item.category === 'shoes') return equippedOutfit.shoesId === item.id;
    if (item.subSlot === 'glasses') return equippedOutfit.glassesId === item.id;
    if (item.subSlot === 'hat') return equippedOutfit.hatId === item.id;
    if (item.subSlot === 'watch') return equippedOutfit.watchId === item.id;
    if (item.subSlot === 'bag') return equippedOutfit.bagId === item.id;
    return false;
  };

  const countByCat = (c: ClothingCategory) =>
    CLOTHING_CATALOG.filter((i) => i.category === c).length;

  const activeLabels = {
    top: CLOTHING_CATALOG.find((i) => i.id === equippedOutfit.topId)?.name ?? '-',
    jeans: CLOTHING_CATALOG.find((i) => i.id === equippedOutfit.jeansId)?.name ?? '-',
    shoes: CLOTHING_CATALOG.find((i) => i.id === equippedOutfit.shoesId)?.name ?? '-',
    glasses: equippedOutfit.glassesId
      ? CLOTHING_CATALOG.find((i) => i.id === equippedOutfit.glassesId)?.name
      : null,
    hat: equippedOutfit.hatId
      ? CLOTHING_CATALOG.find((i) => i.id === equippedOutfit.hatId)?.name
      : null,
    watch: equippedOutfit.watchId
      ? CLOTHING_CATALOG.find((i) => i.id === equippedOutfit.watchId)?.name
      : null,
    bag: equippedOutfit.bagId
      ? CLOTHING_CATALOG.find((i) => i.id === equippedOutfit.bagId)?.name
      : null,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gran Boutique Aura Urbana y Probador 3D"
      className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-pink-600 text-white flex items-center justify-center shrink-0">
              <Shirt className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold tracking-tight truncate">
                Gran Boutique Aura Urbana · Probador 3D
              </h2>
              <p className="text-xs text-slate-300 truncate">
                {CLOTHING_CATALOG.length} prendas de jeans, camisas, calzado y accesorios para vestirte como quieras
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!isInsideBoutique && onEnterInterior && (
              <button
                type="button"
                onClick={onEnterInterior}
                className="px-3.5 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-extrabold cursor-pointer"
              >
                Entrar a la Tienda 3D
              </button>
            )}
            <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-right tabular-nums">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Tu Saldo · En Clóset
              </div>
              <div className="text-xs font-extrabold text-emerald-400">
                ${money.toLocaleString('es-CO')} · {ownedIds.length}/{CLOTHING_CATALOG.length}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar boutique"
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main 2-column Probador + Catalog */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[340px_1fr] overflow-hidden">
          {/* Left: Live 3D Fitting Room Mirror */}
          <div className="bg-slate-900 text-white p-4 flex flex-col gap-3 border-r border-slate-800 overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Espejo Probador 3D
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-bold cursor-pointer"
                >
                  {autoSpin ? 'Pausar giro' : 'Girar'}
                </button>
                <button
                  type="button"
                  onClick={onRandomizeOutfit}
                  title="Combinar look de tu clóset"
                  className="px-2 py-1 rounded bg-pink-600 hover:bg-pink-500 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Estilo
                </button>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
              <canvas
                ref={canvasRef}
                width={300}
                height={350}
                onPointerDown={(e) => {
                  dragStateRef.current.dragging = true;
                  dragStateRef.current.lastX = e.clientX;
                }}
                onPointerMove={(e) => {
                  if (!dragStateRef.current.dragging) return;
                  const dx = e.clientX - dragStateRef.current.lastX;
                  dragStateRef.current.lastX = e.clientX;
                  dragStateRef.current.yaw += dx * 0.015;
                }}
                onPointerUp={() => {
                  dragStateRef.current.dragging = false;
                }}
                onPointerLeave={() => {
                  dragStateRef.current.dragging = false;
                }}
                className="w-full h-[320px] block cursor-grab active:cursor-grabbing"
              />
              <div className="absolute bottom-2 left-2 right-2 bg-slate-950/85 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200 flex items-center justify-between gap-2">
                <span className="truncate">
                  {previewItem ? `Probando: ${previewItem.name}` : 'Arrastra para rotar 360°'}
                </span>
                {previewItem && (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    className="text-pink-400 font-bold hover:underline shrink-0 cursor-pointer"
                  >
                    Quitar vista
                  </button>
                )}
              </div>
            </div>

            {/* Active Outfit Summary */}
            <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3 space-y-1.5 text-[11px]">
              <div className="font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                Look Puesto Actualmente
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Superior:</span>
                <span className="font-bold text-white truncate">{activeLabels.top}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Jeans/Pant.:</span>
                <span className="font-bold text-white truncate">{activeLabels.jeans}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Calzado:</span>
                <span className="font-bold text-white truncate">{activeLabels.shoes}</span>
              </div>
              <div className="pt-1 border-t border-slate-700 grid grid-cols-2 gap-1.5">
                {(
                  [
                    {slot: 'glasses', label: 'Gafas', val: activeLabels.glasses},
                    {slot: 'hat', label: 'Gorra', val: activeLabels.hat},
                    {slot: 'watch', label: 'Reloj', val: activeLabels.watch},
                    {slot: 'bag', label: 'Bolso', val: activeLabels.bag},
                  ] as const
                ).map((acc) => (
                  <button
                    key={acc.slot}
                    type="button"
                    disabled={!acc.val}
                    onClick={() => acc.val && onUnequipAccessory(acc.slot)}
                    className={`px-2 py-1 rounded text-left truncate border ${
                      acc.val
                        ? 'bg-pink-950/70 border-pink-500/50 text-pink-200 hover:bg-pink-900/70 cursor-pointer'
                        : 'bg-slate-900/60 border-slate-700 text-slate-500 cursor-default'
                    }`}
                  >
                    {acc.label}: {acc.val ? `${acc.val} ×` : '—'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: 80-Item Catalog & Filters */}
          <div className="flex flex-col min-h-0 bg-slate-50">
            <div className="p-4 bg-white border-b border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      {id: 'all', label: `Todo (${CLOTHING_CATALOG.length})`, icon: ShoppingBag},
                      {id: 'jeans', label: `Jeans & Pantalones (${countByCat('jeans')})`, icon: Shirt},
                      {id: 'tops', label: `Camisas & Chaquetas (${countByCat('tops')})`, icon: Shirt},
                      {id: 'shoes', label: `Calzado (${countByCat('shoes')})`, icon: Footprints},
                      {id: 'accessories', label: `Accesorios (${countByCat('accessories')})`, icon: Glasses},
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = tab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTab(t.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-pink-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar jean, hoodie, gafas..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              {statusMsg && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-900">
                  {statusMsg}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 content-start">
              {filteredItems.map((item) => {
                const owned = ownedIds.includes(item.id);
                const equipped = isEquipped(item);
                const isPreviewing = previewItem?.id === item.id;
                const canAfford = money >= item.price;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3.5 bg-white flex flex-col justify-between gap-2.5 transition ${
                      equipped
                        ? 'border-pink-500 ring-1 ring-pink-400'
                        : isPreviewing
                          ? 'border-sky-500'
                          : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-9 h-9 rounded-lg border border-slate-300 shrink-0 flex items-center justify-center"
                          style={{
                            background: item.secondaryHex
                              ? `linear-gradient(135deg, ${item.colorHex} 60%, ${item.secondaryHex} 60%)`
                              : item.colorHex,
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-extrabold text-slate-900 truncate">
                            {item.name}
                          </h4>
                          <div className="text-[11px] font-semibold text-slate-500">
                            {item.styleTag}
                            {item.subSlot ? ` · ${item.subSlot}` : ''}
                          </div>
                        </div>
                      </div>
                      {equipped && (
                        <span className="px-2 py-0.5 rounded bg-pink-100 text-pink-800 text-[10px] font-extrabold shrink-0">
                          Puesto
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-xs font-black text-slate-900 tabular-nums">
                        {owned ? 'En tu clóset' : `$${item.price.toLocaleString('es-CO')}`}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewItem(isPreviewing ? null : item);
                            setStatusMsg(`Probando "${item.name}" en el espejo 3D.`);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                            isPreviewing
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          }`}
                        >
                          <Eye className="w-3 h-3" />
                          <span>{isPreviewing ? 'Viendo' : 'Probar'}</span>
                        </button>

                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (equipped && item.subSlot) {
                                onUnequipAccessory(item.subSlot);
                                setStatusMsg(`Quitaste ${item.name}.`);
                              } else {
                                onEquipItem(item);
                                setPreviewItem(null);
                                setStatusMsg(`Te pusiste ${item.name}.`);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                              equipped
                                ? 'bg-slate-900 text-white hover:bg-slate-800'
                                : 'bg-pink-600 hover:bg-pink-500 text-white'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            <span>{equipped ? (item.subSlot ? 'Quitar' : 'Puesto') : 'Colocar'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              onBuyItem(item);
                              setPreviewItem(null);
                              setStatusMsg(`Compraste y te pusiste "${item.name}".`);
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                              canAfford
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            Comprar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
