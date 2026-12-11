'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { EXPLORER_SKINS, useGameStore } from '@/store/gameStore';
import { soundEngine } from '@/utils/soundEngine';
import { triggerHaptic } from '@/utils/haptics';
import { createChromaSpriteMaterial } from '@/utils/chromaKeyMaterial';
import { getContactShadowTexture } from '@/utils/shadowTexture';
import { vfxBus } from '@/utils/vfxBus';
import { getLevelData, WORLD_MIN_X } from './levelData';
import { getCameraProfile } from './cameraProfile';
import { strings, getBossName, type Strings } from '@/i18n/strings';
import { assetUrl } from '@/utils/assetUrl';

const RUN_CYCLE_OFFSETS: [number, number][] = [
  [0.0, 0.5],
  [0.25, 0.5],
  [0.5, 0.5],
  [0.75, 0.5],
  [0.0, 0.0],
  [0.25, 0.0],
];

export const Player: React.FC = () => {
  const { camera, size } = useThree();
  const language = useGameStore((s) => s.language);
  const i18n: Strings = strings[language];
  const spriteMeshRef = useRef<THREE.Mesh>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shieldRingRef = useRef<THREE.Mesh>(null);

  const currentLevelId = useGameStore((s) => s.currentLevelId);
  const gameMode = useGameStore((s) => s.gameMode);
  const selectedSkin = useGameStore((s) => s.selectedSkin);
  const resetSignal = useGameStore((s) => s.resetSignal);
  const level = useMemo(() => getLevelData(currentLevelId, gameMode), [currentLevelId, gameMode]);

  const [explorerTex, explorerRunTex, explorerExtraActionTex] = useTexture([
    assetUrl('/assets/explorer-sheet.png'),
    assetUrl('/assets/explorer-run-sheet.png'),
    assetUrl('/assets/explorer-action-sheet.png'),
  ]);
  const shadowTex = useMemo(() => getContactShadowTexture(), []);

  const actionMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(explorerTex, {
        repeat: [0.5, 0.5],
        offset: [0.5, 0.5],
        useNativeAlpha: true,
      }),
    [explorerTex]
  );

  const runMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(explorerRunTex, {
        repeat: [0.25, 0.5],
        offset: [0.5, 0.5],
        useNativeAlpha: true,
      }),
    [explorerRunTex]
  );

  const extraActionMaterial = useMemo(
    () =>
      createChromaSpriteMaterial(explorerExtraActionTex, {
        repeat: [0.5, 0.5],
        offset: [0.0, 0.5],
        useNativeAlpha: true,
      }),
    [explorerExtraActionTex]
  );

  useEffect(() => {
    return () => {
      actionMaterial.dispose();
      runMaterial.dispose();
      extraActionMaterial.dispose();
    };
  }, [actionMaterial, runMaterial, extraActionMaterial]);

  const pos = useRef(new THREE.Vector3(2, 0.2, 0.3));
  const vel = useRef(new THREE.Vector3(0, 0, 0));
  const facing = useRef<number>(1);
  const grounded = useRef<boolean>(false);
  const wasGrounded = useRef<boolean>(false);
  const coyoteTimer = useRef<number>(0);
  const jumpBufferTimer = useRef<number>(0);
  const isCrouching = useRef<boolean>(false);
  const onLadder = useRef<boolean>(false);
  const attachedVineId = useRef<string | null>(null);
  const lastVineId = useRef<string | null>(null);
  const attachedBalloonId = useRef<string | null>(null);
  const balloonCooldown = useRef<number>(0);
  const slideTimer = useRef<number>(0);
  const slideCooldown = useRef<number>(0);
  const sameVineCooldown = useRef<number>(0);
  const otherVineCooldown = useRef<number>(0);
  const hurtTimer = useRef<number>(0);
  const dustTimer = useRef<number>(0);
  const stepSoundTimer = useRef<number>(0);
  const ladderSoundTimer = useRef<number>(0);
  const portalNoticeCooldown = useRef<number>(0);
  const boulderSoundTimer = useRef<number>(0);
  const boulderFinished = useRef<boolean>(false);
  const airJumpsLeft = useRef<number>(0);
  const bossState = useRef<{ x: number; dir: number }>({ x: 0, dir: -1 });
  const bossHitCooldown = useRef<number>(0);
  const secondTimer = useRef<number>(0);
  const prevGamepadJump = useRef<boolean>(false);
  const prevMobileJump = useRef<boolean>(false);
  const prevGamepadStart = useRef<boolean>(false);
  const runPhase = useRef<number>(0);
  const climbPhase = useRef<number>(0);
  const squashX = useRef<number>(1);
  const squashY = useRef<number>(1);
  const prevInputX = useRef<number>(0);
  const camLookAhead = useRef<number>(2.1);
  const checkpointX = useRef<number>(level.safeCheckpoints[0] ?? 2);
  const lastLevelIdRef = useRef<number>(level.id);
  const endlessLapOffset = useRef<number>(0);
  const maxEndlessDistance = useRef<number>(0);

  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (!e.repeat && ['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
        jumpBufferTimer.current = 0.14;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        useGameStore.getState().togglePause();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const onWindowBlur = () => {
      keys.current = {};
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, []);

  useEffect(() => {
    const skin = EXPLORER_SKINS.find((s) => s.id === selectedSkin);
    const tintColor = skin?.tint ?? '#ffffff';
    actionMaterial.uniforms.uTint.value.set(tintColor);
    runMaterial.uniforms.uTint.value.set(tintColor);
    extraActionMaterial.uniforms.uTint.value.set(tintColor);
  }, [selectedSkin, actionMaterial, runMaterial, extraActionMaterial]);

  useEffect(() => {
    const state = useGameStore.getState();
    const levelChanged = lastLevelIdRef.current !== level.id;
    lastLevelIdRef.current = level.id;

    const isFreshStart =
      levelChanged ||
      (state.lives === 3 &&
        state.health === 3 &&
        !state.hasIdol &&
        state.treasures.every((t) => !t.collected));

    if (isFreshStart) {
      checkpointX.current = level.safeCheckpoints[0] ?? 2;
      endlessLapOffset.current = 0;
      maxEndlessDistance.current = 0;
      vfxBus.clear();
    } else {
      vfxBus.boulderActive = false;
      vfxBus.crumblingStates.clear();
    }

    boulderFinished.current = false;
    airJumpsLeft.current = 0;
    bossHitCooldown.current = 0;
    if (level.boss) {
      bossState.current = { x: level.boss.arenaMaxX - 5, dir: -1 };
      vfxBus.bossX = bossState.current.x;
      vfxBus.bossY = level.boss.y + 0.55;
      vfxBus.bossFacing = -1;
      vfxBus.bossHitFlash = 0;
    }
    pos.current.set(checkpointX.current, 0.25, 0.3);
    vel.current.set(0, 0, 0);
    attachedVineId.current = null;
    lastVineId.current = null;
    attachedBalloonId.current = null;
    balloonCooldown.current = 0;
    slideTimer.current = 0;
    slideCooldown.current = 0;
    onLadder.current = false;
    grounded.current = false;
    wasGrounded.current = false;
    hurtTimer.current = 0;
    facing.current = 1;
    squashX.current = 1;
    squashY.current = 1;
    prevInputX.current = 0;
    prevMobileJump.current = false;
    camLookAhead.current = 2.1;
    if (!isFreshStart) {
      // 2.1 era o offset fixo antigo; com perfil de câmera o valor muda por tela.
      const perfilCheckpoint = getCameraProfile(size.width / size.height, size.height < 520);
      const pisoCheckpoint = Math.min(
        4.5,
        WORLD_MIN_X + 0.38 * perfilCheckpoint.visibleWidth
      );
      camera.position.x = THREE.MathUtils.clamp(
        checkpointX.current + perfilCheckpoint.offsetX,
        pisoCheckpoint,
        level.worldMaxX - pisoCheckpoint
      );
      vfxBus.emitFloatingText(i18n.msgSafePoint, '#fde047', checkpointX.current, 1.55);
    }
  }, [resetSignal, level, camera, size]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const store = useGameStore.getState();
    const t = state.clock.elapsedTime;

    store.decayTimers(dt);

    // Leitura de Gamepad (funciona também para despausar via Start)
    const pads =
      typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads || []).find((p) => p && p.connected) ?? null;
    const padStart = Boolean(pad?.buttons[9]?.pressed);
    if (
      padStart &&
      !prevGamepadStart.current &&
      (store.status === 'playing' || store.status === 'paused')
    ) {
      store.togglePause();
    }
    prevGamepadStart.current = padStart;

    if (store.status !== 'playing') {
      soundEngine.updateAmbience(false, 0, dt);
      soundEngine.updateMusic(false, 'jungle', dt);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, pos.current.x + 4, dt * 2);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, pos.current.y + 1.6, dt * 2);
      camera.position.z = size.height < 520 ? 13.8 : 12.8;
      camera.lookAt(camera.position.x, camera.position.y - 0.5, 0);
      return;
    }

    // Atualiza estado de plataformas quebradiças
    for (const p of level.platforms) {
      if (!p.crumbling) continue;
      const st = vfxBus.crumblingStates.get(p.id);
      if (!st) continue;
      st.timer += dt;
      if (st.state === 'shaking' && st.timer >= 0.72) {
        st.state = 'fallen';
        st.timer = 0;
        soundEngine.playCrumble();
        vfxBus.emitDust(p.x, p.y + 0.1, 8, true);
      } else if (st.state === 'fallen' && st.timer >= 3.2) {
        vfxBus.crumblingStates.delete(p.id);
      }
    }

    secondTimer.current += dt;
    if (secondTimer.current >= 1.0) {
      const whole = Math.floor(secondTimer.current);
      secondTimer.current -= whole;
      store.tickTimer(whole);
      if (store.gameMode === 'endless') {
        store.updateDistance(maxEndlessDistance.current);
      }
    }

    soundEngine.updateAmbience(true, THREE.MathUtils.clamp((-pos.current.y - 0.6) / 2.2, 0, 1), dt);
    const musicMode =
      vfxBus.boulderActive || store.bossActive
        ? 'intense'
        : pos.current.y < -1.5
          ? 'cave'
          : 'jungle';
    soundEngine.updateMusic(true, musicMode, dt);

    const padAxisX = pad && Math.abs(pad.axes[0] ?? 0) > 0.22 ? pad.axes[0] : 0;
    const padLeft = padAxisX < -0.22 || Boolean(pad?.buttons[14]?.pressed);
    const padRight = padAxisX > 0.22 || Boolean(pad?.buttons[15]?.pressed);
    const padUp = (pad?.axes[1] ?? 0) < -0.4 || Boolean(pad?.buttons[12]?.pressed);
    const padDown =
      (pad?.axes[1] ?? 0) > 0.4 ||
      Boolean(pad?.buttons[13]?.pressed) ||
      Boolean(pad?.buttons[1]?.pressed);
    const padJump = Boolean(pad?.buttons[0]?.pressed);

    if (padJump && !prevGamepadJump.current) {
      jumpBufferTimer.current = 0.14;
    }
    prevGamepadJump.current = padJump;

    const mobile = store.mobileInput;
    const moveLeft = keys.current['ArrowLeft'] || keys.current['KeyA'] || mobile.left || padLeft;
    const moveRight =
      keys.current['ArrowRight'] || keys.current['KeyD'] || mobile.right || padRight;
    const moveUp = keys.current['ArrowUp'] || keys.current['KeyW'] || mobile.up || padUp;
    const moveDown = keys.current['ArrowDown'] || keys.current['KeyS'] || mobile.down || padDown;
    const jumpPressed =
      keys.current['Space'] ||
      keys.current['ArrowUp'] ||
      keys.current['KeyW'] ||
      mobile.jump ||
      padJump;

    if (mobile.jump && !prevMobileJump.current) {
      jumpBufferTimer.current = 0.14;
    }
    prevMobileJump.current = mobile.jump;

    const inputX = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    if (inputX !== 0 && hurtTimer.current <= 0) facing.current = inputX;

    if (sameVineCooldown.current > 0) sameVineCooldown.current -= dt;
    if (otherVineCooldown.current > 0) otherVineCooldown.current -= dt;
    if (balloonCooldown.current > 0) balloonCooldown.current -= dt;
    if (slideTimer.current > 0) slideTimer.current -= dt;
    if (slideCooldown.current > 0) slideCooldown.current -= dt;
    if (hurtTimer.current > 0) hurtTimer.current -= dt;
    if (coyoteTimer.current > 0) coyoteTimer.current -= dt;
    if (jumpBufferTimer.current > 0) jumpBufferTimer.current -= dt;
    if (dustTimer.current > 0) dustTimer.current -= dt;
    if (stepSoundTimer.current > 0) stepSoundTimer.current -= dt;
    if (ladderSoundTimer.current > 0) ladderSoundTimer.current -= dt;
    if (portalNoticeCooldown.current > 0) portalNoticeCooldown.current -= dt;
    if (boulderSoundTimer.current > 0) boulderSoundTimer.current -= dt;
    if (bossHitCooldown.current > 0) bossHitCooldown.current -= dt;

    let landedOnCroc = false;

    // Atualiza retorno lento de balões soltos
    if (level.balloons) {
      for (const b of level.balloons) {
        let st = vfxBus.balloonStates.get(b.id);
        if (!st) {
          st = { y: b.startY, collected: false };
          vfxBus.balloonStates.set(b.id, st);
        }
        if (attachedBalloonId.current !== b.id && st.y > b.startY) {
          st.y = Math.max(b.startY, st.y - dt * 1.4);
        }
      }
    }

    // 0. MODO BALÃO VERMELHO (mecânica clássica de plataforma: o balão sobe até o bônus aéreo)
    if (attachedBalloonId.current) {
      const b = level.balloons?.find((it) => it.id === attachedBalloonId.current);
      const st = b ? vfxBus.balloonStates.get(b.id) : null;
      if (b && st) {
        st.y = Math.min(b.peakY, st.y + dt * 2.5);
        pos.current.x = THREE.MathUtils.lerp(pos.current.x, b.x + inputX * 0.9, dt * 6);
        pos.current.y = st.y - 1.35;
        vel.current.set(0, 0, 0);
        grounded.current = false;

        if (!st.collected && st.y >= b.peakY - 0.15) {
          st.collected = true;
          soundEngine.playIdolPickup();
          triggerHaptic(35);
          store.collectSecretBonus(b.bonusPoints);
          vfxBus.emitScreenFlash('#facc15', 0.25);
          vfxBus.emitSparkle(b.x, b.bonusY, '#facc15', 22);
          vfxBus.emitFloatingText(`BALÃO! +${b.bonusPoints}`, '#fde047', b.x, b.bonusY + 0.8);
        }

        if (jumpBufferTimer.current > 0 || st.y >= b.peakY - 0.05) {
          const jumpedOff = jumpBufferTimer.current > 0;
          attachedBalloonId.current = null;
          balloonCooldown.current = 0.85;
          jumpBufferTimer.current = 0;
          vel.current.set(inputX * 5.2, jumpedOff ? 8.2 : 3.2, 0);
          soundEngine.playJump();
        }
      } else {
        attachedBalloonId.current = null;
      }
    } else if (attachedVineId.current) {
      const vine = level.vines.find((v) => v.id === attachedVineId.current);
      if (vine) {
        const angle = Math.sin(t * 2.3 + vine.phaseOffset) * 0.65;
        const angularVel = Math.cos(t * 2.3 + vine.phaseOffset) * 2.3 * 0.65;
        const tipX = vine.anchor[0] + Math.sin(angle) * (vine.length - 0.4);
        const tipY = vine.anchor[1] - Math.cos(angle) * (vine.length - 0.4);

        pos.current.set(tipX, tipY - 0.5, 0.3);
        vel.current.set(0, 0, 0);

        if (jumpBufferTimer.current > 0) {
          lastVineId.current = vine.id;
          attachedVineId.current = null;
          sameVineCooldown.current = 0.45;
          otherVineCooldown.current = 0.11;
          jumpBufferTimer.current = 0;
          let launchVx =
            THREE.MathUtils.clamp(Math.cos(angle) * angularVel * vine.length * 1.15, -6.5, 6.5) +
            inputX * 3.8;
          if (inputX > 0) launchVx = Math.max(launchVx, 4.6);
          else if (inputX < 0) launchVx = Math.min(launchVx, -4.6);
          vel.current.set(launchVx, 10.2, 0);
          soundEngine.playJump();
        }
      }
    } else {
      if (!grounded.current && !moveDown && balloonCooldown.current <= 0 && level.balloons) {
        for (const b of level.balloons) {
          const st = vfxBus.balloonStates.get(b.id);
          const curY = st ? st.y : b.startY;
          if (!st?.collected && Math.abs(pos.current.x - b.x) < 0.95 && Math.abs(pos.current.y + 0.65 - (curY - 0.5)) < 1.15) {
            attachedBalloonId.current = b.id;
            soundEngine.playPowerUp();
            triggerHaptic(18);
            grounded.current = false;
            break;
          }
        }
      }

      if (!attachedBalloonId.current && !grounded.current && !moveDown) {
        for (const vine of level.vines) {
          const blocked =
            vine.id === lastVineId.current
              ? sameVineCooldown.current > 0
              : otherVineCooldown.current > 0;
          if (blocked) continue;
          const angle = Math.sin(t * 2.3 + vine.phaseOffset) * 0.65;
          const sinA = Math.sin(angle);
          const cosA = Math.cos(angle);
          let minDist = Infinity;
          for (const frac of [0.55, 0.75, 0.95]) {
            const segLen = vine.length * frac;
            const segX = vine.anchor[0] + sinA * segLen;
            const segY = vine.anchor[1] - cosA * segLen;
            const d = Math.hypot(pos.current.x - segX, pos.current.y + 0.55 - segY);
            if (d < minDist) minDist = d;
          }
          if (minDist < 1.28) {
            attachedVineId.current = vine.id;
            soundEngine.playVineSwing();
            break;
          }
        }
      }

      // 2. ESCADAS (proteção contra puxão acidental durante corrida/pulo no celular)
      const nearLadder = level.ladders.find(
        (l) =>
          Math.abs(pos.current.x - l.x) < 0.72 &&
          pos.current.y >= l.yBottom - 0.25 &&
          pos.current.y <= l.yTop + 0.25
      );

      if (!nearLadder) {
        onLadder.current = false;
      } else if (!onLadder.current) {
        const centeredOnLadder = Math.abs(pos.current.x - nearLadder.x) < 0.45;
        const intentionalClimbUp =
          pos.current.y < -1.2 || (Math.abs(vel.current.x) < 2.2 && inputX === 0);
        const canGrabUp =
          moveUp &&
          pos.current.y < nearLadder.yTop - 0.2 &&
          centeredOnLadder &&
          intentionalClimbUp;
        const canGrabDown =
          moveDown &&
          pos.current.y > nearLadder.yBottom + 0.15 &&
          Math.abs(pos.current.x - nearLadder.x) < 0.65;
        if (canGrabUp || canGrabDown) {
          onLadder.current = true;
        }
      }

      if (onLadder.current && nearLadder) {
        const jumpOff = (keys.current['Space'] || mobile.jump) && inputX !== 0;
        const exitBottom =
          pos.current.y <= nearLadder.yBottom + 0.12 && inputX !== 0 && !moveUp;
        const exitTop = pos.current.y >= nearLadder.yTop - 0.3 && inputX !== 0 && !moveDown;

        if (jumpOff) {
          onLadder.current = false;
          grounded.current = false;
          jumpBufferTimer.current = 0;
          vel.current.set(inputX * 5.2, 6.8, 0);
          soundEngine.playJump();
        } else if (exitBottom) {
          onLadder.current = false;
          pos.current.y = nearLadder.yBottom;
          grounded.current = true;
        } else if (exitTop) {
          onLadder.current = false;
          pos.current.x += inputX * 0.28;
          pos.current.y = 0.0;
          grounded.current = true;
        } else {
          vel.current.y = ((moveUp ? 1 : 0) - (moveDown ? 1 : 0)) * 4.6;
          vel.current.x = inputX * 3.8;
          if ((moveUp || moveDown) && inputX === 0) {
            pos.current.x = THREE.MathUtils.lerp(pos.current.x, nearLadder.x, dt * 8);
          } else {
            pos.current.x += vel.current.x * dt;
          }
          pos.current.y += vel.current.y * dt;
          pos.current.y = THREE.MathUtils.clamp(pos.current.y, nearLadder.yBottom, nearLadder.yTop);
          grounded.current = true;
          if (Math.abs(vel.current.y) > 0.5 && ladderSoundTimer.current <= 0) {
            soundEngine.playLadderStep();
            ladderSoundTimer.current = 0.26;
          }
        }
      }

      if (!onLadder.current) {
        // 3. MOVIMENTAÇÃO NORMAL
        isCrouching.current = Boolean(moveDown && grounded.current);

        let inTar = false;
        for (const tar of level.tarPits) {
          const currentW = tar.baseWidth * (0.75 + 0.25 * Math.sin(t * 1.8));
          if (
            Math.abs(pos.current.x - tar.x) < currentW * 0.46 &&
            pos.current.y <= 0.16 &&
            pos.current.y >= -1.2
          ) {
            inTar = true;
          }
        }

        // Areia movediça pulsante (abre e fecha em ciclo Atari!)
        let inQuicksand = false;
        if (level.quicksands) {
          for (const qs of level.quicksands) {
            const openFactor = Math.max(
              0.05,
              0.5 + 0.5 * Math.sin((t * Math.PI * 2) / qs.period + qs.phase)
            );
            if (openFactor > 0.35) {
              const activeW = qs.maxWidth * openFactor;
              if (
                Math.abs(pos.current.x - qs.x) < activeW * 0.46 &&
                pos.current.y <= 0.16 &&
                pos.current.y >= -1.2
              ) {
                inQuicksand = true;
              }
            }
          }
        }

        const inSlowHazard = inTar || inQuicksand;
        if (inSlowHazard && vel.current.y <= 0.5) {
          pos.current.y -= dt * (inTar ? 0.85 : 0.95);
          if (dustTimer.current <= 0 && vel.current.y <= 0) {
            vfxBus.emitDust(pos.current.x, Math.max(0.02, pos.current.y + 0.08), 1, false);
            dustTimer.current = 0.22;
          }
        }

        if (inSlowHazard && pos.current.y < -0.78) {
          soundEngine.playDamage();
          triggerHaptic([45, 35, 60]);
          vfxBus.emitScreenFlash('#ef4444', 0.32);
          vfxBus.emitFloatingText(i18n.msgSank, '#f43f5e', pos.current.x, 0.85);
          store.damagePlayer(500, true);
        } else {
          // Deslizamento (Slide) ao apertar Baixo correndo rápido
          if (
            grounded.current &&
            moveDown &&
            Math.abs(vel.current.x) > 4.2 &&
            slideTimer.current <= 0 &&
            slideCooldown.current <= 0 &&
            !inSlowHazard &&
            hurtTimer.current <= 0
          ) {
            slideTimer.current = 0.34;
            slideCooldown.current = 0.55;
            vel.current.x = facing.current * 8.4;
            soundEngine.playFootstep(pos.current.y < -1.5);
            vfxBus.emitDust(pos.current.x, pos.current.y + 0.05, 6, true);
            triggerHaptic(10);
          }

          if (slideTimer.current > 0) {
            isCrouching.current = true;
            if (dustTimer.current <= 0) {
              vfxBus.emitDust(pos.current.x - facing.current * 0.25, pos.current.y + 0.04, 2, false);
              dustTimer.current = 0.09;
            }
          }

          const maxSpeed =
            slideTimer.current > 0
              ? 8.2
              : isCrouching.current
                ? 3.2
                : inSlowHazard
                  ? 2.4
                  : store.speedTimer > 0
                    ? 9.1
                    : 6.8;
          if (hurtTimer.current <= 0) {
            if (slideTimer.current > 0) {
              vel.current.x = THREE.MathUtils.lerp(vel.current.x, facing.current * maxSpeed, dt * 8);
            } else {
              if (
                grounded.current &&
                inputX !== 0 &&
                prevInputX.current !== 0 &&
                inputX !== prevInputX.current &&
                Math.abs(vel.current.x) > 3.0
              ) {
                vfxBus.emitDust(pos.current.x, pos.current.y + 0.05, 5, true);
              }
              vel.current.x = THREE.MathUtils.lerp(vel.current.x, inputX * maxSpeed, dt * 14);
            }
          }
          prevInputX.current = inputX;

          if (jumpBufferTimer.current > 0 && (coyoteTimer.current > 0 || inSlowHazard)) {
            vel.current.y = inSlowHazard ? 8.6 : 10.6;
            grounded.current = false;
            coyoteTimer.current = 0;
            jumpBufferTimer.current = 0;
            squashX.current = 0.86;
            squashY.current = 1.15;
            soundEngine.playJump();
            vfxBus.emitDust(pos.current.x, pos.current.y + 0.05, 4, true);
          } else if (
            jumpBufferTimer.current > 0 &&
            !grounded.current &&
            store.doubleJumpTimer > 0 &&
            airJumpsLeft.current > 0
          ) {
            vel.current.y = 10.2;
            airJumpsLeft.current -= 1;
            jumpBufferTimer.current = 0;
            squashX.current = 0.86;
            squashY.current = 1.15;
            soundEngine.playJump();
            vfxBus.emitSparkle(pos.current.x, pos.current.y + 0.2, '#a3e635', 10);
          }

          // Substepping físico evita tunneling ou saltos bruscos em quedas de FPS no celular
          const substeps = dt > 0.025 ? 2 : 1;
          const subDt = dt / substeps;
          let crocBite = false;

          for (let step = 0; step < substeps; step++) {
            if (!jumpPressed && vel.current.y > 4.0) vel.current.y -= 28 * subDt;
            if (!inSlowHazard) vel.current.y -= 24.5 * subDt;

            const prevY = pos.current.y;
            pos.current.x += vel.current.x * subDt;
            pos.current.y += vel.current.y * subDt;

            pos.current.x = THREE.MathUtils.clamp(pos.current.x, WORLD_MIN_X, level.worldMaxX);

            grounded.current = false;
            for (const p of level.platforms) {
              // Não puxa para cima da grama se o jogador estiver afundando no piche ou na areia movediça
              if (inSlowHazard && p.type === 'grass') continue;
              if (p.crumbling && vfxBus.crumblingStates.get(p.id)?.state === 'fallen') {
                continue;
              }
              const halfW = p.w / 2;
              const topY = p.y + p.h / 2;
              const botY = p.y - p.h / 2;

              if (p.type === 'cave-wall') {
                if (
                  pos.current.y < -0.45 &&
                  Math.abs(pos.current.x - p.x) < halfW + 0.32 &&
                  pos.current.y < topY &&
                  pos.current.y + 1.4 > botY
                ) {
                  if (pos.current.x < p.x) pos.current.x = p.x - halfW - 0.32;
                  else pos.current.x = p.x + halfW + 0.32;
                }
                continue;
              }

              if (
                pos.current.x > p.x - halfW - 0.25 &&
                pos.current.x < p.x + halfW + 0.25 &&
                prevY >= topY - 0.18 &&
                pos.current.y <= topY &&
                vel.current.y <= 0
              ) {
                pos.current.y = topY;
                vel.current.y = 0;
                grounded.current = true;
                airJumpsLeft.current = 1;
                coyoteTimer.current = 0.12;
                if (p.crumbling && !vfxBus.crumblingStates.has(p.id)) {
                  vfxBus.crumblingStates.set(p.id, { state: 'shaking', timer: 0 });
                  soundEngine.playCrumble();
                }
              } else if (
                Math.abs(vel.current.x) > 0.5 &&
                vel.current.y > -3.5 &&
                pos.current.x > p.x - halfW - 0.18 &&
                pos.current.x < p.x + halfW + 0.18 &&
                pos.current.y >= topY - 0.30 &&
                pos.current.y < topY
              ) {
                // Ledge vault forgiveness: sobe suavemente degraus/bordas de 0.30u
                pos.current.y = topY;
                vel.current.y = 0;
                grounded.current = true;
                airJumpsLeft.current = 1;
                coyoteTimer.current = 0.12;
              }
            }

            for (const croc of level.crocs) {
              const jawOpen = Math.sin(t * 2.2 + croc.phaseOffset) > 0.25;
              const onBack = Math.abs(pos.current.x - croc.x) < 1.05;
              const inMouth =
                pos.current.x >= croc.x + 0.05 && pos.current.x <= croc.x + 1.02;

              if (
                onBack &&
                prevY >= croc.y + 0.08 &&
                pos.current.y <= croc.y + 0.38 &&
                vel.current.y <= 0
              ) {
                if (!jawOpen || !inMouth) {
                  pos.current.y = croc.y + 0.38;
                  vel.current.y = 0;
                  grounded.current = true;
                  landedOnCroc = true;
                  coyoteTimer.current = 0.12;
                } else if (!crocBite) {
                  crocBite = true;
                  soundEngine.playCrocSnap();
                  soundEngine.playDamage();
                  triggerHaptic([45, 35, 60]);
                  vfxBus.emitScreenFlash('#ef4444', 0.32);
                  vfxBus.emitSplash(croc.x + 0.45, croc.y + 0.1, 14);
                  vfxBus.emitFloatingText('-500', '#f43f5e', pos.current.x, pos.current.y + 1.3);
                  store.damagePlayer(500, true);
                }
              }
            }
          }

          // Checkpoints seguros atualizam em qualquer altura (ar, cipó, plataformas ou solo)
          for (const cp of level.safeCheckpoints) {
            if (pos.current.x >= cp) {
              if (cp > checkpointX.current) checkpointX.current = cp;
              if (
                cp > level.safeCheckpoints[0] &&
                pos.current.y >= -0.35 &&
                !landedOnCroc &&
                !vfxBus.activeCheckpoints.has(cp)
              ) {
                vfxBus.activeCheckpoints.add(cp);
                soundEngine.playCheckpoint();
                vfxBus.emitSparkle(cp, 1.35, '#4ade80', 14);
                vfxBus.emitFloatingText(i18n.msgCheckpoint, '#4ade80', cp, 1.85);
              }
            }
          }

          // Queda em lagos ou abismos com perdão de borda de 0.22u
          const hazardGap = level.hazardGaps.find(
            (g) => Math.abs(pos.current.x - g.x) < g.width / 2 - 0.22
          );
          if ((hazardGap && pos.current.y < -0.82) || pos.current.y < -6.5) {
            soundEngine.playDamage();
            triggerHaptic([45, 35, 60]);
            vfxBus.emitScreenFlash('#ef4444', 0.32);
            if (hazardGap?.hasWater) {
              soundEngine.playSplash();
              vfxBus.emitSplash(pos.current.x, -0.35, 16);
            }
            vfxBus.emitFloatingText('-500', '#f43f5e', pos.current.x, pos.current.y + 1.2);
            store.damagePlayer(500, true);
          }
        }
      }
    }

    // VFX de aterrissagem, corrida e som de passos
    if (!wasGrounded.current && grounded.current && !onLadder.current) {
      squashX.current = 1.16;
      squashY.current = 0.84;
      if (landedOnCroc) {
        soundEngine.playSplash();
        vfxBus.emitSplash(pos.current.x, pos.current.y - 0.15, 7);
      } else {
        soundEngine.playFootstep(pos.current.y < -1.5);
        vfxBus.emitDust(pos.current.x, pos.current.y + 0.04, 7, true);
      }
    } else if (
      grounded.current &&
      !onLadder.current &&
      !landedOnCroc &&
      Math.abs(vel.current.x) > 2.2
    ) {
      if (dustTimer.current <= 0) {
        vfxBus.emitDust(pos.current.x - facing.current * 0.25, pos.current.y + 0.04, 2, false);
        dustTimer.current = 0.13;
      }
      if (stepSoundTimer.current <= 0) {
        soundEngine.playFootstep(pos.current.y < -1.5);
        stepSoundTimer.current = 0.24;
      }
    }
    wasGrounded.current = grounded.current;
    vfxBus.playerX = pos.current.x;
    vfxBus.playerY = pos.current.y;

    // Telemetria Modo Infinito + Wrap Contínuo
    if (store.gameMode === 'endless') {
      const totalDist = endlessLapOffset.current + Math.max(0, pos.current.x);
      if (totalDist > maxEndlessDistance.current) {
        maxEndlessDistance.current = totalDist;
      }
      vfxBus.playerDistance = Math.floor(maxEndlessDistance.current);

      if (pos.current.x >= level.worldMaxX - 10) {
        endlessLapOffset.current += level.worldMaxX - 22;
        pos.current.x = 12;
        checkpointX.current = 2;
        vfxBus.activeCheckpoints.clear();
        store.resetEndlessLap();
        vfxBus.emitFloatingText(i18n.msgNewLap, '#34d399', pos.current.x, 1.8);
      }
    }

    // 4. COLISÕES DINÂMICAS (AABB justa ao corpo sólido visual)
    const playerHalfW = 0.22;
    const playerMinY = pos.current.y + 0.08;
    const playerMaxY = pos.current.y + (isCrouching.current ? 0.84 : 1.36);
    const playerCenterY = (playerMinY + playerMaxY) * 0.5;
    const hitsPlayer = (hx: number, hy: number, hw: number, hh: number) =>
      Math.abs(pos.current.x - hx) < playerHalfW + hw &&
      playerMaxY > hy - hh &&
      playerMinY < hy + hh;

    const triggerNonLethalHit = (points: number) => {
      if (store.invulnerableTimer > 0) return;
      if (store.hasShield) {
        soundEngine.playShieldBreak();
        triggerHaptic(28);
        store.consumeShield();
        vfxBus.emitSparkle(pos.current.x, pos.current.y + 0.9, '#38bdf8', 18);
        vfxBus.emitFloatingText(i18n.msgShield, '#38bdf8', pos.current.x, pos.current.y + 1.5);
        vel.current.x = -facing.current * 2.6;
        vel.current.y = 3.8;
        return;
      }
      soundEngine.playDamage();
      triggerHaptic(55);
      vfxBus.emitScreenFlash('#ef4444', 0.32);
      vfxBus.emitFloatingText(`-${points}`, '#fb7185', pos.current.x, pos.current.y + 1.4);
      hurtTimer.current = 0.16;
      slideTimer.current = 0;
      onLadder.current = false;
      attachedVineId.current = null;
      attachedBalloonId.current = null;
      grounded.current = false;
      vel.current.x = -facing.current * 2.6;
      vel.current.y = 3.8;
      store.damagePlayer(points, false);
    };

    const speedMult = level.speedMultiplier * (store.gameMode === 'storm' ? 1.2 : 1.0);
    let logIncoming = false;

    for (const log of level.rollingLogs) {
      const span = log.startX - log.endX;
      const cycle = (t * log.speed * speedMult + log.offset * 4) % span;
      const logX = log.startX - cycle;
      if (logX > pos.current.x + 7 && logX < pos.current.x + 16 && pos.current.y > -1.0) {
        logIncoming = true;
      }
      if (hitsPlayer(logX, log.y - 0.04, 0.28, 0.26)) {
        triggerNonLethalHit(150);
      }
    }
    vfxBus.incomingLogWarning = logIncoming;

    for (const trap of level.staticTraps) {
      if (hitsPlayer(trap.x, trap.y - 0.04, 0.26, 0.28)) {
        triggerNonLethalHit(200);
      }
    }

    if (level.staticLogs) {
      for (const slog of level.staticLogs) {
        if (hitsPlayer(slog.x, slog.y - 0.04, 0.28, 0.26)) {
          triggerNonLethalHit(150);
        }
      }
    }

    if (level.secretWalls) {
      for (const sw of level.secretWalls) {
        if (vfxBus.brokenSecretWalls.has(sw.id)) continue;
        if (Math.abs(pos.current.x - sw.x) < 1.15 && Math.abs(playerCenterY - sw.y) < 1.25) {
          vfxBus.brokenSecretWalls.add(sw.id);
          soundEngine.playSecretWallBreak();
          triggerHaptic(35);
          store.collectSecretBonus(sw.bonus);
          vfxBus.emitScreenFlash('#facc15', 0.25);
          vfxBus.emitDust(sw.x, sw.y, 12, true);
          vfxBus.emitSparkle(sw.x, sw.y + 0.3, '#facc15', 22);
          vfxBus.emitFloatingText(`SEGREDO! +${sw.bonus}`, '#fde047', sw.x, sw.y + 1.3);
        }
      }
    }

    for (const sc of level.scorpions) {
      const mid = (sc.minX + sc.maxX) / 2;
      const amp = (sc.maxX - sc.minX) / 2;
      const scX = mid + Math.sin(t * ((sc.speed * speedMult) / amp)) * amp;
      if (hitsPlayer(scX, sc.y, 0.30, 0.26)) {
        triggerNonLethalHit(250);
      }
    }

    for (const bat of level.bats) {
      const mid = (bat.minX + bat.maxX) / 2;
      const amp = (bat.maxX - bat.minX) / 2;
      const batX = mid + Math.cos(t * ((bat.speed * speedMult) / amp)) * amp;
      const batY = bat.baseY + Math.sin(t * 5) * 0.25;
      if (!isCrouching.current && hitsPlayer(batX, batY, 0.30, 0.24)) {
        triggerNonLethalHit(250);
      }
    }

    // Estalactites / armadilhas rítmicas nas cavernas
    for (const dtTrap of level.dartTraps) {
      const cycle = ((t + dtTrap.phase) % dtTrap.period) / dtTrap.period;
      if (cycle >= 0.72 && cycle < 0.88) {
        const dropFrac = (cycle - 0.72) / 0.16;
        const trapY = THREE.MathUtils.lerp(dtTrap.y, -3.55, dropFrac);
        if (hitsPlayer(dtTrap.x, trapY, 0.26, 0.52)) {
          triggerNonLethalHit(200);
        }
      }
    }

    // Fuga da Pedra Gigante
    if (level.boulderChase) {
      const chase = level.boulderChase;
      if (
        !vfxBus.boulderActive &&
        !boulderFinished.current &&
        pos.current.x >= chase.triggerX &&
        pos.current.y > -1.0
      ) {
        vfxBus.boulderActive = true;
        vfxBus.boulderX = Math.min(pos.current.x - 9.0, chase.startX);
        vfxBus.boulderY = 1.65;
        vfxBus.boulderRot = 0;
        soundEngine.playBoulderRumble();
        vfxBus.emitFloatingText(i18n.msgRun, '#f97316', pos.current.x, 2.2);
      }

      if (vfxBus.boulderActive) {
        vfxBus.boulderX += chase.speed * dt;
        vfxBus.boulderRot -= (chase.speed * dt) / 1.6;
        if (boulderSoundTimer.current <= 0) {
          soundEngine.playBoulderRumble();
          vfxBus.emitDust(vfxBus.boulderX - 0.8, 0.2, 4, true);
          boulderSoundTimer.current = 0.75;
        }
        if (Math.abs(pos.current.x - vfxBus.boulderX) < 1.35 && pos.current.y < 2.2) {
          vfxBus.boulderActive = false;
          soundEngine.playDamage();
          triggerHaptic([45, 35, 60]);
          vfxBus.emitFloatingText('-500', '#f43f5e', pos.current.x, pos.current.y + 1.4);
          store.damagePlayer(500, true);
        } else if (vfxBus.boulderX >= chase.endX) {
          vfxBus.boulderActive = false;
          boulderFinished.current = true;
          vfxBus.emitDust(vfxBus.boulderX, 0.4, 14, true);
        }
      }
    }

    // Coleta de Tesouros com Combo e Ímã
    const treasureCollectRadius = store.magnetTimer > 0 ? 4.6 : 1.35;
    for (const tr of store.treasures) {
      if (!tr.collected) {
        const dist = Math.hypot(pos.current.x - tr.position[0], playerCenterY - tr.position[1]);
        if (dist < treasureCollectRadius) {
          soundEngine.playTreasure();
          triggerHaptic(12);
          const { points, combo } = store.collectTreasure(tr.id);
          const txtColor = tr.type === 'diamond' ? '#38bdf8' : '#fde047';
          const label = combo >= 2 ? `+${points} (x${combo >= 4 ? '2' : '1.5'}!)` : `+${points}`;
          vfxBus.emitSparkle(tr.position[0], tr.position[1], txtColor, 16);
          vfxBus.emitFloatingText(label, txtColor, tr.position[0], tr.position[1] + 0.7);
        }
      }
    }

    // Coleta de Power-ups Temporários
    for (const pu of store.powerUps) {
      if (!pu.collected) {
        const dist = Math.hypot(pos.current.x - pu.position[0], playerCenterY - pu.position[1]);
        if (dist < 1.35) {
          const picked = store.collectPowerUp(pu.id);
          if (picked) {
            soundEngine.playPowerUp();
            triggerHaptic(16);
            const meta: Record<string, [string, string]> = {
              shield: [i18n.msgShield, '#38bdf8'],
              speed: ['VELOCIDADE!', '#fbbf24'],
              magnet: [i18n.msgMagnet, '#f472b6'],
              doublejump: ['PULO DUPLO!', '#a3e635'],
            };
            const [txt, col] = meta[picked];
            vfxBus.emitScreenFlash('#facc15', 0.25);
            vfxBus.emitSparkle(pu.position[0], pu.position[1], col, 16);
            vfxBus.emitFloatingText(txt, col, pu.position[0], pu.position[1] + 0.8);
          }
        }
      }
    }

    // Chefe Guardião da Fase (pular sobre o topo causa 1 de dano)
    if (level.boss && store.bossHp > 0) {
      const boss = level.boss;
      if (!store.bossActive && pos.current.x >= boss.arenaMinX - 4) {
        store.activateBoss(getBossName(language, boss.name), boss.maxHp);
      }

      const bSpeed = boss.speed * speedMult * (bossHitCooldown.current > 0 ? 0.65 : 1.0);
      bossState.current.x += bossState.current.dir * bSpeed * dt;
      if (bossState.current.x <= boss.arenaMinX + 1.5) {
        bossState.current.x = boss.arenaMinX + 1.5;
        bossState.current.dir = 1;
      } else if (bossState.current.x >= boss.arenaMaxX - 1.5) {
        bossState.current.x = boss.arenaMaxX - 1.5;
        bossState.current.dir = -1;
      }

      vfxBus.bossX = bossState.current.x;
      vfxBus.bossY = boss.y + 0.55 + Math.abs(Math.sin(t * 7)) * 0.08;
      vfxBus.bossFacing = bossState.current.dir;
      vfxBus.bossHitFlash = bossHitCooldown.current;

      const prevPlayerY = pos.current.y - vel.current.y * dt;
      if (
        Math.abs(pos.current.x - bossState.current.x) < 1.35 &&
        Math.abs(playerCenterY - (boss.y + 0.75)) < 1.2
      ) {
        if (vel.current.y <= 0 && prevPlayerY > boss.y + 0.65 && bossHitCooldown.current <= 0) {
          bossHitCooldown.current = 0.55;
          vel.current.y = 10.6;
          const { defeated } = store.damageBoss();
          if (defeated) {
            soundEngine.playBossDefeat();
            triggerHaptic([35, 25, 45]);
            vfxBus.emitSparkle(bossState.current.x, boss.y + 1.0, '#facc15', 28);
            vfxBus.emitFloatingText(
              i18n.msgBossDown,
              '#facc15',
              bossState.current.x,
              boss.y + 2.1
            );
          } else {
            soundEngine.playBossHit();
            triggerHaptic(25);
            vfxBus.emitSparkle(bossState.current.x, boss.y + 1.0, '#fb7185', 14);
            vfxBus.emitFloatingText(i18n.msgMinusHp, '#fb7185', bossState.current.x, boss.y + 1.8);
          }
        } else if (bossHitCooldown.current <= 0) {
          triggerNonLethalHit(250);
        }
      }
    }

    // Coleta do Ídolo Maia no Subterrâneo
    if (level.idolPosition && !store.hasIdol) {
      const dist = Math.hypot(
        pos.current.x - level.idolPosition[0],
        playerCenterY - level.idolPosition[1]
      );
      if (dist < 1.35) {
        soundEngine.playIdolPickup();
        triggerHaptic(35);
        store.collectIdol();
        vfxBus.emitScreenFlash('#facc15', 0.25);
        vfxBus.emitSparkle(level.idolPosition[0], level.idolPosition[1], '#facc15', 22);
        vfxBus.emitFloatingText(
          i18n.msgIdol,
          '#facc15',
          level.idolPosition[0],
          level.idolPosition[1] + 0.9
        );
      }
    }

    // Coleta de Itens de Cura
    for (const item of store.healItems) {
      if (!item.collected) {
        const dist = Math.hypot(pos.current.x - item.position[0], playerCenterY - item.position[1]);
        if (dist < 1.35) {
          soundEngine.playHeal();
          triggerHaptic(12);
          const healed = store.collectHealItem(item.id);
          vfxBus.emitSparkle(item.position[0], item.position[1], '#4ade80', 14);
          vfxBus.emitFloatingText(
            healed ? '+1 VIDA' : '+500',
            healed ? '#4ade80' : '#fde047',
            item.position[0],
            item.position[1] + 0.7
          );
        }
      }
    }

    // Chegada ao Portal do Templo Maia (Campanha)
    if (level.portalX !== null) {
      if (Math.abs(pos.current.x - level.portalX) < 1.35 && Math.abs(pos.current.y) < 2.2) {
        const collectedCount = store.treasures.filter((tr) => tr.collected).length;
        const bossCleared = !level.boss || store.bossHp <= 0;
        if (store.hasIdol && collectedCount >= level.requiredTreasures && bossCleared) {
          soundEngine.playPortalOpen();
          vfxBus.emitSparkle(level.portalX, 1.4, '#2dd4bf', 24);
          store.completeLevel();
        } else if (portalNoticeCooldown.current <= 0) {
          portalNoticeCooldown.current = 1.8;
          const missing = Math.max(0, level.requiredTreasures - collectedCount);
          const msg = !store.hasIdol
            ? i18n.msgNeedIdol
            : missing > 0
              ? `Faltam ${missing} tesouros!`
              : i18n.msgDefeatGuardian;
          vfxBus.emitFloatingText(msg, '#fb7185', level.portalX - 1.2, 2.35);
        }
      }
    }

    // 5. ATUALIZA QUADRO DO SPRITE
    let activeMaterial = runMaterial;
    const speedX = Math.abs(vel.current.x);

    if (hurtTimer.current > 0) {
      activeMaterial = extraActionMaterial;
      extraActionMaterial.uniforms.uOffset.value.set(0.5, 0.0);
    } else if (attachedVineId.current || attachedBalloonId.current) {
      activeMaterial = actionMaterial;
      actionMaterial.uniforms.uOffset.value.set(0.0, 0.0);
    } else if (onLadder.current) {
      activeMaterial = extraActionMaterial;
      climbPhase.current += dt * Math.abs(vel.current.y) * 2.4;
      const climbStep = Math.floor(climbPhase.current) % 2;
      extraActionMaterial.uniforms.uOffset.value.set(climbStep === 0 ? 0.0 : 0.5, 0.5);
    } else if (isCrouching.current) {
      activeMaterial = actionMaterial;
      actionMaterial.uniforms.uOffset.value.set(0.5, 0.0);
    } else if (!grounded.current) {
      if (vel.current.y < -1.2) {
        activeMaterial = extraActionMaterial;
        extraActionMaterial.uniforms.uOffset.value.set(0.0, 0.0);
      } else {
        activeMaterial = actionMaterial;
        actionMaterial.uniforms.uOffset.value.set(0.5, 0.5);
      }
    } else if (speedX >= 0.45) {
      activeMaterial = runMaterial;
      runPhase.current += dt * speedX * 2.15;
      const frameIdx = Math.floor(runPhase.current) % RUN_CYCLE_OFFSETS.length;
      const [ox, oy] = RUN_CYCLE_OFFSETS[frameIdx];
      runMaterial.uniforms.uOffset.value.set(ox, oy);
    } else {
      activeMaterial = runMaterial;
      runPhase.current = 0;
      runMaterial.uniforms.uOffset.value.set(0.5, 0.5);
    }

    activeMaterial.uniforms.uFlipX.value =
      onLadder.current ? 0.0 : facing.current === -1 ? 1.0 : 0.0;
    activeMaterial.uniforms.uOpacity.value =
      store.invulnerableTimer > 0 && Math.floor(t * 16) % 2 === 0 ? 0.35 : 1.0;

    if (spriteMeshRef.current) {
      if (spriteMeshRef.current.material !== activeMaterial) {
        spriteMeshRef.current.material = activeMaterial;
      }

      const isRunning =
        speedX >= 0.45 && grounded.current && !onLadder.current && hurtTimer.current <= 0;
      const runBob = isRunning ? Math.abs(Math.sin(runPhase.current * Math.PI * 0.25)) * 0.04 : 0;
      const breathScale =
        !isRunning &&
        grounded.current &&
        !onLadder.current &&
        !isCrouching.current &&
        hurtTimer.current <= 0
          ? 1 + Math.sin(t * 3.4) * 0.015
          : 1;

      squashX.current = THREE.MathUtils.lerp(squashX.current, 1, dt * 12);
      squashY.current = THREE.MathUtils.lerp(squashY.current, 1, dt * 12);
      spriteMeshRef.current.scale.set(squashX.current, breathScale * squashY.current, 1);

      if (attachedVineId.current) {
        const vine = level.vines.find((v) => v.id === attachedVineId.current);
        if (vine) {
          const angle = Math.sin(t * 2.3 + vine.phaseOffset) * 0.65;
          const tipX = vine.anchor[0] + Math.sin(angle) * (vine.length - 0.4);
          const tipY = vine.anchor[1] - Math.cos(angle) * (vine.length - 0.4);
          const hx = facing.current * 0.38;
          const hy = 0.34;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          const rx = hx * cosA - hy * sinA;
          const ry = hx * sinA + hy * cosA;
          spriteMeshRef.current.position.set(tipX - rx, tipY - ry, 0.35);
          spriteMeshRef.current.rotation.z = angle;
        } else {
          spriteMeshRef.current.position.set(pos.current.x, pos.current.y + 0.87 + runBob, 0.35);
          spriteMeshRef.current.rotation.z = 0;
        }
      } else if (attachedBalloonId.current) {
        spriteMeshRef.current.position.set(
          pos.current.x - facing.current * 0.36,
          pos.current.y + 0.87,
          0.35
        );
        spriteMeshRef.current.rotation.z = Math.sin(t * 1.6) * 0.06;
      } else {
        spriteMeshRef.current.position.set(pos.current.x, pos.current.y + 0.87 + runBob, 0.35);
        if (slideTimer.current > 0) {
          spriteMeshRef.current.rotation.z = facing.current * 0.16;
        } else if (onLadder.current) {
          spriteMeshRef.current.rotation.z = 0;
        } else {
          spriteMeshRef.current.rotation.z = isRunning
            ? -facing.current * 0.035
            : -vel.current.x * 0.012;
        }
      }

      if (shieldRingRef.current) {
        shieldRingRef.current.visible = store.hasShield;
        if (store.hasShield) {
          shieldRingRef.current.position.set(
            spriteMeshRef.current.position.x,
            spriteMeshRef.current.position.y - 0.02,
            0.33
          );
          shieldRingRef.current.rotation.z = t * 2.2;
          const s = 1 + Math.sin(t * 5) * 0.06;
          shieldRingRef.current.scale.set(s, s, 1);
        }
      }
    }

    // Sombra de contato dinâmica
    if (shadowMeshRef.current && shadowMatRef.current) {
      let floorY: number | null = null;
      for (const p of level.platforms) {
        if (p.type === 'cave-wall') continue;
        if (p.crumbling && vfxBus.crumblingStates.get(p.id)?.state === 'fallen') continue;
        const halfW = p.w / 2;
        const topY = p.y + p.h / 2;
        if (
          pos.current.x >= p.x - halfW &&
          pos.current.x <= p.x + halfW &&
          topY <= pos.current.y + 0.18
        ) {
          if (floorY === null || topY > floorY) floorY = topY;
        }
      }

      const sinkingShadow = pos.current.y < -0.02 && floorY === 0;
      if (floorY !== null && !sinkingShadow && !attachedVineId.current && !onLadder.current) {
        const heightAbove = Math.max(0, pos.current.y - floorY);
        const scale = THREE.MathUtils.clamp(1 - heightAbove * 0.22, 0.32, 1.0);
        shadowMeshRef.current.visible = heightAbove < 3.8;
        shadowMeshRef.current.position.set(pos.current.x, floorY + 0.03, 0.29);
        shadowMeshRef.current.scale.set(scale, scale, 1);
        shadowMatRef.current.opacity = THREE.MathUtils.clamp(0.58 - heightAbove * 0.14, 0.1, 0.58);
      } else {
        shadowMeshRef.current.visible = false;
      }
    }

    // 6. CÂMERA CINEMATOGRÁFICA SUAVE COM LIMITES DO MUNDO
    // O look-ahead acompanha a direção do movimento. O alcance máximo vinha fixo
    // em 2.1, o que em tela retrato empurrava o jogador para fora do campo (a
    // largura visível ali é ~4.8u). Agora o teto vem do perfil de câmera, que
    // preserva o 2.1 no desktop e encolhe proporcionalmente no celular.
    const perfilAspect = getCameraProfile(size.width / size.height, size.height < 520, false);
    const lookAheadMax = Math.min(2.1, perfilAspect.offsetX * 0.55);
    camLookAhead.current = THREE.MathUtils.lerp(
      camLookAhead.current,
      facing.current * lookAheadMax,
      dt * 2.4
    );
    // O piso do clamp era 4.5 fixo — valor que só faz sentido no desktop, onde a
    // largura visível é 18.46u. Em retrato a largura é 4.78u: a câmera parava em
    // 4.5 e o jogador (que pode ir até WORLD_MIN_X = -2) caía fora da tela.
    //
    // A restrição correta: o jogador, na posição mais à esquerda do mundo, tem que
    // ficar a pelo menos MARGEM_BORDA da largura da tela a partir da borda.
    //   camX <= WORLD_MIN_X + MARGEM_BORDA * larguraVisivel
    // No desktop isso dá 5.01, então o min(4.5, ...) preserva o 4.5 histórico.
    // No retrato dá -0.18: a câmera pode ir um pouco à esquerda de zero, o que é
    // necessário para o jogador na borda do mundo não sumir.
    const margemBorda = 0.38;
    const pisoCameraX = Math.min(4.5, WORLD_MIN_X + margemBorda * perfilAspect.visibleWidth);
    const targetCamX = THREE.MathUtils.clamp(
      pos.current.x + camLookAhead.current,
      pisoCameraX,
      level.worldMaxX - pisoCameraX
    );
    const caveBlend = THREE.MathUtils.clamp((-pos.current.y - 0.6) / 2.2, 0, 1);
    const targetCamY = THREE.MathUtils.lerp(
      Math.max(1.4, pos.current.y + 1.5),
      -2.3,
      caveBlend
    );
    const isCompactLandscape = size.height < 520;
    // Dois perfis (superfície e caverna) para manter a transição suave que já
    // existia: antes era lerp(12.8, 11.4, caveBlend), agora o mesmo lerp com os
    // valores vindos do perfil por proporção.
    const aspectAtual = size.width / size.height;
    const zSuperficie = getCameraProfile(aspectAtual, isCompactLandscape, false).z;
    const zCaverna = getCameraProfile(aspectAtual, isCompactLandscape, true).z;
    const targetCamZ = THREE.MathUtils.lerp(zSuperficie, zCaverna, caveBlend);

    const boulderShake = vfxBus.boulderActive ? 0.06 : 0;
    const totalShake = store.shakeIntensity + boulderShake;
    const shakeX = (Math.random() - 0.5) * totalShake;
    const shakeY = (Math.random() - 0.5) * totalShake;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, dt * 5) + shakeX;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, dt * 4) + shakeY;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, dt * 3);
    camera.lookAt(camera.position.x, camera.position.y - 0.5, 0);
  });

  return (
    <group>
      <mesh ref={shadowMeshRef} position={[2, 0.03, 0.29]}>
        <planeGeometry args={[1.35, 0.34]} />
        <meshBasicMaterial
          ref={shadowMatRef}
          map={shadowTex}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={shieldRingRef} position={[2, 0.9, 0.33]} visible={false}>
        <ringGeometry args={[0.88, 1.02, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.62} depthWrite={false} />
      </mesh>
      <mesh ref={spriteMeshRef} position={[2, 1.07, 0.35]} material={runMaterial}>
        <planeGeometry args={[2.1, 2.1]} />
      </mesh>
    </group>
  );
};
