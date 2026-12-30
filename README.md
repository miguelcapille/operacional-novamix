# Operacional NovaMix

App para celular e computador (PWA) com acesso centralizado às rotinas operacionais das lojas NovaMix:

- **Checklist de abertura** das lojas (gera PDF para WhatsApp)
- **Controle de rupturas** com listas independentes de alimentos e não alimentos e busca no CISS (gera PDF para WhatsApp)
- **Gestão de validade** com alertas por proximidade de vencimento, filtro por data e PDF da listagem
- **Pedido CCN** (atalho para `https://pedidos-ccn.vercel.app`)

São duas partes, publicadas juntas na Vercel:

- **App** (front): HTML, CSS e JavaScript puros (ES Modules), sem etapa de build.
- **Busca de produtos** (back), na pasta `api/`: função serverless que consulta o CISS.

## Rodar no computador

Com a busca de produtos: copie `.env.example` para `.env`, preencha `CISS_DATABASE_URL` e rode:

```bash
npm install
npx vercel dev
```

Só as telas, sem a busca:

```bash
python -m http.server 8765
```

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia ES Modules fora de um servidor HTTP.

## Testes e verificação

```bash
npm run check   # valida a sintaxe de todos os arquivos .js
npm test        # roda os testes unitários nativos do Node 24
```

## Estrutura de pastas

```text
index.html                 Tela inicial (split-screen no padrão Pedido CCN)
checklist/index.html       Checklist de abertura
rupturas/index.html        Controle de rupturas
validade/index.html        Cadastro de validade
validade/validades.html    Listagem e filtros de validade
assets/css/                Estilos (base.css compartilhado; demais por tela)
assets/fonts/              Public Sans (.woff2) e licença OFL
assets/icons/              Ícones do PWA
js/comum/                  Módulos compartilhados (utils, datas, busca, PDF, resultado)
js/checklist/              Perguntas, tela e PDF do checklist
js/rupturas/               Lista de produtos, tela e PDF das rupturas
js/validade/               Regras, calendário, telas e PDF de validade
js/inicio.js               Instalação do app e registro do service worker
api/                       Busca de produtos no CISS (_catalogo.js e buscar-produtos.js)
tests/                     Testes unitários (node --test)
sw.js                      Funcionamento offline (PWA)
```

## Busca de produtos

O app consulta `/api/buscar-produtos?q=arroz` (com debounce de `300ms` e `AbortController`). A API mantém o catálogo em memória com revalidação em segundo plano (*stale-while-revalidate*) a cada 5 minutos e cabeçalho HTTP `Cache-Control` na Vercel.

## Tarefas comuns

- **Mudar perguntas do checklist:** edite `js/checklist/perguntas.js`. O total no contador é calculado automaticamente.
- **Publicar uma versão nova:** atualize o nome de `CACHE` em `sw.js`. Qualquer arquivo novo ou removido também precisa ser refletido em `FILES`.

## Publicação

Na Vercel: Application Preset *Other*, Root Directory `./`, sem comando de build no painel (o `vercel.json` já define o build das libs do `ibm_db` e os cabeçalhos de segurança).

Configure `CISS_DATABASE_URL` em **Settings > Environment Variables**. Depois de publicar, teste `/api/buscar-produtos?q=acucar`.

## Privacidade

- Os rascunhos do checklist, das rupturas e os registros de validade ficam apenas no `localStorage` do aparelho. Apenas o texto digitado na busca de produtos é enviado ao servidor.
- O link publicado **não tem autenticação**. Qualquer pessoa com o endereço pode acessar o app e consultar códigos, nomes, fornecedores e URLs de imagem dos produtos.
