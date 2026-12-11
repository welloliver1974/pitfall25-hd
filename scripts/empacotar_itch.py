#!/usr/bin/env python3
"""
Empacota o build estatico (out/) num zip pronto para itch.io.

itch.io exige o index.html na RAIZ do zip — nao dentro de uma pasta.
Este script garante isso e falha se o build nao existir.

Uso: python3 scripts/empacotar_itch.py
"""
import os
import pathlib
import sys
import zipfile

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "out"
DESTINO = RAIZ / "dist" / "jungle-relic-2.5d-web.zip"


def main() -> int:
    if not (ORIGEM / "index.html").exists():
        print(f"ERRO: {ORIGEM}/index.html nao existe. Rode `npm run build` antes.")
        return 1

    DESTINO.parent.mkdir(exist_ok=True)
    total = 0
    with zipfile.ZipFile(DESTINO, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for pasta, _, arquivos in os.walk(ORIGEM):
            for nome in arquivos:
                caminho = pathlib.Path(pasta) / nome
                z.write(caminho, caminho.relative_to(ORIGEM))
                total += 1

    mb = DESTINO.stat().st_size / 1048576
    print(f"OK: {DESTINO}")
    print(f"    {total} arquivos, {mb:.1f} MB")

    # itch.io: index.html tem que estar na raiz
    with zipfile.ZipFile(DESTINO) as z:
        if "index.html" not in z.namelist():
            print("ERRO: index.html nao esta na raiz do zip.")
            return 1
    print("    index.html na raiz: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
