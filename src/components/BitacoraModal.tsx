import {useState} from 'react';
import {BookOpen, Download, X} from 'lucide-react';
import {
  HARDWARE_COSTS,
  PEST_PROFILES,
  PROJECT_PHASES,
} from '../data/greenTechData';
import {GamePlot, MissionStep} from '../game/gameData';
import {LogEntry} from '../types/ecosystem';

interface BitacoraModalProps {
  hourLabel: string;
  plots: GamePlot[];
  logs: LogEntry[];
  missions: MissionStep[];
  unlockedRecipes: string[];
  waterSavedMl: number;
  onAddNote: (title: string, detail: string) => void;
  onExportReport: () => void;
  onClose: () => void;
}

export function BitacoraModal({
  hourLabel,
  plots,
  logs,
  missions,
  unlockedRecipes,
  waterSavedMl,
  onAddNote,
  onExportReport,
  onClose,
}: BitacoraModalProps) {
  const [tab, setTab] = useState<'bitacora' | 'plagas' | 'proyecto'>('bitacora');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteDetail, setNoteDetail] = useState('');
  const [costScope, setCostScope] = useState<'hardware' | 'completo'>('completo');

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteDetail.trim()) return;
    onAddNote(noteTitle.trim(), noteDetail.trim());
    setNoteTitle('');
    setNoteDetail('');
  };

  const visibleCosts =
    costScope === 'hardware'
      ? HARDWARE_COSTS.filter((i) => i.category === 'hardware')
      : HARDWARE_COSTS;

  const totals = visibleCosts.reduce(
    (acc, item) => ({
      falabella: acc.falabella + item.falabellaNum,
      mercadoLibre: acc.mercadoLibre + item.mercadoLibreNum,
      amazon: acc.amazon + item.amazonNum,
    }),
    {falabella: 0, mercadoLibre: 0, amazon: 0}
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bitácora de campo Green Tech"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/70"
    >
      <div className="w-full max-w-5xl max-h-[88vh] bg-slate-50 border border-slate-300 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-teal-800" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Bitácora de Investigación · Green Tech
              </h2>
              <p className="text-xs font-mono text-slate-500">
                Jornada {hourLabel} h · Ahorro hídrico: {waterSavedMl.toLocaleString('es-CO')} mL
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-teal-800 rounded cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exportar informe</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Volver al juego [B]</span>
            </button>
          </div>
        </div>

        <div className="px-6 py-2.5 bg-white border-b border-slate-200 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('bitacora')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded cursor-pointer ${
              tab === 'bitacora'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Bitácora, tareas y notas ({logs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('plagas')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded cursor-pointer ${
              tab === 'plagas'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Catálogo de plagas y recetas ({PEST_PROFILES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('proyecto')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded cursor-pointer ${
              tab === 'proyecto'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Parcelas, costos COP y fases
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'bitacora' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-xs font-mono font-semibold text-slate-500">
                  REGISTRO CRONOLÓGICO DE CAMPO
                </h3>
                {logs.map((entry) => (
                  <article
                    key={entry.id}
                    className="bg-white border border-slate-200 rounded-md p-4"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span
                        className={
                          entry.category === 'alerta'
                            ? 'text-rose-700 font-medium'
                            : entry.category === 'intervencion'
                              ? 'text-emerald-700 font-medium'
                              : 'text-teal-800 font-medium'
                        }
                      >
                        {entry.category === 'alerta'
                          ? '✖ Alerta'
                          : entry.category === 'intervencion'
                            ? '● Acción / Logro'
                            : '▲ Observación'}
                      </span>
                      <span className="text-slate-500">{entry.hourLabel} h</span>
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{entry.title}</h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{entry.detail}</p>
                  </article>
                ))}
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white border border-slate-200 rounded-md p-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Plan de Tareas por Fases
                    </h3>
                    <span className="text-[11px] font-mono text-teal-800 font-semibold tabular-nums">
                      {missions.filter((m) => m.completed).length}/{missions.length} completadas
                    </span>
                  </div>
                  <div className="mt-3 space-y-4">
                    {([1, 2, 3, 4] as const).map((phaseNum) => {
                      const phaseMissions = missions.filter((m) => m.phase === phaseNum);
                      if (phaseMissions.length === 0) return null;
                      return (
                        <div key={phaseNum} className="space-y-2">
                          <div className="text-[11px] font-mono font-semibold text-teal-900 bg-teal-50 border border-teal-200 rounded px-2 py-1">
                            {phaseMissions[0].phaseTitle}
                          </div>
                          <ul className="space-y-2 text-xs">
                            {phaseMissions.map((m) => {
                              const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
                              return (
                                <li
                                  key={m.id}
                                  className="p-2 rounded border border-slate-100 bg-slate-50/70"
                                >
                                  <div className="flex items-start gap-2">
                                    <span
                                      className={`font-mono font-bold ${
                                        m.completed ? 'text-emerald-700' : 'text-amber-600'
                                      }`}
                                    >
                                      {m.completed ? '[✓]' : '[ ]'}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-2">
                                        <span
                                          className={`font-medium ${
                                            m.completed
                                              ? 'line-through text-slate-400'
                                              : 'text-slate-900'
                                          }`}
                                        >
                                          {m.title}
                                        </span>
                                        <span className="font-mono text-[10px] text-slate-600 tabular-nums shrink-0">
                                          {Math.min(m.progress, m.target)}/{m.target}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-slate-500 mt-0.5">
                                        {m.description}
                                      </div>
                                      <div className="mt-1.5 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full transition-all ${
                                            m.completed ? 'bg-emerald-600' : 'bg-teal-700'
                                          }`}
                                          style={{width: `${pct}%`}}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                  {unlockedRecipes.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-200 text-xs text-teal-800 font-medium">
                      Mezclas preparadas: {unlockedRecipes.join(' · ')}
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleNoteSubmit}
                  className="bg-white border border-slate-200 rounded-md p-4 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-slate-900">
                    Anotar evidencia propia en la bitácora
                  </h3>
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="Título del hallazgo en la huerta..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded"
                    required
                  />
                  <textarea
                    rows={3}
                    value={noteDetail}
                    onChange={(e) => setNoteDetail(e.target.value)}
                    placeholder="Lectura del sensor de humedad, plaga detectada o resultado..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full px-3 py-2 text-xs font-medium text-white bg-teal-800 hover:bg-teal-900 rounded cursor-pointer"
                  >
                    Guardar nota en bitácora
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'plagas' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PEST_PROFILES.map((pest) => (
                <article
                  key={pest.id}
                  className="bg-white border border-slate-200 rounded-md overflow-hidden flex flex-col"
                >
                  <img
                    src={pest.imageSrc}
                    alt={pest.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover bg-slate-100"
                  />
                  <div className="p-4 space-y-2 text-xs flex-1">
                    <div className="font-mono text-[11px] text-slate-500">
                      {pest.scientificName} · {pest.ledPatternName}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{pest.name}</h3>
                    <p className="text-slate-600 leading-relaxed">{pest.symptomSummary}</p>
                    <div className="pt-2 border-t border-slate-100">
                      <span className="font-semibold text-rose-700">Riesgo químico: </span>
                      <span className="text-slate-600">{pest.ecosystemRisk}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-emerald-700">Receta Green Tech: </span>
                      <span className="text-slate-600">{pest.bioRecipe}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === 'proyecto' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-md p-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  Estado actual de las 8 parcelas monitoreadas
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  {plots.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded border border-slate-200 bg-slate-50"
                    >
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="font-semibold text-slate-900">{p.id}</span>
                        <span
                          className={
                            p.status === 'viable'
                              ? 'text-emerald-700'
                              : p.status === 'alerta'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }
                        >
                          {p.status === 'viable'
                            ? '● Viable'
                            : p.status === 'alerta'
                              ? '▲ Alerta'
                              : '✖ Quebradizo'}
                        </span>
                      </div>
                      <div className="mt-1 font-medium text-slate-900">{p.name}</div>
                      <div className="mt-1 font-mono text-[11px] text-slate-600 tabular-nums">
                        Humedad {Math.round(p.moisture)}% · Suelo {Math.round(p.soilHealth)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Presupuesto del proyecto Green Tech (COP)
                  </h3>
                  <div className="flex gap-1 bg-slate-200 p-0.5 rounded">
                    <button
                      type="button"
                      onClick={() => setCostScope('hardware')}
                      className={`px-2.5 py-1 text-xs rounded cursor-pointer ${
                        costScope === 'hardware' ? 'bg-white font-medium' : 'text-slate-600'
                      }`}
                    >
                      Solo hardware
                    </button>
                    <button
                      type="button"
                      onClick={() => setCostScope('completo')}
                      className={`px-2.5 py-1 text-xs rounded cursor-pointer ${
                        costScope === 'completo' ? 'bg-white font-medium' : 'text-slate-600'
                      }`}
                    >
                      Completo
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-mono">
                        <th className="py-2.5 px-4">Componente</th>
                        <th className="py-2.5 px-4">Falabella</th>
                        <th className="py-2.5 px-4">Mercado Libre</th>
                        <th className="py-2.5 px-4">Amazon</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleCosts.map((r) => (
                        <tr key={r.id}>
                          <td className="py-2.5 px-4 font-medium text-slate-900">{r.name}</td>
                          <td className="py-2.5 px-4 font-mono tabular-nums">{r.falabella}</td>
                          <td className="py-2.5 px-4 font-mono tabular-nums">{r.mercadoLibre}</td>
                          <td className="py-2.5 px-4 font-mono tabular-nums">{r.amazon}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-slate-300 bg-slate-50 font-mono font-semibold tabular-nums">
                        <td className="py-2.5 px-4">Total mínimo ref.</td>
                        <td className="py-2.5 px-4">{totals.falabella.toLocaleString('es-CO')} COP</td>
                        <td className="py-2.5 px-4 text-teal-800">
                          {totals.mercadoLibre.toLocaleString('es-CO')} COP
                        </td>
                        <td className="py-2.5 px-4">{totals.amazon.toLocaleString('es-CO')} COP</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-md p-4 text-xs">
                <div className="font-semibold text-slate-900">
                  Proyecto Green Tech · Metodología de Investigación de Campo
                </div>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PROJECT_PHASES.map((ph) => (
                    <div key={ph.id} className="p-3 bg-slate-50 border border-slate-200 rounded">
                      <div className="font-mono text-[11px] text-slate-500">
                        {ph.startDate} → {ph.endDate}
                      </div>
                      <div className="font-semibold text-slate-900 mt-0.5">{ph.phase}</div>
                      <div className="text-slate-600 mt-1">{ph.activities}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
