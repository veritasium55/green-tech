import {useState} from 'react';
import {Cpu, FlaskConical, X} from 'lucide-react';
import {LED_WATER_ALERT, PEST_PROFILES} from '../data/greenTechData';
import {StationKind} from '../game/gameData';
import {soundFX} from '../game/soundEffects';

interface TaskBenchModalProps {
  kind: Exclude<StationKind, 'pump'>;
  onCompleteBiolab: (recipeName: string) => void;
  onCompleteMicrobit: (thresholdPct: number) => void;
  onClose: () => void;
}

const INGREDIENTS = [
  {id: 'ceniza', label: 'Ceniza vegetal seca', safe: true, targets: ['babosas']},
  {id: 'cafe', label: 'Posos de café', safe: true, targets: ['babosas']},
  {id: 'ajo', label: 'Macerado de ajo', safe: true, targets: ['arana_roja']},
  {id: 'jabon', label: 'Jabón potásico neutro', safe: true, targets: ['arana_roja', 'acaros']},
  {id: 'ortiga', label: 'Infusión de ortiga', safe: true, targets: ['acaros']},
  {id: 'neem', label: 'Extracto suave de neem', safe: true, targets: ['acaros', 'arana_roja']},
  {
    id: 'veneno',
    label: 'Insecticida químico sintético',
    safe: false,
    warning:
      '¡Alerta ecológica! Los pesticidas químicos eliminan lombrices y polinizadores, volviendo el suelo más quebradizo.',
  },
];

export function TaskBenchModal({
  kind,
  onCompleteBiolab,
  onCompleteMicrobit,
  onClose,
}: TaskBenchModalProps) {
  // Biolab state
  const [targetPest, setTargetPest] = useState<'babosas' | 'arana_roja' | 'acaros'>('babosas');
  const [picked, setPicked] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Microbit calibration state
  const [btnAPressed, setBtnAPressed] = useState(false);
  const [btnBPressed, setBtnBPressed] = useState(false);
  const [thresholdPct, setThresholdPct] = useState(55);
  const [ledPreviewIdx, setLedPreviewIdx] = useState(0);

  const toggleIngredient = (id: string) => {
    const ing = INGREDIENTS.find((i) => i.id === id);
    if (!ing) return;
    if (!ing.safe) {
      soundFX.playAlertTone();
      setFeedback(ing.warning ?? 'Ingrediente dañino para el ecosistema.');
      return;
    }
    setFeedback(null);
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 2 ? [...prev, id] : [prev[1], id]
    );
  };

  const handleMixSubmit = () => {
    if (picked.length < 2) {
      setFeedback('Selecciona 2 ingredientes orgánicos para completar la mezcla.');
      return;
    }
    const validCount = picked.filter((id) => {
      const ing = INGREDIENTS.find((i) => i.id === id);
      return ing?.targets?.includes(targetPest);
    }).length;

    if (validCount < 1) {
      soundFX.playAlertTone();
      setFeedback('Esa combinación no actúa bien sobre la plaga elegida. Prueba ingredientes acordes.');
      return;
    }

    const labels = picked
      .map((id) => INGREDIENTS.find((i) => i.id === id)?.label ?? id)
      .join(' + ');
    soundFX.playHealChime();
    onCompleteBiolab(`${labels} (${targetPest.replace('_', ' ')})`);
  };

  const cycleMatrix = [
    PEST_PROFILES[0].ledMatrix,
    PEST_PROFILES[1].ledMatrix,
    PEST_PROFILES[2].ledMatrix,
    LED_WATER_ALERT,
  ][ledPreviewIdx % 4];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={kind === 'biolab' ? 'Mesa de Bio-Preparados' : 'Consola Micro:bit v2'}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/70"
    >
      <div className="w-full max-w-xl bg-white border border-slate-300 rounded-lg shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {kind === 'biolab' ? (
              <FlaskConical className="w-4 h-4 text-emerald-400" />
            ) : (
              <Cpu className="w-4 h-4 text-amber-400" />
            )}
            <div>
              <h2 className="text-sm font-semibold">
                {kind === 'biolab'
                  ? 'Tarea: Preparar Bio-Control Orgánico'
                  : 'Tarea: Calibrar Consola Micro:bit v2'}
              </h2>
              <p className="text-[11px] font-mono text-slate-300">
                {kind === 'biolab'
                  ? 'Mesa de mezclas · Cero pesticidas sintéticos'
                  : 'Estación de sensores · Botones A/B y umbral hídrico'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {kind === 'biolab' ? (
          <div className="p-5 space-y-4 text-xs">
            <div>
              <div className="font-semibold text-slate-900 mb-2">
                1. Elige la plaga objetivo que vas a combatir:
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {id: 'babosas', label: 'Babosas'},
                    {id: 'arana_roja', label: 'Araña roja'},
                    {id: 'acaros', label: 'Ácaros'},
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setTargetPest(p.id);
                      setFeedback(null);
                    }}
                    className={`py-2 px-3 rounded border font-medium cursor-pointer ${
                      targetPest === p.id
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-semibold text-slate-900 mb-2">
                2. Selecciona 2 ingredientes ecológicos ({picked.length}/2):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {INGREDIENTS.map((ing) => {
                  const active = picked.includes(ing.id);
                  return (
                    <button
                      key={ing.id}
                      type="button"
                      onClick={() => toggleIngredient(ing.id)}
                      className={`text-left px-3 py-2 rounded border transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-50 border-teal-700 text-teal-900 font-semibold'
                          : !ing.safe
                            ? 'bg-rose-50/70 border-rose-200 text-rose-800 hover:bg-rose-100'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {active ? '[✓] ' : '[ ] '}
                      {ing.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {feedback && (
              <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800 font-medium">
                {feedback}
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleMixSubmit}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded cursor-pointer"
              >
                Mezclar bio-preparado (+4 cargas Bio-Control)
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              Prueba ambos botones de la placa <strong>Micro:bit v2</strong> para verificar los
              íconos LED y fija el umbral óptimo de humedad antes de activar el riego exacto en
              mililitros.
            </p>

            <div className="bg-slate-900 rounded-lg p-4 text-white flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  soundFX.playMicrobitA();
                  setBtnAPressed(true);
                  setLedPreviewIdx((i) => (i + 1) % 4);
                }}
                className={`px-3.5 py-2.5 rounded border font-mono font-bold cursor-pointer ${
                  btnAPressed
                    ? 'bg-emerald-700 border-emerald-400'
                    : 'bg-slate-800 border-slate-600 hover:bg-slate-700'
                }`}
              >
                Botón A {btnAPressed ? '✓' : ''}
              </button>

              <div className="grid grid-cols-5 gap-1.5 p-2 bg-black rounded border border-slate-800">
                {cycleMatrix.flatMap((row, r) =>
                  row.map((cell, c) => (
                    <span
                      key={`${r}-${c}`}
                      className={`w-3 h-4 rounded-[1px] ${
                        cell === 1 ? 'bg-rose-500' : 'bg-slate-800'
                      }`}
                    />
                  ))
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.playMicrobitB();
                  setBtnBPressed(true);
                }}
                className={`px-3.5 py-2.5 rounded border font-mono font-bold cursor-pointer ${
                  btnBPressed
                    ? 'bg-emerald-700 border-emerald-400'
                    : 'bg-slate-800 border-slate-600 hover:bg-slate-700'
                }`}
              >
                Botón B {btnBPressed ? '✓' : ''}
              </button>
            </div>

            <div>
              <div className="flex justify-between font-medium text-slate-800 mb-1">
                <label htmlFor="calib-threshold">Umbral de disparo de riego exacto (Pin P0)</label>
                <span className="font-mono font-semibold tabular-nums">{thresholdPct} %</span>
              </div>
              <input
                id="calib-threshold"
                type="range"
                min={40}
                max={75}
                value={thresholdPct}
                onChange={(e) => setThresholdPct(Number(e.target.value))}
                className="w-full scientific-slider"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                disabled={!btnAPressed || !btnBPressed}
                onClick={() => {
                  soundFX.playHealChime();
                  onCompleteMicrobit(thresholdPct);
                }}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed text-white font-semibold rounded cursor-pointer"
              >
                {btnAPressed && btnBPressed
                  ? 'Guardar calibración (+3 cargas Riego Exacto)'
                  : 'Pulsa Botón A y Botón B para calibrar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
