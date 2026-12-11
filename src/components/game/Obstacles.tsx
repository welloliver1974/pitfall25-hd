'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '@/store/gameStore';
import { createChromaSpriteMaterial } from '@/utils/chromaKeyMaterial';
import {
  createBalloonTexture,
  createBossTexture,
  createBoulderTexture,
  createDartTexture,
  createHealItemTexture,
  createIdolTexture,
  createLogBarkTexture,
  createPortalArchTexture,
  createPowerUpTexture,
  createQuicksandTexture,
  createRollingLogTexture,
  createSecretWallTexture,
  createStaticLogMossTexture,
  createTotemTexture,
  createVineBranchTexture,
  createWoodSignTexture,
} from '@/utils/proceduralTextures';
import { getContactShadowTexture } from '@/utils/shadowTexture';
import { vfxBus } from '@/utils/vfxBus';
import { getLevelData } from './levelData';
import { strings, type Strings } from '@/i18n/strings';
import { assetUrl } from '@/utils/assetUrl';

const TAR_BUBBLE_OFFSETS = [-0.36, -0.18, 0.02, 0.21, 0.37];

const TREASURE_UV_OFFSETS: Record<'money' | 'silver' | 'gold' | 'diamond', [number, number]> = {
  money: [0.0, 0.5],
  silver: [0.5, 0.5],
  gold: [0.0, 0.0],
  diamond: [0.5, 0.0],
};

export const Obstacles: React.FC = () => {
  const currentLevelId = useGameStore((s) => s.currentLevelId);
  const i18nLang = useGameStore((s) => s.language);
  const tSigns: Strings = strings[i18nLang];
  const gameMode = useGameStore((s) => s.gameMode);
  const hasIdol = useGameStore((s) => s.hasIdol);
  const bossHp = useGameStore((s) => s.bossHp);
  const treasures = useGameStore((s) => s.treasures);
  const healItems = useGameStore((s) => s.healItems);
  const powerUps = useGameStore((s) => s.powerUps);

  const level = useMemo(() => getLevelData(currentLevelId, gameMode), [currentLevelId, gameMode]);
  const checkpointTotems = useMemo(() => level.safeCheckpoints.slice(1), [level]);
  const crumblingPlatforms = useMemo(
    () => level.platforms.filter((p) => p.crumbling),
    [level]
  );

  const [crocTex, obstaclesTex, treasuresTex, extraPropsTex, propsV2Tex] = useTexture([
    assetUrl('/assets/croc-sheet.png'),
    assetUrl('/assets/obstacles-sheet.png'),
    assetUrl('/assets/treasures-sheet.png'),
    assetUrl('/assets/obstacles-extra-sheet.png'),
    assetUrl('/assets/props-v2-sheet.png'),
  ]);

  const shadowTex = useMemo(() => getContactShadowTexture(), []);

  const crocMaterials = useMemo(
    () =>
      level.crocs.map(() =>
        createChromaSpriteMaterial(crocTex, {
          repeat: [1.0, 0.5],
          offset: [0.0, 0.5],
          fade: [0.05, 0.05, 0.16, 0.0],
        })
      ),
    [level.crocs, crocTex]
  );

  const logMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(obstaclesTex, {
        repeat: [0.5, 0.5],
        offset: [0.0, 0.5],
      }),
    [obstaclesTex]
  );

  const scorpionMaterials = useMemo(
    () =>
      level.scorpions.map(() =>
        createChromaSpriteMaterial(obstaclesTex, {
          repeat: [0.5, 0.5],
          offset: [0.5, 0.5],
        })
      ),
    [level.scorpions, obstaclesTex]
  );

  const batMaterials = useMemo(
    () =>
      level.bats.map(() =>
        createChromaSpriteMaterial(obstaclesTex, {
          repeat: [0.5, 0.5],
          offset: [0.0, 0.0],
        })
      ),
    [level.bats, obstaclesTex]
  );

  const treasureMaterials = useMemo(
    () => ({
      money: createChromaSpriteMaterial(treasuresTex, {
        repeat: [0.5, 0.5],
        offset: TREASURE_UV_OFFSETS.money,
      }),
      silver: createChromaSpriteMaterial(treasuresTex, {
        repeat: [0.5, 0.5],
        offset: TREASURE_UV_OFFSETS.silver,
      }),
      gold: createChromaSpriteMaterial(treasuresTex, {
        repeat: [0.5, 0.5],
        offset: TREASURE_UV_OFFSETS.gold,
      }),
      diamond: createChromaSpriteMaterial(treasuresTex, {
        repeat: [0.5, 0.5],
        offset: TREASURE_UV_OFFSETS.diamond,
      }),
    }),
    [treasuresTex]
  );

  const vineSpriteMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(propsV2Tex, {
        repeat: [0.5, 0.5],
        offset: [0.5, 0.5],
      }),
    [propsV2Tex]
  );

  const tarSpriteMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(propsV2Tex, {
        repeat: [0.5, 0.5],
        offset: [0.0, 0.0],
      }),
    [propsV2Tex]
  );

  const crumblingStoneMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(propsV2Tex, {
        repeat: [0.5, 0.5],
        offset: [0.5, 0.0],
      }),
    [propsV2Tex]
  );

  const snakeMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(extraPropsTex, {
        repeat: [0.5, 0.5],
        offset: [0.0, 0.0],
      }),
    [extraPropsTex]
  );

  const fireMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(extraPropsTex, {
        repeat: [0.5, 0.5],
        offset: [0.5, 0.0],
      }),
    [extraPropsTex]
  );

  const totemTex = useMemo(() => createTotemTexture(), []);
  const healTex = useMemo(() => createHealItemTexture(), []);
  const idolTex = useMemo(() => createIdolTexture(), []);
  const portalArchTex = useMemo(() => createPortalArchTexture(), []);
  const dartTex = useMemo(() => createDartTexture(), []);
  const boulderTex = useMemo(() => createBoulderTexture(), []);
  const rollingLogTex = useMemo(() => createRollingLogTexture(), []);
  const logBarkTex = useMemo(() => createLogBarkTexture(), []);
  const rollingLogMaterials = useMemo(() => {
    const barkMat = new THREE.MeshStandardMaterial({
      map: logBarkTex,
      roughness: 0.85,
      metalness: 0.04,
    });
    const capMat = new THREE.MeshStandardMaterial({
      map: rollingLogTex,
      roughness: 0.82,
      metalness: 0.04,
    });
    return [barkMat, capMat, capMat] as [
      THREE.MeshStandardMaterial,
      THREE.MeshStandardMaterial,
      THREE.MeshStandardMaterial,
    ];
  }, [logBarkTex, rollingLogTex]);
  const staticLogMossTex = useMemo(() => createStaticLogMossTexture(), []);
  const quicksandTex = useMemo(() => createQuicksandTexture(), []);
  const secretWallTex = useMemo(() => createSecretWallTexture(), []);
  const balloonTex = useMemo(() => createBalloonTexture(), []);
  const woodSignTextures = useMemo(
    () => [
      createWoodSignTexture(tSigns.signRun),
      createWoodSignTexture(tSigns.signLadder),
      createWoodSignTexture(tSigns.signVine),
    ],
    [tSigns]
  );
  const powerUpTextures = useMemo(
    () => ({
      shield: createPowerUpTexture('shield'),
      speed: createPowerUpTexture('speed'),
      magnet: createPowerUpTexture('magnet'),
      doublejump: createPowerUpTexture('doublejump'),
    }),
    []
  );
  const bossTextures = useMemo(
    () => ({
      'croc-king': createBossTexture('croc-king'),
      serpent: createBossTexture('serpent'),
      totem: createBossTexture('totem'),
    }),
    []
  );
  const vineBranchTex = useMemo(() => createVineBranchTexture(), []);

  useEffect(() => {
    return () => {
      crocMaterials.forEach((m) => m.dispose());
      scorpionMaterials.forEach((m) => m.dispose());
      batMaterials.forEach((m) => m.dispose());
    };
  }, [crocMaterials, scorpionMaterials, batMaterials]);

  useEffect(() => {
    return () => {
      logMaterial.dispose();
      Object.values(treasureMaterials).forEach((m) => m.dispose());
      vineSpriteMaterial.dispose();
      tarSpriteMaterial.dispose();
      crumblingStoneMaterial.dispose();
      snakeMaterial.dispose();
      fireMaterial.dispose();
      totemTex.dispose();
      healTex.dispose();
      idolTex.dispose();
      portalArchTex.dispose();
      dartTex.dispose();
      boulderTex.dispose();
      rollingLogTex.dispose();
      logBarkTex.dispose();
      rollingLogMaterials.forEach((m) => m.dispose());
      staticLogMossTex.dispose();
      quicksandTex.dispose();
      secretWallTex.dispose();
      balloonTex.dispose();
      woodSignTextures.forEach((t) => t.dispose());
      vineBranchTex.dispose();
      Object.values(powerUpTextures).forEach((t) => t.dispose());
      Object.values(bossTextures).forEach((t) => t.dispose());
    };
  }, [
    logMaterial,
    treasureMaterials,
    vineSpriteMaterial,
    tarSpriteMaterial,
    crumblingStoneMaterial,
    snakeMaterial,
    fireMaterial,
    totemTex,
    healTex,
    idolTex,
    portalArchTex,
    dartTex,
    boulderTex,
    rollingLogTex,
    logBarkTex,
    rollingLogMaterials,
    staticLogMossTex,
    quicksandTex,
    secretWallTex,
    balloonTex,
    woodSignTextures,
    vineBranchTex,
    powerUpTextures,
    bossTextures,
  ]);

  const trapRefs = useRef<(THREE.Mesh | null)[]>([]);
  const totemFlameRefs = useRef<(THREE.Mesh | null)[]>([]);
  const healRefs = useRef<(THREE.Group | null)[]>([]);
  const powerUpRefs = useRef<(THREE.Group | null)[]>([]);
  const bossGroupRef = useRef<THREE.Group>(null);
  const bossSpriteRef = useRef<THREE.Mesh>(null);
  const bossMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const crumbleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const dartRefs = useRef<(THREE.Mesh | null)[]>([]);
  const idolGroupRef = useRef<THREE.Group>(null);
  const portalGlowRef = useRef<THREE.Mesh>(null);
  const boulderGroupRef = useRef<THREE.Group>(null);
  const boulderSpriteRef = useRef<THREE.Mesh>(null);

  const vineRefs = useRef<(THREE.Group | null)[]>([]);
  const vineTipMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const crocRefs = useRef<(THREE.Mesh | null)[]>([]);
  const crocPrevOpen = useRef<boolean[]>([]);
  const logRefs = useRef<(THREE.Group | null)[]>([]);
  const logSpriteRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rollingDustTimer = useRef<number>(0);
  const tarRefs = useRef<(THREE.Group | null)[]>([]);
  const tarBubbleRefs = useRef<(THREE.Mesh | null)[][]>([]);
  const quicksandRefs = useRef<(THREE.Mesh | null)[]>([]);
  const secretWallRefs = useRef<(THREE.Group | null)[]>([]);
  const balloonRefs = useRef<(THREE.Group | null)[]>([]);
  const balloonBonusRefs = useRef<(THREE.Mesh | null)[]>([]);
  const scorpRefs = useRef<(THREE.Group | null)[]>([]);
  const batRefs = useRef<(THREE.Group | null)[]>([]);
  const treasureRefs = useRef<(THREE.Group | null)[]>([]);

  const collectedCount = treasures.filter((tr) => tr.collected).length;
  const portalUnlocked = Boolean(
    hasIdol &&
      collectedCount >= level.requiredTreasures &&
      (!level.boss || bossHp <= 0)
  );

  useFrame((state, rawDelta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(rawDelta, 0.05);
    const storeState = useGameStore.getState();
    const speedMult = level.speedMultiplier * (storeState.gameMode === 'storm' ? 1.2 : 1.0);

    level.vines.forEach((vine, i) => {
      const g = vineRefs.current[i];
      if (g) g.rotation.z = Math.sin(t * 2.3 + vine.phaseOffset) * 0.65;
      const tipMat = vineTipMatRefs.current[i];
      if (tipMat) {
        tipMat.emissiveIntensity = 0.45 + Math.sin(t * 4.0 + vine.phaseOffset) * 0.35;
      }
    });

    level.crocs.forEach((croc, i) => {
      const mat = crocMaterials[i];
      if (!mat) return;
      const jawOpen = Math.sin(t * 2.2 + croc.phaseOffset) > 0.25;
      mat.uniforms.uOffset.value.set(0.0, jawOpen ? 0.0 : 0.5);

      const mesh = crocRefs.current[i];
      if (mesh) {
        mesh.position.y = croc.y + 0.18 + Math.sin(t * 2.6 + croc.phaseOffset) * 0.035;
      }

      const prevOpen = crocPrevOpen.current[i] ?? false;
      if (jawOpen && !prevOpen) {
        vfxBus.emitSplash(croc.x + 0.45, croc.y + 0.05, 5);
      }
      crocPrevOpen.current[i] = jawOpen;
    });

    rollingDustTimer.current -= dt;
    const emitRollingDust = rollingDustTimer.current <= 0;
    if (emitRollingDust) rollingDustTimer.current = 0.22;

    level.rollingLogs.forEach((log, i) => {
      const g = logRefs.current[i];
      if (g) {
        const span = log.startX - log.endX;
        const cycle = (t * log.speed * speedMult + log.offset * 4) % span;
        g.position.x = log.startX - cycle;
        if (emitRollingDust && Math.abs(g.position.x - vfxBus.playerX) < 12) {
          vfxBus.emitDust(g.position.x + 0.18, log.y - 0.34, 1, false);
        }
      }
      const sp = logSpriteRefs.current[i];
      if (sp) {
        const radius = 0.31;
        const omega = (log.speed * speedMult) / radius;
        sp.rotation.y = t * omega + i;
        sp.position.y = Math.abs(Math.sin(t * omega * 1.4 + i)) * 0.025;
      }
    });

    level.tarPits.forEach((tar, i) => {
      const g = tarRefs.current[i];
      if (g) {
        g.scale.x = 0.75 + 0.25 * Math.sin(t * 1.8);
      }
      const bubbles = tarBubbleRefs.current[i];
      if (bubbles) {
        bubbles.forEach((b, bi) => {
          if (!b) return;
          const phase = (t * 0.95 + i * 0.7 + bi * 0.37) % 1;
          const popScale =
            phase < 0.85 ? Math.sin((phase / 0.85) * Math.PI * 0.75) : (1 - phase) * 4;
          const s = Math.max(0.01, popScale * 0.14);
          b.scale.set(s, s * 0.85, s);
          b.position.y = 0.06 + phase * 0.09;
        });
      }
    });

    level.quicksands?.forEach((qs, i) => {
      const mesh = quicksandRefs.current[i];
      if (!mesh) return;
      const openFactor = Math.max(0.05, 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / qs.period + qs.phase));
      mesh.scale.set(openFactor, 1, 1);
    });

    level.secretWalls?.forEach((sw, i) => {
      const g = secretWallRefs.current[i];
      if (!g) return;
      g.visible = !vfxBus.brokenSecretWalls.has(sw.id);
    });

    level.balloons?.forEach((b, i) => {
      const st = vfxBus.balloonStates.get(b.id);
      const curY = st ? st.y : b.startY;
      const bg = balloonRefs.current[i];
      if (bg) {
        bg.position.y = curY + Math.sin(t * 2.4 + i) * 0.08;
        bg.rotation.z = Math.sin(t * 1.6 + i) * 0.07;
      }
      const bm = balloonBonusRefs.current[i];
      if (bm) {
        bm.visible = !st?.collected;
        if (!st?.collected) {
          bm.position.y = b.bonusY + Math.sin(t * 3.5 + i) * 0.12;
          bm.rotation.z = t * 1.5;
        }
      }
    });

    level.scorpions.forEach((sc, i) => {
      const g = scorpRefs.current[i];
      const mat = scorpionMaterials[i];
      if (g && mat) {
        const mid = (sc.minX + sc.maxX) / 2;
        const amp = (sc.maxX - sc.minX) / 2;
        const omega = (sc.speed * speedMult) / amp;
        g.position.x = mid + Math.sin(t * omega) * amp;
        const dir = Math.cos(t * omega) >= 0 ? 1 : -1;
        mat.uniforms.uFlipX.value = dir < 0 ? 1.0 : 0.0;
        g.position.y = sc.y + Math.abs(Math.sin(t * 13 + i)) * 0.04;
      }
    });

    level.bats.forEach((bat, i) => {
      const g = batRefs.current[i];
      const mat = batMaterials[i];
      if (g && mat) {
        const mid = (bat.minX + bat.maxX) / 2;
        const amp = (bat.maxX - bat.minX) / 2;
        const omega = (bat.speed * speedMult) / amp;
        g.position.x = mid + Math.cos(t * omega) * amp;
        g.position.y = bat.baseY + Math.sin(t * 5) * 0.25;

        const dir = -Math.sin(t * omega) >= 0 ? 1 : -1;
        mat.uniforms.uFlipX.value = dir < 0 ? 1.0 : 0.0;
        g.rotation.z = dir * -0.08 + Math.sin(t * 10 + i) * 0.06;

        const wingDown = Math.floor(t * 7.5 + i) % 2 === 1;
        mat.uniforms.uOffset.value.set(wingDown ? 0.5 : 0.0, 0.0);
      }
    });

    // Plataformas quebradiças
    crumblingPlatforms.forEach((p, i) => {
      const mesh = crumbleRefs.current[i];
      if (!mesh) return;
      const st = vfxBus.crumblingStates.get(p.id);
      if (!st || st.state === 'idle') {
        mesh.visible = true;
        mesh.position.set(p.x, p.y - 0.02, 0.12);
        mesh.rotation.z = 0;
      } else if (st.state === 'shaking') {
        mesh.visible = true;
        mesh.position.set(p.x + Math.sin(t * 60) * 0.07, p.y - 0.02 - st.timer * 0.12, 0.12);
        mesh.rotation.z = Math.sin(t * 45) * 0.05;
      } else {
        mesh.visible = st.timer < 0.35;
        mesh.position.set(p.x, p.y - 0.2 - st.timer * 8.0, 0.12);
        mesh.rotation.z = st.timer * 0.9;
      }
    });

    // Armadilhas rítmicas (estalactites nas cavernas)
    level.dartTraps.forEach((dtTrap, i) => {
      const mesh = dartRefs.current[i];
      if (!mesh) return;
      const cycle = ((t + dtTrap.phase) % dtTrap.period) / dtTrap.period;
      if (cycle < 0.55) {
        mesh.position.set(dtTrap.x, dtTrap.y, 0.24);
      } else if (cycle < 0.72) {
        mesh.position.set(dtTrap.x + Math.sin(t * 65) * 0.07, dtTrap.y, 0.24);
      } else if (cycle < 0.88) {
        const dropFrac = (cycle - 0.72) / 0.16;
        mesh.position.set(dtTrap.x, THREE.MathUtils.lerp(dtTrap.y, -3.55, dropFrac), 0.24);
      } else {
        const upFrac = (cycle - 0.88) / 0.12;
        mesh.position.set(dtTrap.x, THREE.MathUtils.lerp(-3.55, dtTrap.y, upFrac), 0.24);
      }
    });

    // Totens de Checkpoint
    checkpointTotems.forEach((cp, i) => {
      const flame = totemFlameRefs.current[i];
      if (!flame) return;
      const active = vfxBus.activeCheckpoints.has(cp);
      flame.visible = active;
      if (active) {
        const s = 1 + Math.sin(t * 12 + i) * 0.14;
        flame.scale.set(s, s * 1.15, 1);
      }
    });

    // Ídolo Maia flutuando
    if (idolGroupRef.current && level.idolPosition && !storeState.hasIdol) {
      idolGroupRef.current.position.y = level.idolPosition[1] + Math.sin(t * 3.4) * 0.14;
      const p = 1 + Math.sin(t * 4.5) * 0.06;
      idolGroupRef.current.scale.set(p, p, 1);
    }

    // Portal Maia
    if (portalGlowRef.current) {
      portalGlowRef.current.rotation.z = t * (portalUnlocked ? 1.8 : 0.35);
      const s = portalUnlocked ? 1 + Math.sin(t * 5) * 0.08 : 0.85;
      portalGlowRef.current.scale.set(s, s, 1);
    }

    // Pedra Gigante perseguindo o jogador
    if (boulderGroupRef.current) {
      boulderGroupRef.current.visible = vfxBus.boulderActive;
      if (vfxBus.boulderActive) {
        boulderGroupRef.current.position.set(vfxBus.boulderX, vfxBus.boulderY, 0.42);
        if (boulderSpriteRef.current) {
          boulderSpriteRef.current.rotation.z = vfxBus.boulderRot;
        }
      }
    }

    // Itens de Cura flutuando
    healItems.forEach((item, i) => {
      const g = healRefs.current[i];
      if (g && !item.collected) {
        g.position.y = item.position[1] + Math.sin(t * 3.5 + i) * 0.12;
      }
    });

    // Power-ups flutuando e girando sutilmente
    powerUps.forEach((pu, i) => {
      const g = powerUpRefs.current[i];
      if (g && !pu.collected) {
        g.position.y = pu.position[1] + Math.sin(t * 3.8 + i) * 0.14;
        const p = 1 + Math.sin(t * 5 + i) * 0.06;
        g.scale.set(p, p, 1);
      }
    });

    // Chefe de Fase sincronizado com vfxBus
    if (bossGroupRef.current && level.boss) {
      bossGroupRef.current.visible = storeState.bossHp > 0;
      if (storeState.bossHp > 0) {
        bossGroupRef.current.position.set(vfxBus.bossX, vfxBus.bossY, 0.34);
        if (bossSpriteRef.current) {
          bossSpriteRef.current.scale.x = vfxBus.bossFacing < 0 ? 1 : -1;
        }
        if (bossMatRef.current) {
          bossMatRef.current.color.set(vfxBus.bossHitFlash > 0 ? '#fecaca' : '#ffffff');
          bossMatRef.current.opacity =
            vfxBus.bossHitFlash > 0 && Math.floor(t * 24) % 2 === 0 ? 0.55 : 1.0;
        }
      }
    }

    // Tesouros pintados HD flutuando
    treasures.forEach((tr, i) => {
      const g = treasureRefs.current[i];
      if (g && !tr.collected) {
        g.position.y = tr.position[1] + Math.sin(t * 3.2 + i) * 0.12;
        const pulse = 1 + Math.sin(t * 4.5 + i) * 0.05;
        g.scale.set(pulse, pulse, 1);
      }
    });

    // Cobras e fogueiras
    level.staticTraps.forEach((trap, i) => {
      const mesh = trapRefs.current[i];
      if (!mesh) return;
      if (trap.kind === 'fire') {
        const flicker = 1 + Math.sin(t * 16 + i * 2) * 0.07;
        mesh.scale.set(1, flicker, 1);
      } else {
        mesh.scale.set(1 + Math.sin(t * 4 + i) * 0.04, 1 - Math.sin(t * 4 + i) * 0.03, 1);
      }
    });
  });

  return (
    <group>
      {/* Cipós Tropicais Pintados HD com Galho & Copa Fixos no Topo */}
      {level.vines.map((vine, i) => (
        <group key={vine.id} position={vine.anchor}>
          <mesh position={[0, 0.34, 0.02]} scale={[i % 2 === 0 ? 1 : -1, 1, 1]}>
            <planeGeometry args={[3.4, 1.7]} />
            <meshBasicMaterial map={vineBranchTex} transparent depthWrite={false} />
          </mesh>
          <group
            ref={(el) => {
              vineRefs.current[i] = el;
            }}
          >
            <mesh position={[0, -vine.length / 2, 0]} material={vineSpriteMaterial}>
              <planeGeometry args={[1.15, vine.length]} />
            </mesh>
            <mesh position={[0, -vine.length + 0.4, 0.04]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial
                ref={(el) => {
                  vineTipMatRefs.current[i] = el;
                }}
                color="#a3e635"
                emissive="#a3e635"
                emissiveIntensity={0.45}
                transparent
                opacity={0.26}
                roughness={0.4}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Plataformas Quebradiças de Ruína Maia */}
      {crumblingPlatforms.map((p, i) => (
        <mesh
          key={p.id}
          ref={(el) => {
            crumbleRefs.current[i] = el;
          }}
          position={[p.x, p.y - 0.02, 0.12]}
          material={crumblingStoneMaterial}
        >
          <planeGeometry args={[p.w + 0.75, 1.45]} />
        </mesh>
      ))}

      {/* Armadilhas Rítmicas (Estalactites nas Cavernas) */}
      {level.dartTraps.map((dtTrap, i) => (
        <mesh
          key={dtTrap.id}
          ref={(el) => {
            dartRefs.current[i] = el;
          }}
          position={[dtTrap.x, dtTrap.y, 0.24]}
        >
          <planeGeometry args={[0.72, 1.35]} />
          <meshBasicMaterial map={dartTex} transparent depthWrite={false} />
        </mesh>
      ))}

      {/* Jacarés Ilustrados em Alta Definição */}
      {level.crocs.map((croc, i) => (
        <mesh
          key={croc.id}
          ref={(el) => {
            crocRefs.current[i] = el;
          }}
          position={[croc.x, croc.y + 0.18, 0.22]}
          material={crocMaterials[i]}
        >
          <planeGeometry args={[2.8, 1.4]} />
        </mesh>
      ))}

      {/* Troncos Rolantes Cilíndricos 3D 2.5D (Compactos e Naturais) + Sombra de Contato */}
      {level.rollingLogs.map((log, i) => (
        <group
          key={log.id}
          ref={(el) => {
            logRefs.current[i] = el;
          }}
          position={[log.startX, log.y - 0.1, 0.26]}
        >
          <mesh position={[0, -0.30, -0.04]}>
            <planeGeometry args={[1.15, 0.28]} />
            <meshBasicMaterial map={shadowTex} transparent opacity={0.62} depthWrite={false} />
          </mesh>
          <group rotation={[0.08, -0.28, 0]}>
            <mesh
              ref={(el) => {
                logSpriteRefs.current[i] = el;
              }}
              rotation={[Math.PI / 2, 0, 0]}
              material={rollingLogMaterials}
            >
              <cylinderGeometry args={[0.31, 0.31, 1.15, 16]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Poços de Piche Orgânicos Pintados HD com Bolhas Animadas */}
      {level.tarPits.map((tar, i) => (
        <group
          key={tar.id}
          ref={(el) => {
            tarRefs.current[i] = el;
          }}
          position={[tar.x, tar.y, 0.2]}
        >
          <mesh position={[0, 0.04, 0]} material={tarSpriteMaterial}>
            <planeGeometry args={[tar.baseWidth + 0.7, 0.95]} />
          </mesh>
          {TAR_BUBBLE_OFFSETS.map((off, bi) => (
            <mesh
              key={bi}
              ref={(el) => {
                if (!tarBubbleRefs.current[i]) tarBubbleRefs.current[i] = [];
                tarBubbleRefs.current[i][bi] = el;
              }}
              position={[off * tar.baseWidth, 0.08, (bi % 2 === 0 ? 1 : -1) * 0.28]}
            >
              <sphereGeometry args={[1, 10, 10]} />
              <meshStandardMaterial
                color="#261f30"
                emissive="#1a1224"
                roughness={0.12}
                metalness={0.75}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Troncos Caídos Parados com Mato e Raízes na Base (Clássico Atari) */}
      {level.staticLogs?.map((slog) => (
        <group key={slog.id} position={[slog.x, slog.y, 0.26]}>
          <mesh position={[0, -0.39, -0.04]}>
            <planeGeometry args={[1.3, 0.3]} />
            <meshBasicMaterial map={shadowTex} transparent opacity={0.58} depthWrite={false} />
          </mesh>
          <mesh material={logMaterial}>
            <planeGeometry args={[1.5, 1.5]} />
          </mesh>
          <mesh position={[0, -0.14, 0.03]}>
            <planeGeometry args={[1.45, 0.72]} />
            <meshBasicMaterial map={staticLogMossTex} transparent depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Areia Movediça Pulsante (Abre e fecha em ciclo Atari!) */}
      {level.quicksands?.map((qs, i) => (
        <mesh
          key={qs.id}
          ref={(el) => {
            quicksandRefs.current[i] = el;
          }}
          position={[qs.x, qs.y + 0.03, 0.19]}
        >
          <planeGeometry args={[qs.maxWidth + 0.6, 0.92]} />
          <meshBasicMaterial map={quicksandTex} transparent depthWrite={false} />
        </mesh>
      ))}

      {/* Paredes Secretas Quebráveis na Caverna (+5000 Bônus) */}
      {level.secretWalls?.map((sw, i) => (
        <group
          key={sw.id}
          ref={(el) => {
            secretWallRefs.current[i] = el;
          }}
          position={[sw.x, sw.y, 0.25]}
        >
          <mesh>
            <planeGeometry args={[1.45, 2.3]} />
            <meshBasicMaterial map={secretWallTex} transparent />
          </mesh>
        </group>
      ))}

      {/* Balão Vermelho Clássico (sobe até o bônus aéreo) */}
      {level.balloons?.map((b, i) => (
        <group key={b.id}>
          <group
            ref={(el) => {
              balloonRefs.current[i] = el;
            }}
            position={[b.x, b.startY, 0.24]}
          >
            <mesh>
              <planeGeometry args={[1.25, 2.0]} />
              <meshBasicMaterial map={balloonTex} transparent depthWrite={false} />
            </mesh>
          </group>
          <mesh
            ref={(el) => {
              balloonBonusRefs.current[i] = el;
            }}
            position={[b.x, b.bonusY, 0.26]}
          >
            <planeGeometry args={[0.95, 0.95]} />
            <meshBasicMaterial map={idolTex} transparent depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Placas de Madeira Integradas na Fase 1 */}
      {level.id === 1 &&
        [
          { x: 6.5, tex: woodSignTextures[0] },
          { x: 14.5, tex: woodSignTextures[1] },
          { x: 49.0, tex: woodSignTextures[2] },
        ].map((sg, idx) => (
          <mesh key={`sign-${idx}`} position={[sg.x, 0.58, 0.08]}>
            <planeGeometry args={[1.32, 0.99]} />
            <meshBasicMaterial map={sg.tex} transparent depthWrite={false} />
          </mesh>
        ))}

      {/* Cobras e Fogueiras Clássicas em Arte Pintada HD */}
      {level.staticTraps.map((trap, i) => (
        <group key={trap.id} position={[trap.x, trap.y, 0.28]}>
          <mesh position={[0, -0.41, -0.04]}>
            <planeGeometry args={[1.2, 0.28]} />
            <meshBasicMaterial map={shadowTex} transparent opacity={0.55} depthWrite={false} />
          </mesh>
          <mesh
            ref={(el) => {
              trapRefs.current[i] = el;
            }}
            material={trap.kind === 'snake' ? snakeMaterial : fireMaterial}
          >
            <planeGeometry args={[1.25, 1.25]} />
          </mesh>
        </group>
      ))}

      {/* Escorpiões Subterrâneos em Arte Pintada HD + Sombra de Contato */}
      {level.scorpions.map((sc, i) => (
        <group
          key={sc.id}
          ref={(el) => {
            scorpRefs.current[i] = el;
          }}
          position={[sc.minX, sc.y, 0.28]}
        >
          <mesh position={[0, -0.22, -0.04]}>
            <planeGeometry args={[1.1, 0.26]} />
            <meshBasicMaterial map={shadowTex} transparent opacity={0.6} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.22, 0]} material={scorpionMaterials[i]}>
            <planeGeometry args={[1.35, 1.35]} />
          </mesh>
        </group>
      ))}

      {/* Morcegos em Arte Pintada HD */}
      {level.bats.map((bat, i) => (
        <group
          key={bat.id}
          ref={(el) => {
            batRefs.current[i] = el;
          }}
          position={[bat.minX, bat.baseY, 0.28]}
        >
          <mesh material={batMaterials[i]}>
            <planeGeometry args={[1.55, 1.55]} />
          </mesh>
        </group>
      ))}

      {/* Totens Maias de Checkpoint */}
      {checkpointTotems.map((cp, i) => (
        <group key={`cp-${level.id}-${cp}`} position={[cp, 0.72, -0.05]}>
          <mesh>
            <planeGeometry args={[0.85, 1.65]} />
            <meshBasicMaterial map={totemTex} transparent depthWrite={false} />
          </mesh>
          <mesh
            ref={(el) => {
              totemFlameRefs.current[i] = el;
            }}
            position={[0, 0.56, 0.03]}
            visible={false}
          >
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshBasicMaterial color="#4ade80" transparent opacity={0.92} />
          </mesh>
        </group>
      ))}

      {/* Ídolo Maia Dourado no Subterrâneo */}
      {level.idolPosition && !hasIdol && (
        <group
          ref={idolGroupRef}
          position={[level.idolPosition[0], level.idolPosition[1], 0.3]}
        >
          <mesh>
            <planeGeometry args={[1.35, 1.35]} />
            <meshBasicMaterial map={idolTex} transparent depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Portal do Templo Maia (Final de Fase) */}
      {level.portalX !== null && (
        <group position={[level.portalX, 1.55, 0.08]}>
          <mesh
            ref={portalGlowRef}
            position={[0, -0.1, -0.02]}
          >
            <ringGeometry args={[0.55, 1.05, 16]} />
            <meshBasicMaterial
              color={portalUnlocked ? '#2dd4bf' : '#ef4444'}
              transparent
              opacity={portalUnlocked ? 0.85 : 0.42}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh>
            <planeGeometry args={[3.2, 3.2]} />
            <meshBasicMaterial map={portalArchTex} transparent depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Pedra Gigante da Fuga Final */}
      {level.boulderChase && (
        <group ref={boulderGroupRef} position={[-100, 1.6, 0.42]} visible={false}>
          <mesh position={[0, -1.5, -0.05]}>
            <planeGeometry args={[3.1, 0.48]} />
            <meshBasicMaterial map={shadowTex} transparent opacity={0.68} depthWrite={false} />
          </mesh>
          <mesh ref={boulderSpriteRef}>
            <planeGeometry args={[3.4, 3.4]} />
            <meshBasicMaterial map={boulderTex} transparent depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Itens de Cura nas Cavernas */}
      {healItems.map((item, i) => {
        if (item.collected) return null;
        return (
          <group
            key={item.id}
            ref={(el) => {
              healRefs.current[i] = el;
            }}
            position={[item.position[0], item.position[1], 0.28]}
          >
            <mesh>
              <planeGeometry args={[0.92, 0.92]} />
              <meshBasicMaterial map={healTex} transparent depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* Power-ups Temporários (Escudo, Velocidade, Ímã, Pulo Duplo) */}
      {powerUps.map((pu, i) => {
        if (pu.collected) return null;
        return (
          <group
            key={pu.id}
            ref={(el) => {
              powerUpRefs.current[i] = el;
            }}
            position={[pu.position[0], pu.position[1], 0.3]}
          >
            <mesh>
              <planeGeometry args={[1.1, 1.1]} />
              <meshBasicMaterial map={powerUpTextures[pu.type]} transparent depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* Chefe Guardião da Fase */}
      {level.boss && bossHp > 0 && (
        <group
          ref={bossGroupRef}
          position={[level.boss.arenaMaxX - 4, level.boss.y + 0.55, 0.34]}
        >
          <mesh position={[0, -0.95, -0.05]}>
            <planeGeometry args={[2.5, 0.42]} />
            <meshBasicMaterial map={shadowTex} transparent opacity={0.65} depthWrite={false} />
          </mesh>
          <mesh ref={bossSpriteRef}>
            <planeGeometry args={[2.75, 2.75]} />
            <meshBasicMaterial
              ref={bossMatRef}
              map={bossTextures[level.boss.kind]}
              transparent
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Tesouros Clássicos em Arte Pintada HD */}
      {treasures.map((tr, i) => {
        if (tr.collected) return null;
        return (
          <group
            key={tr.id}
            ref={(el) => {
              treasureRefs.current[i] = el;
            }}
            position={[tr.position[0], tr.position[1], 0.28]}
          >
            <mesh material={treasureMaterials[tr.type]}>
              <planeGeometry args={[1.25, 1.25]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
