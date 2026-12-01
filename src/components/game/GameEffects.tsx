'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { vfxBus } from '@/utils/vfxBus';
import { useGameStore } from '@/store/gameStore';
import { getLevelData } from './levelData';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
}

interface FallingLeaf {
  offsetX: number;
  y: number;
  z: number;
  speedY: number;
  swayFreq: number;
  swayAmp: number;
  phase: number;
  scale: number;
}

interface ActiveText {
  sprite: THREE.Sprite;
  material: THREE.SpriteMaterial;
  age: number;
  life: number;
  startY: number;
  baseScaleX: number;
  baseScaleY: number;
}

const MAX_DUST = 56;
const MAX_SPLASH = 64;
const MAX_SPARKLES = 48;
const MAX_LEAVES = 36;
const MAX_RAIN = 120;

const textTextureCache = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();

function getFloatingTextTexture(
  text: string,
  color: string
): { tex: THREE.CanvasTexture; aspect: number } {
  const key = `${text}|${color}`;
  const cached = textTextureCache.get(key);
  if (cached) return cached;

  const fontSpec = '900 48px system-ui, -apple-system, sans-serif';
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  let measuredWidth = text.length * 32;
  if (mCtx) {
    mCtx.font = fontSpec;
    measuredWidth = mCtx.measureText(text).width;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.min(1024, Math.max(256, Math.ceil(measuredWidth + 64)));
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(8, 12, 10, 0.92)';
    ctx.strokeText(text, canvas.width / 2, canvas.height / 2, canvas.width - 28);

    ctx.fillStyle = color;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 28);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const entry = { tex, aspect: canvas.width / canvas.height };
  textTextureCache.set(key, entry);
  return entry;
}

export const GameEffects: React.FC = () => {
  const { camera } = useThree();
  const dustMeshRef = useRef<THREE.InstancedMesh>(null);
  const splashMeshRef = useRef<THREE.InstancedMesh>(null);
  const sparkleMeshRef = useRef<THREE.InstancedMesh>(null);
  const leavesMeshRef = useRef<THREE.InstancedMesh>(null);
  const rainMeshRef = useRef<THREE.InstancedMesh>(null);
  const textGroupRef = useRef<THREE.Group>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const dustPool = useRef<Particle[]>(
    Array.from({ length: MAX_DUST }, () => ({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.5,
      size: 0.1,
    }))
  );

  const splashPool = useRef<Particle[]>(
    Array.from({ length: MAX_SPLASH }, () => ({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.6,
      size: 0.08,
    }))
  );

  const sparklePool = useRef<Particle[]>(
    Array.from({ length: MAX_SPARKLES }, () => ({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.7,
      size: 0.11,
    }))
  );

  const leafPool = useRef<FallingLeaf[]>(
    Array.from({ length: MAX_LEAVES }, () => ({
      offsetX: (Math.random() - 0.5) * 34,
      y: 0.5 + Math.random() * 8.5,
      z: -1.5 + Math.random() * 3.8,
      speedY: 0.55 + Math.random() * 0.65,
      swayFreq: 1.4 + Math.random() * 1.4,
      swayAmp: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.65,
    }))
  );

  const rainPool = useRef(
    Array.from({ length: MAX_RAIN }, () => ({
      offsetX: (Math.random() - 0.5) * 32,
      y: Math.random() * 10,
      z: -1.2 + Math.random() * 4.2,
      speedY: 14 + Math.random() * 6,
    }))
  );

  const activeTexts = useRef<ActiveText[]>([]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Consome eventos de poeira
    while (vfxBus.dustQueue.length > 0) {
      const ev = vfxBus.dustQueue.shift();
      if (!ev) break;
      let spawned = 0;
      for (const p of dustPool.current) {
        if (!p.active) {
          p.active = true;
          p.x = ev.x + (Math.random() - 0.5) * (ev.burst ? 0.45 : 0.2);
          p.y = ev.y + Math.random() * 0.08;
          p.z = 0.4 + (Math.random() - 0.5) * 0.25;
          p.vx = (Math.random() - 0.5) * (ev.burst ? 2.6 : 1.1);
          p.vy = 0.55 + Math.random() * (ev.burst ? 1.5 : 0.75);
          p.age = 0;
          p.life = ev.burst ? 0.48 + Math.random() * 0.2 : 0.34 + Math.random() * 0.15;
          p.size = ev.burst ? 0.13 + Math.random() * 0.07 : 0.09 + Math.random() * 0.05;
          spawned++;
          if (spawned >= ev.count) break;
        }
      }
    }

    // 2. Consome eventos de respingo d'água
    while (vfxBus.splashQueue.length > 0) {
      const ev = vfxBus.splashQueue.shift();
      if (!ev) break;
      let spawned = 0;
      for (const p of splashPool.current) {
        if (!p.active) {
          p.active = true;
          p.x = ev.x + (Math.random() - 0.5) * 0.65;
          p.y = ev.y + Math.random() * 0.1;
          p.z = 0.45 + (Math.random() - 0.5) * 0.2;
          p.vx = (Math.random() - 0.5) * 3.6;
          p.vy = 2.6 + Math.random() * 2.8;
          p.age = 0;
          p.life = 0.45 + Math.random() * 0.25;
          p.size = 0.075 + Math.random() * 0.06;
          spawned++;
          if (spawned >= ev.count) break;
        }
      }
    }

    // 3. Consome eventos de faíscas de tesouro
    while (vfxBus.sparkleQueue.length > 0) {
      const ev = vfxBus.sparkleQueue.shift();
      if (!ev) break;
      let spawned = 0;
      tmpColor.set(ev.color);
      for (let i = 0; i < MAX_SPARKLES; i++) {
        const p = sparklePool.current[i];
        if (!p.active) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 2.0 + Math.random() * 3.4;
          p.active = true;
          p.x = ev.x + (Math.random() - 0.5) * 0.35;
          p.y = ev.y + (Math.random() - 0.5) * 0.35;
          p.z = 0.55 + (Math.random() - 0.5) * 0.25;
          p.vx = Math.cos(angle) * spd;
          p.vy = Math.sin(angle) * spd + 1.4;
          p.age = 0;
          p.life = 0.55 + Math.random() * 0.3;
          p.size = 0.09 + Math.random() * 0.07;
          if (sparkleMeshRef.current) {
            sparkleMeshRef.current.setColorAt(i, tmpColor);
            if (sparkleMeshRef.current.instanceColor) {
              sparkleMeshRef.current.instanceColor.needsUpdate = true;
            }
          }
          spawned++;
          if (spawned >= ev.count) break;
        }
      }
    }

    // 4. Consome eventos de texto flutuante (+2000, -250, etc.)
    if (textGroupRef.current) {
      while (vfxBus.textQueue.length > 0) {
        const ev = vfxBus.textQueue.shift();
        if (!ev) break;
        const { tex, aspect } = getFloatingTextTexture(ev.text, ev.color);
        const mat = new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 1,
          depthTest: false,
        });
        const baseScaleY = 0.72;
        const baseScaleX = Math.min(5.2, baseScaleY * aspect);
        const sprite = new THREE.Sprite(mat);
        sprite.position.set(ev.x, ev.y, ev.z);
        sprite.scale.set(baseScaleX, baseScaleY, 1);
        textGroupRef.current.add(sprite);
        activeTexts.current.push({
          sprite,
          material: mat,
          age: 0,
          life: 1.15,
          startY: ev.y,
          baseScaleX,
          baseScaleY,
        });
      }
    }

    // Atualiza InstancedMesh de poeira
    if (dustMeshRef.current) {
      dummy.rotation.set(0, 0, 0);
      for (let i = 0; i < MAX_DUST; i++) {
        const p = dustPool.current[i];
        if (p.active) {
          p.age += dt;
          if (p.age >= p.life) {
            p.active = false;
            dummy.position.set(0, -999, 0);
            dummy.scale.setScalar(0.0001);
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 0.94;
            p.vy *= 0.92;
            const tNorm = p.age / p.life;
            const scale = p.size * (1 - tNorm * 0.85);
            dummy.position.set(p.x, p.y, p.z);
            dummy.scale.setScalar(Math.max(0.001, scale));
          }
        } else {
          dummy.position.set(0, -999, 0);
          dummy.scale.setScalar(0.0001);
        }
        dummy.updateMatrix();
        dustMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      dustMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Atualiza InstancedMesh de respingos d'água
    if (splashMeshRef.current) {
      dummy.rotation.set(0, 0, 0);
      for (let i = 0; i < MAX_SPLASH; i++) {
        const p = splashPool.current[i];
        if (p.active) {
          p.age += dt;
          if (p.age >= p.life) {
            p.active = false;
            dummy.position.set(0, -999, 0);
            dummy.scale.setScalar(0.0001);
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy -= 11.5 * dt;
            const tNorm = p.age / p.life;
            const scale = p.size * (1 - tNorm * 0.7);
            dummy.position.set(p.x, p.y, p.z);
            dummy.scale.setScalar(Math.max(0.001, scale));
          }
        } else {
          dummy.position.set(0, -999, 0);
          dummy.scale.setScalar(0.0001);
        }
        dummy.updateMatrix();
        splashMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      splashMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Atualiza InstancedMesh de faíscas de tesouro
    if (sparkleMeshRef.current) {
      for (let i = 0; i < MAX_SPARKLES; i++) {
        const p = sparklePool.current[i];
        if (p.active) {
          p.age += dt;
          if (p.age >= p.life) {
            p.active = false;
            dummy.position.set(0, -999, 0);
            dummy.scale.setScalar(0.0001);
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 0.96;
            p.vy -= 5.8 * dt;
            const tNorm = p.age / p.life;
            const scale = p.size * (1 - tNorm * 0.85);
            dummy.position.set(p.x, p.y, p.z);
            dummy.rotation.set(p.age * 8, p.age * 11, p.age * 6);
            dummy.scale.setScalar(Math.max(0.001, scale));
          }
        } else {
          dummy.position.set(0, -999, 0);
          dummy.scale.setScalar(0.0001);
        }
        dummy.updateMatrix();
        sparkleMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      sparkleMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Atualiza folhas tropicais caindo suavemente na selva
    const isLowQuality = useGameStore.getState().graphicsQuality === 'low';
    if (leavesMeshRef.current) {
      const showLeaves = camera.position.y > -1.4;
      for (let i = 0; i < MAX_LEAVES; i++) {
        const lf = leafPool.current[i];
        if (!showLeaves || (isLowQuality && i % 2 === 1)) {
          dummy.position.set(0, -999, 0);
          dummy.scale.setScalar(0.0001);
        } else {
          lf.y -= lf.speedY * dt;
          if (lf.y < -0.3) {
            lf.y = 8.6 + Math.random() * 1.5;
            lf.offsetX = (Math.random() - 0.5) * 34;
          }
          const worldX = camera.position.x + lf.offsetX + Math.sin(t * lf.swayFreq + lf.phase) * lf.swayAmp;
          dummy.position.set(worldX, lf.y, lf.z);
          dummy.rotation.set(
            Math.sin(t * 2.0 + lf.phase) * 0.5,
            Math.cos(t * 1.6 + lf.phase) * 0.6,
            Math.sin(t * lf.swayFreq + lf.phase) * 0.8
          );
          dummy.scale.setScalar(lf.scale);
        }
        dummy.updateMatrix();
        leavesMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      leavesMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Atualiza chuva inclinada no Modo Tempestade Noturna ou na Fase 4
    if (rainMeshRef.current) {
      const storeState = useGameStore.getState();
      const activeLevel = getLevelData(storeState.currentLevelId, storeState.gameMode);
      const showRain =
        (storeState.gameMode === 'storm' || activeLevel.rainEnabled) && camera.position.y > -1.4;
      for (let i = 0; i < MAX_RAIN; i++) {
        const rd = rainPool.current[i];
        if (!showRain || (isLowQuality && i % 2 === 1)) {
          dummy.position.set(0, -999, 0);
          dummy.scale.setScalar(0.0001);
        } else {
          rd.y -= rd.speedY * dt;
          rd.offsetX -= 2.8 * dt;
          if (rd.y < -0.5) {
            rd.y = 9.0 + Math.random() * 2.0;
            rd.offsetX = (Math.random() - 0.5) * 34;
          }
          dummy.position.set(camera.position.x + rd.offsetX, rd.y, rd.z);
          dummy.rotation.set(0, 0, -0.2);
          dummy.scale.set(1, 1, 1);
        }
        dummy.updateMatrix();
        rainMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      rainMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Atualiza textos flutuantes
    for (let i = activeTexts.current.length - 1; i >= 0; i--) {
      const item = activeTexts.current[i];
      item.age += dt;
      if (item.age >= item.life) {
        if (textGroupRef.current) {
          textGroupRef.current.remove(item.sprite);
        }
        item.material.dispose();
        activeTexts.current.splice(i, 1);
      } else {
        const frac = item.age / item.life;
        const easeOut = 1 - Math.pow(1 - frac, 3);
        item.sprite.position.y = item.startY + easeOut * 1.45;
        item.material.opacity = frac < 0.65 ? 1 : 1 - (frac - 0.65) / 0.35;
        const pop = frac < 0.15 ? 0.75 + (frac / 0.15) * 0.35 : 1.1 - frac * 0.12;
        item.sprite.scale.set(item.baseScaleX * pop, item.baseScaleY * pop, 1);
      }
    }
  });

  return (
    <group>
      {/* Partículas de Poeira (corrida e aterrissagem) */}
      <instancedMesh ref={dustMeshRef} args={[undefined, undefined, MAX_DUST]} frustumCulled={false}>
        <sphereGeometry args={[1, 7, 7]} />
        <meshBasicMaterial color="#d9c69e" transparent opacity={0.62} depthWrite={false} />
      </instancedMesh>

      {/* Partículas de Respingos d'Água (jacarés e lagos) */}
      <instancedMesh ref={splashMeshRef} args={[undefined, undefined, MAX_SPLASH]} frustumCulled={false}>
        <sphereGeometry args={[1, 7, 7]} />
        <meshBasicMaterial color="#a7f3d0" transparent opacity={0.85} depthWrite={false} />
      </instancedMesh>

      {/* Faíscas Brilhantes ao Coletar Tesouros */}
      <instancedMesh ref={sparkleMeshRef} args={[undefined, undefined, MAX_SPARKLES]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.92} depthWrite={false} />
      </instancedMesh>

      {/* Folhas Tropicais Caindo Suavemente na Selva */}
      <instancedMesh ref={leavesMeshRef} args={[undefined, undefined, MAX_LEAVES]} frustumCulled={false}>
        <planeGeometry args={[0.24, 0.11]} />
        <meshBasicMaterial color="#4f943c" transparent opacity={0.78} side={THREE.DoubleSide} depthWrite={false} />
      </instancedMesh>

      {/* Chuva Inclinada (Modo Tempestade Noturna) */}
      <instancedMesh ref={rainMeshRef} args={[undefined, undefined, MAX_RAIN]} frustumCulled={false}>
        <planeGeometry args={[0.032, 0.55]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.48} depthWrite={false} />
      </instancedMesh>

      {/* Feedback Visual Flutuante (+2000, -250, etc.) */}
      <group ref={textGroupRef} />
    </group>
  );
};
