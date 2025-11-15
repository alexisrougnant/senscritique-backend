# Senscritique Backend

A straightforward Node.js API for movie lookup.

## Features

- 🎬 Movie search endpoint
- 🚀 Built with Express.js
- 📦 Simple and lightweight

## Installation

1. Install dependencies:

```bash
npm install
```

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

### Search for Movies

#### Option 1: GET Request (Query Parameter)

```
GET /api/movies/search?q=<search_query>
```

**Query Parameters:**

- `q` (required): The movie title to search for

**Example Request:**

```bash
curl "http://localhost:3000/api/movies/search?q=dark"
```

#### Option 2: POST Request (Body - for long text)

```
POST /api/movies/search
```

**Request Body:**

```json
{
  "text": "your search query here"
}
```

**Example Request:**

```bash
curl -X POST "http://localhost:3000/api/movies/search" \
  -H "Content-Type: application/json" \
  -d '{"text": "dark"}'
```

**Example Response (both methods):**

```json
{
  "query": "dark",
  "count": 1,
  "results": [
    {
      "id": 3,
      "title": "The Dark Knight",
      "year": 2008,
      "director": "Christopher Nolan",
      "rating": 9.0
    }
  ]
}
```

## Environment Variables

- `PORT`: Server port (default: 3000)

## Project Structure

```
senscritique-backend/
├── src/
│   └── index.js      # Main server file
├── package.json      # Dependencies and scripts
├── .gitignore       # Git ignore rules
└── README.md        # This file
```

## Technologies

- Node.js
- Express.js
- CORS

## License

ISC
