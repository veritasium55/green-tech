import {useState} from 'react';
import {
  Anchor,
  CheckCircle2,
  Compass,
  Glasses,
  Sparkles,
  Sun,
  Umbrella,
  Waves,
  X,
} from 'lucide-react';
import {BEACH_SHOP_ITEMS, BeachShopItem} from '../game/gameData';

export type BeachModalVendor = 'tents' | 'diving';

interface BeachModalProps {
  vendor: BeachModalVendor | null;
  money: number;
  energy: number;
  rentedBeachTent: boolean;
  hasDivingGoggles: boolean;
  hasSwimFins: boolean;
  hasProTank: boolean;
  hasSubmarinePass: boolean;
  onBuyBeachItem: (item: BeachShopItem) => void;
  onBoardSubmarine: () => void;
  onClose: () => void;
}

export function BeachModal({
  vendor,
  money,
  energy,
  rentedBeachTent,
  hasDivingGoggles,
  hasSwimFins,
  hasProTank,
  hasSubmarinePass,
  onBuyBeachItem,
  onBoardSubmarine,
  onClose,
}: BeachModalProps) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!vendor) return null;

  const isTents = vendor === 'tents';
  const items = BEACH_SHOP_ITEMS.filter((i) => i.vendor === vendor);

  const isOwned = (id: string) => {
    if (id === 'beach_tent_vip') return rentedBeachTent;
    if (id === 'dive_goggles') return hasDivingGoggles;
    if (id === 'dive_fins') return hasSwimFins;
    if (id === 'dive_tank') return hasProTank;
    if (id === 'sub_pass') return hasSubmarinePass;
    return false;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isTents ? 'Kiosco Carpas VIP Playa' : 'Tienda de Buceo Coral Azul'}
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div
          className={`px-6 py-4 text-white flex items-center justify-between gap-4 ${
            isTents ? 'bg-amber-800' : 'bg-sky-900'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                isTents ? 'bg-amber-400 text-slate-950' : 'bg-cyan-400 text-slate-950'
              }`}
            >
              {isTents ? <Umbrella className="w-6 h-6" /> : <Glasses className="w-6 h-6" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold tracking-tight truncate">
                {isTents
                  ? 'Kiosco Carpas VIP & Cocos del Sol'
                  : 'Tienda de Buceo & Submarinos Coral Azul'}
              </h2>
              <p className="text-xs text-white/80 truncate">
                {isTents
                  ? 'Playa Bahía Esmeralda · Alquila tu carpa con asoleadoras y refrescos frente al mar'
                  : 'Equípate con Gafas de Buceo para mirar los peces del mar o pilota el Mini-Submarino'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-slate-950/45 border border-white/15 rounded-lg px-3 py-1.5 text-right tabular-nums">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                Saldo / Energía
              </div>
              <div className="text-xs font-extrabold text-emerald-300">
                ${money.toLocaleString('es-CO')} · {Math.round(energy)}% ⚡
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar tienda de playa"
              className="w-9 h-9 rounded-lg bg-slate-950/40 hover:bg-slate-950/70 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {statusMsg && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Active Dive Gear Summary */}
          {!isTents && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Waves className="w-4 h-4 text-sky-600" />
                  Tu Equipo Submarino
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                  <span
                    className={`px-2.5 py-1 rounded-md border ${
                      hasDivingGoggles
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    Gafas de Buceo: {hasDivingGoggles ? 'Activas ✓' : 'Sin gafas (visión turbia)'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md border ${
                      hasSwimFins
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    Aletas: {hasSwimFins ? 'Activas ✓' : 'Estándar'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md border ${
                      hasProTank
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    Tanque O2: {hasProTank ? '3x Duración ✓' : 'Básico'}
                  </span>
                </div>
              </div>

              {hasSubmarinePass && (
                <button
                  type="button"
                  onClick={onBoardSubmarine}
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Anchor className="w-4 h-4" />
                  <span>Ir al Mini-Submarino Amarillo</span>
                </button>
              )}
            </div>
          )}

          {isTents && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-amber-950">
                <Sun className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  {rentedBeachTent
                    ? 'Tu Carpa Playera VIP con asoleadoras y tabla de surf ya está armada en la arena frente al kiosco.'
                    : 'Alquila la Carpa Playera VIP para desplegar cabañas con sombra y camastros frente al mar.'}
                </span>
              </div>
              {rentedBeachTent && (
                <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-xs font-bold shrink-0">
                  Armada ✓
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map((item) => {
              const owned = isOwned(item.id);
              const canAfford = money >= item.price;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4 bg-slate-50 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900">{item.name}</h3>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.description}</p>
                    <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-sky-700">
                      <Compass className="w-3.5 h-3.5" />
                      <span>{item.badge}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                    <span className="text-sm font-black text-slate-900 tabular-nums">
                      ${item.price.toLocaleString('es-CO')} COP
                    </span>
                    <button
                      type="button"
                      disabled={owned || !canAfford}
                      onClick={() => {
                        onBuyBeachItem(item);
                        setStatusMsg(`¡Adquiriste ${item.name}!`);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                        owned
                          ? 'bg-emerald-100 text-emerald-800 cursor-default'
                          : canAfford
                            ? isTents
                              ? 'bg-amber-600 hover:bg-amber-500 text-white'
                              : 'bg-sky-600 hover:bg-sky-500 text-white'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {owned ? 'Activo ✓' : isTents && item.id === 'beach_tent_vip' ? 'Alquilar Carpa' : 'Comprar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Métete al mar y presiona [Shift] o [C] para sumergirte, o sube al Mini-Submarino en el muelle.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
          >
            Volver a la Playa
          </button>
        </div>
      </div>
    </div>
  );
}
