'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Pause,
  Play,
  RotateCcw,
  Compass,
  MapPin,
  AlertTriangle,
  CloudLightning,
  Sun,
  Infinity as InfinityIcon,
  Trophy,
  Lock,
  Sparkles,
  ArrowRight,
  Flame,
  Shield,
  Zap,
  Magnet,
  Feather,
  Skull,
  Award,
  CheckCircle2,
  X,
  SlidersHorizontal,
  Move,
} from 'lucide-react';
import {
  ACHIEVEMENT_LABEL_KEYS,
  ACHIEVEMENT_DESC_KEYS,
  AchievementId,
  EXPLORER_SKINS,
  useGameStore,
  TreasureItem,
  RankGrade,
} from '@/store/gameStore';
import { soundEngine } from '@/utils/soundEngine';
import { vfxBus } from '@/utils/vfxBus';
import { CAMPAIGN_LEVELS, getLevelData, SECTION_WIDTH } from './levelData';
import { strings, getLevelName, getLevelSubtitle, getBossName, type Strings } from '@/i18n/strings';

const TreasureBadgeIcon: React.FC<{ type: TreasureItem['type'] }> = ({ type }) => {
  if (type === 'money') {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
        <path d="M9 3h6l-1 3h-4L9 3z" fill="#b45309" />
        <path
          d="M7 7c-1.8 2.2-3 5.4-3 8.5C4 19 7.2 21 12 21s8-2 8-5.5c0-3.1-1.2-6.3-3-8.5H7z"
          fill="#d97706"
          stroke="#fde68a"
          strokeWidth="1.2"
        />
        <text x="12" y="16.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fef3c7">
          $
        </text>
      </svg>
    );
  }
  if (type === 'silver') {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
        <polygon points="4,17 7,12 15,12 13,17" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="1" />
        <polygon points="10,17 13,12 20,12 18,17" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1" />
        <polygon points="7,12 10,7 17,7 15,12" fill="#f1f5f9" stroke="#ffffff" strokeWidth="1" />
      </svg>
    );
  }
  if (type === 'gold') {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
        <polygon points="4,17 7,12 15,12 13,17" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
        <polygon points="10,17 13,12 20,12 18,17" fill="#ca8a04" stroke="#fde047" strokeWidth="1" />
        <polygon points="7,12 10,7 17,7 15,12" fill="#facc15" stroke="#fef9c3" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="15" r="5" fill="none" stroke="#facc15" strokeWidth="2.4" />
      <polygon points="12,3 17,7.5 12,11.5 7,7.5" fill="#22d3ee" stroke="#cffafe" strokeWidth="1" />
    </svg>
  );
};

const RANK_STYLE: Record<RankGrade, string> = {
  S: 'border-amber-300 bg-amber-400/20 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.35)]',
  A: 'border-emerald-400 bg-emerald-400/20 text-emerald-300',
  B: 'border-sky-400 bg-sky-400/20 text-sky-300',
  C: 'border-zinc-400 bg-zinc-400/20 text-zinc-200',
};

export const HUD: React.FC = () => {
  const status = useGameStore((s) => s.status);
  const gameMode = useGameStore((s) => s.gameMode);
  const currentLevelId = useGameStore((s) => s.currentLevelId);
  const unlockedLevel = useGameStore((s) => s.unlockedLevel);
  const score = useGameStore((s) => s.score);
  const highScore = useGameStore((s) => s.highScore);
  const lives = useGameStore((s) => s.lives);
  const health = useGameStore((s) => s.health);
  const timeRemaining = useGameStore((s) => s.timeRemaining);
  const hasIdol = useGameStore((s) => s.hasIdol);
  const comboCount = useGameStore((s) => s.comboCount);
  const comboTimer = useGameStore((s) => s.comboTimer);
  const currentDistance = useGameStore((s) => s.currentDistance);
  const endlessBestDistance = useGameStore((s) => s.endlessBestDistance);
  const treasures = useGameStore((s) => s.treasures);
  const hasShield = useGameStore((s) => s.hasShield);
  const speedTimer = useGameStore((s) => s.speedTimer);
  const magnetTimer = useGameStore((s) => s.magnetTimer);
  const doubleJumpTimer = useGameStore((s) => s.doubleJumpTimer);
  const bossActive = useGameStore((s) => s.bossActive);
  const bossName = useGameStore((s) => s.bossName);
  const bossHp = useGameStore((s) => s.bossHp);
  const bossMaxHp = useGameStore((s) => s.bossMaxHp);
  const achievements = useGameStore((s) => s.achievements);
  const recentAchievement = useGameStore((s) => s.recentAchievement);
  const selectedSkin = useGameStore((s) => s.selectedSkin);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const language = useGameStore((s) => s.language);
  const t: Strings = strings[language];
  const mobileControlStyle = useGameStore((s) => s.mobileControlStyle);
  const isMuted = useGameStore((s) => s.isMuted);
  const musicMuted = useGameStore((s) => s.musicMuted);
  const masterVolume = useGameStore((s) => s.masterVolume);
  const musicVolume = useGameStore((s) => s.musicVolume);
  const mobileControlsConfig = useGameStore((s) => s.mobileControlsConfig);
  const isEditingControls = useGameStore((s) => s.isEditingControls);
  const lastRank = useGameStore((s) => s.lastRank);
  const leaderboard = useGameStore((s) => s.leaderboard);
  const setGameMode = useGameStore((s) => s.setGameMode);
  const selectLevel = useGameStore((s) => s.selectLevel);
  const setSelectedSkin = useGameStore((s) => s.setSelectedSkin);
  const clearRecentAchievement = useGameStore((s) => s.clearRecentAchievement);
  const startGame = useGameStore((s) => s.startGame);
  const nextLevel = useGameStore((s) => s.nextLevel);
  const loadHighScore = useGameStore((s) => s.loadHighScore);
  const togglePause = useGameStore((s) => s.togglePause);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const toggleMusicMute = useGameStore((s) => s.toggleMusicMute);
  const setMasterVolume = useGameStore((s) => s.setMasterVolume);
  const setMusicVolume = useGameStore((s) => s.setMusicVolume);
  const updateMobileControlsConfig = useGameStore((s) => s.updateMobileControlsConfig);
  const resetMobileControlsConfig = useGameStore((s) => s.resetMobileControlsConfig);
  const setEditingControls = useGameStore((s) => s.setEditingControls);
  const toggleGraphicsQuality = useGameStore((s) => s.toggleGraphicsQuality);
  const setLanguage = useGameStore((s) => s.setLanguage);
  const toggleMobileControlStyle = useGameStore((s) => s.toggleMobileControlStyle);

  const level = useMemo(() => getLevelData(currentLevelId, gameMode), [currentLevelId, gameMode]);

  const playerMarkerRef = useRef<HTMLDivElement>(null);
  const biomeLabelRef = useRef<HTMLSpanElement>(null);
  const logWarningRef = useRef<HTMLDivElement>(null);
  const screenFlashRef = useRef<HTMLDivElement>(null);
  const lastClockTickSecRef = useRef<number>(-1);
  const [showStageBanner, setShowStageBanner] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const resetSignal = useGameStore((s) => s.resetSignal);

  useEffect(() => {
    if (status !== 'playing') {
      setShowStageBanner(false);
      return;
    }
    setShowStageBanner(true);
    const id = setTimeout(() => setShowStageBanner(false), 2600);
    return () => clearTimeout(id);
  }, [status, currentLevelId, gameMode, resetSignal]);

  useEffect(() => {
    if (status !== 'playing' || gameMode === 'endless' || timeRemaining > 30 || timeRemaining <= 0) {
      lastClockTickSecRef.current = -1;
      return;
    }
    const wholeSec = Math.ceil(timeRemaining);
    if (wholeSec !== lastClockTickSecRef.current) {
      lastClockTickSecRef.current = wholeSec;
      soundEngine.playClockTick();
    }
  }, [status, gameMode, timeRemaining]);

  useEffect(() => {
    loadHighScore();
  }, [loadHighScore]);

  // Auto-pausa + suspensão de áudio quando a janela ou aba vai para segundo plano
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        pauseGame();
        soundEngine.suspend();
      } else {
        soundEngine.resume();
      }
    };
    const onBlur = () => pauseGame();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }, [pauseGame]);

  useEffect(() => {
    soundEngine.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    soundEngine.setMusicMuted(musicMuted);
  }, [musicMuted]);

  useEffect(() => {
    soundEngine.setMasterVolume(masterVolume);
  }, [masterVolume]);

  useEffect(() => {
    soundEngine.setMusicVolume(musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    if (status === 'victory') {
      soundEngine.playVictory();
    } else if (status === 'gameover') {
      soundEngine.playGameOver();
    }
  }, [status]);

  useEffect(() => {
    if (!recentAchievement) return;
    const id = setTimeout(() => clearRecentAchievement(), 3500);
    return () => clearTimeout(id);
  }, [recentAchievement, clearRecentAchievement]);

  // Atualiza marcador do explorador no minimapa, distância e alerta de tronco sem re-renders
  useEffect(() => {
    if (status !== 'playing') return;
    let rafId = 0;

    const updateHudLive = () => {
      const pct = Math.max(0, Math.min(100, (vfxBus.playerX / level.worldMaxX) * 100));
      const inCave = vfxBus.playerY < -1.5;
      const screenNum = Math.min(
        level.totalSections,
        Math.max(1, Math.floor(vfxBus.playerX / SECTION_WIDTH) + 1)
      );

      if (playerMarkerRef.current) {
        playerMarkerRef.current.style.left = `${pct}%`;
        playerMarkerRef.current.style.top = inCave ? '74%' : '26%';
      }
      if (biomeLabelRef.current) {
        if (gameMode === 'endless') {
          biomeLabelRef.current.textContent = `${vfxBus.playerDistance}m · ${
            inCave ? t.biomeCave : t.biomeJungle
          }`;
        } else {
          biomeLabelRef.current.textContent = `${t.stageLine(level.id, level.totalSections).replace(
            `1/${level.totalSections}`,
            `${screenNum}/${level.totalSections}`
          )} · ${inCave ? t.biomeCave : t.biomeJungle}`;
        }
      }
      if (logWarningRef.current) {
        logWarningRef.current.style.opacity = vfxBus.incomingLogWarning ? '1' : '0';
        logWarningRef.current.style.transform = vfxBus.incomingLogWarning
          ? 'translateX(0)'
          : 'translateX(12px)';
      }
      if (screenFlashRef.current) {
        if (vfxBus.screenFlashIntensity > 0.005) {
          screenFlashRef.current.style.background = `radial-gradient(circle at center, transparent 42%, ${vfxBus.screenFlashColor} 100%)`;
          screenFlashRef.current.style.opacity = String(vfxBus.screenFlashIntensity);
          vfxBus.screenFlashIntensity = Math.max(0, vfxBus.screenFlashIntensity - 0.045);
        } else {
          screenFlashRef.current.style.opacity = '0';
        }
      }
      rafId = requestAnimationFrame(updateHudLive);
    };

    rafId = requestAnimationFrame(updateHudLive);
    return () => cancelAnimationFrame(rafId);
  }, [status, level.worldMaxX, level.totalSections, level.id, gameMode, t]);

  const handleStart = () => {
    setShowAchievementsModal(false);
    setShowSettingsModal(false);
    soundEngine.startAmbience();
    soundEngine.playStartFanfare();
    startGame();
  };

  const handleNextLevel = () => {
    soundEngine.startAmbience();
    soundEngine.playStartFanfare();
    nextLevel();
  };

  const collectedCount = treasures.filter((t) => t.collected).length;
  const portalUnlocked = Boolean(
    hasIdol &&
      collectedCount >= level.requiredTreasures &&
      (!level.boss || bossHp <= 0)
  );
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = Math.floor(timeRemaining % 60);
  const formattedTime =
    gameMode === 'endless'
      ? 'INF'
      : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const types: TreasureItem['type'][] = ['money', 'silver', 'gold', 'diamond'];
  const comboMultLabel = comboCount >= 4 ? 'x2.0' : comboCount >= 2 ? 'x1.5' : null;
  const controlLabel =
    mobileControlStyle === 'joystick' ? 'Joystick' : mobileControlStyle === 'dpad' ? 'D-Pad' : t.ctrlArrows;

  return (
    <>
      <div ref={screenFlashRef} className="pointer-events-none fixed inset-0 z-10 opacity-0" />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 pt-[max(0.375rem,env(safe-area-inset-top))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:p-5">
        {/* Barra Superior de Expedição */}
        <div className="flex flex-nowrap items-start justify-between gap-1.5 sm:gap-2">
          {/* Placar + Tesouros + Combo + Ídolo */}
          <div className="flex shrink-0 flex-col gap-1.5 rounded-xl border border-amber-500/40 bg-stone-950/75 px-4 py-2 shadow-lg backdrop-blur-md [@media(max-height:520px)]:gap-0.5 [@media(max-height:520px)]:px-2 [@media(max-height:520px)]:py-1">
            <div className="flex items-baseline gap-2.5 [@media(max-height:520px)]:gap-1.5">
              <div className="text-xl font-black tracking-wider text-amber-400 drop-shadow sm:text-2xl [@media(max-height:520px)]:text-sm">
                {score.toLocaleString('en-US')}
              </div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-amber-200/70 [@media(max-height:520px)]:text-[9px]">
                REC {highScore.toLocaleString('en-US')}
              </div>
              {comboMultLabel && comboTimer > 0 && (
                <span className="flex items-center gap-0.5 rounded bg-orange-500/25 px-1.5 py-0.5 text-[10px] font-black text-orange-300 [@media(max-height:520px)]:px-1 [@media(max-height:520px)]:py-0 [@media(max-height:520px)]:text-[9px]">
                  <Flame className="h-3 w-3" /> {comboMultLabel}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 border-t border-amber-500/20 pt-1 [@media(max-height:520px)]:gap-1 [@media(max-height:520px)]:pt-0.5">
              {gameMode !== 'endless' ? (
                <>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider [@media(max-height:520px)]:text-[10px] ${
                      collectedCount >= level.requiredTreasures
                        ? 'text-emerald-300'
                        : 'text-amber-200'
                    }`}
                  >
                    {collectedCount}/{level.requiredTreasures}
                  </span>
                  <span
                    className={`flex items-center gap-0.5 rounded px-1 py-0.5 text-[10px] font-bold [@media(max-height:520px)]:py-0 [@media(max-height:520px)]:text-[9px] ${
                      hasIdol
                        ? 'bg-amber-400/25 text-amber-300'
                        : 'bg-white/5 text-zinc-400'
                    }`}
                    title={hasIdol ? t.hudIdolFound : t.hudIdolMissing}
                  >
                    {hasIdol ? (
                      <Sparkles className="h-2.5 w-2.5 text-amber-300" />
                    ) : (
                      <Lock className="h-2.5 w-2.5" />
                    )}
                    {t.hudIdol}
                  </span>
                </>
              ) : (
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 [@media(max-height:520px)]:text-[10px]">
                  {collectedCount}
                </span>
              )}

              <div className="flex items-center gap-1.5 [@media(max-height:520px)]:gap-1">
                {types.map((tp) => {
                  const items = treasures.filter((t) => t.type === tp);
                  const got = items.filter((t) => t.collected).length;
                  return (
                    <div
                      key={tp}
                      className={`flex items-center gap-0.5 rounded-md px-1 py-0.5 text-[10px] font-bold [@media(max-height:520px)]:px-0.5 [@media(max-height:520px)]:py-0 [@media(max-height:520px)]:text-[9px] ${
                        got === items.length && items.length > 0
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/5 text-amber-100/90'
                      }`}
                    >
                      <TreasureBadgeIcon type={tp} />
                      <span>{got}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Relógio + Minimapa Linear Dinâmico */}
          <div className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl border border-amber-500/40 bg-stone-950/75 px-4 py-2 shadow-lg backdrop-blur-md [@media(max-height:520px)]:gap-1 [@media(max-height:520px)]:px-2 [@media(max-height:520px)]:py-1">
            <div className="flex items-center gap-2 [@media(max-height:520px)]:gap-1">
              <span
                className={`text-lg font-black tracking-widest sm:text-xl [@media(max-height:520px)]:text-sm ${
                  gameMode !== 'endless' && timeRemaining <= 30 && timeRemaining > 0
                    ? 'animate-pulse text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.65)]'
                    : 'text-amber-300'
                }`}
              >
                {formattedTime}
              </span>
              {status === 'playing' && (
                <span
                  ref={biomeLabelRef}
                  className="flex items-center gap-1 whitespace-nowrap rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-200 [@media(max-height:520px)]:px-1.5 [@media(max-height:520px)]:py-0 [@media(max-height:520px)]:text-[9px]"
                >
                  {gameMode === 'endless'
                    ? t.endlessBiomeLabel
                    : t.stageLineBiome(level.id, level.totalSections)}
                </span>
              )}
              {(gameMode === 'storm' || level.lightningEnabled) && (
                <span className="flex items-center gap-1 rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300 [@media(max-height:520px)]:px-1 [@media(max-height:520px)]:py-0 [@media(max-height:520px)]:text-[9px]">
                  <CloudLightning className="h-3 w-3" />
                </span>
              )}
            </div>

            <div className="relative h-6 w-48 overflow-hidden rounded-md border border-amber-500/25 bg-black/50 sm:w-64 [@media(max-height:520px)]:h-4 [@media(max-height:520px)]:w-28 sm:[@media(max-height:520px)]:w-36">
              <div className="absolute left-0 right-0 top-[30%] h-[1px] bg-emerald-500/35" />
              <div className="absolute left-0 right-0 top-[74%] h-[1px] bg-amber-700/40" />

              {treasures.map((tr) => {
                const leftPct = Math.max(2, Math.min(97, (tr.position[0] / level.worldMaxX) * 100));
                const inCave = tr.position[1] < -1.5;
                return (
                  <div
                    key={tr.id}
                    style={{ left: `${leftPct}%`, top: inCave ? '74%' : '30%' }}
                    className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                      tr.collected
                        ? 'bg-emerald-400/30'
                        : tr.type === 'diamond'
                          ? 'bg-cyan-300'
                          : 'bg-amber-400'
                    }`}
                  />
                );
              })}

              {/* Marcador do Ídolo Maia no minimapa */}
              {level.idolPosition && (
                <div
                  style={{
                    left: `${Math.max(2, Math.min(97, (level.idolPosition[0] / level.worldMaxX) * 100))}%`,
                    top: '74%',
                  }}
                  className={`absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 ${
                    hasIdol
                      ? 'bg-emerald-400/40'
                      : 'bg-yellow-300 ring-1 ring-amber-500 shadow-[0_0_6px_#fde047]'
                  }`}
                />
              )}

              {/* Marcador do Portal Maia */}
              {level.portalX !== null && (
                <div
                  style={{ left: '98.5%', top: '30%' }}
                  className={`absolute h-3 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-sm ${
                    portalUnlocked ? 'bg-teal-300 shadow-[0_0_6px_#2dd4bf]' : 'bg-rose-400/80'
                  }`}
                />
              )}

              <div
                ref={playerMarkerRef}
                style={{ left: '1%', top: '26%' }}
                className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-amber-400 shadow-[0_0_8px_#fff]"
              />
            </div>
          </div>

          {/* Saúde, Vidas e Controles */}
          <div className="flex shrink-0 items-center gap-3 rounded-xl border border-amber-500/40 bg-stone-950/75 px-4 py-2 shadow-lg backdrop-blur-md [@media(max-height:520px)]:gap-1.5 [@media(max-height:520px)]:px-2 [@media(max-height:520px)]:py-1">
            <div className="flex items-center gap-1.5 [@media(max-height:520px)]:gap-0.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`text-lg transition-transform [@media(max-height:520px)]:text-sm ${
                    idx < health ? 'scale-100 text-rose-500' : 'scale-75 text-zinc-600'
                  }`}
                >
                  ♥
                </span>
              ))}
            </div>

            <div className="flex items-center gap-1.5 border-l border-amber-500/20 pl-3 [@media(max-height:520px)]:gap-1 [@media(max-height:520px)]:pl-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-700 text-xs font-bold text-amber-100 ring-2 ring-amber-400 [@media(max-height:520px)]:h-5 [@media(max-height:520px)]:w-5">
                <MapPin className="h-3.5 w-3.5 text-amber-200 [@media(max-height:520px)]:h-3 [@media(max-height:520px)]:w-3" />
              </div>
              <span className="text-lg font-extrabold text-white [@media(max-height:520px)]:text-sm">
                x{lives}
              </span>
            </div>

            <div className="pointer-events-auto ml-1 flex items-center gap-1.5 [@media(max-height:520px)]:ml-0.5 [@media(max-height:520px)]:gap-1">
              <button
                onClick={toggleMusicMute}
                title={musicMuted ? t.hudMusicOn : t.hudMusicOff}
                className={`rounded-lg p-2 transition [@media(max-height:520px)]:p-1.5 ${
                  musicMuted || isMuted
                    ? 'bg-white/5 text-zinc-500 hover:bg-white/10'
                    : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                }`}
                aria-label="Alternar música"
              >
                <Music className="h-4 w-4" />
              </button>
              <button
                onClick={toggleMute}
                title={isMuted ? t.hudSoundOn : t.hudSoundOff}
                className="rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20 [@media(max-height:520px)]:p-1.5"
                aria-label="Alternar som"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              {status === 'playing' || status === 'paused' ? (
                <button
                  onClick={togglePause}
                  className="rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20 [@media(max-height:520px)]:p-1.5"
                  aria-label="Pausar"
                >
                  {status === 'paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Power-ups Ativos, Barra do Chefe & Toast de Conquista */}
        {status === 'playing' && (
          <div className="mt-1.5 flex flex-col items-center gap-1.5">
            {(hasShield || speedTimer > 0 || magnetTimer > 0 || doubleJumpTimer > 0) && (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {hasShield && (
                  <span className="flex items-center gap-1 rounded-full border border-sky-400/50 bg-sky-950/80 px-2 py-0.5 text-[10px] font-bold text-sky-300 shadow">
                    <Shield className="h-3 w-3" /> {t.hudShield}
                  </span>
                )}
                {speedTimer > 0 && (
                  <span className="flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-950/80 px-2 py-0.5 text-[10px] font-bold text-amber-300 shadow">
                    <Zap className="h-3 w-3" /> {Math.ceil(speedTimer)}s
                  </span>
                )}
                {magnetTimer > 0 && (
                  <span className="flex items-center gap-1 rounded-full border border-pink-400/50 bg-pink-950/80 px-2 py-0.5 text-[10px] font-bold text-pink-300 shadow">
                    <Magnet className="h-3 w-3" /> {Math.ceil(magnetTimer)}s
                  </span>
                )}
                {doubleJumpTimer > 0 && (
                  <span className="flex items-center gap-1 rounded-full border border-lime-400/50 bg-lime-950/80 px-2 py-0.5 text-[10px] font-bold text-lime-300 shadow">
                    <Feather className="h-3 w-3" /> {Math.ceil(doubleJumpTimer)}s
                  </span>
                )}
              </div>
            )}

            {bossActive && bossHp > 0 && (
              <div className="w-60 rounded-xl border border-rose-500/55 bg-stone-950/85 px-3 py-1.5 shadow-lg backdrop-blur-md sm:w-72 [@media(max-height:520px)]:w-52 [@media(max-height:520px)]:px-2 [@media(max-height:520px)]:py-1">
                <div className="mb-1 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-rose-300">
                  <span className="flex items-center gap-1">
                    <Skull className="h-3 w-3" /> {bossName}
                  </span>
                  <span className="text-[9px] text-amber-200/80">{t.hudJumpOver}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/70 ring-1 ring-rose-500/30">
                  <div
                    style={{ width: `${Math.max(0, (bossHp / Math.max(1, bossMaxHp)) * 100)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-rose-600 to-amber-400 transition-all duration-200"
                  />
                </div>
              </div>
            )}

            {showStageBanner && (
              <div className="rounded-2xl border border-amber-400/50 bg-stone-950/85 px-6 py-2 text-center shadow-2xl backdrop-blur-md [@media(max-height:520px)]:px-4 [@media(max-height:520px)]:py-1">
                <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300/90 [@media(max-height:520px)]:text-[9px]">
                  {gameMode === 'endless' ? t.endlessMode : t.stageHeader(level.id)}
                </div>
                <div className="text-lg font-black uppercase tracking-wider text-amber-400 sm:text-xl [@media(max-height:520px)]:text-sm">
                  {getLevelName(language, level.id)}
                </div>
                <div className="text-[11px] text-zinc-300 [@media(max-height:520px)]:hidden">
                  {getLevelSubtitle(language, level.id)}
                </div>
              </div>
            )}
          </div>
        )}

        {recentAchievement && (
          <div className="mx-auto mt-1.5 flex w-fit items-center gap-1.5 rounded-full border border-amber-400/70 bg-stone-950/90 px-3 py-1 text-[11px] font-black text-amber-300 shadow-lg backdrop-blur-md">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            <span>Conquista: {t[ACHIEVEMENT_LABEL_KEYS[recentAchievement]]}</span>
          </div>
        )}

        {/* Aviso Discreto de Tronco Rolante na Borda Direita */}
        {status === 'playing' && (
          <div
            ref={logWarningRef}
            style={{ opacity: 0, transform: 'translateX(12px)' }}
            className="fixed right-4 top-1/2 flex -translate-y-1/2 items-center gap-1.5 rounded-xl border border-rose-500/70 bg-rose-950/85 px-3 py-2 text-xs font-black uppercase tracking-wider text-rose-200 shadow-lg backdrop-blur-sm transition-all duration-150 [@media(max-height:520px)]:px-2 [@media(max-height:520px)]:py-1 [@media(max-height:520px)]:text-[10px]"
          >
            <AlertTriangle className="h-4 w-4 animate-pulse text-amber-400" />
            <span>{t.hudLog}</span>
          </div>
        )}
      </div>

      {/* Overlays: Menu / Pausa / Vitória / Game Over */}
      {status !== 'playing' && !isEditingControls && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/35 p-2 sm:p-4">
          <div
            className={`relative max-h-[92dvh] w-full overflow-y-auto rounded-2xl border border-amber-500/45 bg-stone-950/92 p-5 text-center shadow-2xl backdrop-blur-lg sm:p-6 [@media(max-height:520px)]:p-3 ${
              status === 'menu'
                ? 'max-w-lg [@media(max-height:520px)]:max-w-2xl'
                : 'max-w-md [@media(max-height:520px)]:max-w-lg'
            }`}
          >
            {status === 'menu' && (
              <div className="grid grid-cols-1 [@media(max-height:520px)]:grid-cols-2 [@media(max-height:520px)]:items-center [@media(max-height:520px)]:gap-3">
                <div>
                  <div className="mb-2 grid grid-cols-3 items-center [@media(max-height:520px)]:mb-1">
                    <div />
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40 [@media(max-height:520px)]:h-8 [@media(max-height:520px)]:w-8">
                      <Compass className="h-6 w-6 [@media(max-height:520px)]:h-4 [@media(max-height:520px)]:w-4" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSettingsModal(true)}
                      className="flex items-center gap-1 justify-self-end rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-bold text-zinc-200 transition hover:bg-white/20"
                      title="Configurações de Volume e Controles Touch"
                    >
                      <SlidersHorizontal className="h-3 w-3 text-amber-300" />
                      <span>Config</span>
                    </button>
                  </div>

                  <h1 className="mb-1 text-2xl font-black tracking-wide text-amber-400 sm:text-3xl [@media(max-height:520px)]:text-lg">
                    {t.gameTitle}
                  </h1>
                  <p className="mb-3 text-xs text-zinc-300 [@media(max-height:520px)]:mb-2 [@media(max-height:520px)]:text-[10px]">
                    {gameMode === 'endless'
                      ? 'Corrida infinita com velocidade crescente. Sobreviva e bata seu recorde em metros!'
                      : t.menuBlurb(level.requiredTreasures)}
                  </p>

                  {/* Seletor de Modo: {t.modeCampaignSub} / {t.modeStorm} / {t.modeEndless} */}
                  <div className="mb-3 grid grid-cols-3 gap-1.5 [@media(max-height:520px)]:mb-0">
                    <button
                      type="button"
                      onClick={() => setGameMode('classic')}
                      className={`flex flex-col items-center gap-0.5 rounded-xl border p-2 text-[11px] transition [@media(max-height:520px)]:p-1.5 [@media(max-height:520px)]:text-[10px] ${
                        gameMode === 'classic'
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10'
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5 text-amber-400" />
                      <span className="font-bold">{t.modeCampaign}</span>
                      <span className="text-[9px] opacity-80">{t.modeCampaignSub}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameMode('storm')}
                      className={`flex flex-col items-center gap-0.5 rounded-xl border p-2 text-[11px] transition [@media(max-height:520px)]:p-1.5 [@media(max-height:520px)]:text-[10px] ${
                        gameMode === 'storm'
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10'
                      }`}
                    >
                      <CloudLightning className="h-3.5 w-3.5 text-sky-400" />
                      <span className="font-bold">{t.modeStorm}</span>
                      <span className="text-[9px] opacity-80">{t.modeStormSub}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameMode('endless')}
                      className={`flex flex-col items-center gap-0.5 rounded-xl border p-2 text-[11px] transition [@media(max-height:520px)]:p-1.5 [@media(max-height:520px)]:text-[10px] ${
                        gameMode === 'endless'
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10'
                      }`}
                    >
                      <InfinityIcon className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="font-bold">{t.modeEndless}</span>
                      <span className="text-[9px] opacity-80">{t.modeEndlessSub}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-center">
                  {/* Seletor das 4 Fases da {t.modeCampaign} */}
                  {gameMode !== 'endless' ? (
                    <div className="mb-3 grid grid-cols-2 gap-1.5 [@media(max-height:520px)]:mb-2">
                      {CAMPAIGN_LEVELS.map((lvl) => {
                        const unlocked = lvl.id <= unlockedLevel;
                        const active = currentLevelId === lvl.id;
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => selectLevel(lvl.id)}
                            className={`flex items-center justify-between rounded-lg border px-2 py-1.5 text-left text-[11px] transition [@media(max-height:520px)]:py-1 [@media(max-height:520px)]:text-[10px] ${
                              active
                                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                                : unlocked
                                  ? 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                                  : 'cursor-not-allowed border-white/5 bg-black/30 text-zinc-600'
                            }`}
                          >
                            <span className="min-w-0 flex-1 line-clamp-2 font-bold leading-tight">
                              {t.levelLabel(lvl.id, getLevelName(language, lvl.id))}
                            </span>
                            {!unlocked && <Lock className="h-3 w-3 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-2 text-xs text-emerald-200 [@media(max-height:520px)]:mb-2 [@media(max-height:520px)]:p-1.5">
                      Recorde {t.modeEndless}:{' '}
                      <span className="font-black text-emerald-400">{endlessBestDistance}m</span>
                    </div>
                  )}

                  <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl border border-amber-500/20 bg-black/40 p-2 text-left text-[10px] text-zinc-300 [@media(max-height:520px)]:hidden">
                    {/* Teclado: padrão visível; esconde só quando o aparelho declara toque */}
                    <div className="col-span-2 grid grid-cols-2 gap-1 [@media(pointer:coarse)]:hidden">
                      <div><span className="font-bold text-amber-300">{t.keyRun}</span> {t.ctrlRun}</div>
                      <div><span className="font-bold text-amber-300">{t.keyJump}</span> {t.ctrlJump}</div>
                      <div><span className="font-bold text-amber-300">{t.keyLadders}</span> {t.ctrlLadders}</div>
                      <div><span className="font-bold text-amber-300">{t.keySlide}</span> {t.ctrlSlide}</div>
                    </div>
                    {/* Toque: aparece só em aparelho de toque */}
                    <div className="col-span-2 hidden gap-1 [@media(pointer:coarse)]:grid [@media(pointer:coarse)]:grid-cols-2">
                      <div><span className="font-bold text-amber-300">{t.ctrlJoystick}</span> {t.ctrlDragToMove}</div>
                      <div><span className="font-bold text-amber-300">{t.ctrlBtnUp}</span> {t.ctrlJumpLadder}</div>
                      <div><span className="font-bold text-amber-300">{t.ctrlBtnDown}</span> {t.ctrlSlideShort}</div>
                      <div><span className="font-bold text-amber-300">{t.ctrlBtnRight}</span> {t.ctrlRunShort}</div>
                    </div>
                  </div>

                  {/* Seletor de Skins (Linha 1) + Controle / Gráficos / {t.achievementsTitle} (Linha 2) */}
                  <div className="mb-1.5 grid grid-cols-3 gap-1.5">
                    {EXPLORER_SKINS.map((sk) => {
                      const unlocked = achievements.length >= sk.requiredAchievements;
                      const active = selectedSkin === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => setSelectedSkin(sk.id)}
                          className={`flex min-w-0 items-center justify-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-bold transition ${
                            active
                              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                              : unlocked
                                ? 'border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10'
                                : 'cursor-not-allowed border-white/5 bg-black/30 text-zinc-600'
                          }`}
                          title={
                            unlocked
                              ? `Traje ${t[sk.name as keyof Strings]}`
                              : `Desbloqueia com ${sk.requiredAchievements} conquistas`
                          }
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/40"
                            style={{ backgroundColor: sk.tint }}
                          />
                          <span className="truncate">{t[sk.name as keyof Strings]}</span>
                          {!unlocked && <Lock className="h-2.5 w-2.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mb-2 grid grid-cols-3 gap-1.5 [@media(max-height:520px)]:mb-1.5">
                    <button
                      type="button"
                      onClick={toggleMobileControlStyle}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-bold transition ${
                        mobileControlStyle === 'joystick'
                          ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                          : mobileControlStyle === 'dpad'
                            ? 'border-orange-400/40 bg-orange-500/15 text-orange-200'
                            : 'border-white/15 bg-white/5 text-zinc-300'
                      }`}
                      title={t.settingsTouchType}
                    >
                      <span className="truncate">{controlLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleGraphicsQuality}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-bold transition ${
                        graphicsQuality === 'high'
                          ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                          : 'border-sky-400/35 bg-sky-500/15 text-sky-300'
                      }`}
                      title="Alternar efeitos visuais (Alta / Leve)"
                    >
                      <span>{graphicsQuality === 'high' ? t.hudGraphicsHigh : t.hudGraphicsLight}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage(language === 'en' ? 'pt' : 'en')}
                      className="flex items-center justify-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/15 px-1.5 py-1 text-[10px] font-bold text-sky-300 transition hover:bg-sky-500/25"
                      title="Language / Idioma"
                    >
                      <span>{language === 'en' ? 'EN' : 'PT'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAchievementsModal(true)}
                      className="flex items-center justify-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-1.5 py-1 text-[10px] font-bold text-amber-300 transition hover:bg-amber-500/25"
                      title={t.achievementsTitle}
                    >
                      <Award className="h-3 w-3 shrink-0" />
                      <span>{achievements.length}/6</span>
                    </button>
                  </div>

                  {highScore > 2000 && (
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-emerald-400 [@media(max-height:520px)]:mb-1 [@media(max-height:520px)]:text-[10px]">
                      Recorde: {highScore.toLocaleString('en-US')}
                    </div>
                  )}

                  <button
                    onClick={handleStart}
                    className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-base font-black uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 [@media(max-height:520px)]:py-2 [@media(max-height:520px)]:text-sm"
                  >
                    {t.startRun}
                  </button>
                </div>
              </div>
            )}

            {status === 'paused' && (
              <>
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40 [@media(max-height:520px)]:mb-1.5 [@media(max-height:520px)]:h-9 [@media(max-height:520px)]:w-9">
                  <Compass className="h-7 w-7 [@media(max-height:520px)]:h-5 [@media(max-height:520px)]:w-5" />
                </div>
                <h2 className="mb-1 text-2xl font-black text-amber-400 [@media(max-height:520px)]:text-lg">
                  {t.pauseTitle}
                </h2>
                <p className="text-xs text-zinc-400">
                  {gameMode === 'endless'
                    ? `Distância: ${vfxBus.playerDistance}m · Tesouros: ${collectedCount}`
                    : `${t.stageHeader(level.id)} (${getLevelName(language, level.id)}) · ${collectedCount}/${level.requiredTreasures}`}
                </p>

                <div className="mt-3 grid grid-cols-3 gap-1.5 [@media(max-height:520px)]:mt-2">
                  <button
                    type="button"
                    onClick={toggleMobileControlStyle}
                    className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-2 py-1.5 text-[10px] font-bold text-amber-200 transition hover:bg-amber-500/25"
                  >
                    {controlLabel}
                  </button>
                  <button
                    type="button"
                    onClick={toggleGraphicsQuality}
                    className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2 py-1.5 text-[10px] font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                  >
                    {graphicsQuality === 'high' ? t.hudGraphicsHigh : t.hudGraphicsLight}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage(language === 'en' ? 'pt' : 'en')}
                    title="Language / Idioma"
                    className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-2 py-1.5 text-[10px] font-bold text-sky-200 transition hover:bg-sky-500/25"
                  >
                    {language === 'en' ? 'EN' : 'PT'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSettingsModal(true)}
                    className="flex items-center justify-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1.5 text-[10px] font-bold text-zinc-100 transition hover:bg-white/20"
                  >
                    <SlidersHorizontal className="h-3 w-3 text-amber-300" />
                    <span>{t.hudConfig}</span>
                  </button>
                </div>
                <p className="mt-2 text-[10px] text-zinc-400">
                  <span className="[@media(pointer:coarse)]:hidden">{t.hintKeyboard}</span>
                  <span className="hidden [@media(pointer:coarse)]:inline">{t.hintTouch}</span>
                </p>

                <div className="mt-4 flex gap-2.5 [@media(max-height:520px)]:mt-2.5">
                  <button
                    onClick={togglePause}
                    className="flex-1 rounded-xl bg-amber-500 py-3 font-bold text-zinc-950 transition hover:bg-amber-400 [@media(max-height:520px)]:py-2 [@media(max-height:520px)]:text-sm"
                  >
                    {t.pauseContinue}
                  </button>
                  <button
                    onClick={handleStart}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-4 py-3 font-semibold text-white transition hover:bg-white/20 [@media(max-height:520px)]:py-2 [@media(max-height:520px)]:text-sm"
                  >
                    <RotateCcw className="h-4 w-4" /> {t.pauseRestart}
                  </button>
                  <button
                    onClick={() => useGameStore.setState({ status: 'menu' })}
                    className="rounded-xl bg-white/10 px-3.5 py-3 text-xs font-semibold text-zinc-200 transition hover:bg-white/20 [@media(max-height:520px)]:py-2"
                  >
                    Menu
                  </button>
                </div>
              </>
            )}

            {(status === 'gameover' || status === 'victory') && (
              <>
                <h2
                  className={`mb-1 text-3xl font-black [@media(max-height:520px)]:text-xl ${
                    status === 'victory' ? 'text-emerald-400' : 'text-rose-500'
                  }`}
                >
                  {status === 'victory'
                    ? currentLevelId >= 4
                      ? t.campaignComplete
                      : `FASE ${level.id} CONCLUÍDA!`
                    : 'FIM DE JOGO'}
                </h2>
                <p className="text-xs text-zinc-400">
                  {gameMode === 'endless'
                    ? `Distância percorrida: ${currentDistance}m (Recorde: ${endlessBestDistance}m)`
                    : `${getLevelName(language, level.id)} · ${collectedCount} / ${treasures.length}`}
                </p>

                {status === 'victory' && lastRank && (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-3 [@media(max-height:520px)]:mt-1.5">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 text-2xl font-black [@media(max-height:520px)]:h-9 [@media(max-height:520px)]:w-9 [@media(max-height:520px)]:text-lg ${RANK_STYLE[lastRank]}`}
                    >
                      {lastRank}
                    </div>
                    <div className="text-left text-xs text-zinc-300">
                      <div className="font-bold uppercase tracking-wider text-amber-300">
                        {t.rankTitle}
                      </div>
                      <div>{t.modeLabel(gameMode === 'storm' ? t.modeStormNight : t.modeClassic)}</div>
                    </div>
                    {gameMode !== 'endless' && currentLevelId >= 4 && (
                      <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/60 bg-gradient-to-r from-amber-500/25 to-yellow-500/20 px-3 py-1.5 text-left">
                        <Award className="h-5 w-5 text-amber-300" />
                        <div className="text-[11px] leading-tight">
                          <div className="font-black uppercase tracking-wider text-amber-300">
                            {t.rankLegend}
                          </div>
                          <div className="text-zinc-200">{t.achievementsTitle}: {achievements.length}/6</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="my-4 grid grid-cols-2 gap-3 rounded-xl border border-amber-500/20 bg-white/5 p-3.5 [@media(max-height:520px)]:my-2 [@media(max-height:520px)]:p-2">
                  <div>
                    <div className="text-[11px] text-zinc-400 [@media(max-height:520px)]:text-[10px]">
                      {t.scoreLabel}
                    </div>
                    <div className="text-xl font-black text-amber-400 [@media(max-height:520px)]:text-base">
                      {score.toLocaleString('en-US')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-400 [@media(max-height:520px)]:text-[10px]">
                      {t.recordLabel}
                    </div>
                    <div className="text-xl font-black text-emerald-400 [@media(max-height:520px)]:text-base">
                      {highScore.toLocaleString('en-US')}
                    </div>
                  </div>
                </div>

                {status === 'victory' && leaderboard.length > 0 && (
                  <div className="mb-4 rounded-xl border border-white/10 bg-black/40 p-3 text-left [@media(max-height:520px)]:mb-2 [@media(max-height:520px)]:p-2">
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      <Trophy className="h-3.5 w-3.5" /> {t.top5}
                    </div>
                    <div className="space-y-1 text-xs [@media(max-height:520px)]:max-h-20 [@media(max-height:520px)]:overflow-y-auto">
                      {leaderboard.map((entry, idx) => (
                        <div key={idx} className="flex items-center justify-between text-zinc-300">
                          <span className="flex items-center gap-2">
                            <span className="font-bold text-zinc-500">#{idx + 1}</span>
                            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                              {entry.rank}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              F{entry.levelId ?? 1} · {entry.mode === 'storm' ? 'Temp.' : 'Cláss.'} ·{' '}
                              {entry.date}
                            </span>
                          </span>
                          <span className="font-bold text-emerald-300">
                            {entry.score.toLocaleString('en-US')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {status === 'victory' && gameMode !== 'endless' && currentLevelId < 4 ? (
                    <button
                      onClick={handleNextLevel}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-base font-black uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 [@media(max-height:520px)]:py-2 [@media(max-height:520px)]:text-sm"
                    >
                      <span>{t.nextStage}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : status === 'victory' && gameMode !== 'endless' && currentLevelId >= 4 ? (
                    <>
                      <button
                        onClick={() => {
                          setGameMode('endless');
                          soundEngine.startAmbience();
                          soundEngine.playStartFanfare();
                          startGame();
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-black uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 [@media(max-height:520px)]:py-2"
                      >
                        <InfinityIcon className="h-4 w-4" />
                        <span>{t.modeEndless}</span>
                      </button>
                      <button
                        onClick={() => {
                          setGameMode('storm');
                          selectLevel(1);
                          soundEngine.startAmbience();
                          soundEngine.playStartFanfare();
                          startGame();
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-500 py-3 text-sm font-black uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 [@media(max-height:520px)]:py-2"
                      >
                        <CloudLightning className="h-4 w-4" />
                        <span>{t.modeStorm}</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleStart}
                      className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-base font-black uppercase tracking-wider text-zinc-950 shadow-lg transition hover:brightness-110 [@media(max-height:520px)]:py-2 [@media(max-height:520px)]:text-sm"
                    >
                      {t.playAgain}
                    </button>
                  )}
                  <button
                    onClick={() => useGameStore.setState({ status: 'menu' })}
                    className="rounded-xl bg-white/10 px-4 py-3 text-xs font-bold uppercase text-zinc-200 transition hover:bg-white/20 [@media(max-height:520px)]:py-2"
                  >
                    Menu
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal de {t.achievementsTitle} e Desbloqueio de Trajes */}
      {showAchievementsModal && status === 'menu' && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm">
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-500/45 bg-stone-950/95 p-4 shadow-2xl [@media(max-height:520px)]:p-3">
            <div className="mb-3 flex items-center justify-between border-b border-amber-500/20 pb-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-400" />
                <h2 className="text-base font-black uppercase tracking-wider text-amber-400">
                  {t.achievementsTitle} ({achievements.length}/6)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAchievementsModal(false)}
                className="rounded-lg bg-white/10 p-1.5 text-zinc-200 transition hover:bg-white/20"
                aria-label="Fechar conquistas"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(ACHIEVEMENT_LABEL_KEYS) as AchievementId[]).map((id) => {
                const done = achievements.includes(id);
                return (
                  <div
                    key={id}
                    className={`flex items-start gap-2 rounded-xl border p-2 text-left ${
                      done
                        ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-100'
                        : 'border-white/10 bg-white/5 text-zinc-300'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-300">
                        {t[ACHIEVEMENT_LABEL_KEYS[id]]}
                      </div>
                      <div className="text-[10px] leading-snug text-zinc-300">
                        {t[ACHIEVEMENT_DESC_KEYS[id]]}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl border border-amber-500/25 bg-black/50 px-3 py-2 text-center text-[11px] text-zinc-300">
              <span className="font-bold text-amber-300">{t.skins}</span>{' '}
              {t.skinSummary}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Configurações: Volume Interno & Controles Touch */}
      {showSettingsModal && !isEditingControls && (status === 'menu' || status === 'paused') && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-2.5 backdrop-blur-sm">
          <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-amber-500/45 bg-stone-950/95 p-4 text-left shadow-2xl [@media(max-height:520px)]:p-3">
            <div className="mb-3 flex items-center justify-between border-b border-amber-500/20 pb-2 [@media(max-height:520px)]:mb-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 sm:text-base">
                  {t.settingsTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="rounded-lg bg-white/10 p-1.5 text-zinc-200 transition hover:bg-white/20"
                aria-label="Fechar configurações"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 [@media(max-height:520px)]:grid-cols-2">
              {/* Coluna 1: Volume Interno + Estilo */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/40 p-3 [@media(max-height:520px)]:space-y-2 [@media(max-height:520px)]:p-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  {t.settingsInGame}
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-zinc-200">
                    <span>{t.settingsMaster}</span>
                    <span className="font-bold text-amber-300">
                      {Math.round(masterVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(masterVolume * 100)}
                    onChange={(e) => setMasterVolume(Number(e.target.value) / 100)}
                    className="h-2 w-full cursor-pointer accent-amber-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-zinc-200">
                    <span>{t.settingsMusic}</span>
                    <span className="font-bold text-amber-300">
                      {Math.round(musicVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(musicVolume * 100)}
                    onChange={(e) => setMusicVolume(Number(e.target.value) / 100)}
                    className="h-2 w-full cursor-pointer accent-amber-400"
                  />
                </div>

                <div className="border-t border-white/10 pt-2">
                  <div className="mb-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
                    {t.settingsTouchType}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['joystick', 'Joystick'],
                        ['dpad', 'D-Pad'],
                        ['arrows', t.ctrlArrows],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          if (mobileControlStyle !== key) {
                            useGameStore.setState({ mobileControlStyle: key });
                            if (typeof window !== 'undefined') {
                              localStorage.setItem('pitfall_mobile_control_style', key);
                            }
                          }
                        }}
                        className={`rounded-lg border py-1 text-[11px] font-bold transition ${
                          mobileControlStyle === key
                            ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                            : 'border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Coluna 2: {t.settingsOpacity}, {t.settingsSize} e Posição */}
              <div className="space-y-2 rounded-xl border border-white/10 bg-black/40 p-3 [@media(max-height:520px)]:space-y-1.5 [@media(max-height:520px)]:p-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  {t.settingsTouchLook}
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-200">
                    <span>{t.settingsOpacity}</span>
                    <span className="font-bold text-amber-300">
                      {Math.round(mobileControlsConfig.opacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={100}
                    step={5}
                    value={Math.round(mobileControlsConfig.opacity * 100)}
                    onChange={(e) =>
                      updateMobileControlsConfig({ opacity: Number(e.target.value) / 100 })
                    }
                    className="h-2 w-full cursor-pointer accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-200">
                    <span>{t.settingsSize}</span>
                    <span className="font-bold text-amber-300">
                      {Math.round(mobileControlsConfig.scale * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={75}
                    max={130}
                    step={5}
                    value={Math.round(mobileControlsConfig.scale * 100)}
                    onChange={(e) =>
                      updateMobileControlsConfig({ scale: Number(e.target.value) / 100 })
                    }
                    className="h-2 w-full cursor-pointer accent-amber-400"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setEditingControls(true)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-2 text-xs font-black uppercase tracking-wider text-zinc-950 shadow transition hover:brightness-110"
                >
                  <Move className="h-3.5 w-3.5" />
                  <span>{t.settingsPosition}</span>
                </button>

                <button
                  type="button"
                  onClick={resetMobileControlsConfig}
                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 py-1.5 text-[11px] font-bold text-zinc-300 transition hover:bg-white/15"
                >
                  <RotateCcw className="h-3 w-3" /> {t.settingsReset}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
