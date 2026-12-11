import { DocumentoPdf, CORES, MARGEM, LARGURA_UTIL, FIM_DA_PAGINA } from '../comum/pdf.js';

function faixa(pdf, titulo) {
  if (pdf.y + 47 > FIM_DA_PAGINA) pdf.novaPagina();
  pdf.retangulo(MARGEM, pdf.y, LARGURA_UTIL, 24, CORES.claro);
  pdf.texto(titulo, MARGEM + 8, pdf.y + 16, 11, CORES.verde);
  pdf.y += 31;
}

function secao(pdf, { titulo, itens, observacoes }, numero) {
  const nome = `${numero}. ${titulo.toUpperCase()}`;
  faixa(pdf, nome);
  for (const { pergunta, resposta } of itens) {
    const linhas = pdf.quebrar(pergunta, LARGURA_UTIL - 82);
    const altura = Math.max(24, linhas.length * 14 + 9);
    if (pdf.y + altura > FIM_DA_PAGINA) {
      pdf.novaPagina();
      faixa(pdf, `${nome} (continuação)`);
    }
    pdf.texto(resposta, MARGEM + 4, pdf.y + 13, 10, resposta === 'Sim' ? CORES.sim : CORES.nao);
    linhas.forEach((linha, i) => pdf.texto(linha, MARGEM + 66, pdf.y + 13 + i * 14));
    pdf.y += altura;
    pdf.linha(pdf.y - 3);
  }
  pdf.y += 3;
  pdf.paragrafo(`Observações: ${observacoes || 'Sem observações.'}`, { cor: CORES.cinza });
  pdf.y += 12;
}

export function gerarPdfChecklist(dados) {
  const pdf = new DocumentoPdf({
    titulo: 'CHECKLIST DE ABERTURA DE LOJA',
    subtitulo: 'Guia para a liderança',
    rodape: 'Uso interno - Liderança',
    alturaCabecalho: 76,
    topoSubtitulo: 63,
  });

  pdf.paragrafo(`Loja: ${dados.loja}`, { tamanho: 11 });
  pdf.paragrafo(`Responsável pela abertura: ${dados.responsavel}`);
  pdf.paragrafo(`Data: ${dados.data}`);
  pdf.y += 8;

  const respostas = dados.secoes.flatMap((s) => s.itens.map((item) => item.resposta));
  const total = (valor) => respostas.filter((r) => r === valor).length;
  pdf.paragrafo(`Resumo: ${total('Sim')} Sim  |  ${total('Não')} Não`);
  pdf.y += 10;

  dados.secoes.forEach((s, i) => secao(pdf, s, i + 1));

  faixa(pdf, 'AVALIAÇÃO GERAL DA ABERTURA');
  pdf.paragrafo(`Nível de prontidão da loja: ${dados.nivel}`);
  pdf.paragrafo(`Pendências registradas: ${dados.pendencias || 'Não informadas.'}`);
  pdf.y += 8;
  pdf.paragrafo(`Assinatura do responsável (nome digitado): ${dados.assinatura}`);
  pdf.paragrafo(`Data: ${dados.data}`);

  return pdf.gerar();
}
