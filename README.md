# Jungle Relic 2.5D — Mayan Adventure

Explorador em plataforma 2.5D com arte pintada à mão em alta definição: parallax de
selva com god rays, cavernas com tochas, cogumelos bioluminescentes, jacarés e
obstáculos de templo.

- **Stack:** Next.js (export estático) + Three.js / React Three Fiber
- **Empacotado para:** Android (Capacitor, `com.junglerelic.hd`) e Windows (Tauri)
- **Build:** `npm run build` gera `out/`

## Rodar

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # build estático em out/
npm run verify     # typecheck + testes + build
```

## Assets

Os sprites e cenários ficam em `public/assets/`:

- `jungle-bg.jpg` — fundo da selva com raios de sol
- `explorer-sheet.png` — folha 2×2 do explorador
- `croc-sheet.png` — folha 2 linhas do jacaré
- `terrain-cave.png` — barranco e caverna iluminada

O shader de chroma-key embutido remove o fundo branco (`#FFFFFF`) das folhas de
sprite em tempo real, com anti-aliasing, sem precisar recortar antes.

## Empacotar

```bash
npm run android:sync    # build web + copia para o projeto Android
npm run android:debug   # APK de depuração
npm run desktop:build   # instalador Windows (Tauri)
```
