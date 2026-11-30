'use client';

import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

export const MobileControls: React.FC = () => {
  const status = useGameStore((s) => s.status);
  const setMobileInput = useGameStore((s) => s.setMobileInput);

  if (status !== 'playing') return null;

  const bindBtn = (fields: Parameters<typeof setMobileInput>[0]) => {
    const releaseFields = Object.fromEntries(
      Object.keys(fields).map((k) => [k, false])
    ) as Parameters<typeof setMobileInput>[0];

    return {
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setMobileInput(fields);
      },
      onPointerUp: () => setMobileInput(releaseFields),
      onPointerCancel: () => setMobileInput(releaseFields),
      onLostPointerCapture: () => setMobileInput(releaseFields),
    };
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 hidden touch-none select-none items-end justify-between pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] [@media(pointer:coarse)]:flex">
      <div className="pointer-events-auto flex gap-3 [@media(max-height:520px)]:gap-2">
        <button
          type="button"
          {...bindBtn({ left: true })}
          aria-label="Mover para a esquerda"
          className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
        >
          <ArrowLeft className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
        </button>
        <button
          type="button"
          {...bindBtn({ right: true })}
          aria-label="Mover para a direita"
          className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
        >
          <ArrowRight className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
        </button>
      </div>

      <div className="pointer-events-auto flex items-center gap-3 [@media(max-height:520px)]:gap-2">
        <button
          type="button"
          {...bindBtn({ down: true })}
          aria-label="Agachar ou descer escada"
          className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-white active:bg-amber-500/60 [@media(max-height:520px)]:h-12 [@media(max-height:520px)]:w-12"
        >
          <ArrowDown className="h-7 w-7 [@media(max-height:520px)]:h-6 [@media(max-height:520px)]:w-6" />
        </button>
        <button
          type="button"
          {...bindBtn({ jump: true, up: true })}
          aria-label="Pular ou subir escada"
          className="flex h-16 w-16 touch-none select-none items-center justify-center rounded-full border-2 border-amber-400/70 bg-amber-500/40 font-black text-white shadow-lg active:bg-amber-500 [@media(max-height:520px)]:h-14 [@media(max-height:520px)]:w-14"
        >
          <ArrowUp className="h-8 w-8 [@media(max-height:520px)]:h-7 [@media(max-height:520px)]:w-7" />
        </button>
      </div>
    </div>
  );
};
