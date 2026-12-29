// Produtos do CISS (somente leitura).
import ibmdb from 'ibm_db';

// O CISS grava os textos em Windows-1252 e o driver lê como UTF-8 (quebra os acentos),
// por isso eles vêm em hexadecimal e são convertidos aqui.
const SQL = `
  SELECT PG.IDSUBPRODUTO AS CODIGO, HEX(P.DESCRCOMPRODUTO) AS NOME, HEX(PG.SUBDESCRICAO) AS VARIACAO,
         HEX(MAX(CF.NOME)) AS FORNECEDOR,
         I.DSCODIMAGEM AS IMAGEM
  FROM DBA.PRODUTO_GRADE PG
  INNER JOIN DBA.PRODUTO P ON P.IDPRODUTO = PG.IDPRODUTO
  LEFT JOIN DBA.PRODUTO_FORNECEDOR PF ON PF.IDPRODUTO = PG.IDPRODUTO
  LEFT JOIN DBA.CLIENTE_FORNECEDOR CF ON CF.IDCLIFOR = PF.IDCLIFOR
  LEFT JOIN ECOMMERCE.PRODUTO_IMAGEM_ECOMMERCE I
    ON I.IDSUBPRODUTO = PG.IDSUBPRODUTO
   AND I.FLAGIMAGEMPADRAO = 1
   AND I.DSCODIMAGEM LIKE 'http%'
  WHERE PG.FLAGINATIVO = 'F'
  GROUP BY PG.IDSUBPRODUTO, P.DESCRCOMPRODUTO, PG.SUBDESCRICAO, I.DSCODIMAGEM
  ORDER BY P.DESCRCOMPRODUTO, PG.SUBDESCRICAO`;

const decoder = new TextDecoder('windows-1252');
const texto = (hex) => decoder.decode(Buffer.from(hex ?? '', 'hex'));

// Sem acentos e em maiúsculas, para "acucar" encontrar "AÇUCAR".
const normalizar = (valor) => valor.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();

// A lista fica na memória por 5 minutos, para o CISS não ser consultado a cada busca.
const VALIDADE_MS = 5 * 60 * 1000;
let catalogo;
let carregadoEm = 0;

async function carregarCatalogo() {
  const conexao = await ibmdb.open(process.env.CISS_DATABASE_URL);
  try {
    const linhas = await conexao.query(SQL);
    return linhas.map((l) => {
      const nome = `${texto(l.NOME)} ${texto(l.VARIACAO)}`.replace(/\s+/g, ' ').trim();
      return {
        codigo: l.CODIGO,
        nome,
        fornecedor: texto(l.FORNECEDOR).trim() || 'Não informado',
        imagem: l.IMAGEM ? String(l.IMAGEM).trim() : null,
        chave: normalizar(`${l.CODIGO} - ${nome}`),
      };
    });
  } finally {
    await conexao.close();
  }
}

function obterCatalogo() {
  if (!catalogo || Date.now() - carregadoEm > VALIDADE_MS) {
    carregadoEm = Date.now();
    catalogo = carregarCatalogo().catch((erro) => {
      catalogo = undefined; // tenta de novo na próxima busca
      throw erro;
    });
  }
  return catalogo;
}

// Todas as palavras digitadas precisam aparecer, em qualquer ordem.
// Quem começa com o que foi digitado (o código exato, por exemplo) vem primeiro.
export async function buscarProdutos(termo) {
  const busca = normalizar(termo).slice(0, 100);
  if (busca.length < 2) return [];

  const palavras = busca.split(/\s+/);
  return (await obterCatalogo())
    .filter((p) => palavras.every((palavra) => p.chave.includes(palavra)))
    .sort((a, b) => b.chave.startsWith(busca) - a.chave.startsWith(busca))
    .slice(0, 30)
    .map(({ codigo, nome, fornecedor, imagem }) => ({ codigo, nome, fornecedor, imagem }));
}
