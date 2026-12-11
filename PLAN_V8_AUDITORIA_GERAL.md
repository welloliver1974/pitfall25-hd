# Plano Mestre V8 — Auditoria Geral: Imagens 100% Limpas, GPU/Áudio, Câmera & Troncos Distintos (`jungle-relic-25d`)

> **Objetivo deste documento:** Executar os ajustes finais encontrados na revisão geral completa de spritesheets, memória GPU (VRAM), controles mobile, câmera e diferenciação visual entre troncos rolantes (`360°`) e troncos caídos parados com mato.
>
> **Status Geral:** Fases 31 a 34 `✅ CONCLUÍDA`

---

### ✅ Fase 31 — Limpeza de Ilhas Brancas em 4 Spritesheets & Visual de Cipó / Troncos (Opção 2)
- [x] Limpar bolsões brancos fechados entre os degraus da escada e na cobra (`obstacles-extra-sheet.png`), dentro do aro do Anel de Diamante (`treasures-sheet.png` protegendo prata e diamante), entre raízes/cipós (`props-v2-sheet.png`) e galhos da superfície (`tiles-surface.png`).
- [x] Reduzir brilho esférico na ponta do cipó (`Obstacles.tsx`) para ficar integrado ao cipó pintado.
- [x] **Troncos (Opção 2):** ampliar troncos rolantes (`rollingLogs`) para `1.22×1.22` (`radius = 0.48`) com textura cilíndrica de maior contraste girando `360°`, e diferenciar `staticLogs` com overlay de mato/folhas na base (`createStaticLogMossTexture`).

### ✅ Fase 32 — Correção Joystick + Pulo, Câmera Suave, Lançamento no Cipó & Sombra
- [x] Unificar saída de `MobileControls.tsx` em `commitMobileInput()` com OR lógico entre analógico esquerdo e botões da direita (soltar Pulo nunca cancela `down` do joystick).
- [x] Suavizar `camLookAhead` ao virar de direção + posicionar câmera imediatamente no respawn de checkpoint (`Player.tsx`).
- [x] Garantir impulso mínimo (`>= 4.6`) na direção segurada ao soltar cipós e ocultar sombra de contato ao afundar (`pos.y < -0.02 && floorY === 0`).

### ✅ Fase 33 — Correção de Vazamentos GPU (VRAM) & Áudio em Segundo Plano
- [x] Remover `texture.clone()` em `src/utils/chromaKeyMaterial.ts` (o shader já usa `uRepeat`/`uOffset` por uniformes), eliminando clones órfãos na VRAM.
- [x] Adicionar `dispose()` nos 3 materiais do explorador em `Player.tsx`.
- [x] Adicionar `soundEngine.suspend()` / `soundEngine.resume()` ligados a `visibilitychange` em `HUD.tsx`.

### ✅ Fase 34 — Validação, Novos Builds & GitHub
- [x] Inspeção visual (`read_file`) das 4 spritesheets limpas + `npx tsc --noEmit` + `npm run build` + novos `Jungle-Relic-25D.apk` / `Jungle-Relic-25D.exe` + `CHANGELOG_POLIMENTO.md` Seção 18 + `git push`.
