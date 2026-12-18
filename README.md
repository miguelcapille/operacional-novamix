# Operacional NovaMix

App para celular (PWA) com dois formulários que geram PDF para enviar pelo WhatsApp:

- **Checklist de abertura** das lojas
- **Controle de rupturas**, com busca de produtos por nome ou código

São duas partes, publicadas juntas na Vercel:

- **App** (front): HTML, CSS e JavaScript puros, sem etapa de build.
- **Busca de produtos** (back), na pasta `api/`: uma função que consulta o CISS.

## Rodar no computador

Com a busca de produtos: copie `.env.example` para `.env`, preencha a conexão do CISS e rode, na pasta do projeto (na primeira vez, a Vercel pede login):

```
npm install
npx vercel dev
```

Só as telas, sem a busca:

```
python -m http.server 8765
```

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia módulos JavaScript fora de um servidor.

## Pastas

```
index.html               Tela inicial
checklist/index.html     Página do checklist
rupturas/index.html      Página das rupturas
assets/css/              Estilos (base.css vale para todas; os outros, por página)
assets/img, assets/icons Logo e ícones do app
js/comum/                Código usado pelas duas páginas (PDF, compartilhar, utilidades)
js/checklist/            Perguntas, tela e PDF do checklist
js/rupturas/             Busca, lista de produtos, tela e PDF das rupturas
js/inicio.js             Instalação do app
sw.js                    Funcionamento sem internet
api/                     Busca de produtos (buscar-produtos.js recebe, _catalogo.js consulta o CISS)
```

## Busca de produtos

O app chama `/api/buscar-produtos?q=arroz`, e a função consulta o CISS. Um produto novo aparece na busca em até 5 minutos.

`dados/produtos.js`, `ferramentas/` e `Atualizar produtos.bat` eram da lista fixa antiga e não são mais usados pelo app.

## Tarefas comuns

**Mudar as perguntas do checklist:** edite `js/checklist/perguntas.js`. Se a quantidade mudar, ajuste o texto "0 de 25 itens respondidos" em `checklist/index.html`.

**Publicar uma versão nova:** mude o nome do `CACHE` em `sw.js`. Arquivo novo também precisa entrar na lista `FILES`.

## Publicação

Na Vercel: Application Preset *Other*, Root Directory `./`, sem comando de build no painel. O `vercel.json` já define um, que copia para a pasta `lib` as bibliotecas que a Vercel não traz (sem elas a busca dá erro 500).

Em Settings > Environment Variables, crie `CISS_DATABASE_URL` com a conexão do CISS. Depois de publicar, teste `/api/buscar-produtos?q=acucar` no endereço do site. Se der erro, o motivo aparece em Logs, no painel da Vercel.

No iPhone, use Compartilhar > Adicionar à Tela de Início. No Android, use o Chrome.

## Privacidade

- O que é preenchido fica no aparelho: os rascunhos do checklist e das rupturas são mantidos no armazenamento local do navegador. Só o texto digitado na busca de produtos vai para o servidor.
- O link publicado **não tem senha**. Qualquer pessoa com o endereço abre o app e vê os códigos e nomes dos produtos.
