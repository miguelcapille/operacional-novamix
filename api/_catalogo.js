// Produtos do CISS (somente leitura) com cache stale-while-revalidate em memória.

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

const VALIDADE_MS = 5 * 60 * 1000;
const LIMITE_RESULTADOS = 30;
const decoder = new TextDecoder('windows-1252');
const texto = (hex) => decoder.decode(Buffer.from(hex ?? '', 'hex'));

// Sem acentos e em maiúsculas, para "acucar" encontrar "AÇÚCAR".
export const normalizar = (valor) => String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();

function urlImagemValida(valor) {
  if (!valor) return null;
  try {
    const analisada = new URL(String(valor).trim());
    return analisada.protocol === 'https:' || analisada.protocol === 'http:' ? analisada.href : null;
  } catch {
    return null;
  }
}

let catalogoCache = null;
let carregadoEm = 0;
let carregamentoEmAndamento = null;

async function carregarCatalogo() {
  const urlBanco = process.env.CISS_DATABASE_URL;
  if (!urlBanco) {
    throw new Error('Variável de ambiente CISS_DATABASE_URL não configurada.');
  }
  const { default: ibmdb } = await import('ibm_db');
  const conexao = await ibmdb.open(urlBanco);
  try {
    const linhas = await conexao.query(SQL);
    return linhas.map((l) => {
      const codigo = String(l.CODIGO);
      const nome = `${texto(l.NOME)} ${texto(l.VARIACAO)}`.replace(/\s+/g, ' ').trim();
      const nomeNormalizado = normalizar(nome);
      return {
        codigo: l.CODIGO,
        codigoNormalizado: normalizar(codigo),
        nome,
        nomeNormalizado,
        fornecedor: texto(l.FORNECEDOR).trim() || 'Não informado',
        imagem: urlImagemValida(l.IMAGEM),
        chave: `${normalizar(codigo)} - ${nomeNormalizado}`,
      };
    });
  } finally {
    await conexao.close();
  }
}

function atualizarEmSegundoPlano() {
  if (carregamentoEmAndamento) return carregamentoEmAndamento;
  carregamentoEmAndamento = carregarCatalogo()
    .then((novo) => {
      catalogoCache = novo;
      carregadoEm = Date.now();
      return novo;
    })
    .finally(() => {
      carregamentoEmAndamento = null;
    });
  return carregamentoEmAndamento;
}

async function obterCatalogo() {
  if (!catalogoCache) {
    return atualizarEmSegundoPlano();
  }
  if (Date.now() - carregadoEm > VALIDADE_MS) {
    // Revalida sem bloquear o usuário e mantém o cache anterior se o CISS oscilar.
    atualizarEmSegundoPlano().catch((erro) => console.error('Falha ao atualizar catálogo:', erro));
  }
  return catalogoCache;
}

function pontuar(produto, busca) {
  if (produto.codigoNormalizado === busca) return 3;
  if (produto.codigoNormalizado.startsWith(busca) || produto.nomeNormalizado.startsWith(busca)) return 2;
  if (produto.chave.startsWith(busca)) return 1;
  return 0;
}

// Função pura para facilitar testes sem depender do banco.
export function filtrarProdutos(catalogo, termo) {
  const busca = normalizar(termo).slice(0, 100);
  if (busca.length < 2) return [];

  const palavras = busca.split(/\s+/);
  return catalogo
    .filter((produto) => palavras.every((palavra) => produto.chave.includes(palavra)))
    .sort((a, b) => pontuar(b, busca) - pontuar(a, busca))
    .slice(0, LIMITE_RESULTADOS)
    .map(({ codigo, nome, fornecedor, imagem }) => ({ codigo, nome, fornecedor, imagem }));
}

export async function buscarProdutos(termo) {
  const busca = normalizar(termo).slice(0, 100);
  if (busca.length < 2) return [];
  return filtrarProdutos(await obterCatalogo(), busca);
}
