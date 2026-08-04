import "dotenv/config";
import express from "express";
import { rateLimit } from "express-rate-limit";
import cors from "cors";
import { createClient } from "redis";

const weatherApiUrl =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/";

// Express
const app = express();
const port = 3000;

// Rate limit
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
  ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
  // store: ... , // Redis, Memcached, etc. See below.
});
app.use(limiter);
app.use(cors());
app.use(express.json());

// Redis
const client = createClient();
client.on("error", (err) => console.log("Redis Client Error", err));
await client.connect();

app.post("/", async (req, res) => {
  try {
    const { city } = req.body;

    // Clean user input
    let query = normalize(city);
    const queryKey = `weather:query:${query}`;

    // Check Redis cache
    let weatherData = await client.get(queryKey);

    if (weatherData) {
      res.json(JSON.parse(weatherData));
    } else {
      // Fetch from Visual Crossing and store in Redis cache
      weatherData = await fetchWeather(query);
      await client.set(queryKey, JSON.stringify(weatherData), { EX: 3600 });

      res.json(weatherData);
    }
  } catch (error) {
    console.error("Route error: ", error.message);
    const statusCode = error.status || 500;
    res
      .status(statusCode)
      .json({ error: error.message || "Failed to fetch weather data" });
  }
});

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});

async function fetchWeather(cityName) {
  try {
    const response = await fetch(
      `${weatherApiUrl}${cityName}?unitGroup=metric&key=${process.env.visualCrossingApi}&include=current`,
    );

    if (!response.ok) {
      const errorData = await response.text();
      const error = new Error(
        `Weather API error (${response.status}): ${response.statusText}`,
      );
      error.status = response.status;
      error.details = errorData;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching weather from API: ", error);
  }
}

function normalize(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}
