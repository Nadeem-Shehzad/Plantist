import axios from "axios";

export const fetchWeatherForLocation = async (lat, lon) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;

  try {
    const response = await axios.get(url);
    const weather = response.data;

    const alerts = [];

    // console.log(weather);
    // console.log(`Temp --> ${weather.main.temp}`);

    if (weather.weather[0]?.main === "Rain") {
      alerts.push("Rain is expected today. Protect your outdoor plants.");
    }

    if (weather.main.temp < 10) {
      alerts.push("It's cold today. Consider covering sensitive plants.");
    }

    if (weather.main.temp > 35) {
      alerts.push("High temperatures today. Water your plants early!");
    }

    return alerts;
  } catch (error) {
    console.error("Error fetching weather data:", error.message);
    return [];
  }
};