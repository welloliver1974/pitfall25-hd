import { create } from 'zustand';
import type { Language, StringKey } from '@/i18n/strings';
import { getLevelData, LevelDefinition, PowerUpType } from '@/components/game/levelData';

export type GameStatus = 'menu' | 'playing' | 'paused' | 'gameover' | 'victory';
export type GameMode = 'classic' | 'storm' | 'endless';
export type RankGrade = 'S' | 'A' | 'B' | 'C';
export type ExplorerSkin = 'classic' | 'night' | 'golden';
export type GraphicsQuality = 'high' | 'low';
export type MobileControlStyle = 'joystick' | 'dpad' | 'arrows';
export type AchievementId =
  | 'first_idol'
  | 'boss_slayer'
  | 'combo_master'
  | 'endless_500'
  | 'rank_s'
  | 'campaign_clear';

/**
 * Chaves de i18n para conquistas e skins. O texto vive em src/i18n/strings.ts
 * e e resolvido em tempo de render — trocar de idioma nao exige recarregar.
 */
export const ACHIEVEMENT_LABEL_KEYS: Record<AchievementId, StringKey> = {
  first_idol: 'achRelicHunter',
  boss_slayer: 'achGiantSlayer',
  combo_master: 'achMaxCombo',
  endless_500: 'achEndless500',
  rank_s: 'achRankS',
  campaign_clear: 'achCampaignDone',
};

export const ACHIEVEMENT_DESC_KEYS: Record<AchievementId, StringKey> = {
  first_idol: 'achRelicHunterDesc',
  boss_slayer: 'achGiantSlayerDesc',
  combo_master: 'achMaxComboDesc',
  endless_500: 'achEndless500Desc',
  rank_s: 'achRankSDesc',
  campaign_clear: 'achCampaignDoneDesc',
};

export const EXPLORER_SKINS: Array<{
  id: ExplorerSkin;
  name: string;
  tint: string;
  requiredAchievements: number;
}> = [
  { id: 'classic', name: 'skinClassic', tint: '#ffffff', requiredAchievements: 0 },
  { id: 'night', name: 'skinNight', tint: '#93c5fd', requiredAchievements: 2 },
  { id: 'golden', name: 'skinGold', tint: '#fde047', requiredAchievements: 4 },
];

export interface TreasureItem {
  id: string;
  name: string;
  type: 'money' | 'silver' | 'gold' | 'diamond';
  points: number;
  position: [number, number, number];
  collected: boolean;
}

export interface HealItem {
  id: string;
  name: string;
  position: [number, number, number];
  collected: boolean;
}

export interface PowerUpItem {
  id: string;
  type: PowerUpType;
  position: [number, number, number];
  collected: boolean;
}

export interface LeaderboardEntry {
  score: number;
  rank: RankGrade;
  mode: GameMode;
  levelId?: number;
  date: string;
}

export interface MobileInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
}

export interface MobileControlsConfig {
  opacity: number;
  scale: number;
  padX: number;
  padY: number;
  downX: number;
  downY: number;
  jumpX: number;
  jumpY: number;
}

export const DEFAULT_MOBILE_CONTROLS_CONFIG: MobileControlsConfig = {
  opacity: 0.85,
  scale: 1.0,
  padX: 12,
  padY: 80,
  downX: 78,
  downY: 84,
  jumpX: 90,
  jumpY: 81,
};

function toTreasures(level: LevelDefinition): TreasureItem[] {
  return level.treasures.map((t) => ({ ...t, collected: false }));
}

function toHealItems(level: LevelDefinition): HealItem[] {
  return level.healItems.map((h) => ({ ...h, collected: false }));
}

function toPowerUps(level: LevelDefinition): PowerUpItem[] {
  return level.powerUps.map((p) => ({ ...p, collected: false }));
}

function computeRank(
  score: number,
  lives: number,
  damageTaken: number,
  timeRemaining: number,
  timeLimit: number
): RankGrade {
  const timeFrac = timeLimit > 0 ? timeRemaining / timeLimit : 0;
  if ((lives === 3 && damageTaken <= 2 && timeFrac >= 0.55) || score >= 45000) {
    return 'S';
  }
  if ((lives >= 2 && timeFrac >= 0.4) || score >= 32000) {
    return 'A';
  }
  if ((lives >= 1 && timeFrac >= 0.2) || score >= 20000) {
    return 'B';
  }
  return 'C';
}

function saveV4Meta(achievements: AchievementId[], skin: ExplorerSkin) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('pitfall_v4_meta', JSON.stringify({ achievements, selectedSkin: skin }));
}

const INITIAL_LEVEL = getLevelData(1, 'classic');

interface GameState {
  status: GameStatus;
  gameMode: GameMode;
  currentLevelId: number;
  unlockedLevel: number;
  score: number;
  highScore: number;
  lives: number;
  health: number;
  damageTaken: number;
  timeRemaining: number;
  hasIdol: boolean;
  comboCount: number;
  comboTimer: number;
  currentDistance: number;
  endlessBestDistance: number;
  treasures: TreasureItem[];
  healItems: HealItem[];
  powerUps: PowerUpItem[];
  hasShield: boolean;
  speedTimer: number;
  magnetTimer: number;
  doubleJumpTimer: number;
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  achievements: AchievementId[];
  recentAchievement: AchievementId | null;
  selectedSkin: ExplorerSkin;
  graphicsQuality: GraphicsQuality;
  language: Language;
  setLanguage: (lang: Language) => void;
  mobileControlStyle: MobileControlStyle;
  isMuted: boolean;
  musicMuted: boolean;
  masterVolume: number;
  musicVolume: number;
  mobileControlsConfig: MobileControlsConfig;
  isEditingControls: boolean;
  shakeIntensity: number;
  invulnerableTimer: number;
  mobileInput: MobileInputState;
  resetSignal: number;
  lastRank: RankGrade | null;
  leaderboard: LeaderboardEntry[];

  setGameMode: (mode: GameMode) => void;
  selectLevel: (levelId: number) => void;
  setSelectedSkin: (skin: ExplorerSkin) => void;
  startGame: () => void;
  nextLevel: () => void;
  loadHighScore: () => void;
  togglePause: () => void;
  pauseGame: () => void;
  toggleMute: () => void;
  toggleMusicMute: () => void;
  setMasterVolume: (vol: number) => void;
  setMusicVolume: (vol: number) => void;
  updateMobileControlsConfig: (partial: Partial<MobileControlsConfig>) => void;
  resetMobileControlsConfig: () => void;
  setEditingControls: (editing: boolean) => void;
  toggleGraphicsQuality: () => void;
  toggleMobileControlStyle: () => void;
  tickTimer: (delta: number) => void;
  collectTreasure: (id: string) => { points: number; combo: number };
  collectSecretBonus: (points?: number) => void;
  collectHealItem: (id: string) => boolean;
  collectPowerUp: (id: string) => PowerUpType | null;
  consumeShield: () => void;
  activateBoss: (name: string, maxHp: number) => void;
  damageBoss: () => { defeated: boolean };
  unlockAchievement: (id: AchievementId) => void;
  clearRecentAchievement: () => void;
  collectIdol: () => void;
  completeLevel: () => void;
  updateDistance: (meters: number) => void;
  resetEndlessLap: () => void;
  damagePlayer: (pointsLoss?: number, lethal?: boolean) => void;
  decayTimers: (delta: number) => void;
  setMobileInput: (partial: Partial<MobileInputState>) => void;
}

export const useGameStore = create<GameState>((set) => ({
  status: 'menu',
  gameMode: 'classic',
  currentLevelId: 1,
  unlockedLevel: 1,
  score: 2000,
  highScore: 2000,
  lives: 3,
  health: 3,
  damageTaken: 0,
  timeRemaining: INITIAL_LEVEL.timeLimit,
  hasIdol: false,
  comboCount: 0,
  comboTimer: 0,
  currentDistance: 0,
  endlessBestDistance: 0,
  treasures: toTreasures(INITIAL_LEVEL),
  healItems: toHealItems(INITIAL_LEVEL),
  powerUps: toPowerUps(INITIAL_LEVEL),
  hasShield: false,
  speedTimer: 0,
  magnetTimer: 0,
  doubleJumpTimer: 0,
  bossActive: false,
  bossName: '',
  bossHp: 0,
  bossMaxHp: 0,
  achievements: [],
  recentAchievement: null,
  selectedSkin: 'classic',
  graphicsQuality: 'high',
  language: 'en',
  mobileControlStyle: 'joystick',
  isMuted: false,
  musicMuted: false,
  masterVolume: 0.85,
  musicVolume: 0.75,
  mobileControlsConfig: DEFAULT_MOBILE_CONTROLS_CONFIG,
  isEditingControls: false,
  shakeIntensity: 0,
  invulnerableTimer: 0,
  mobileInput: { left: false, right: false, up: false, down: false, jump: false },
  resetSignal: 0,
  lastRank: null,
  leaderboard: [],

  setGameMode: (mode) =>
    set((state) => {
      if (state.status !== 'menu') return { gameMode: mode };
      const lvl = getLevelData(state.currentLevelId, mode);
      return {
        gameMode: mode,
        timeRemaining: lvl.timeLimit,
        treasures: toTreasures(lvl),
        healItems: toHealItems(lvl),
        powerUps: toPowerUps(lvl),
      };
    }),

  selectLevel: (levelId) =>
    set((state) => {
      const clamped = Math.max(1, Math.min(4, levelId));
      if (clamped > state.unlockedLevel) return state;
      const lvl = getLevelData(clamped, state.gameMode === 'endless' ? 'classic' : state.gameMode);
      return {
        currentLevelId: clamped,
        gameMode: state.gameMode === 'endless' ? 'classic' : state.gameMode,
        timeRemaining: lvl.timeLimit,
        treasures: toTreasures(lvl),
        healItems: toHealItems(lvl),
        powerUps: toPowerUps(lvl),
      };
    }),

  setSelectedSkin: (skin) =>
    set((state) => {
      const cfg = EXPLORER_SKINS.find((s) => s.id === skin);
      if (!cfg || state.achievements.length < cfg.requiredAchievements) return state;
      saveV4Meta(state.achievements, skin);
      return { selectedSkin: skin };
    }),

  startGame: () =>
    set((state) => {
      const lvl = getLevelData(state.currentLevelId, state.gameMode);
      return {
        status: 'playing',
        score: 2000,
        lives: 3,
        health: 3,
        damageTaken: 0,
        timeRemaining: lvl.timeLimit,
        hasIdol: false,
        comboCount: 0,
        comboTimer: 0,
        currentDistance: 0,
        treasures: toTreasures(lvl),
        healItems: toHealItems(lvl),
        powerUps: toPowerUps(lvl),
        hasShield: false,
        speedTimer: 0,
        magnetTimer: 0,
        doubleJumpTimer: 0,
        bossActive: false,
        bossName: lvl.boss?.name ?? '',
        bossHp: lvl.boss?.maxHp ?? 0,
        bossMaxHp: lvl.boss?.maxHp ?? 0,
        shakeIntensity: 0,
        invulnerableTimer: 1.0,
        lastRank: null,
        resetSignal: state.resetSignal + 1,
      };
    }),

  nextLevel: () =>
    set((state) => {
      const nextId = Math.min(4, state.currentLevelId + 1);
      const lvl = getLevelData(nextId, state.gameMode === 'endless' ? 'classic' : state.gameMode);
      return {
        status: 'playing',
        currentLevelId: nextId,
        health: 3,
        damageTaken: 0,
        timeRemaining: lvl.timeLimit,
        hasIdol: false,
        comboCount: 0,
        comboTimer: 0,
        treasures: toTreasures(lvl),
        healItems: toHealItems(lvl),
        powerUps: toPowerUps(lvl),
        hasShield: false,
        speedTimer: 0,
        magnetTimer: 0,
        doubleJumpTimer: 0,
        bossActive: false,
        bossName: lvl.boss?.name ?? '',
        bossHp: lvl.boss?.maxHp ?? 0,
        bossMaxHp: lvl.boss?.maxHp ?? 0,
        shakeIntensity: 0,
        invulnerableTimer: 1.2,
        lastRank: null,
        resetSignal: state.resetSignal + 1,
      };
    }),

  loadHighScore: () =>
    set((state) => {
      if (typeof window === 'undefined') return state;
      const saved = Number(localStorage.getItem('pitfall_highscore') || '2000');
      const savedUnlocked = Number(localStorage.getItem('pitfall_campaign_v3') || '1');
      const savedBestDist = Number(localStorage.getItem('pitfall_endless_best_v3') || '0');

      let parsedBoard: LeaderboardEntry[] = state.leaderboard;
      try {
        const rawBoard = localStorage.getItem('pitfall_leaderboard_v2');
        if (rawBoard) {
          const arr = JSON.parse(rawBoard);
          if (Array.isArray(arr)) parsedBoard = arr.slice(0, 5);
        }
      } catch {
        // Ignora leaderboard corrompido
      }

      let achievements = state.achievements;
      let selectedSkin = state.selectedSkin;
      try {
        const rawMeta = localStorage.getItem('pitfall_v4_meta');
        if (rawMeta) {
          const meta = JSON.parse(rawMeta);
          if (Array.isArray(meta?.achievements)) achievements = meta.achievements;
          if (meta?.selectedSkin) selectedSkin = meta.selectedSkin;
        }
      } catch {
        // Ignora meta corrompido
      }

      // Idioma: escolha salva > idioma do navegador > ingles.
      // O jogo nasceu em portugues; o padrao agora e ingles porque o alvo
      // principal (itch.io e portais) e internacional.
      let language: Language = state.language;
      const savedLang = localStorage.getItem('pitfall_language');
      if (savedLang === 'en' || savedLang === 'pt') {
        language = savedLang;
      } else if (typeof navigator !== 'undefined') {
        const nav = (navigator.language || 'en').toLowerCase();
        language = nav.startsWith('pt') ? 'pt' : 'en';
      }

      const savedQuality = localStorage.getItem('pitfall_graphics_quality');
      const graphicsQuality: GraphicsQuality = savedQuality === 'low' ? 'low' : state.graphicsQuality;
      const savedControlStyle = localStorage.getItem('pitfall_mobile_control_style');
      const mobileControlStyle: MobileControlStyle =
        savedControlStyle === 'arrows' || savedControlStyle === 'dpad'
          ? savedControlStyle
          : 'joystick';

      let masterVolume = state.masterVolume;
      let musicVolume = state.musicVolume;
      try {
        const rawAudio = localStorage.getItem('pitfall_audio_cfg');
        if (rawAudio) {
          const audioCfg = JSON.parse(rawAudio);
          if (typeof audioCfg?.masterVolume === 'number' && Number.isFinite(audioCfg.masterVolume)) {
            masterVolume = Math.max(0, Math.min(1, audioCfg.masterVolume));
          }
          if (typeof audioCfg?.musicVolume === 'number' && Number.isFinite(audioCfg.musicVolume)) {
            musicVolume = Math.max(0, Math.min(1, audioCfg.musicVolume));
          }
        }
      } catch {
        // Ignora config de áudio corrompida
      }

      let mobileControlsConfig: MobileControlsConfig = state.mobileControlsConfig;
      try {
        const rawCtrl = localStorage.getItem('pitfall_mobile_controls_cfg');
        if (rawCtrl) {
          const parsed = JSON.parse(rawCtrl);
          if (parsed && typeof parsed === 'object') {
            const clampX = (v: unknown, def: number) =>
              typeof v === 'number' && Number.isFinite(v) ? Math.max(6, Math.min(94, v)) : def;
            const clampY = (v: unknown, def: number) =>
              typeof v === 'number' && Number.isFinite(v) ? Math.max(18, Math.min(90, v)) : def;
            mobileControlsConfig = {
              opacity:
                typeof parsed.opacity === 'number'
                  ? Math.max(0.3, Math.min(1, parsed.opacity))
                  : DEFAULT_MOBILE_CONTROLS_CONFIG.opacity,
              scale:
                typeof parsed.scale === 'number'
                  ? Math.max(0.75, Math.min(1.3, parsed.scale))
                  : DEFAULT_MOBILE_CONTROLS_CONFIG.scale,
              padX: clampX(parsed.padX, DEFAULT_MOBILE_CONTROLS_CONFIG.padX),
              padY: clampY(parsed.padY, DEFAULT_MOBILE_CONTROLS_CONFIG.padY),
              downX: clampX(parsed.downX, DEFAULT_MOBILE_CONTROLS_CONFIG.downX),
              downY: clampY(parsed.downY, DEFAULT_MOBILE_CONTROLS_CONFIG.downY),
              jumpX: clampX(parsed.jumpX, DEFAULT_MOBILE_CONTROLS_CONFIG.jumpX),
              jumpY: clampY(parsed.jumpY, DEFAULT_MOBILE_CONTROLS_CONFIG.jumpY),
            };
          }
        }
      } catch {
        // Ignora config de controles corrompida
      }

      return {
        highScore: Number.isFinite(saved) && saved > state.highScore ? saved : state.highScore,
        unlockedLevel: Number.isFinite(savedUnlocked)
          ? Math.max(1, Math.min(4, savedUnlocked))
          : state.unlockedLevel,
        endlessBestDistance: Number.isFinite(savedBestDist)
          ? Math.max(state.endlessBestDistance, savedBestDist)
          : state.endlessBestDistance,
        leaderboard: parsedBoard,
        achievements,
        selectedSkin,
        graphicsQuality,
        language,
        mobileControlStyle,
        masterVolume,
        musicVolume,
        mobileControlsConfig,
      };
    }),

  togglePause: () =>
    set((state) => {
      if (state.status === 'playing') return { status: 'paused' };
      if (state.status === 'paused') return { status: 'playing' };
      return state;
    }),

  pauseGame: () =>
    set((state) => (state.status === 'playing' ? { status: 'paused' } : state)),

  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  toggleMusicMute: () => set((state) => ({ musicMuted: !state.musicMuted })),

  setMasterVolume: (vol) =>
    set((state) => {
      const next = Math.max(0, Math.min(1, vol));
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'pitfall_audio_cfg',
          JSON.stringify({ masterVolume: next, musicVolume: state.musicVolume })
        );
      }
      return { masterVolume: next };
    }),

  setMusicVolume: (vol) =>
    set((state) => {
      const next = Math.max(0, Math.min(1, vol));
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'pitfall_audio_cfg',
          JSON.stringify({ masterVolume: state.masterVolume, musicVolume: next })
        );
      }
      return { musicVolume: next };
    }),

  updateMobileControlsConfig: (partial) =>
    set((state) => {
      const next: MobileControlsConfig = {
        ...state.mobileControlsConfig,
        ...partial,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_mobile_controls_cfg', JSON.stringify(next));
      }
      return { mobileControlsConfig: next };
    }),

  resetMobileControlsConfig: () =>
    set(() => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'pitfall_mobile_controls_cfg',
          JSON.stringify(DEFAULT_MOBILE_CONTROLS_CONFIG)
        );
      }
      return { mobileControlsConfig: DEFAULT_MOBILE_CONTROLS_CONFIG };
    }),

  setEditingControls: (editing) => set({ isEditingControls: editing }),

  setLanguage: (lang) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('pitfall_language', lang);
      } catch {
        // Storage bloqueado (modo privado) — a escolha vale só nesta sessão
      }
    }
    set({ language: lang });
  },

  toggleGraphicsQuality: () =>
    set((state) => {
      const next: GraphicsQuality = state.graphicsQuality === 'high' ? 'low' : 'high';
      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_graphics_quality', next);
      }
      return { graphicsQuality: next };
    }),

  toggleMobileControlStyle: () =>
    set((state) => {
      const next: MobileControlStyle =
        state.mobileControlStyle === 'joystick'
          ? 'dpad'
          : state.mobileControlStyle === 'dpad'
            ? 'arrows'
            : 'joystick';
      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_mobile_control_style', next);
      }
      return { mobileControlStyle: next };
    }),

  tickTimer: (delta) =>
    set((state) => {
      if (state.status !== 'playing') return state;
      const nextComboTimer = Math.max(0, state.comboTimer - delta);
      const nextComboCount = nextComboTimer > 0 ? state.comboCount : 0;
      const nextSpeed = Math.max(0, state.speedTimer - delta);
      const nextMagnet = Math.max(0, state.magnetTimer - delta);
      const nextDouble = Math.max(0, state.doubleJumpTimer - delta);

      if (state.gameMode === 'endless') {
        return {
          comboTimer: nextComboTimer,
          comboCount: nextComboCount,
          speedTimer: nextSpeed,
          magnetTimer: nextMagnet,
          doubleJumpTimer: nextDouble,
        };
      }

      const next = state.timeRemaining - delta;
      if (next <= 0) {
        return {
          timeRemaining: 0,
          comboTimer: nextComboTimer,
          comboCount: nextComboCount,
          speedTimer: nextSpeed,
          magnetTimer: nextMagnet,
          doubleJumpTimer: nextDouble,
          status: 'gameover',
        };
      }
      return {
        timeRemaining: next,
        comboTimer: nextComboTimer,
        comboCount: nextComboCount,
        speedTimer: nextSpeed,
        magnetTimer: nextMagnet,
        doubleJumpTimer: nextDouble,
      };
    }),

  collectTreasure: (id) => {
    let result = { points: 0, combo: 1 };
    set((state) => {
      const target = state.treasures.find((t) => t.id === id);
      if (!target || target.collected) return state;

      const updated = state.treasures.map((t) =>
        t.id === id ? { ...t, collected: true } : t
      );

      const nextCombo = state.comboTimer > 0 ? state.comboCount + 1 : 1;
      const comboMult = nextCombo >= 4 ? 2.0 : nextCombo >= 2 ? 1.5 : 1.0;
      const modeMult = state.gameMode === 'storm' ? 1.25 : 1.0;
      const earnedPoints = Math.round(target.points * modeMult * comboMult);
      result = { points: earnedPoints, combo: nextCombo };

      const newScore = state.score + earnedPoints;
      const newHigh = Math.max(state.highScore, newScore);

      let achievements = state.achievements;
      let recentAchievement = state.recentAchievement;
      if (nextCombo >= 4 && !achievements.includes('combo_master')) {
        achievements = [...achievements, 'combo_master'];
        recentAchievement = 'combo_master';
        saveV4Meta(achievements, state.selectedSkin);
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_highscore', String(newHigh));
      }

      return {
        treasures: updated,
        score: newScore,
        highScore: newHigh,
        comboCount: nextCombo,
        comboTimer: 12,
        achievements,
        recentAchievement,
      };
    });
    return result;
  },

  collectSecretBonus: (points = 5000) =>
    set((state) => {
      const nextScore = state.score + points;
      const nextHigh = Math.max(state.highScore, nextScore);
      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_highscore', String(nextHigh));
      }
      return {
        score: nextScore,
        highScore: nextHigh,
        shakeIntensity: 0.25,
      };
    }),

  collectHealItem: (id) => {
    let healed = false;
    set((state) => {
      const target = state.healItems.find((h) => h.id === id);
      if (!target || target.collected) return state;

      const updated = state.healItems.map((h) =>
        h.id === id ? { ...h, collected: true } : h
      );

      if (state.health < 3) {
        healed = true;
        return {
          healItems: updated,
          health: Math.min(3, state.health + 1),
        };
      }

      const nextScore = state.score + 500;
      const nextHigh = Math.max(state.highScore, nextScore);
      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_highscore', String(nextHigh));
      }
      return {
        healItems: updated,
        score: nextScore,
        highScore: nextHigh,
      };
    });
    return healed;
  },

  collectPowerUp: (id) => {
    let picked: PowerUpType | null = null;
    set((state) => {
      const target = state.powerUps.find((p) => p.id === id);
      if (!target || target.collected) return state;
      picked = target.type;
      const updated = state.powerUps.map((p) =>
        p.id === id ? { ...p, collected: true } : p
      );

      return {
        powerUps: updated,
        hasShield: target.type === 'shield' ? true : state.hasShield,
        speedTimer: target.type === 'speed' ? 14 : state.speedTimer,
        magnetTimer: target.type === 'magnet' ? 16 : state.magnetTimer,
        doubleJumpTimer: target.type === 'doublejump' ? 18 : state.doubleJumpTimer,
      };
    });
    return picked;
  },

  consumeShield: () =>
    set({
      hasShield: false,
      invulnerableTimer: 1.4,
      shakeIntensity: 0.28,
    }),

  activateBoss: (name, maxHp) =>
    set((state) => {
      if (state.bossActive || state.bossHp <= 0) return state;
      return {
        bossActive: true,
        bossName: name,
        bossMaxHp: maxHp,
      };
    }),

  damageBoss: () => {
    let defeated = false;
    set((state) => {
      if (!state.bossActive || state.bossHp <= 0) return state;
      const nextHp = state.bossHp - 1;
      if (nextHp <= 0) {
        defeated = true;
        const newScore = state.score + 5000;
        const newHigh = Math.max(state.highScore, newScore);
        let achievements = state.achievements;
        let recentAchievement = state.recentAchievement;
        if (!achievements.includes('boss_slayer')) {
          achievements = [...achievements, 'boss_slayer'];
          recentAchievement = 'boss_slayer';
          saveV4Meta(achievements, state.selectedSkin);
        }
        if (typeof window !== 'undefined') {
          localStorage.setItem('pitfall_highscore', String(newHigh));
        }
        return {
          bossHp: 0,
          bossActive: false,
          score: newScore,
          highScore: newHigh,
          achievements,
          recentAchievement,
          shakeIntensity: 0.55,
        };
      }
      return {
        bossHp: nextHp,
        shakeIntensity: 0.3,
      };
    });
    return { defeated };
  },

  unlockAchievement: (id) =>
    set((state) => {
      if (state.achievements.includes(id)) return state;
      const next = [...state.achievements, id];
      saveV4Meta(next, state.selectedSkin);
      return {
        achievements: next,
        recentAchievement: id,
      };
    }),

  clearRecentAchievement: () => set({ recentAchievement: null }),

  collectIdol: () =>
    set((state) => {
      if (state.hasIdol) return state;
      const newScore = state.score + 5000;
      const newHigh = Math.max(state.highScore, newScore);
      let achievements = state.achievements;
      let recentAchievement = state.recentAchievement;
      if (!achievements.includes('first_idol')) {
        achievements = [...achievements, 'first_idol'];
        recentAchievement = 'first_idol';
        saveV4Meta(achievements, state.selectedSkin);
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_highscore', String(newHigh));
      }
      return {
        hasIdol: true,
        score: newScore,
        highScore: newHigh,
        achievements,
        recentAchievement,
      };
    }),

  completeLevel: () =>
    set((state) => {
      if (state.status !== 'playing') return state;
      const lvl = getLevelData(state.currentLevelId, state.gameMode);
      const modeMult = state.gameMode === 'storm' ? 1.25 : 1.0;
      const timeBonus = Math.floor(state.timeRemaining * 5 * modeMult);
      const newScore = state.score + timeBonus + 3000;
      const newHigh = Math.max(state.highScore, newScore);
      const nextRank = computeRank(
        newScore,
        state.lives,
        state.damageTaken,
        state.timeRemaining,
        lvl.timeLimit
      );
      const nextUnlocked = Math.max(state.unlockedLevel, Math.min(4, state.currentLevelId + 1));

      let achievements = [...state.achievements];
      let recentAchievement = state.recentAchievement;
      if (nextRank === 'S' && !achievements.includes('rank_s')) {
        achievements.push('rank_s');
        recentAchievement = 'rank_s';
      }
      if (state.currentLevelId >= 4 && !achievements.includes('campaign_clear')) {
        achievements.push('campaign_clear');
        recentAchievement = 'campaign_clear';
      }
      saveV4Meta(achievements, state.selectedSkin);

      const d = new Date();
      const dateStr = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      const nextBoard = [
        ...state.leaderboard,
        {
          score: newScore,
          rank: nextRank,
          mode: state.gameMode,
          levelId: state.currentLevelId,
          date: dateStr,
        },
      ]
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      if (typeof window !== 'undefined') {
        localStorage.setItem('pitfall_highscore', String(newHigh));
        localStorage.setItem('pitfall_campaign_v3', String(nextUnlocked));
        localStorage.setItem('pitfall_leaderboard_v2', JSON.stringify(nextBoard));
      }

      return {
        score: newScore,
        highScore: newHigh,
        lastRank: nextRank,
        unlockedLevel: nextUnlocked,
        leaderboard: nextBoard,
        achievements,
        recentAchievement,
        status: 'victory',
      };
    }),

  updateDistance: (meters) =>
    set((state) => {
      const nextDist = Math.max(state.currentDistance, Math.floor(meters));
      if (nextDist === state.currentDistance) return state;
      const best = Math.max(state.endlessBestDistance, nextDist);

      let achievements = state.achievements;
      let recentAchievement = state.recentAchievement;
      if (nextDist >= 500 && !achievements.includes('endless_500')) {
        achievements = [...achievements, 'endless_500'];
        recentAchievement = 'endless_500';
        saveV4Meta(achievements, state.selectedSkin);
      }

      if (typeof window !== 'undefined' && best > state.endlessBestDistance) {
        localStorage.setItem('pitfall_endless_best_v3', String(best));
      }
      return {
        currentDistance: nextDist,
        endlessBestDistance: best,
        achievements,
        recentAchievement,
      };
    }),

  resetEndlessLap: () =>
    set((state) => {
      const lvl = getLevelData(state.currentLevelId, 'endless');
      return {
        treasures: toTreasures(lvl),
        healItems: toHealItems(lvl),
        powerUps: toPowerUps(lvl),
      };
    }),

  damagePlayer: (pointsLoss = 250, lethal = false) =>
    set((state) => {
      if (state.status !== 'playing') return state;
      if (!lethal && state.invulnerableTimer > 0) return state;

      const nextScore = Math.max(0, state.score - pointsLoss);
      const nextDamage = state.damageTaken + 1;

      if (lethal || state.health <= 1) {
        const nextLives = state.lives - 1;
        if (nextLives <= 0) {
          const best = Math.max(state.endlessBestDistance, state.currentDistance);
          if (typeof window !== 'undefined' && state.gameMode === 'endless') {
            localStorage.setItem('pitfall_endless_best_v3', String(best));
          }
          return {
            lives: 0,
            health: 0,
            damageTaken: nextDamage,
            score: nextScore,
            comboCount: 0,
            comboTimer: 0,
            endlessBestDistance: best,
            status: 'gameover',
            shakeIntensity: 0.7,
          };
        }
        return {
          lives: nextLives,
          health: 3,
          damageTaken: nextDamage,
          score: nextScore,
          comboCount: 0,
          comboTimer: 0,
          bossActive: false,
          invulnerableTimer: 2.0,
          shakeIntensity: 0.6,
          resetSignal: state.resetSignal + 1,
        };
      }

      return {
        health: state.health - 1,
        damageTaken: nextDamage,
        score: nextScore,
        comboCount: 0,
        comboTimer: 0,
        invulnerableTimer: 1.5,
        shakeIntensity: 0.45,
      };
    }),

  decayTimers: (delta) =>
    set((state) => {
      if (state.shakeIntensity <= 0 && state.invulnerableTimer <= 0) {
        return state;
      }
      return {
        shakeIntensity: Math.max(0, state.shakeIntensity - delta * 2.2),
        invulnerableTimer: Math.max(0, state.invulnerableTimer - delta),
      };
    }),

  setMobileInput: (partial) =>
    set((state) => ({
      mobileInput: { ...state.mobileInput, ...partial },
    })),
}));
