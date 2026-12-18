import { DocumentoPdf, CORES, MARGEM, LARGURA_UTIL, FIM_DA_PAGINA } from '../comum/pdf.js';

function dataBR(iso) {
  return iso.split('-').reverse().join('/');
}

function diasParaValidade(validade) {
  const [ano, mes, dia] = validade.split('-').map(Number);
  const validadeDias = Date.UTC(ano, mes - 1, dia) / 86400000;
  const hoje = new Date();
  const hojeDias = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) / 86400000;
  return validadeDias - hojeDias;
}

function classificacao(validade) {
  const dias = diasParaValidade(validade);
  if (dias <= 5) return 'Vermelho';
  if (dias <= 10) return 'Amarelo';
  return 'Verde';
}

export function gerarPdfQualidade(registros) {
  const pdf = new DocumentoPdf({
    titulo: 'GESTÃO DE QUALIDADE',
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
    pdf.texto(`Validade: ${dataBR(registro.validade)}  |  Quantidade: ${registro.quantidade}  |  ${classificacao(registro.validade)}`, MARGEM + 10, pdf.y + altura - 12, 9, CORES.cinza);
    pdf.y += altura;
    pdf.linha(pdf.y);
  });
  return pdf.gerar();
}
