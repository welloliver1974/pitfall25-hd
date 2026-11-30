import * as THREE from 'three';

export function createChromaSpriteMaterial(
  texture: THREE.Texture,
  options?: {
    repeat?: [number, number];
    offset?: [number, number];
    flipX?: boolean;
    fade?: [number, number, number, number]; // [left, right, bottom, top]
    useNativeAlpha?: boolean;
  }
): THREE.ShaderMaterial {
  const cloned = texture.clone();
  cloned.needsUpdate = true;
  cloned.colorSpace = THREE.SRGBColorSpace;

  const repX = options?.repeat?.[0] ?? 1;
  const repY = options?.repeat?.[1] ?? 1;
  const offX = options?.offset?.[0] ?? 0;
  const offY = options?.offset?.[1] ?? 0;
  const fade = options?.fade ?? [0, 0, 0, 0];
  const useNativeAlpha = options?.useNativeAlpha ?? false;

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: cloned },
      uRepeat: { value: new THREE.Vector2(repX, repY) },
      uOffset: { value: new THREE.Vector2(offX, offY) },
      uFlipX: { value: options?.flipX ? 1.0 : 0.0 },
      uOpacity: { value: 1.0 },
      uTint: { value: new THREE.Color('#ffffff') },
      uFade: { value: new THREE.Vector4(fade[0], fade[1], fade[2], fade[3]) },
      uNativeAlpha: { value: useNativeAlpha ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec2 uRepeat;
      uniform vec2 uOffset;
      uniform float uFlipX;
      uniform float uOpacity;
      uniform vec3 uTint;
      uniform vec4 uFade;
      uniform float uNativeAlpha;
      varying vec2 vUv;

      float getWhiteness(vec2 sampleUv) {
        vec4 c = texture2D(uMap, sampleUv);
        float minC = min(min(c.r, c.g), c.b);
        float maxC = max(max(c.r, c.g), c.b);
        float neutral = 1.0 - smoothstep(0.08, 0.25, maxC - minC);
        return smoothstep(0.50, 0.78, minC) * neutral;
      }

      void main() {
        vec2 uv = vUv;
        if (uFlipX > 0.5) {
          uv.x = 1.0 - uv.x;
        }
        vec2 finalUv = uv * uRepeat + uOffset;
        vec4 texColor = texture2D(uMap, finalUv);

        float alpha = texColor.a;
        vec3 rgb = texColor.rgb;

        if (uNativeAlpha < 0.5) {
          // Amostra 8 vizinhos (cardinais + diagonais) para eliminar contorno branco
          vec2 px = vec2(0.0022, 0.0022);
          float wCenter = getWhiteness(finalUv);
          float wCardinal = max(
            max(getWhiteness(finalUv + vec2(px.x, 0.0)), getWhiteness(finalUv - vec2(px.x, 0.0))),
            max(getWhiteness(finalUv + vec2(0.0, px.y)), getWhiteness(finalUv - vec2(0.0, px.y)))
          );
          float wDiag = max(
            max(getWhiteness(finalUv + vec2(px.x, px.y)), getWhiteness(finalUv - vec2(px.x, px.y))),
            max(getWhiteness(finalUv + vec2(px.x, -px.y)), getWhiteness(finalUv - vec2(px.x, -px.y)))
          );

          float edgeMask = max(wCenter, max(wCardinal * 0.95, wDiag * 0.88));
          alpha = texColor.a * (1.0 - edgeMask);
          // Descontaminação de branco residual na borda
          rgb = clamp((rgb - vec3(1.0 - alpha) * 0.85) / max(alpha, 0.24), 0.0, 1.0);
        }

        // Degradê suave opcional nas bordas da malha
        float fadeMask = 1.0;
        if (uFade.x > 0.001) fadeMask *= smoothstep(0.0, uFade.x, vUv.x);
        if (uFade.y > 0.001) fadeMask *= smoothstep(0.0, uFade.y, 1.0 - vUv.x);
        if (uFade.z > 0.001) fadeMask *= smoothstep(0.0, uFade.z, vUv.y);
        if (uFade.w > 0.001) fadeMask *= smoothstep(0.0, uFade.w, 1.0 - vUv.y);

        alpha *= fadeMask * uOpacity;
        if (alpha < 0.16) discard;

        gl_FragColor = vec4(rgb * uTint, alpha);
      }
    `,
  });
}
