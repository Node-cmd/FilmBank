// ui.js

import { Cinema } from "./lib.js";

// ===== Estado inicial =====
// Carrega os filmes do localStorage. Se estiver vazio, o usuário precisará clicar em "Carregar Filmes".
let movies = Cinema.loadMovies();

// ===== Seletores =====
const output = document.getElementById("output");
const forms = document.getElementById("forms");
const buttons = document.getElementById("buttons");
const textOutput = document.getElementById("textOutput");

// =====================
// Helpers de UI
// =====================

// Função para criar o botão de favoritar
const criarBotaoFavorito = (movie) => {
    const favBtn = document.createElement("button");
    favBtn.classList.add('fav-btn');

    // Função interna para atualizar a aparência do botão
    const updateFavButton = () => {
        if (Cinema.favorites.isFavorite(movie.id)) {
            favBtn.textContent = "✅ Favoritado";
            favBtn.classList.remove('fav-btn-not-favorited');
            favBtn.classList.add('fav-btn-favorited');
        } else {
            favBtn.textContent = "⭐ Favoritar";
            favBtn.classList.remove('fav-btn-favorited');
            favBtn.classList.add('fav-btn-not-favorited');
        }
    };

    // Evento de clique
    favBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // Impede que o clique no botão ative o evento do wrapper
        Cinema.favorites.toggle(movie.id);
        updateFavButton();
    });

    // Estado inicial do botão
    updateFavButton();

    return favBtn;
};

// Função que cria a box interativa do filme
const criarBoxFilme = (movie) => {
    const { id, title, poster, year, director, genre, rating } = movie;

    const wrapper = document.createElement("div");
    wrapper.classList.add('movie-wrapper');

    wrapper.innerHTML = `
        <div style="position: relative; width: 100%;">
            <img src="${poster}" alt="${title}" style="width: 100%; height: 230px; object-fit: cover; border-radius: 4px;">
        </div>
        <div style="text-align: center; width: 100%; padding: 0 5px; flex-grow: 1; display: flex; flex-direction: column; justify-content: center;">
            <h3 style="font-size: 15px; margin: 8px 0 4px;">${title}</h3>
            <p style="font-size: 14px; color: #666; margin: 0;">${year}</p>
            <p style="font-size: 13px; color: #444; margin: 6px 0 0;">${director || ""}</p>
            <p style="font-size: 12px; color: #555; margin: 4px 0 0;">${genre || ""}</p>
        </div>
    `;

    // Badge da avaliação
    if (rating && rating !== "N/A") {
        const ratingBadge = document.createElement("div");
        ratingBadge.textContent = `⭐ ${rating}`;
        ratingBadge.classList.add('rating-badge');
        wrapper.appendChild(ratingBadge);
    }

    // Evento de clique para abrir detalhes
    wrapper.addEventListener('click', () => {
        renderMovieDetails(movie);
    });

    // Chama a função que cria o botão de favorito
    const favBtn = criarBotaoFavorito(movie);
    wrapper.appendChild(favBtn);

    return wrapper;
};

// FUNÇÃO DE RENDERIZAR: gera toda a listagem dos filmes, usando a CriarBoxFilme
function renderMovies(movieList, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  // Adiciona o estilo flexbox para a visualização em grade
  container.style.cssText = `display: flex; flex-wrap: wrap; justify-content: center; padding: 20px;`;

  if (!movieList || movieList.length === 0) {
    container.innerHTML = "<p>Nenhum filme para exibir. Clique em 'Carregar Filmes' para começar.</p>";
    return;
  }

  movieList.forEach(movie => container.appendChild(criarBoxFilme(movie)));
}

// gera uma redenrização detalhada do filme
function renderMovieDetails(movie) {
  output.innerHTML = ""; // Limpa a tela
  output.style.cssText = ""; // Reseta o estilo flexbox da lista

  const detailContainer = document.createElement('div');
  detailContainer.classList.add('movie-details-container');

  // --- LÓGICA DE EXIBIÇÃO ATUALIZADA ---
  // Decide se vai renderizar o trailer ou o banner
  const mediaElement = movie.trailerUrl
    ? `<div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden;">
         <iframe src="${movie.trailerUrl}" 
                 frameborder="0" 
                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                 allowfullscreen 
                 style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;">
         </iframe>
       </div>`
    : `<img src="${movie.banner}" alt="Banner de ${movie.title}" style="width: 100%; height: auto;" />`;


  detailContainer.innerHTML = `
    ${mediaElement}
    <div style="padding: 25px;">
      <h1 style="margin-top: 0;">${movie.title} (${movie.year})</h1>
      <p><strong>Diretor:</strong> ${movie.director || "Não informado"}</p>
      <p><strong>Gênero:</strong> ${movie.genre || "Não informado"}</p>
      <p><strong>Avaliação:</strong> ⭐ ${movie.rating || "N/A"}</p>
      <p><strong>Bilheteria:</strong> 💰 ${movie.revenue}</p> 
      <h3 style="margin-top: 20px;">Sinopse</h3>
      <p>${movie.overview}</p>
      <button id="backToList" style="margin-top: 20px; padding: 10px 15px; background: #333; color: white; border: none; border-radius: 4px; cursor: pointer;">
        ⬅️ Voltar para a Lista
      </button>
    </div>
  `;
  output.appendChild(detailContainer);

  document.getElementById("backToList").addEventListener("click", () => {
    renderMovies(movies, "output"); // Volta para a lista principal
  });
}


// =====================
// Ações da UI (CRUD, Filtros, etc.)
// =====================

//controla a barra de pesquisa por nome
document.getElementById("searchBtn").addEventListener("click", () => {
  const query = document.getElementById("searchInput").value.trim(); /*recebe o valor a ser filtrado (remove espaços em branco antes ou ao final)*/
  const filtered = Cinema.listMoviesByName(movies, query); /*chama a função de busca por nome e gera uma lista de filmes filtrados por ela*/
  renderMovies(filtered, "output"); /*renderiza a lista de filmes filtrado*/
  textOutput.textContent = filtered.length === 0 ? "Nenhum filme encontrado." : ""; /*caso a lista esteja vazia, retorna uma mensagem para o usuario */
});

//controla os filtros
document.getElementById("aplicarFiltro").addEventListener("click", () => {
  const tipo = document.getElementById("tipoFiltro").value; /*estabelece o tipo de filtro*/
  const valor = document.getElementById("valorFiltro").value; /*estabelece o valor a ser filtrado*/
  const filtrados = Cinema.filtroMultiplo(tipo, movies, valor); /*chama a função filtromultiplo*/
  renderMovies(filtrados, "output"); /*renderiza a lista filtrada*/
});

document.getElementById("limparFiltro").addEventListener("click", () => {
  renderMovies(movies, "output");
});

//controle do botão "ver favoritos"
function mostrarFavoritos() {
  // Carrega todos os filmes e filtra apenas os favoritos
  const movies = Cinema.loadMovies();
  const favoritos = movies.filter(m => m.favorite === true);

  //exibe a lista filtrada na tela
  const output = document.getElementById("output");
  renderMovies(favoritos, "output");

  //caso a lista esteja vazia, retorna uma mensagem para o usuario 
  if (favoritos.length === 0) {
    output.innerHTML = "<p>Você ainda não favoritou nenhum filme.</p>";
  }
}

function showDirectorChart() {
  output.innerHTML = `<canvas id="directorChart" width="600" height="400"></canvas>`;

  const counts = Cinema.countMoviesByDirector(movies);
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  const labels = sorted.map(([d]) => d);
  const data = sorted.map(([_, qtd]) => qtd);
  const colors = labels.map(() => `hsl(${Math.random() * 360}, 70%, 60%)`);

  new Chart(document.getElementById("directorChart"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors
      }]
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (ctx) {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const value = ctx.parsed;
              const pct = ((value / total) * 100).toFixed(1);
              return `${value} (${pct}%)`;
            }
          }
        }
      },
      responsive: false,
      maintainAspectRatio: false,
    }
  });
}

//controle do botão "estou com sorte"
const handleImFeelingLucky = () => {
  // Garante que a lista de filmes não está vazia
  if (!movies || movies.length === 0) {
    textOutput.textContent = "🎬 Por favor, carregue os filmes primeiro!";
    return;
  }

  //Gera um número aleatório entre 0 e o último índice da lista
  const randomIndex = Math.floor(Math.random() * movies.length);

  //Seleciona o filme nesse índice aleatório
  const randomMovie = movies[randomIndex];

  //Renderiza a página de detalhes para o filme sorteado
  renderMovieDetails(randomMovie);

  //Limpa mensagens de texto e formulários
  textOutput.textContent = `🍀 Exibindo: ${randomMovie.title}`;
  forms.innerHTML = "";
};


// Carrega e inicializa o catálogo de filmes a partir da API.
const handleInit = async () => {
  textOutput.textContent = "";
  forms.innerHTML = "";
  output.innerHTML = "<p>🔄 Carregando e atualizando catálogo da API...</p>";
  movies = await Cinema.initializeMovies(); 
  textOutput.textContent = "✅ Catálogo carregado e atualizado com sucesso!";
  renderMovies(movies, "output");
};


//Limpa a tela e exibe a lista de filmes atual.
const handleList = () => {
  textOutput.textContent = "";
  forms.innerHTML = "";
  renderMovies(movies, "output");
};

//Exibe o formulário para adicionar um novo filme e processa o envio.
const handleAdd = () => {
  forms.innerHTML = `<h3>Adicionar Novo Filme</h3><form id="addForm"><input type="text" id="addTitle" placeholder="Nome do Filme" required /><input type="number" id="addYear" placeholder="Ano de Lançamento" required /><button type="submit">Buscar e Adicionar</button></form>`;

  document.getElementById("addForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("addTitle").value; /*recebe o valor do titulo do filme*/
    const year = Number(document.getElementById("addYear").value); /*recebe o ano do filme*/

    if (!title || !year) { /*garente que o nome e o ano do filme sejam inseridos*/
      textOutput.textContent = "❌ Por favor, preencha o nome e o ano do filme.";
      return;
    } 

    textOutput.textContent = `🔄 Buscando dados para "${title}"...`;
    forms.innerHTML = "";

    try {
      const baseMovie = { id: Date.now(), title, year }; /*gera um object filme com um id "aleatorio" (usa o horario) e o nome e ano inseridos*/
      const newMovie = await Cinema.fetchMovieData(baseMovie); /*chama a API para preencher os dados do filme (diretor, capa...)*/

      if (!newMovie.poster || newMovie.poster.includes("Não+encontrado")) {
        textOutput.textContent = `⚠️ Não foi possível encontrar os dados para "${title}" (${year}). Verifique o nome e o ano.`;
        handleAdd(); // Mostra o formulário novamente em caso de erro
        return;
      }

      //salva o filme no localStorage
      movies = Cinema.addMovie(movies, newMovie);
      Cinema.saveMovies(movies);

      //Renderiza a nova lista de filmes
      renderMovies(movies, "output");
      textOutput.textContent = `✅ "${newMovie.title}" foi adicionado ao catálogo!`;

    } catch (error) {
      textOutput.textContent = "❌ Ocorreu um erro ao buscar os dados do filme.";
      console.error("Erro ao adicionar filme:", error);
    }
  });
};


//Inicia o fluxo de atualização de um filme, com um formulário de busca seguido por um de edição
const handleUpdate = () => {
  //Mostra o formulário para encontrar o filme
  forms.innerHTML = `<h3>Atualizar Filme</h3><form id="findMovieForm"><input type="text" id="findTitle" placeholder="Digite o nome do filme para editar" required /><button type="submit">Encontrar Filme</button></form>`;

  //Adiciona o listener para a busca
  document.getElementById("findMovieForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const titleToFind = document.getElementById("findTitle").value;
    const movieToUpdate = movies.find(m => m.title.toLowerCase() === titleToFind.toLowerCase());

    if (!movieToUpdate) {
      textOutput.textContent = `❌ Filme "${titleToFind}" não encontrado no catálogo.`;
      return;
    }

    //Se encontrou, mostra o formulário de edição
    showUpdateForm(movieToUpdate);
  });
};


//Exibe o formulário de edição para um filme específico.
const showUpdateForm = (movie) => {
  //mostra os dados atuais do filme, permitindo a edição do usuario
  forms.innerHTML = `
    <h3>Editando: ${movie.title}</h3>
    <form id="updateForm">
      <label>Título</label><input type="text" id="updateTitle" value="${movie.title}" required />
      <label>Ano</label><input type="number" id="updateYear" value="${movie.year}" required />
      <label>Diretor</label><input type="text" id="updateDirector" value="${movie.director || ''}" />
      <label>Gênero</label><input type="text" id="updateGenre" value="${movie.genre || ''}" />
      <label>Avaliação</label><input type="text" id="updateRating" value="${movie.rating || 'N/A'}" />
      <button type="submit">Salvar Alterações</button>
    </form>
  `;

  document.getElementById("updateForm").addEventListener("submit", (ev) => {
    ev.preventDefault();
    //salva as mudanças geradas
    const updates = {
      title: document.getElementById("updateTitle").value,
      year: Number(document.getElementById("updateYear").value),
      director: document.getElementById("updateDirector").value,
      genre: document.getElementById("updateGenre").value,
      rating: document.getElementById("updateRating").value,
    };

    movies = Cinema.updateMovie(movies, movie.id, updates);
    Cinema.saveMovies(movies);

    //renderiza a nova list de filmes
    renderMovies(movies, "output");
    forms.innerHTML = "";
    textOutput.textContent = `✅ Filme "${updates.title}" foi atualizado com sucesso!`;
  });
};


//Exibe o formulário para remover um filme e processa o envio.
const handleDelete = () => {
  forms.innerHTML = `<h3>Remover Filme</h3><form id="deleteForm"><input type="text" id="deleteTitle" placeholder="Nome do Filme a ser removido" required /><button type="submit">Remover</button></form>`;

  document.getElementById("deleteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const titleToDelete = document.getElementById("deleteTitle").value;
    const movieToDelete = movies.find(m => m.title.toLowerCase() === titleToDelete.toLowerCase());

    if (movieToDelete) {
      movies = Cinema.deleteMovie(movies, movieToDelete.id);
      Cinema.saveMovies(movies);
      renderMovies(movies, "output");
      textOutput.textContent = `🗑 Filme "${movieToDelete.title}" removido.`;
      forms.innerHTML = "";
    } else {
      textOutput.textContent = `❌ Filme "${titleToDelete}" não encontrado.`;
    }
  });
};


//Limpa todo o catálogo de filmes.
const handleClear = () => {
  Cinema.clearMovies();
  movies = [];
  textOutput.textContent = "🗑 Catálogo esvaziado.";
  forms.innerHTML = "";
  renderMovies(movies, "output");
};


//Limpa a tela de exibição para sair.
const handleExit = () => {
  textOutput.textContent = "🍿 Até logo!";
  forms.innerHTML = "";
  output.innerHTML = "";
};

//===================
//controle de interface do filtro 
//(contorla a mudança para o estilo de lista na opçao "filtrar por decada")

// Seleciona os elementos do filtro
const tipoFiltroSelect = document.getElementById("tipoFiltro");
const filtroValorContainer = document.getElementById("filtroValorContainer");

// HTML para o input de texto padrão
const inputTextoHTML = '<input id="valorFiltro" type="text" placeholder="Digite o valor" />';

// HTML para o select de décadas
const criarSelectDecadaHTML = () => {
  let options = '<select id="valorFiltro">';
  for (let ano = 1950; ano <= 2020; ano += 10) {
    options += `<option value="${ano}">${ano}s</option>`;
  }
  options += '</select>';
  return options;
};

// Adiciona um listener para o evento 'change' no seletor de tipo de filtro
tipoFiltroSelect.addEventListener("change", (e) => {
  const tipoSelecionado = e.target.value;

  if (tipoSelecionado === "decada") {
    // Se for "década", insere o HTML do select de décadas no container
    filtroValorContainer.innerHTML = criarSelectDecadaHTML();
  } else {
    // Para qualquer outra opção, insere o HTML do input de texto padrão
    filtroValorContainer.innerHTML = inputTextoHTML;
  }
});
//======================


// ==========================================================
// Objeto de Ações 
// ==========================================================

const actions = {
  init: handleInit,
  list: handleList,
  add: handleAdd,
  update: handleUpdate,
  delete: handleDelete,
  clear: handleClear,
  btnFavoritos: mostrarFavoritos,
  countByDirector: showDirectorChart,
  exit: handleExit,
  imFeelingLucky: handleImFeelingLucky,
};

// Event listener dos botões da barra lateral
buttons.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const action = e.target.dataset.action;
    if (actions[action]) actions[action]();
  }
});

// Funcionalidade da barra lateral
const barra = document.getElementById("barraLateral");
const hoverArea = document.getElementById("hoverArea");
hoverArea.addEventListener("mouseenter", () => barra.classList.add("open"));
barra.addEventListener("mouseleave", () => barra.classList.remove("open"));
document.addEventListener("click", (e) => {
  if (!barra.contains(e.target) && !hoverArea.contains(e.target)) {
    barra.classList.remove("open");
  }
});

//iniciação automatica do catalogo
handleInit()