import type { WorldGenerationContext, WorldTerrain } from "@/lib/mapgen/types";

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function getLatitudeNormalized(y: number, height: number): number {
  if (height <= 1) {
    return 0.5;
  }

  return y / (height - 1);
}

function smoothstep(value: number): number {
  const clamped = clamp01(value);
  return clamped * clamped * (3 - 2 * clamped);
}

function computeLatitudeTemperature(
  latitude: number,
  equatorPosition: number,
  curveStrength: number,
  polarColdness: number,
  hemisphericBias: number,
): number {
  const equatorDistance = Math.min(
    1,
    Math.abs(latitude - equatorPosition) / Math.max(equatorPosition, 1 - equatorPosition),
  );
  const curvedDistance = Math.pow(
    smoothstep(equatorDistance),
    Math.max(0.65, curveStrength),
  );
  const polarCooling = curvedDistance * polarColdness;
  const hemisphereOffset = (latitude - 0.5) * hemisphericBias;

  return clamp01(1 - polarCooling - hemisphereOffset);
}

export function generateLatitudeTemperatureMap(
  terrain: WorldTerrain,
  params: WorldGenerationContext["params"],
): number[][] {
  // Latitude model:
  // - top edge = north pole
  // - bottom edge = south pole
  // - equator sits near the vertical midpoint by default
  const equatorPosition = clamp01(params.equatorPosition ?? 0.5);
  const curveStrength = Math.max(0.65, params.temperatureCurveStrength ?? 1.2);
  const polarColdness = clamp01(params.polarColdness ?? 0.92);
  const hemisphericBias = Math.max(-0.18, Math.min(0.18, params.hemisphericBias ?? 0));

  return Array.from({ length: terrain.height }, (_, y) => {
    const latitude = getLatitudeNormalized(y, terrain.height);
    const rowTemperature = computeLatitudeTemperature(
      latitude,
      equatorPosition,
      curveStrength,
      polarColdness,
      hemisphericBias,
    );

    return Array.from({ length: terrain.width }, () => rowTemperature);
  });
}

export function generateClimate(
  context: WorldGenerationContext,
  terrain: WorldTerrain,
): WorldTerrain {
  const temperatureMap = generateLatitudeTemperatureMap(terrain, context.params);

  return {
    ...terrain,
    temperatureMap,
    cells: terrain.cells.map((row, y) =>
      row.map((cell, x) => ({
        ...cell,
        temperature: temperatureMap[y]?.[x] ?? cell.temperature,
      })),
    ),
  };
}
