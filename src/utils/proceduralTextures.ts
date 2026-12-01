import * as THREE from 'three';
import type { PowerUpType } from '@/components/game/levelData';

export function createWaterRippleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);

    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, 'rgba(130, 230, 210, 0.0)');
    grad.addColorStop(0.11, 'rgba(150, 240, 220, 0.36)');
    grad.addColorStop(0.28, 'rgba(28, 110, 96, 0.56)');
    grad.addColorStop(0.72, 'rgba(10, 50, 44, 0.52)');
    grad.addColorStop(0.88, 'rgba(6, 28, 26, 0.25)');
    grad.addColorStop(1.0, 'rgba(6, 28, 26, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);

    for (let i = 0; i < 18; i++) {
      const y = 18 + (i % 5) * 16 + Math.sin(i * 1.9) * 3;
      const x = (i * 53) % 480;
      const w = 36 + (i % 4) * 18;
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(215, 255, 245, 0.55)' : 'rgba(110, 220, 200, 0.30)';
      ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w * 0.5, y - 4, x + w, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2.5, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWaterBodyAlphaMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 256);

    const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
    vGrad.addColorStop(0.0, 'rgba(0,0,0,1)');
    vGrad.addColorStop(0.11, 'rgba(255,255,255,1)');
    vGrad.addColorStop(0.8, 'rgba(255,255,255,1)');
    vGrad.addColorStop(1.0, 'rgba(0,0,0,1)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Suaviza levemente as extremidades laterais da água atrás das margens
    const hFadeL = ctx.createLinearGradient(0, 0, 16, 0);
    hFadeL.addColorStop(0, 'rgba(0,0,0,1)');
    hFadeL.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hFadeL;
    ctx.fillRect(0, 0, 16, 256);

    const hFadeR = ctx.createLinearGradient(240, 0, 256, 0);
    hFadeR.addColorStop(0, 'rgba(0,0,0,0)');
    hFadeR.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = hFadeR;
    ctx.fillRect(240, 0, 16, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

export function createCaveAlphaMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
    vGrad.addColorStop(0.0, '#000000');
    vGrad.addColorStop(0.14, '#ffffff');
    vGrad.addColorStop(0.92, '#ffffff');
    vGrad.addColorStop(1.0, '#000000');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 256, 256);

    const hFadeL = ctx.createLinearGradient(0, 0, 10, 0);
    hFadeL.addColorStop(0, 'rgba(0,0,0,1)');
    hFadeL.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hFadeL;
    ctx.fillRect(0, 0, 10, 256);

    const hFadeR = ctx.createLinearGradient(246, 0, 256, 0);
    hFadeR.addColorStop(0, 'rgba(0,0,0,0)');
    hFadeR.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = hFadeR;
    ctx.fillRect(246, 0, 10, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

export function createGodRayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 512);
    const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
    hGrad.addColorStop(0.0, 'rgba(255, 240, 170, 0)');
    hGrad.addColorStop(0.32, 'rgba(255, 240, 170, 0.16)');
    hGrad.addColorStop(0.5, 'rgba(255, 248, 205, 0.28)');
    hGrad.addColorStop(0.68, 'rgba(255, 240, 170, 0.16)');
    hGrad.addColorStop(1.0, 'rgba(255, 240, 170, 0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, 256, 512);

    ctx.globalCompositeOperation = 'destination-in';
    const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
    vGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
    vGrad.addColorStop(0.18, 'rgba(255,255,255,0.9)');
    vGrad.addColorStop(0.78, 'rgba(255,255,255,0.45)');
    vGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 256, 512);
    ctx.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createForegroundFoliageTexture(variant: 'fern' | 'branch'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    if (variant === 'fern') {
      const fronds = [
        { angle: -0.75, len: 340, x0: 256, y0: 512 },
        { angle: -0.35, len: 410, x0: 245, y0: 512 },
        { angle: 0.15, len: 390, x0: 265, y0: 512 },
        { angle: 0.62, len: 320, x0: 270, y0: 512 },
      ];
      for (const f of fronds) {
        ctx.save();
        ctx.translate(f.x0, f.y0);
        ctx.rotate(f.angle);

        ctx.strokeStyle = '#06120c';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(18, -f.len * 0.5, 0, -f.len);
        ctx.stroke();

        const pairs = 15;
        for (let i = 2; i < pairs; i++) {
          const frac = i / pairs;
          const py = -f.len * frac;
          const leafLen = Math.sin(frac * Math.PI) * 95 + 14;
          const leafW = 14 * (1 - frac * 0.45);

          for (const side of [-1, 1]) {
            ctx.fillStyle = i % 3 === 0 ? '#0b2116' : '#05100a';
            ctx.beginPath();
            ctx.ellipse(
              side * leafLen * 0.52,
              py - 6,
              leafLen * 0.55,
              leafW,
              side * -0.28,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
        ctx.restore();
      }
    } else {
      ctx.strokeStyle = '#050f0a';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.bezierCurveTo(150, 95, 310, 45, 485, 175);
      ctx.stroke();

      const leaves = [
        { x: 95, y: 95, rx: 52, ry: 22, rot: 0.55 },
        { x: 175, y: 120, rx: 64, ry: 25, rot: 0.85 },
        { x: 255, y: 112, rx: 58, ry: 24, rot: 0.4 },
        { x: 345, y: 145, rx: 66, ry: 26, rot: 0.72 },
        { x: 425, y: 195, rx: 54, ry: 22, rot: 1.05 },
        { x: 215, y: 175, rx: 46, ry: 18, rot: 1.2 },
      ];
      for (const lf of leaves) {
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.rot);
        ctx.fillStyle = '#07170f';
        ctx.beginPath();
        ctx.ellipse(0, 0, lf.rx, lf.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTotemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 256);
    ctx.fillStyle = '#47433c';
    ctx.strokeStyle = '#181512';
    ctx.lineWidth = 4;
    ctx.fillRect(36, 90, 56, 152);
    ctx.strokeRect(36, 90, 56, 152);

    ctx.fillStyle = '#5a554c';
    ctx.fillRect(24, 218, 80, 26);
    ctx.strokeRect(24, 218, 80, 26);

    ctx.fillStyle = '#786238';
    ctx.beginPath();
    ctx.moveTo(24, 92);
    ctx.lineTo(104, 92);
    ctx.lineTo(92, 68);
    ctx.lineTo(36, 68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 108, 32, 28);
    ctx.strokeRect(48, 150, 32, 28);
    ctx.beginPath();
    ctx.arc(64, 122, 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#4d8a32';
    ctx.beginPath();
    ctx.ellipse(42, 96, 14, 6, 0.2, 0, Math.PI * 2);
    ctx.ellipse(84, 188, 12, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHealItemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(76, 26, 20, 10, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const grad = ctx.createRadialGradient(54, 58, 8, 64, 72, 42);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.55, '#22c55e');
    grad.addColorStop(1, '#15803d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(64, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#0f2918';
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(64, 88);
    ctx.bezierCurveTo(46, 76, 46, 60, 56, 60);
    ctx.bezierCurveTo(61, 60, 64, 64, 64, 67);
    ctx.bezierCurveTo(64, 64, 67, 60, 72, 60);
    ctx.bezierCurveTo(82, 60, 82, 76, 64, 88);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createIdolTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    const glow = ctx.createRadialGradient(64, 64, 12, 64, 64, 58);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);

    const gold = ctx.createLinearGradient(32, 20, 96, 110);
    gold.addColorStop(0, '#fef08a');
    gold.addColorStop(0.5, '#eab308');
    gold.addColorStop(1, '#a16207');
    ctx.fillStyle = gold;
    ctx.strokeStyle = '#3b2406';
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(36, 42);
    ctx.lineTo(44, 18);
    ctx.lineTo(64, 30);
    ctx.lineTo(84, 18);
    ctx.lineTo(92, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(38, 38, 52, 68, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.fillRect(48, 54, 10, 8);
    ctx.fillRect(70, 54, 10, 8);

    ctx.fillStyle = '#451a03';
    ctx.fillRect(50, 74, 28, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPortalArchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    ctx.fillStyle = '#4b453c';
    ctx.strokeStyle = '#171410';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(26, 246);
    ctx.lineTo(26, 86);
    ctx.quadraticCurveTo(26, 18, 128, 18);
    ctx.quadraticCurveTo(230, 18, 230, 86);
    ctx.lineTo(230, 246);
    ctx.lineTo(184, 246);
    ctx.lineTo(184, 100);
    ctx.quadraticCurveTo(184, 62, 128, 62);
    ctx.quadraticCurveTo(72, 62, 72, 100);
    ctx.lineTo(72, 246);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 3;
    for (let y = 112; y <= 212; y += 34) {
      ctx.strokeRect(40, y, 20, 20);
      ctx.strokeRect(196, y, 20, 20);
    }

    ctx.fillStyle = '#3f7d29';
    ctx.beginPath();
    ctx.ellipse(58, 42, 22, 9, -0.35, 0, Math.PI * 2);
    ctx.ellipse(198, 46, 20, 8, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDartTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 96, 192);
    const grad = ctx.createLinearGradient(20, 10, 76, 180);
    grad.addColorStop(0, '#475569');
    grad.addColorStop(0.65, '#94a3b8');
    grad.addColorStop(1, '#f43f5e');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, 8);
    ctx.lineTo(74, 8);
    ctx.lineTo(60, 118);
    ctx.lineTo(48, 184);
    ctx.lineTo(36, 118);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBoulderTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(92, 84, 18, 128, 128, 114);
    grad.addColorStop(0, '#9a9284');
    grad.addColorStop(0.55, '#595247');
    grad.addColorStop(1, '#26221c');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#12100d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(128, 128, 112, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#241f18';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 72);
    ctx.lineTo(118, 122);
    ctx.lineTo(176, 98);
    ctx.moveTo(92, 178);
    ctx.lineTo(148, 146);
    ctx.lineTo(194, 176);
    ctx.stroke();

    ctx.fillStyle = '#487d2e';
    ctx.beginPath();
    ctx.ellipse(86, 56, 26, 11, -0.3, 0, Math.PI * 2);
    ctx.ellipse(172, 186, 22, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPowerUpTexture(type: PowerUpType): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    const palette: Record<PowerUpType, [string, string]> = {
      shield: ['#38bdf8', '#0284c7'],
      speed: ['#fbbf24', '#ea580c'],
      magnet: ['#f472b6', '#be185d'],
      doublejump: ['#a3e635', '#15803d'],
    };
    const [c1, c2] = palette[type];
    const glow = ctx.createRadialGradient(64, 64, 14, 64, 64, 58);
    glow.addColorStop(0, `${c1}bb`);
    glow.addColorStop(1, `${c2}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);

    const orb = ctx.createRadialGradient(54, 52, 6, 64, 64, 38);
    orb.addColorStop(0, '#ffffff');
    orb.addColorStop(0.35, c1);
    orb.addColorStop(1, c2);
    ctx.fillStyle = orb;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 64, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    if (type === 'shield') {
      ctx.beginPath();
      ctx.moveTo(64, 42);
      ctx.lineTo(82, 50);
      ctx.lineTo(78, 72);
      ctx.lineTo(64, 86);
      ctx.lineTo(50, 72);
      ctx.lineTo(46, 50);
      ctx.closePath();
      ctx.stroke();
    } else if (type === 'speed') {
      ctx.beginPath();
      ctx.moveTo(68, 38);
      ctx.lineTo(48, 66);
      ctx.lineTo(64, 66);
      ctx.lineTo(58, 90);
      ctx.lineTo(80, 60);
      ctx.lineTo(64, 60);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'magnet') {
      ctx.beginPath();
      ctx.arc(64, 62, 16, Math.PI, 0, false);
      ctx.moveTo(48, 62);
      ctx.lineTo(48, 82);
      ctx.moveTo(80, 62);
      ctx.lineTo(80, 82);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(44, 72);
      ctx.lineTo(64, 46);
      ctx.lineTo(84, 72);
      ctx.moveTo(48, 84);
      ctx.lineTo(64, 62);
      ctx.lineTo(80, 84);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBossTexture(kind: 'croc-king' | 'serpent' | 'totem'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    if (kind === 'croc-king') {
      ctx.fillStyle = '#14532d';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(128, 152, 88, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.ellipse(72, 134, 52, 34, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(44, 98);
      ctx.lineTo(52, 62);
      ctx.lineTo(72, 82);
      ctx.lineTo(92, 60);
      ctx.lineTo(100, 98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(62, 120, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.moveTo(32, 146);
      ctx.lineTo(40, 162);
      ctx.lineTo(48, 146);
      ctx.fill();
    } else if (kind === 'serpent') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.ellipse(134, 174, 80, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#14b8a6';
      ctx.beginPath();
      ctx.moveTo(86, 170);
      ctx.quadraticCurveTo(68, 92, 118, 54);
      ctx.quadraticCurveTo(168, 92, 148, 170);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(96, 58);
      ctx.lineTo(118, 22);
      ctx.lineTo(140, 58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(104, 86, 7, 0, Math.PI * 2);
      ctx.arc(132, 86, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const grad = ctx.createLinearGradient(58, 28, 198, 232);
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.5, '#334155');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(62, 34, 132, 198, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(82, 74, 30, 18);
      ctx.fillRect(144, 74, 30, 18);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(88, 132, 80, 24);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 4;
      ctx.strokeRect(76, 174, 104, 34);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRollingLogTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    // Casca externa rústica e irregular (torna o giro de 360° visível e natural)
    ctx.fillStyle = '#3b2412';
    ctx.strokeStyle = '#190e06';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let a = 0; a <= 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const bump = 104 + Math.sin(ang * 9) * 3.2 + Math.cos(ang * 5) * 2.2;
      const px = 128 + Math.cos(ang) * bump;
      const py = 128 + Math.sin(ang) * bump;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Miolo da tora cortada em degradê amadeirado quente
    const woodGrad = ctx.createRadialGradient(120, 122, 10, 128, 128, 92);
    woodGrad.addColorStop(0, '#f1c77a');
    woodGrad.addColorStop(0.55, '#cf9448');
    woodGrad.addColorStop(0.92, '#8c5823');
    woodGrad.addColorStop(1, '#4c2c12');
    ctx.fillStyle = woodGrad;
    ctx.beginPath();
    ctx.arc(128, 128, 90, 0, Math.PI * 2);
    ctx.fill();

    // Anéis concêntricos levemente excêntricos
    [16, 30, 44, 59, 74, 84].forEach((r, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(92, 52, 18, 0.55)' : 'rgba(130, 78, 30, 0.40)';
      ctx.lineWidth = idx === 4 ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(126 + (idx % 2) * 2, 128, r, r * 0.96, idx * 0.3, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Rachaduras radiais e nós na madeira (marcadores visuais da rotação)
    ctx.strokeStyle = '#3d220d';
    ctx.lineWidth = 3.5;
    [
      [0.35, 14, 84],
      [2.25, 10, 78],
      [4.2, 20, 82],
    ].forEach(([ang, r0, r1]) => {
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(ang) * r0, 128 + Math.sin(ang) * r0);
      ctx.quadraticCurveTo(
        128 + Math.cos(ang + 0.12) * ((r0 + r1) * 0.5),
        128 + Math.sin(ang + 0.12) * ((r0 + r1) * 0.5),
        128 + Math.cos(ang) * r1,
        128 + Math.sin(ang) * r1
      );
      ctx.stroke();
    });

    // Tufos de musgo na casca (ajudam a perceber imediatamente que o tronco está rolando)
    ctx.fillStyle = '#5da438';
    ctx.strokeStyle = '#1b3a0e';
    ctx.lineWidth = 2;
    [0.8, 2.9, 4.9].forEach((ang) => {
      ctx.save();
      ctx.translate(128 + Math.cos(ang) * 97, 128 + Math.sin(ang) * 97);
      ctx.rotate(ang + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStaticLogMossTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    // Raízes finas e tufo de samambaia na base do tronco caído parado
    ctx.strokeStyle = '#3d2814';
    ctx.lineWidth = 3.5;
    [48, 92, 148, 196].forEach((rx, idx) => {
      ctx.beginPath();
      ctx.moveTo(rx, 86);
      ctx.quadraticCurveTo(rx + (idx % 2 === 0 ? -12 : 12), 104, rx + (idx % 2 === 0 ? -20 : 18), 118);
      ctx.stroke();
    });

    const tufts = [
      { x: 42, y: 102, w: 32, h: 16, c: '#2e6b22' },
      { x: 74, y: 98, w: 26, h: 18, c: '#489330' },
      { x: 122, y: 104, w: 34, h: 15, c: '#29601e' },
      { x: 168, y: 99, w: 28, h: 17, c: '#4ea334' },
      { x: 204, y: 103, w: 30, h: 15, c: '#2d6820' },
    ];
    for (const tf of tufts) {
      ctx.fillStyle = tf.c;
      ctx.strokeStyle = '#0e2409';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(tf.x, tf.y, tf.w * 0.5, tf.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createQuicksandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);

    // Borda externa orgânica de terra úmida/folhas misturada ao solo da selva
    ctx.fillStyle = 'rgba(72, 44, 20, 0.78)';
    ctx.beginPath();
    for (let a = 0; a <= 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const n = 1 + Math.sin(ang * 7) * 0.06 + Math.cos(ang * 11) * 0.04;
      const px = 128 + Math.cos(ang) * 120 * n;
      const py = 64 + Math.sin(ang) * 53 * n;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Corpo arenoso dourado-ocre com funil afundado no centro
    const grad = ctx.createRadialGradient(128, 66, 8, 128, 64, 114);
    grad.addColorStop(0, 'rgba(92, 54, 18, 0.96)');
    grad.addColorStop(0.24, 'rgba(156, 98, 36, 0.95)');
    grad.addColorStop(0.58, 'rgba(208, 148, 62, 0.92)');
    grad.addColorStop(0.88, 'rgba(164, 110, 44, 0.78)');
    grad.addColorStop(1, 'rgba(92, 56, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(128, 64, 114, 49, 0, 0, Math.PI * 2);
    ctx.fill();

    // Estrias orgânicas de redemoinho (substituindo anéis rígidos tipo "alvo")
    for (let s = 0; s < 5; s++) {
      ctx.strokeStyle = s % 2 === 0 ? 'rgba(246, 210, 128, 0.36)' : 'rgba(88, 50, 14, 0.42)';
      ctx.lineWidth = 2.4;
      const startA = s * 1.15;
      ctx.beginPath();
      for (let t = 0; t <= 22; t++) {
        const frac = t / 22;
        const rX = 14 + frac * 86;
        const rY = 7 + frac * 35;
        const ang = startA + frac * 2.4;
        const x = 128 + Math.cos(ang) * rX;
        const y = 64 + Math.sin(ang) * rY;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Granulação determinística da areia
    for (let g = 0; g < 160; g++) {
      const ang = (g * 2.39996) % (Math.PI * 2);
      const rFrac = Math.sqrt(((g * 37) % 100) / 100);
      const gx = 128 + Math.cos(ang) * rFrac * 102;
      const gy = 64 + Math.sin(ang) * rFrac * 42;
      ctx.fillStyle = g % 3 === 0 ? 'rgba(255, 232, 165, 0.45)' : 'rgba(72, 40, 12, 0.35)';
      ctx.fillRect(gx, gy, 2.2, 1.8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLogBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c381b';
    ctx.fillRect(0, 0, 256, 256);

    // Veios longitudinais de casca de madeira envoltos ao redor do cilindro
    for (let i = 0; i < 28; i++) {
      const y = (i * 9.3) % 256;
      const h = 4 + (i % 3) * 2.5;
      ctx.fillStyle = i % 3 === 0 ? '#3a210e' : i % 2 === 0 ? '#734925' : '#4a2b13';
      ctx.fillRect(0, y, 256, h);
    }

    // Rachaduras e nós bem nítidos para destacar o giro 360° da madeira
    ctx.fillStyle = '#261407';
    const knots = [
      { x: 42, y: 28, rx: 14, ry: 8 },
      { x: 168, y: 84, rx: 18, ry: 9 },
      { x: 88, y: 146, rx: 15, ry: 7 },
      { x: 206, y: 208, rx: 16, ry: 8 },
    ];
    for (const k of knots) {
      ctx.beginPath();
      ctx.ellipse(k.x, k.y, k.rx, k.ry, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Faixas sutis de musgo aderido à casca
    ctx.fillStyle = 'rgba(84, 152, 46, 0.85)';
    [
      { x: 110, y: 42, rx: 28, ry: 10 },
      { x: 48, y: 188, rx: 32, ry: 11 },
      { x: 204, y: 122, rx: 24, ry: 9 },
    ].forEach((m) => {
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.rx, m.ry, 0.08, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBalloonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 160, 256);

    // Corda longa do balão (estilo Pitfall II)
    ctx.strokeStyle = '#e7d8b1';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(80, 134);
    ctx.quadraticCurveTo(73, 188, 82, 246);
    ctx.stroke();

    // Nó na base do balão
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(73, 136);
    ctx.lineTo(87, 136);
    ctx.lineTo(80, 126);
    ctx.closePath();
    ctx.fill();

    // Corpo do balão vermelho vibrante 3D
    const grad = ctx.createRadialGradient(60, 52, 10, 80, 74, 64);
    grad.addColorStop(0, '#fecaca');
    grad.addColorStop(0.28, '#ef4444');
    grad.addColorStop(0.78, '#b91c1c');
    grad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(80, 72, 54, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brilho especular oval
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(58, 48, 12, 20, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodSignTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 192);

    // Estaca fincada na terra
    ctx.fillStyle = '#4a2e16';
    ctx.strokeStyle = '#1f1106';
    ctx.lineWidth = 4;
    ctx.fillRect(114, 96, 28, 90);
    ctx.strokeRect(114, 96, 28, 90);

    // Tábua principal
    const wood = ctx.createLinearGradient(16, 20, 240, 108);
    wood.addColorStop(0, '#9a6534');
    wood.addColorStop(1, '#683f1d');
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.roundRect(14, 22, 228, 86, 10);
    ctx.fill();
    ctx.stroke();

    // Pregos nos cantos
    ctx.fillStyle = '#d6d3d1';
    [30, 226].forEach((nx) => {
      [36, 94].forEach((ny) => {
        ctx.beginPath();
        ctx.arc(nx, ny, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    ctx.font = '900 32px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1f1106';
    ctx.strokeText(label, 128, 66);
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(label, 128, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSecretWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#332924';
    ctx.fillRect(6, 4, 148, 248);

    ctx.fillStyle = '#4b3d35';
    for (let row = 0; row < 6; row++) {
      const y = 8 + row * 41;
      const offset = row % 2 === 0 ? 0 : 28;
      ctx.fillRect(10 + offset, y, 64, 35);
      ctx.fillRect(80 - offset, y, 68, 35);
    }

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(76, 18);
    ctx.lineTo(62, 68);
    ctx.lineTo(92, 118);
    ctx.lineTo(68, 174);
    ctx.lineTo(84, 238);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(62, 68);
    ctx.lineTo(34, 92);
    ctx.moveTo(92, 118);
    ctx.lineTo(124, 140);
    ctx.moveTo(68, 174);
    ctx.lineTo(40, 200);
    ctx.stroke();

    ctx.strokeStyle = '#1c1512';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 4, 148, 248);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVineBranchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Folhagem de copa atrás do galho (esquerda/topo até o centro x=192)
    const leafClusters = [
      [56, 36, 44, '#14532d'],
      [112, 42, 42, '#166534'],
      [168, 48, 38, '#15803d'],
      [226, 44, 34, '#166534'],
      [88, 68, 34, '#1e7e34'],
      [148, 72, 32, '#228b22'],
      [204, 70, 28, '#166534'],
      [42, 62, 36, '#0f3d21'],
      [248, 62, 26, '#14532d'],
    ];
    for (const [cx, cy, r, col] of leafClusters) {
      ctx.fillStyle = col as string;
      ctx.beginPath();
      ctx.arc(cx as number, cy as number, r as number, 0, Math.PI * 2);
      ctx.fill();
    }

    // Luz dourada filtrada pela copa
    const canopyGrad = ctx.createRadialGradient(178, 52, 8, 178, 52, 95);
    canopyGrad.addColorStop(0, 'rgba(163, 230, 53, 0.34)');
    canopyGrad.addColorStop(1, 'rgba(20, 83, 45, 0)');
    ctx.fillStyle = canopyGrad;
    ctx.beginPath();
    ctx.arc(178, 52, 95, 0, Math.PI * 2);
    ctx.fill();

    // Galho principal de madeira espessa vindo da borda até além do ponto do cipó (x=192, y=134)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = '#2d1a0b';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(0, 52);
    ctx.quadraticCurveTo(96, 108, 192, 128);
    ctx.quadraticCurveTo(234, 134, 268, 118);
    ctx.stroke();

    ctx.strokeStyle = '#5c381a';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(0, 52);
    ctx.quadraticCurveTo(96, 108, 192, 128);
    ctx.quadraticCurveTo(234, 134, 268, 118);
    ctx.stroke();

    // Brilho dourado superior do galho
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(8, 43);
    ctx.quadraticCurveTo(98, 98, 192, 118);
    ctx.quadraticCurveTo(230, 124, 264, 110);
    ctx.stroke();

    // Galho secundário bifurcando para cima
    ctx.strokeStyle = '#4a2c13';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(106, 102);
    ctx.quadraticCurveTo(136, 70, 166, 44);
    ctx.stroke();

    // Estrias de casca + musgo no galho
    ctx.strokeStyle = '#361f0d';
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 5; k++) {
      const sx = 24 + k * 38;
      const sy = 56 + k * 14;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 22, sy + 6);
      ctx.stroke();
    }

    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(98, 94, 18, 6, 0.35, 0, Math.PI * 2);
    ctx.ellipse(158, 114, 15, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Folhas pendentes detalhadas
    const leaves = [
      [16, 86, 0.6],
      [62, 92, 0.8],
      [130, 62, -0.4],
      [226, 98, 0.5],
      [268, 108, 0.25],
      [198, 78, -0.3],
    ];
    for (const [lx, ly, rot] of leaves) {
      ctx.save();
      ctx.translate(lx as number, ly as number);
      ctx.rotate(rot as number);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Nó e laço do cipó amarrado exatamente em (192, 134)
    ctx.strokeStyle = '#1a4d1e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(192, 128, 10, 15, 0.1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#3f8f29';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.ellipse(192, 128, 10, 15, 0.1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.arc(192, 136, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
