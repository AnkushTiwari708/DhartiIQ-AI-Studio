export type PageId =
  | 'overview'
  | 'soil'
  | 'crop'
  | 'weather'
  | 'ai-insights'
  | 'datasets'
  | 'mlops'
  | 'about';

export type AgroZone =
  | 'Malwa Plateau'
  | 'Vindhya Plateau'
  | 'Central Narmada Valley'
  | 'Kymore Plateau & Satpura Hills'
  | 'Satpura Plateau'
  | 'Gird Region'
  | 'Nimar Plains'
  | 'Chhattisgarh Plains (Balaghat)';

export interface MPDistrict {
  id: string;
  name: string;
  division: string;
  agroZone: AgroZone;
  subRegion: 'West MP' | 'Central MP' | 'East MP' | 'North MP';
  dominantSoil: string;
  avgRainfallMm: number;
  primaryKharif: string[];
  primaryRabi: string[];
  demoBaselineSoil: SoilInput;
  /** Normalized SVG coordinates on MP schematic map (0-600 x 0-420) */
  mapX: number;
  mapY: number;
  sampleCoverageRecords: number;
}

export interface SoilInput {
  districtId: string;
  ph: number;
  organicCarbon: number; // %
  nitrogen: number; // kg/ha
  phosphorus: number; // kg/ha
  potassium: number; // kg/ha
}

export type NutrientRating = 'Low' | 'Medium' | 'High' | 'Optimal' | 'Acidic' | 'Alkaline';

export interface SoilParameterEvaluation {
  key: 'ph' | 'organicCarbon' | 'nitrogen' | 'phosphorus' | 'potassium';
  label: string;
  value: number;
  unit: string;
  optimalRange: string;
  rating: NutrientRating;
  percentOfOptimal: number;
  note: string;
}

export type CropCategory = 'Oilseeds' | 'Cereals' | 'Pulses' | 'Commercial';
export type CropSeason = 'Kharif' | 'Rabi' | 'Zaid';

export interface CropProfile {
  id: string;
  name: string;
  localName: string;
  category: CropCategory;
  season: CropSeason;
  durationDays: string;
  sowingWindow: string;
  waterReqMm: number;
  optimalPh: [number, number];
  optimalN: [number, number];
  optimalP: [number, number];
  optimalK: [number, number];
  preferredZones: AgroZone[];
  criticalStage: string;
  summary: string;
}

export interface DistrictCropRecord {
  id: string;
  districtId: string;
  districtName: string;
  agroZone: AgroZone;
  cropId: string;
  cropName: string;
  category: CropCategory;
  season: CropSeason;
  areaThousandHa: number;
  productionThousandTonnes: number;
  yieldKgPerHa: number;
  waterReqMm: number;
  soilSuitabilityNote: string;
}

export interface MonthlyRainfallPoint {
  month: string;
  demoRainfallMm: number;
  historicalNormalMm: number;
  tempMinC: number;
  tempMaxC: number;
}

export interface DatasetEntry {
  id: string;
  name: string;
  category: 'Soil' | 'Crop' | 'Weather' | 'Geospatial';
  source: string;
  geography: string;
  timePeriod: string;
  recordsCount: number;
  classification: 'Reference Catalog' | 'Sample Demo Dataset';
  status: 'Cataloged' | 'Demo Active' | 'Pending API';
  qualityStatus: 'Schema Verified' | 'Demo Cleaned' | 'Synthetic Sample';
  description: string;
  columns: string[];
  sampleRows: Record<string, string | number>[];
}

export interface PipelineStage {
  id: string;
  order: number;
  name: string;
  status: 'Completed (Demo)' | 'Ready (Demo)' | 'Attention (Demo)';
  durationSec: number;
  summary: string;
  checks: { label: string; outcome: 'Pass' | 'Warn' }[];
}

export interface ExperimentRun {
  runId: string;
  modelName: string;
  algorithm: string;
  targetTask: string;
  version: string;
  datasetSnapshot: string;
  r2OrAccuracy: number;
  metricLabel: string;
  maeOrF1: number;
  secondaryMetricLabel: string;
  stage: 'Staging (Demo)' | 'Archived (Demo)' | 'Baseline (Demo)';
  timestamp: string;
}

export interface PipelineExecutionLog {
  id: string;
  pipelineName: string;
  trigger: string;
  startedAt: string;
  duration: string;
  status: 'Completed' | 'Warning' | 'Failed';
  recordsProcessed: number;
  notes: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  category: 'Data' | 'Weather' | 'MLOps';
  timeLabel: string;
  unread: boolean;
  targetPage: PageId;
}
