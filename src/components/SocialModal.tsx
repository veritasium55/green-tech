import {FormEvent, useEffect, useRef, useState} from 'react';
import {
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  PackagePlus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  CITY_NPCS,
  CityNPCProfile,
  GamePlot,
  MissionStep,
  RESEARCHER_ROLES,
  ResearcherRole,
  RoleProfile,
  WALKING_CITIZENS,
} from '../game/gameData';
import {soundFX} from '../game/soundEffects';
import {FriendshipEntry} from './CityModal';

export const ALL_CITIZENS: CityNPCProfile[] = [...CITY_NPCS, ...WALKING_CITIZENS];

interface ChatMessage {
  id: string;
  sender: 'npc' | 'player';
  text: string;
}

interface SocialModalProps {
  initialNpcId: string;
  inPerson: boolean;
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
  onClose: () => void;
}

export function buildGardenStatusReply(plots: GamePlot[]): string {
  const viable = plots.filter((p) => p.status === 'viable').length;
  const alertPlots = plots.filter((p) => p.status === 'alerta');
  const brittlePlots = plots.filter((p) => p.status === 'quebradizo');
  const dryPlot = plots
    .filter((p) => !p.isRefuge && p.moisture < 45)
    .sort((a, b) => a.moisture - b.moisture)[0];
  const pestPlot = plots
    .filter((p) => !p.isRefuge && p.pest !== 'ninguna' && p.pestSeverity > 25)
    .sort((a, b) => b.pestSeverity - a.pestSeverity)[0];

  const summary = `Tenemos ${viable}/${plots.length} parcelas viables, ${alertPlots.length} en alerta y ${brittlePlots.length} quebradizas.`;
  const tips: string[] = [];
  if (brittlePlots.length > 0) {
    tips.push(`Prioriza ${brittlePlots[0].id} (${brittlePlots[0].crop}) aflojando el suelo con Azadón [5] y aplicando Compost [6]`);
  }
  if (dryPlot) {
    tips.push(`riega ${dryPlot.id} con agua exacta [2] (está en ${Math.round(dryPlot.moisture)}% de humedad)`);
  }
  if (pestPlot) {
    tips.push(`aplica Bio-Control [3] en ${pestPlot.id} para controlar ${pestPlot.pest}`);
  }
  if (tips.length === 0) {
    return `${summary} ¡La huerta está en excelente equilibrio! Sigue monitoreando humedad con la Sonda P0 [7] para evitar estrés hídrico.`;
  }
  return `${summary} Te recomiendo: ${tips.join('; ')}.`;
}

export function getFriendshipRank(points: number): string {
  if (points >= 80) return 'Mejor amigo(a)';
  if (points >= 50) return 'Amigo(a) cercano(a)';
  if (points >= 30) return 'Amigo(a)';
  if (points > 0) return 'Conocido(a)';
  return 'Sin conocer';
}

export function buildSmartNpcReply(
  npc: CityNPCProfile,
  userMsg: string,
  ctx: {
    viableCount: number;
    alertCount: number;
    brittleCount: number;
    roleTitle: string;
    money: number;
    ownedHouseName: string;
    ownedCarName: string;
    activeMissionTitle: string;
  }
): string {
  const q = userMsg.toLowerCase();

  if (/(hola|buen|saludo|como estas|cómo estás|que tal|qué tal)/.test(q)) {
    return `¡Hola! Todo muy bien por ${npc.locationName}. Qué gusto conversar contigo, ${ctx.roleTitle}. ${
      ctx.brittleCount > 0
        ? `Me contaron que aún hay ${ctx.brittleCount} parcelas quebradizas en la huerta; ojalá logremos recuperarlas.`
        : 'Qué alegría saber que la huerta avanza tan sana.'
    }`;
  }

  if (/(atropell|choque|chocar|golpe|trafico|tráfico|carro|auto|vehiculo|vehículo|conduc|mecanico|mecánico|piston|pistón)/.test(q)) {
    return `¡Ten muchísimo cuidado al conducir o cruzar las avenidas! En los cruces los autos circulan rápido y ocurren choques frecuentes. Si chocas o abollas tu vehículo, llévalo a Taller Mecánico El Pistón (con Héctor) en la Avenida Exterior Este; y si sales golpeado(a), acude a Enfermería Ciudad Verde frente a la huerta. ${
      ctx.ownedCarName !== 'Sin auto'
        ? `Tu ${ctx.ownedCarName} se puede blindar con Defensa Reforzada en el mecánico.`
        : 'Mateo en Motores del Valle también vende vehículos desde patinetes hasta camionetas.'
    }`;
  }

  if (/(enfermer|salud|curar|herid|energia|energía|botiquin|botiquín|beatriz)/.test(q)) {
    return `Enfermería Ciudad Verde está ubicada justo frente a la huerta en la Avenida Oeste (entre El Sembrador y TecnoCuenca). La Enf. Beatriz Molina atiende emergencias por choques, atropellos y cansancio de campo.`;
  }

  if (/(taller|herramienta|azadon|azadón|forjado|ernesto)/.test(q)) {
    return `El Taller Artesanal y Herramientas del Maestro Ernesto Páez queda en la Avenida Sur Exterior: allá puedes forjar el Azadón de Acero Templado y conseguir kits de boquillas y bio-control concentrado.`;
  }

  if (/(pisar|pisote|planta|cultivo|huerta|parcela|tomate|lechuga|repollo)/.test(q)) {
    return `Actualmente hay ${ctx.viableCount} parcelas viables, ${ctx.alertCount} en alerta y ${ctx.brittleCount} quebradizas. Recuerda no caminar ni pasar el auto encima de las camas de cultivo porque las plantas se aplastan y el suelo pierde salud; si pasa, airéalo con el Azadón [5] y pon Compost [6].`;
  }

  if (/(plaga|babosa|arana|araña|acaro|ácaro|biocontrol)/.test(q)) {
    return `Para las plagas usamos Bio-Control [3] orgánico preparado en la Mesa de la huerta o comprado con Lucía en Agroveterinaria El Sembrador. Así protegemos a las lombrices y polinizadores sin químicos.`;
  }

  if (/(agua|riego|humedad|sonda|microbit|sensor)/.test(q)) {
    return `El riego exacto en mililitros y las Sondas P0 con acolchado son clave para no desperdiciar agua del arroyo. ${
      npc.id === 'NPC-DIEGO'
        ? 'Yo mismo calibro sondas P0 aquí en el Apto 201.'
        : 'En TecnoCuenca Hardware Gabriel tiene sondas P0 y módulos Micro:bit.'
    }`;
  }

  if (/(casa|apto|apartamento|101|102|201|202|edificio|recepcion|recepción|vecin)/.test(q)) {
    return `En el Edificio Los Cedros Clara atiende la recepción en la entrada; en el pasillo están tu suite 101, el 102 de Elena, el 201 de Diego y el 202 de Natalia. ${
      ctx.ownedHouseName !== 'Sin casa'
        ? `Tu propiedad actual (${ctx.ownedHouseName}) se ve genial.`
        : 'Cuando quieras comprar tu propio apartamento o casa, entra a Vivienda Verde.'
    }`;
  }

  if (/(taxi|paradero|taxista|pasajero|viaj|traslad)/.test(q)) {
    return `¡La Súper-Ciudad ahora tiene Servicio de Taxi completo! Pulsa [T], acércate a uno de los Paraderos de Taxi amarillos o hazle señas a cualquier taxi amarillo que pase por la avenida. Puedes pedir un viaje rápido a cualquier establecimiento o activar el turno "Hacer el Taxi" para recoger pasajeros y ganar entre $24.000 y $40.000 COP por carrera.`;
  }

  if (/(banco|ahorr|bono|subsidio|interes|interés|biblioteca|panader|gimnasio|restaurante|cine|teatro)/.test(q)) {
    return `La Súper-Ciudad creció muchísimo: ahora tienes el Banco Ecológico (con +8 % de interés diario y bono municipal al tener 4 viables), la Panadería El Trigal, la Biblioteca Ciudad Verde (donde Darío vende la Guía Botánica +15 % pago), el Gimnasio Aire Puro (-35 % fatiga), el Restaurante La Cosecha y el Teatro & Cine Solar Metrópolis.`;
  }

  if (/(dinero|plata|cop|comprar|vender|mercado|tienda|precio|trabajo)/.test(q)) {
    return `Ahora mismo tienes $${ctx.money.toLocaleString('es-CO')} COP. Para ganar más, completa labores en la huerta (${ctx.activeMissionTitle}), trabaja carreras como Taxista [T], cobra intereses en el Banco Ecológico o vende cosechas y bio-preparados en el Gran Mercado Plaza Mayor.`;
  }

  if (/(helado|carrito|cono|lulo|arequipe|mango|fresa)/.test(q)) {
    return `Hay 4 carritos de helados artesanales repartidos en las plazas nuevas (Parque Central Sur, Gran Plaza de la Escultura, Parque del Lago y Plaza del Reloj). Acércate a cualquiera y pulsa [E] para trabajar preparando conos y vasos con propina o comprar un helado para recuperar energía.`;
  }

  if (/(plaza|parque|escultura|fuente|lago|reloj|monumento|bronce)/.test(q)) {
    return `La superciudad cuenta con la Gran Plaza de la Escultura al oeste (con el Monumento Espiral Tierra Viva y fuente musical), el Parque del Lago al este (con pérgola y Arco del Agua Pura), la Plaza Cívica del Reloj al norte y tres parques vecinales donde pasean muchos habitantes.`;
  }

  if (/(gracias|chao|adios|adiós|nos vemos|hasta luego)/.test(q)) {
    return `¡Con todo gusto! Aquí en ${npc.locationName} tienes siempre las puertas abiertas. ¡Éxitos con la huerta y la Súper-Ciudad!`;
  }

  return `${npc.introLine} Si necesitas una mano con "${ctx.activeMissionTitle}", pregúntame sobre el servicio de Taxi [T], los carritos de helados, las plazas con esculturas, el Banco, la Enfermería o las tiendas.`;
}

export function SocialModal({
  initialNpcId,
  inPerson,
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
  onClose,
}: SocialModalProps) {
  const [selectedNpcId, setSelectedNpcId] = useState<string>(initialNpcId);
  const [directoryFilter, setDirectoryFilter] = useState<'all' | 'fixed' | 'walking'>('all');
  const [draftText, setDraftText] = useState<string>('');
  const [showRolePanel, setShowRolePanel] = useState<boolean>(false);

  const viableCount = plots.filter((p) => p.status === 'viable').length;
  const alertCount = plots.filter((p) => p.status === 'alerta').length;
  const brittleCount = plots.filter((p) => p.status === 'quebradizo').length;

  const [messagesByNpc, setMessagesByNpc] = useState<Record<string, ChatMessage[]>>(() => {
    const initNpc = ALL_CITIZENS.find((n) => n.id === initialNpcId) ?? ALL_CITIZENS[0];
    return {
      [initNpc.id]: [
        {
          id: 'init-0',
          sender: 'npc',
          text:
            initNpc.id === 'NPC-CAMILA'
              ? `${initNpc.introLine} Estado actual: ${viableCount} viables, ${alertCount} en alerta y ${brittleCount} quebradizas. Tarea recomendada: "${activeMission.title}".`
              : initNpc.introLine,
        },
      ],
    };
  });

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const selectedNpc =
    ALL_CITIZENS.find((n) => n.id === selectedNpcId) ?? ALL_CITIZENS[0];
  const entry = friendships[selectedNpc.id] ?? {
    points: 0,
    topicsAsked: [],
    greetedToday: false,
  };

  const totalFriends = ALL_CITIZENS.filter(
    (n) => (friendships[n.id]?.points ?? 0) >= 30
  ).length;

  const visibleCitizens =
    directoryFilter === 'fixed'
      ? CITY_NPCS
      : directoryFilter === 'walking'
        ? WALKING_CITIZENS
        : ALL_CITIZENS;

  const canTalkDirect = inPerson && selectedNpc.id === initialNpcId;
  const isCamila = selectedNpc.id === 'NPC-CAMILA';
  const canInteractHere = canTalkDirect || isCamila;

  const currentMessages = messagesByNpc[selectedNpc.id] ?? [
    {
      id: `greeting-${selectedNpc.id}`,
      sender: 'npc',
      text: isCamila
        ? `${selectedNpc.introLine} Estado de la huerta: ${viableCount} viables, ${alertCount} en alerta y ${brittleCount} quebradizas.`
        : selectedNpc.introLine,
    },
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [currentMessages.length, selectedNpc.id]);

  const appendDialoguePair = (npcId: string, playerText: string, npcReply: string) => {
    setMessagesByNpc((prev) => {
      const existing = prev[npcId] ?? [
        {
          id: `greeting-${npcId}`,
          sender: 'npc',
          text:
            ALL_CITIZENS.find((n) => n.id === npcId)?.introLine ??
            '¡Hola! Qué gusto conversar contigo.',
        },
      ];
      return {
        ...prev,
        [npcId]: [
          ...existing,
          {id: `p-${Date.now()}-${Math.random()}`, sender: 'player', text: playerText},
          {id: `n-${Date.now()}-${Math.random()}`, sender: 'npc', text: npcReply},
        ],
      };
    });
  };

  const handleSendCustomMessage = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed) return;
    soundFX.playDialogueTalk();
    const reply = buildSmartNpcReply(selectedNpc, trimmed, {
      viableCount,
      alertCount,
      brittleCount,
      roleTitle: activeRole.title,
      money,
      ownedHouseName,
      ownedCarName,
      activeMissionTitle: activeMission.title,
    });
    appendDialoguePair(selectedNpc.id, trimmed, reply);
    setDraftText('');
    if (canInteractHere) {
      onChatBoost(selectedNpc.id, 6);
    }
  };

  const quickConversationChips = [
    '¿Cómo ves el estado de la huerta hoy?',
    '¿Qué me recomiendas comprar o mejorar?',
    '¿Qué precaución debo tener en la ciudad y los apartamentos?',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Comunidad y Amistades de la Ciudad"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75"
    >
      <div className="w-full max-w-5xl bg-white border border-slate-300 rounded-lg shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-teal-700 border border-teal-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">
                {canTalkDirect
                  ? `Conversación en persona · ${selectedNpc.name}`
                  : 'Comunidad, Vecinos y Mensajería'}
              </h2>
              <p className="text-xs font-mono text-teal-300">
                {totalFriends}/{ALL_CITIZENS.length} amistades consolidadas · Conversa en calles, parques, tiendas y apartamentos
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

        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-3">
          {/* Left: City Citizens Directory */}
          <div className="border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50 p-4 space-y-2 overflow-y-auto max-h-[40vh] md:max-h-none">
            <div className="text-[11px] font-mono font-semibold text-slate-600 uppercase">
              Habitantes ({visibleCitizens.length}/{ALL_CITIZENS.length})
            </div>
            <div className="grid grid-cols-3 gap-1 pb-1">
              {(
                [
                  {id: 'all', label: 'Todos'},
                  {id: 'fixed', label: 'Locales'},
                  {id: 'walking', label: 'Calles'},
                ] as const
              ).map((flt) => (
                <button
                  key={flt.id}
                  type="button"
                  onClick={() => setDirectoryFilter(flt.id)}
                  className={`py-1 px-1.5 rounded text-[10px] font-semibold cursor-pointer border ${
                    directoryFilter === flt.id
                      ? 'bg-teal-800 text-white border-teal-800'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {flt.label}
                </button>
              ))}
            </div>
            {visibleCitizens.map((npc) => {
              const f = friendships[npc.id]?.points ?? 0;
              const isSelected = npc.id === selectedNpc.id;
              const isHere = inPerson && npc.id === initialNpcId;
              return (
                <button
                  key={npc.id}
                  type="button"
                  onClick={() => {
                    soundFX.playMicrobitA();
                    setSelectedNpcId(npc.id);
                    setShowRolePanel(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-md border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-xs truncate">{npc.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isHere && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-mono">
                          Aquí
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-mono ${
                          isSelected ? 'text-teal-300' : 'text-teal-700'
                        }`}
                      >
                        {f}/100
                      </span>
                    </div>
                  </div>
                  <div
                    className={`text-[10px] mt-0.5 truncate ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {npc.locationName}
                  </div>
                  <div className="mt-1.5 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-500 transition-all"
                      style={{width: `${Math.min(100, f)}%`}}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Citizen Header, Live Conversation History, Quick Topics & Chat Input */}
          <div className="md:col-span-2 p-5 flex flex-col gap-3 text-xs overflow-y-auto">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {selectedNpc.name}
                </h3>
                <p className="text-slate-600 font-medium">{selectedNpc.roleTitle}</p>
                <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-teal-700" />
                  <span>{selectedNpc.locationName}</span>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-50 border border-rose-200 text-rose-800 font-semibold">
                  <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                  {getFriendshipRank(entry.points)} ({entry.points}/100)
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-md bg-teal-50 border border-teal-200 text-teal-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-700 shrink-0" />
              <span>
                <strong>Beneficio:</strong> {selectedNpc.perkLabel}
              </span>
            </div>

            {/* Interactive Conversation Thread */}
            <div className="flex-1 min-h-[160px] max-h-56 overflow-y-auto p-3 rounded-md bg-slate-50 border border-slate-200 space-y-2">
              {currentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'player' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-md px-3 py-2 text-xs leading-relaxed ${
                      msg.sender === 'player'
                        ? 'bg-teal-800 text-white'
                        : 'bg-white border border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="text-[10px] font-mono opacity-75 mb-0.5">
                      {msg.sender === 'player' ? 'Tú' : selectedNpc.name}
                    </div>
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Free-Text Message Box (works both in-person for +amistad or by chat remoto) */}
            <form onSubmit={handleSendCustomMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder={
                  canInteractHere
                    ? `Escribe lo que quieras preguntarle a ${selectedNpc.name}...`
                    : `Enviar mensaje por radio a ${selectedNpc.name}...`
                }
                className="flex-1 px-3 py-2 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-teal-600"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-800 hover:bg-teal-700 text-white font-semibold rounded-md cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar</span>
              </button>
            </form>

            {/* Quick Contextual Question Chips */}
            <div className="flex flex-wrap gap-1.5">
              {quickConversationChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    soundFX.playDialogueTalk();
                    const reply = buildSmartNpcReply(selectedNpc, chip, {
                      viableCount,
                      alertCount,
                      brittleCount,
                      roleTitle: activeRole.title,
                      money,
                      ownedHouseName,
                      ownedCarName,
                      activeMissionTitle: activeMission.title,
                    });
                    appendDialoguePair(selectedNpc.id, chip, reply);
                    if (canInteractHere) {
                      onChatBoost(selectedNpc.id, 4);
                    }
                  }}
                  className="px-2.5 py-1 rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* In-Person Topic Quests & Greeting */}
            {canInteractHere ? (
              <div className="space-y-2 pt-1 border-t border-slate-200">
                <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-teal-700" />
                  <span>Temas clave en persona:</span>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {selectedNpc.chatTopics.map((topic) => {
                    const asked = entry.topicsAsked.includes(topic.id);
                    const replyText =
                      topic.id === 'camila_status' ? buildGardenStatusReply(plots) : topic.reply;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          soundFX.playMicrobitA();
                          appendDialoguePair(selectedNpc.id, topic.prompt, replyText);
                          onAskTopic(selectedNpc.id, topic.id, topic.friendshipGain);
                        }}
                        className="text-left px-3 py-2 rounded border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-medium text-slate-800">{topic.prompt}</span>
                        {asked ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Conversado
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-rose-600 font-semibold shrink-0">
                            +{topic.friendshipGain} amistad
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
                      appendDialoguePair(
                        selectedNpc.id,
                        'Saludar con cordialidad y compartir un café',
                        '¡Muchas gracias por pasar a visitarme! Da gusto ver a alguien tan comprometido con el barrio y la huerta.'
                      );
                      onGreetNpc(selectedNpc.id);
                    }}
                    className="text-left px-3 py-2 rounded border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="font-semibold text-rose-900">
                      Saludar con cordialidad y compartir café (+15 amistad / +10 % energía)
                    </span>
                    <span className="text-[10px] font-mono text-rose-700 shrink-0">
                      {entry.greetedToday ? 'Hecho hoy' : '+15 pts'}
                    </span>
                  </button>
                </div>

                {isCamila && (
                  <div className="pt-2 border-t border-slate-200 space-y-2">
                    {!huertaHired && (
                      <div className="p-3 rounded-md bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] text-emerald-950">
                          <strong>Vacante abierta en la Huerta:</strong> Aún no estás contratado(a). Firma tu contrato para activar las tareas de campo y pagos.
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playHealChime();
                            appendDialoguePair(
                              selectedNpc.id,
                              'Quiero postularme y trabajar en la huerta',
                              '¡Contratado(a)! Ya habilité tus tareas de diagnóstico, riego exacto y control biológico en el panel superior. ¡Mucho éxito!'
                            );
                            onHireAtGarden();
                          }}
                          className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
                        >
                          Contratarme en la Huerta
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRolePanel((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-teal-700 text-teal-900 bg-teal-50 hover:bg-teal-100 font-semibold cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          Rol actual: {activeRole.title} ·{' '}
                          {showRolePanel ? 'Ocultar roles' : 'Cambiar especialidad'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={!canRequestKit}
                        onClick={() => {
                          soundFX.playHealChime();
                          onRequestKit();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed text-white font-medium rounded cursor-pointer"
                      >
                        <PackagePlus className="w-4 h-4" />
                        <span>
                          {canRequestKit
                            ? 'Recibir kit de campo (+2 Riego, +2 Bio, +2 Compost)'
                            : 'Kit de campo entregado'}
                        </span>
                      </button>
                    </div>

                    {showRolePanel && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {RESEARCHER_ROLES.map((r) => {
                          const active = r.id === activeRole.id;
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => {
                                soundFX.playHealChime();
                                onSelectRole(r.id);
                              }}
                              className={`text-left p-2.5 rounded border cursor-pointer ${
                                active
                                  ? 'bg-teal-800 text-white border-teal-800'
                                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <div className="font-semibold">{r.title}</div>
                              <div
                                className={`text-[10px] mt-0.5 ${
                                  active ? 'text-teal-200' : 'text-slate-600'
                                }`}
                              >
                                {r.specialty}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-2.5 rounded-md border border-slate-200 bg-slate-100 text-slate-700 text-[11px]">
                Puedes escribirle por radio arriba, o visitarle en persona en{' '}
                <strong>{selectedNpc.locationName}</strong> y pulsar <strong>[E]</strong> para
                desbloquear los temas clave y saludos (+amistad).
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded cursor-pointer"
          >
            Volver al juego
          </button>
        </div>
      </div>
    </div>
  );
}
