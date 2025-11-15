require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { getOpenAIService } = require("./services/openaiService");
const { getRatingsService } = require("./services/ratingsService");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI service
let openAIService;
try {
  openAIService = getOpenAIService();
  console.log("✅ OpenAI service initialized successfully");
} catch (error) {
  console.error("❌ Failed to initialize OpenAI service:", error.message);
  console.error("   Please set OPENAI_API_KEY in your .env file");
}

// Initialize Ratings service
let ratingsService;
try {
  ratingsService = getRatingsService();
  console.log("✅ Ratings service initialized successfully");
} catch (error) {
  console.error("❌ Failed to initialize Ratings service:", error.message);
}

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
app.post("/api/movies/search", async (req, res) => {
  const query = req.body.text;

  if (!query) {
    return res.status(400).json({
      error: "Missing search query",
      message:
        'Please provide a search query in the request body as { "text": "your search query" }',
    });
  }

  // Check if OpenAI service is available
  if (!openAIService) {
    return res.status(503).json({
      error: "Service unavailable",
      message:
        "OpenAI service is not configured. Please set OPENAI_API_KEY in your .env file.",
    });
  }

  try {
    console.log(`🔍 Identifying movie from query: "${query}"`);

    // Use OpenAI to identify the movie
    const movieData = await openAIService.identifyMovie(query);

    console.log(
      `✅ Movie identified: ${movieData.englishName} (${movieData.year})`
    );

    // Fetch ratings from multiple sources
    let ratings = null;
    if (ratingsService) {
      try {
        ratings = await ratingsService.getAllRatings(movieData);
        console.log("ratings");
        console.log(ratings);
        console.log(`✅ Ratings fetched successfully`);
      } catch (ratingsError) {
        console.warn(`⚠️  Could not fetch ratings:`, ratingsError.message);
        // Continue without ratings - don't fail the entire request
      }
    }

    res.json({
      query: query,
      success: true,
      movie: {
        englishName: movieData.englishName,
        frenchName: movieData.frenchName,
        year: movieData.year,
        confidence: movieData.confidence,
        notes: movieData.notes,
      },
      ratings: ratings,
    });
  } catch (error) {
    console.error("❌ Error identifying movie:", error.message);

    // Determine appropriate status code
    let statusCode = 500;
    if (error.message.includes("API key")) {
      statusCode = 503;
    } else if (error.message.includes("rate limit")) {
      statusCode = 429;
    }

    res.status(statusCode).json({
      error: "Movie identification failed",
      message: error.message,
      query: query,
    });
  }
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
