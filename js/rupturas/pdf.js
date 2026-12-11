import { DocumentoPdf, CORES, MARGEM, LARGURA_UTIL, FIM_DA_PAGINA } from '../comum/pdf.js';

const TEXTO = { tamanho: 11, espaco: 6 };

function cabecalhoDaTabela(pdf) {
  pdf.retangulo(MARGEM, pdf.y, LARGURA_UTIL, 26, CORES.claro);
  pdf.texto('Nº', MARGEM + 10, pdf.y + 17, 10, CORES.verde);
  pdf.texto('Produto', MARGEM + 49, pdf.y + 17, 11, CORES.verde);
  pdf.y += 26;
}

function paginaDeContinuacao(pdf, dados) {
  pdf.novaPagina();
  pdf.paragrafo(`Loja: ${dados.loja}  |  Data: ${dados.data}`, TEXTO);
  pdf.y += 8;
  pdf.paragrafo('Lista de produtos (continuação)', { ...TEXTO, cor: CORES.verde });
  pdf.y += 5;
  cabecalhoDaTabela(pdf);
}

export function gerarPdfRupturas(dados) {
  const pdf = new DocumentoPdf({
    titulo: 'RELATÓRIO DE RUPTURAS',
    subtitulo: dados.categoria,
    rodape: 'Uso interno - Controle de rupturas',
    alturaCabecalho: 78,
    topoSubtitulo: 64,
  });

  pdf.paragrafo(`Loja: ${dados.loja}`, TEXTO);
  pdf.paragrafo(`Responsável: ${dados.responsavel}`, TEXTO);
  pdf.paragrafo(`Data: ${dados.data}`, TEXTO);
  pdf.y += 8;
  pdf.paragrafo(`Total de produtos: ${dados.produtos.length}`, TEXTO);
  pdf.y += 13;
  pdf.paragrafo('Lista de produtos', { ...TEXTO, tamanho: 14, cor: CORES.verde });
  pdf.y += 5;
  cabecalhoDaTabela(pdf);

  dados.produtos.forEach((produto, i) => {
    const linhas = pdf.quebrar(produto, LARGURA_UTIL - 65, 11);
    const altura = Math.max(30, linhas.length * 15 + 15);
    if (pdf.y + altura > FIM_DA_PAGINA) paginaDeContinuacao(pdf, dados);
    if (i % 2 === 1) pdf.retangulo(MARGEM, pdf.y, LARGURA_UTIL, altura, CORES.listra);
    pdf.texto(String(i + 1).padStart(2, '0'), MARGEM + 10, pdf.y + 18, 11, CORES.cinza);
    linhas.forEach((linha, k) => pdf.texto(linha, MARGEM + 49, pdf.y + 18 + k * 15, 11));
    pdf.y += altura;
    pdf.linha(pdf.y);
  });

  return pdf.gerar();
}
