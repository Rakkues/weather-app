import { useState } from "react";
import "./App.css";

function App() {
  const [cityName, setCityName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchWeather(cityName) {
    try {
      const data = { cityName: cityName };

      const response = await fetch("http://localhost:3000", {
        method: "post",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await response.json();
      setWeatherData(json);
    } catch (error) {
      console.error("Error fetching weather: ", error);
      setErrorMessage("Location not found");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!cityName.trim()) return;

    setLoading(true);
    await fetchWeather(cityName);
  }

  return (
    <>
      <h1>Weather</h1>
      <form onSubmit={handleSubmit} className="city-form">
        <input
          type="text"
          placeholder="Input city name..."
          value={cityName}
          onChange={(event) => setCityName(event.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Loading..." : "Send"}
        </button>
      </form>

      {loading ? (
        <div>Loading weather data...</div>
      ) : weatherData ? (
        <WeatherCard weather={weatherData} />
      ) : (
        <p className="placeholder-text">
          Enter a city name to search for weather.
        </p>
      )}
    </>
  );
}

function WeatherCard({ weather }) {
  if (!weather || !weather.currentConditions) return null;

  const currentConditions = weather.currentConditions;

  return (
    <div className="weather-card">
      <div className="card-header">
        <h2 className="city-name">{weather.resolvedAddress.toUpperCase()}</h2>
        <h1 className="temperature">{currentConditions.temp}°C</h1>
        <p className="temp-feels-like">
          feels like {currentConditions.feelslike}°C
        </p>
        <h3 className="weather">{currentConditions.conditions}</h3>
      </div>
      <div className="card-body">
        <div className="row">
          <p className="label">Humidity</p>
          <p className="value">{currentConditions.humidity}%</p>
        </div>
        <div className="row">
          <p className="label">Visibility</p>
          <p className="value">{currentConditions.visibility} km</p>
        </div>
      </div>
    </div>
  );
}

export default App;
