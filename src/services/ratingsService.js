const axios = require("axios");
const cheerio = require("cheerio");

class RatingsService {
  constructor() {
    this.omdbApiKey = process.env.OMDB_API_KEY;
    if (!this.omdbApiKey) {
      console.warn(
        "⚠️  OMDB_API_KEY not set. IMDb, Rotten Tomatoes, and Metacritic ratings will be unavailable."
      );
      console.warn(
        "   Get a free API key at: http://www.omdbapi.com/apikey.aspx"
      );
    }
  }

  /**
   * Fetches ratings from all available sources
   * @param {Object} movieData - Object containing englishName and year
   * @returns {Promise<Object>} Object containing ratings from all sources
   */
  async getAllRatings(movieData) {
    const { englishName, year } = movieData;

    console.log(
      `🎬 Fetching ratings for: ${englishName} (${year || "unknown year"})`
    );

    // Fetch ratings from all sources in parallel
    const [omdbRatings, sensCritiqueRating] = await Promise.allSettled([
      this.getOMDBRatings(englishName, year),
      this.getSensCritiqueRating(englishName, year),
    ]);

    // Extract OMDB ratings
    let imdb = null;
    let rottenTomatoes = null;
    let metacritic = null;

    if (omdbRatings.status === "fulfilled" && omdbRatings.value) {
      imdb = omdbRatings.value.imdb;
      rottenTomatoes = omdbRatings.value.rottenTomatoes;
      metacritic = omdbRatings.value.metacritic;
    }

    // Extract SensCritique rating
    const sensCritique =
      sensCritiqueRating.status === "fulfilled"
        ? sensCritiqueRating.value
        : null;

    return {
      sensCritique,
      imdb,
      rottenTomatoes,
      metacritic,
    };
  }

  /**
   * Fetches ratings from OMDB API (includes IMDb, Rotten Tomatoes, Metacritic)
   * @param {string} title - Movie title
   * @param {number} year - Movie release year
   * @returns {Promise<Object>} Object containing OMDB ratings
   */
  async getOMDBRatings(title, year) {
    if (!this.omdbApiKey) {
      return null;
    }

    try {
      const params = {
        apikey: this.omdbApiKey,
        t: title,
        type: "movie",
      };

      if (year) {
        params.y = year;
      }

      const response = await axios.get("http://www.omdbapi.com/", {
        params,
        timeout: 5000,
      });

      if (response.data.Response === "False") {
        console.warn(`⚠️  OMDB: Movie not found - ${title}`);
        return null;
      }

      const data = response.data;

      // Parse OMDB ratings
      const imdbRating = data.imdbRating !== "N/A" ? data.imdbRating : null;
      const imdbVotes = data.imdbVotes !== "N/A" ? data.imdbVotes : null;

      let rottenTomatoesRating = null;
      let metacriticRating = null;

      // Extract Rotten Tomatoes and Metacritic from Ratings array
      if (data.Ratings && Array.isArray(data.Ratings)) {
        data.Ratings.forEach((rating) => {
          if (rating.Source === "Rotten Tomatoes") {
            rottenTomatoesRating = rating.Value;
          } else if (rating.Source === "Metacritic") {
            metacriticRating = rating.Value;
          }
        });
      }

      return {
        imdb: imdbRating
          ? {
              rating: imdbRating,
              votes: imdbVotes,
              scale: "10",
            }
          : null,
        rottenTomatoes: rottenTomatoesRating
          ? {
              rating: rottenTomatoesRating,
              scale: "100%",
            }
          : null,
        metacritic: metacriticRating
          ? {
              rating: metacriticRating,
              scale: "100",
            }
          : null,
      };
    } catch (error) {
      console.error(`❌ Error fetching OMDB ratings:`, error.message);
      return null;
    }
  }

  /**
   * Fetches rating from SensCritique using their GraphQL Apollo API
   * @param {string} title - Movie title
   * @param {number} year - Movie release year
   * @returns {Promise<Object|null>} Object containing SensCritique rating or null
   */
  async getSensCritiqueRating(title, year) {
    try {
      // SensCritique uses a GraphQL API via Apollo
      const graphqlEndpoint = "https://apollo.senscritique.com/";

      // GraphQL query for searching products (movies)
      const graphqlQuery = {
        operationName: "SearchProductExplorer",
        variables: {
          offset: 0,
          limit: 16,
          query: title,
          filters: [],
          sortBy: "RELEVANCE",
        },
        query: `query SearchProductExplorer($query: String, $offset: Int, $limit: Int, $filters: [SearchFilter], $sortBy: SearchProductExplorerSort) {
  searchProductExplorer(
    query: $query
    filters: $filters
    sortBy: $sortBy
    offset: $offset
    limit: $limit
  ) {
    total
    items {
      category
      id
      title
      originalTitle
      slug
      url
      yearOfProduction
      rating
      stats {
        ratingCount
        __typename
      }
      medias {
        picture
        __typename
      }
      __typename
    }
    __typename
  }
}`,
      };

      const searchResponse = await axios.post(graphqlEndpoint, graphqlQuery, {
        timeout: 10000,
        headers: {
          "Content-Type": "application/json",
          Accept: "*/*",
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
          Referer: `https://www.senscritique.com/search?query=${encodeURIComponent(
            title
          )}`,
          Origin: "https://www.senscritique.com",
          authorization: "null",
        },
      });

      console.log(
        "SensCritique GraphQL response:",
        JSON.stringify(searchResponse.data, null, 2)
      );

      // Parse the GraphQL response
      if (
        !searchResponse.data ||
        !searchResponse.data.data ||
        !searchResponse.data.data.searchProductExplorer ||
        !searchResponse.data.data.searchProductExplorer.items
      ) {
        console.warn(`⚠️  SensCritique: No results found for "${title}"`);
        return null;
      }

      const items = searchResponse.data.data.searchProductExplorer.items;

      // Filter for movies only (category should be "Film" or similar)
      const movies = items.filter((item) => {
        console.log(item.category);
        return (
          item.category &&
          (item.category.toLowerCase() === "film" ||
            item.category.toLowerCase() === "movie" ||
            item.category.toLowerCase() === `long-métrage d'animation`)
        );
      });
      console.log(movies);

      if (movies.length === 0) {
        console.warn(
          `⚠️  SensCritique: No movies found for "${title}" (found ${items.length} items but none are films)`
        );
        return null;
      }

      let matchedMovie = null;

      // Find the best match
      for (const movie of movies) {
        const movieTitle = movie.title || "";
        const originalTitle = movie.originalTitle || "";
        const movieYear = movie.yearOfProduction;

        // Check if titles match (case insensitive)
        const titleMatch =
          movieTitle.toLowerCase().includes(title.toLowerCase()) ||
          title.toLowerCase().includes(movieTitle.toLowerCase()) ||
          originalTitle.toLowerCase().includes(title.toLowerCase()) ||
          title.toLowerCase().includes(originalTitle.toLowerCase());

        if (titleMatch) {
          // If year is provided, prefer exact year match
          if (year && movieYear === year) {
            matchedMovie = movie;
            break;
          } else if (!year || !matchedMovie) {
            // If no year specified or no match yet, use this one
            matchedMovie = movie;
          }
        }
      }

      // If no match by title similarity, take the first movie result (most relevant)
      if (!matchedMovie && movies.length > 0) {
        matchedMovie = movies[0];
        console.log(
          `⚠️  Using first result as fallback: "${matchedMovie.title}"`
        );
      }

      if (!matchedMovie) {
        console.warn(
          `⚠️  SensCritique: No matching movie found for "${title}"`
        );
        return null;
      }

      // Extract rating information
      const rating = matchedMovie.rating;
      const ratingCount = matchedMovie.stats?.ratingCount;
      const scUrl = `https://www.senscritique.com${matchedMovie.url || ""}`;

      if (rating) {
        console.log(
          `✅ SensCritique: Found "${matchedMovie.title}" (${
            matchedMovie.yearOfProduction
          }) - Rating: ${rating}/10 (${ratingCount || 0} votes)`
        );
        return {
          rating: rating.toString(),
          votes: ratingCount ? ratingCount.toString() : null,
          scale: "10",
          url: scUrl,
          title: matchedMovie.title,
          year: matchedMovie.yearOfProduction,
        };
      }

      console.warn(
        `⚠️  SensCritique: Found movie but no rating available for "${title}"`
      );
      return null;
    } catch (error) {
      // If GraphQL API call fails, try fallback method
      if (error.response) {
        console.warn(
          `⚠️  SensCritique GraphQL API error (${error.response.status}), trying fallback method`
        );
      } else {
        console.error(`❌ Error fetching SensCritique rating:`, error.message);
      }

      // Try fallback method
      return await this.getSensCritiqueRatingFallback(title, year);
    }
  }

  /**
   * Fallback method: Try to construct direct film URL
   * @param {string} title - Movie title
   * @param {number} year - Movie release year
   * @returns {Promise<Object|null>} Object containing SensCritique rating or null
   */
  async getSensCritiqueRatingFallback(title, year) {
    try {
      // Try to construct a URL slug from the title
      const slug = title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Remove accents
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");

      // Try common URL patterns
      const possibleUrls = [
        `https://www.senscritique.com/film/${slug}/`,
        `https://www.senscritique.com/film/${slug}_${year}/`,
      ];

      for (const url of possibleUrls) {
        try {
          const response = await axios.get(url, {
            timeout: 5000,
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            },
          });

          const $ = cheerio.load(response.data);

          // Try to extract rating from meta tags or structured data
          const ratingMeta = $('meta[itemprop="ratingValue"]').attr("content");
          const ratingCountMeta = $('meta[itemprop="ratingCount"]').attr(
            "content"
          );

          if (ratingMeta) {
            console.log(
              `✅ SensCritique (fallback): Found rating via direct URL`
            );
            return {
              rating: ratingMeta,
              votes: ratingCountMeta || null,
              scale: "10",
              url: url,
            };
          }
        } catch (urlError) {
          // Continue to next URL
          continue;
        }
      }

      console.warn(
        `⚠️  SensCritique (fallback): Could not find movie via direct URL`
      );
      return null;
    } catch (error) {
      console.error(`❌ Error in SensCritique fallback:`, error.message);
      return null;
    }
  }
}

// Export a singleton instance
let ratingsServiceInstance = null;

function getRatingsService() {
  if (!ratingsServiceInstance) {
    ratingsServiceInstance = new RatingsService();
  }
  return ratingsServiceInstance;
}

module.exports = { RatingsService, getRatingsService };
