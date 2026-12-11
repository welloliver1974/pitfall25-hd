/**
 * Resolve o caminho de um asset em /public para funcionar em QUALQUER subpasta.
 *
 * Por que existe: o jogo é publicado em subdiretórios (itch.io usa
 * /html/<id>/index.html). Um caminho como "/assets/jungle-bg.jpg" com barra
 * inicial é resolvido pelo navegador a partir da RAIZ do domínio, onde o arquivo
 * não existe - resultando em 404 e tela de erro do React ("Could not load
 * /assets/jungle-bg.jpg").
 *
 * A solução é montar o caminho a partir da URL da página: se o jogo está em
 * https://host/html/123/index.html, o asset vira
 * https://host/html/123/assets/jungle-bg.jpg.
 *
 * Isso funciona na raiz (deploy normal) e em subpasta (itch.io), sem precisar
 * de build separado por destino.
 */

/** Diretório do documento atual, sempre terminando com "/". */
function baseDir(): string {
  if (typeof window === 'undefined') return '/';
  const caminho = window.location.pathname;
  const barra = caminho.lastIndexOf('/');
  return barra >= 0 ? caminho.slice(0, barra + 1) : '/';
}

/**
 * Converte "/assets/x.png" no caminho correto para a página atual.
 * Caminhos que já são relativos ou absolutos de outro domínio passam intactos.
 */
export function assetUrl(caminho: string): string {
  if (!caminho.startsWith('/')) return caminho;
  const relativo = caminho.slice(1);
  return baseDir() + relativo;
}
