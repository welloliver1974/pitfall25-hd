# Plano Mestre V4 — Ícone Oficial, Power-ups, Chefes de Fase, Conquistas & Skins (`jungle-relic-25d`)

> **Objetivo deste documento:** Registrar a quarta etapa de evolução do projeto após a conclusão das Fases 1–14 ([PLAN_REMASTER_JUNGLE_RELIC_25D.md](./PLAN_REMASTER_JUNGLE_RELIC_25D.md), [PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md](./PLAN_V2_EXPANSAO_JUNGLE_RELIC_25D.md) e [PLAN_V3_CAMPANHA_JUNGLE_RELIC_25D.md](./PLAN_V3_CAMPANHA_JUNGLE_RELIC_25D.md)), entregando identidade visual própria nos instaladores e ampliando o combate e a progressão.
>
> **Status Geral:** Fases 15 a 18 `✅ CONCLUÍDA` (todas implementadas, validadas e empacotadas)

---

### ✅ Fase 15 — Ícone Oficial & Splash Screen (Android, Windows e Web) *(CONCLUÍDA)*
- [x] Gerada a arte master `public/assets/app-icon.png` (`1024×1024`) com o explorador em destaque sobre a selva esmeralda, diamante brilhante e medalhão dourado o nome do jogo, além de `public/assets/splash-master.png` (`1920×1080`).
- [x] Gerados os ícones desktop/Windows em `src-tauri/icons/` via `npx tauri icon public/assets/app-icon.png` e copiado `icon.ico` para `src/app/favicon.ico`.
- [x] Gerados os ícones de launcher Android (`ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png` em `mipmap-mdpi` até `mipmap-xxxhdpi`), fundo `#081C12` em `values/ic_launcher_background.xml` e `splash.png` em todas as densidades `drawable-*`.

### ✅ Fase 16 — Power-ups Temporários *(CONCLUÍDA)*
- [x] Adicionados 4 tipos de power-ups em `levelData.ts`, `gameStore.ts`, `Obstacles.tsx`, `Player.tsx` e `HUD.tsx`:
  - **Escudo de Pedra:** anel protetor ao redor do jogador que absorve 1 dano sem perder vida ou combo (`playShieldBreak()`).
  - **Velocidade (`14s`):** aumenta a corrida máxima (`6.8 → 9.1`).
  - **Ímã de Tesouros (`16s`):** amplia o raio de coleta automática dos tesouros (`1.15 → 4.6`).
  - **Pulo Duplo (`18s`):** habilita 1 salto extra no ar com faíscas verde-limão.

### ✅ Fase 17 — Chefes Guardiões de Fase *(CONCLUÍDA)*
- [x] Adicionados chefes antes do Portal nas Fases 2 (**Jacaré-Rei**, 3 HP), 3 (**Serpente Guardiã**, 4 HP) e 4 (**Totem da Tempestade**, 5 HP).
- [x] Arena com barra de vida no HUD (`bossActive`), combate clássico por salto sobre o topo (`playBossHit()` / `playBossDefeat()` + `+5000` pts) e trava no Portal até derrotar o guardião.

### ✅ Fase 18 — Conquistas & Skins Desbloqueáveis *(CONCLUÍDA)*
- [x] Implementadas 6 conquistas persistidas em `pitfall_v4_meta` (`first_idol`, `boss_slayer`, `combo_master`, `endless_500`, `rank_s`, `campaign_clear`) com toast automático no HUD.
- [x] Adicionado uniform `uTint` em `chromaKeyMaterial.ts` e seletor de **3 Skins do Explorador** no Menu (**Clássico**, **Noturno** com 2 conquistas e **Dourado** com 4 conquistas).
