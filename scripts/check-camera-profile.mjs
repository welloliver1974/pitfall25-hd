/**
 * Verificação do perfil de câmera — sem dependência de runner de teste.
 *
 * O projeto não tem Vitest/Jest (npm run verify é typecheck + build), então
 * isto é um script puro: `node scripts/check-camera-profile.mjs`.
 *
 * Reproduz a fórmula do frustum e verifica a propriedade que importa:
 * o jogador nunca sai da tela, em nenhuma proporção.
 */

const FOV = 44;
const REFERENCE_ASPECT = 1.785;
const REFERENCE_OFFSET = 4;
const MAX_OFFSET = 4;
const MIN_OFFSET = 1.1;

const visibleHeightAt = (z, fov = FOV) => 2 * z * Math.tan((fov * Math.PI) / 180 / 2);
const visibleWidthAt = (z, aspect, fov = FOV) => visibleHeightAt(z, fov) * aspect;

function getCameraProfile(aspect, compactLandscape = false, inCave = false) {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const z = inCave
    ? compactLandscape ? 12.2 : 11.4
    : compactLandscape ? 13.8 : 12.8;
  const width = visibleWidthAt(z, safeAspect);
  const referenceWidth = visibleWidthAt(12.8, REFERENCE_ASPECT);
  const offsetFraction = REFERENCE_OFFSET / referenceWidth;
  const proporcional = width * offsetFraction;
  const offsetX = Math.min(MAX_OFFSET, Math.max(MIN_OFFSET, proporcional));
  return { z, offsetX, visibleHeight: visibleHeightAt(z), visibleWidth: width };
}

const playerScreenFraction = (p) => 0.5 - p.offsetX / p.visibleWidth;

let falhas = 0;
const check = (nome, cond, detalhe = '') => {
  if (!cond) { falhas++; console.log(`  FALHOU  ${nome}  ${detalhe}`); }
  else console.log(`  ok      ${nome}`);
};

console.log('=== cameraProfile ===');

const h = visibleHeightAt(12.8);
check('altura visivel no desktop ~10.34u', Math.abs(h - 10.34) < 0.02, `(${h.toFixed(2)})`);
check('largura desktop ~18.46u', Math.abs(visibleWidthAt(12.8, 1.785) - 18.46) < 0.02);
check('largura celular ~4.78u', Math.abs(visibleWidthAt(12.8, 0.462) - 4.78) < 0.02);

check('z desktop = 12.8', getCameraProfile(1.785).z === 12.8);
check('z tela baixa = 13.8', getCameraProfile(1.785, true).z === 13.8);
check('z caverna = 11.4', getCameraProfile(1.785, false, true).z === 11.4);
check('z caverna tela baixa = 12.2', getCameraProfile(1.785, true, true).z === 12.2);

check('offset desktop preserva 4.00', Math.abs(getCameraProfile(1.785).offsetX - 4) < 1e-9,
  `(${getCameraProfile(1.785).offsetX.toFixed(4)})`);
check('offset celular encolhe', getCameraProfile(0.462).offsetX < 4);
check('offset celular >= piso', getCameraProfile(0.462).offsetX >= MIN_OFFSET);

console.log('\n  aspect | offset | largura visivel | jogador a');
for (const a of [0.4, 0.462, 0.56, 0.75, 1.0, 1.33, 1.6, 1.785, 2.33, 3.0]) {
  const p = getCameraProfile(a);
  console.log(`  ${a.toFixed(3).padStart(6)} |  ${p.offsetX.toFixed(2)}  |     ${p.visibleWidth.toFixed(2).padStart(5)}u     | ${(playerScreenFraction(p) * 100).toFixed(0).padStart(3)}%`);
}

console.log('\n=== propriedades ===');
for (const a of [0.4, 0.462, 0.56, 0.75, 1.0, 1.33, 1.6, 1.785, 2.33, 3.0]) {
  for (const compact of [false, true]) {
    for (const cave of [false, true]) {
      const p = getCameraProfile(a, compact, cave);
      const f = playerScreenFraction(p);
      const rotulo = `a=${a} compact=${compact} cave=${cave}`;
      check(`jogador dentro da tela  ${rotulo}`, f > 0.05 && f < 0.5, `(${(f * 100).toFixed(1)}%)`);
    }
  }
}

const retrato = playerScreenFraction(getCameraProfile(0.462));
check('retrato mantem margem >= 10%', retrato >= 0.10, `(${(retrato * 100).toFixed(1)}%)`);

for (const a of [0.462, 0.75, 1.0, 1.785]) {
  const f = playerScreenFraction(getCameraProfile(a));
  check(`sobra mais tela a frente que atras  a=${a}`, 1 - f > f, `(frente ${((1 - f) * 100).toFixed(0)}% vs tras ${(f * 100).toFixed(0)}%)`);
}

check('aspect 0 nao quebra', (() => { try { getCameraProfile(0); return true; } catch { return false; } })());
check('aspect NaN nao quebra', (() => { try { getCameraProfile(NaN); return true; } catch { return false; } })());
check('aspect 0 gera largura > 0', getCameraProfile(0).visibleWidth > 0);

// O defeito real encontrado no navegador: o piso do clamp da camera era 4.5
// fixo. Em retrato a meia-largura visivel e 2.39u, entao a camera parava em 4.5
// e o jogador em x=0 ficava 2.1u fora da tela. O piso tem que ser o menor entre
// 4.5 e a meia-largura visivel.
console.log('\n=== piso do clamp (o bug do celular) ===');
// O jogador pode ir ate WORLD_MIN_X = -2. O piso tem que garantir que ele
// apareca com margem na tela mesmo na borda esquerda do mundo.
const WORLD_MIN_X = -2.0;
const MARGEM = 0.38;
const pisoDe = (a) => Math.min(4.5, WORLD_MIN_X + MARGEM * getCameraProfile(a).visibleWidth);
const fracNaBordaDoMundo = (a) => {
  const p = getCameraProfile(a);
  const camX = pisoDe(a);
  return 0.5 + (WORLD_MIN_X - camX) / p.visibleWidth;
};

check('piso desktop mantem 4.5', Math.abs(pisoDe(1.785) - 4.5) < 1e-9, `(${pisoDe(1.785).toFixed(2)})`);
check('piso retrato fica <= 0', pisoDe(0.462) <= 0, `(${pisoDe(0.462).toFixed(2)})`);

for (const a of [0.4, 0.462, 0.56, 0.75, 1.0, 1.33, 1.6, 1.785, 2.33]) {
  const f = fracNaBordaDoMundo(a);
  check(`jogador na borda do mundo aparece  a=${a}`, f > 0.03 && f < 0.5, `(${(f * 100).toFixed(0)}%)`);
}

// regressao: com o piso antigo (4.5 fixo) o jogador em x=0 no retrato caia fora
const fracAntigo = 0.5 + (0 - 4.5) / getCameraProfile(0.462).visibleWidth;
check('piso antigo 4.5 deixava o jogador fora (regressao reproduzida)', fracAntigo < 0,
  `(${(fracAntigo * 100).toFixed(0)}%)`);

console.log(falhas === 0 ? '\nTUDO OK' : `\n${falhas} FALHA(S)`);
process.exit(falhas === 0 ? 0 : 1);
