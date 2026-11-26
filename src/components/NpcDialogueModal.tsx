import {FormEvent, useEffect, useRef, useState} from 'react';
import {
  Briefcase,
  CheckCircle2,
  Heart,
  Home,
  MapPin,
  MessageSquare,
  PackagePlus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  GamePlot,
  MissionStep,
  RESEARCHER_ROLES,
  ResearcherRole,
  RoleProfile,
  getNpcGroup,
  getNpcGroupLabel,
} from '../game/gameData';
import {soundFX} from '../game/soundEffects';
import {FriendshipEntry} from './CityModal';
import {
  ALL_CITIZENS,
  buildGardenStatusReply,
  buildSmartNpcReply,
  getFriendshipRank,
} from './SocialModal';

interface NpcDialogueModalProps {
  npcId: string;
  hourFloat: number;
  huertaHired: boolean;
  activeRole: RoleProfile;
  plots: GamePlot[];
  activeMission: MissionStep;
  canRequestKit: boolean;
  money: number;
  ownedHouseName: string;
  ownedCarName: string;
  friendships: Record<string, FriendshipEntry>;
  onAskTopic: (npcId: string, topicId: string, gain: number) => void;
  onGreetNpc: (npcId: string) => void;
  onChatBoost: (npcId: string, gain: number) => void;
  onSelectRole: (roleId: ResearcherRole) => void;
  onRequestKit: () => void;
  onHireAtGarden: () => void;
  onOpenTaxi?: (tab?: 'bus' | 'pedir' | 'trabajar') => void;
  onOpenIceCream?: () => void;
  onOpenDirectory: (npcId: string) => void;
  onClose: () => void;
}

interface DialogueLine {
  id: string;
  speaker: 'npc' | 'player';
  text: string;
}

function getTimeGreeting(hourFloat: number): string {
  if (hourFloat < 12) return '¡Buenos días!';
  if (hourFloat < 18.5) return '¡Buenas tardes!';
  return '¡Buenas noches!';
}

export function NpcDialogueModal({
  npcId,
  hourFloat,
  huertaHired,
  activeRole,
  plots,
  activeMission,
  canRequestKit,
  money,
  ownedHouseName,
  ownedCarName,
  friendships,
  onAskTopic,
  onGreetNpc,
  onChatBoost,
  onSelectRole,
  onRequestKit,
  onHireAtGarden,
  onOpenTaxi,
  onOpenIceCream,
  onOpenDirectory,
  onClose,
}: NpcDialogueModalProps) {
  const npc = ALL_CITIZENS.find((c) => c.id === npcId) ?? ALL_CITIZENS[0];
  const npcGroup = getNpcGroup(npc);
  const groupLabel = getNpcGroupLabel(npc);
  const isStaff = npcGroup === 'staff';
  const isCamila = npc.id === 'NPC-CAMILA';

  const viableCount = plots.filter((p) => p.status === 'viable').length;
  const alertCount = plots.filter((p) => p.status === 'alerta').length;
  const brittleCount = plots.filter((p) => p.status === 'quebradizo').length;

  const [lines, setLines] = useState<DialogueLine[]>(() => [
    {
      id: `intro-${npc.id}`,
      speaker: 'npc',
      text: `${getTimeGreeting(hourFloat)} ${npc.introLine}`,
    },
  ]);
  const [draft, setDraft] = useState('');
  const [showRolePicker, setShowRolePicker] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const entry = friendships[npc.id] ?? {
    points: 0,
    topicsAsked: [],
    greetedToday: false,
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [lines.length]);

  const pushPair = (playerText: string, npcReply: string) => {
    setLines((prev) => [
      ...prev,
      {id: `p-${Date.now()}-${Math.random()}`, speaker: 'player', text: playerText},
      {id: `n-${Date.now()}-${Math.random()}`, speaker: 'npc', text: npcReply},
    ]);
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    soundFX.playDialogueTalk();
    const reply = buildSmartNpcReply(npc, trimmed, {
      viableCount,
      alertCount,
      brittleCount,
      roleTitle: activeRole.title,
      money,
      ownedHouseName,
      ownedCarName,
      activeMissionTitle: activeMission.title,
    });
    pushPair(trimmed, reply);
    setDraft('');
    onChatBoost(npc.id, 6);
  };

  const initials = npc.name
    .replace(/^(Dra\.|Enf\.|Maestro|Mecánico|Bibliotecario|Entrenador|Chef|Conserje|Guardabosques|Socorrista)\s+/i, '')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Diálogo con ${npc.name}`}
      className="fixed inset-0 z-40 flex items-end justify-center p-3 sm:p-6 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent"
    >
      <div className="w-full max-w-3xl bg-slate-950/95 text-white border border-slate-700/90 rounded-xl shadow-2xl overflow-hidden backdrop-blur-md">
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-full border-2 flex items-center justify-center font-bold text-sm shrink-0 ${
                isStaff
                  ? 'bg-sky-900/80 border-sky-400 text-sky-100'
                  : 'bg-emerald-900/80 border-emerald-400 text-emerald-100'
              }`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-semibold text-white truncate">{npc.name}</h2>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${
                    isStaff
                      ? 'bg-sky-950 border-sky-500/60 text-sky-300'
                      : 'bg-emerald-950 border-emerald-500/60 text-emerald-300'
                  }`}
                >
                  {isStaff ? (
                    <Briefcase className="w-3 h-3" />
                  ) : (
                    <Home className="w-3 h-3" />
                  )}
                  {groupLabel}
                </span>
              </div>
              <div className="text-xs text-slate-300 flex items-center gap-2 flex-wrap mt-0.5">
                <span>{npc.roleTitle}</span>
                <span className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1 text-slate-400 font-mono text-[11px]">
                  <MapPin className="w-3 h-3 text-teal-400" />
                  {npc.locationName}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              {getFriendshipRank(entry.points)} · {entry.points}/100
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar diálogo"
              className="p-1.5 text-slate-400 hover:text-white rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Perk Info */}
        <div className="px-5 py-2 bg-teal-950/60 border-b border-teal-800/60 text-[11px] text-teal-200 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-teal-400 shrink-0" />
          <span>
            <strong className="text-teal-100">Aporte en la ciudad:</strong> {npc.perkLabel}
          </span>
        </div>

        {/* Dialogue Thread */}
        <div className="px-5 py-3.5 max-h-48 overflow-y-auto space-y-2 bg-slate-950/50">
          {lines.map((line) => (
            <div
              key={line.id}
              className={`flex ${line.speaker === 'player' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[86%] rounded-lg px-3.5 py-2 text-xs leading-relaxed ${
                  line.speaker === 'player'
                    ? 'bg-teal-800 text-white'
                    : 'bg-slate-900 border border-slate-700 text-slate-100'
                }`}
              >
                <div className="text-[10px] font-mono text-slate-400 mb-0.5">
                  {line.speaker === 'player' ? 'Tú' : npc.name}
                </div>
                {line.text}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Dialogue Options & Special Staff Actions */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-900/75 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase tracking-wide">
            <MessageSquare className="w-3.5 h-3.5 text-teal-400" />
            <span>Opciones de diálogo</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {npc.chatTopics.map((topic) => {
              const asked = entry.topicsAsked.includes(topic.id);
              const replyText =
                topic.id === 'camila_status' ? buildGardenStatusReply(plots) : topic.reply;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    soundFX.playMicrobitA();
                    pushPair(topic.prompt, replyText);
                    onAskTopic(npc.id, topic.id, topic.friendshipGain);
                  }}
                  className="text-left px-3 py-2 rounded-md border border-slate-700 bg-slate-800/90 hover:bg-slate-700/90 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <span className="text-slate-100 font-medium">{topic.prompt}</span>
                  {asked ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="text-[10px] font-mono text-rose-300 shrink-0">
                      +{topic.friendshipGain} pts
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              disabled={entry.greetedToday}
              onClick={() => {
                soundFX.playHealChime();
                pushPair(
                  '¡Un gusto saludarte hoy! ¿Todo bien por aquí?',
                  '¡Muchas gracias por la buena energía! Qué agrado conversar contigo en la ciudad.'
                );
                onGreetNpc(npc.id);
              }}
              className="text-left px-3 py-2 rounded-md border border-rose-500/40 bg-rose-950/60 hover:bg-rose-900/60 disabled:opacity-45 disabled:cursor-not-allowed text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <span className="text-rose-100 font-medium">
                Saludar con cordialidad (+15 pts · +10 % energía)
              </span>
              <span className="text-[10px] font-mono text-rose-300 shrink-0">
                {entry.greetedToday ? 'Hecho' : '+15 pts'}
              </span>
            </button>

            {npc.id === 'NPC-DISPATCH' && onOpenTaxi && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playMicrobitB();
                  onClose();
                  onOpenTaxi('pedir');
                }}
                className="text-left px-3 py-2 rounded-md border border-amber-500/50 bg-amber-950/60 hover:bg-amber-900/60 text-xs text-amber-100 font-semibold cursor-pointer transition-colors"
              >
                Solicitar taxi o bus urbano [T]
              </button>
            )}

            {npc.id.startsWith('NPC-COMMUTER-') && onOpenTaxi && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playMicrobitB();
                  onClose();
                  onOpenTaxi('bus');
                }}
                className="text-left px-3 py-2 rounded-md border border-sky-500/50 bg-sky-950/60 hover:bg-sky-900/60 text-xs text-sky-100 font-semibold cursor-pointer transition-colors"
              >
                Ver rutas y abordar Bus Urbano [T]
              </button>
            )}

            {npc.id === 'NPC-HELADERA' && onOpenIceCream && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playMicrobitB();
                  onClose();
                  onOpenIceCream();
                }}
                className="text-left px-3 py-2 rounded-md border border-pink-500/50 bg-pink-950/60 hover:bg-pink-900/60 text-xs text-pink-100 font-semibold cursor-pointer transition-colors"
              >
                Atender el carrito o comprar helado
              </button>
            )}
          </div>

          {isCamila && (
            <div className="pt-1.5 border-t border-slate-800 space-y-2">
              {!huertaHired && (
                <div className="p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-500/60 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-emerald-100">
                    <strong>Contrato disponible:</strong> Postúlate con Camila para activar tus tareas y pagos en la huerta.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playHealChime();
                      pushPair(
                        'Quiero postularme para trabajar en la huerta.',
                        '¡Excelente, quedas contratado(a)! Ya activé tu contrato y tus tareas de campo en el panel superior.'
                      );
                      onHireAtGarden();
                    }}
                    className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-xs text-white font-bold cursor-pointer"
                  >
                    Contratarme en la Huerta
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowRolePicker((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-teal-500/60 bg-teal-950/70 hover:bg-teal-900/70 text-xs text-teal-100 font-medium cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                  <span>
                    Rol: {activeRole.title} · {showRolePicker ? 'Ocultar' : 'Cambiar especialidad'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!canRequestKit}
                  onClick={() => {
                    soundFX.playHealChime();
                    onRequestKit();
                    pushPair(
                      '¿Puedo recibir un kit de campo para la huerta?',
                      '¡Claro! Ahí te entrego +2 de Riego, +2 Bio-Control, +2 Compost y un refrigerio.'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-45 disabled:cursor-not-allowed text-xs text-white font-semibold cursor-pointer"
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  <span>{canRequestKit ? 'Recibir kit de campo' : 'Kit entregado'}</span>
                </button>
              </div>
              {showRolePicker && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {RESEARCHER_ROLES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        soundFX.playHealChime();
                        onSelectRole(r.id);
                      }}
                      className={`text-left p-2 rounded border text-xs cursor-pointer ${
                        r.id === activeRole.id
                          ? 'bg-teal-800 border-teal-400 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <div className="font-semibold">{r.title}</div>
                      <div className="text-[10px] text-slate-300">{r.specialty}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Free-text custom dialogue line */}
          <form onSubmit={handleSend} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Escribe un comentario o pregunta para ${npc.name}...`}
              className="flex-1 px-3 py-2 rounded-md bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold rounded-md cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Decir</span>
            </button>
          </form>

          {/* Footer actions */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                soundFX.playMicrobitA();
                onOpenDirectory(npc.id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-teal-400" />
              <span>Directorio de Ciudad [G]</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-white text-slate-900 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
            >
              Despedirse [Esc]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
