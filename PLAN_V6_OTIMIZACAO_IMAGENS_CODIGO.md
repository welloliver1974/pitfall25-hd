# Plano Mestre V6 — Polimento de Imagens, Otimização de Shader/APK & Refino de Código (`jungle-relic-25d`)

> **Objetivo deste documento:** Eliminar completamente o *chroma-key* custoso na GPU convertendo as 7 planilhas de sprites restantes para transparência RGBA nativa, separar as fábricas de `CanvasTexture` procedurais em módulo dedicado, reduzir o tamanho do `.apk` / `.exe` sem perda visual e adicionar polimentos essenciais de UX (auto-pausa, loading real e modo gráfico Alta/Leve).
>
> **Status Geral:** Fases 23 a 26 `✅ CONCLUÍDA`

---

### ✅ Fase 23 — Transparência RGBA Nativa em Todas as Imagens & Shader Leve
- [x] Converter `croc-sheet.png` (`1×2`, `2048→1024`), `obstacles-sheet.png` (`2×2`), `obstacles-extra-sheet.png` (`2×2`), `treasures-sheet.png` (`2×2`), `props-v2-sheet.png` (`2×2`), `jungle-midground.png` (`1×1`) e `tiles-surface.png` (`1×1`) para RGBA 32bpp transparente via *flood-fill* externo por célula + descontaminação de borda.
- [x] Redimensionar `explorer-sheet.png` (`2048→1024` RGBA) e `jungle-bg.jpg` (`2752×1536→1920×1080` JPEG 86%) economizando VRAM e disco.
- [x] Alterar padrão `useNativeAlpha = true` em `src/utils/chromaKeyMaterial.ts` eliminando 8 leituras extras de textura por pixel.

### ✅ Fase 24 — Refatoração Limpa das Texturas Procedurais
- [x] Extrair todas as 15 fábricas de `CanvasTexture` de `LevelWorld.tsx` e `Obstacles.tsx` para `src/utils/proceduralTextures.ts`.
- [x] Atualizar `LevelWorld.tsx` e `Obstacles.tsx` mantendo todos os `useMemo` e `dispose()`.

### ✅ Fase 25 — Redução de Peso do APK & EXE
- [x] Converter `android/app/src/main/res/drawable*/splash.png` para `splash.jpg` (máx. `1280px`, qualidade 86%) removendo os PNGs pesados equivalentes.

### ✅ Fase 26 — Polimento de UX (Auto-Pausa, Tela de Loading & Qualidade Gráfica)
- [x] Adicionar `graphicsQuality: 'high' | 'low'`, `toggleGraphicsQuality()` e `pauseGame()` em `src/store/gameStore.ts`.
- [x] Implementar auto-pausa em segundo plano (`visibilitychange` / `blur`) e seletor **Alta / Leve** em `src/components/game/HUD.tsx`.
- [x] Condicionar *God Rays* (`LevelWorld.tsx`), densidade de partículas (`GameEffects.tsx`) e `<EffectComposer>` (`src/app/page.tsx`) a `graphicsQuality`, além de overlay de carregamento via `useProgress` em `src/app/page.tsx`.
- [x] Validar `npx tsc --noEmit`, `npm run build`, recompilar `Jungle-Relic-25D.apk` / `Jungle-Relic-25D.exe` e enviar ao GitHub.
