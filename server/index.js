require('dotenv').config()
const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

const weatherApiUrl = "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/"

app.use(cors());
app.use(express.json());

app.get('/', async (req, res) => {
  try {
    let weather = await fetchWeather();
    res.json(weather);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`)
});

async function fetchWeather() {
  try {
    const response = await fetch(`${weatherApiUrl}London,UK?key=${process.env.visualCrossingApi}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching weather from API: ", error)
  }
}
