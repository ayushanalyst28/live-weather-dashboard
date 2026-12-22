
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const statusText = document.getElementById("status");
const searchButton = document.getElementById("search-btn");
const currentWeather = document.getElementById("current-weather");
const forecastContainer = document.getElementById("forecast");

// Weather code descriptions
const weatherCodes = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Moderate Showers",
    82: "Heavy Showers",
    95: "Thunderstorm"
};

// Find city using Geocoding API
async function findCity(name) {
    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search service is unavailable.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}

// Get weather using Forecast API

async function getWeather(lat, lon) {
    const url =
        "https://api.open-meteo.com/v1/forecast?" +
        "latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,weather_code" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to load weather information.");
    }

    return await response.json();
}


// Display current weather
function showCurrentWeather(city, weather) {
    const temperature = weather.current.temperature_2m;
    const code = weather.current.weather_code;
    const condition = weatherCodes[code] || "Unknown Weather";

    currentWeather.innerHTML = "";

    const title = document.createElement("h2");
    title.textContent = city.name + ", " + city.country;

    const temp = document.createElement("p");
    temp.className = "temperature";
    temp.textContent = Math.round(temperature) + "°C";

    const description = document.createElement("p");
    description.className = "condition";
    description.textContent = condition;

    currentWeather.append(title, temp, description);
    currentWeather.style.display = "block";
}

// Display five-day forecast
function showForecast(weather) {
    forecastContainer.innerHTML = "";

    for (let i = 0; i < 5; i++) {
        const card = document.createElement("div");
        card.className = "forecast-card";

        const date = document.createElement("h3");
        date.textContent = new Date(
            weather.daily.time[i] + "T12:00:00"
        ).toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short"
        });

        const condition = document.createElement("p");
        condition.className = "forecast-condition";
        condition.textContent =
            weatherCodes[weather.daily.weather_code
                ? weather.daily.weather_code[i]
                : -1] || "Forecast";

        const maxTemp = document.createElement("p");
        maxTemp.className = "max-temp";
        maxTemp.textContent =
            Math.round(weather.daily.temperature_2m_max[i]) + "°C";

        const minTemp = document.createElement("p");
        minTemp.className = "min-temp";
        minTemp.textContent =
            "Min: " +
            Math.round(weather.daily.temperature_2m_min[i]) + "°C";

        card.append(date, condition, maxTemp, minTemp);
        forecastContainer.appendChild(card);
    }
}

// Search form event
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        statusText.textContent = "Please enter a city name.";
        return;
    }

    searchButton.disabled = true;
    statusText.textContent = "Loading weather...";
    currentWeather.style.display = "none";
    forecastContainer.innerHTML = "";

    try {
        const city = await findCity(cityName);
        const weather = await getWeather(city.lat, city.lon);

        showCurrentWeather(city, weather);
        showForecast(weather);

        localStorage.setItem("lastCity", city.name);
        statusText.textContent = "Weather updated successfully!";
    } catch (error) {
        statusText.textContent = error instanceof TypeError
            ? "Network problem. Please check your internet connection."
            : error.message;
    } finally {
        searchButton.disabled = false;
    }
});

// Load last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    form.requestSubmit();
}
