import {useState} from 'react';
import {CheckCircle2, Coins, IceCream, Sparkles, Store, X, Zap} from 'lucide-react';
import {
  ICE_CREAM_FLAVORS,
  ICE_CREAM_TOPPINGS,
  IceCreamCartSpec,
  IceCreamFlavor,
} from '../game/gameData';
import {soundFX} from '../game/soundEffects';

interface IceCreamModalProps {
  cart: IceCreamCartSpec;
  money: number;
  energy: number;
  salesCount: number;
  onCompleteSale: (earnedCop: number, energyCost: number, summary: string) => void;
  onBuyIceCream: (flavorName: string, price: number, energyBoost: number) => void;
  onClose: () => void;
}

interface CustomerOrder {
  customerName: string;
  flavor: IceCreamFlavor;
  format: 'Cono Artesanal' | 'Vaso Ecológico';
  toppingId: (typeof ICE_CREAM_TOPPINGS)[number]['id'];
  tipCop: number;
}

const PARK_CUSTOMERS = [
  'Mariela Restrepo',
  'Esteban Caicedo',
  'Luciana Correa',
  'Tomás Bedoya',
  'Valeria Londoño',
  'Matías Ospina',
  'Juliana Marín',
  'Samuel Henao',
  'Daniela Castaño',
  'Nicolás Vélez',
];

function createRandomOrder(): CustomerOrder {
  const customerName = PARK_CUSTOMERS[Math.floor(Math.random() * PARK_CUSTOMERS.length)];
  const flavor = ICE_CREAM_FLAVORS[Math.floor(Math.random() * ICE_CREAM_FLAVORS.length)];
  const format = Math.random() < 0.55 ? 'Cono Artesanal' : 'Vaso Ecológico';
  const topping =
    ICE_CREAM_TOPPINGS[Math.floor(Math.random() * ICE_CREAM_TOPPINGS.length)];
  const tipCop = 4000 + Math.floor(Math.random() * 5) * 1000;
  return {
    customerName,
    flavor,
    format,
    toppingId: topping.id,
    tipCop,
  };
}

export function IceCreamModal({
  cart,
  money,
  energy,
  salesCount,
  onCompleteSale,
  onBuyIceCream,
  onClose,
}: IceCreamModalProps) {
  const [tab, setTab] = useState<'sell' | 'buy'>('sell');
  const [order, setOrder] = useState<CustomerOrder>(() => createRandomOrder());
  const [chosenFormat, setChosenFormat] = useState<'Cono Artesanal' | 'Vaso Ecológico' | null>(
    null
  );
  const [chosenFlavorId, setChosenFlavorId] = useState<string | null>(null);
  const [chosenToppingId, setChosenToppingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedTopping = ICE_CREAM_TOPPINGS.find((t) => t.id === order.toppingId);
  const canServe = Boolean(chosenFormat && chosenFlavorId && chosenToppingId);
  const isExactMatch =
    chosenFormat === order.format &&
    chosenFlavorId === order.flavor.id &&
    chosenToppingId === order.toppingId;

  const handleServeCustomer = () => {
    if (!canServe) return;
    if (energy < 6) {
      soundFX.playAlertTone();
      setFeedback('Tienes muy poca energía. Come algo o compra un helado para seguir atendiendo.');
      return;
    }

    const baseEarned = order.flavor.price + 5000;
    const totalEarned = isExactMatch ? baseEarned + order.tipCop : baseEarned;
    soundFX.playHealChime();
    onCompleteSale(
      totalEarned,
      6,
      `Helado de ${order.flavor.name} (${chosenFormat}) vendido a ${order.customerName} en ${cart.parkName}`
    );

    setFeedback(
      isExactMatch
        ? `¡Pedido perfecto! ${order.customerName} te pagó $${totalEarned.toLocaleString('es-CO')} COP (incluye propina de $${order.tipCop.toLocaleString('es-CO')}).`
        : `Pedido entregado a ${order.customerName} (+$${totalEarned.toLocaleString('es-CO')} COP). Si aciertas todos los detalles ganas propina extra.`
    );

    setChosenFormat(null);
    setChosenFlavorId(null);
    setChosenToppingId(null);
    setOrder(createRandomOrder());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={cart.name}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75"
    >
      <div className="w-full max-w-3xl bg-white border border-slate-300 rounded-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-rose-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-rose-700 border border-rose-400 flex items-center justify-center">
              <IceCream className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">{cart.name}</h2>
              <p className="text-xs font-mono text-rose-200">
                {cart.parkName} · Ventas hoy: {salesCount} · Energía: {Math.round(energy)}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-sm font-bold text-amber-300">
              ${money.toLocaleString('es-CO')} COP
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-rose-200 hover:text-white rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Switch Tabs */}
        <div className="px-6 pt-3 pb-2 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundFX.playMicrobitA();
              setTab('sell');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
              tab === 'sell'
                ? 'bg-rose-700 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>Trabajar Vendiendo Helados</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playMicrobitA();
              setTab('buy');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
              tab === 'buy'
                ? 'bg-teal-800 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Comprar Helado (Energía)</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          {feedback && (
            <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {tab === 'sell' ? (
            <div className="space-y-4">
              {/* Customer Ticket */}
              <div className="p-4 rounded-md bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono uppercase text-amber-800 font-semibold">
                    Cliente en el parque
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {order.customerName} pide:
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-800">
                    <span className="px-2 py-0.5 rounded bg-white border border-amber-300 font-semibold">
                      1. {order.format}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-amber-300 font-semibold inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-slate-400"
                        style={{backgroundColor: order.flavor.colorCss}}
                      />
                      2. {order.flavor.name}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-amber-300 font-semibold">
                      3. {selectedTopping?.name}
                    </span>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="text-[11px] text-slate-600">Pago + Propina</div>
                  <div className="text-base font-bold text-emerald-700">
                    +${(order.flavor.price + 5000 + order.tipCop).toLocaleString('es-CO')} COP
                  </div>
                  <div className="text-[10px] text-slate-500">Costo físico: -6 % energía</div>
                </div>
              </div>

              {/* Step 1: Format */}
              <div>
                <div className="font-semibold text-slate-800 mb-1.5">
                  Paso 1 · Elige el envase:
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Cono Artesanal', 'Vaso Ecológico'] as const).map((fmt) => {
                    const active = chosenFormat === fmt;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => {
                          soundFX.playMicrobitA();
                          setChosenFormat(fmt);
                        }}
                        className={`p-3 rounded-md border text-left font-semibold cursor-pointer ${
                          active
                            ? 'bg-rose-800 text-white border-rose-800'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {fmt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Flavor */}
              <div>
                <div className="font-semibold text-slate-800 mb-1.5">
                  Paso 2 · Sirve la bola de helado:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ICE_CREAM_FLAVORS.map((fl) => {
                    const active = chosenFlavorId === fl.id;
                    return (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() => {
                          soundFX.playMicrobitA();
                          setChosenFlavorId(fl.id);
                        }}
                        className={`p-2.5 rounded-md border text-left flex items-center gap-2 cursor-pointer ${
                          active
                            ? 'bg-rose-800 text-white border-rose-800'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-slate-400 shrink-0"
                          style={{backgroundColor: fl.colorCss}}
                        />
                        <span className="font-semibold truncate">{fl.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Topping */}
              <div>
                <div className="font-semibold text-slate-800 mb-1.5">
                  Paso 3 · Añade el acompañamiento:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ICE_CREAM_TOPPINGS.map((tp) => {
                    const active = chosenToppingId === tp.id;
                    return (
                      <button
                        key={tp.id}
                        type="button"
                        onClick={() => {
                          soundFX.playMicrobitA();
                          setChosenToppingId(tp.id);
                        }}
                        className={`p-2.5 rounded-md border text-center font-semibold cursor-pointer ${
                          active
                            ? 'bg-rose-800 text-white border-rose-800'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {tp.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <div className="text-[11px] text-slate-600 inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-rose-600" />
                  <span>
                    {canServe
                      ? isExactMatch
                        ? '¡Combinación exacta! Recibirás propina completa.'
                        : 'Falta ajustar algún ingrediente para ganar la propina extra.'
                      : 'Completa los 3 pasos para entregar el helado.'}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!canServe}
                  onClick={handleServeCustomer}
                  className="px-5 py-2.5 rounded-md bg-emerald-700 hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold cursor-pointer"
                >
                  Entregar Helado y Cobrar
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-slate-600">
                Disfruta un helado artesanal recién servido para recargar energía mientras paseas
                por la ciudad y los parques.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ICE_CREAM_FLAVORS.map((fl) => {
                  const canAfford = money >= fl.price;
                  return (
                    <div
                      key={fl.id}
                      className="p-3.5 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-6 h-6 rounded-full border border-slate-400 shrink-0"
                          style={{backgroundColor: fl.colorCss}}
                        />
                        <div>
                          <div className="font-semibold text-slate-900">{fl.name}</div>
                          <div className="text-[11px] text-emerald-700 inline-flex items-center gap-1 font-medium">
                            <Zap className="w-3 h-3" /> +{fl.energyBoost} % Energía
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          soundFX.playHealChime();
                          onBuyIceCream(fl.name, fl.price, fl.energyBoost);
                          setFeedback(
                            `Compraste y disfrutaste un helado de ${fl.name} (+${fl.energyBoost} % energía).`
                          );
                        }}
                        className="px-3 py-1.5 rounded bg-teal-800 hover:bg-teal-700 disabled:opacity-45 disabled:cursor-not-allowed text-white font-mono font-semibold cursor-pointer shrink-0"
                      >
                        ${fl.price.toLocaleString('es-CO')}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded cursor-pointer"
          >
            Volver al parque
          </button>
        </div>
      </div>
    </div>
  );
}
