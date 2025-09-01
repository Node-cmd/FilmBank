// lib.js

const STORAGE_KEY = "cinema::movies";

// ========================
// Função que busca dados na API do TMDb
// ========================
async function fetchMovieData(movie) {
  const apiKey = "762bacda0b8f0e6057a03efcfce9ebb4";
  try {
    // Faz a busca pelo título
    const searchRes = await fetch(
      `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&language=pt-BR&query=${encodeURIComponent(movie.title)}`
    );
    const searchData = await searchRes.json();
    
    // Caso nenhum resultado seja encontrado, devolve placeholder
    if (!searchData.results || searchData.results.length === 0) {
      return { ...movie, poster: "https://via.placeholder.com/180x230?text=Não+encontrado" };
    }
    // Busca o filme pelo ano, ou pega o primeiro resultado
    let found = searchData.results.find(result => new Date(result.release_date).getFullYear() === movie.year) || searchData.results[0];

    // Busca detalhes adicionais (diretor, trailer, etc.)
    const detailsRes = await fetch(
      `https://api.themoviedb.org/3/movie/${found.id}?api_key=${apiKey}&language=pt-BR&append_to_response=credits,videos`
    );
    const details = await detailsRes.json();
    const director = details.credits?.crew.find(person => person.job === 'Director');

    // Lógica para encontrar o trailer oficial no YouTube
    const trailer = details.videos?.results.find(video => video.site === "YouTube" && video.type === "Trailer");
    
    return {
      ...movie,
      poster: found.poster_path ? `https://image.tmdb.org/t/p/w500${found.poster_path}` : "https://via.placeholder.com/180x230?text=Sem+Imagem",
      banner: details.backdrop_path ? `https://image.tmdb.org/t/p/w1280${details.backdrop_path}` : "",
      overview: details.overview || "Sinopse não disponível.",
      rating: details.vote_average ? details.vote_average.toFixed(1) : "N/A",
      genre: details.genres?.map(g => g.name).join(', ') || movie.genre,
      director: director?.name || movie.director,
      revenue: details.revenue ? `US$ ${(details.revenue / 1_000_000).toFixed(1)} Milhões` : "Não informado",
      trailerUrl: trailer ? `https://www.youtube.com/embed/${trailer.key}` : null,
    };
  } catch (err) {
    console.error("Erro ao buscar filme:", movie.title, err);
    return { ...movie, poster: "https://via.placeholder.com/180x230?text=Erro" };
  }
}

// ========================
// Funções de Favoritos
// ========================

// Verificar se um filme está marcado como favorito
const isFavorite = (movieId) => {
  const movies = loadMovies();
  const movie = movies.find(f => f.id === movieId);
  return movie ? movie.favorite === true : false;
};

// Alternar favorito de um filme
const toggleFavorite = (movieId) => {
  let movies = loadMovies();

  movies = movies.map(f => {
    if (f.id === movieId) {
      return { ...f, favorite: !f.favorite };
    }
    return f;
  });

  saveMovies(movies);
  return isFavorite(movieId);
};


// ========================
// Persistência
// ========================
const loadMovies = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveMovies = movies =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));

const clearMovies = () => {
  localStorage.removeItem(STORAGE_KEY);
  console.log("Catálogo de filmes limpo.");
};

//Função de inicialização, passa a lista de filmes iniciais pela API e salva os dados no LocalStorage
const initializeMovies = async () => {
  console.log("Inicializando e buscando dados da API...");
  const baseMovies = [
  { id: 1, title: "O Poderoso Chefão", year: 1972 },
  { id: 2, title: "Um Sonho de Liberdade", year: 1994 },
  { id: 3, title: "Batman: O Cavaleiro das Trevas", year: 2008 },
  { id: 4, title: "A Lista de Schindler", year: 1993 },
  { id: 5, title: "Pulp Fiction: Tempo de Violência", year: 1994 },
  { id: 6, title: "O Senhor dos Anéis: O Retorno do Rei", year: 2003 },
  { id: 7, title: "Forrest Gump: O Contador de Histórias", year: 1994 },
  { id: 8, title: "A Origem", year: 2010 },
  { id: 9, title: "Clube da Luta", year: 1999 },
  { id: 10, title: "Matrix", year: 1999 },
  { id: 11, title: "Os Bons Companheiros", year: 1990 },
  { id: 12, title: "O Silêncio dos Inocentes", year: 1991 },
  { id: 13, title: "Star Wars: O Império Contra-Ataca", year: 1980 },
  { id: 14, title: "Parasita", year: 2019 },
  { id: 15, title: "Interestelar", year: 2014 },
  { id: 16, title: "A Viagem de Chihiro", year: 2001 },
  { id: 17, title: "Psicose", year: 1960 },
  { id: 18, title: "O Resgate do Soldado Ryan", year: 1998 },
  { id: 19, title: "Cidade de Deus", year: 2002 },
  { id: 20, title: "O Iluminado", year: 1980 },
  { id: 21, title: "De Volta para o Futuro", year: 1985 },
  { id: 22, title: "Gladiador", year: 2000 },
  { id: 23, title: "Coringa", year: 2019 },
  { id: 24, title: "Whiplash: Em Busca da Perfeição", year: 2014 },
  { id: 25, title: "Blade Runner 2049", year: 2017 }
]
  
  const enrichedMovies = await Promise.all(baseMovies.map(fetchMovieData));
  
  saveMovies(enrichedMovies);
  console.log("Catálogo de filmes enriquecido e salvo no localStorage.");
  return enrichedMovies;
};


// ========================
// CRUD e Filtros 
// ========================
const addMovie    = (movies, newMovie)     => [...movies, newMovie];
const updateMovie = (movies, id, updates)  => movies.map(m => m.id === id ? { ...m, ...updates } : m);
const deleteMovie = (movies, id)           => movies.filter(m => m.id !== id);

const listMoviesByName = (movies, name) =>
  movies.filter(m => m.title.toLowerCase().includes(name.toLowerCase()));

const countMoviesByDirector = (movies) =>
  movies.reduce((acc, m) => {
    acc[m.director] = (acc[m.director] || 0) + 1;
    return acc;
  }, {});

const filtroMultiplo = (filtro, movies, key) => {
    switch (filtro) {
        case "genero":
          return movies.filter(m => m.genre?.toLowerCase().includes(key.toLowerCase()));

        case "diretor":
          return movies.filter(m => m.director?.toLowerCase().includes(key.toLowerCase()));

        case "decada":     
            const dec = parseInt(key, 10);
            return movies.filter(m => m.year >= dec && m.year < dec + 10);

        case "avaliacao":  
            const nota = parseFloat(key); 
            return movies.filter(m => {
                const movieRating = parseFloat(m.rating);
                return !isNaN(movieRating) && movieRating >= nota;});
                
        default: return movies;
    }
};

// ========================
// Exporta
// ========================
export const Cinema = {
  favorites: {
    isFavorite: isFavorite,
    toggle: toggleFavorite
  },
  loadMovies, saveMovies, clearMovies, initializeMovies,
  addMovie, updateMovie, deleteMovie,
  listMoviesByName, countMoviesByDirector,
  filtroMultiplo,fetchMovieData
};