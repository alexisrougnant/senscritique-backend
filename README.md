# Senscritique Backend

A straightforward Node.js API for movie identification using OpenAI.

## Features

- 🎬 Movie identification from natural language queries
- 🤖 Powered by OpenAI GPT-5-nano
- 🌍 Bilingual support (English & French movie titles)
- 🚀 Built with Express.js
- 📦 Simple and lightweight

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

3. Get your OpenAI API key from [OpenAI Platform](https://platform.openai.com/api-keys)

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
  }
}
```

**Response Fields:**

- `englishName`: Original English title of the movie
- `frenchName`: Official French release title
- `year`: Release year
- `confidence`: AI confidence score (0-100)
- `notes`: Optional additional context from the AI

## Environment Variables

Create a `.env` file with the following variables:

- `OPENAI_API_KEY` (required): Your OpenAI API key
- `PORT` (optional): Server port (default: 3000)

**Example `.env` file:**

```
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
PORT=3000
```

## Project Structure

```
senscritique-backend/
├── src/
│   ├── index.js                      # Main server file
│   └── services/
│       └── openaiService.js          # OpenAI integration service
├── .env                              # Environment variables (create this)
├── package.json                      # Dependencies and scripts
├── .gitignore                        # Git ignore rules
└── README.md                         # This file
```

## Technologies

- Node.js
- Express.js
- OpenAI API (GPT-5-nano)
- CORS
- dotenv

## License

ISC
