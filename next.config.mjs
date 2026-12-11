/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  transpilePackages: ['three'],
  // assetPrefix "." faz o webpack gerar caminhos RELATIVOS em vez de "/_next/".
  // Sem isso, servindo o jogo de um subdiretorio (itch.io usa
  // /html/<id>/index.html) todos os chunks JS e o CSS dariam 404, porque o
  // navegador resolve "/" a partir da raiz do dominio.
  assetPrefix: '.',
};

export default nextConfig;
