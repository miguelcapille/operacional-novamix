import { DocumentoPdf, CORES, MARGEM, LARGURA_UTIL, FIM_DA_PAGINA } from '../comum/pdf.js';
import { dataBR } from '../comum/datas.js';
import { classificarValidade } from './regras.js';

export function gerarPdfValidades(registros) {
  const pdf = new DocumentoPdf({
    titulo: 'GESTÃO DE VALIDADE',
    subtitulo: 'Controle de validades',
    rodape: 'Uso interno - Controle de validades',
    alturaCabecalho: 78,
    topoSubtitulo: 64,
  });
  const texto = { tamanho: 11, espaco: 6 };
  pdf.paragrafo(`Total de registros: ${registros.length}`, texto);
  pdf.y += 8;

  registros.forEach((registro, i) => {
    const linhas = pdf.quebrar(`${registro.codigo} - ${registro.nome}`, LARGURA_UTIL - 20, 11);
    const altura = Math.max(48, linhas.length * 15 + 33);
    if (pdf.y + altura > FIM_DA_PAGINA) pdf.novaPagina();
    if (i % 2 === 1) pdf.retangulo(MARGEM, pdf.y, LARGURA_UTIL, altura, CORES.listra);
    linhas.forEach((linha, k) => pdf.texto(linha, MARGEM + 10, pdf.y + 18 + k * 15, 11));
    const { rotulo } = classificarValidade(registro.validade);
    pdf.texto(`Validade: ${dataBR(registro.validade)}  |  Quantidade: ${registro.quantidade}  |  ${rotulo}`, MARGEM + 10, pdf.y + altura - 12, 9, CORES.cinza);
    pdf.y += altura;
    pdf.linha(pdf.y);
  });
  return pdf.gerar();
}
