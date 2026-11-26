import {useRef, useState} from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Compass,
  DoorOpen,
  KeyRound,
  UserCheck,
} from 'lucide-react';
import {
  APARTMENT_UNITS,
  ApartmentUnitId,
  RESEARCHER_ROLES,
  ResearcherRole,
} from '../game/gameData';
import {soundFX} from '../game/soundEffects';

export type ReceptionEntryZone = 'apartment' | 'lobby' | 'outdoor';

export interface ReceptionCheckInPayload {
  unitId: ApartmentUnitId;
  roleId: ResearcherRole;
  guestName: string;
  entryZone: ReceptionEntryZone;
}

interface ReceptionProps {
  initialUnitId?: ApartmentUnitId;
  initialRoleId?: ResearcherRole;
  initialGuestName?: string;
  onCheckIn: (payload: ReceptionCheckInPayload) => void;
}

const LOBBY_IMAGE_SRC = '/src/assets/images/reception_lobby_desk_1795623965917.jpg';

const ENTRY_OPTIONS: {id: ReceptionEntryZone; label: string; hint: string}[] = [
  {
    id: 'apartment',
    label: 'Entrar al apartamento',
    hint: 'Apareces dentro de tu unidad elegida',
  },
  {
    id: 'lobby',
    label: 'Recepción del edificio',
    hint: 'Mostrador principal frente a Clara Medina',
  },
  {
    id: 'outdoor',
    label: 'Huerta y ciudad',
    hint: 'Acceso directo a parcelas y avenidas',
  },
];

export function Reception({
  initialUnitId = '101',
  initialRoleId = 'coordinador',
  initialGuestName = '',
  onCheckIn,
}: ReceptionProps) {
  const [selectedUnitId, setSelectedUnitId] = useState<ApartmentUnitId>(initialUnitId);
  const [selectedRoleId, setSelectedRoleId] = useState<ResearcherRole>(initialRoleId);
  const [guestName, setGuestName] = useState<string>(initialGuestName);
  const [entryZone, setEntryZone] = useState<ReceptionEntryZone>('apartment');
  const [imgFailed, setImgFailed] = useState(false);

  const deskSectionRef = useRef<HTMLDivElement | null>(null);
  const unitsSectionRef = useRef<HTMLDivElement | null>(null);
  const rolesSectionRef = useRef<HTMLDivElement | null>(null);

  const selectedUnit =
    APARTMENT_UNITS.find((u) => u.unitId === selectedUnitId) ?? APARTMENT_UNITS[0];
  const selectedRole =
    RESEARCHER_ROLES.find((r) => r.id === selectedRoleId) ?? RESEARCHER_ROLES[3];

  const floor1Units = APARTMENT_UNITS.filter((u) => u.floor === 1);
  const floor2Units = APARTMENT_UNITS.filter((u) => u.floor === 2);

  const handleSubmit = () => {
    soundFX.playHealChime();
    onCheckIn({
      unitId: selectedUnit.unitId,
      roleId: selectedRole.id,
      guestName: guestName.trim() || 'Residente',
      entryZone,
    });
  };

  const scrollToSection = (ref: {current: HTMLDivElement | null}) => {
    ref.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Edificio Los Cedros
          </span>

          <nav
            aria-label="Secciones de recepción"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => scrollToSection(deskSectionRef)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mostrador
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(unitsSectionRef)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Apartamentos
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(rolesSectionRef)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Especialidades
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Entrar al Apto {selectedUnit.unitId}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Check-In Desk Workspace */}
      <main
        ref={deskSectionRef}
        className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
      >
        {/* Left Column: Reception Lobby Visual & Selected Unit Keycard Dossier */}
        <section className="lg:col-span-5 flex flex-col justify-between bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div>
            <div className="relative aspect-video bg-slate-200 overflow-hidden">
              {!imgFailed ? (
                <img
                  src={LOBBY_IMAGE_SRC}
                  alt="Mostrador de recepción del Edificio Los Cedros frente a la huerta urbana"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-600 p-6 text-center">
                  <Building2 className="w-10 h-10 text-teal-800 mb-2" aria-hidden="true" />
                  <span className="font-display text-lg font-semibold text-slate-900">
                    Recepción Los Cedros
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <p className="text-xs text-slate-200">
                  Atención en mostrador: Clara Medina · Green Tech Ciudad
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold mt-1 leading-tight">
                  Registro de Ingreso
                </h1>
              </div>
            </div>

            {/* Selected Apartment Keycard Summary */}
            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">
                    Piso {selectedUnit.floor} · {selectedUnit.wing}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-slate-900 mt-1">
                    {selectedUnit.title}
                  </h2>
                </div>
                <div className="text-right shrink-0">
                  <span className="block text-[11px] text-slate-500">Unidad</span>
                  <span className="font-mono text-2xl font-semibold tabular-nums text-teal-800">
                    {selectedUnit.unitId}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedUnit.summary}
              </p>

              <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-100 text-xs">
                <div>
                  <span className="text-slate-500 block">Superficie</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5 block">
                    {selectedUnit.areaSqm} m²
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Orientación</span>
                  <span className="font-medium text-slate-900 mt-0.5 block">
                    {selectedUnit.orientation}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Referencia en piso</span>
                  <span className="font-medium text-slate-900 mt-0.5 block">
                    {selectedUnit.neighborHost}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Equipamiento 3D</span>
                  <span className="font-medium text-slate-900 mt-0.5 block">
                    {selectedUnit.highlights.join(' · ')}
                  </span>
                </div>
              </div>

              {/* Arrival Destination Picker */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 mb-2">
                  <Compass className="w-3.5 h-3.5 text-teal-800" aria-hidden="true" />
                  <span>Punto de llegada al ingresar</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {ENTRY_OPTIONS.map((opt) => {
                    const active = entryZone === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundFX.playMicrobitA();
                          setEntryZone(opt.id);
                        }}
                        className={`text-left px-3 py-2.5 rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-teal-900 text-white border-teal-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span className="block text-xs font-semibold whitespace-nowrap truncate">
                          {opt.label}
                        </span>
                        <span
                          className={`block text-[11px] mt-0.5 leading-snug ${
                            active ? 'text-teal-100' : 'text-slate-500'
                          }`}
                        >
                          {opt.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4 text-xs text-slate-600">
            <span>Controles: WASD caminar · [E] o Clic actuar</span>
            <span className="font-mono tabular-nums text-slate-800">
              Llave #{selectedUnit.unitId}
            </span>
          </div>
        </section>

        {/* Right Column: Check-In Desk Selection Panel */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-7">
            {/* Guest Registration Name */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <label
                  htmlFor="reception-guest-name"
                  className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2"
                >
                  <UserCheck className="w-4 h-4 text-teal-800" aria-hidden="true" />
                  <span>Nombre en el libro de recepción</span>
                </label>
                <span className="text-xs text-slate-500">Opcional · se muestra en tu tarjeta</span>
              </div>
              <input
                id="reception-guest-name"
                type="text"
                maxLength={32}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Ej. Investigador(a) o tu nombre de usuario"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
            </div>

            {/* Apartment Unit Key Rack */}
            <div ref={unitsSectionRef} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900 inline-flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-teal-800" aria-hidden="true" />
                  <span>Selecciona tu número de apartamento</span>
                </h2>
                <span className="text-xs text-slate-500">
                  4 unidades amobladas en 3D · Cambio libre desde el pasillo
                </span>
              </div>

              <div className="space-y-4">
                {[
                  {floorLabel: 'Piso 1 · Nivel Jardín y Recepción', units: floor1Units},
                  {floorLabel: 'Piso 2 · Nivel Mirador y Talleres', units: floor2Units},
                ].map((group) => (
                  <div key={group.floorLabel} className="space-y-2">
                    <div className="text-xs font-medium text-slate-500">
                      {group.floorLabel}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {group.units.map((unit) => {
                        const isSelected = unit.unitId === selectedUnitId;
                        return (
                          <button
                            key={unit.unitId}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              soundFX.playMicrobitB();
                              setSelectedUnitId(unit.unitId);
                            }}
                            className={`text-left p-4 rounded-md border transition-colors cursor-pointer min-h-[96px] flex flex-col justify-between ${
                              isSelected
                                ? 'bg-teal-900 text-white border-teal-900'
                                : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <span
                                  className={`font-mono text-xl font-semibold tabular-nums block ${
                                    isSelected ? 'text-white' : 'text-slate-900'
                                  }`}
                                >
                                  Apto {unit.unitId}
                                </span>
                                <span
                                  className={`text-xs font-medium block mt-0.5 ${
                                    isSelected ? 'text-teal-100' : 'text-slate-700'
                                  }`}
                                >
                                  {unit.title}
                                </span>
                              </div>
                              {isSelected ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-100 whitespace-nowrap shrink-0">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  Seleccionado
                                </span>
                              ) : (
                                <span className="text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
                                  {unit.areaSqm} m²
                                </span>
                              )}
                            </div>

                            <div
                              className={`mt-2.5 text-[11px] ${
                                isSelected ? 'text-teal-100' : 'text-slate-500'
                              }`}
                            >
                              {unit.orientation} · {unit.neighborHost}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Field Specialty Role Selection */}
            <div ref={rolesSectionRef} className="space-y-3 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Especialidad de trabajo en la huerta
                </h2>
                <span className="text-xs text-slate-500">
                  Define herramientas y saldo inicial en COP
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {RESEARCHER_ROLES.map((role) => {
                  const active = role.id === selectedRoleId;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        soundFX.playMicrobitA();
                        setSelectedRoleId(role.id);
                      }}
                      className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{role.title}</span>
                        <span
                          className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                            active ? 'text-emerald-300' : 'text-teal-800'
                          }`}
                        >
                          ${role.startingMoney.toLocaleString('es-CO')}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-[11px] leading-snug ${
                          active ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {role.specialty}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Check-In Action Row */}
          <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                Tarjeta asignada: Unidad {selectedUnit.unitId}
              </span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{selectedRole.title}</span>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <DoorOpen className="w-4 h-4" aria-hidden="true" />
              <span>Confirmar registro y entrar</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
