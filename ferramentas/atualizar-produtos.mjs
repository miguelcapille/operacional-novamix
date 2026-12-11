// Copia os produtos ativos do CISS para dados/produtos.js (apenas leitura no banco).
// Rodar na pasta do projeto, em um computador com acesso ao CISS:
//   node --env-file=../televendas-novamix/server/.env ferramentas/atualizar-produtos.mjs
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

// A conexão e o driver do banco são os mesmos do televendas-novamix.
const require = createRequire(new URL('../../televendas-novamix/server/package.json', import.meta.url))
const ibmdb = require('ibm_db')

// O CISS grava os textos em Windows-1252 e o driver lê como UTF-8 (quebra os acentos),
// por isso eles vêm em hexadecimal e são convertidos aqui.
const decoder = new TextDecoder('windows-1252')
const texto = (hex) => decoder.decode(Buffer.from(hex ?? '', 'hex'))

const sql = `
    SELECT PG.IDSUBPRODUTO AS CODIGO, HEX(P.DESCRCOMPRODUTO) AS NOME, HEX(PG.SUBDESCRICAO) AS VARIACAO
    FROM DBA.PRODUTO_GRADE PG
    INNER JOIN DBA.PRODUTO P ON P.IDPRODUTO = PG.IDPRODUTO
    WHERE PG.FLAGINATIVO = 'F'
    ORDER BY P.DESCRCOMPRODUTO, PG.SUBDESCRICAO`

const conn = await ibmdb.open(process.env.CISS_DATABASE_URL)
let linhas
try {
    linhas = await conn.query(sql)
} finally {
    await conn.close()
}

const produtos = linhas.map((l) => JSON.stringify([l.CODIGO, `${texto(l.NOME)} ${texto(l.VARIACAO)}`.replace(/\s+/g, ' ').trim()]))
writeFileSync(new URL('../dados/produtos.js', import.meta.url), `export const PRODUTOS=[\n${produtos.join(',\n')}\n];\n`)
console.log(`${produtos.length} produtos copiados.`)
