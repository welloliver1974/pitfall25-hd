"""
Reescreve caminhos absolutos do build do Next para relativos.

Por que: o itch.io serve jogos HTML em um subdiretorio
(ex.: https://html-classic.itch.zone/html/21322717/index.html). O export
estatico do Next gera "/_next/..." com barra inicial, que o navegador resolve
a partir da RAIZ do dominio - e la nao existe nada, resultando em 404 em todos
os chunks JS e no CSS. O jogo abria sem estilo e sem script.

A correcao e trocar "/_next/" por "./_next/" e "/assets/" por "./assets/" no
index.html e nos 404.html gerados.

Uso: python3 scripts/relativizar_paths.py [pasta_do_build]
"""
import pathlib
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PASTA = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / "out"

PREFIXOS = ["/_next/", "/assets/"]


def relativizar(texto):
    """Troca caminhos absolutos por relativos. Retorna (texto, total)."""
    total = 0
    for prefixo in PREFIXOS:
        for aspa in ('"', "'"):
            alvo = aspa + prefixo
            novo = aspa + "." + prefixo
            n = texto.count(alvo)
            if n:
                texto = texto.replace(alvo, novo)
                total += n
    return texto, total


def main():
    if not PASTA.exists():
        print("ERRO: %s nao existe. Rode npm run build antes." % PASTA)
        return 1

    arquivos = list(PASTA.glob("*.html"))
    if not arquivos:
        print("ERRO: nenhum HTML em %s" % PASTA)
        return 1

    total_geral = 0
    for arq in arquivos:
        original = arq.read_text(encoding="utf-8")
        novo, n = relativizar(original)
        if n:
            arq.write_text(novo, encoding="utf-8")
            print("  %s: %d caminhos relativizados" % (arq.name, n))
            total_geral += n
        else:
            print("  %s: nada a fazer" % arq.name)

    print("\nTotal: %d caminhos" % total_geral)

    restantes = 0
    for arq in arquivos:
        texto = arq.read_text(encoding="utf-8")
        for prefixo in PREFIXOS:
            restantes += texto.count('"' + prefixo)
    if restantes:
        print("AVISO: %d caminhos absolutos restantes" % restantes)
        return 1
    print("Verificacao OK: nenhum caminho absoluto restante")
    return 0


if __name__ == "__main__":
    sys.exit(main())
