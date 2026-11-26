import {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Coins,
  FerrisWheel,
  Gamepad2,
  ShoppingBag,
  Sparkles,
  Ticket,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import {
  AMUSEMENT_PARK_BOUNDS,
  COMBO_PARK_PASS_PRICE,
  FairgroundGameType,
  PARK_RIDES,
  PARK_SHOP_ITEMS,
  ParkRideSpec,
  ParkShopItem,
  ThemeParkKind,
  WATER_PARK_BOUNDS,
} from '../game/gameData';

interface ParkModalProps {
  parkKind: ThemeParkKind | null;
  initialTab?: 'tickets' | 'rides' | 'shop' | 'games' | null;
  initialGame?: FairgroundGameType | null;
  money: number;
  energy: number;
  parkPasses: Record<ThemeParkKind, boolean>;
  onBuyPass: (kind: ThemeParkKind | 'combo') => void;
  onBuyShopItem: (item: ParkShopItem) => void;
  onBoardRide: (ride: ParkRideSpec) => void;
  onMiniGameReward: (copDelta: number, energyDelta: number, summary: string) => void;
  onClose: () => void;
}

export function ParkModal({
  parkKind,
  initialTab = null,
  initialGame = null,
  money,
  energy,
  parkPasses,
  onBuyPass,
  onBuyShopItem,
  onBoardRide,
  onMiniGameReward,
  onClose,
}: ParkModalProps) {
  const [tab, setTab] = useState<'tickets' | 'rides' | 'shop' | 'games'>('tickets');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Mini-game 1: Timing slider bar (Tiro al Blanco / Carrera Splash)
  const [sliderPos, setSliderPos] = useState(50);
  const [sliderActive, setSliderActive] = useState(false);

  // Mini-game 2: Prize wheel / Duck pick
  const [pickedDuck, setPickedDuck] = useState<number | null>(null);
  const [wheelResult, setWheelResult] = useState<string | null>(null);

  useEffect(() => {
    if (parkKind) {
      setTab(initialTab ?? (parkPasses[parkKind] ? 'rides' : 'tickets'));
      setStatusMsg(null);
      setWheelResult(null);
      setPickedDuck(null);
      setSliderActive(initialGame === 'shooting');
    }
  }, [parkKind, initialTab, initialGame, parkPasses]);

  useEffect(() => {
    if (!sliderActive) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) * 0.0042;
      setSliderPos(50 + Math.sin(t) * 46);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sliderActive]);

  if (!parkKind) return null;

  const bounds = parkKind === 'amusement' ? AMUSEMENT_PARK_BOUNDS : WATER_PARK_BOUNDS;
  const hasPass = parkPasses[parkKind];
  const hasBothPasses = parkPasses.amusement && parkPasses.water;
  const parkRides = PARK_RIDES.filter((r) => r.parkKind === parkKind);
  const parkItems = PARK_SHOP_ITEMS.filter((i) => i.parkKind === parkKind);

  const handleShootTarget = () => {
    if (!sliderActive) {
      setSliderActive(true);
      setStatusMsg(null);
      return;
    }
    setSliderActive(false);
    const distFromCenter = Math.abs(sliderPos - 50);
    if (distFromCenter <= 7) {
      const reward = parkKind === 'amusement' ? 12000 : 12500;
      setStatusMsg(`¡Centro perfecto! Ganaste +$${reward.toLocaleString('es-CO')} COP.`);
      onMiniGameReward(
        reward,
        4,
        `Centro perfecto en juego de ${bounds.name}: +$${reward.toLocaleString('es-CO')} COP`
      );
    } else if (distFromCenter <= 18) {
      const reward = 6000;
      setStatusMsg(`¡Buen disparo! Ganaste +$${reward.toLocaleString('es-CO')} COP.`);
      onMiniGameReward(
        reward,
        2,
        `Buen acierto en ${bounds.name}: +$${reward.toLocaleString('es-CO')} COP`
      );
    } else {
      setStatusMsg('Fallaste por poco. ¡Intenta detener la mira en la franja dorada!');
    }
  };

  const handleSpinWheel = () => {
    if (money < 2000) {
      setStatusMsg('Necesitas $2.000 COP para girar la ruleta.');
      return;
    }
    const outcomes = [
      {label: 'Premio Mayor · +$18.000 COP', cop: 16000, eng: 6},
      {label: 'Bono Feria · +$9.000 COP', cop: 7000, eng: 4},
      {label: 'Recarga Vital · +25 % Energía', cop: -2000, eng: 25},
      {label: 'Segundo Lugar · +$5.500 COP', cop: 3500, eng: 2},
      {label: 'Reembolso +$2.500 COP', cop: 500, eng: 0},
    ];
    const pick = outcomes[Math.floor(Math.random() * outcomes.length)];
    setWheelResult(pick.label);
    setStatusMsg(`Ruleta: ${pick.label}`);
    onMiniGameReward(pick.cop, pick.eng, `Ruleta de premios (${bounds.name}): ${pick.label}`);
  };

  const handlePickDuck = (idx: number) => {
    if (money < 1500) {
      setStatusMsg('Necesitas $1.500 COP para jugar.');
      return;
    }
    setPickedDuck(idx);
    const winning = Math.floor(Math.random() * 5);
    if (idx === winning) {
      setStatusMsg('¡Pato Dorado encontrado! Ganaste +$14.000 COP.');
      onMiniGameReward(12500, 6, `Pato Dorado en ${bounds.name}: +$14.000 COP`);
    } else if (Math.abs(idx - winning) === 1) {
      setStatusMsg('¡Pato Plateado! Ganaste +$5.500 COP.');
      onMiniGameReward(4000, 3, `Pato Plateado en ${bounds.name}: +$5.500 COP`);
    } else {
      setStatusMsg('Pato de hule común (+5 % energía refrescante).');
      onMiniGameReward(-1500, 5, `Juego de patitos en ${bounds.name}`);
    }
  };

  const isAmuse = parkKind === 'amusement';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={bounds.name}
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div
          className={`px-6 py-4 text-white flex items-center justify-between gap-4 ${
            isAmuse ? 'bg-rose-900' : 'bg-sky-900'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                isAmuse ? 'bg-rose-600 text-white' : 'bg-cyan-500 text-slate-950'
              }`}
            >
              {isAmuse ? <FerrisWheel className="w-6 h-6" /> : <Waves className="w-6 h-6" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold tracking-tight truncate">{bounds.name}</h2>
              <p className="text-xs text-white/80 truncate">{bounds.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-slate-950/50 border border-white/15 rounded-lg px-3 py-1.5 text-right tabular-nums">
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
              aria-label="Cerrar parque"
              className="w-9 h-9 rounded-lg bg-slate-950/40 hover:bg-slate-950/70 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(
              [
                {id: 'tickets', label: 'Taquilla y Entradas', icon: Ticket},
                {id: 'rides', label: `Atracciones (${parkRides.length})`, icon: FerrisWheel},
                {id: 'shop', label: 'Tienda del Parque', icon: ShoppingBag},
                {id: 'games', label: 'Juegos & Premios', icon: Gamepad2},
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                    active
                      ? isAmuse
                        ? 'bg-rose-700 text-white'
                        : 'bg-sky-700 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div
            className={`px-3 py-1 rounded-md text-xs font-bold border ${
              hasPass
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
          >
            {hasPass ? '✓ Manilla Activa (Acceso Ilimitado)' : 'Sin manilla · Compra tu entrada'}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {statusMsg && (
            <div className="rounded-xl border border-teal-300 bg-teal-50 px-4 py-2.5 text-xs font-semibold text-teal-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {tab === 'tickets' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 p-5 bg-slate-50 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Pasaporte Individual
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1">
                    Manilla Todo el Día · {bounds.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Acceso ilimitado a las 6 atracciones gigantes de este parque cada vez que las
                    visites o subas desde la taquilla.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <span className="text-lg font-black text-slate-900 tabular-nums">
                    ${bounds.passPrice.toLocaleString('es-CO')} COP
                  </span>
                  <button
                    type="button"
                    disabled={hasPass || money < bounds.passPrice}
                    onClick={() => {
                      onBuyPass(parkKind);
                      setStatusMsg(`¡Manilla activada para ${bounds.name}! Ya puedes subir a todas las atracciones.`);
                      setTab('rides');
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                      hasPass
                        ? 'bg-emerald-100 text-emerald-800 cursor-default'
                        : money >= bounds.passPrice
                          ? isAmuse
                            ? 'bg-rose-600 hover:bg-rose-500 text-white'
                            : 'bg-sky-600 hover:bg-sky-500 text-white'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {hasPass ? 'Ya adquirida ✓' : 'Comprar Manilla'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border-2 border-amber-300 p-5 bg-amber-50/70 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    Pasaporte Doble Súper-Ciudad
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1">
                    Combo Mundo Aventura + Parque Acuático Olas del Sol
                  </h3>
                  <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                    Ahorra $8.000 COP y desbloquea las 12 atracciones gigantes en ambos extremos de
                    la ciudad (Noroeste y Sureste).
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-amber-200">
                  <span className="text-lg font-black text-amber-900 tabular-nums">
                    ${COMBO_PARK_PASS_PRICE.toLocaleString('es-CO')} COP
                  </span>
                  <button
                    type="button"
                    disabled={hasBothPasses || money < COMBO_PARK_PASS_PRICE}
                    onClick={() => {
                      onBuyPass('combo');
                      setStatusMsg('¡Combo Bi-Parque activado! Tienes acceso a los 12 juegos de ambos parques.');
                      setTab('rides');
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                      hasBothPasses
                        ? 'bg-emerald-100 text-emerald-800 cursor-default'
                        : money >= COMBO_PARK_PASS_PRICE
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {hasBothPasses ? 'Ambos Activos ✓' : 'Comprar Combo'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'rides' && (
            <div className="space-y-3">
              {!hasPass && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center justify-between gap-3">
                  <span>
                    Necesitas comprar la <strong>Manilla del Parque</strong> en Taquilla para subir
                    a las atracciones.
                  </span>
                  <button
                    type="button"
                    onClick={() => setTab('tickets')}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer shrink-0"
                  >
                    Ir a Taquilla
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {parkRides.map((ride) => (
                  <div
                    key={ride.id}
                    className="rounded-xl border border-slate-200 p-4 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{backgroundColor: ride.accentHex}}
                        />
                        <h4 className="text-sm font-extrabold text-slate-900 truncate">
                          {ride.name}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{ride.subtitle}</p>
                      <div className="mt-1.5 text-[11px] font-bold text-slate-500">
                        {ride.thrillLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!hasPass}
                      onClick={() => onBoardRide(ride)}
                      className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                        hasPass
                          ? isAmuse
                            ? 'bg-rose-600 hover:bg-rose-500 text-white'
                            : 'bg-sky-600 hover:bg-sky-500 text-white'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {hasPass ? 'Subir ahora' : 'Requiere manilla'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'shop' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {parkItems.map((item) => {
                const canAfford = money >= item.price;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-4 bg-slate-50 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">{item.name}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                        <Zap className="w-3.5 h-3.5" />
                        +{item.energyBoost}% Energía
                        {item.pantryBonus ? ` · +${item.pantryBonus} Raciones` : ''}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                      <span className="text-sm font-black text-slate-900 tabular-nums">
                        ${item.price.toLocaleString('es-CO')}
                      </span>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          onBuyShopItem(item);
                          setStatusMsg(`Compraste ${item.name} (+${item.energyBoost}% energía).`);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          canAfford
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Comprar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'games' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Interactive Precision Game */}
              <div
                className={`rounded-xl border p-5 bg-slate-50 space-y-3 ${
                  initialGame === 'shooting' ? 'border-rose-500 ring-1 ring-rose-400' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {isAmuse ? 'Tiro al Blanco de Feria' : 'Dianas de Agua & Splash'}
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    Premio hasta +$12.500 COP
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Inicia el marcador móvil y pulsa <strong>Disparar / Lanzar</strong> justo cuando
                  la aguja cruce la zona dorada del centro.
                </p>

                <div className="relative h-8 rounded-lg bg-slate-900 border border-slate-700 overflow-hidden">
                  <div className="absolute inset-y-0 left-[32%] right-[32%] bg-emerald-500/35" />
                  <div className="absolute inset-y-0 left-[43%] right-[43%] bg-amber-400/80" />
                  <div
                    className="absolute top-0 bottom-0 w-1.5 bg-white shadow"
                    style={{left: `calc(${sliderPos.toFixed(1)}% - 3px)`}}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleShootTarget}
                  className={`w-full py-2.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                    sliderActive
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      : isAmuse
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : 'bg-sky-600 hover:bg-sky-500 text-white'
                  }`}
                >
                  {sliderActive ? '¡DISPARAR AHORA!' : 'Comenzar Ronda (Gratis)'}
                </button>
              </div>

              {/* Prize Wheel Stall */}
              {isAmuse && (
                <div
                  className={`rounded-xl border p-5 bg-slate-50 space-y-3 ${
                    initialGame === 'wheel' ? 'border-indigo-500 ring-1 ring-indigo-400' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Ruleta Gigante de Premios
                    </h3>
                    <span className="text-xs font-bold text-amber-700 tabular-nums">
                      Turno: $2.000 COP
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Prueba tu suerte en la caseta central para ganar bonos de hasta $18.000 COP o
                    recargas de energía.
                  </p>
                  <div className="rounded-lg bg-white border border-slate-200 p-3 text-center text-xs font-bold text-slate-800 min-h-[44px] flex items-center justify-center gap-2">
                    <Coins className="w-4 h-4 text-amber-500" />
                    <span>{wheelResult ?? 'Gira la ruleta para ver tu premio'}</span>
                  </div>
                  <button
                    type="button"
                    disabled={money < 2000}
                    onClick={handleSpinWheel}
                    className={`w-full py-2.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                      money >= 2000
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    Girar Ruleta ($2.000 COP)
                  </button>
                </div>
              )}

              {/* Duck Pond Game (available in Mundo Aventura & Olas del Sol) */}
              <div
                className={`rounded-xl border p-5 bg-slate-50 space-y-3 ${
                  isAmuse ? 'md:col-span-2 ' : ''
                }${initialGame === 'ducks' ? 'border-amber-500 ring-1 ring-amber-400' : 'border-slate-200'}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {isAmuse ? 'Estanque Pesca de Patitos' : 'Pesca de Patitos Tropicales'}
                  </h3>
                  <span className="text-xs font-bold text-sky-700 tabular-nums">
                    Turno: $1.500 COP
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Elige uno de los 5 patitos flotantes en el estanque para descubrir el Pato Dorado
                  (+$14.000 COP).
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={money < 1500}
                      onClick={() => handlePickDuck(idx)}
                      className={`py-2.5 rounded-lg border text-xs font-extrabold cursor-pointer ${
                        pickedDuck === idx
                          ? 'bg-amber-400 border-amber-500 text-slate-950'
                          : 'bg-white border-sky-200 hover:bg-sky-50 text-sky-900'
                      }`}
                    >
                      Pato #{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            También puedes acercarte físicamente a cualquier atracción en el parque y pulsar [E].
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
          >
            Volver al Parque
          </button>
        </div>
      </div>
    </div>
  );
}
