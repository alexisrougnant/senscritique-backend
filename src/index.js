const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Senscritique Backend API",
    endpoints: {
      "POST /api/movies/search": 'Search for movies (body: { text: "..." })',
    },
  });
});

// Movie search endpoint - POST (accepts long text in body)
app.post("/api/movies/search", (req, res) => {
  const query = req.body.text;

  if (!query) {
    return res.status(400).json({
      error: "Missing search query",
      message:
        'Please provide a search query in the request body as { "text": "your search query" }',
    });
  }

  res.json({
    query: query,
    results: "to implement",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(
    `🚀 Senscritique Backend API is running on http://localhost:${PORT}`
  );
  console.log(
    `📽️  Search for movies at: http://localhost:${PORT}/api/movies/search`
  );
});
