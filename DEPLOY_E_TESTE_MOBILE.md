# Guia de Teste no Celular e Hospedagem na VPS — Jungle Relic 2.5D

Opções práticas para testar o jogo no celular ou publicar em produção na sua VPS (o jogo roda 100% no cliente, sem backend nem banco de dados).

---

## Opção 1: Pelo Wi-Fi local (mais rápido — sem subir nada)

Ideal para testar na hora usando o mesmo Wi-Fi no notebook e no celular.

1. Subir o servidor aceitando conexões da rede local (em produção fica bem mais leve e fluido no celular):
   ```powershell
   npm run build
   npx next start -H 0.0.0.0 -p 3005
   ```
   *(Ou em modo desenvolvimento: `npx next dev -H 0.0.0.0 -p 3005`)*

2. Descobrir o IPv4 do notebook no PowerShell/CMD:
   ```powershell
   ipconfig
   ```
   Procure pelo campo **Endereço IPv4** da placa Wi-Fi (ex.: `192.168.0.15`).

3. Abrir no navegador do celular:
   ```text
   http://SEU_IP_AQUI:3005
   ```

> **Dica:** se não carregar no celular, verifique se o Firewall do Windows está bloqueando a porta `3005` na rede privada.

---

## Opção 2: Link HTTPS temporário via Cloudflare Tunnel (funciona no 4G/5G)

Útil para testar fora do Wi-Fi local ou enviar o link para alguém sem configurar nada na VPS ainda.

Com o servidor rodando localmente na porta `3005`, execute:
```powershell
cloudflared tunnel --url http://localhost:3005
```

O terminal gera imediatamente uma URL `https://...trycloudflare.com` apontando para o seu PC enquanto o túnel estiver aberto.

---

## Opção 3: Hospedar definitivo na sua VPS

Como toda a lógica, áudio procedural, `localStorage` e assets ficam no navegador, há duas formas limpas de subir na VPS:

### A) Site estático puro (mais leve — sem Node rodando na VPS)
1. Configurar `output: 'export'` no `next.config` (garantindo `images: { unoptimized: true }` caso use imagens otimizadas).
2. Gerar os arquivos estáticos:
   ```bash
   npm run build
   ```
3. Enviar apenas a pasta `out/` gerada para a VPS e servir direto pelo **Nginx** ou **Caddy** com HTTPS.

### B) Com Node.js / PM2 + Proxy Reverso (Nginx ou Caddy)
1. Enviar o projeto para a VPS (sem `node_modules` e `.next`).
2. Instalar dependências, compilar e subir com PM2:
   ```bash
   npm install
   npm run build
   pm2 start npm --name pitfall-25d -- start -- -p 3005
   ```
3. Configurar o Nginx ou Caddy fazendo proxy reverso para `http://127.0.0.1:3005` com SSL/HTTPS.


---

## Opção 4: Regerar builds offline (Windows `.exe` e Android `.apk`)

Sempre que alterar o código ou os assets do jogo, basta atualizar a pasta `out/` e recompilar os dois pacotes para `dist-builds/`:

1. **Gerar o build estático (`out/`):**
   ```powershell
   npm run build
   ```

2. **Regerar o Windows `.exe` portátil (Tauri v2):**
   ```powershell
   npx tauri build --no-bundle
   Copy-Item "src-tauri\target\release\app.exe" "dist-builds\Jungle-Relic-25D.exe" -Force
   ```

3. **Regerar o Android `.apk` offline (Capacitor + Gradle):**
   ```powershell
   npx cap sync android
   $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
   $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
   Set-Location android
   .\gradlew.bat assembleDebug
   Set-Location ..
   Copy-Item "android\app\build\outputs\apk\debug\app-debug.apk" "dist-builds\Jungle-Relic-25D.apk" -Force
   ```

### Binários atuais salvos em `dist-builds/`
- `dist-builds/Jungle-Relic-25D.exe` (`23,11 MB`)
- `dist-builds/Jungle-Relic-25D.apk` (`18,74 MB`)
