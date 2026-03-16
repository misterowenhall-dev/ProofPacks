import type { SeedInput, SeededRandom } from "@/lib/mapgen/seed";

export type PlateId = string;
export type PlateType = "continental" | "oceanic";
export type PlateBoundaryType = "convergent" | "divergent" | "transform";
export type BiomeId = string | null;

export type WorldGenerationParams = {
  seed: SeedInput;
  width: number;
  height: number;
  plateCount: number;
  continentDensity: number;
  islandDensity: number;
  waterLevel?: number;
  continentScale?: number;
  edgeFalloffStrength?: number;
  continentalPlateRatio?: number;
  equatorPosition?: number;
  temperatureCurveStrength?: number;
  polarColdness?: number;
  hemisphericBias?: number;
};

export type TerrainCell = {
  x: number;
  y: number;
  elevation: number;
  temperature: number;
  moisture: number;
  biome: BiomeId;
  isLand: boolean;
  plateId?: PlateId | null;
  riverId?: string;
};

export type Plate = {
  id: PlateId;
  centerX: number;
  centerY: number;
  directionX: number;
  directionY: number;
  type: PlateType;
  strength?: number;
  influenceRadius?: number;
};

export type PlateBoundaryCell = {
  x: number;
  y: number;
  plateAId: PlateId;
  plateBId: PlateId;
  type: PlateBoundaryType;
  strength: number;
};

export type WorldTerrain = {
  width: number;
  height: number;
  cells: TerrainCell[][];
  plates: Plate[];
  temperatureMap?: number[][];
  continentMask?: number[][];
  plateBoundaryMap?: boolean[][];
  boundaryCells?: PlateBoundaryCell[];
  tectonicMountainInfluence?: number[][];
};

export type WorldGenerationContext = {
  params: WorldGenerationParams;
  normalizedSeed: number;
  random: SeededRandom;
};
