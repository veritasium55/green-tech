import {useState} from 'react';
import {
  Backpack,
  Bug,
  Check,
  Compass,
  Cpu,
  Droplets,
  FlaskConical,
  Hammer,
  Layers,
  Lock,
  ScanLine,
  Sprout,
  X,
} from 'lucide-react';
import {
  ANTI_PEST_ITEMS,
  GARDEN_TOOL_META,
  PestItemId,
  RoleProfile,
  ToolMode,
  WORLD_PICKUPS,
} from '../game/gameData';
import {soundFX} from '../game/soundEffects';
import type {MapPinTarget} from './Minimap';

interface InventoryModalProps {
  open: boolean;
  activeRole: RoleProfile;
  activeTool: ToolMode;
  ownedTools: ToolMode[];
  equippedPestItem: PestItemId;
  pestStock: Record<PestItemId, number>;
  waterCharges: number;
  seedCount: number;
  compostCharges: number;
  probeCharges: number;
  sampleCount: number;
  collectedPickupIds: string[];
  playerCoord: {x: number; z: number};
  onEquipTool: (tool: ToolMode) => void;
  onEquipPestItem: (item: PestItemId, alsoEquipTool?: boolean) => void;
  onSetGpsPin: (pin: MapPinTarget | null) => void;
  onClose: () => void;
}

type InventoryTab = 'all' | 'tools' | 'pests';

function renderToolIcon(tool: ToolMode, className: string) {
  if (tool === 'escaner') return <ScanLine className={className} />;
  if (tool === 'riego') return <Droplets className={className} />;
  if (tool === 'biocontrol') return <Bug className={className} />;
  if (tool === 'sembrar') return <Sprout className={className} />;
  if (tool === 'azadon') return <Hammer className={className} />;
  if (tool === 'compost') return <Layers className={className} />;
  if (tool === 'sonda') return <Cpu className={className} />;
  return <FlaskConical className={className} />;
}

function cardinalShort(dx: number, dz: number): string {
  const angle = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return dirs[Math.round(((angle % 360) + 360) % 360 / 45) % 8];
}

export function InventoryModal({
  open,
  activeRole,
  activeTool,
  ownedTools,
  equippedPestItem,
  pestStock,
  waterCharges,
  seedCount,
  compostCharges,
  probeCharges,
  sampleCount,
  collectedPickupIds,
  playerCoord,
  onEquipTool,
  onEquipPestItem,
  onSetGpsPin,
  onClose,
}: InventoryModalProps) {
  const [tab, setTab] = useState<InventoryTab>('all');

  if (!open) return null;

  const totalBioCharges =
    pestStock.general_bio +
    pestStock.trampa_babosas +
    pestStock.macerado_ajo +
    pestStock.ortiga_neem;

  const toolStockText = (tool: ToolMode): string => {
    if (tool === 'escaner' || tool === 'azadon') return 'Uso ilimitado';
    if (tool === 'riego') return `${waterCharges} cargas mL`;
    if (tool === 'biocontrol') return `${totalBioCharges} dosis listas`;
    if (tool === 'sembrar') return `${seedCount} plántulas`;
    if (tool === 'compost') return `${compostCharges} cargas`;
    if (tool === 'sonda') return `${probeCharges} sondas`;
    return `${sampleCount} muestras`;
  };

  const activeToolMeta = GARDEN_TOOL_META.find((t) => t.id === activeTool) ?? GARDEN_TOOL_META[0];
  const activePestMeta =
    ANTI_PEST_ITEMS.find((p) => p.id === equippedPestItem) ?? ANTI_PEST_ITEMS[0];

  const remainingPickups = WORLD_PICKUPS.filter((pk) => !collectedPickupIds.includes(pk.id));

  const guideToPoint = (label: string, x: number, z: number) => {
    soundFX.playMicrobitB();
    onSetGpsPin({label, x, z});
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Inventario de Herramientas e Insumos de la Huerta"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/85"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-700 rounded-md shadow-2xl text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded bg-emerald-950 border border-emerald-600/70 flex items-center justify-center shrink-0">
              <Backpack className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-white truncate">
                Inventario de la Huerta e Insumos Anti-Plagas
              </h2>
              <p className="text-xs font-mono tabular-nums text-slate-400 truncate">
                {activeRole.title} · Herramientas: {ownedTools.length}/8 · Cajas recogidas:{' '}
                {collectedPickupIds.length}/{WORLD_PICKUPS.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.playMicrobitA();
              onClose();
            }}
            aria-label="Cerrar inventario"
            className="p-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Loadout Strip */}
        <div className="px-5 py-3 bg-slate-900/90 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-950/80 border border-slate-700/80 rounded px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {renderToolIcon(activeTool, 'w-4 h-4 text-teal-300 shrink-0')}
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-slate-400">
                  En mano ahora · Tecla [{activeToolMeta.hotkey}]
                </div>
                <div className="font-semibold text-white truncate">{activeToolMeta.name}</div>
              </div>
            </div>
            <span className="font-mono tabular-nums text-[11px] text-emerald-300 shrink-0">
              {toolStockText(activeTool)}
            </span>
          </div>

          <div className="bg-slate-950/80 border border-slate-700/80 rounded px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-3 h-3 rounded-sm shrink-0 border border-white/25"
                style={{backgroundColor: activePestMeta.colorHex}}
              />
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-slate-400">
                  Fórmula equipada en Atomizador [3]
                </div>
                <div className="font-semibold text-white truncate">{activePestMeta.name}</div>
              </div>
            </div>
            <span className="font-mono tabular-nums text-[11px] text-amber-300 shrink-0">
              {pestStock[equippedPestItem]} dosis
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`px-3 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'all'
                  ? 'bg-teal-700 text-white border-teal-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              Todo ({ownedTools.length}/8 · {totalBioCharges} dosis)
            </button>
            <button
              type="button"
              onClick={() => setTab('tools')}
              className={`px-3 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'tools'
                  ? 'bg-teal-700 text-white border-teal-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              Herramientas (8)
            </button>
            <button
              type="button"
              onClick={() => setTab('pests')}
              className={`px-3 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'pests'
                  ? 'bg-teal-700 text-white border-teal-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              Anti-Plagas e Insumos
            </button>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Atajo [I] abrir/cerrar · [E] recoger cajas en la huerta
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {(tab === 'all' || tab === 'pests') && (
            <section>
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold text-white">
                  Fórmulas Anti-Plagas para Bio-Control [3]
                </h3>
                <span className="text-[11px] font-mono text-emerald-300">
                  Fórmula correcta = 100 % erradicación + $8.000 COP bono
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ANTI_PEST_ITEMS.map((item) => {
                  const count = pestStock[item.id] ?? 0;
                  const isEquipped = equippedPestItem === item.id;
                  const uncollectedPickup = WORLD_PICKUPS.find(
                    (pk) =>
                      pk.pestItemId === item.id && !collectedPickupIds.includes(pk.id)
                  );
                  const guideX = uncollectedPickup ? uncollectedPickup.x : item.defaultPickupX;
                  const guideZ = uncollectedPickup ? uncollectedPickup.z : item.defaultPickupZ;
                  const dist = Math.round(
                    Math.hypot(guideX - playerCoord.x, guideZ - playerCoord.z)
                  );
                  const dir = cardinalShort(guideX - playerCoord.x, guideZ - playerCoord.z);

                  return (
                    <div
                      key={item.id}
                      className={`rounded border p-3.5 flex flex-col justify-between gap-3 ${
                        isEquipped
                          ? 'bg-emerald-950/45 border-emerald-500/80'
                          : count > 0
                            ? 'bg-slate-950/75 border-slate-700'
                            : 'bg-slate-950/40 border-slate-800 opacity-85'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                              style={{backgroundColor: item.colorHex}}
                            />
                            <div className="font-semibold text-sm text-white truncate">
                              {item.name}
                            </div>
                          </div>
                          <span
                            className={`font-mono tabular-nums text-xs font-bold shrink-0 ${
                              count > 0 ? 'text-amber-300' : 'text-rose-400'
                            }`}
                          >
                            {count} dosis
                          </span>
                        </div>

                        <div className="mt-1 text-[11px] font-mono text-teal-300">
                          Objetivo: {item.targetPestLabel} · {item.potencyLabel}
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                          {item.recipeSummary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                        <span className="text-[11px] font-mono text-slate-400 truncate">
                          {uncollectedPickup
                            ? `Caja disponible: ${dist} m al ${dir}`
                            : item.pickupHint}
                        </span>
                        {count > 0 ? (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                soundFX.playMicrobitB();
                                onEquipPestItem(item.id, false);
                              }}
                              className={`px-2.5 py-1.5 rounded text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                                isEquipped
                                  ? 'bg-emerald-700 text-white border-emerald-400'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600'
                              }`}
                            >
                              {isEquipped && <Check className="w-3.5 h-3.5" />}
                              <span>{isEquipped ? 'Fórmula activa' : 'Equipar fórmula'}</span>
                            </button>
                            {ownedTools.includes('biocontrol') && activeTool !== 'biocontrol' && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundFX.playHealChime();
                                  onEquipPestItem(item.id, true);
                                  onClose();
                                }}
                                className="px-2.5 py-1.5 rounded text-xs font-semibold bg-teal-700 hover:bg-teal-600 text-white border border-teal-400 cursor-pointer whitespace-nowrap shrink-0"
                              >
                                Usar con [3]
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => guideToPoint(item.shortName, guideX, guideZ)}
                            className="px-2.5 py-1.5 rounded text-xs font-semibold bg-sky-700 hover:bg-sky-600 text-white border border-sky-400 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                          >
                            <Compass className="w-3.5 h-3.5" />
                            <span>Guiar en Minimapa</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'tools') && (
            <section>
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold text-white">
                  Herramientas de Campo y Manejo Integrado (8)
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  Teclas [1-8] para cambio rápido
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {GARDEN_TOOL_META.map((tool) => {
                  const owned = ownedTools.includes(tool.id);
                  const isActive = activeTool === tool.id;
                  const dist =
                    tool.pickupX !== undefined && tool.pickupZ !== undefined
                      ? Math.round(
                          Math.hypot(tool.pickupX - playerCoord.x, tool.pickupZ - playerCoord.z)
                        )
                      : null;
                  const dir =
                    tool.pickupX !== undefined && tool.pickupZ !== undefined
                      ? cardinalShort(tool.pickupX - playerCoord.x, tool.pickupZ - playerCoord.z)
                      : null;

                  return (
                    <div
                      key={tool.id}
                      className={`rounded border p-3.5 flex flex-col justify-between gap-3 ${
                        isActive
                          ? 'bg-teal-950/50 border-teal-400'
                          : owned
                            ? 'bg-slate-950/75 border-slate-700'
                            : 'bg-slate-950/35 border-slate-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {renderToolIcon(
                              tool.id,
                              `w-4 h-4 shrink-0 ${owned ? 'text-teal-300' : 'text-slate-500'}`
                            )}
                            <span className="font-mono text-xs text-slate-400 shrink-0">
                              [{tool.hotkey}]
                            </span>
                            <div
                              className={`font-semibold text-sm truncate ${
                                owned ? 'text-white' : 'text-slate-300'
                              }`}
                            >
                              {tool.name}
                            </div>
                          </div>
                          <span
                            className={`font-mono tabular-nums text-[11px] shrink-0 ${
                              owned ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {owned ? toolStockText(tool.id) : 'Sin recoger'}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                          {tool.description}
                        </p>
                        <div className="mt-1 text-[11px] font-mono text-slate-400">
                          Control de plagas: {tool.pestUtility}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                        <span className="text-[11px] font-mono text-slate-400 truncate">
                          {owned
                            ? 'Disponible en cinturón'
                            : dist !== null && dir
                              ? `A ${dist} m al ${dir} en la Huerta`
                              : tool.unlockLocationHint}
                        </span>

                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playMicrobitA();
                              onEquipTool(tool.id);
                              onClose();
                            }}
                            className={`px-2.5 py-1.5 rounded text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                              isActive
                                ? 'bg-teal-700 text-white border-teal-400'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600'
                            }`}
                          >
                            {isActive && <Check className="w-3.5 h-3.5" />}
                            <span>{isActive ? 'Equipada en mano' : 'Equipar herramienta'}</span>
                          </button>
                        ) : tool.pickupX !== undefined && tool.pickupZ !== undefined ? (
                          <button
                            type="button"
                            onClick={() => guideToPoint(tool.name, tool.pickupX!, tool.pickupZ!)}
                            className="px-2.5 py-1.5 rounded text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-slate-950 border border-amber-300 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                          >
                            <Compass className="w-3.5 h-3.5" />
                            <span>Guiar en Minimapa</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-mono">
                            <Lock className="w-3.5 h-3.5" /> Bloqueada
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'pests') && (
            <section>
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <h3 className="text-sm font-semibold text-white">
                  Cajas de Suministros y Equipos por Recoger en la Huerta (
                  {remainingPickups.length} restantes)
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  Acércate en 3D y pulsa [E] o Clic
                </span>
              </div>

              {remainingPickups.length === 0 ? (
                <div className="rounded border border-emerald-700/60 bg-emerald-950/35 px-4 py-3 text-xs text-emerald-200">
                  Ya recogiste todas las cajas y herramientas distribuidas en la Huerta Central.
                  Puedes reabastecerte en la Mesa Orgánica, la Estación de Bombeo o la
                  Agroveterinaria.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {remainingPickups.map((pk) => {
                    const dist = Math.round(
                      Math.hypot(pk.x - playerCoord.x, pk.z - playerCoord.z)
                    );
                    const dir = cardinalShort(pk.x - playerCoord.x, pk.z - playerCoord.z);
                    return (
                      <div
                        key={pk.id}
                        className="rounded border border-slate-700/80 bg-slate-950/70 p-3 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-semibold text-white">{pk.name}</div>
                          <div className="mt-0.5 text-[11px] text-slate-400 leading-snug">
                            {pk.subtitle}
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
                          <span className="text-[11px] font-mono tabular-nums text-sky-300">
                            {dist} m al {dir}
                          </span>
                          <button
                            type="button"
                            onClick={() => guideToPoint(pk.name, pk.x, pk.z)}
                            className="px-2 py-1 rounded text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-sky-200 border border-slate-600 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                          >
                            <Compass className="w-3 h-3" />
                            <span>Guiar</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
