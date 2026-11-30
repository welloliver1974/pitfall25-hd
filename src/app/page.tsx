'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { LevelWorld } from '@/components/game/LevelWorld';
import { Obstacles } from '@/components/game/Obstacles';
import { Player } from '@/components/game/Player';
import { GameEffects } from '@/components/game/GameEffects';
import { HUD } from '@/components/game/HUD';
import { MobileControls } from '@/components/game/MobileControls';

export default function PitfallGamePage() {
  return (
    <main className="fixed inset-0 h-[100dvh] w-[100dvw] overflow-hidden bg-[#06100a]">
      <HUD />
      <MobileControls />

      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [4, 2.2, 12.8], fov: 44, near: 0.1, far: 120 }}
      >
        <Suspense fallback={null}>
          <LevelWorld />
          <Obstacles />
          <Player />
          <GameEffects />

          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.6}
              luminanceThreshold={0.82}
              luminanceSmoothing={0.3}
            />
            <Vignette eskil={false} offset={0.22} darkness={0.5} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </main>
  );
}
