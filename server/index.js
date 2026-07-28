require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createClient } = require("redis");

const app = express();
const port = 3000;

const client = createClient();
client.on("error", (err) => console.log("Redis Client Error", err));
await client.connect();

const weatherApiUrl =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/";

app.use(cors());
app.use(express.json());

app.post("/", async (req, res) => {
  try {
    const { cityName } = req.body;
    let weather = await fetchWeather(cityName);
    res.json(weather);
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
