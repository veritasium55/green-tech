import {useMemo, useState} from 'react';
import {
  Bus,
  CarTaxiFront,
  Compass,
  Expand,
  FerrisWheel,
  Home,
  MapPin,
  Search,
  Sprout,
  Store,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import {
  AMUSEMENT_PARK_BOUNDS,
  BEACH_BOUNDS,
  BEACH_STATIONS,
  BUS_ROUTES,
  BUS_STOPS,
  BusRouteId,
  CITY_AVENUE_X,
  CITY_AVENUE_Z,
  CITY_BUILDINGS,
  CITY_PLAZAS,
  TAXI_STANDS,
  WATER_PARK_BOUNDS,
} from '../game/gameData';

export interface LiveBusMarker {
  id: string;
  routeId: BusRouteId;
  x: number;
  z: number;
  stopped: boolean;
}

export interface MapPinTarget {
  label: string;
  x: number;
  z: number;
}

interface MinimapProps {
  playerCoord: {x: number; z: number};
  playerYaw: number;
  interiorZoneLabel: string | null;
  liveBuses: LiveBusMarker[];
  gpsPin: MapPinTarget | null;
  onSetGpsPin: (pin: MapPinTarget | null) => void;
  fullMapOpen: boolean;
  onToggleFullMap: (open: boolean) => void;
  huertaHired: boolean;
}

const MAP_MIN_X = -212;
const MAP_MAX_X = 212;
const MAP_SPAN_X = MAP_MAX_X - MAP_MIN_X; // 424m
const MAP_MIN_Z = -212;
const MAP_MAX_Z = 250;
const MAP_SPAN_Z = MAP_MAX_Z - MAP_MIN_Z; // 462m covers up to South Bay

const sx = (x: number) => x - MAP_MIN_X;
const sz = (z: number) => z - MAP_MIN_Z;

function getBuildingMapColor(kind: string): string {
  if (kind === 'apt_entry') return '#38bdf8';
  if (kind === 'infirmary') return '#f43f5e';
  if (kind === 'mechanic' || kind === 'workshop') return '#fb923c';
  if (kind === 'bank' || kind === 'library') return '#818cf8';
  if (kind === 'market' || kind === 'agroshop') return '#22c55e';
  if (kind === 'fashion') return '#f472b6';
  return '#fbbf24';
}

function getRouteColor(routeId: BusRouteId): string {
  if (routeId === 'B1') return '#0284c7';
  if (routeId === 'B2') return '#10b981';
  if (routeId === 'B3') return '#f97316';
  return '#a855f7';
}

function cardinalShort(dx: number, dz: number): string {
  const angle = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const norm = (angle + 360) % 360;
  if (norm < 22.5 || norm >= 337.5) return 'N';
  if (norm < 67.5) return 'NE';
  if (norm < 112.5) return 'E';
  if (norm < 157.5) return 'SE';
  if (norm < 202.5) return 'S';
  if (norm < 247.5) return 'SO';
  if (norm < 292.5) return 'O';
  return 'NO';
}

export function Minimap({
  playerCoord,
  playerYaw,
  interiorZoneLabel,
  liveBuses,
  gpsPin,
  onSetGpsPin,
  fullMapOpen,
  onToggleFullMap,
  huertaHired,
}: MinimapProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'stores' | 'parks' | 'transit'>('all');

  const creekPath = useMemo(() => {
    const pts: string[] = [];
    for (let z = -204; z <= 148; z += 12) {
      const cx = 13.4 + Math.sin(z * 0.14) * 1.9;
      pts.push(
        `${pts.length === 0 ? 'M' : 'L'} ${sx(cx).toFixed(1)} ${sz(z).toFixed(1)}`
      );
    }
    return pts.join(' ');
  }, []);

  const allPois = useMemo(() => {
    const list: {
      id: string;
      name: string;
      subtitle: string;
      category: 'stores' | 'parks' | 'transit';
      x: number;
      z: number;
      color: string;
      parkIcon?: 'amusement' | 'water';
    }[] = [
      {
        id: 'poi-amusement-park',
        name: AMUSEMENT_PARK_BOUNDS.name,
        subtitle: 'Noroeste · 6 atracciones, 3 juegos de feria y taquilla',
        category: 'parks',
        x: AMUSEMENT_PARK_BOUNDS.gateX,
        z: AMUSEMENT_PARK_BOUNDS.gateZ,
        color: '#f43f5e',
        parkIcon: 'amusement',
      },
      {
        id: 'poi-water-park',
        name: WATER_PARK_BOUNDS.name,
        subtitle: 'Sureste · Piscina Olímpica, olas, buceo, toboganes y monorriel',
        category: 'parks',
        x: WATER_PARK_BOUNDS.gateX,
        z: WATER_PARK_BOUNDS.gateZ,
        color: '#06b6d4',
        parkIcon: 'water',
      },
      {
        id: 'poi-beach-main',
        name: BEACH_BOUNDS.name,
        subtitle: 'Costa Sur · Olas, buceo con peces, carpas VIP y submarino',
        category: 'parks',
        x: 0,
        z: 168,
        color: '#38bdf8',
        parkIcon: 'water',
      },
      ...BEACH_STATIONS.map((bs) => ({
        id: `poi-${bs.id}`,
        name: bs.name,
        subtitle: bs.subtitle,
        category: (bs.kind === 'beach_submarine' ? 'parks' : 'stores') as 'parks' | 'stores',
        x: bs.x,
        z: bs.z,
        color: bs.accentHex,
      })),
      {
        id: 'poi-huerta',
        name: 'Huerta Central & Dra. Camila Mendoza',
        subtitle: huertaHired ? 'Tu lugar de trabajo agrícola' : 'Habla con Camila para ser contratado(a)',
        category: 'parks',
        x: -2.0,
        z: -1.5,
        color: '#22c55e',
      },
      {
        id: 'poi-home',
        name: 'Tu Lote / Casa Residencial',
        subtitle: 'Avenida Central Este',
        category: 'stores',
        x: 37.5,
        z: 4.5,
        color: '#14b8a6',
      },
      ...CITY_PLAZAS.map((pl) => ({
        id: `poi-${pl.id}`,
        name: pl.name,
        subtitle: pl.sculptureTitle,
        category: 'parks' as const,
        x: pl.x,
        z: pl.z,
        color: '#34d399',
      })),
      ...CITY_BUILDINGS.map((b) => ({
        id: `poi-${b.id}`,
        name: b.name,
        subtitle: b.subtitle,
        category: 'stores' as const,
        x: b.x,
        z: b.z,
        color: getBuildingMapColor(b.kind),
      })),
      ...BUS_STOPS.map((bs) => ({
        id: `poi-${bs.id}`,
        name: bs.name,
        subtitle: `${bs.district} · Rutas ${bs.routeIds.join(', ')}`,
        category: 'transit' as const,
        x: bs.x,
        z: bs.z,
        color: '#38bdf8',
      })),
      ...TAXI_STANDS.map((ts) => ({
        id: `poi-${ts.id}`,
        name: `Paradero Taxi · ${ts.name}`,
        subtitle: 'Servicio de taxi amarillo',
        category: 'transit' as const,
        x: ts.x,
        z: ts.z,
        color: '#facc15',
      })),
    ];
    return list;
  }, [huertaHired]);

  const filteredPois = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPois.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q);
    });
  }, [allPois, categoryFilter, search]);

  // Radar viewBox centered on player (176m window clamped inside 424x462m world)
  const radarSpan = 176;
  const viewMinX = Math.max(0, Math.min(MAP_SPAN_X - radarSpan, sx(playerCoord.x) - radarSpan / 2));
  const viewMinY = Math.max(0, Math.min(MAP_SPAN_Z - radarSpan, sz(playerCoord.z) - radarSpan / 2));

  const headingDeg = (-playerYaw * 180) / Math.PI;
  const pxSvg = sx(playerCoord.x);
  const pzSvg = sz(playerCoord.z);

  const renderCitySvgContent = (showLabels: boolean) => (
    <>
      {/* Outer Valley Ground */}
      <rect x={0} y={0} width={MAP_SPAN_X} height={MAP_SPAN_Z} fill="#0c1524" />
      <rect
        x={sx(-154)}
        y={sz(-154)}
        width={308}
        height={308}
        rx={6}
        fill="#111c2e"
        stroke="#1e293b"
        strokeWidth={1}
      />

      {/* Giant South Beach & Ocean Bay: Playa Bahía Esmeralda */}
      <g>
        {/* Golden Sand Beach */}
        <rect
          x={sx(BEACH_BOUNDS.minX)}
          y={sz(BEACH_BOUNDS.boardwalkZ)}
          width={BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX}
          height={BEACH_BOUNDS.shoreZ - BEACH_BOUNDS.boardwalkZ}
          fill="#d9b26f"
          opacity={0.9}
        />
        {/* Boardwalk strip */}
        <rect
          x={sx(BEACH_BOUNDS.minX)}
          y={sz(BEACH_BOUNDS.boardwalkZ - 2)}
          width={BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX}
          height={5}
          fill="#78350f"
        />
        {/* Promenade connectors from South Ave (z=140) to Beach */}
        {[-58, 0, 58].map((cx) => (
          <line
            key={`prom-${cx}`}
            x1={sx(cx)}
            y1={sz(140)}
            x2={sx(cx)}
            y2={sz(BEACH_BOUNDS.boardwalkZ + 2)}
            stroke="#b45309"
            strokeWidth={5.2}
          />
        ))}
        {/* Caribbean Ocean Bay */}
        <rect
          x={sx(BEACH_BOUNDS.minX)}
          y={sz(BEACH_BOUNDS.shoreZ)}
          width={BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX}
          height={MAP_MAX_Z - BEACH_BOUNDS.shoreZ}
          fill="#0369a1"
        />
        {/* Deep water gradient band */}
        <rect
          x={sx(BEACH_BOUNDS.minX)}
          y={sz(206)}
          width={BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX}
          height={MAP_MAX_Z - 206}
          fill="#0c4a6e"
          opacity={0.78}
        />
        {/* Timber Pier & Submarine Dock */}
        <rect
          x={sx(-2.6)}
          y={sz(153)}
          width={5.2}
          height={34}
          rx={1}
          fill="#92400e"
          stroke="#fde68a"
          strokeWidth={0.5}
        />
        {/* Yellow Mini-Submarine Icon */}
        <ellipse
          cx={sx(0)}
          cy={sz(189)}
          rx={4.5}
          ry={2.6}
          fill="#facc15"
          stroke="#0f172a"
          strokeWidth={0.8}
        />
        {BEACH_STATIONS.map((bs) => (
          <circle
            key={bs.id}
            cx={sx(bs.x)}
            cy={sz(bs.z)}
            r={3.2}
            fill={bs.accentHex}
            stroke="#ffffff"
            strokeWidth={0.8}
          />
        ))}
        <text
          x={sx(-72)}
          y={sz(167)}
          textAnchor="middle"
          fontSize={showLabels ? 5.6 : 4.8}
          fill="#451a03"
          fontWeight={800}
        >
          PLAYA BAHÍA ESMERALDA
        </text>
        {showLabels && (
          <text
            x={sx(72)}
            y={sz(202)}
            textAnchor="middle"
            fontSize={4.8}
            fill="#bae6fd"
            fontWeight={700}
          >
            BUCEO · PECES · MINI-SUBMARINO
          </text>
        )}
      </g>

      {/* Giant NW Theme Park: Mundo Aventura */}
      <g>
        <rect
          x={sx(AMUSEMENT_PARK_BOUNDS.centerX - AMUSEMENT_PARK_BOUNDS.width / 2)}
          y={sz(AMUSEMENT_PARK_BOUNDS.centerZ - AMUSEMENT_PARK_BOUNDS.depth / 2)}
          width={AMUSEMENT_PARK_BOUNDS.width}
          height={AMUSEMENT_PARK_BOUNDS.depth}
          rx={3}
          fill="#4c0519"
          stroke="#fb7185"
          strokeWidth={1.3}
        />
        <line
          x1={sx(AMUSEMENT_PARK_BOUNDS.gateX)}
          y1={sz(AMUSEMENT_PARK_BOUNDS.gateZ)}
          x2={sx(-142)}
          y2={sz(-140)}
          stroke="#fb7185"
          strokeWidth={3.2}
          opacity={0.7}
        />
        <text
          x={sx(AMUSEMENT_PARK_BOUNDS.centerX)}
          y={sz(AMUSEMENT_PARK_BOUNDS.centerZ - 3)}
          textAnchor="middle"
          fontSize={showLabels ? 5.6 : 4.8}
          fill="#fecdd3"
          fontWeight={800}
        >
          MUNDO AVENTURA
        </text>
        {showLabels && (
          <text
            x={sx(AMUSEMENT_PARK_BOUNDS.centerX)}
            y={sz(AMUSEMENT_PARK_BOUNDS.centerZ + 4.5)}
            textAnchor="middle"
            fontSize={4.0}
            fill="#fda4af"
            fontWeight={600}
          >
            Atracciones y Feria (NO)
          </text>
        )}
      </g>

      {/* Giant SE Water Park: Olas del Sol */}
      <g>
        <rect
          x={sx(WATER_PARK_BOUNDS.centerX - WATER_PARK_BOUNDS.width / 2)}
          y={sz(WATER_PARK_BOUNDS.centerZ - WATER_PARK_BOUNDS.depth / 2)}
          width={WATER_PARK_BOUNDS.width}
          height={WATER_PARK_BOUNDS.depth}
          rx={3}
          fill="#083344"
          stroke="#22d3ee"
          strokeWidth={1.3}
        />
        <line
          x1={sx(WATER_PARK_BOUNDS.gateX)}
          y1={sz(WATER_PARK_BOUNDS.gateZ)}
          x2={sx(142)}
          y2={sz(140)}
          stroke="#22d3ee"
          strokeWidth={3.2}
          opacity={0.7}
        />
        <text
          x={sx(WATER_PARK_BOUNDS.centerX)}
          y={sz(WATER_PARK_BOUNDS.centerZ - 3)}
          textAnchor="middle"
          fontSize={showLabels ? 5.6 : 4.8}
          fill="#a5f3fc"
          fontWeight={800}
        >
          OLAS DEL SOL
        </text>
        {showLabels && (
          <text
            x={sx(WATER_PARK_BOUNDS.centerX)}
            y={sz(WATER_PARK_BOUNDS.centerZ + 4.5)}
            textAnchor="middle"
            fontSize={4.0}
            fill="#67e8f9"
            fontWeight={600}
          >
            Olímpica, Toboganes y Buceo (SE)
          </text>
        )}
      </g>

      {/* Central Garden Park */}
      <rect
        x={sx(-15.5)}
        y={sz(-14.5)}
        width={31}
        height={29}
        rx={2}
        fill="#14532d"
        stroke="#4ade80"
        strokeWidth={1.0}
      />

      {/* Signature Plazas (only 2 clean landmarks) */}
      {CITY_PLAZAS.map((pl) => (
        <g key={pl.id}>
          <rect
            x={sx(pl.x - pl.width / 2)}
            y={sz(pl.z - pl.depth / 2)}
            width={pl.width}
            height={pl.depth}
            rx={2}
            fill="#064e3b"
            stroke="#34d399"
            strokeWidth={0.9}
          />
          {showLabels && (
            <text
              x={sx(pl.x)}
              y={sz(pl.z + 1.5)}
              textAnchor="middle"
              fontSize={4.4}
              fill="#a7f3d0"
              fontWeight={700}
            >
              {pl.name.split(' ').slice(0, 3).join(' ')}
            </text>
          )}
        </g>
      ))}

      {/* Creek */}
      <path d={creekPath} fill="none" stroke="#0284c7" strokeWidth={3.4} opacity={0.78} />

      {/* Avenue Road Grid */}
      {CITY_AVENUE_X.map((ax) => (
        <line
          key={`ax-${ax}`}
          x1={sx(ax)}
          y1={sz(-154)}
          x2={sx(ax)}
          y2={sz(146)}
          stroke="#334155"
          strokeWidth={5.2}
        />
      ))}
      {CITY_AVENUE_Z.map((az) => (
        <line
          key={`az-${az}`}
          x1={sx(-154)}
          y1={sz(az)}
          x2={sx(154)}
          y2={sz(az)}
          stroke="#334155"
          strokeWidth={5.2}
        />
      ))}

      {/* Public Transport Bus Routes (B1..B4) */}
      {BUS_ROUTES.map((route) => {
        const pts = route.waypoints
          .map(([wx, wz]) => `${sx(wx)},${sz(wz)}`)
          .join(' ');
        return (
          <polygon
            key={route.id}
            points={pts}
            fill="none"
            stroke={route.colorHex}
            strokeWidth={showLabels ? 2.4 : 2.1}
            strokeDasharray="5 3"
            opacity={0.95}
          />
        );
      })}

      {/* Buildings / Stores / Residences */}
      {CITY_BUILDINGS.map((b) => {
        const bx = sx(b.x);
        const bz = sz(b.z);
        const fill = getBuildingMapColor(b.kind);
        return (
          <g key={b.id}>
            <rect
              x={bx - b.width / 2}
              y={bz - b.depth / 2}
              width={b.width}
              height={b.depth}
              rx={1}
              fill={fill}
              opacity={0.92}
              stroke="#0f172a"
              strokeWidth={0.6}
            />
            {showLabels && (
              <text
                x={bx}
                y={bz - b.depth / 2 - 1.5}
                textAnchor="middle"
                fontSize={3.9}
                fill="#f8fafc"
                fontWeight={600}
              >
                {b.name.split(' ').slice(0, 2).join(' ')}
              </text>
            )}
          </g>
        );
      })}

      {/* Player House Lot */}
      <rect
        x={sx(37.5 - 3.2)}
        y={sz(4.5 - 3.2)}
        width={6.4}
        height={6.4}
        rx={1}
        fill="#14b8a6"
        stroke="#ffffff"
        strokeWidth={0.8}
      />

      {/* Taxi Stands */}
      {TAXI_STANDS.map((ts) => (
        <circle
          key={ts.id}
          cx={sx(ts.x)}
          cy={sz(ts.z)}
          r={showLabels ? 2.8 : 2.4}
          fill="#facc15"
          stroke="#0f172a"
          strokeWidth={0.8}
        />
      ))}

      {/* Bus Stops */}
      {BUS_STOPS.map((bs) => {
        const primaryRoute = bs.routeIds.includes('B4') ? 'B4' : bs.routeIds[0];
        const routeColor = getRouteColor(primaryRoute);
        return (
          <g key={bs.id}>
            <rect
              x={sx(bs.x) - 2.6}
              y={sz(bs.z) - 2.6}
              width={5.2}
              height={5.2}
              rx={1}
              fill={routeColor}
              stroke="#ffffff"
              strokeWidth={0.85}
            />
            {showLabels && (
              <text
                x={sx(bs.x)}
                y={sz(bs.z) + 7.2}
                textAnchor="middle"
                fontSize={3.8}
                fill="#e2e8f0"
                fontWeight={700}
              >
                {bs.routeIds.join('/')}
              </text>
            )}
          </g>
        );
      })}

      {/* Live Moving City Buses */}
      {liveBuses.map((bus) => {
        const bColor = getRouteColor(bus.routeId);
        return (
          <g key={bus.id} transform={`translate(${sx(bus.x)}, ${sz(bus.z)})`}>
            <circle r={3.8} fill={bColor} stroke="#ffffff" strokeWidth={1.0} />
            {showLabels && (
              <text y={1.4} textAnchor="middle" fontSize={3.5} fill="#ffffff" fontWeight={900}>
                {bus.routeId}
              </text>
            )}
          </g>
        );
      })}

      {/* GPS Direct Guidance Line & Marker */}
      {gpsPin && (
        <g>
          <line
            x1={pxSvg}
            y1={pzSvg}
            x2={sx(gpsPin.x)}
            y2={sz(gpsPin.z)}
            stroke="#fb7185"
            strokeWidth={1.6}
            strokeDasharray="3 3"
            opacity={0.85}
          />
          <g transform={`translate(${sx(gpsPin.x)}, ${sz(gpsPin.z)})`}>
            <circle r={6.5} fill="none" stroke="#f43f5e" strokeWidth={1.6} strokeDasharray="2.5 1.5" />
            <circle r={3.0} fill="#f43f5e" stroke="#ffffff" strokeWidth={0.9} />
          </g>
        </g>
      )}

      {/* Huerta Label */}
      {showLabels && (
        <text x={sx(0)} y={sz(1.5)} textAnchor="middle" fontSize={5.0} fill="#dcfce7" fontWeight={800}>
          HUERTA CENTRAL
        </text>
      )}

      {/* Player Position & Heading Cone */}
      {!interiorZoneLabel && (
        <g transform={`translate(${pxSvg}, ${pzSvg}) rotate(${headingDeg})`}>
          <polygon points="0,-12 6.5,2 0,0 -6.5,2" fill="rgba(250, 204, 21, 0.38)" />
          <polygon
            points="0,-6.5 4.2,4.2 0,2 -4.2,4.2"
            fill="#facc15"
            stroke="#0f172a"
            strokeWidth={1.0}
          />
        </g>
      )}
    </>
  );

  const gpsDistance = gpsPin
    ? Math.round(Math.hypot(gpsPin.x - playerCoord.x, gpsPin.z - playerCoord.z))
    : null;
  const gpsDir = gpsPin
    ? cardinalShort(gpsPin.x - playerCoord.x, gpsPin.z - playerCoord.z)
    : null;

  return (
    <>
      {/* Corner Minimap Overlay inside FirstPersonGame */}
      <div className="fixed bottom-44 right-4 max-md:bottom-24 max-md:right-3 z-20 pointer-events-auto select-none">
        <div className="bg-slate-950/95 border border-slate-700 rounded-lg p-2 shadow-2xl w-48">
          <div className="flex items-center justify-between gap-1 mb-1.5">
            <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-teal-300 tabular-nums">
              <Compass className="w-3 h-3 text-amber-300" />
              <span>
                MAPA · {Math.round(playerCoord.x)},{Math.round(playerCoord.z)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onToggleFullMap(true)}
              title="Abrir Mapa Completo [M]"
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-teal-700 text-[10px] font-mono text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <Expand className="w-2.5 h-2.5" />
              <span>[M]</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleFullMap(true)}
            aria-label="Ampliar mapa de la ciudad"
            className="relative block w-full aspect-square rounded overflow-hidden border border-slate-700 cursor-pointer group"
          >
            <svg
              viewBox={`${viewMinX} ${viewMinY} ${radarSpan} ${radarSpan}`}
              className="w-full h-full block"
            >
              {renderCitySvgContent(false)}
            </svg>
            <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-white bg-slate-950/85 px-1 rounded">
              N
            </span>
            {interiorZoneLabel && (
              <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center p-2 text-center text-[10px] text-teal-200 font-medium">
                En interior · Sal con [F] para ubicarte en la calle
              </div>
            )}
          </button>

          <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 bg-rose-500 inline-block" /> Feria
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 bg-cyan-400 inline-block" /> Agua
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 bg-amber-300 inline-block" /> Playa
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 bg-pink-400 inline-block" /> Ropa
            </span>
          </div>

          {gpsPin && gpsDistance !== null && (
            <div className="mt-1 pt-1 border-t border-slate-800 flex items-center justify-between gap-1 text-[10px] text-rose-300 font-mono tabular-nums">
              <span className="truncate">
                {gpsDistance}m {gpsDir} · {gpsPin.label}
              </span>
              <button
                type="button"
                onClick={() => onSetGpsPin(null)}
                className="text-slate-400 hover:text-white cursor-pointer shrink-0"
                title="Quitar marcador"
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Full Interactive City Map Modal ([M]) */}
      {fullMapOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mapa Completo de la Súper-Ciudad y Rutas de Transporte"
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-5xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-white">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-400" />
                  Mapa Súper-Ciudad · Huerta, Parques Gigantes y Rutas Bus/Taxi
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                  Tu posición: X={Math.round(playerCoord.x)}, Z={Math.round(playerCoord.z)} · Haz
                  clic en cualquier sitio de la derecha para trazar línea guía en el mapa
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleFullMap(false)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                aria-label="Cerrar mapa"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3">
              {/* Interactive Full City Vector Map */}
              <div className="lg:col-span-2 p-4 bg-slate-950 flex flex-col items-center justify-center overflow-auto">
                <div className="w-full max-w-[540px] aspect-[424/462] rounded-xl overflow-hidden border border-slate-700 shadow-inner">
                  <svg viewBox={`0 0 ${MAP_SPAN_X} ${MAP_SPAN_Z}`} className="w-full h-full block">
                    {renderCitySvgContent(true)}
                  </svg>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-sky-500 inline-block" /> Bus B1
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> Bus B2
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-orange-500 inline-block" /> Bus B3
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-purple-500 inline-block" /> Bus B4 (Parques/Playa)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-rose-500 inline-block" /> Mundo Aventura (NO)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-cyan-400 inline-block" /> Olas del Sol (SE)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-amber-300 inline-block" /> Playa Sur
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-pink-400 inline-block" /> Boutique Ropa
                  </span>
                </div>
              </div>

              {/* Searchable Points of Interest Directory */}
              <div className="border-t lg:border-t-0 lg:border-l border-slate-800 p-4 flex flex-col gap-3 overflow-y-auto bg-slate-900">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar parque acuático, feria, tienda, bus..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div className="grid grid-cols-4 gap-1 text-[11px]">
                  {(
                    [
                      {id: 'all', label: 'Todo'},
                      {id: 'parks', label: 'Parques'},
                      {id: 'stores', label: 'Tiendas'},
                      {id: 'transit', label: 'Bus/Taxi'},
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategoryFilter(tab.id)}
                      className={`py-1.5 rounded font-semibold cursor-pointer border ${
                        categoryFilter === tab.id
                          ? 'bg-teal-700 border-teal-500 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-96">
                  {filteredPois.map((poi) => {
                    const dist = Math.round(
                      Math.hypot(poi.x - playerCoord.x, poi.z - playerCoord.z)
                    );
                    const isPinned = gpsPin?.label === poi.name;
                    return (
                      <button
                        key={poi.id}
                        type="button"
                        onClick={() =>
                          onSetGpsPin(
                            isPinned ? null : {label: poi.name, x: poi.x, z: poi.z}
                          )
                        }
                        className={`w-full text-left p-2.5 rounded-lg border transition cursor-pointer ${
                          isPinned
                            ? 'bg-rose-950/75 border-rose-500 text-white'
                            : 'bg-slate-950/75 border-slate-800 hover:border-slate-600 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs flex items-center gap-1.5 truncate">
                            {poi.parkIcon === 'amusement' ? (
                              <FerrisWheel className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            ) : poi.parkIcon === 'water' ? (
                              <Waves className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            ) : poi.category === 'parks' ? (
                              poi.id === 'poi-huerta' ? (
                                <Sprout className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <Trees className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              )
                            ) : poi.category === 'transit' ? (
                              poi.id.includes('BUS') ? (
                                <Bus className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                              ) : (
                                <CarTaxiFront className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              )
                            ) : poi.id === 'poi-home' ? (
                              <Home className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                            ) : (
                              <Store className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            )}
                            <span className="truncate">{poi.name}</span>
                          </span>
                          <span className="text-[10px] font-mono text-teal-300 shrink-0 tabular-nums">
                            {dist}m {cardinalShort(poi.x - playerCoord.x, poi.z - playerCoord.z)}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5 flex items-center justify-between gap-2">
                          <span className="truncate">{poi.subtitle}</span>
                          <span className="inline-flex items-center gap-0.5 text-rose-300 shrink-0">
                            <MapPin className="w-2.5 h-2.5" />
                            {isPinned ? 'Marcado' : 'Guiar'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Pulsa <strong className="text-white">[M]</strong> o{' '}
                <strong className="text-white">[Esc]</strong> para volver al recorrido.
              </span>
              <button
                type="button"
                onClick={() => onToggleFullMap(false)}
                className="px-4 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-semibold cursor-pointer"
              >
                Volver al juego
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
