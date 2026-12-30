// Gerador de PDF simples (PDF 1.4, fonte Helvetica, texto WinAnsi), sem bibliotecas.
// As posições verticais são medidas a partir do topo da página.
import { LOGO_PDF } from './logo-pdf.js';

export const LARGURA = 595;
export const MARGEM = 40;
export const LARGURA_UTIL = LARGURA - 2 * MARGEM;
export const FIM_DA_PAGINA = 790;
const ALTURA = 842;
const encoder = new TextEncoder();
const tamanhoEmBytes = (texto) => encoder.encode(texto).byteLength;

export const CORES = {
  verde: '0.00000 0.49020 0.50196',
  laranja: '0.94902 0.54510 0.00000',
  tinta: '0.09412 0.20000 0.22745',
  cinza: '0.34510 0.43922 0.47843',
  claro: '0.91373 0.95294 0.95294',
  sim: '0.08627 0.40392 0.26667',
  nao: '0.71373 0.25882 0.21569',
  listra: '0.96078 0.97647 0.97647',
  linha: '0.84314 0.87451 0.88627',
};

// Caracteres cujo código no WinAnsi é diferente do Unicode.
const WINANSI = {
  '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137,
  'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149,
  '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159,
};

function paraHex(texto) {
  return Array.from(String(texto ?? '').normalize('NFC'))
    .map((letra) => {
      const codigo = letra.codePointAt(0);
      const winansi = WINANSI[letra] ?? (codigo >= 32 && codigo <= 255 ? codigo : '?'.charCodeAt(0));
      return winansi.toString(16).padStart(2, '0');
    })
    .join('');
}

export class DocumentoPdf {
  #paginas = [];
  #comandos;
  #medidor = document.createElement('canvas').getContext('2d');

  // Posição atual na página.
  y = 0;

  constructor({ titulo, subtitulo, rodape, alturaCabecalho, topoSubtitulo }) {
    this.cabecalho = { titulo, subtitulo, alturaCabecalho, topoSubtitulo };
    this.rodape = rodape;
    this.novaPagina();
  }

  novaPagina() {
    const { titulo, subtitulo, alturaCabecalho, topoSubtitulo } = this.cabecalho;
    this.#comandos = [];
    this.#paginas.push(this.#comandos);
    this.retangulo(0, 0, LARGURA, alturaCabecalho, '1 1 1');
    this.retangulo(0, alturaCabecalho, LARGURA, 4, CORES.laranja);
    const baseDaLogo = (ALTURA - alturaCabecalho / 2 - 47.78 / 2).toFixed(2);
    this.#comandos.push(`q 85 0 0 47.78 470 ${baseDaLogo} cm /Logo Do Q`);
    this.texto('NOVAMIX  |  OPERACIONAL', MARGEM, 23, 11);
    this.texto(titulo, MARGEM, 47, 14);
    this.texto(subtitulo, MARGEM, topoSubtitulo, 11);
    this.y = alturaCabecalho + 20;
  }

  texto(texto, x, topo, tamanho = 10, cor = CORES.tinta) {
    this.#comandos.push(`BT /F1 ${tamanho} Tf ${cor} rg 1 0 0 1 ${x} ${ALTURA - topo} Tm <${paraHex(texto)}> Tj ET`);
  }

  retangulo(x, topo, largura, altura, cor) {
    this.#comandos.push(`${cor} rg ${x} ${ALTURA - topo - altura} ${largura} ${altura} re f`);
  }

  linha(topo) {
    this.#comandos.push(`${CORES.linha} RG 0.5 w ${MARGEM} ${ALTURA - topo} m ${LARGURA - MARGEM} ${ALTURA - topo} l S`);
  }

  // Divide o texto em linhas que cabem na largura. Palavras grandes demais são cortadas.
  quebrar(texto, larguraMaxima, tamanho = 10) {
    this.#medidor.font = `${tamanho}px Arial`;
    const cabe = (trecho) => this.#medidor.measureText(trecho).width <= larguraMaxima - 5;
    const linhas = [];
    for (const paragrafo of String(texto ?? '').split(/\r?\n/)) {
      let linha = '';
      for (const palavra of paragrafo.split(/\s+/).filter(Boolean)) {
        const comPalavra = linha ? `${linha} ${palavra}` : palavra;
        if (cabe(comPalavra)) {
          linha = comPalavra;
          continue;
        }
        if (linha) linhas.push(linha);
        linha = '';
        for (const letra of palavra) {
          if (linha && !cabe(linha + letra)) {
            linhas.push(linha);
            linha = '';
          }
          linha += letra;
        }
      }
      linhas.push(linha);
    }
    return linhas;
  }

  // Escreve um texto na largura toda, abrindo nova página se precisar.
  paragrafo(texto, { tamanho = 10, cor = CORES.tinta, espaco = 5 } = {}) {
    for (const linha of this.quebrar(texto, LARGURA_UTIL, tamanho)) {
      if (this.y + tamanho + espaco > FIM_DA_PAGINA) this.novaPagina();
      this.texto(linha, MARGEM, this.y + tamanho, tamanho, cor);
      this.y += tamanho + espaco;
    }
  }

  #escreverRodapes() {
    this.#paginas.forEach((comandos, i) => {
      this.#comandos = comandos;
      this.linha(807);
      this.texto(this.rodape, MARGEM, 823, 9, CORES.cinza);
      this.texto(`Página ${i + 1} de ${this.#paginas.length}`, LARGURA - MARGEM - 76, 823, 9, CORES.cinza);
    });
  }

  // Finaliza o documento e devolve o Blob. Chamar uma única vez.
  gerar() {
    this.#escreverRodapes();

    const fonte = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    // Objetos do PDF: o índice é o número do objeto (0 não é usado, 2 é preenchido no fim).
    const objetos = ['', '<< /Type /Catalog /Pages 2 0 R >>', '', fonte];
    objetos.push(`<< /Type /XObject /Subtype /Image /Width 185 /Height 104 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length ${tamanhoEmBytes(LOGO_PDF) + 1} >>\nstream\n${LOGO_PDF}\nendstream`);

    const paginas = [];
    for (const comandos of this.#paginas) {
      const numero = objetos.length;
      paginas.push(`${numero} 0 R`);
      objetos.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LARGURA} ${ALTURA}] /Resources << /Font << /F1 3 0 R >> /XObject << /Logo 4 0 R >> >> /Contents ${numero + 1} 0 R >>`);
      const conteudo = `${comandos.join('\n')}\n`;
      objetos.push(`<< /Length ${tamanhoEmBytes(conteudo)} >>\nstream\n${conteudo}endstream`);
    }
    objetos[2] = `<< /Type /Pages /Count ${paginas.length} /Kids [${paginas.join(' ')}] >>`;

    const partes = ['%PDF-1.4\n'];
    let deslocamento = tamanhoEmBytes(partes[0]);
    const posicoes = [];
    for (let i = 1; i < objetos.length; i++) {
      posicoes.push(deslocamento);
      const bloco = `${i} 0 obj\n${objetos[i]}\nendobj\n`;
      partes.push(bloco);
      deslocamento += tamanhoEmBytes(bloco);
    }
    const inicioDoIndice = deslocamento;
    const indice = posicoes.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('');
    partes.push(`xref\n0 ${objetos.length}\n0000000000 65535 f \n${indice}`);
    partes.push(`trailer\n<< /Size ${objetos.length} /Root 1 0 R >>\nstartxref\n${inicioDoIndice}\n%%EOF\n`);
    return new Blob(partes, { type: 'application/pdf' });
  }
}
