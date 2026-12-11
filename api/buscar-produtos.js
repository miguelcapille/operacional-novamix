// Função da Vercel: recebe a busca do celular, consulta o CISS e devolve os produtos.
//   GET /api/buscar-produtos?q=arroz
import { buscarProdutos } from './_catalogo.js';

export async function GET(request) {
  const termo = new URL(request.url).searchParams.get('q') ?? '';
  try {
    return Response.json(await buscarProdutos(termo));
  } catch (erro) {
    console.error(erro); // aparece nos Logs do projeto, na Vercel
    return Response.json({ erro: 'Não foi possível buscar os produtos.' }, { status: 500 });
  }
}
