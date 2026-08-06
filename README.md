# 🎬 FilmBank

FilmBank é um catálogo de filmes que roda inteiramente no navegador. Os dados são
enriquecidos automaticamente através da API do [TMDb](https://www.themoviedb.org/documentation/api)
(pôster, sinopse, diretor, avaliação, trailer, etc.) e persistidos no `localStorage`,
sem necessidade de backend ou build.

## ✨ Funcionalidades

- **Catálogo inicial**: botão "Resetar filmes" carrega uma lista pré-definida de 25
  filmes clássicos e busca os detalhes de cada um na API do TMDb.
- **Listagem e busca**: pesquise filmes pelo título.
- **Filtros**: por gênero, diretor, década ou avaliação mínima.
- **CRUD completo**: adicionar, atualizar e remover filmes do catálogo.
- **Favoritos**: marque/desmarque filmes como favoritos e veja a lista separada.
- **Estatísticas**: contagem de filmes por diretor (gráfico com Chart.js).
- **Detalhes do filme**: sinopse, avaliação, receita e trailer do YouTube.

## 🗂️ Estrutura do projeto

```
FilmBank/
├── index.html      # Estrutura da página e barra de ações
├── styles.css       # Estilos da interface
├── lib.js           # Lógica de dados: fetch na API TMDb, CRUD, filtros, favoritos
├── ui.js            # Renderização e interação com o DOM
└── assets/          # Ícones usados na interface (menu, busca, favicon)
```

## 🚀 Como executar

Como o projeto usa `import`/`export` (ES Modules), abrir o `index.html` direto
pelo `file://` pode ser bloqueado pelo navegador. Rode um servidor local simples:

```bash
# com Python
python3 -m http.server 8080

# ou com Node
npx serve .
```

Depois acesse `http://localhost:8080` no navegador.

## ⚠️ Nota sobre a chave de API

O arquivo `lib.js` contém uma chave da API do TMDb embutida diretamente no código
(`fetchMovieData`). Isso é aceitável para fins de estudo/demonstração, mas **não é
recomendado para produção**, já que a chave fica visível a qualquer pessoa que
inspecione o código-fonte no navegador. Para um projeto real, mova a chamada à API
para um backend próprio ou use variáveis de ambiente com um processo de build.

## 🛠️ Tecnologias

- HTML5, CSS3 e JavaScript puro (ES Modules)
- [Chart.js](https://www.chartjs.org/) (via CDN) para o gráfico de filmes por diretor
- [TMDb API](https://www.themoviedb.org/documentation/api) para os dados dos filmes
- `localStorage` para persistência dos dados no navegador
