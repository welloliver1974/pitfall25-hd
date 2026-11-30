import * as THREE from 'three';

let cachedShadowTex: THREE.CanvasTexture | null = null;

export function getContactShadowTexture(): THREE.CanvasTexture {
  if (cachedShadowTex) return cachedShadowTex;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 64);
    const grad = ctx.createRadialGradient(64, 32, 6, 64, 32, 58);
    grad.addColorStop(0, 'rgba(6, 12, 8, 0.78)');
    grad.addColorStop(0.55, 'rgba(6, 12, 8, 0.36)');
    grad.addColorStop(1, 'rgba(6, 12, 8, 0)');
    ctx.fillStyle = grad;
    ctx.save();
    ctx.scale(1, 0.5);
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedShadowTex = tex;
  return tex;
}
