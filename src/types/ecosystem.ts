export type EcosystemStatus = 'viable' | 'alerta' | 'quebradizo';

export type InterventionType =
  | 'corredor_ripario'
  | 'especies_nodriza'
  | 'veda_hidrica'
  | 'rescate_refugio';

export interface SectorNode {
  id: string;
  name: string;
  zone: string;
  elevationM: number;
  x: number;
  y: number;
  resilience: number; // 0 - 100
  moisture: number; // 0 - 100
  soilCohesion: number; // 0 - 100
  trophicConnectivity: number; // 0 - 100
  status: EcosystemStatus;
  activeInterventions: InterventionType[];
  vulnerability: number; // 0.5 - 1.6 multiplier
}

export interface WatershedLink {
  from: string;
  to: string;
  type: 'fluvial' | 'corredor';
}

export interface SimulationParams {
  thermalAnomalyC: number; // +1.0 to +4.5 °C
  waterDeficitPct: number; // 10 to 85 %
  fragmentationPct: number; // 15 to 90 %
}

export interface HourlySnapshot {
  hour: number; // 6 to 22
  label: string; // e.g. "06:00"
  viable: number;
  alerta: number;
  quebradizo: number;
  meanResilience: number;
  baselineQuebradizo: number;
  baselineViable: number;
}

export interface LogEntry {
  id: string;
  hourLabel: string;
  category: 'alerta' | 'intervencion' | 'observacion';
  sectorId?: string;
  title: string;
  detail: string;
}

export interface InterventionDef {
  id: InterventionType;
  label: string;
  cost: number;
  summary: string;
  targetHint: string;
  resilienceBoost: number;
  moistureBoost: number;
  cohesionBoost: number;
  connectivityBoost: number;
}

export interface BiomeSpecimen {
  status: EcosystemStatus;
  title: string;
  subtitle: string;
  meta: string;
  imageSrc: string;
  imageAlt: string;
  summary: string;
  metrics: {
    moisture: string;
    cohesion: string;
    richness: string;
    recoveryWindow: string;
  };
  radarValues: {
    humedad: number;
    cohesion: number;
    biodiversidad: number;
    conectividad: number;
    amortiguamiento: number;
  };
}
