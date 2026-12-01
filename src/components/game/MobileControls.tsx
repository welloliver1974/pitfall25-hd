'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';
import { MobileInputState, useGameStore } from '@/store/gameStore';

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
  const setMobileInput = useGameStore((s) => s.setMobileInput);

  const stickBaseRef = useRef<HTMLDivElement>(null);
  const stickKnobRef = useRef<HTMLDivElement>(null);
  const stickPointerIdRef = useRef<number | null>(null);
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
    if (status !== 'playing') {
      resetAllInputs();
    }
  }, [status, mobileControlStyle, resetAllInputs]);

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

  if (status !== 'playing') return null;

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

  const padOrigin = mobileControlsConfig.swapSides ? 'bottom right' : 'bottom left';
  const actionOrigin = mobileControlsConfig.swapSides ? 'bottom left' : 'bottom right';

  return (
    <div
      style={{
        opacity: mobileControlsConfig.opacity,
        bottom: `max(${mobileControlsConfig.bottomOffset}px, env(safe-area-inset-bottom))`,
        paddingLeft: `max(${mobileControlsConfig.sideOffset}px, env(safe-area-inset-left))`,
        paddingRight: `max(${mobileControlsConfig.sideOffset}px, env(safe-area-inset-right))`,
        flexDirection: mobileControlsConfig.swapSides ? 'row-reverse' : 'row',
      }}
      className="pointer-events-none fixed inset-x-0 z-30 hidden touch-none select-none items-end justify-between [@media(pointer:coarse)]:flex"
    >
      <div
        style={{
          transform: `scale(${mobileControlsConfig.scale})`,
          transformOrigin: padOrigin,
        }}
      >
        {mobileControlStyle === 'joystick' ? (
          <div
            ref={stickBaseRef}
            {...padPointerHandlers}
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
            {...padPointerHandlers}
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
            {...padPointerHandlers}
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

      <div
        style={{
          transform: `scale(${mobileControlsConfig.scale})`,
          transformOrigin: actionOrigin,
        }}
        className="pointer-events-auto flex items-center gap-3 [@media(max-height:520px)]:gap-2"
      >
        <button
          type="button"
          {...bindBtn(['down'])}
          aria-label="Agachar, deslizar ou descer escada"
          className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
        >
          <ArrowDown className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
        </button>
        <button
          type="button"
          {...bindBtn(mobileControlStyle === 'arrows' ? ['jump', 'up'] : ['jump'])}
          aria-label={mobileControlStyle === 'arrows' ? 'Pular ou subir escada' : 'Pular'}
          className="flex h-16 w-16 touch-none select-none items-center justify-center rounded-full border-2 border-amber-400/70 bg-amber-500/40 font-black text-white shadow-lg active:bg-amber-500 [@media(max-height:520px)]:h-14 [@media(max-height:520px)]:w-14"
        >
          <ArrowUp className="h-8 w-8 [@media(max-height:520px)]:h-7 [@media(max-height:520px)]:w-7" />
        </button>
      </div>
    </div>
  );
};
