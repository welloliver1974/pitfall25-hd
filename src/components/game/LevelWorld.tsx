'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { createChromaSpriteMaterial } from '@/utils/chromaKeyMaterial';
import {
  createCaveAlphaMap,
  createForegroundFoliageTexture,
  createGodRayTexture,
  createWaterBodyAlphaMap,
  createWaterRippleTexture,
} from '@/utils/proceduralTextures';
import { useGameStore } from '@/store/gameStore';
import { soundEngine } from '@/utils/soundEngine';
import { getLevelData } from './levelData';
import { assetUrl } from '@/utils/assetUrl';

export const LevelWorld: React.FC = () => {
  const { camera } = useThree();
  const currentLevelId = useGameStore((s) => s.currentLevelId);
  const gameMode = useGameStore((s) => s.gameMode);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const level = useMemo(() => getLevelData(currentLevelId, gameMode), [currentLevelId, gameMode]);

  const bgGroupRef = useRef<THREE.Group>(null);
  const midGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const fgGroupRef = useRef<THREE.Group>(null);
  const waterFrontRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const bgColorRef = useRef<THREE.Color>(null);
  const torchLightRef = useRef<THREE.PointLight>(null);
  const cyanLightRef = useRef<THREE.PointLight>(null);
  const magentaLightRef = useRef<THREE.PointLight>(null);
  const lightningTimer = useRef<number>(6.0);
  const lightningFlash = useRef<number>(0);

  const [jungleBgTex, jungleMidTex, surfaceTex, caveTex, extraPropsTex, propsV2Tex] = useTexture([
    assetUrl('/assets/jungle-bg.jpg'),
    assetUrl('/assets/jungle-midground.png'),
    assetUrl('/assets/tiles-surface.png'),
    assetUrl('/assets/tiles-cave.png'),
    assetUrl('/assets/obstacles-extra-sheet.png'),
    assetUrl('/assets/props-v2-sheet.png'),
  ]);

  jungleBgTex.colorSpace = THREE.SRGBColorSpace;
  surfaceTex.wrapS = THREE.RepeatWrapping;
  surfaceTex.wrapT = THREE.ClampToEdgeWrapping;
  caveTex.wrapS = THREE.RepeatWrapping;
  caveTex.wrapT = THREE.ClampToEdgeWrapping;
  caveTex.colorSpace = THREE.SRGBColorSpace;

  const midgroundMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(jungleMidTex, {
        fade: [0.16, 0.16, 0.12, 0.0],
      }),
    [jungleMidTex]
  );

  const surfaceAmbientColor = useMemo(
    () => new THREE.Color(level.biome.surfaceAmbient),
    [level.biome.surfaceAmbient]
  );
  const stormAmbientColor = useMemo(() => new THREE.Color('#5a7c99'), []);
  const caveAmbientColor = useMemo(
    () => new THREE.Color(level.biome.caveAmbient),
    [level.biome.caveAmbient]
  );
  const surfaceFogColor = useMemo(
    () => new THREE.Color(level.biome.surfaceFog),
    [level.biome.surfaceFog]
  );
  const stormFogColor = useMemo(() => new THREE.Color('#07131d'), []);
  const caveFogColor = useMemo(
    () => new THREE.Color(level.biome.caveFog),
    [level.biome.caveFog]
  );
  const surfaceBgColor = useMemo(
    () => new THREE.Color(level.biome.surfaceBg),
    [level.biome.surfaceBg]
  );
  const stormBgColor = useMemo(() => new THREE.Color('#040b14'), []);
  const caveBgColor = useMemo(
    () => new THREE.Color(level.biome.caveBg),
    [level.biome.caveBg]
  );

  const grassSegments = useMemo(
    () => level.platforms.filter((p) => p.type === 'grass'),
    [level]
  );
  const stonePlatforms = useMemo(
    () => level.platforms.filter((p) => p.type === 'stone' && !p.crumbling),
    [level]
  );
  const caveWalls = useMemo(
    () => level.platforms.filter((p) => p.type === 'cave-wall'),
    [level]
  );

  // Materiais modulares da trilha de superfície (repeat proporcional à largura + suavização de bordas)
  const grassMaterials = useMemo(
    () =>
      grassSegments.map((seg) => {
        const edgeFade = Math.min(0.08, 0.75 / Math.max(1, seg.w));
        return createChromaSpriteMaterial(surfaceTex, {
          repeat: [Math.max(0.25, seg.w / 14.2), 1.0],
          offset: [0, 0],
          fade: [edgeFade, edgeFade, 0.12, 0.0],
        });
      }),
    [grassSegments, surfaceTex]
  );

  // Texturas clonadas para cada corredor subterrâneo contínuo
  const caveTextures = useMemo(
    () =>
      level.caveSegments.map((seg) => {
        const w = seg.endX - seg.startX;
        const t = caveTex.clone();
        t.needsUpdate = true;
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.ClampToEdgeWrapping;
        t.repeat.set(Math.max(1, w / 8.45), 1);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      }),
    [level, caveTex]
  );

  // Escada de corda pintada HD (top-left de obstacles-extra-sheet.png)
  const ladderMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(extraPropsTex, {
        repeat: [0.5, 0.5],
        offset: [0.0, 0.5],
      }),
    [extraPropsTex]
  );

  // Parede de tijolo antigo bloqueadora (top-right de obstacles-extra-sheet.png)
  const caveWallMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(extraPropsTex, {
        repeat: [0.5, 0.5],
        offset: [0.5, 0.5],
      }),
    [extraPropsTex]
  );

  // Bordas orgânicas dos lagos/abismos e plataformas de ruína maia (props-v2-sheet.png)
  const edgeLeftMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(propsV2Tex, {
        repeat: [0.5, 0.5],
        offset: [0.0, 0.5],
        flipX: false,
        fade: [0.28, 0.0, 0.16, 0.0],
      }),
    [propsV2Tex]
  );

  const edgeRightMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(propsV2Tex, {
        repeat: [0.5, 0.5],
        offset: [0.0, 0.5],
        flipX: true,
        fade: [0.0, 0.28, 0.16, 0.0],
      }),
    [propsV2Tex]
  );

  const stonePlatformMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(propsV2Tex, {
        repeat: [0.5, 0.5],
        offset: [0.5, 0.0],
        fade: [0.05, 0.05, 0.1, 0.0],
      }),
    [propsV2Tex]
  );

  const waterRippleTex = useMemo(() => createWaterRippleTexture(), []);
  const waterBodyAlphaTex = useMemo(() => createWaterBodyAlphaMap(), []);
  const caveAlphaTex = useMemo(() => createCaveAlphaMap(), []);
  const godRayTex = useMemo(() => createGodRayTexture(), []);
  const fernFgTex = useMemo(() => createForegroundFoliageTexture('fern'), []);
  const branchFgTex = useMemo(() => createForegroundFoliageTexture('branch'), []);

  useEffect(() => {
    return () => {
      caveTextures.forEach((t) => t.dispose());
      grassMaterials.forEach((m) => m.dispose());
    };
  }, [caveTextures, grassMaterials]);

  useEffect(() => {
    return () => {
      waterRippleTex.dispose();
      waterBodyAlphaTex.dispose();
      caveAlphaTex.dispose();
      godRayTex.dispose();
      fernFgTex.dispose();
      branchFgTex.dispose();
      midgroundMaterial.dispose();
      ladderMaterial.dispose();
      caveWallMaterial.dispose();
      edgeLeftMaterial.dispose();
      edgeRightMaterial.dispose();
      stonePlatformMaterial.dispose();
    };
  }, [
    waterRippleTex,
    waterBodyAlphaTex,
    caveAlphaTex,
    godRayTex,
    fernFgTex,
    branchFgTex,
    midgroundMaterial,
    ladderMaterial,
    caveWallMaterial,
    edgeLeftMaterial,
    edgeRightMaterial,
    stonePlatformMaterial,
  ]);

  // Fundo em parallax cobrindo todo o mapa ativo
  const bgOffsets = useMemo(() => {
    const arr: number[] = [];
    const maxBg = Math.ceil(level.worldMaxX * 0.45) + 64;
    for (let x = -32; x <= maxBg; x += 32) arr.push(x);
    return arr;
  }, [level.worldMaxX]);

  // Camada intermediária de árvores tropicais em parallax (Z = -5.0, passo menor para sobreposição suave)
  const midOffsets = useMemo(() => {
    const arr: number[] = [];
    const maxMid = Math.ceil(level.worldMaxX * 0.65) + 48;
    for (let x = -24; x <= maxMid; x += 19.5) arr.push(x);
    return arr;
  }, [level.worldMaxX]);

  // Folhagens em primeiro plano distribuídas ao longo do mapa ativo
  const foregroundItems = useMemo(() => {
    const items = [];
    for (let x = 4; x <= level.worldMaxX + 10; x += 18) {
      const isBranch = Math.floor(x / 18) % 2 === 1;
      items.push({
        x,
        y: isBranch ? 4.55 : -3.05,
        scale: isBranch ? 3.8 : 3.5,
        type: (isBranch ? 'branch' : 'fern') as 'branch' | 'fern',
        flip: Math.floor(x / 36) % 2 === 0 ? 1 : -1,
      });
    }
    return items;
  }, [level.worldMaxX]);

  // Luzes das cavernas ao longo dos corredores subterrâneos
  const caveLights = useMemo(() => {
    const lights: { x: number; idx: number }[] = [];
    level.caveSegments.forEach((seg) => {
      for (let lx = seg.startX + 6; lx < seg.endX - 4; lx += 18) {
        lights.push({ x: lx, idx: lights.length });
      }
    });
    return lights;
  }, [level.caveSegments]);

  const particlePositions = useMemo(() => {
    const count = 480;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = -10 + Math.random() * (level.worldMaxX + 30);
      arr[i * 3 + 1] = -5.5 + Math.random() * 14;
      arr[i * 3 + 2] = -2 + Math.random() * 5.2;
    }
    return arr;
  }, [level.worldMaxX]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (bgGroupRef.current) {
      bgGroupRef.current.position.x = camera.position.x * 0.78;
      bgGroupRef.current.position.y = camera.position.y * 0.55 + 1.2;
    }
    if (midGroupRef.current) {
      midGroupRef.current.position.x = camera.position.x * 0.45;
      midGroupRef.current.position.y = camera.position.y * 0.28 + 2.8;
    }
    if (particlesRef.current) {
      particlesRef.current.position.y = Math.sin(t * 0.6) * 0.25;
    }

    // Transição climática dinâmica Superfície <-> Caverna (por bioma + Modo Tempestade Noturna)
    const storeState = useGameStore.getState();
    const isStorm = storeState.gameMode === 'storm' || level.lightningEnabled;
    const caveFactor = THREE.MathUtils.clamp((-camera.position.y + 0.4) / 2.6, 0, 1);

    if (isStorm && storeState.status === 'playing' && caveFactor < 0.5) {
      lightningTimer.current -= dt;
      if (lightningTimer.current <= 0) {
        lightningTimer.current = 7.0 + Math.random() * 7.5;
        lightningFlash.current = 1.0;
        soundEngine.playThunder();
      }
    }
    if (lightningFlash.current > 0) {
      lightningFlash.current = Math.max(0, lightningFlash.current - dt * 3.8);
    }

    const activeSurfaceAmbient =
      storeState.gameMode === 'storm' ? stormAmbientColor : surfaceAmbientColor;
    const activeSurfaceFog = storeState.gameMode === 'storm' ? stormFogColor : surfaceFogColor;
    const activeSurfaceBg = storeState.gameMode === 'storm' ? stormBgColor : surfaceBgColor;
    const baseAmbientInt = storeState.gameMode === 'storm' ? 0.52 : level.biome.surfaceAmbientInt;
    const baseDirInt = storeState.gameMode === 'storm' ? 0.65 : level.biome.dirLightInt;

    if (ambientRef.current) {
      ambientRef.current.intensity =
        THREE.MathUtils.lerp(baseAmbientInt, 0.36, caveFactor) + lightningFlash.current * 0.65;
      ambientRef.current.color.lerpColors(activeSurfaceAmbient, caveAmbientColor, caveFactor);
    }
    if (dirLightRef.current) {
      dirLightRef.current.intensity =
        THREE.MathUtils.lerp(baseDirInt, 0.32, caveFactor) + lightningFlash.current * 2.4;
      dirLightRef.current.color.set(
        storeState.gameMode === 'storm' ? '#b8d4ff' : level.biome.dirLightColor
      );
    }
    if (fogRef.current) {
      fogRef.current.color.lerpColors(activeSurfaceFog, caveFogColor, caveFactor);
      fogRef.current.density = THREE.MathUtils.lerp(
        storeState.gameMode === 'storm' ? 0.016 : level.biome.fogDensity,
        0.018,
        caveFactor
      );
    }
    if (bgColorRef.current) {
      bgColorRef.current.lerpColors(activeSurfaceBg, caveBgColor, caveFactor);
    }

    // 3 luzes dinâmicas de caverna (substitui ~40 pointLights estáticas para manter 60fps suaves)
    let nearestCaveX = camera.position.x;
    let bestDist = Infinity;
    for (const l of caveLights) {
      const d = Math.abs(l.x - camera.position.x);
      if (d < bestDist) {
        bestDist = d;
        nearestCaveX = l.x;
      }
    }
    if (torchLightRef.current) {
      torchLightRef.current.position.x = nearestCaveX - 2;
      torchLightRef.current.intensity =
        (3.6 + caveFactor * 2.6 + Math.sin(t * 11) * 0.65 + Math.sin(t * 23) * 0.35) *
        (0.2 + caveFactor * 0.8);
    }
    if (cyanLightRef.current) {
      cyanLightRef.current.position.x = nearestCaveX + 4;
      cyanLightRef.current.intensity = 2.8 * (0.2 + caveFactor * 0.8);
    }
    if (magentaLightRef.current) {
      magentaLightRef.current.position.x = nearestCaveX + 9;
      magentaLightRef.current.intensity = 2.6 * (0.2 + caveFactor * 0.8);
    }

    waterRippleTex.offset.x = (waterRippleTex.offset.x + dt * 0.12) % 1;
    waterFrontRefs.current.forEach((mesh, idx) => {
      if (mesh) {
        mesh.position.y = -0.78 + Math.sin(t * 2.2 + idx * 1.4) * 0.04;
      }
    });

    if (fgGroupRef.current) {
      fgGroupRef.current.children.forEach((child, idx) => {
        child.rotation.z = Math.sin(t * 1.1 + idx * 1.7) * 0.035;
      });
    }
  });

  return (
    <group>
      <color ref={bgColorRef} attach="background" args={['#081710']} />
      <fogExp2 ref={fogRef} attach="fog" args={['#0d261b', 0.012]} />

      <ambientLight ref={ambientRef} intensity={0.88} color="#b8e0c6" />
      <directionalLight ref={dirLightRef} position={[25, 25, 15]} intensity={1.8} color="#fff1c2" />

      {/* Camada 1: Fundo da Selva em Parallax (Z = -12.0, espelhamento alternado evita emenda) */}
      <group ref={bgGroupRef} position={[6, 2.5, -12.0]}>
        {bgOffsets.map((offsetX, idx) => (
          <mesh
            key={idx}
            position={[offsetX, 0, 0]}
            scale={[idx % 2 === 0 ? 1 : -1, 1, 1]}
          >
            <planeGeometry args={[32.2, 18.2]} />
            <meshBasicMaterial map={jungleBgTex} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Camada 1B: Árvores Intermediárias em Parallax (Z = -5.0) */}
      <group ref={midGroupRef} position={[0, 2.8, -5.0]}>
        {midOffsets.map((offsetX, idx) => (
          <mesh
            key={idx}
            position={[offsetX, 0, 0]}
            scale={[idx % 2 === 0 ? 1 : -1, 1, 1]}
            material={midgroundMaterial}
          >
            <planeGeometry args={[24.0, 13.5]} />
          </mesh>
        ))}
      </group>

      {/* Camada 2A: Túnel Subterrâneo Contínuo (tiles-cave.png com borda suavizada via alphaMap) */}
      {level.caveSegments.map((seg, idx) => {
        const w = seg.endX - seg.startX;
        const cx = (seg.startX + seg.endX) / 2;
        return (
          <mesh key={seg.id} position={[cx, -2.92, -0.48]}>
            <planeGeometry args={[w, 4.75]} />
            <meshBasicMaterial
              map={caveTextures[idx]}
              alphaMap={caveAlphaTex}
              transparent
            />
          </mesh>
        );
      })}

      {/* Camada 2B: Trilha Contínua de Superfície (tiles-surface.png) */}
      {grassSegments.map((seg, idx) => (
        <mesh
          key={seg.id}
          position={[seg.x, -0.06, -0.14]}
          material={grassMaterials[idx]}
        >
          <planeGeometry args={[seg.w, 6.2]} />
        </mesh>
      ))}

      {/* Escadas de Corda Pintadas HD nos Alçapões (atrás da grama Z=-0.22, entre Y=-4.10 e Y=-0.46) */}
      {level.ladders.map((lad) => (
        <mesh key={lad.id} position={[lad.x, -2.28, -0.22]} material={ladderMaterial}>
          <planeGeometry args={[1.28, 3.64]} />
        </mesh>
      ))}

      {/* Paredes de Tijolo Antigo Bloqueadoras no Subterrâneo */}
      {caveWalls.map((wall) => (
        <mesh
          key={wall.id}
          position={[wall.x, wall.y - 0.1, 0.16]}
          material={caveWallMaterial}
        >
          <planeGeometry args={[2.3, 4.0]} />
        </mesh>
      ))}

      {/* Plataformas de Pedra Elevadas em Ruína Maia Pintada HD */}
      {stonePlatforms.map((p) => (
        <mesh
          key={p.id}
          position={[p.x, p.y - 0.02, 0.12]}
          material={stonePlatformMaterial}
        >
          <planeGeometry args={[p.w + 0.85, 1.55]} />
        </mesh>
      ))}

      {/* Bordas Orgânicas de Barranco na frente da água e da trilha (Z = +0.34) */}
      {level.hazardGaps.map((gap) => (
        <group key={`edges-${gap.id}`}>
          <mesh
            position={[gap.x - gap.width / 2 - 0.15, -0.72, 0.34]}
            material={edgeLeftMaterial}
          >
            <planeGeometry args={[2.6, 3.2]} />
          </mesh>
          <mesh
            position={[gap.x + gap.width / 2 + 0.15, -0.72, 0.34]}
            material={edgeRightMaterial}
          >
            <planeGeometry args={[2.6, 3.2]} />
          </mesh>
        </group>
      ))}

      {/* Lagos e Pântanos com degradê orgânico (contidos atrás das margens) */}
      {level.hazardGaps.map((gap, idx) =>
        gap.hasWater ? (
          <group key={gap.id}>
            <mesh position={[gap.x, gap.y - 0.58, -0.16]}>
              <planeGeometry args={[gap.width + 0.5, 2.55]} />
              <meshStandardMaterial
                color={level.biome.waterColor}
                emissive={level.biome.waterEmissive}
                alphaMap={waterBodyAlphaTex}
                roughness={0.2}
                metalness={0.5}
                transparent
                opacity={0.95}
                depthWrite={false}
              />
            </mesh>
            <mesh
              ref={(el) => {
                waterFrontRefs.current[idx] = el;
              }}
              position={[gap.x, gap.y, 0.26]}
            >
              <planeGeometry args={[gap.width + 0.35, 1.45]} />
              <meshBasicMaterial
                map={waterRippleTex}
                transparent
                opacity={0.78}
                depthWrite={false}
              />
            </mesh>
          </group>
        ) : null
      )}

      {/* 3 Luzes Dinâmicas nas Cavernas (acompanham a câmera para 60fps constantes) */}
      <pointLight
        ref={torchLightRef}
        position={[14, -1.8, 1.2]}
        color="#ff9429"
        intensity={4.2}
        distance={12}
      />
      <pointLight
        ref={cyanLightRef}
        position={[20, -3.5, 1.2]}
        color="#29f2ff"
        intensity={2.6}
        distance={10}
      />
      <pointLight
        ref={magentaLightRef}
        position={[25, -3.3, 1.2]}
        color="#d946ef"
        intensity={2.4}
        distance={10}
      />

      {/* Raios de Sol diagonais suaves atravessando a copa das árvores */}
      {graphicsQuality === 'high' && !level.lightningEnabled && gameMode !== 'storm' && (
        <group position={[0, 4.6, -2.2]}>
          {bgOffsets.map((offsetX, idx) => (
            <mesh
              key={`ray-${idx}`}
              position={[offsetX * 2.1 + 10, 0, 0]}
              rotation={[0, 0, -0.34]}
            >
              <planeGeometry args={[6.5, 13.5]} />
              <meshBasicMaterial
                map={godRayTex}
                transparent
                opacity={0.42}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Partículas Atmosféricas */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffe699"
          size={0.11}
          transparent
          opacity={0.75}
          sizeAttenuation
        />
      </points>

      {/* Camada de Primeiro Plano (Foreground 2.5D em Z = +3.5) */}
      <group ref={fgGroupRef} position={[0, 0, 3.5]}>
        {foregroundItems.map((item, idx) => (
          <mesh
            key={idx}
            position={[item.x, item.y, 0]}
            scale={[item.scale * item.flip, item.scale, 1]}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={item.type === 'fern' ? fernFgTex : branchFgTex}
              transparent
              opacity={0.82}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
