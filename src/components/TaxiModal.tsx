import React, {useEffect, useMemo, useState} from 'react';
import {Bus, CarTaxiFront, Compass, MapPin, Navigation, Search, Users, X} from 'lucide-react';
import {
  BUS_ROUTES,
  BUS_STOPS,
  BusRouteId,
  BusStopSpec,
  TAXI_DESTINATIONS,
  TaxiDestination,
  VehicleTierId,
} from '../game/gameData';

export interface TaxiJobState {
  active: boolean;
  phase: 'pickup' | 'dropoff';
  passengerName: string;
  pickupName: string;
  pickupX: number;
  pickupZ: number;
  dropoffName: string;
  dropoffX: number;
  dropoffZ: number;
  fareCop: number;
  usingLoanerTaxi: boolean;
  completedTrips: number;
}

interface TaxiModalProps {
  open: boolean;
  initialTab?: 'bus' | 'pedir' | 'trabajar';
  money: number;
  vehicleTier: VehicleTierId;
  playerPos: {x: number; z: number};
  taxiJob: TaxiJobState | null;
  onTakeBus: (stop: BusStopSpec, fareCop: number) => void;
  onTakeTaxi: (dest: TaxiDestination, fareCop: number) => void;
  onStartTaxiShift: () => void;
  onStopTaxiShift: () => void;
  onClose: () => void;
}

export const TAXI_PASSENGER_NAMES = [
  'Adrián Paredes',
  'Beatriz Castellanos',
  'Mateo Lozano',
  'Sofía Mendoza',
  'Tomás Herrera',
  'Lucía Navarro',
  'Gabriel Quintero',
  'Carolina Rincón',
  'Sebastián Pineda',
  'Isabel Cárdenas',
];

export function TaxiModal({
  open,
  initialTab,
  money,
  vehicleTier,
  playerPos,
  taxiJob,
  onTakeBus,
  onTakeTaxi,
  onStartTaxiShift,
  onStopTaxiShift,
  onClose,
}: TaxiModalProps) {
  const [tab, setTab] = useState<'bus' | 'pedir' | 'trabajar'>(
    taxiJob?.active ? 'trabajar' : initialTab ?? 'bus'
  );
  const [query, setQuery] = useState('');
  const [selectedRoute, setSelectedRoute] = useState<'all' | BusRouteId>('all');

  useEffect(() => {
    if (open) {
      setTab(taxiJob?.active ? 'trabajar' : initialTab ?? 'pedir');
    }
  }, [open, initialTab, taxiJob?.active]);

  const destinationsWithPrice = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TAXI_DESTINATIONS.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.district.toLowerCase().includes(q)
    )
      .map((dest) => {
        const dist = Math.hypot(dest.x - playerPos.x, dest.z - playerPos.z);
        const fare =
          dist < 12
            ? 0
            : Math.min(16000, Math.max(4000, Math.round((dist * 75) / 500) * 500));
        return {dest, dist: Math.round(dist), fare};
      })
      .sort((a, b) => a.dist - b.dist);
  }, [playerPos.x, playerPos.z, query]);

  const busStopsFiltered = useMemo(() => {
    return BUS_STOPS.filter(
      (s) => selectedRoute === 'all' || s.routeIds.includes(selectedRoute)
    ).map((stop) => {
      const route = BUS_ROUTES.find((r) => stop.routeIds.includes(r.id)) ?? BUS_ROUTES[0];
      const dist = Math.round(Math.hypot(stop.x - playerPos.x, stop.z - playerPos.z));
      return {stop, route, dist};
    });
  }, [playerPos.x, playerPos.z, selectedRoute]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-4 border-b border-amber-400/40">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center">
              {tab === 'bus' ? (
                <Bus className="w-6 h-6" />
              ) : (
                <CarTaxiFront className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">
                Red de Transporte Público · Bus Urbano & Taxi en Vivo
              </h2>
              <p className="text-xs font-medium text-slate-300">
                El bus o taxi llega a recogerte y recorre las avenidas contigo a bordo hasta tu destino
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-right tabular-nums">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Saldo en efectivo
              </div>
              <div className="text-sm font-black text-emerald-300">
                ${money.toLocaleString('es-CO')} COP
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition cursor-pointer"
              aria-label="Cerrar central de transporte"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-4 pb-3 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('bus')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              tab === 'bus'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Bus className="w-4 h-4" />
            Bus Urbano (Rutas B1 · B2 · B3 · B4)
          </button>
          <button
            type="button"
            onClick={() => setTab('pedir')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              tab === 'pedir'
                ? 'bg-slate-900 text-amber-300 shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Navigation className="w-4 h-4" />
            Pedir Taxi Directo
          </button>
          <button
            type="button"
            onClick={() => setTab('trabajar')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              tab === 'trabajar'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <CarTaxiFront className="w-4 h-4" />
            Hacer el Taxi (Ganar carreras)
            {taxiJob?.active && (
              <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-300 text-slate-950 text-[10px] font-black">
                ACTIVO
              </span>
            )}
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {tab === 'bus' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {BUS_ROUTES.map((r) => {
                  const active = selectedRoute === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRoute(active ? 'all' : r.id)}
                      className={`text-left p-3 rounded-2xl border transition cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-black text-white"
                          style={{backgroundColor: r.colorHex}}
                        >
                          {r.id}
                        </span>
                        <span className="text-[11px] font-bold tabular-nums">
                          ${r.fareCop.toLocaleString('es-CO')}
                        </span>
                      </div>
                      <div className="font-bold text-xs mt-1.5">{r.name}</div>
                      <div className={`text-[10px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {r.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {busStopsFiltered.map(({stop, route, dist}) => {
                  const canAfford = money >= route.fareCop;
                  const alreadyHere = dist < 10;
                  return (
                    <div
                      key={stop.id}
                      className="rounded-2xl border border-slate-200 p-3.5 bg-white hover:border-sky-300 transition flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 truncate">
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-black text-white shrink-0"
                            style={{backgroundColor: route.colorHex}}
                          >
                            {route.id}
                          </span>
                          <span className="truncate">{stop.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {stop.district}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-600 mt-1 tabular-nums">
                          Distancia: {dist} m
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford || alreadyHere}
                        onClick={() => onTakeBus(stop, route.fareCop)}
                        className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums transition cursor-pointer ${
                          alreadyHere
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : canAfford
                              ? 'bg-sky-600 hover:bg-sky-500 text-white shadow-sm'
                              : 'bg-rose-50 text-rose-400 border border-rose-200 cursor-not-allowed'
                        }`}
                      >
                        {alreadyHere
                          ? 'Paradero actual'
                          : `Abordar · $${route.fareCop.toLocaleString('es-CO')}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : tab === 'pedir' ? (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar banco, panadería, biblioteca, taller, mercado, huerta..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {destinationsWithPrice.map(({dest, dist, fare}) => {
                  const canAfford = money >= fare;
                  const alreadyHere = dist < 12;
                  return (
                    <div
                      key={dest.id}
                      className="rounded-2xl border border-slate-200 p-3.5 bg-white hover:border-amber-300 transition flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 truncate">
                          <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">{dest.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {dest.district}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-600 mt-1 tabular-nums">
                          Distancia: {dist} m
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford || alreadyHere}
                        onClick={() => onTakeTaxi(dest, fare)}
                        className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold tabular-nums transition ${
                          alreadyHere
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : canAfford
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-sm'
                            : 'bg-rose-50 text-rose-400 border border-rose-200 cursor-not-allowed'
                        }`}
                      >
                        {alreadyHere
                          ? 'Estás aquí'
                          : `Ir · $${fare.toLocaleString('es-CO')}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {taxiJob?.active ? (
                <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                        {taxiJob.phase === 'pickup'
                          ? 'Fase 1 · Recoger pasajero'
                          : 'Fase 2 · Llevar al destino'}
                      </div>
                      <h3 className="text-lg font-black text-slate-900 mt-0.5">
                        Pasajero(a): {taxiJob.passengerName}
                      </h3>
                    </div>
                    <div className="bg-white border border-amber-200 rounded-xl px-3.5 py-2 text-right tabular-nums">
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        Tarifa de carrera
                      </div>
                      <div className="text-base font-black text-emerald-700">
                        +${taxiJob.fareCop.toLocaleString('es-CO')} COP
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div
                      className={`rounded-xl p-3 border ${
                        taxiJob.phase === 'pickup'
                          ? 'bg-amber-100/80 border-amber-400 text-slate-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      <div className="text-[10px] uppercase tracking-wider font-extrabold text-amber-700">
                        Punto de recogida
                      </div>
                      <div className="mt-0.5">{taxiJob.pickupName}</div>
                    </div>
                    <div
                      className={`rounded-xl p-3 border ${
                        taxiJob.phase === 'dropoff'
                          ? 'bg-emerald-100/80 border-emerald-400 text-slate-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      <div className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-700">
                        Destino final
                      </div>
                      <div className="mt-0.5">{taxiJob.dropoffName}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <Compass className="w-4 h-4 text-amber-600" />
                      <span>
                        Sigue el rayo luminoso 3D hasta el punto marcado y detente cerca para completar.
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-600 tabular-nums">
                      Viajes completados en turno: {taxiJob.completedTrips}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onStopTaxiShift}
                      className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition"
                    >
                      Finalizar turno de Taxi
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
                    >
                      Volver al volante
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-400/25 flex items-center justify-center shrink-0">
                      <Users className="w-6 h-6 text-amber-700" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900">
                        Modo Taxista Metropolitano
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Conduce por toda la Súper-Ciudad recogiendo pasajeros en los paraderos y
                        llevándolos a hospitales, bancos, mercados, bibliotecas y residencias. Cada
                        carrera completada paga entre <strong>$24.000 y $40.000 COP</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-white rounded-xl border border-slate-200 p-3">
                      <div className="font-bold text-slate-800">Vehículo asignado</div>
                      <div className="text-slate-600 mt-1">
                        {vehicleTier === 'none'
                          ? 'Se te prestará un Taxi Urbano Amarillo temporal en la avenida cercana.'
                          : 'Puedes usar tu propio vehículo en turno de taxi (o activar servicio con [F]).'}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3">
                      <div className="font-bold text-slate-800">Guía visual en vivo</div>
                      <div className="text-slate-600 mt-1">
                        Un haz luminoso amarillo indica dónde recoger y otro verde dónde dejar al
                        pasajero.
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onStartTaxiShift}
                    className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <CarTaxiFront className="w-4 h-4" />
                    Iniciar turno de Taxi ahora
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
