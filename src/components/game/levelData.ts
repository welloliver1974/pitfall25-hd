export interface PlatformBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'grass' | 'stone' | 'cave-floor' | 'cave-wall';
  crumbling?: boolean;
}

export interface LadderZone {
  id: string;
  x: number;
  yBottom: number;
  yTop: number;
}

export interface HazardGap {
  id: string;
  x: number;
  width: number;
  y: number;
  hasWater: boolean;
}

export interface VineConfig {
  id: string;
  anchor: [number, number, number];
  length: number;
  phaseOffset: number;
}

export interface CrocConfig {
  id: string;
  x: number;
  y: number;
  phaseOffset: number;
}

export interface LogConfig {
  id: string;
  startX: number;
  endX: number;
  y: number;
  speed: number;
  offset: number;
}

export interface TarPitConfig {
  id: string;
  x: number;
  y: number;
  baseWidth: number;
}

export interface ScorpionConfig {
  id: string;
  minX: number;
  maxX: number;
  y: number;
  speed: number;
}

export interface BatConfig {
  id: string;
  minX: number;
  maxX: number;
  baseY: number;
  speed: number;
}

export interface StaticTrapConfig {
  id: string;
  x: number;
  y: number;
  kind: 'snake' | 'fire';
}

export interface DartTrapConfig {
  id: string;
  x: number;
  y: number;
  period: number;
  phase: number;
}

export interface BoulderChaseConfig {
  triggerX: number;
  startX: number;
  endX: number;
  speed: number;
}

export interface CaveSegmentConfig {
  id: string;
  startX: number;
  endX: number;
}

export interface LevelTreasureDef {
  id: string;
  name: string;
  type: 'money' | 'silver' | 'gold' | 'diamond';
  points: number;
  position: [number, number, number];
}

export interface LevelHealDef {
  id: string;
  name: string;
  position: [number, number, number];
}

export type PowerUpType = 'shield' | 'speed' | 'magnet' | 'doublejump';

export interface PowerUpConfig {
  id: string;
  type: PowerUpType;
  position: [number, number, number];
}

export interface StaticLogConfig {
  id: string;
  x: number;
  y: number;
}

export interface QuicksandConfig {
  id: string;
  x: number;
  y: number;
  maxWidth: number;
  period: number;
  phase: number;
}

export interface SecretWallConfig {
  id: string;
  x: number;
  y: number;
  bonus: number;
}

export interface BalloonConfig {
  id: string;
  x: number;
  startY: number;
  peakY: number;
  bonusY: number;
  bonusPoints: number;
}

export interface BossConfig {
  id: string;
  name: string;
  kind: 'croc-king' | 'serpent' | 'totem';
  arenaMinX: number;
  arenaMaxX: number;
  y: number;
  maxHp: number;
  speed: number;
}

export interface BiomePalette {
  surfaceAmbient: string;
  surfaceFog: string;
  surfaceBg: string;
  caveAmbient: string;
  caveFog: string;
  caveBg: string;
  waterColor: string;
  waterEmissive: string;
  dirLightColor: string;
  surfaceAmbientInt: number;
  dirLightInt: number;
  fogDensity: number;
}

export interface LevelDefinition {
  id: number;
  name: string;
  subtitle: string;
  totalSections: number;
  worldMaxX: number;
  timeLimit: number;
  biome: BiomePalette;
  rainEnabled: boolean;
  lightningEnabled: boolean;
  speedMultiplier: number;
  requiredTreasures: number;
  portalX: number | null;
  idolPosition: [number, number, number] | null;
  boulderChase: BoulderChaseConfig | null;
  platforms: PlatformBox[];
  caveSegments: CaveSegmentConfig[];
  ladders: LadderZone[];
  hazardGaps: HazardGap[];
  vines: VineConfig[];
  crocs: CrocConfig[];
  rollingLogs: LogConfig[];
  staticLogs?: StaticLogConfig[];
  tarPits: TarPitConfig[];
  quicksands?: QuicksandConfig[];
  secretWalls?: SecretWallConfig[];
  balloons?: BalloonConfig[];
  scorpions: ScorpionConfig[];
  bats: BatConfig[];
  staticTraps: StaticTrapConfig[];
  dartTraps: DartTrapConfig[];
  safeCheckpoints: number[];
  treasures: LevelTreasureDef[];
  healItems: LevelHealDef[];
  powerUps: PowerUpConfig[];
  boss: BossConfig | null;
}

export const WORLD_MIN_X = -2.0;
export const SECTION_WIDTH = 22;

function grassSpan(id: string, x1: number, x2: number): PlatformBox {
  return {
    id,
    x: (x1 + x2) / 2,
    y: -1.5,
    w: x2 - x1,
    h: 3.0,
    type: 'grass',
  };
}

function composeSurfaceGrass(
  worldMaxX: number,
  ladders: LadderZone[],
  gaps: HazardGap[],
  prefix: string
): PlatformBox[] {
  const cuts: [number, number][] = [
    ...ladders.map((l): [number, number] => [l.x - 1.1, l.x + 1.1]),
    ...gaps.map((g): [number, number] => [g.x - g.width / 2, g.x + g.width / 2]),
  ].sort((a, b) => a[0] - b[0]);

  const spans: PlatformBox[] = [];
  let cursor = -3.0;
  let idx = 0;

  for (const [cutStart, cutEnd] of cuts) {
    if (cutStart - cursor > 0.25) {
      spans.push(grassSpan(`${prefix}-g-${idx++}`, cursor, cutStart));
    }
    cursor = Math.max(cursor, cutEnd);
  }

  if (worldMaxX + 3.0 - cursor > 0.25) {
    spans.push(grassSpan(`${prefix}-g-${idx}`, cursor, worldMaxX + 3.0));
  }
  return spans;
}

function buildCaveWallsAndFloors(segments: CaveSegmentConfig[], prefix: string): PlatformBox[] {
  const out: PlatformBox[] = [];
  segments.forEach((seg, idx) => {
    const w = seg.endX - seg.startX;
    const cx = (seg.startX + seg.endX) / 2;
    out.push({ id: `${prefix}-cf-${idx}`, x: cx, y: -5.1, w, h: 2.0, type: 'cave-floor' });
    out.push({ id: `${prefix}-cwl-${idx}`, x: seg.startX + 0.5, y: -2.35, w: 1.2, h: 3.6, type: 'cave-wall' });
    out.push({ id: `${prefix}-cwr-${idx}`, x: seg.endX - 0.5, y: -2.35, w: 1.4, h: 3.6, type: 'cave-wall' });
  });
  return out;
}

// === FASE 1: SELVA ESMERALDA (14 TELAS) ===
const LEVEL_1_CAVES: CaveSegmentConfig[] = [
  { id: 'l1-c1', startX: 8, endX: 108 },
  { id: 'l1-c2', startX: 134, endX: 218 },
  { id: 'l1-c3', startX: 262, endX: 306 },
];
const LEVEL_1_LADDERS: LadderZone[] = [
  { id: 'l1-lad-1', x: 16, yBottom: -4.1, yTop: 0.15 },
  { id: 'l1-lad-2', x: 96, yBottom: -4.1, yTop: 0.15 },
  { id: 'l1-lad-3', x: 142, yBottom: -4.1, yTop: 0.15 },
  { id: 'l1-lad-4', x: 204, yBottom: -4.1, yTop: 0.15 },
  { id: 'l1-lad-5', x: 270, yBottom: -4.1, yTop: 0.15 },
  { id: 'l1-lad-6', x: 301, yBottom: -4.1, yTop: 0.15 },
];
const LEVEL_1_GAPS: HazardGap[] = [
  { id: 'l1-lake-1', x: 55, width: 11, y: -0.78, hasWater: true },
  { id: 'l1-chasm-1', x: 121, width: 11, y: -0.78, hasWater: false },
  { id: 'l1-lake-2', x: 165, width: 11, y: -0.78, hasWater: true },
  { id: 'l1-chasm-2', x: 231, width: 11, y: -0.78, hasWater: false },
  { id: 'l1-lake-3', x: 280, width: 11, y: -0.78, hasWater: true },
];

const LEVEL_1: LevelDefinition = {
  id: 1,
  name: 'Selva Esmeralda',
  subtitle: '14 telas · Introdução clássica',
  totalSections: 14,
  worldMaxX: 307,
  timeLimit: 1200,
  biome: {
    surfaceAmbient: '#b8e0c6',
    surfaceFog: '#0d261b',
    surfaceBg: '#081710',
    caveAmbient: '#3c587a',
    caveFog: '#090d16',
    caveBg: '#070a10',
    waterColor: '#0d3d36',
    waterEmissive: '#07221e',
    dirLightColor: '#fff1c2',
    surfaceAmbientInt: 0.88,
    dirLightInt: 1.8,
    fogDensity: 0.012,
  },
  rainEnabled: false,
  lightningEnabled: false,
  speedMultiplier: 1.0,
  requiredTreasures: 6,
  portalX: 304.5,
  idolPosition: [176, -3.25, 0.25],
  boulderChase: null,
  caveSegments: LEVEL_1_CAVES,
  ladders: LEVEL_1_LADDERS,
  hazardGaps: LEVEL_1_GAPS,
  platforms: [
    ...composeSurfaceGrass(307, LEVEL_1_LADDERS, LEVEL_1_GAPS, 'l1'),
    { id: 'l1-stone-1', x: 83, y: 1.65, w: 4.6, h: 0.45, type: 'stone' },
    { id: 'l1-stone-2', x: 155.5, y: 1.65, w: 4.6, h: 0.45, type: 'stone' },
    { id: 'l1-stone-3', x: 245.5, y: 1.65, w: 4.6, h: 0.45, type: 'stone' },
    ...buildCaveWallsAndFloors(LEVEL_1_CAVES, 'l1'),
  ],
  vines: [
    { id: 'l1-v1', anchor: [55, 7.2, 0.1], length: 5.8, phaseOffset: 0.0 },
    { id: 'l1-v2', anchor: [76, 7.1, 0.1], length: 5.6, phaseOffset: 1.1 },
    { id: 'l1-v3', anchor: [118.6, 7.2, 0.1], length: 5.8, phaseOffset: 0.3 },
    { id: 'l1-v4', anchor: [123.4, 7.2, 0.1], length: 5.8, phaseOffset: 2.5 },
    { id: 'l1-v5', anchor: [231, 7.2, 0.1], length: 5.8, phaseOffset: 0.8 },
    { id: 'l1-v6', anchor: [252, 7.1, 0.1], length: 5.6, phaseOffset: 1.9 },
  ],
  crocs: [
    { id: 'l1-cr1', x: 51.6, y: -0.38, phaseOffset: 0.0 },
    { id: 'l1-cr2', x: 55.0, y: -0.38, phaseOffset: 1.4 },
    { id: 'l1-cr3', x: 58.4, y: -0.38, phaseOffset: 2.8 },
    { id: 'l1-cr4', x: 161.6, y: -0.38, phaseOffset: 0.6 },
    { id: 'l1-cr5', x: 165.0, y: -0.38, phaseOffset: 2.0 },
    { id: 'l1-cr6', x: 168.4, y: -0.38, phaseOffset: 3.4 },
    { id: 'l1-cr7', x: 276.6, y: -0.38, phaseOffset: 0.2 },
    { id: 'l1-cr8', x: 280.0, y: -0.38, phaseOffset: 1.7 },
    { id: 'l1-cr9', x: 283.4, y: -0.38, phaseOffset: 3.1 },
  ],
  rollingLogs: [
    { id: 'l1-log1', startX: 41, endX: 20, y: 0.42, speed: 4.3, offset: 0.0 },
    { id: 'l1-log2a', startX: 155, endX: 129, y: 0.42, speed: 5.0, offset: 0.0 },
    { id: 'l1-log2b', startX: 155, endX: 129, y: 0.42, speed: 5.0, offset: 2.6 },
    { id: 'l1-log3a', startX: 266, endX: 239, y: 0.42, speed: 5.6, offset: 0.5 },
    { id: 'l1-log3b', startX: 266, endX: 239, y: 0.42, speed: 5.6, offset: 3.0 },
  ],
  tarPits: [
    { id: 'l1-tar1', x: 76, y: 0.01, baseWidth: 3.4 },
    { id: 'l1-tar2', x: 184, y: 0.01, baseWidth: 3.6 },
    { id: 'l1-tar3', x: 252, y: 0.01, baseWidth: 3.8 },
  ],
  staticLogs: [
    { id: 'l1-slog1', x: 70, y: 0.42 },
    { id: 'l1-slog2', x: 209, y: 0.42 },
  ],
  quicksands: [
    { id: 'l1-qs1', x: 112, y: 0.01, maxWidth: 3.4, period: 4.4, phase: 0.0 },
    { id: 'l1-qs2', x: 219, y: 0.01, maxWidth: 3.6, period: 4.0, phase: 1.5 },
  ],
  secretWalls: [
    { id: 'l1-sec1', x: 214, y: -3.2, bonus: 5000 },
  ],
  balloons: [
    { id: 'l1-bal1', x: 100, startY: 1.8, peakY: 5.2, bonusY: 5.4, bonusPoints: 3000 },
  ],
  staticTraps: [
    { id: 'l1-trap1', x: 34, y: 0.45, kind: 'snake' },
    { id: 'l1-trap2', x: 104, y: 0.45, kind: 'fire' },
    { id: 'l1-trap3', x: 192, y: 0.45, kind: 'fire' },
    { id: 'l1-trap4', x: 213, y: 0.45, kind: 'snake' },
    { id: 'l1-trap5', x: 291.5, y: 0.45, kind: 'fire' },
    { id: 'l1-trap6', x: 296.5, y: 0.45, kind: 'snake' },
  ],
  scorpions: [
    { id: 'l1-sc1', minX: 24, maxX: 40, y: -3.88, speed: 2.8 },
    { id: 'l1-sc2', minX: 60, maxX: 82, y: -3.88, speed: 3.3 },
    { id: 'l1-sc3', minX: 150, maxX: 170, y: -3.88, speed: 3.4 },
    { id: 'l1-sc4', minX: 182, maxX: 198, y: -3.88, speed: 3.7 },
    { id: 'l1-sc5', minX: 274, maxX: 296, y: -3.88, speed: 3.9 },
  ],
  bats: [
    { id: 'l1-bat1', minX: 38, maxX: 64, baseY: -2.45, speed: 3.2 },
    { id: 'l1-bat2', minX: 158, maxX: 188, baseY: -2.45, speed: 3.6 },
    { id: 'l1-bat3', minX: 272, maxX: 296, baseY: -2.45, speed: 3.8 },
  ],
  dartTraps: [],
  safeCheckpoints: [2, 24, 64, 92, 130, 174, 200, 240, 266, 288],
  treasures: [
    { id: 't1', name: 'Saco de Dinheiro', type: 'money', points: 2000, position: [10, 0.95, 0.2] },
    { id: 't2', name: 'Relíquia Subterrânea', type: 'gold', points: 4000, position: [46, -3.25, 0.2] },
    { id: 't3', name: 'Barra de Prata', type: 'silver', points: 3000, position: [83, 2.75, 0.2] },
    { id: 't4', name: 'Anel de Diamante', type: 'diamond', points: 5000, position: [86, -3.25, 0.2] },
    { id: 't5', name: 'Barra de Ouro', type: 'gold', points: 4000, position: [155.5, 2.75, 0.2] },
    { id: 't6', name: 'Saco de Dinheiro II', type: 'money', points: 2000, position: [188, 0.95, 0.2] },
    { id: 't7', name: 'Diamante da Caverna', type: 'diamond', points: 5000, position: [182, -3.25, 0.2] },
    { id: 't8', name: 'Barra de Prata II', type: 'silver', points: 3000, position: [245.5, 2.75, 0.2] },
    { id: 't9', name: 'Coroa Antiga', type: 'gold', points: 4000, position: [286, -3.25, 0.2] },
    { id: 't10', name: 'Diamante Real', type: 'diamond', points: 5000, position: [298, 0.95, 0.2] },
  ],
  healItems: [
    { id: 'h1', name: 'Fruta Dourada', position: [36, -3.25, 0.25] },
    { id: 'h2', name: 'Poção Maia', position: [164, -3.25, 0.25] },
    { id: 'h3', name: 'Elixir da Selva', position: [282, -3.25, 0.25] },
  ],
  powerUps: [
    { id: 'l1-pu1', type: 'shield', position: [38, -3.25, 0.25] },
    { id: 'l1-pu2', type: 'speed', position: [109, 0.95, 0.25] },
    { id: 'l1-pu3', type: 'magnet', position: [190, -3.25, 0.25] },
    { id: 'l1-pu4', type: 'doublejump', position: [256, 0.95, 0.25] },
  ],
  boss: null,
};

// === FASE 2: PÂNTANO SOMBRIO (20 TELAS + CHEFE JACARÉ-REI) ===
const LEVEL_2_CAVES: CaveSegmentConfig[] = [
  { id: 'l2-c1', startX: 12, endX: 126 },
  { id: 'l2-c2', startX: 168, endX: 302 },
  { id: 'l2-c3', startX: 344, endX: 406 },
];
const LEVEL_2_LADDERS: LadderZone[] = [
  { id: 'l2-lad-1', x: 20, yBottom: -4.1, yTop: 0.15 },
  { id: 'l2-lad-2', x: 114, yBottom: -4.1, yTop: 0.15 },
  { id: 'l2-lad-3', x: 176, yBottom: -4.1, yTop: 0.15 },
  { id: 'l2-lad-4', x: 292, yBottom: -4.1, yTop: 0.15 },
  { id: 'l2-lad-5', x: 352, yBottom: -4.1, yTop: 0.15 },
  { id: 'l2-lad-6', x: 400, yBottom: -4.1, yTop: 0.15 },
];
const LEVEL_2_GAPS: HazardGap[] = [
  { id: 'l2-swamp-1', x: 54, width: 13.5, y: -0.78, hasWater: true },
  { id: 'l2-chasm-1', x: 145, width: 16.0, y: -0.78, hasWater: false },
  { id: 'l2-swamp-2', x: 215, width: 13.5, y: -0.78, hasWater: true },
  { id: 'l2-chasm-2', x: 320, width: 16.0, y: -0.78, hasWater: false },
  { id: 'l2-swamp-3', x: 386, width: 13.5, y: -0.78, hasWater: true },
];

const LEVEL_2: LevelDefinition = {
  id: 2,
  name: 'Pântano Sombrio',
  subtitle: '20 telas · Cipós duplos & neblina densa',
  totalSections: 20,
  worldMaxX: 440,
  timeLimit: 1400,
  biome: {
    surfaceAmbient: '#84b899',
    surfaceFog: '#10241b',
    surfaceBg: '#07140f',
    caveAmbient: '#33526e',
    caveFog: '#070c14',
    caveBg: '#060910',
    waterColor: '#133d29',
    waterEmissive: '#081f13',
    dirLightColor: '#d9f2c4',
    surfaceAmbientInt: 0.78,
    dirLightInt: 1.45,
    fogDensity: 0.017,
  },
  rainEnabled: false,
  lightningEnabled: false,
  speedMultiplier: 1.12,
  requiredTreasures: 9,
  portalX: 435,
  idolPosition: [282, -3.25, 0.25],
  boulderChase: null,
  caveSegments: LEVEL_2_CAVES,
  ladders: LEVEL_2_LADDERS,
  hazardGaps: LEVEL_2_GAPS,
  platforms: [
    ...composeSurfaceGrass(440, LEVEL_2_LADDERS, LEVEL_2_GAPS, 'l2'),
    { id: 'l2-stone-1', x: 92, y: 1.65, w: 4.4, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l2-stone-2', x: 145, y: 0.05, w: 3.4, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l2-stone-3', x: 248, y: 1.65, w: 4.4, h: 0.45, type: 'stone' },
    { id: 'l2-stone-4', x: 320, y: 0.05, w: 3.4, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l2-stone-5', x: 368, y: 1.65, w: 4.4, h: 0.45, type: 'stone', crumbling: true },
    ...buildCaveWallsAndFloors(LEVEL_2_CAVES, 'l2'),
  ],
  vines: [
    { id: 'l2-v1', anchor: [54, 7.2, 0.1], length: 5.8, phaseOffset: 0.2 },
    { id: 'l2-v2', anchor: [141.5, 7.2, 0.1], length: 5.8, phaseOffset: 0.0 },
    { id: 'l2-v3', anchor: [148.5, 7.2, 0.1], length: 5.8, phaseOffset: 2.1 },
    { id: 'l2-v4', anchor: [215, 7.2, 0.1], length: 5.8, phaseOffset: 0.9 },
    { id: 'l2-v5', anchor: [316.5, 7.2, 0.1], length: 5.8, phaseOffset: 0.4 },
    { id: 'l2-v6', anchor: [323.5, 7.2, 0.1], length: 5.8, phaseOffset: 2.6 },
    { id: 'l2-v7', anchor: [386, 7.2, 0.1], length: 5.8, phaseOffset: 1.3 },
  ],
  crocs: [
    { id: 'l2-cr1', x: 49.0, y: -0.38, phaseOffset: 0.0 },
    { id: 'l2-cr2', x: 52.3, y: -0.38, phaseOffset: 1.2 },
    { id: 'l2-cr3', x: 55.6, y: -0.38, phaseOffset: 2.4 },
    { id: 'l2-cr4', x: 59.0, y: -0.38, phaseOffset: 3.6 },
    { id: 'l2-cr5', x: 210.0, y: -0.38, phaseOffset: 0.5 },
    { id: 'l2-cr6', x: 213.4, y: -0.38, phaseOffset: 1.9 },
    { id: 'l2-cr7', x: 216.8, y: -0.38, phaseOffset: 3.1 },
    { id: 'l2-cr8', x: 220.0, y: -0.38, phaseOffset: 4.3 },
    { id: 'l2-cr9', x: 381.0, y: -0.38, phaseOffset: 0.3 },
    { id: 'l2-cr10', x: 384.4, y: -0.38, phaseOffset: 1.6 },
    { id: 'l2-cr11', x: 387.8, y: -0.38, phaseOffset: 2.9 },
    { id: 'l2-cr12', x: 391.0, y: -0.38, phaseOffset: 4.1 },
  ],
  rollingLogs: [
    { id: 'l2-log1', startX: 44, endX: 24, y: 0.42, speed: 4.8, offset: 0.0 },
    { id: 'l2-log2a', startX: 204, endX: 180, y: 0.42, speed: 5.2, offset: 0.0 },
    { id: 'l2-log2b', startX: 204, endX: 180, y: 0.42, speed: 5.2, offset: 2.5 },
    { id: 'l2-log3a', startX: 342, endX: 330, y: 0.42, speed: 5.6, offset: 0.3 },
    { id: 'l2-log4a', startX: 376, endX: 358, y: 0.42, speed: 5.8, offset: 0.8 },
  ],
  tarPits: [
    { id: 'l2-tar1', x: 76, y: 0.01, baseWidth: 4.0 },
    { id: 'l2-tar2', x: 160, y: 0.01, baseWidth: 3.8 },
    { id: 'l2-tar3', x: 266, y: 0.01, baseWidth: 4.2 },
    { id: 'l2-tar4', x: 356, y: 0.01, baseWidth: 3.8 },
  ],
  staticLogs: [
    { id: 'l2-slog1', x: 88, y: 0.42 },
    { id: 'l2-slog2', x: 254, y: 0.42 },
  ],
  quicksands: [
    { id: 'l2-qs1', x: 132, y: 0.01, maxWidth: 3.6, period: 4.2, phase: 0.5 },
    { id: 'l2-qs2', x: 304, y: 0.01, maxWidth: 3.8, period: 3.8, phase: 2.0 },
  ],
  secretWalls: [
    { id: 'l2-sec1', x: 122, y: -3.2, bonus: 5000 },
  ],
  balloons: [
    { id: 'l2-bal1', x: 168, startY: 1.8, peakY: 5.2, bonusY: 5.4, bonusPoints: 3000 },
  ],
  staticTraps: [
    { id: 'l2-trap1', x: 33, y: 0.45, kind: 'snake' },
    { id: 'l2-trap2', x: 105, y: 0.45, kind: 'fire' },
    { id: 'l2-trap3', x: 234, y: 0.45, kind: 'snake' },
    { id: 'l2-trap4', x: 280, y: 0.45, kind: 'fire' },
    { id: 'l2-trap5', x: 365, y: 0.45, kind: 'snake' },
    { id: 'l2-trap6', x: 396, y: 0.45, kind: 'fire' },
  ],
  scorpions: [
    { id: 'l2-sc1', minX: 30, maxX: 52, y: -3.88, speed: 3.1 },
    { id: 'l2-sc2', minX: 74, maxX: 100, y: -3.88, speed: 3.5 },
    { id: 'l2-sc3', minX: 190, maxX: 218, y: -3.88, speed: 3.6 },
    { id: 'l2-sc4', minX: 242, maxX: 274, y: -3.88, speed: 3.8 },
    { id: 'l2-sc5', minX: 364, maxX: 394, y: -3.88, speed: 4.0 },
  ],
  bats: [
    { id: 'l2-bat1', minX: 46, maxX: 78, baseY: -2.4, speed: 3.4 },
    { id: 'l2-bat2', minX: 205, maxX: 242, baseY: -2.4, speed: 3.7 },
    { id: 'l2-bat3', minX: 372, maxX: 410, baseY: -2.4, speed: 3.9 },
  ],
  dartTraps: [
    { id: 'l2-dt1', x: 64, y: -1.1, period: 3.4, phase: 0.0 },
    { id: 'l2-dt2', x: 228, y: -1.1, period: 3.2, phase: 1.2 },
    { id: 'l2-dt3', x: 382, y: -1.1, period: 3.0, phase: 0.6 },
  ],
  safeCheckpoints: [2, 30, 82, 128, 166, 228, 298, 336, 398],
  treasures: [
    { id: 't1', name: 'Saco do Pântano', type: 'money', points: 2000, position: [12, 0.95, 0.2] },
    { id: 't2', name: 'Prata Submersa', type: 'silver', points: 3000, position: [44, -3.25, 0.2] },
    { id: 't3', name: 'Ouro da Ruína', type: 'gold', points: 4000, position: [92, 2.75, 0.2] },
    { id: 't4', name: 'Diamante Turvo', type: 'diamond', points: 5000, position: [106, -3.25, 0.2] },
    { id: 't5', name: 'Prata do Cipó', type: 'silver', points: 3000, position: [145, 2.25, 0.2] },
    { id: 't6', name: 'Saco do Brejo', type: 'money', points: 2000, position: [195, -3.25, 0.2] },
    { id: 't7', name: 'Ouro Suspenso', type: 'gold', points: 4000, position: [248, 2.75, 0.2] },
    { id: 't8', name: 'Diamante da Gruta', type: 'diamond', points: 5000, position: [256, -3.25, 0.2] },
    { id: 't9', name: 'Prata Antiga', type: 'silver', points: 3000, position: [306, 0.95, 0.2] },
    { id: 't10', name: 'Ouro do Abismo', type: 'gold', points: 4000, position: [320, 2.25, 0.2] },
    { id: 't11', name: 'Saco da Névoa', type: 'money', points: 2000, position: [368, 2.75, 0.2] },
    { id: 't12', name: 'Diamante Verde', type: 'diamond', points: 5000, position: [374, -3.25, 0.2] },
    { id: 't13', name: 'Coroa do Pântano', type: 'gold', points: 4000, position: [390, -3.25, 0.2] },
    { id: 't14', name: 'Tesouro da Margem', type: 'diamond', points: 5000, position: [428, 0.95, 0.2] },
  ],
  healItems: [
    { id: 'h1', name: 'Fruta Dourada', position: [68, -3.25, 0.25] },
    { id: 'h2', name: 'Poção Maia', position: [236, -3.25, 0.25] },
    { id: 'h3', name: 'Elixir do Pântano', position: [380, -3.25, 0.25] },
  ],
  powerUps: [
    { id: 'l2-pu1', type: 'shield', position: [48, -3.25, 0.25] },
    { id: 'l2-pu2', type: 'doublejump', position: [134, 0.95, 0.25] },
    { id: 'l2-pu3', type: 'magnet', position: [268, -3.25, 0.25] },
    { id: 'l2-pu4', type: 'speed', position: [334, 0.95, 0.25] },
  ],
  boss: {
    id: 'boss-2',
    name: 'Jacaré-Rei',
    kind: 'croc-king',
    arenaMinX: 408,
    arenaMaxX: 429,
    y: 0.45,
    maxHp: 3,
    speed: 3.9,
  },
};

// === FASE 3: RUÍNAS DO TEMPLO MAIA (24 TELAS + FUGA DA PEDRA GIGANTE) ===
const LEVEL_3_CAVES: CaveSegmentConfig[] = [
  { id: 'l3-c1', startX: 12, endX: 148 },
  { id: 'l3-c2', startX: 194, endX: 368 },
  { id: 'l3-c3', startX: 400, endX: 452 },
];
const LEVEL_3_LADDERS: LadderZone[] = [
  { id: 'l3-lad-1', x: 20, yBottom: -4.1, yTop: 0.15 },
  { id: 'l3-lad-2', x: 136, yBottom: -4.1, yTop: 0.15 },
  { id: 'l3-lad-3', x: 204, yBottom: -4.1, yTop: 0.15 },
  { id: 'l3-lad-4', x: 356, yBottom: -4.1, yTop: 0.15 },
  { id: 'l3-lad-5', x: 408, yBottom: -4.1, yTop: 0.15 },
  { id: 'l3-lad-6', x: 444, yBottom: -4.1, yTop: 0.15 },
];
const LEVEL_3_GAPS: HazardGap[] = [
  { id: 'l3-lake-1', x: 56, width: 13.5, y: -0.78, hasWater: true },
  { id: 'l3-chasm-1', x: 168, width: 16.5, y: -0.78, hasWater: false },
  { id: 'l3-lake-2', x: 242, width: 13.5, y: -0.78, hasWater: true },
  { id: 'l3-chasm-2', x: 380, width: 16.0, y: -0.78, hasWater: false },
  { id: 'l3-chasm-3', x: 486, width: 11.0, y: -0.78, hasWater: false },
];

const LEVEL_3: LevelDefinition = {
  id: 3,
  name: 'Ruínas do Templo',
  subtitle: '24 telas · Armadilhas & Pedra Gigante',
  totalSections: 24,
  worldMaxX: 528,
  timeLimit: 1500,
  biome: {
    surfaceAmbient: '#d9c08c',
    surfaceFog: '#261b0e',
    surfaceBg: '#160f07',
    caveAmbient: '#4c527a',
    caveFog: '#0b0a14',
    caveBg: '#08070f',
    waterColor: '#0e4742',
    waterEmissive: '#062421',
    dirLightColor: '#ffdfa0',
    surfaceAmbientInt: 0.86,
    dirLightInt: 1.75,
    fogDensity: 0.014,
  },
  rainEnabled: false,
  lightningEnabled: false,
  speedMultiplier: 1.22,
  requiredTreasures: 11,
  portalX: 523,
  idolPosition: [346, -3.25, 0.25],
  boulderChase: {
    triggerX: 448,
    startX: 438,
    endX: 497,
    speed: 5.75,
  },
  caveSegments: LEVEL_3_CAVES,
  ladders: LEVEL_3_LADDERS,
  hazardGaps: LEVEL_3_GAPS,
  platforms: [
    ...composeSurfaceGrass(528, LEVEL_3_LADDERS, LEVEL_3_GAPS, 'l3'),
    { id: 'l3-stone-1', x: 86, y: 1.65, w: 4.2, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l3-stone-2', x: 168, y: 0.15, w: 3.4, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l3-stone-3', x: 278, y: 1.65, w: 4.4, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l3-stone-4', x: 318, y: 1.65, w: 4.2, h: 0.45, type: 'stone' },
    { id: 'l3-stone-5', x: 380, y: 0.15, w: 3.4, h: 0.45, type: 'stone', crumbling: true },
    ...buildCaveWallsAndFloors(LEVEL_3_CAVES, 'l3'),
  ],
  vines: [
    { id: 'l3-v1', anchor: [56, 7.2, 0.1], length: 5.8, phaseOffset: 0.0 },
    { id: 'l3-v2', anchor: [164.2, 7.2, 0.1], length: 5.8, phaseOffset: 0.2 },
    { id: 'l3-v3', anchor: [171.8, 7.2, 0.1], length: 5.8, phaseOffset: 2.3 },
    { id: 'l3-v4', anchor: [242, 7.2, 0.1], length: 5.8, phaseOffset: 1.0 },
    { id: 'l3-v5', anchor: [376.4, 7.2, 0.1], length: 5.8, phaseOffset: 0.4 },
    { id: 'l3-v6', anchor: [383.6, 7.2, 0.1], length: 5.8, phaseOffset: 2.7 },
    { id: 'l3-v7', anchor: [486, 7.2, 0.1], length: 5.8, phaseOffset: 0.6 },
  ],
  crocs: [
    { id: 'l3-cr1', x: 51.0, y: -0.38, phaseOffset: 0.0 },
    { id: 'l3-cr2', x: 54.4, y: -0.38, phaseOffset: 1.4 },
    { id: 'l3-cr3', x: 57.8, y: -0.38, phaseOffset: 2.8 },
    { id: 'l3-cr4', x: 61.0, y: -0.38, phaseOffset: 4.1 },
    { id: 'l3-cr5', x: 237.0, y: -0.38, phaseOffset: 0.4 },
    { id: 'l3-cr6', x: 240.4, y: -0.38, phaseOffset: 1.8 },
    { id: 'l3-cr7', x: 243.8, y: -0.38, phaseOffset: 3.2 },
    { id: 'l3-cr8', x: 247.0, y: -0.38, phaseOffset: 4.6 },
  ],
  rollingLogs: [
    { id: 'l3-log1', startX: 44, endX: 24, y: 0.42, speed: 5.2, offset: 0.0 },
    { id: 'l3-log2a', startX: 128, endX: 102, y: 0.42, speed: 5.4, offset: 0.3 },
    { id: 'l3-log3a', startX: 230, endX: 208, y: 0.42, speed: 5.6, offset: 0.0 },
    { id: 'l3-log4a', startX: 346, endX: 320, y: 0.42, speed: 5.9, offset: 1.0 },
    { id: 'l3-log5a', startX: 476, endX: 454, y: 0.42, speed: 5.5, offset: 0.4 },
  ],
  tarPits: [
    { id: 'l3-tar1', x: 76, y: 0.01, baseWidth: 4.0 },
    { id: 'l3-tar2', x: 186, y: 0.01, baseWidth: 3.8 },
    { id: 'l3-tar3', x: 298, y: 0.01, baseWidth: 4.2 },
    { id: 'l3-tar4', x: 464, y: 0.01, baseWidth: 3.6 },
  ],
  staticLogs: [
    { id: 'l3-slog1', x: 96, y: 0.42 },
    { id: 'l3-slog2', x: 280, y: 0.42 },
  ],
  quicksands: [
    { id: 'l3-qs1', x: 152, y: 0.01, maxWidth: 3.6, period: 4.0, phase: 0.2 },
    { id: 'l3-qs2', x: 338, y: 0.01, maxWidth: 3.8, period: 3.7, phase: 1.6 },
  ],
  secretWalls: [
    { id: 'l3-sec1', x: 144, y: -3.2, bonus: 5000 },
  ],
  balloons: [
    { id: 'l3-bal1', x: 196, startY: 1.8, peakY: 5.2, bonusY: 5.4, bonusPoints: 3000 },
  ],
  staticTraps: [
    { id: 'l3-trap1', x: 34, y: 0.45, kind: 'snake' },
    { id: 'l3-trap2', x: 112, y: 0.45, kind: 'fire' },
    { id: 'l3-trap3', x: 216, y: 0.45, kind: 'fire' },
    { id: 'l3-trap4', x: 262, y: 0.45, kind: 'snake' },
    { id: 'l3-trap5', x: 364, y: 0.45, kind: 'fire' },
    { id: 'l3-trap6', x: 426, y: 0.45, kind: 'snake' },
  ],
  scorpions: [
    { id: 'l3-sc1', minX: 28, maxX: 54, y: -3.88, speed: 3.4 },
    { id: 'l3-sc2', minX: 78, maxX: 118, y: -3.88, speed: 3.8 },
    { id: 'l3-sc3', minX: 216, maxX: 248, y: -3.88, speed: 3.9 },
    { id: 'l3-sc4', minX: 274, maxX: 314, y: -3.88, speed: 4.1 },
    { id: 'l3-sc5', minX: 416, maxX: 438, y: -3.88, speed: 4.2 },
  ],
  bats: [
    { id: 'l3-bat1', minX: 50, maxX: 88, baseY: -2.4, speed: 3.6 },
    { id: 'l3-bat2', minX: 230, maxX: 272, baseY: -2.4, speed: 3.9 },
    { id: 'l3-bat3', minX: 306, maxX: 342, baseY: -2.4, speed: 4.1 },
  ],
  dartTraps: [
    { id: 'l3-dt1', x: 64, y: -1.1, period: 3.0, phase: 0.0 },
    { id: 'l3-dt2', x: 106, y: -1.1, period: 2.8, phase: 1.4 },
    { id: 'l3-dt3', x: 256, y: -1.1, period: 2.9, phase: 0.5 },
    { id: 'l3-dt4', x: 326, y: -1.1, period: 2.7, phase: 1.7 },
    { id: 'l3-dt5', x: 428, y: -1.1, period: 2.6, phase: 0.3 },
  ],
  safeCheckpoints: [2, 30, 96, 152, 198, 260, 348, 394, 446],
  treasures: [
    { id: 't1', name: 'Saco do Templo', type: 'money', points: 2000, position: [12, 0.95, 0.2] },
    { id: 't2', name: 'Prata Maia', type: 'silver', points: 3000, position: [44, -3.25, 0.2] },
    { id: 't3', name: 'Ouro da Pirâmide', type: 'gold', points: 4000, position: [86, 2.75, 0.2] },
    { id: 't4', name: 'Diamante Solar', type: 'diamond', points: 5000, position: [122, -3.25, 0.2] },
    { id: 't5', name: 'Prata do Abismo', type: 'silver', points: 3000, position: [168, 2.35, 0.2] },
    { id: 't6', name: 'Ouro Escondido', type: 'gold', points: 4000, position: [224, -3.25, 0.2] },
    { id: 't7', name: 'Saco Sagrado', type: 'money', points: 2000, position: [278, 2.75, 0.2] },
    { id: 't8', name: 'Diamante Real', type: 'diamond', points: 5000, position: [292, -3.25, 0.2] },
    { id: 't9', name: 'Prata do Altar', type: 'silver', points: 3000, position: [318, 2.75, 0.2] },
    { id: 't10', name: 'Ouro do Subsolo', type: 'gold', points: 4000, position: [330, -3.25, 0.2] },
    { id: 't11', name: 'Diamante do Vão', type: 'diamond', points: 5000, position: [380, 2.35, 0.2] },
    { id: 't12', name: 'Saco Antigo', type: 'money', points: 2000, position: [418, -3.25, 0.2] },
    { id: 't13', name: 'Ouro da Câmara', type: 'gold', points: 4000, position: [436, -3.25, 0.2] },
    { id: 't14', name: 'Prata da Fuga', type: 'silver', points: 3000, position: [466, 0.95, 0.2] },
    { id: 't15', name: 'Diamante da Fuga', type: 'diamond', points: 5000, position: [496, 0.95, 0.2] },
    { id: 't16', name: 'Coroa Maia', type: 'gold', points: 4000, position: [514, 0.95, 0.2] },
  ],
  healItems: [
    { id: 'h1', name: 'Fruta Dourada', position: [72, -3.25, 0.25] },
    { id: 'h2', name: 'Poção Maia', position: [262, -3.25, 0.25] },
    { id: 'h3', name: 'Elixir Real', position: [422, -3.25, 0.25] },
  ],
  powerUps: [
    { id: 'l3-pu1', type: 'shield', position: [60, -3.25, 0.25] },
    { id: 'l3-pu2', type: 'doublejump', position: [156, 0.95, 0.25] },
    { id: 'l3-pu3', type: 'magnet', position: [284, -3.25, 0.25] },
    { id: 'l3-pu4', type: 'speed', position: [448, 0.95, 0.25] },
  ],
  boss: {
    id: 'boss-3',
    name: 'Serpente Guardiã',
    kind: 'serpent',
    arenaMinX: 500,
    arenaMaxX: 519,
    y: 0.45,
    maxHp: 4,
    speed: 4.5,
  },
};

// === FASE 4: NOITE DA TEMPESTADE (28 TELAS + CIPÓ TRIPLO + FUGA FINAL) ===
const LEVEL_4_CAVES: CaveSegmentConfig[] = [
  { id: 'l4-c1', startX: 12, endX: 162 },
  { id: 'l4-c2', startX: 214, endX: 382 },
  { id: 'l4-c3', startX: 404, endX: 522 },
];
const LEVEL_4_LADDERS: LadderZone[] = [
  { id: 'l4-lad-1', x: 20, yBottom: -4.1, yTop: 0.15 },
  { id: 'l4-lad-2', x: 150, yBottom: -4.1, yTop: 0.15 },
  { id: 'l4-lad-3', x: 222, yBottom: -4.1, yTop: 0.15 },
  { id: 'l4-lad-4', x: 372, yBottom: -4.1, yTop: 0.15 },
  { id: 'l4-lad-5', x: 412, yBottom: -4.1, yTop: 0.15 },
  { id: 'l4-lad-6', x: 512, yBottom: -4.1, yTop: 0.15 },
];
const LEVEL_4_GAPS: HazardGap[] = [
  { id: 'l4-lake-1', x: 56, width: 13.5, y: -0.78, hasWater: true },
  { id: 'l4-chasm-triple', x: 186, width: 21.0, y: -0.78, hasWater: false },
  { id: 'l4-lake-2', x: 262, width: 13.5, y: -0.78, hasWater: true },
  { id: 'l4-chasm-2', x: 392, width: 14.0, y: -0.78, hasWater: false },
  { id: 'l4-lake-3', x: 462, width: 13.5, y: -0.78, hasWater: true },
  { id: 'l4-chasm-final', x: 568, width: 11.0, y: -0.78, hasWater: false },
];

const LEVEL_4: LevelDefinition = {
  id: 4,
  name: 'Noite da Tempestade',
  subtitle: '28 telas · Desafio final extremo',
  totalSections: 28,
  worldMaxX: 616,
  timeLimit: 1650,
  biome: {
    surfaceAmbient: '#5f7da6',
    surfaceFog: '#0b1322',
    surfaceBg: '#060a14',
    caveAmbient: '#2c4466',
    caveFog: '#070a12',
    caveBg: '#05070d',
    waterColor: '#0c2d45',
    waterEmissive: '#051624',
    dirLightColor: '#c2dbff',
    surfaceAmbientInt: 0.56,
    dirLightInt: 0.72,
    fogDensity: 0.016,
  },
  rainEnabled: true,
  lightningEnabled: true,
  speedMultiplier: 1.32,
  requiredTreasures: 13,
  portalX: 611,
  idolPosition: [446, -3.25, 0.25],
  boulderChase: {
    triggerX: 524,
    startX: 514,
    endX: 583,
    speed: 6.1,
  },
  caveSegments: LEVEL_4_CAVES,
  ladders: LEVEL_4_LADDERS,
  hazardGaps: LEVEL_4_GAPS,
  platforms: [
    ...composeSurfaceGrass(616, LEVEL_4_LADDERS, LEVEL_4_GAPS, 'l4'),
    { id: 'l4-stone-1', x: 96, y: 1.65, w: 4.2, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l4-stone-2', x: 186, y: 0.15, w: 3.6, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l4-stone-3', x: 304, y: 1.65, w: 4.2, h: 0.45, type: 'stone', crumbling: true },
    { id: 'l4-stone-4', x: 342, y: 1.65, w: 4.0, h: 0.45, type: 'stone' },
    { id: 'l4-stone-5', x: 432, y: 1.65, w: 4.2, h: 0.45, type: 'stone', crumbling: true },
    ...buildCaveWallsAndFloors(LEVEL_4_CAVES, 'l4'),
  ],
  vines: [
    { id: 'l4-v1', anchor: [56, 7.2, 0.1], length: 5.8, phaseOffset: 0.0 },
    { id: 'l4-v2', anchor: [180.0, 7.2, 0.1], length: 5.8, phaseOffset: 0.0 },
    { id: 'l4-v3', anchor: [186.0, 7.2, 0.1], length: 5.8, phaseOffset: 2.1 },
    { id: 'l4-v4', anchor: [192.0, 7.2, 0.1], length: 5.8, phaseOffset: 4.2 },
    { id: 'l4-v5', anchor: [262, 7.2, 0.1], length: 5.8, phaseOffset: 0.7 },
    { id: 'l4-v6', anchor: [392, 7.2, 0.1], length: 5.8, phaseOffset: 1.5 },
    { id: 'l4-v7', anchor: [462, 7.2, 0.1], length: 5.8, phaseOffset: 0.4 },
    { id: 'l4-v8', anchor: [568, 7.2, 0.1], length: 5.8, phaseOffset: 1.1 },
  ],
  crocs: [
    { id: 'l4-cr1', x: 51.0, y: -0.38, phaseOffset: 0.0 },
    { id: 'l4-cr2', x: 54.4, y: -0.38, phaseOffset: 1.2 },
    { id: 'l4-cr3', x: 57.8, y: -0.38, phaseOffset: 2.5 },
    { id: 'l4-cr4', x: 61.0, y: -0.38, phaseOffset: 3.7 },
    { id: 'l4-cr5', x: 257.0, y: -0.38, phaseOffset: 0.5 },
    { id: 'l4-cr6', x: 260.4, y: -0.38, phaseOffset: 1.7 },
    { id: 'l4-cr7', x: 263.8, y: -0.38, phaseOffset: 3.0 },
    { id: 'l4-cr8', x: 267.0, y: -0.38, phaseOffset: 4.3 },
    { id: 'l4-cr9', x: 457.0, y: -0.38, phaseOffset: 0.2 },
    { id: 'l4-cr10', x: 460.4, y: -0.38, phaseOffset: 1.6 },
    { id: 'l4-cr11', x: 463.8, y: -0.38, phaseOffset: 2.9 },
    { id: 'l4-cr12', x: 467.0, y: -0.38, phaseOffset: 4.1 },
  ],
  rollingLogs: [
    { id: 'l4-log1', startX: 44, endX: 24, y: 0.42, speed: 5.4, offset: 0.0 },
    { id: 'l4-log2', startX: 138, endX: 112, y: 0.42, speed: 5.6, offset: 0.4 },
    { id: 'l4-log3', startX: 248, endX: 226, y: 0.42, speed: 5.8, offset: 0.0 },
    { id: 'l4-log4', startX: 366, endX: 344, y: 0.42, speed: 6.0, offset: 0.9 },
    { id: 'l4-log5', startX: 556, endX: 530, y: 0.42, speed: 5.7, offset: 0.2 },
  ],
  tarPits: [
    { id: 'l4-tar1', x: 78, y: 0.01, baseWidth: 4.2 },
    { id: 'l4-tar2', x: 288, y: 0.01, baseWidth: 4.0 },
    { id: 'l4-tar3', x: 492, y: 0.01, baseWidth: 4.2 },
    { id: 'l4-tar4', x: 552, y: 0.01, baseWidth: 3.8 },
  ],
  staticLogs: [
    { id: 'l4-slog1', x: 102, y: 0.42 },
    { id: 'l4-slog2', x: 344, y: 0.42 },
  ],
  quicksands: [
    { id: 'l4-qs1', x: 168, y: 0.01, maxWidth: 3.8, period: 3.8, phase: 0.8 },
    { id: 'l4-qs2', x: 438, y: 0.01, maxWidth: 3.8, period: 3.6, phase: 2.1 },
  ],
  secretWalls: [
    { id: 'l4-sec1', x: 158, y: -3.2, bonus: 5000 },
  ],
  balloons: [
    { id: 'l4-bal1', x: 206, startY: 1.8, peakY: 5.2, bonusY: 5.4, bonusPoints: 3000 },
  ],
  staticTraps: [
    { id: 'l4-trap1', x: 34, y: 0.45, kind: 'snake' },
    { id: 'l4-trap2', x: 118, y: 0.45, kind: 'fire' },
    { id: 'l4-trap3', x: 236, y: 0.45, kind: 'fire' },
    { id: 'l4-trap4', x: 324, y: 0.45, kind: 'snake' },
    { id: 'l4-trap5', x: 422, y: 0.45, kind: 'fire' },
    { id: 'l4-trap6', x: 544, y: 0.45, kind: 'snake' },
  ],
  scorpions: [
    { id: 'l4-sc1', minX: 32, maxX: 60, y: -3.88, speed: 3.7 },
    { id: 'l4-sc2', minX: 90, maxX: 132, y: -3.88, speed: 4.0 },
    { id: 'l4-sc3', minX: 238, maxX: 276, y: -3.88, speed: 4.1 },
    { id: 'l4-sc4', minX: 300, maxX: 344, y: -3.88, speed: 4.2 },
    { id: 'l4-sc5', minX: 430, maxX: 468, y: -3.88, speed: 4.3 },
    { id: 'l4-sc6', minX: 478, maxX: 504, y: -3.88, speed: 4.4 },
  ],
  bats: [
    { id: 'l4-bat1', minX: 54, maxX: 96, baseY: -2.4, speed: 3.8 },
    { id: 'l4-bat2', minX: 266, maxX: 312, baseY: -2.4, speed: 4.1 },
    { id: 'l4-bat3', minX: 454, maxX: 500, baseY: -2.4, speed: 4.3 },
  ],
  dartTraps: [
    { id: 'l4-dt1', x: 70, y: -1.1, period: 2.8, phase: 0.0 },
    { id: 'l4-dt2', x: 120, y: -1.1, period: 2.7, phase: 1.3 },
    { id: 'l4-dt3', x: 254, y: -1.1, period: 2.7, phase: 0.4 },
    { id: 'l4-dt4', x: 332, y: -1.1, period: 2.6, phase: 1.5 },
    { id: 'l4-dt5', x: 438, y: -1.1, period: 2.5, phase: 0.2 },
    { id: 'l4-dt6', x: 492, y: -1.1, period: 2.5, phase: 1.2 },
  ],
  safeCheckpoints: [2, 30, 108, 166, 212, 280, 362, 404, 480, 520],
  treasures: [
    { id: 't1', name: 'Saco da Tempestade', type: 'money', points: 2000, position: [12, 0.95, 0.2] },
    { id: 't2', name: 'Prata do Trovão', type: 'silver', points: 3000, position: [44, -3.25, 0.2] },
    { id: 't3', name: 'Ouro das Alturas', type: 'gold', points: 4000, position: [96, 2.75, 0.2] },
    { id: 't4', name: 'Diamante Sombrio', type: 'diamond', points: 5000, position: [134, -3.25, 0.2] },
    { id: 't5', name: 'Prata do Abismo', type: 'silver', points: 3000, position: [186, 2.35, 0.2] },
    { id: 't6', name: 'Ouro Noturno', type: 'gold', points: 4000, position: [246, -3.25, 0.2] },
    { id: 't7', name: 'Saco do Relâmpago', type: 'money', points: 2000, position: [304, 2.75, 0.2] },
    { id: 't8', name: 'Diamante Oculto', type: 'diamond', points: 5000, position: [316, -3.25, 0.2] },
    { id: 't9', name: 'Prata da Ruína', type: 'silver', points: 3000, position: [342, 2.75, 0.2] },
    { id: 't10', name: 'Ouro Profundo', type: 'gold', points: 4000, position: [358, -3.25, 0.2] },
    { id: 't11', name: 'Diamante do Vento', type: 'diamond', points: 5000, position: [392, 2.35, 0.2] },
    { id: 't12', name: 'Saco da Caverna', type: 'money', points: 2000, position: [426, -3.25, 0.2] },
    { id: 't13', name: 'Ouro do Pilar', type: 'gold', points: 4000, position: [432, 2.75, 0.2] },
    { id: 't14', name: 'Prata da Fenda', type: 'silver', points: 3000, position: [472, -3.25, 0.2] },
    { id: 't15', name: 'Diamante Ancestral', type: 'diamond', points: 5000, position: [500, -3.25, 0.2] },
    { id: 't16', name: 'Saco da Fuga', type: 'money', points: 2000, position: [538, 0.95, 0.2] },
    { id: 't17', name: 'Ouro da Tempestade', type: 'gold', points: 4000, position: [580, 0.95, 0.2] },
    { id: 't18', name: 'Diamante Supremo', type: 'diamond', points: 5000, position: [604, 0.95, 0.2] },
  ],
  healItems: [
    { id: 'h1', name: 'Fruta Dourada', position: [80, -3.25, 0.25] },
    { id: 'h2', name: 'Poção Maia', position: [288, -3.25, 0.25] },
    { id: 'h3', name: 'Elixir da Tempestade', position: [484, -3.25, 0.25] },
  ],
  powerUps: [
    { id: 'l4-pu1', type: 'shield', position: [64, -3.25, 0.25] },
    { id: 'l4-pu2', type: 'doublejump', position: [170, 0.95, 0.25] },
    { id: 'l4-pu3', type: 'magnet', position: [296, -3.25, 0.25] },
    { id: 'l4-pu4', type: 'speed', position: [526, 0.95, 0.25] },
  ],
  boss: {
    id: 'boss-4',
    name: 'Totem da Tempestade',
    kind: 'totem',
    arenaMinX: 586,
    arenaMaxX: 606,
    y: 0.45,
    maxHp: 5,
    speed: 4.8,
  },
};

// === MODO INFINITO (ENDLESS JUNGLE RUN — LOOP CONTÍNUO DE 60 TELAS) ===
function buildEndlessLevel(): LevelDefinition {
  const totalSections = 60;
  const worldMaxX = totalSections * SECTION_WIDTH;
  const ladders: LadderZone[] = [];
  const gaps: HazardGap[] = [];
  const vines: VineConfig[] = [];
  const crocs: CrocConfig[] = [];
  const rollingLogs: LogConfig[] = [];
  const staticLogs: StaticLogConfig[] = [];
  const tarPits: TarPitConfig[] = [];
  const quicksands: QuicksandConfig[] = [];
  const secretWalls: SecretWallConfig[] = [];
  const staticTraps: StaticTrapConfig[] = [];
  const scorpions: ScorpionConfig[] = [];
  const bats: BatConfig[] = [];
  const dartTraps: DartTrapConfig[] = [];
  const extraStones: PlatformBox[] = [];
  const caveSegments: CaveSegmentConfig[] = [];
  const safeCheckpoints: number[] = [2];
  const treasures: LevelTreasureDef[] = [];
  const healItems: LevelHealDef[] = [];
  const powerUps: PowerUpConfig[] = [];
  const puTypes: PowerUpType[] = ['shield', 'speed', 'magnet', 'doublejump'];

  const tTypes: Array<{ type: LevelTreasureDef['type']; points: number; name: string }> = [
    { type: 'money', points: 2000, name: 'Saco Infinito' },
    { type: 'silver', points: 3000, name: 'Prata Infinita' },
    { type: 'gold', points: 4000, name: 'Ouro Infinito' },
    { type: 'diamond', points: 5000, name: 'Diamante Infinito' },
  ];

  // Constrói blocos de 3 telas (66u) repetindo padrões variados e progressivos
  for (let block = 0; block < 19; block++) {
    const bx = 24 + block * 66;
    const pattern = block % 4;
    const speedScale = 1 + block * 0.025;
    safeCheckpoints.push(bx);

    if (block % 2 === 1) {
      powerUps.push({
        id: `inf-pu-${block}`,
        type: puTypes[(block >> 1) % puTypes.length],
        position: [bx + 12, 0.95, 0.25],
      });
    }

    // Subterrâneo a cada 2 blocos
    if (block % 2 === 0) {
      const cStart = bx + 4;
      const cEnd = bx + 56;
      caveSegments.push({ id: `inf-cs-${block}`, startX: cStart, endX: cEnd });
      ladders.push({ id: `inf-ladA-${block}`, x: bx + 10, yBottom: -4.1, yTop: 0.15 });
      ladders.push({ id: `inf-ladB-${block}`, x: bx + 50, yBottom: -4.1, yTop: 0.15 });

      scorpions.push({
        id: `inf-sc-${block}`,
        minX: bx + 18,
        maxX: bx + 40,
        y: -3.88,
        speed: 3.1 * speedScale,
      });
      if (block % 4 === 2) {
        dartTraps.push({
          id: `inf-dt-${block}`,
          x: bx + 30,
          y: -1.1,
          period: Math.max(2.3, 3.3 - block * 0.04),
          phase: block * 0.5,
        });
      }
      if (block % 6 === 4) {
        secretWalls.push({
          id: `inf-sec-${block}`,
          x: bx + 54,
          y: -3.2,
          bonus: 5000,
        });
      }
      const trMeta = tTypes[(block + 1) % tTypes.length];
      treasures.push({
        id: `inf-trc-${block}`,
        name: trMeta.name,
        type: trMeta.type,
        points: trMeta.points,
        position: [bx + 32, -3.25, 0.2],
      });
      if (block % 6 === 0) {
        healItems.push({
          id: `inf-h-${block}`,
          name: 'Fruta da Selva',
          position: [bx + 24, -3.25, 0.25],
        });
      }
    }

    if (pattern === 0) {
      // Lago com 3 jacarés + cipó
      gaps.push({ id: `inf-gap-${block}`, x: bx + 30, width: 11.5, y: -0.78, hasWater: true });
      vines.push({
        id: `inf-v-${block}`,
        anchor: [bx + 30, 7.2, 0.1],
        length: 5.8,
        phaseOffset: (block * 0.7) % 3.14,
      });
      for (let c = 0; c < 3; c++) {
        crocs.push({
          id: `inf-cr-${block}-${c}`,
          x: bx + 26.6 + c * 3.4,
          y: -0.38,
          phaseOffset: c * 1.4,
        });
      }
      rollingLogs.push({
        id: `inf-log-${block}`,
        startX: bx + 58,
        endX: bx + 40,
        y: 0.42,
        speed: 4.8 * speedScale,
        offset: block * 0.6,
      });
    } else if (pattern === 1) {
      // Abismo com cipó duplo + plataforma quebradiça
      gaps.push({ id: `inf-gap-${block}`, x: bx + 26, width: 15.5, y: -0.78, hasWater: false });
      vines.push({ id: `inf-va-${block}`, anchor: [bx + 22.5, 7.2, 0.1], length: 5.8, phaseOffset: 0.1 });
      vines.push({ id: `inf-vb-${block}`, anchor: [bx + 29.5, 7.2, 0.1], length: 5.8, phaseOffset: 2.3 });
      extraStones.push({
        id: `inf-st-${block}`,
        x: bx + 48,
        y: 1.65,
        w: 4.2,
        h: 0.45,
        type: 'stone',
        crumbling: true,
      });
      const trMeta = tTypes[block % tTypes.length];
      quicksands.push({
        id: `inf-qs-${block}`,
        x: bx + 38,
        y: 0.01,
        maxWidth: 3.6,
        period: Math.max(3.2, 4.2 - block * 0.04),
        phase: block * 0.5,
      });
      treasures.push({
        id: `inf-trs-${block}`,
        name: trMeta.name,
        type: trMeta.type,
        points: trMeta.points,
        position: [bx + 48, 2.75, 0.2],
      });
    } else if (pattern === 2) {
      // Piche + cobras + fogueira + pedra quebradiça no vão
      tarPits.push({ id: `inf-tar-${block}`, x: bx + 20, y: 0.01, baseWidth: 3.8 });
      staticLogs.push({ id: `inf-slog-${block}`, x: bx + 60, y: 0.42 });
      gaps.push({ id: `inf-gap-${block}`, x: bx + 40, width: 11.0, y: -0.78, hasWater: false });
      extraStones.push({
        id: `inf-st-${block}`,
        x: bx + 40,
        y: 0.1,
        w: 3.6,
        h: 0.45,
        type: 'stone',
        crumbling: true,
      });
      staticTraps.push({ id: `inf-snk-${block}`, x: bx + 54, y: 0.45, kind: 'snake' });
      const trMeta = tTypes[(block + 2) % tTypes.length];
      treasures.push({
        id: `inf-trs2-${block}`,
        name: trMeta.name,
        type: trMeta.type,
        points: trMeta.points,
        position: [bx + 40, 1.85, 0.2],
      });
    } else {
      // Lago rápido + fogo + morcegos
      gaps.push({ id: `inf-gap-${block}`, x: bx + 28, width: 12.5, y: -0.78, hasWater: true });
      vines.push({ id: `inf-v-${block}`, anchor: [bx + 28, 7.2, 0.1], length: 5.8, phaseOffset: 0.5 });
      for (let c = 0; c < 4; c++) {
        crocs.push({
          id: `inf-cr-${block}-${c}`,
          x: bx + 23.5 + c * 3.0,
          y: -0.38,
          phaseOffset: c * 1.2,
        });
      }
      staticTraps.push({ id: `inf-fir-${block}`, x: bx + 46, y: 0.45, kind: 'fire' });
      bats.push({
        id: `inf-bat-${block}`,
        minX: bx + 12,
        maxX: bx + 48,
        baseY: -2.4,
        speed: 3.5 * speedScale,
      });
    }
  }

  return {
    id: 99,
    name: 'Selva Infinita',
    subtitle: 'Corrida sem fim · Recorde de distância',
    totalSections,
    worldMaxX,
    timeLimit: 9999,
    biome: LEVEL_1.biome,
    rainEnabled: false,
    lightningEnabled: false,
    speedMultiplier: 1.05,
    requiredTreasures: 0,
    portalX: null,
    idolPosition: null,
    boulderChase: null,
    caveSegments,
    ladders,
    hazardGaps: gaps,
    platforms: [
      ...composeSurfaceGrass(worldMaxX, ladders, gaps, 'inf'),
      ...extraStones,
      ...buildCaveWallsAndFloors(caveSegments, 'inf'),
    ],
    vines,
    crocs,
    rollingLogs,
    staticLogs,
    tarPits,
    quicksands,
    secretWalls,
    scorpions,
    bats,
    staticTraps,
    dartTraps,
    safeCheckpoints,
    treasures,
    healItems,
    powerUps,
    boss: null,
  };
}

export const CAMPAIGN_LEVELS: LevelDefinition[] = [LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4];
export const ENDLESS_LEVEL: LevelDefinition = buildEndlessLevel();

export function getLevelData(levelId: number, gameMode: 'classic' | 'storm' | 'endless'): LevelDefinition {
  if (gameMode === 'endless') return ENDLESS_LEVEL;
  return CAMPAIGN_LEVELS.find((l) => l.id === levelId) ?? LEVEL_1;
}
