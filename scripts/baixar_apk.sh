#!/usr/bin/env bash
# Baixa o APK debug do ultimo workflow run bem-sucedido do GitHub Actions.
#
# Uso: bash scripts/baixar_apk.sh [pasta_destino]
#
# Depende de credencial em ~/.git-credentials ou GH_TOKEN no ambiente.
set -euo pipefail

REPO="welloliver1974/pitfall25-hd"
DESTINO="${1:-$HOME/Apps/pitfall25-hd/dist}"

# Token: env > git-credentials
TOKEN="${GH_TOKEN:-}"
if [ -z "$TOKEN" ] && [ -f "$HOME/.git-credentials" ]; then
  TOKEN=$(grep -oP 'https://[^:]+:\K[^@]+' "$HOME/.git-credentials" | head -1)
fi
if [ -z "$TOKEN" ]; then
  echo "ERRO: sem token. Defina GH_TOKEN ou tenha ~/.git-credentials."
  exit 1
fi

echo "Buscando o run mais recente concluido com sucesso..."
RUN_ID=$(curl -s -H "Authorization: token $TOKEN" \
  "https://api.github.com/repos/$REPO/actions/runs?per_page=5" \
  | python3 -c "
import sys, json
runs = json.load(sys.stdin).get('workflow_runs', [])
ok = [r for r in runs if r.get('conclusion') == 'success']
print(ok[0]['id'] if ok else '')
")

if [ -z "$RUN_ID" ]; then
  echo "ERRO: nenhum run bem-sucedido encontrado."
  exit 1
fi
echo "  run: $RUN_ID"

echo "Procurando o artefato android-apk..."
ART_ID=$(curl -s -H "Authorization: token $TOKEN" \
  "https://api.github.com/repos/$REPO/actions/runs/$RUN_ID/artifacts" \
  | python3 -c "
import sys, json
arts = json.load(sys.stdin).get('artifacts', [])
apk = [a for a in arts if a['name'] == 'android-apk']
print(apk[0]['id'] if apk else '')
")

if [ -z "$ART_ID" ]; then
  echo "ERRO: artefato android-apk nao encontrado nesse run."
  exit 1
fi

mkdir -p "$DESTINO"
TMPZIP="$(mktemp -d)/apk.zip"

echo "Baixando artefato $ART_ID..."
curl -sL -H "Authorization: token $TOKEN" \
  "https://api.github.com/repos/$REPO/actions/artifacts/$ART_ID/zip" \
  -o "$TMPZIP"

if [ ! -s "$TMPZIP" ]; then
  echo "ERRO: download vazio."
  exit 1
fi

python3 -c "
import zipfile, sys, pathlib, shutil
z = zipfile.ZipFile('$TMPZIP')
apks = [n for n in z.namelist() if n.endswith('.apk')]
if not apks:
    print('ERRO: nenhum .apk no zip'); sys.exit(1)
nome = apks[0]
destino = pathlib.Path('$DESTINO')
z.extract(nome, destino)
extraido = destino / nome
final = destino / pathlib.Path(nome).name
if extraido != final:
    shutil.move(str(extraido), str(final))
print('APK:', final)
print('tamanho: %.1f MB' % (final.stat().st_size / 1048576))
"
