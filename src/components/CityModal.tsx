import {useState} from 'react';
import {
  BookOpen,
  Building2,
  Car,
  Coffee,
  Cpu,
  Croissant,
  Dumbbell,
  Film,
  FlaskConical,
  Hammer,
  HeartPulse,
  Home,
  Landmark,
  Leaf,
  Moon,
  Paintbrush,
  ShoppingBag,
  Sofa,
  Sparkles,
  Store,
  Sun,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import {
  BuildingKind,
  CAR_PAINT_OPTIONS,
  CAR_UPGRADES,
  GEAR_UPGRADES,
  HOME_UPGRADES,
  HOUSE_OPTIONS,
  HouseTierId,
  SHOP_ITEMS,
  VEHICLE_OPTIONS,
  VehicleTierId,
} from '../game/gameData';
import {soundFX} from '../game/soundEffects';

export interface FriendshipEntry {
  points: number;
  topicsAsked: string[];
  greetedToday: boolean;
}

export type MarketGoodsKind = 'samples' | 'bio' | 'compost' | 'seeds';

interface CityModalProps {
  kind: Exclude<BuildingKind, 'apt_entry'>;
  money: number;
  energy: number;
  dayCount: number;
  sampleCount: number;
  bioCharges: number;
  compostCharges: number;
  seedCount: number;
  viablePlotsCount: number;
  harvestedToday: boolean;
  houseTier: HouseTierId;
  vehicleTier: VehicleTierId;
  vehicleHealth: number;
  carPaintHex: number;
  ownedHomeUpgrades: string[];
  ownedGearUpgrades: string[];
  ownedCarUpgrades: string[];
  pantryFood: number;
  bankSavings: number;
  ecoGrantClaimed: boolean;
  friendships: Record<string, FriendshipEntry>;
  onBuyItem: (itemId: string, finalPrice: number) => void;
  onDeliverSamples: () => void;
  onSellHarvest: (totalPay: number) => void;
  onSellMarketGoods: (goods: MarketGoodsKind, unitPay: number) => void;
  onBuyHouse: (tier: Exclude<HouseTierId, 'none'>, finalPrice: number) => void;
  onBuyVehicle: (tier: Exclude<VehicleTierId, 'none'>, finalPrice: number) => void;
  onBuyHomeUpgrade: (upgradeId: string, finalPrice: number) => void;
  onBuyGearUpgrade: (upgradeId: string, finalPrice: number) => void;
  onBuyCarUpgrade: (upgradeId: string, finalPrice: number) => void;
  onChangeCarPaint: (hex: number, price: number) => void;
  onBankDeposit: (amount: number) => void;
  onBankWithdraw: (amount: number) => void;
  onClaimEcoGrant: () => void;
  onEnterInterior: () => void;
  onRestAtHome: () => void;
  onClose: () => void;
}

const HEADER_META: Record<
  Exclude<BuildingKind, 'apt_entry'>,
  {title: string; subtitle: string; bgClass: string}
> = {
  agroshop: {
    title: 'Agroveterinaria El Sembrador',
    subtitle: 'Insumos agroecológicos, plántulas nativas y compra de muestras',
    bgClass: 'bg-emerald-900',
  },
  techshop: {
    title: 'TecnoCuenca Hardware',
    subtitle: 'Sensores Micro:bit v2, sondas P0 y dosificadores mL',
    bgClass: 'bg-sky-900',
  },
  cafe: {
    title: 'Café & Mercado La Esquina',
    subtitle: 'Alimentos energéticos y mercado vecinal de hortalizas limpias',
    bgClass: 'bg-amber-900',
  },
  market: {
    title: 'Gran Mercado Plaza Mayor',
    subtitle: 'Centro mayorista de ventas agrícolas, bio-insumos y productos frescos',
    bgClass: 'bg-green-900',
  },
  mall: {
    title: 'Almacén Hogar & Ciudad Verde',
    subtitle: 'Muebles 3D para tu departamento, equipamiento pro y despensa',
    bgClass: 'bg-purple-900',
  },
  realestate: {
    title: 'Inmobiliaria Vivienda Verde',
    subtitle: 'Departamentos urbanos y casas ecológicas en toda la ciudad',
    bgClass: 'bg-teal-900',
  },
  dealership: {
    title: 'Concesionario Motores del Valle',
    subtitle: 'Vehículos eléctricos, mejoras de carga/velocidad y taller de pintura',
    bgClass: 'bg-blue-900',
  },
  infirmary: {
    title: 'Enfermería Ciudad Verde',
    subtitle: 'Primeros auxilios, curación post-choque y botiquines de emergencia',
    bgClass: 'bg-rose-900',
  },
  workshop: {
    title: 'Taller Artesanal y Herramientas',
    subtitle: 'Afilado de Azadón, boquillas de riego y concentrados orgánicos',
    bgClass: 'bg-amber-800',
  },
  mechanic: {
    title: 'Taller Mecánico El Pistón',
    subtitle: 'Reparación de choques, chasis, defensa reforzada y mantenimiento',
    bgClass: 'bg-orange-900',
  },
  bakery: {
    title: 'Panadería & Pastelería El Trigal',
    subtitle: 'Pan de masa madre, horneados artesanales y raciones de despensa',
    bgClass: 'bg-amber-800',
  },
  library: {
    title: 'Biblioteca & Centro Cultural Ciudad Verde',
    subtitle: 'Atlas agrícola, compendios y guía botánica avanzada (+15 % pago)',
    bgClass: 'bg-indigo-900',
  },
  bank: {
    title: 'Banco Ecológico & Cooperativa',
    subtitle: 'Cuenta de ahorros (+8 % interés diario) y Bono Verde municipal',
    bgClass: 'bg-slate-900',
  },
  gym: {
    title: 'Gimnasio & Bienestar Aire Puro',
    subtitle: 'Acondicionamiento físico y resistencia de campo (-35 % fatiga)',
    bgClass: 'bg-sky-950',
  },
  restaurant: {
    title: 'Restaurante Campestre La Cosecha',
    subtitle: 'Gastronomía orgánica fresca, banquetes y energía total',
    bgClass: 'bg-red-900',
  },
  cinema: {
    title: 'Teatro & Cine Solar Metrópolis',
    subtitle: 'Documentales de naturaleza, combos de cine y reposo cultural',
    bgClass: 'bg-purple-950',
  },
  fashion: {
    title: 'Gran Boutique Aura Urbana',
    subtitle: '80 prendas de jeans, chaquetas, calzado, accesorios y Probador 3D',
    bgClass: 'bg-pink-900',
  },
  home: {
    title: 'Tu Vivienda en la Ciudad',
    subtitle: 'Acceso al interior, descanso y gestión de vivienda',
    bgClass: 'bg-slate-900',
  },
};

export function CityModal({
  kind,
  money,
  energy,
  dayCount,
  sampleCount,
  bioCharges,
  compostCharges,
  seedCount,
  viablePlotsCount,
  harvestedToday,
  houseTier,
  vehicleTier,
  vehicleHealth,
  carPaintHex,
  ownedHomeUpgrades,
  ownedGearUpgrades,
  ownedCarUpgrades,
  pantryFood,
  bankSavings,
  ecoGrantClaimed,
  friendships,
  onBuyItem,
  onDeliverSamples,
  onSellHarvest,
  onSellMarketGoods,
  onBuyHouse,
  onBuyVehicle,
  onBuyHomeUpgrade,
  onBuyGearUpgrade,
  onBuyCarUpgrade,
  onChangeCarPaint,
  onBankDeposit,
  onBankWithdraw,
  onClaimEcoGrant,
  onEnterInterior,
  onRestAtHome,
  onClose,
}: CityModalProps) {
  const [mallTab, setMallTab] = useState<'muebles' | 'equipo'>('muebles');
  const [dealerTab, setDealerTab] = useState<'vehiculos' | 'mejoras'>('vehiculos');

  const meta = HEADER_META[kind];

  const luciaPts = friendships['NPC-LUCIA']?.points ?? 0;
  const andresPts = friendships['NPC-ANDRES']?.points ?? 0;
  const valeriaPts = friendships['NPC-VALERIA']?.points ?? 0;
  const mateoPts = friendships['NPC-MATEO']?.points ?? 0;
  const sofiaPts = friendships['NPC-SOFIA']?.points ?? 0;
  const tomasPts = friendships['NPC-TOMAS']?.points ?? 0;
  const beatrizPts = friendships['NPC-BEATRIZ']?.points ?? 0;
  const ernestoPts = friendships['NPC-ERNESTO']?.points ?? 0;
  const hectorPts = friendships['NPC-HECTOR']?.points ?? 0;
  const lorenaPts = friendships['NPC-LORENA']?.points ?? 0;
  const darioPts = friendships['NPC-DARIO']?.points ?? 0;
  const julianPts = friendships['NPC-JULIAN']?.points ?? 0;
  const robertoPts = friendships['NPC-ROBERTO']?.points ?? 0;
  const paulaPts = friendships['NPC-PAULA']?.points ?? 0;

  const agroDiscount = luciaPts >= 50 ? 0.2 : 0;
  const harvestBonus = andresPts >= 50 ? 1.25 : 1;
  const houseDiscount = valeriaPts >= 60 ? 0.15 : 0;
  const carDiscount = mateoPts >= 60 ? 0.15 : 0;
  const mallDiscount = tomasPts >= 50 ? 0.15 : 0;
  const infirmaryDiscount = beatrizPts >= 45 ? 0.25 : 0;
  const workshopDiscount = ernestoPts >= 45 ? 0.2 : 0;
  const mechanicDiscount = hectorPts >= 45 ? 0.25 : 0;
  const bakeryDiscount = lorenaPts >= 45 ? 0.2 : 0;
  const libraryDiscount = darioPts >= 45 ? 0.2 : 0;
  const gymDiscount = julianPts >= 45 ? 0.2 : 0;
  const restaurantDiscount = robertoPts >= 45 ? 0.2 : 0;
  const cinemaDiscount = paulaPts >= 45 ? 0.2 : 0;

  // Gran Mercado Plaza Mayor dynamic daily pricing & bonuses
  const dailyCycle = [1.0, 1.15, 1.25, 1.1, 1.35][(dayCount - 1) % 5];
  const sofiaMult = sofiaPts >= 50 ? 1.2 : 1;
  const vanMult = vehicleTier === 'ecovan' ? 1.15 : 1;
  const trunkMult = ownedCarUpgrades.includes('car_trunk') ? 1.3 : 1;
  const deskMult = ownedHomeUpgrades.includes('home_desk') ? 1.1 : 1;
  const marketTotalMult = dailyCycle * sofiaMult * vanMult * trunkMult * deskMult;

  const shopItems =
    kind === 'agroshop' ||
    kind === 'techshop' ||
    kind === 'cafe' ||
    kind === 'market' ||
    kind === 'infirmary' ||
    kind === 'workshop' ||
    kind === 'mechanic' ||
    kind === 'bakery' ||
    kind === 'library' ||
    kind === 'gym' ||
    kind === 'restaurant' ||
    kind === 'cinema'
      ? SHOP_ITEMS.filter((i) => i.shop === kind)
      : [];

  const harvestBase = viablePlotsCount * 35000;
  const harvestTotal = Math.round(harvestBase * harvestBonus);
  const marketHarvestTotal = Math.round(viablePlotsCount * 42000 * marketTotalMult);

  const ownedHouse = HOUSE_OPTIONS.find((h) => h.id === houseTier);
  const ownedVehicle = VEHICLE_OPTIONS.find((v) => v.id === vehicleTier);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75"
    >
      <div className="w-full max-w-3xl bg-white border border-slate-300 rounded-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className={`px-6 py-4 ${meta.bgClass} text-white flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-white/15 flex items-center justify-center">
              {kind === 'agroshop' && <Leaf className="w-5 h-5" />}
              {kind === 'techshop' && <Cpu className="w-5 h-5" />}
              {kind === 'cafe' && <Coffee className="w-5 h-5" />}
              {kind === 'market' && <Store className="w-5 h-5" />}
              {kind === 'mall' && <Sofa className="w-5 h-5" />}
              {kind === 'realestate' && <Building2 className="w-5 h-5" />}
              {kind === 'dealership' && <Car className="w-5 h-5" />}
              {kind === 'infirmary' && <HeartPulse className="w-5 h-5" />}
              {kind === 'workshop' && <Hammer className="w-5 h-5" />}
              {kind === 'mechanic' && <Wrench className="w-5 h-5" />}
              {kind === 'bakery' && <Croissant className="w-5 h-5" />}
              {kind === 'library' && <BookOpen className="w-5 h-5" />}
              {kind === 'bank' && <Landmark className="w-5 h-5" />}
              {kind === 'gym' && <Dumbbell className="w-5 h-5" />}
              {kind === 'restaurant' && <Utensils className="w-5 h-5" />}
              {kind === 'cinema' && <Film className="w-5 h-5" />}
              {kind === 'home' && <Home className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-semibold">{meta.title}</h2>
              <p className="text-xs text-slate-200 font-mono">{meta.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-200 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Balance & Status Strip */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-bold text-emerald-800">
              Saldo: ${money.toLocaleString('es-CO')} COP
            </span>
            <span className="text-amber-800 font-semibold">
              Energía: {Math.round(energy)} %
            </span>
            <span className="text-slate-600">Día {dayCount}</span>
            <span className="text-slate-600">Despensa: {pantryFood} rac.</span>
          </div>
          {kind === 'agroshop' && agroDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-sans font-semibold">
              20 % dto. amistad con Lucía activo
            </span>
          )}
          {kind === 'cafe' && andresPts >= 50 && (
            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-sans font-semibold">
              +25 % pago por amistad con Andrés
            </span>
          )}
          {kind === 'market' && (
            <span className="px-2 py-0.5 rounded bg-green-100 text-green-900 font-sans font-semibold">
              Cotización de hoy: x{marketTotalMult.toFixed(2)}
            </span>
          )}
          {kind === 'mall' && mallDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-sans font-semibold">
              15 % dto. amistad con Tomás activo
            </span>
          )}
          {kind === 'realestate' && houseDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-sans font-semibold">
              15 % dto. amistad con Valeria activo
            </span>
          )}
          {kind === 'dealership' && carDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-sans font-semibold">
              15 % dto. amistad con Mateo activo
            </span>
          )}
          {kind === 'infirmary' && infirmaryDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-sans font-semibold">
              25 % dto. amistad con Beatriz activo
            </span>
          )}
          {kind === 'workshop' && workshopDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-sans font-semibold">
              20 % dto. amistad con Ernesto activo
            </span>
          )}
          {kind === 'mechanic' && mechanicDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 font-sans font-semibold">
              25 % dto. amistad con Héctor activo
            </span>
          )}
          {kind === 'bakery' && bakeryDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-sans font-semibold">
              20 % dto. amistad con Lorena activo
            </span>
          )}
          {kind === 'library' && libraryDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-sans font-semibold">
              20 % dto. amistad con Darío activo
            </span>
          )}
          {kind === 'gym' && gymDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-sans font-semibold">
              20 % dto. amistad con Julián activo
            </span>
          )}
          {kind === 'restaurant' && restaurantDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-sans font-semibold">
              20 % dto. amistad con Roberto activo
            </span>
          )}
          {kind === 'cinema' && cinemaDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-sans font-semibold">
              20 % dto. amistad con Paula activo
            </span>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Standard Retail Shops, Market, Infirmary, Workshop & New City Establishments */}
          {(kind === 'agroshop' ||
            kind === 'techshop' ||
            kind === 'cafe' ||
            kind === 'market' ||
            kind === 'infirmary' ||
            kind === 'workshop' ||
            kind === 'bakery' ||
            kind === 'library' ||
            kind === 'gym' ||
            kind === 'restaurant' ||
            kind === 'cinema') && (
            <div className="space-y-3">
              {kind === 'library' && (() => {
                const guide = GEAR_UPGRADES.find((g) => g.id === 'gear_field_guide');
                if (!guide) return null;
                const finalPrice = Math.round(guide.price * (1 - libraryDiscount));
                const owned = ownedGearUpgrades.includes(guide.id);
                return (
                  <div
                    className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                      owned ? 'border-indigo-400 bg-indigo-50' : 'border-indigo-200 bg-indigo-50/70'
                    }`}
                  >
                    <div className="max-w-md space-y-0.5">
                      <div className="font-semibold text-indigo-950 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-indigo-700" />
                        <span>{guide.name}</span>
                      </div>
                      <p className="text-slate-700">{guide.description}</p>
                      <p className="text-indigo-800 font-medium">{guide.effectText}</p>
                    </div>
                    <button
                      type="button"
                      disabled={owned || money < finalPrice}
                      onClick={() => {
                        soundFX.playHealChime();
                        onBuyGearUpgrade(guide.id, finalPrice);
                      }}
                      className="px-3.5 py-2 rounded bg-indigo-800 hover:bg-indigo-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                    >
                      {owned ? 'Certificado' : `Adquirir $${finalPrice.toLocaleString('es-CO')}`}
                    </button>
                  </div>
                );
              })()}

              {kind === 'gym' && (() => {
                const stamina = GEAR_UPGRADES.find((g) => g.id === 'gear_stamina');
                if (!stamina) return null;
                const finalPrice = Math.round(stamina.price * (1 - gymDiscount));
                const owned = ownedGearUpgrades.includes(stamina.id);
                return (
                  <div
                    className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                      owned ? 'border-sky-400 bg-sky-50' : 'border-sky-200 bg-sky-50/70'
                    }`}
                  >
                    <div className="max-w-md space-y-0.5">
                      <div className="font-semibold text-sky-950 flex items-center gap-1.5">
                        <Dumbbell className="w-4 h-4 text-sky-700" />
                        <span>{stamina.name}</span>
                      </div>
                      <p className="text-slate-700">{stamina.description}</p>
                      <p className="text-sky-800 font-medium">{stamina.effectText}</p>
                    </div>
                    <button
                      type="button"
                      disabled={owned || money < finalPrice}
                      onClick={() => {
                        soundFX.playHealChime();
                        onBuyGearUpgrade(stamina.id, finalPrice);
                      }}
                      className="px-3.5 py-2 rounded bg-sky-800 hover:bg-sky-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                    >
                      {owned ? 'Membresía activa' : `Inscribirse $${finalPrice.toLocaleString('es-CO')}`}
                    </button>
                  </div>
                );
              })()}
              {kind === 'infirmary' && (
                <div className="p-3.5 rounded-md border border-rose-200 bg-rose-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-rose-950 flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4 text-rose-700" />
                      Triaje y Atención Médica Inmediata (Enf. Beatriz Molina)
                    </div>
                    <p className="text-slate-700 mt-0.5">
                      Estado físico actual: <strong>{Math.round(energy)} % energía</strong>. Si
                      sufriste un atropello o choque vehicular, recupérate aquí al instante.
                    </p>
                  </div>
                </div>
              )}

              {kind === 'workshop' && (() => {
                const forgedHoe = GEAR_UPGRADES.find((g) => g.id === 'gear_reinforced_hoe');
                if (!forgedHoe) return null;
                const finalHoePrice = Math.round(forgedHoe.price * (1 - workshopDiscount));
                const ownedHoe = ownedGearUpgrades.includes(forgedHoe.id);
                return (
                  <div
                    className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                      ownedHoe ? 'border-amber-400 bg-amber-50' : 'border-amber-200 bg-amber-50/70'
                    }`}
                  >
                    <div className="max-w-md space-y-0.5">
                      <div className="font-semibold text-amber-950 flex items-center gap-1.5">
                        <Hammer className="w-4 h-4 text-amber-700" />
                        <span>{forgedHoe.name}</span>
                      </div>
                      <p className="text-slate-700">{forgedHoe.description}</p>
                      <p className="text-amber-800 font-medium">{forgedHoe.effectText}</p>
                    </div>
                    <button
                      type="button"
                      disabled={ownedHoe || money < finalHoePrice}
                      onClick={() => {
                        soundFX.playHealChime();
                        onBuyGearUpgrade(forgedHoe.id, finalHoePrice);
                      }}
                      className="px-3.5 py-2 rounded bg-amber-800 hover:bg-amber-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                    >
                      {ownedHoe ? 'Forjado y equipado' : `Forjar $${finalHoePrice.toLocaleString('es-CO')}`}
                    </button>
                  </div>
                );
              })()}

              {kind === 'agroshop' && (
                <div className="p-3.5 rounded-md border border-emerald-200 bg-emerald-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-emerald-950 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-emerald-700" />
                      Entregar muestras botánicas a Lucía ({sampleCount} disponibles)
                    </div>
                    <p className="text-slate-700 mt-0.5">
                      Lucía analiza tus muestras foliares en laboratorio y paga $25.000 COP por cada
                      una.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={sampleCount <= 0}
                    onClick={() => {
                      soundFX.playHealChime();
                      onDeliverSamples();
                    }}
                    className="px-3.5 py-2 rounded bg-emerald-700 hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold cursor-pointer"
                  >
                    Entregar (+${(sampleCount * 25000).toLocaleString('es-CO')})
                  </button>
                </div>
              )}

              {kind === 'cafe' && (
                <div className="p-3.5 rounded-md border border-amber-200 bg-amber-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-amber-950 flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-amber-700" />
                      Vender cosecha vecinal ({viablePlotsCount} parcelas viables hoy)
                    </div>
                    <p className="text-slate-700 mt-0.5">
                      {harvestedToday
                        ? 'Ya vendiste la cosecha diaria. Descansa en casa para volver a cosechar mañana.'
                        : 'Cada parcela estabilizada en estado viable produce hortalizas frescas para vender.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={harvestedToday || viablePlotsCount <= 0}
                    onClick={() => {
                      soundFX.playHealChime();
                      onSellHarvest(harvestTotal);
                    }}
                    className="px-3.5 py-2 rounded bg-amber-700 hover:bg-amber-800 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold cursor-pointer"
                  >
                    {harvestedToday
                      ? 'Vendido hoy'
                      : `Vender (+$${harvestTotal.toLocaleString('es-CO')})`}
                  </button>
                </div>
              )}

              {kind === 'market' && (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-md border border-green-300 bg-green-50 text-green-950">
                    <div className="font-semibold">
                      Puestos Mayoristas de Plaza Mayor (Cotización Día {dayCount}: x
                      {dailyCycle.toFixed(2)})
                    </div>
                    <p className="text-slate-700 mt-0.5">
                      Bonos activos:{' '}
                      {sofiaPts >= 50 ? 'Amistad Sofía +20% · ' : ''}
                      {vehicleTier === 'ecovan' ? 'Furgoneta +15% · ' : ''}
                      {ownedCarUpgrades.includes('car_trunk') ? 'Maletero Frío +30% · ' : ''}
                      {ownedHomeUpgrades.includes('home_desk') ? 'Monitor Mercado +10% · ' : ''}
                      {sofiaPts < 50 &&
                      vehicleTier !== 'ecovan' &&
                      !ownedCarUpgrades.includes('car_trunk')
                        ? 'Sube amistad con Sofía o equipa furgoneta/maletero para multiplicar tus ventas.'
                        : 'Multiplicadores aplicados automáticamente.'}
                    </p>
                  </div>

                  {/* Wholesale harvest sale */}
                  <div className="p-3.5 rounded-md border border-emerald-200 bg-white flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">
                        Lote Mayorista de Hortalizas ({viablePlotsCount} parcelas viables)
                      </div>
                      <p className="text-slate-600">
                        Mejor precio de la ciudad para cosecha orgánica certificada.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={harvestedToday || viablePlotsCount <= 0}
                      onClick={() => {
                        soundFX.playHealChime();
                        onSellHarvest(marketHarvestTotal);
                      }}
                      className="px-3.5 py-2 rounded bg-green-700 hover:bg-green-800 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer"
                    >
                      {harvestedToday
                        ? 'Lote vendido hoy'
                        : `Vender (+$${marketHarvestTotal.toLocaleString('es-CO')})`}
                    </button>
                  </div>

                  {/* Sellable surplus items */}
                  {(
                    [
                      {
                        id: 'samples' as MarketGoodsKind,
                        label: 'Muestra Botánica Certificada',
                        count: sampleCount,
                        basePrice: 30000,
                      },
                      {
                        id: 'bio' as MarketGoodsKind,
                        label: 'Frasco de Bio-Control Artesanal',
                        count: bioCharges,
                        basePrice: 18000,
                      },
                      {
                        id: 'compost' as MarketGoodsKind,
                        label: 'Saco de Compost Orgánico Maduro',
                        count: compostCharges,
                        basePrice: 16000,
                      },
                      {
                        id: 'seeds' as MarketGoodsKind,
                        label: 'Plántula Nativa en Maceta',
                        count: seedCount,
                        basePrice: 14000,
                      },
                    ] as const
                  ).map((row) => {
                    const unitPay = Math.round(row.basePrice * marketTotalMult);
                    return (
                      <div
                        key={row.id}
                        className="p-3 rounded-md border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">
                            {row.label}{' '}
                            <span className="font-mono text-emerald-700">
                              ({row.count} en inventario)
                            </span>
                          </div>
                          <div className="text-slate-500">
                            Precio actual: ${unitPay.toLocaleString('es-CO')} COP / unidad
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={row.count <= 0}
                          onClick={() => {
                            soundFX.playHealChime();
                            onSellMarketGoods(row.id, unitPay);
                          }}
                          className="px-3.5 py-2 rounded bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer"
                        >
                          Vender 1 (+${unitPay.toLocaleString('es-CO')})
                        </button>
                      </div>
                    );
                  })}

                  <div className="pt-2 font-semibold text-slate-800">
                    Puestos de alimentos y despensa para tu hogar:
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5">
                {shopItems.map((item) => {
                  const discount =
                    kind === 'agroshop'
                      ? agroDiscount
                      : kind === 'infirmary'
                        ? infirmaryDiscount
                        : kind === 'workshop'
                          ? workshopDiscount
                          : kind === 'bakery'
                            ? bakeryDiscount
                            : kind === 'library'
                              ? libraryDiscount
                              : kind === 'gym'
                                ? gymDiscount
                                : kind === 'restaurant'
                                  ? restaurantDiscount
                                  : kind === 'cinema'
                                    ? cinemaDiscount
                                    : 0;
                  const finalPrice = Math.round(item.price * (1 - discount));
                  const canAfford = money >= finalPrice;
                  const isFreeCoffee =
                    item.id === 'buy_coffee' && andresPts >= 50 && energy < 95;
                  const effectivePrice = isFreeCoffee ? 0 : finalPrice;

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-md border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="max-w-md">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-teal-800 font-mono text-[10px]">
                            {item.rewardText}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-0.5">{item.description}</p>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford && !isFreeCoffee}
                        onClick={() => {
                          soundFX.playMicrobitB();
                          onBuyItem(item.id, effectivePrice);
                        }}
                        className="px-3.5 py-2 rounded bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                      >
                        {isFreeCoffee
                          ? 'Cortesía amigo ($0)'
                          : `Comprar $${effectivePrice.toLocaleString('es-CO')}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Eco Bank: Banco Ecológico & Cooperativa */}
          {kind === 'bank' && (
            <div className="space-y-4">
              <div className="p-4 rounded-md border border-teal-200 bg-teal-50 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-bold text-teal-700">
                    Bóveda de Ahorro Verde (+8 % rendimiento al dormir)
                  </div>
                  <div className="text-2xl font-black text-slate-900 font-mono tabular-nums mt-0.5">
                    ${bankSavings.toLocaleString('es-CO')} COP
                  </div>
                  <p className="text-slate-600 mt-1">
                    Cada vez que descansas hasta mañana, tus ahorros generan un +8 % de interés automático.
                  </p>
                </div>
                <Landmark className="w-10 h-10 text-teal-700 shrink-0" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-md border border-slate-200 bg-white space-y-2.5">
                  <div className="font-semibold text-slate-900">Depositar desde efectivo</div>
                  <div className="flex flex-wrap gap-2">
                    {[25000, 50000, 100000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        disabled={money < amt}
                        onClick={() => {
                          soundFX.playMicrobitB();
                          onBankDeposit(amt);
                        }}
                        className="px-3 py-1.5 rounded bg-teal-800 hover:bg-teal-900 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer"
                      >
                        +${amt.toLocaleString('es-CO')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-md border border-slate-200 bg-white space-y-2.5">
                  <div className="font-semibold text-slate-900">Retirar a efectivo</div>
                  <div className="flex flex-wrap gap-2">
                    {[25000, 50000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        disabled={bankSavings < amt}
                        onClick={() => {
                          soundFX.playMicrobitB();
                          onBankWithdraw(amt);
                        }}
                        className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer"
                      >
                        -${amt.toLocaleString('es-CO')}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={bankSavings <= 0}
                      onClick={() => {
                        soundFX.playHealChime();
                        onBankWithdraw(bankSavings);
                      }}
                      className="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer"
                    >
                      Retirar todo
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-md border border-emerald-300 bg-emerald-50 flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-md space-y-0.5">
                  <div className="font-semibold text-emerald-950">
                    Subsidio Municipal de Agricultura Sostenible
                  </div>
                  <p className="text-slate-700">
                    Al mantener al menos <strong>4 parcelas viables</strong> en la huerta, puedes
                    reclamar el incentivo municipal de <strong>+$85.000 COP</strong> una vez.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={ecoGrantClaimed || viablePlotsCount < 4}
                  onClick={() => {
                    soundFX.playHealChime();
                    onClaimEcoGrant();
                  }}
                  className="px-4 py-2 rounded bg-emerald-700 hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                >
                  {ecoGrantClaimed
                    ? 'Subsidio cobrado'
                    : viablePlotsCount < 4
                      ? `Requiere 4 viables (${viablePlotsCount}/4)`
                      : 'Cobrar +$85.000 COP'}
                </button>
              </div>
            </div>
          )}

          {/* Auto Mechanic: Taller Mecánico El Pistón */}
          {kind === 'mechanic' && (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                  vehicleTier === 'none'
                    ? 'border-slate-200 bg-slate-50'
                    : vehicleHealth <= 40
                      ? 'border-rose-300 bg-rose-50'
                      : 'border-orange-200 bg-orange-50'
                }`}
              >
                <div className="space-y-1 flex-1 min-w-[220px]">
                  <div className="font-semibold text-slate-900 flex items-center gap-2">
                    <Car className="w-4 h-4 text-orange-700" />
                    <span>
                      {ownedVehicle ? ownedVehicle.name : 'Aún no tienes vehículo propio'}
                    </span>
                    {ownedVehicle && (
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-white border border-slate-200">
                        Integridad: {Math.round(vehicleHealth)} %
                      </span>
                    )}
                  </div>
                  {ownedVehicle ? (
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden mt-1">
                      <div
                        className={`h-full transition-all ${
                          vehicleHealth > 65
                            ? 'bg-emerald-600'
                            : vehicleHealth > 30
                              ? 'bg-amber-500'
                              : 'bg-rose-600'
                        }`}
                        style={{width: `${Math.max(0, Math.min(100, vehicleHealth))}%`}}
                      />
                    </div>
                  ) : (
                    <p className="text-slate-600">
                      Compra un vehículo en Concesionario Motores del Valle para traerlo a servicio.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {shopItems.map((item) => {
                  const finalPrice = Math.round(item.price * (1 - mechanicDiscount));
                  const disabled =
                    vehicleTier === 'none' || vehicleHealth >= 100 || money < finalPrice;
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-md border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="max-w-md">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-900 font-mono text-[10px]">
                            {item.rewardText}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-0.5">{item.description}</p>
                      </div>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          soundFX.playHealChime();
                          onBuyItem(item.id, finalPrice);
                        }}
                        className="px-3.5 py-2 rounded bg-orange-800 hover:bg-orange-900 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                      >
                        {vehicleHealth >= 100 && vehicleTier !== 'none'
                          ? 'Sin daños (100%)'
                          : `Reparar $${finalPrice.toLocaleString('es-CO')}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="font-semibold text-slate-900">
                  Blindaje, mejoras mecánicas y pintura:
                </div>
                {CAR_UPGRADES.map((upg) => {
                  const finalPrice = Math.round(upg.price * (1 - mechanicDiscount));
                  const owned = ownedCarUpgrades.includes(upg.id);
                  const canAfford = money >= finalPrice;
                  return (
                    <div
                      key={upg.id}
                      className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                        owned ? 'border-orange-400 bg-orange-50' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="max-w-md space-y-0.5">
                        <div className="font-semibold text-slate-900 flex items-center gap-2">
                          <Wrench className="w-4 h-4 text-orange-700" />
                          <span>{upg.name}</span>
                        </div>
                        <p className="text-slate-600">{upg.description}</p>
                        <p className="text-orange-800 font-medium">{upg.effectText}</p>
                      </div>
                      <button
                        type="button"
                        disabled={owned || !canAfford}
                        onClick={() => {
                          soundFX.playHealChime();
                          onBuyCarUpgrade(upg.id, finalPrice);
                        }}
                        className="px-3.5 py-2 rounded bg-orange-800 hover:bg-orange-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                      >
                        {owned
                          ? 'Instalado'
                          : `Instalar $${finalPrice.toLocaleString('es-CO')}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-md border border-slate-200 bg-slate-50 space-y-2">
                <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <Paintbrush className="w-4 h-4 text-orange-700" />
                  <span>Repintado de Carrocería ($12.000 COP)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CAR_PAINT_OPTIONS.map((p) => {
                    const active = carPaintHex === p.hex;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={active || money < 12000}
                        onClick={() => {
                          soundFX.playMicrobitB();
                          onChangeCarPaint(p.hex, 12000);
                        }}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-medium cursor-pointer disabled:opacity-60 ${
                          active
                            ? 'border-slate-900 bg-white font-semibold'
                            : 'border-slate-300 bg-white hover:bg-slate-100'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-slate-400"
                          style={{backgroundColor: p.css}}
                        />
                        <span>{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Department Store: Almacén Hogar & Ciudad Verde */}
          {kind === 'mall' && (
            <div className="space-y-4">
              <div className="flex gap-2 border-b border-slate-200 pb-2">
                <button
                  type="button"
                  onClick={() => setMallTab('muebles')}
                  className={`px-3.5 py-2 rounded font-semibold cursor-pointer ${
                    mallTab === 'muebles'
                      ? 'bg-purple-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Muebles 3D para Departamento/Casa ({ownedHomeUpgrades.length}/
                  {HOME_UPGRADES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMallTab('equipo')}
                  className={`px-3.5 py-2 rounded font-semibold cursor-pointer ${
                    mallTab === 'equipo'
                      ? 'bg-purple-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Equipo Personal & Despensa
                </button>
              </div>

              {mallTab === 'muebles' ? (
                <div className="grid grid-cols-1 gap-2.5">
                  {HOME_UPGRADES.map((upg) => {
                    const finalPrice = Math.round(upg.price * (1 - mallDiscount));
                    const owned = ownedHomeUpgrades.includes(upg.id);
                    const canAfford = money >= finalPrice;
                    return (
                      <div
                        key={upg.id}
                        className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                          owned ? 'border-purple-400 bg-purple-50' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="max-w-md space-y-0.5">
                          <div className="font-semibold text-slate-900 flex items-center gap-2">
                            <Sofa className="w-4 h-4 text-purple-700" />
                            <span>{upg.name}</span>
                            {owned && (
                              <span className="px-2 py-0.5 rounded bg-purple-700 text-white text-[10px]">
                                Instalado en tu interior 3D
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600">{upg.description}</p>
                          <p className="text-purple-800 font-medium">{upg.effectText}</p>
                        </div>
                        <button
                          type="button"
                          disabled={owned || !canAfford}
                          onClick={() => {
                            soundFX.playHealChime();
                            onBuyHomeUpgrade(upg.id, finalPrice);
                          }}
                          className="px-3.5 py-2 rounded bg-purple-800 hover:bg-purple-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                        >
                          {owned ? 'Instalado' : `Comprar $${finalPrice.toLocaleString('es-CO')}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5">
                  {GEAR_UPGRADES.map((gear) => {
                    const finalPrice = Math.round(gear.price * (1 - mallDiscount));
                    const isConsumable = gear.id === 'gear_pantry';
                    const owned = !isConsumable && ownedGearUpgrades.includes(gear.id);
                    const canAfford = money >= finalPrice;
                    return (
                      <div
                        key={gear.id}
                        className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                          owned ? 'border-purple-400 bg-purple-50' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="max-w-md space-y-0.5">
                          <div className="font-semibold text-slate-900">{gear.name}</div>
                          <p className="text-slate-600">{gear.description}</p>
                          <p className="text-purple-800 font-medium">{gear.effectText}</p>
                        </div>
                        <button
                          type="button"
                          disabled={owned || !canAfford}
                          onClick={() => {
                            soundFX.playHealChime();
                            onBuyGearUpgrade(gear.id, finalPrice);
                          }}
                          className="px-3.5 py-2 rounded bg-purple-800 hover:bg-purple-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                        >
                          {owned ? 'Equipado' : `Comprar $${finalPrice.toLocaleString('es-CO')}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Real Estate (Apartments + Houses) */}
          {kind === 'realestate' && (
            <div className="space-y-3">
              <div className="p-3 rounded-md bg-teal-50 border border-teal-200 flex flex-wrap items-center justify-between gap-2">
                <p className="text-teal-950 max-w-lg">
                  Puedes adquirir tanto <strong>departamentos</strong> en los edificios residenciales
                  como <strong>casas independientes</strong> en la Avenida Este. Además, puedes
                  entrar físicamente al interior 3D de cualquier departamento.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playMicrobitB();
                    onEnterInterior();
                  }}
                  className="px-3 py-1.5 rounded bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer shrink-0"
                >
                  Visitar departamento 3D
                </button>
              </div>
              {HOUSE_OPTIONS.map((house) => {
                const finalPrice = Math.round(house.price * (1 - houseDiscount));
                const isOwned = houseTier === house.id;
                const tierOrder: HouseTierId[] = [
                  'none',
                  'estudio',
                  'apto',
                  'duplex',
                  'casa_jardin',
                  'villa_solar',
                ];
                const alreadyBetter =
                  tierOrder.indexOf(houseTier) >= tierOrder.indexOf(house.id);
                const canAfford = money >= finalPrice;

                return (
                  <div
                    key={house.id}
                    className={`p-4 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                      isOwned ? 'border-teal-500 bg-teal-50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="max-w-md space-y-1">
                      <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                        <Home className="w-4 h-4 text-teal-700" />
                        <span>{house.name}</span>
                        <span className="px-2 py-0.5 text-[10px] rounded bg-slate-100 text-slate-700 uppercase">
                          {house.category}
                        </span>
                        {isOwned && (
                          <span className="px-2 py-0.5 text-[10px] rounded bg-teal-700 text-white">
                            Tu vivienda actual
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600">{house.description}</p>
                      <p className="text-teal-800 font-medium flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        {house.perk}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={alreadyBetter || !canAfford}
                      onClick={() => {
                        soundFX.playHealChime();
                        onBuyHouse(house.id, finalPrice);
                      }}
                      className="px-4 py-2 rounded bg-teal-800 hover:bg-teal-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                    >
                      {isOwned
                        ? 'Propiedad adquirida'
                        : alreadyBetter
                          ? 'Incluida en nivel superior'
                          : `Comprar $${finalPrice.toLocaleString('es-CO')}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Vehicle Dealership + Upgrades + Custom Paint */}
          {kind === 'dealership' && (
            <div className="space-y-4">
              <div className="flex gap-2 border-b border-slate-200 pb-2">
                <button
                  type="button"
                  onClick={() => setDealerTab('vehiculos')}
                  className={`px-3.5 py-2 rounded font-semibold cursor-pointer ${
                    dealerTab === 'vehiculos'
                      ? 'bg-blue-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Catálogo de Vehículos
                </button>
                <button
                  type="button"
                  onClick={() => setDealerTab('mejoras')}
                  className={`px-3.5 py-2 rounded font-semibold cursor-pointer ${
                    dealerTab === 'mejoras'
                      ? 'bg-blue-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Mejoras de Taller y Pintura
                </button>
              </div>

              {dealerTab === 'vehiculos' ? (
                <div className="space-y-3">
                  <p className="text-slate-600">
                    Tu vehículo se estaciona sobre la Avenida Este junto al concesionario. Acércate
                    y pulsa <strong>[E]</strong> para conducir por toda la ciudad con{' '}
                    <strong>W/A/S/D</strong>.
                  </p>
                  {VEHICLE_OPTIONS.map((car) => {
                    const finalPrice = Math.round(car.price * (1 - carDiscount));
                    const isOwned = vehicleTier === car.id;
                    const canAfford = money >= finalPrice;

                    return (
                      <div
                        key={car.id}
                        className={`p-4 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                          isOwned ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="max-w-md space-y-1">
                          <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                            <Car className="w-4 h-4 text-blue-700" />
                            <span>{car.name}</span>
                            <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 text-slate-700">
                              Máx {Math.round(car.maxSpeed * 3.6)} km/h
                            </span>
                            {isOwned && (
                              <span className="px-2 py-0.5 text-[10px] rounded bg-blue-700 text-white">
                                En tu garaje
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600">{car.description}</p>
                        </div>

                        <button
                          type="button"
                          disabled={isOwned || !canAfford}
                          onClick={() => {
                            soundFX.playHealChime();
                            onBuyVehicle(car.id, finalPrice);
                          }}
                          className="px-4 py-2 rounded bg-blue-800 hover:bg-blue-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                        >
                          {isOwned
                            ? 'Ya es tuyo'
                            : `Comprar $${finalPrice.toLocaleString('es-CO')}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    {CAR_UPGRADES.map((upg) => {
                      const finalPrice = Math.round(upg.price * (1 - carDiscount));
                      const owned = ownedCarUpgrades.includes(upg.id);
                      const canAfford = money >= finalPrice;
                      return (
                        <div
                          key={upg.id}
                          className={`p-3.5 rounded-md border flex flex-wrap items-center justify-between gap-3 ${
                            owned ? 'border-blue-400 bg-blue-50' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div className="max-w-md space-y-0.5">
                            <div className="font-semibold text-slate-900 flex items-center gap-2">
                              <Wrench className="w-4 h-4 text-blue-700" />
                              <span>{upg.name}</span>
                            </div>
                            <p className="text-slate-600">{upg.description}</p>
                            <p className="text-blue-800 font-medium">{upg.effectText}</p>
                          </div>
                          <button
                            type="button"
                            disabled={owned || !canAfford}
                            onClick={() => {
                              soundFX.playHealChime();
                              onBuyCarUpgrade(upg.id, finalPrice);
                            }}
                            className="px-3.5 py-2 rounded bg-blue-800 hover:bg-blue-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold font-mono cursor-pointer shrink-0"
                          >
                            {owned
                              ? 'Instalado'
                              : `Instalar $${finalPrice.toLocaleString('es-CO')}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-md border border-slate-200 bg-slate-50 space-y-2">
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Paintbrush className="w-4 h-4 text-blue-700" />
                      <span>Pintura Metálica Personalizada ($12.000 COP)</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {CAR_PAINT_OPTIONS.map((p) => {
                        const active = carPaintHex === p.hex;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            disabled={active || money < 12000}
                            onClick={() => {
                              soundFX.playMicrobitB();
                              onChangeCarPaint(p.hex, 12000);
                            }}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-medium cursor-pointer disabled:opacity-60 ${
                              active
                                ? 'border-slate-900 bg-white font-semibold'
                                : 'border-slate-300 bg-white hover:bg-slate-100'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-slate-400"
                              style={{backgroundColor: p.css}}
                            />
                            <span>{p.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Player Home Quick Modal */}
          {kind === 'home' && (
            <div className="space-y-4">
              {houseTier === 'none' ? (
                <div className="p-4 rounded-md border border-amber-300 bg-amber-50 text-amber-950 space-y-1">
                  <div className="font-semibold text-sm">Lote residencial en venta</div>
                  <p>
                    Todavía no tienes casa o departamento propio. Visita{' '}
                    <strong>Inmobiliaria Vivienda Verde</strong> al norte de esta avenida o entra a
                    conocer los departamentos en <strong>Edificio Los Cedros</strong>.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-md border border-teal-200 bg-teal-50 space-y-2">
                    <div className="font-semibold text-sm text-teal-950 flex items-center gap-2">
                      <Home className="w-4 h-4 text-teal-700" />
                      {ownedHouse?.name}
                    </div>
                    <p className="text-slate-700">{ownedHouse?.description}</p>
                    <p className="text-teal-800 font-medium">{ownedHouse?.perk}</p>
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playMicrobitB();
                        onEnterInterior();
                      }}
                      className="px-4 py-2 rounded bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
                    >
                      Entrar físicamente al interior 3D
                    </button>
                  </div>

                  {ownedVehicle && (
                    <div className="p-3 rounded-md border border-slate-200 bg-slate-50 flex items-center gap-2 text-slate-700">
                      <Car className="w-4 h-4 text-blue-700" />
                      <span>
                        Vehículo registrado: <strong>{ownedVehicle.name}</strong>
                      </span>
                    </div>
                  )}

                  <div className="p-4 rounded-md border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <Moon className="w-4 h-4 text-indigo-700" />
                        Descansar hasta mañana (06:30 h · Día {dayCount + 1})
                      </div>
                      <p className="text-slate-600 mt-0.5">
                        Recupera 100 % de energía, renueva ventas del mercado y entrega bonos diarios.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playHealChime();
                        onRestAtHome();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-indigo-700 hover:bg-indigo-800 text-white font-semibold cursor-pointer"
                    >
                      <Sun className="w-4 h-4" />
                      Dormir y amanecer
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Salir a la ciudad
          </button>
        </div>
      </div>
    </div>
  );
}
