# Multi-Platform Ratings Feature

## Overview

The senscritique-backend now fetches movie ratings from multiple platforms automatically when a movie is identified.

## Supported Platforms

1. **SensCritique** - French movie review platform (web scraping)
2. **IMDb** - International movie database (via OMDb API)
3. **Rotten Tomatoes** - Film review aggregator (via OMDb API)
4. **Metacritic** - Review aggregation website (via OMDb API)

## Implementation

### New Service: `ratingsService.js`

Located at: `src/services/ratingsService.js`

**Key Methods:**

- `getAllRatings(movieData)` - Fetches ratings from all platforms in parallel
- `getOMDBRatings(title, year)` - Fetches IMDb, Rotten Tomatoes, and Metacritic ratings
- `getSensCritiqueRating(title, year)` - Scrapes SensCritique for ratings

### Updated Endpoint

**POST** `/api/movies/search`

Now includes a `ratings` object in the response containing ratings from all available platforms.

## Setup Instructions

### 1. Install New Dependencies

```bash
npm install axios cheerio
```

Or simply run:

```bash
npm install
```

### 2. Update Environment Variables

Add to your `.env` file:

```env
OMDB_API_KEY=your_omdb_api_key_here
```

Get a free OMDb API key at: http://www.omdbapi.com/apikey.aspx

**Note:** The OMDB_API_KEY is optional. If not provided:

- IMDb, Rotten Tomatoes, and Metacritic ratings will be unavailable
- SensCritique ratings will still work (uses web scraping)

## Example Response

```json
{
  "query": "inception",
  "success": true,
  "movie": {
    "englishName": "Inception",
    "frenchName": "Inception",
    "year": 2010,
    "confidence": 99,
    "notes": null
  },
  "ratings": {
    "sensCritique": {
      "rating": "8.1",
      "votes": "25678",
      "scale": "10",
      "url": "https://www.senscritique.com/film/Inception/..."
    },
    "imdb": {
      "rating": "8.8",
      "votes": "2,300,000",
      "scale": "10"
    },
    "rottenTomatoes": {
      "rating": "87%",
      "scale": "100%"
    },
    "metacritic": {
      "rating": "74/100",
      "scale": "100"
    }
  }
}
```

## Error Handling

- Ratings are fetched in parallel to minimize latency
- If a rating platform fails, it returns `null` for that platform
- The main movie identification request will never fail due to ratings issues
- Appropriate warnings are logged for debugging

## Technical Details

### SensCritique Scraping

The service uses Cheerio to parse HTML from SensCritique:

1. Searches for the movie by title
2. Filters results by year (if available)
3. Fetches the movie page
4. Extracts rating and vote count

**Note:** SensCritique's HTML structure may change, which could break scraping. The service is designed to fail gracefully in such cases.

### OMDb API Integration

Uses the official OMDb API which provides:

- IMDb ratings and vote counts
- Rotten Tomatoes Tomatometer scores
- Metacritic Metascores

The API is free with daily limits (1,000 requests/day for free tier).

## Future Improvements

Potential enhancements:

- Add more rating platforms (Letterboxd, Allocine, etc.)
- Cache ratings to reduce API calls
- Add rating freshness timestamps
- Support for TV shows ratings
- User reviews/comments aggregation
