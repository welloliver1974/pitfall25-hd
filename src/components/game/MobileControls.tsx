'use client';

import React, { useCallback, useEffect, useRef } from 'react';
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

  // Rastreia botões multi-touch ativos por pointerId (impede travamento/sobrescrita)
  const activeButtonsRef = useRef<Map<number, Array<keyof MobileInputState>>>(new Map());

  // Unifica estado do analógico esquerdo + botões da direita por OR lógico (sem cancelar um ao outro)
  const commitMobileInput = useCallback(() => {
    const merged: MobileInputState =
      mobileControlStyle === 'joystick'
        ? { ...lastStickDirRef.current, jump: false }
        : { left: false, right: false, up: false, down: false, jump: false };

    activeButtonsRef.current.forEach((keys) => {
      for (const k of keys) {
        merged[k] = true;
      }
    });
    setMobileInput(merged);
  }, [mobileControlStyle, setMobileInput]);

  const resetStick = useCallback(() => {
    stickPointerIdRef.current = null;
    if (stickKnobRef.current) {
      stickKnobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    const prev = lastStickDirRef.current;
    if (prev.left || prev.right || prev.up || prev.down) {
      lastStickDirRef.current = { left: false, right: false, up: false, down: false };
      commitMobileInput();
    }
  }, [commitMobileInput]);

  const resetAllInputs = useCallback(() => {
    activeButtonsRef.current.clear();
    stickPointerIdRef.current = null;
    lastStickDirRef.current = { left: false, right: false, up: false, down: false };
    if (stickKnobRef.current) {
      stickKnobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    setMobileInput(ZERO_INPUT);
  }, [setMobileInput]);

  useEffect(() => {
    if (status !== 'playing') {
      resetAllInputs();
    }
  }, [status, resetAllInputs]);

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
    const dist = Math.hypot(dx, dy);
    if (dist > maxR && dist > 0) {
      const scale = maxR / dist;
      dx *= scale;
      dy *= scale;
    }

    if (stickKnobRef.current) {
      stickKnobRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px)`;
    }

    const normX = dx / maxR;
    const normY = dy / maxR;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    const next = {
      left: normX < -0.20,
      right: normX > 0.20,
      up: normY < -0.52 && absDy > absDx * 0.9,
      down: normY > 0.52 && absDy > absDx * 0.9,
    };

    const prev = lastStickDirRef.current;
    if (
      prev.left !== next.left ||
      prev.right !== next.right ||
      prev.up !== next.up ||
      prev.down !== next.down
    ) {
      lastStickDirRef.current = next;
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

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 hidden touch-none select-none items-end justify-between pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] [@media(pointer:coarse)]:flex">
      {mobileControlStyle === 'joystick' ? (
        <div
          ref={stickBaseRef}
          onPointerDown={(e) => {
            e.preventDefault();
            if (stickPointerIdRef.current !== null) return;
            stickPointerIdRef.current = e.pointerId;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            updateStickFromEvent(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (e.pointerId !== stickPointerIdRef.current) return;
            updateStickFromEvent(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (e.pointerId === stickPointerIdRef.current) resetStick();
          }}
          onPointerCancel={(e) => {
            if (e.pointerId === stickPointerIdRef.current) resetStick();
          }}
          onLostPointerCapture={(e) => {
            if (e.pointerId === stickPointerIdRef.current) resetStick();
          }}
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
      ) : (
        <div className="pointer-events-auto flex gap-3 [@media(max-height:520px)]:gap-2">
          <button
            type="button"
            {...bindBtn(['left'])}
            aria-label="Mover para a esquerda"
            className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
          >
            <ArrowLeft className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
          </button>
          <button
            type="button"
            {...bindBtn(['right'])}
            aria-label="Mover para a direita"
            className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
          >
            <ArrowRight className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
          </button>
        </div>
      )}

      <div className="pointer-events-auto flex items-center gap-3 [@media(max-height:520px)]:gap-2">
        <button
          type="button"
          {...bindBtn(['down'])}
          aria-label="Agachar ou descer escada"
          className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
        >
          <ArrowDown className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
        </button>
        <button
          type="button"
          {...bindBtn(mobileControlStyle === 'joystick' ? ['jump'] : ['jump', 'up'])}
          aria-label={mobileControlStyle === 'joystick' ? 'Pular' : 'Pular ou subir escada'}
          className="flex h-16 w-16 touch-none select-none items-center justify-center rounded-full border-2 border-amber-400/70 bg-amber-500/40 font-black text-white shadow-lg active:bg-amber-500 [@media(max-height:520px)]:h-14 [@media(max-height:520px)]:w-14"
        >
          <ArrowUp className="h-8 w-8 [@media(max-height:520px)]:h-7 [@media(max-height:520px)]:w-7" />
        </button>
      </div>
    </div>
  );
};
