import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const response = await fetch("http://localhost:3000");
        const json = await response.json();
        setWeatherData(json);
      } catch (error) {
        console.error("Error fetching weather: ", error);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (!weatherData) return <div>Failed to load weather data.</div>;

  return (
    <>
      <h1>Weather</h1>
      <WeatherCard weather={weatherData}></WeatherCard>
    </>
  )
}

function WeatherCard({weather}) {
  return (
    <div className='weatherCard'>
      <h2 className='cityName'>{weather.city}</h2>
      <h1 className='temperature'>{weather.temperature}</h1>
      <h3 className='weather'>{weather.weather}</h3>
    </div>
  )
}

export default App
