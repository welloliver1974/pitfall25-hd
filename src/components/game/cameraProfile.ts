/**
 * Perfil de câmera por proporção de tela.
 *
 * O problema que isto resolve: a câmera usava um offset fixo de 4 unidades à
 * frente do jogador (`pos.current.x + 4`) e um `z` que só variava por ALTURA
 * (`size.height < 520 ? 13.8 : 12.8`). Em tela retrato a largura visível
 * encolhe junto com a proporção, mas o offset continuava 4 — então o jogador
 * caía fora do campo.
 *
 * Números medidos em 390x844 (aspect 0,462), fov 44, z 12,8:
 *   altura visível = 2*z*tan(fov/2) = 10,34u
 *   largura visível = altura * aspect = 4,78u
 *   jogador a 4u do centro = 83,7% -> fora da metade visível (50%)
 *
 * No desktop (aspect 1,785) a largura é 18,46u, então 4u é só 21,7% — folgado.
 *
 * A correção não é "afastar a câmera" (o que encolheria tudo), e sim reduzir o
 * offset lateral para caber na largura disponível, mantendo o jogador no terço
 * esquerdo. Assim a visão à frente continua sendo a maior parte da tela.
 */

export const CAMERA_FOV = 44;

/**
 * Âncora do enquadramento: no desktop (aspect 1,785) o offset sempre foi 4u numa
 * largura visível de 18,462u. Guardar a FRAÇÃO (e não o valor absoluto) mantém o
 * desktop idêntico ao que já estava aprovado e escala o resto proporcionalmente.
 */
const REFERENCE_ASPECT = 1.785;
const REFERENCE_OFFSET = 4;

/** Offset máximo, para telas largas não ficarem com câmera longe demais. */
const MAX_OFFSET = 4;

/** Offset mínimo — abaixo disso a câmera fica em cima do jogador. */
const MIN_OFFSET = 1.1;

export interface CameraProfile {
  /** Distância da câmera ao plano do jogo. */
  z: number;
  /** Quanto a câmera fica à frente do jogador no eixo X. */
  offsetX: number;
  /** Altura visível em unidades de mundo (útil para testes e layout). */
  visibleHeight: number;
  /** Largura visível em unidades de mundo. */
  visibleWidth: number;
}

/** Altura visível em unidades de mundo para um dado z e fov. */
export function visibleHeightAt(z: number, fov: number = CAMERA_FOV): number {
  return 2 * z * Math.tan((fov * Math.PI) / 180 / 2);
}

/** Largura visível em unidades de mundo. */
export function visibleWidthAt(z: number, aspect: number, fov: number = CAMERA_FOV): number {
  return visibleHeightAt(z, fov) * aspect;
}

/**
 * Perfil de câmera para uma proporção de tela.
 *
 * @param aspect largura/altura do canvas
 * @param compactLandscape tela baixa (height < 520) — mantém o comportamento antigo
 * @param inCave caverna: câmera mais perto, como já era
 */
export function getCameraProfile(
  aspect: number,
  compactLandscape = false,
  inCave = false
): CameraProfile {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;

  // z base: mantém os valores históricos (13.8 tela baixa, 12.8 padrão;
  // 12.2/11.4 na caverna) para não mexer no enquadramento vertical.
  const z = inCave
    ? compactLandscape
      ? 12.2
      : 11.4
    : compactLandscape
      ? 13.8
      : 12.8;

  const width = visibleWidthAt(z, safeAspect);

  // Fração da largura visível que o offset ocupava no desktop de referência.
  const referenceWidth = visibleWidthAt(12.8, REFERENCE_ASPECT);
  const offsetFraction = REFERENCE_OFFSET / referenceWidth;

  // Offset proporcional à largura visível, com piso e teto.
  const proporcional = width * offsetFraction;
  const offsetX = Math.min(MAX_OFFSET, Math.max(MIN_OFFSET, proporcional));

  return {
    z,
    offsetX,
    visibleHeight: visibleHeightAt(z),
    visibleWidth: width,
  };
}

/**
 * Onde o jogador aparece na tela, em fração da largura (0 = borda esquerda,
 * 1 = borda direita). Usado em teste para garantir que ele não encoste na borda.
 */
export function playerScreenFraction(profile: CameraProfile): number {
  return 0.5 - profile.offsetX / profile.visibleWidth;
}
