'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Move, RotateCcw, Check } from 'lucide-react';
import { MobileInputState, useGameStore } from '@/store/gameStore';
import { strings, type Strings } from '@/i18n/strings';

const ZERO_INPUT: MobileInputState = {
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
};

export const MobileControls: React.FC = () => {
  const status = useGameStore((s) => s.status);
  const mobileControlStyle = useGameStore((s) => s.mobileControlStyle);
  const mobileControlsConfig = useGameStore((s) => s.mobileControlsConfig);
  const isEditingControls = useGameStore((s) => s.isEditingControls);
  const setMobileInput = useGameStore((s) => s.setMobileInput);
  const setEditingControls = useGameStore((s) => s.setEditingControls);
  const updateMobileControlsConfig = useGameStore((s) => s.updateMobileControlsConfig);
  const resetMobileControlsConfig = useGameStore((s) => s.resetMobileControlsConfig);
  const language = useGameStore((s) => s.language);
  const t: Strings = strings[language];

  const stickBaseRef = useRef<HTMLDivElement>(null);
  const stickKnobRef = useRef<HTMLDivElement>(null);
  const stickPointerIdRef = useRef<number | null>(null);
  const dragStateRef = useRef<{ target: 'pad' | 'down' | 'jump'; pointerId: number } | null>(null);
  const lastStickDirRef = useRef<{ left: boolean; right: boolean; up: boolean; down: boolean }>({
    left: false,
    right: false,
    up: false,
    down: false,
  });
  const [padVisual, setPadVisual] = useState({ left: false, right: false, up: false, down: false });

  // Rastreia botões multi-touch ativos por pointerId (impede travamento/sobrescrita)
  const activeButtonsRef = useRef<Map<number, Array<keyof MobileInputState>>>(new Map());

  // Unifica estado do pad esquerdo contínuo + botões da direita por OR lógico
  const commitMobileInput = useCallback(() => {
    const merged: MobileInputState = {
      ...lastStickDirRef.current,
      jump: false,
    };

    activeButtonsRef.current.forEach((keys) => {
      for (const k of keys) {
        merged[k] = true;
      }
    });
    setMobileInput(merged);
  }, [setMobileInput]);

  const resetStick = useCallback(() => {
    stickPointerIdRef.current = null;
    if (stickKnobRef.current) {
      stickKnobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    const prev = lastStickDirRef.current;
    if (prev.left || prev.right || prev.up || prev.down) {
      const zero = { left: false, right: false, up: false, down: false };
      lastStickDirRef.current = zero;
      setPadVisual(zero);
      commitMobileInput();
    }
  }, [commitMobileInput]);

  const resetAllInputs = useCallback(() => {
    activeButtonsRef.current.clear();
    stickPointerIdRef.current = null;
    const zero = { left: false, right: false, up: false, down: false };
    lastStickDirRef.current = zero;
    setPadVisual(zero);
    if (stickKnobRef.current) {
      stickKnobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    setMobileInput(ZERO_INPUT);
  }, [setMobileInput]);

  useEffect(() => {
    if (status !== 'playing' || isEditingControls) {
      resetAllInputs();
    }
  }, [status, isEditingControls, mobileControlStyle, resetAllInputs]);

  useEffect(() => {
    const onBlur = () => resetAllInputs();
    const onVisibility = () => {
      if (document.hidden) resetAllInputs();
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [resetAllInputs]);

  if (status !== 'playing' && !isEditingControls) return null;

  const updateStickFromEvent = (clientX: number, clientY: number) => {
    const base = stickBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = Math.max(28, rect.width * 0.36);

    let dx = clientX - cx;
    let dy = clientY - cy;

    let next: { left: boolean; right: boolean; up: boolean; down: boolean };

    if (mobileControlStyle === 'arrows') {
      next = {
        left: dx < -8,
        right: dx > 8,
        up: false,
        down: false,
      };
    } else {
      const dist = Math.hypot(dx, dy);
      if (dist > maxR && dist > 0) {
        const scale = maxR / dist;
        dx *= scale;
        dy *= scale;
      }

      if (stickKnobRef.current) {
        const invScale = 1 / Math.max(0.5, mobileControlsConfig.scale);
        stickKnobRef.current.style.transform = `translate3d(${(dx * invScale).toFixed(1)}px, ${(dy * invScale).toFixed(1)}px, 0px)`;
      }

      const normX = dx / maxR;
      const normY = dy / maxR;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (mobileControlStyle === 'dpad') {
        next = {
          left: normX < -0.24,
          right: normX > 0.24,
          up: normY < -0.34,
          down: normY > 0.34,
        };
      } else {
        next = {
          left: normX < -0.18,
          right: normX > 0.18,
          up: normY < -0.5 && absDy > absDx * 0.85,
          down: normY > 0.45 && absDy > absDx * 0.65,
        };
      }
    }

    const prev = lastStickDirRef.current;
    if (
      prev.left !== next.left ||
      prev.right !== next.right ||
      prev.up !== next.up ||
      prev.down !== next.down
    ) {
      lastStickDirRef.current = next;
      setPadVisual(next);
      commitMobileInput();
    }
  };

  const bindBtn = (keys: Array<keyof MobileInputState>) => {
    const releasePointer = (pointerId: number) => {
      if (activeButtonsRef.current.delete(pointerId)) {
        commitMobileInput();
      }
    };

    return {
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        activeButtonsRef.current.set(e.pointerId, keys);
        commitMobileInput();
      },
      onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => releasePointer(e.pointerId),
      onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => releasePointer(e.pointerId),
      onLostPointerCapture: (e: React.PointerEvent<HTMLButtonElement>) =>
        releasePointer(e.pointerId),
    };
  };

  const padPointerHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (stickPointerIdRef.current !== null) return;
      stickPointerIdRef.current = e.pointerId;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      updateStickFromEvent(e.clientX, e.clientY);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId !== stickPointerIdRef.current) return;
      updateStickFromEvent(e.clientX, e.clientY);
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId === stickPointerIdRef.current) resetStick();
    },
    onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId === stickPointerIdRef.current) resetStick();
    },
    onLostPointerCapture: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId === stickPointerIdRef.current) resetStick();
    },
  };

  const bindDragHandle = (target: 'pad' | 'down' | 'jump') => {
    const updateFromClient = (clientX: number, clientY: number) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const pctX = Math.round(Math.max(6, Math.min(94, (clientX / vw) * 100)) * 10) / 10;
      const pctY = Math.round(Math.max(18, Math.min(90, (clientY / vh) * 100)) * 10) / 10;
      if (target === 'pad') {
        updateMobileControlsConfig({ padX: pctX, padY: pctY });
      } else if (target === 'down') {
        updateMobileControlsConfig({ downX: pctX, downY: pctY });
      } else {
        updateMobileControlsConfig({ jumpX: pctX, jumpY: pctY });
      }
    };

    const endDrag = (pointerId: number) => {
      if (dragStateRef.current?.pointerId === pointerId) {
        dragStateRef.current = null;
      }
    };

    return {
      onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        dragStateRef.current = { target, pointerId: e.pointerId };
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updateFromClient(e.clientX, e.clientY);
      },
      onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
        if (dragStateRef.current?.pointerId !== e.pointerId) return;
        updateFromClient(e.clientX, e.clientY);
      },
      onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => endDrag(e.pointerId),
      onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => endDrag(e.pointerId),
      onLostPointerCapture: (e: React.PointerEvent<HTMLDivElement>) => endDrag(e.pointerId),
    };
  };

  const posStyle = (xPct: number, yPct: number): React.CSSProperties => ({
    position: 'fixed',
    left: `${xPct}%`,
    top: `${yPct}%`,
    transform: `translate(-50%, -50%) scale(${mobileControlsConfig.scale})`,
    transformOrigin: 'center center',
    opacity: mobileControlsConfig.opacity,
  });

  const dragBoxClass = isEditingControls
    ? 'pointer-events-auto relative cursor-grab rounded-2xl border-2 border-dashed border-amber-400 bg-amber-500/10 p-1.5 shadow-[0_0_20px_rgba(251,191,36,0.28)] active:cursor-grabbing'
    : 'pointer-events-auto relative';

  return (
    <div
      className={
        isEditingControls
          ? 'fixed inset-0 z-50 touch-none select-none bg-black/50 backdrop-blur-[1px]'
          : 'pointer-events-none fixed inset-0 z-30 hidden touch-none select-none [@media(pointer:coarse)]:block'
      }
    >
      {isEditingControls && (
        <div className="pointer-events-auto fixed inset-x-2 top-[max(0.5rem,env(safe-area-inset-top))] mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/50 bg-stone-950/92 px-3 py-2 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
            <Move className="h-4 w-4 text-amber-400" />
            <span>{t.settingsDragButtons}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-200">
            <label className="flex items-center gap-1.5">
              <span>{t.settingsOpacity}</span>
              <input
                type="range"
                min={30}
                max={100}
                step={5}
                value={Math.round(mobileControlsConfig.opacity * 100)}
                onChange={(e) =>
                  updateMobileControlsConfig({ opacity: Number(e.target.value) / 100 })
                }
                className="h-1.5 w-16 cursor-pointer accent-amber-400"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span>{t.settingsSize}</span>
              <input
                type="range"
                min={75}
                max={130}
                step={5}
                value={Math.round(mobileControlsConfig.scale * 100)}
                onChange={(e) =>
                  updateMobileControlsConfig({ scale: Number(e.target.value) / 100 })
                }
                className="h-1.5 w-16 cursor-pointer accent-amber-400"
              />
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetMobileControlsConfig}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-zinc-200 transition hover:bg-white/20"
            >
              <RotateCcw className="h-3 w-3" /> {t.settingsDefault}
            </button>
            <button
              type="button"
              onClick={() => setEditingControls(false)}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-[11px] font-black uppercase text-zinc-950 shadow transition hover:brightness-110"
            >
              <Check className="h-3.5 w-3.5" /> {t.settingsSave}
            </button>
          </div>
        </div>
      )}

      {/* 1. {t.settingsDirectional} Esquerdo (Joystick / D-Pad / Setas) */}
      <div
        style={posStyle(mobileControlsConfig.padX, mobileControlsConfig.padY)}
        {...(isEditingControls ? bindDragHandle('pad') : {})}
        className={dragBoxClass}
      >
        {isEditingControls && (
          <div className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black uppercase text-zinc-950 shadow">
            {t.settingsDirectional}
          </div>
        )}
        <div className={isEditingControls ? 'pointer-events-none' : ''}>
          {mobileControlStyle === 'joystick' ? (
            <div
              ref={stickBaseRef}
              {...(!isEditingControls ? padPointerHandlers : {})}
              aria-label="Analógico virtual"
              className="pointer-events-auto relative flex h-28 w-28 touch-none select-none items-center justify-center rounded-full border-2 border-white/25 bg-black/45 shadow-lg backdrop-blur-sm sm:h-32 sm:w-32 [@media(max-height:520px)]:h-24 [@media(max-height:520px)]:w-24"
            >
              <div className="pointer-events-none absolute inset-3 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute top-1.5 h-1.5 w-1.5 rounded-full bg-white/30" />
              <div className="pointer-events-none absolute bottom-1.5 h-1.5 w-1.5 rounded-full bg-white/30" />
              <div className="pointer-events-none absolute left-1.5 h-1.5 w-1.5 rounded-full bg-white/30" />
              <div className="pointer-events-none absolute right-1.5 h-1.5 w-1.5 rounded-full bg-white/30" />
              <div
                ref={stickKnobRef}
                className="pointer-events-none h-12 w-12 rounded-full border-2 border-amber-200/80 bg-gradient-to-br from-amber-400/90 to-orange-500/85 shadow-[0_0_14px_rgba(251,191,36,0.45)] [@media(max-height:520px)]:h-10 [@media(max-height:520px)]:w-10"
              />
            </div>
          ) : mobileControlStyle === 'dpad' ? (
            <div
              ref={stickBaseRef}
              {...(!isEditingControls ? padPointerHandlers : {})}
              aria-label="Cruz direcional D-Pad"
              className="pointer-events-auto relative grid h-28 w-28 grid-cols-3 grid-rows-3 touch-none select-none rounded-full border border-white/20 bg-black/40 p-1 shadow-lg backdrop-blur-sm sm:h-32 sm:w-32 [@media(max-height:520px)]:h-24 [@media(max-height:520px)]:w-24"
            >
              <div />
              <div
                className={`flex items-center justify-center rounded-t-lg border border-b-0 transition-colors ${
                  padVisual.up
                    ? 'border-amber-300 bg-amber-500/65 text-white'
                    : 'border-white/20 bg-stone-900/85 text-zinc-200'
                }`}
              >
                <ArrowUp className="h-4 w-4" />
              </div>
              <div />
              <div
                className={`flex items-center justify-center rounded-l-lg border border-r-0 transition-colors ${
                  padVisual.left
                    ? 'border-amber-300 bg-amber-500/65 text-white'
                    : 'border-white/20 bg-stone-900/85 text-zinc-200'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
              </div>
              <div className="flex items-center justify-center bg-stone-900/90">
                <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
              </div>
              <div
                className={`flex items-center justify-center rounded-r-lg border border-l-0 transition-colors ${
                  padVisual.right
                    ? 'border-amber-300 bg-amber-500/65 text-white'
                    : 'border-white/20 bg-stone-900/85 text-zinc-200'
                }`}
              >
                <ArrowRight className="h-4 w-4" />
              </div>
              <div />
              <div
                className={`flex items-center justify-center rounded-b-lg border border-t-0 transition-colors ${
                  padVisual.down
                    ? 'border-amber-300 bg-amber-500/65 text-white'
                    : 'border-white/20 bg-stone-900/85 text-zinc-200'
                }`}
              >
                <ArrowDown className="h-4 w-4" />
              </div>
              <div />
            </div>
          ) : (
            <div
              ref={stickBaseRef}
              {...(!isEditingControls ? padPointerHandlers : {})}
              aria-label="Setas deslizáveis"
              className="pointer-events-auto flex h-14 w-32 touch-none select-none overflow-hidden rounded-2xl border border-white/25 bg-black/55 shadow-lg backdrop-blur-sm sm:w-36 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-28"
            >
              <div
                className={`flex flex-1 items-center justify-center border-r border-white/15 transition-colors ${
                  padVisual.left ? 'bg-amber-500/65 text-white' : 'text-zinc-200'
                }`}
              >
                <ArrowLeft className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
              </div>
              <div
                className={`flex flex-1 items-center justify-center transition-colors ${
                  padVisual.right ? 'bg-amber-500/65 text-white' : 'text-zinc-200'
                }`}
              >
                <ArrowRight className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Botão Agachar / Slide / Descer Escada */}
      <div
        style={posStyle(mobileControlsConfig.downX, mobileControlsConfig.downY)}
        {...(isEditingControls ? bindDragHandle('down') : {})}
        className={dragBoxClass}
      >
        {isEditingControls && (
          <div className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black uppercase text-zinc-950 shadow">
            {t.settingsLow}
          </div>
        )}
        <div className={isEditingControls ? 'pointer-events-none' : ''}>
          <button
            type="button"
            {...(!isEditingControls ? bindBtn(['down']) : {})}
            aria-label="Agachar, deslizar ou descer escada"
            className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
          >
            <ArrowDown className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
          </button>
        </div>
      </div>

      {/* 3. Botão {t.settingsJump} */}
      <div
        style={posStyle(mobileControlsConfig.jumpX, mobileControlsConfig.jumpY)}
        {...(isEditingControls ? bindDragHandle('jump') : {})}
        className={dragBoxClass}
      >
        {isEditingControls && (
          <div className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-black uppercase text-zinc-950 shadow">
            {t.settingsJump}
          </div>
        )}
        <div className={isEditingControls ? 'pointer-events-none' : ''}>
          <button
            type="button"
            {...(!isEditingControls
              ? bindBtn(mobileControlStyle === 'arrows' ? ['jump', 'up'] : ['jump'])
              : {})}
            aria-label={mobileControlStyle === 'arrows' ? 'Pular ou subir escada' : 'Pular'}
            className="flex h-16 w-16 touch-none select-none items-center justify-center rounded-full border-2 border-amber-400/70 bg-amber-500/40 font-black text-white shadow-lg active:bg-amber-500 [@media(max-height:520px)]:h-14 [@media(max-height:520px)]:w-14"
          >
            <ArrowUp className="h-8 w-8 [@media(max-height:520px)]:h-7 [@media(max-height:520px)]:w-7" />
          </button>
        </div>
      </div>
    </div>
  );
};
