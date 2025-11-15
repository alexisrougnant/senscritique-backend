# Senscritique Backend

A straightforward Node.js API for movie identification using OpenAI.

## Features

- 🎬 Movie identification from natural language queries
- ⭐ Multi-platform ratings aggregation (SensCritique, IMDb, Rotten Tomatoes, Metacritic)
- 🤖 Powered by OpenAI GPT-5-nano
- 🌍 Bilingual support (English & French movie titles)
- 🚀 Built with Express.js
- 📦 Simple and lightweight

## Installation

1. Install dependencies:

```bash
npm install
```

If you're updating from a previous version, make sure to install the new dependencies (axios and cheerio):

```bash
npm install axios cheerio
```

2. Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=your_openai_api_key_here
OMDB_API_KEY=your_omdb_api_key_here
PORT=3000
```

3. Get your API keys:
   - OpenAI API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - OMDb API key (free) from [OMDb API](http://www.omdbapi.com/apikey.aspx) - required for IMDb, Rotten Tomatoes, and Metacritic ratings

## Usage

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3000` by default.

## API Endpoints

### Root Endpoint

```
GET /
```

Returns API information and available endpoints.

### Identify Movies

```
POST /api/movies/search
```

This endpoint uses OpenAI GPT-5-nano to identify movies from natural language queries and returns standardized English and French titles.

**Request Body:**

```json
{
  "text": "your movie query here"
}
```

**Example Requests:**

```bash
# Simple movie title
curl -X POST "http://localhost:3000/api/movies/search" \
  -H "Content-Type: application/json" \
  -d '{"text": "dark knight"}'

# Movie with description
curl -X POST "http://localhost:3000/api/movies/search" \
  -H "Content-Type: application/json" \
  -d '{"text": "the movie about dreams with Leonardo DiCaprio"}'

# French movie
curl -X POST "http://localhost:3000/api/movies/search" \
  -H "Content-Type: application/json" \
  -d '{"text": "amelie poulain"}'
```

**Example Response:**

```json
{
  "query": "dark knight",
  "success": true,
  "movie": {
    "englishName": "The Dark Knight",
    "frenchName": "The Dark Knight : Le Chevalier noir",
    "year": 2008,
    "confidence": 98,
    "notes": null
  },
  "ratings": {
    "sensCritique": {
      "rating": "8.7",
      "votes": "15234",
      "scale": "10",
      "url": "https://www.senscritique.com/film/The_Dark_Knight/..."
    },
    "imdb": {
      "rating": "9.0",
      "votes": "2,500,000",
      "scale": "10"
    },
    "rottenTomatoes": {
      "rating": "94%",
      "scale": "100%"
    },
    "metacritic": {
      "rating": "84/100",
      "scale": "100"
    }
  }
}
```

**Response Fields:**

- `englishName`: Original English title of the movie
- `frenchName`: Official French release title
- `year`: Release year
- `confidence`: AI confidence score (0-100)
- `notes`: Optional additional context from the AI
- `ratings`: Object containing ratings from multiple platforms:
  - `sensCritique`: SensCritique rating (French review platform)
    - `rating`: Rating value
    - `votes`: Number of votes/ratings
    - `scale`: Rating scale (typically "10")
    - `url`: Direct link to the movie page
  - `imdb`: IMDb rating
    - `rating`: Rating value
    - `votes`: Number of votes
    - `scale`: Rating scale (typically "10")
  - `rottenTomatoes`: Rotten Tomatoes rating
    - `rating`: Tomatometer percentage
    - `scale`: Rating scale ("100%")
  - `metacritic`: Metacritic rating
    - `rating`: Metascore value
    - `scale`: Rating scale ("100")

**Note:** Ratings may be `null` if unavailable. SensCritique requires web scraping and may not always return results.

## Environment Variables

Create a `.env` file with the following variables:

- `OPENAI_API_KEY` (required): Your OpenAI API key - for movie identification
- `OMDB_API_KEY` (optional): Your OMDb API key - for IMDb, Rotten Tomatoes, and Metacritic ratings
- `PORT` (optional): Server port (default: 3000)

**Example `.env` file:**

```
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
OMDB_API_KEY=xxxxxxxx
PORT=3000
```

**Notes:**

- The API will work without `OMDB_API_KEY`, but IMDb, Rotten Tomatoes, and Metacritic ratings will not be available
- SensCritique ratings are fetched via web scraping and don't require an API key
- Get a free OMDb API key at: http://www.omdbapi.com/apikey.aspx

## Project Structure

```
senscritique-backend/
├── src/
│   ├── index.js                      # Main server file
│   └── services/
│       ├── openaiService.js          # OpenAI integration service
│       └── ratingsService.js         # Multi-platform ratings aggregation
├── .env                              # Environment variables (create this)
├── package.json                      # Dependencies and scripts
├── .gitignore                        # Git ignore rules
└── README.md                         # This file
```

## Technologies

- Node.js
- Express.js
- OpenAI API (GPT-5-nano)
- OMDb API (for IMDb, Rotten Tomatoes, Metacritic)
- Axios (HTTP client)
- Cheerio (web scraping for SensCritique)
- CORS
- dotenv

## License

ISC
