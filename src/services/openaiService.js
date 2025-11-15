const OpenAI = require("openai");

class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error(
        "OPENAI_API_KEY is not set in environment variables. Please add it to your .env file."
      );
    }

    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.model = "gpt-5-nano";
  }

  /**
   * Identifies a movie from a query and returns its English and French names
   * @param {string} query - The movie query/description from user
   * @returns {Promise<Object>} Object containing englishName, frenchName, year, and confidence
   */
  async identifyMovie(query) {
    try {
      const systemPrompt = `You are a movie identification expert. Your task is to identify movies from user queries and provide standardized names in both English and French.

IMPORTANT RULES:
1. Return ONLY a valid JSON object, no additional text
2. Use the ORIGINAL English title as "english title" (not translated)
3. Use the official FRENCH release title as "french title" (as it appears in French-speaking countries)
4. Include the release year
5. Provide a confidence score (0-100)
6. If you're not sure, still make your best guess but lower the confidence score

Response format (JSON only):
{
  "englishName": "Original English Title",
  "frenchName": "Titre Français Official",
  "year": 2020,
  "confidence": 95,
  "notes": "Optional brief context if needed"
}

Examples:
Query: "dark knight" -> {"englishName": "The Dark Knight", "frenchName": "The Dark Knight : Le Chevalier noir", "year": 2008, "confidence": 98}
Query: "inception" -> {"englishName": "Inception", "frenchName": "Inception", "year": 2010, "confidence": 99}
Query: "amelie poulain" -> {"englishName": "Amélie", "frenchName": "Le Fabuleux Destin d'Amélie Poulain", "year": 2001, "confidence": 99}`;

      const userPrompt = `Identify this movie: "${query}"`;

      console.time("completion");
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        reasoning_effort: "minimal",
      });
      console.timeEnd("completion");

      console.log("completion.choices[0].message");
      console.log(completion.choices[0].message);
      const responseText = completion.choices[0].message.content.trim();
      console.log(responseText);

      // Parse the JSON response
      let movieData;
      try {
        // Remove markdown code blocks if present
        const cleanedResponse = responseText.replace(/```json\n?|\n?```/g, "");
        console.log("cleanedResponse");
        console.log(cleanedResponse);
        movieData = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.error("Failed to parse OpenAI response:", responseText);
        throw new Error(
          "Invalid response format from OpenAI. Expected JSON object."
        );
      }

      // Validate required fields
      if (!movieData.englishName || !movieData.frenchName || !movieData.year) {
        throw new Error(
          "Incomplete movie data received. Missing required fields."
        );
      }

      return {
        englishName: movieData.englishName,
        frenchName: movieData.frenchName,
        year: movieData.year,
        confidence: movieData.confidence || 50,
        notes: movieData.notes || null,
      };
    } catch (error) {
      // Handle specific OpenAI errors
      if (error.status === 401) {
        throw new Error("Invalid OpenAI API key. Please check your .env file.");
      } else if (error.status === 429) {
        throw new Error(
          "OpenAI API rate limit exceeded. Please try again later."
        );
      } else if (error.code === "model_not_found") {
        // If gpt-5-nano doesn't exist, suggest fallback
        console.warn(
          `Model ${this.model} not found. You may need to use a different model like gpt-4o-mini or gpt-3.5-turbo`
        );
        throw new Error(
          `Model ${this.model} is not available. Please update the model in openaiService.js`
        );
      }

      // Re-throw with context
      throw error;
    }
  }

  /**
   * Batch identify multiple movies
   * @param {string[]} queries - Array of movie queries
   * @returns {Promise<Object[]>} Array of movie identification results
   */
  async identifyMovies(queries) {
    const promises = queries.map((query) => this.identifyMovie(query));
    return Promise.all(promises);
  }
}

// Export a singleton instance
let openAIServiceInstance = null;

function getOpenAIService() {
  if (!openAIServiceInstance) {
    openAIServiceInstance = new OpenAIService();
  }
  return openAIServiceInstance;
}

module.exports = { OpenAIService, getOpenAIService };
