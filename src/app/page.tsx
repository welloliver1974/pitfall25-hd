'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { LevelWorld } from '@/components/game/LevelWorld';
import { Obstacles } from '@/components/game/Obstacles';
import { Player } from '@/components/game/Player';
import { GameEffects } from '@/components/game/GameEffects';
import { HUD } from '@/components/game/HUD';
import { MobileControls } from '@/components/game/MobileControls';
import { useGameStore } from '@/store/gameStore';

function LoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  const pct = Math.min(100, Math.round(progress));
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06100a]/95 text-center backdrop-blur-sm">
      <div className="mb-2 text-lg font-black tracking-widest text-amber-400">JUNGLE RELIC 2.5D</div>
      <div className="h-2.5 w-52 overflow-hidden rounded-full border border-amber-500/40 bg-black/70">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2 text-[11px] font-bold uppercase tracking-widest text-amber-200/80">
        Carregando selva... {pct}%
      </div>
    </div>
  );
}

export default function JungleRelicGamePage() {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);

  return (
    <main className="fixed inset-0 h-[100dvh] w-[100dvw] overflow-hidden bg-[#06100a]">
      <HUD />
      <MobileControls />
      <LoadingOverlay />

      <Canvas
        flat
        // Sombras desligadas: nenhum mesh do jogo declara castShadow ou
        // receiveShadow, então o shadow map era calculado à toa em todo frame.
        // Se algum dia uma sombra real entrar, condicione a
        // `graphicsQuality === 'high'` em vez de religar fixo.
        shadows={false}
        dpr={graphicsQuality === 'high' ? [1, 1.5] : 1}
        camera={{ position: [4, 2.2, 12.8], fov: 44, near: 0.1, far: 120 }}
      >
        <Suspense fallback={null}>
          <LevelWorld />
          <Obstacles />
          <Player />
          <GameEffects />

          {graphicsQuality === 'high' && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={0.6}
                luminanceThreshold={0.82}
                luminanceSmoothing={0.3}
              />
              <Vignette eskil={false} offset={0.22} darkness={0.5} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </main>
  );
}
