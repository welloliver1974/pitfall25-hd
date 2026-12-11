# Plano Mestre V9 — Tronco 3D Compacto, Haptics, Deslizamento, Balão Secreto (o balão clássico) & Banners (`jungle-relic-25d`)

> **Objetivo deste documento:** Transformar o tronco rolante em um cilindro 3D compacto girando no eixo correto em perspectiva 2.5D e entregar o pacote final de acabamento de remake moderno (*Haptics* mobile, deslizamento com Baixo em corrida, Balão Vermelho estilo o balão clássico, banner de entrada de fase, placas na Fase 1 e tique-taque nos últimos 30s).
>
> **Status Geral:** Fases 35 a 38 `✅ CONCLUÍDA`

---

### ✅ Fase 35 — Tronco Rolante 3D Compacto (`proceduralTextures.ts`, `Obstacles.tsx`)
- [x] Adicionar `createLogBarkTexture()` (`RepeatWrapping`) em `src/utils/proceduralTextures.ts`.
- [x] Substituir `rollingLogs` em `Obstacles.tsx` por cilindro 3D inclinado em 2.5D (`cylinderGeometry args={[0.31, 0.31, 1.15, 16]}` com `logBarkTex` na lateral e `rollingLogTex` nas pontas) girando `360°` reais no próprio eixo (`rotation.y`).

### ✅ Fase 36 — Vibração Tátil (*Haptics*) & Deslizamento (*Slide*) (`haptics.ts`, `Player.tsx`)
- [x] Criar `src/utils/haptics.ts` (`triggerHaptic`) respeitando estado de mudo.
- [x] Disparar pulsos táteis em coletas, paredes secretas, chefes e danos em `Player.tsx`.
- [x] Implementar deslizamento rápido (*slide* de `0,34s`) ao apertar **Baixo** correndo rápido (`|vx| > 4.2`) com hitbox baixa e rastro de poeira.

### ✅ Fase 37 — Homenagem ao o balão clássico: Balão Vermelho Secreto (`levelData.ts`, `vfxBus.ts`, `Obstacles.tsx`, `Player.tsx`)
- [x] Adicionar `BalloonConfig` / `balloons` em `levelData.ts` (1 balão por fase de campanha elevando até bônus `+3000`).
- [x] Renderizar e sincronizar estado de elevação/coleta em `vfxBus.balloonStates`, `Obstacles.tsx` e física de agarre em `Player.tsx`.

### ✅ Fase 38 — Banner de Entrada, Placas na Fase 1 & Últimos 30s (`soundEngine.ts`, `HUD.tsx`, `Obstacles.tsx`)
- [x] Banner de boas-vindas ao iniciar/avançar de fase em `HUD.tsx`.
- [x] 3 placas integradas no início da Fase 1 (`"CORRER →"`, `"↓ ESCADA"`, `"↑ CIPÓ"`).
- [x] Alerta vermelho/âmbar pulsante + `playClockTick()` nos últimos `30s` do relógio.
- [x] Validar `npx tsc --noEmit`, `npm run build`, gerar `Jungle-Relic-25D.apk` / `Jungle-Relic-25D.exe`, atualizar `CHANGELOG_POLIMENTO.md` e enviar ao GitHub.
