const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock movie database for demonstration
const moviesDatabase = [
  { id: 1, title: 'The Shawshank Redemption', year: 1994, director: 'Frank Darabont', rating: 9.3 },
  { id: 2, title: 'The Godfather', year: 1972, director: 'Francis Ford Coppola', rating: 9.2 },
  { id: 3, title: 'The Dark Knight', year: 2008, director: 'Christopher Nolan', rating: 9.0 },
  { id: 4, title: 'Pulp Fiction', year: 1994, director: 'Quentin Tarantino', rating: 8.9 },
  { id: 5, title: 'Forrest Gump', year: 1994, director: 'Robert Zemeckis', rating: 8.8 },
  { id: 6, title: 'Inception', year: 2010, director: 'Christopher Nolan', rating: 8.8 },
  { id: 7, title: 'The Matrix', year: 1999, director: 'Lana Wachowski, Lilly Wachowski', rating: 8.7 },
  { id: 8, title: 'Interstellar', year: 2014, director: 'Christopher Nolan', rating: 8.6 },
  { id: 9, title: 'The Silence of the Lambs', year: 1991, director: 'Jonathan Demme', rating: 8.6 },
  { id: 10, title: 'Parasite', year: 2019, director: 'Bong Joon-ho', rating: 8.5 }
];

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Senscritique Backend API',
    endpoints: {
      '/api/movies/search': 'Search for movies by title (GET - query param: q)'
    }
  });
});

// Movie search endpoint
app.get('/api/movies/search', (req, res) => {
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({
      error: 'Missing search query',
      message: 'Please provide a search query using the "q" parameter'
    });
  }

  // Search movies by title (case-insensitive)
  const results = moviesDatabase.filter(movie =>
    movie.title.toLowerCase().includes(query.toLowerCase())
  );

  res.json({
    query: query,
    count: results.length,
    results: results
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Senscritique Backend API is running on http://localhost:${PORT}`);
  console.log(`📽️  Search for movies at: http://localhost:${PORT}/api/movies/search?q=<movie_title>`);
});

