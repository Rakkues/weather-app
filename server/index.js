import "dotenv/config";
import express from "express";
import cors from "cors";
import { createClient } from "redis";

const weatherApiUrl =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/";

// Express
const app = express();
const port = 3000;

// Redis
const client = createClient();
client.on("error", (err) => console.log("Redis Client Error", err));
await client.connect();

app.use(cors());
app.use(express.json());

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
    res.status(500).json({ error: "Failed to fetch weather data" });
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
