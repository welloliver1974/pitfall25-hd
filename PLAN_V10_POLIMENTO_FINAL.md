# Plano Mestre V10 — Polimento Final V1.0 (`jungle-relic-25d`)

> **Objetivo deste documento:** Eliminar cortes no menu mobile em modo paisagem, corrigir a luminosidade do modo gráfico **Leve**, aprimorar os controles touch (**Joystick**, **Setas deslizáveis** e nova 3ª opção **D-Pad em Cruz**) e fechar a experiência V1.0 com modal de Conquistas/Skins, ajustes rápidos no Pausa e celebração de encerramento da Campanha.
>
> **Status Geral:** Fases 39 a 41 `✅ CONCLUÍDA`

---

### ✅ Fase 39 — Menu Mobile Sem Cortes & Modo Gráfico Leve Claro (`page.tsx`, `HUD.tsx`)
- [x] Adicionar `flat` (`THREE.NoToneMapping`) ao `<Canvas>` em `src/app/page.tsx` para que o modo **Leve** mantenha exatamente o mesmo brilho e cores vivas do modo **Alta** ao desativar o `EffectComposer`.
- [x] Reorganizar a área de Trajes e Opções do Menu em `HUD.tsx` em 2 linhas de 3 colunas (`grid-cols-3`) e ocultar atalhos de teclado em telas baixas (`[@media(max-height:520px)]:hidden`), eliminando cortes e rolagem no celular.

### ✅ Fase 40 — Controles Mobile Aprimorados + 3ª Opção `D-Pad` (`gameStore.ts`, `MobileControls.tsx`, `HUD.tsx`)
- [x] Expandir `MobileControlStyle` para `'joystick' | 'dpad' | 'arrows'` com persistência em `localStorage`.
- [x] Transformar o modo **Setas** (`arrows`) em faixa contínua deslizável (`onPointerMove` + `setPointerCapture`) e ajustar a zona morta/diagonal inferior do **Joystick**.
- [x] Implementar a 3ª opção **D-Pad** (Cruz Direcional Clássica 4-vias contínua com suporte a diagonais para deslizar e precisão em escadas).

### ✅ Fase 41 — Acabamento V1.0 (`gameStore.ts`, `HUD.tsx`)
- [x] Adicionar `ACHIEVEMENT_DESCRIPTIONS` e modal clicável de Conquistas & Trajes no botão `🏆 X/6` do Menu.
- [x] Adicionar botões rápidos de **Controle** e **Gráficos** + guia discreto de comandos na tela de **Pausa**.
- [x] Adicionar selo dourado **Lenda da Selva** e atalhos para **Infinito** / **Tempestade** ao zerar a Fase 4 da Campanha.
- [x] Validar `npx tsc --noEmit`, `npm run build`, gerar `Jungle-Relic-25D.apk` / `Jungle-Relic-25D.exe`, atualizar `CHANGELOG_POLIMENTO.md` e enviar ao GitHub.
