// Função da Vercel: recebe a busca do celular, consulta o CISS e devolve os produtos.
//   GET /api/buscar-produtos?q=arroz
import { buscarProdutos } from './_catalogo.js';

const HEADERS_CACHE = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=240',
  'X-Content-Type-Options': 'nosniff',
};

export async function GET(request) {
  let termo = '';
  try {
    termo = new URL(request.url).searchParams.get('q') ?? '';
  } catch {
    return Response.json({ erro: 'Requisição inválida.' }, { status: 400 });
  }

  try {
    return Response.json(await buscarProdutos(termo), { headers: HEADERS_CACHE });
  } catch (erro) {
    console.error(erro); // aparece nos Logs do projeto, na Vercel
    return Response.json({ erro: 'Não foi possível buscar os produtos.' }, { status: 500 });
  }
}
